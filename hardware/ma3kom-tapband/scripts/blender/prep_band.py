# Import the high-res TapBand STL, slice it every 0.5 mm along its length (so the Curve modifier can
# bend it smoothly), weld the slice seams, then wrap it on the wrist path from wrap_path.py.
import bpy, bmesh, time, importlib, sys, numpy as np

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
SCR = ROOT + r"\scripts\blender"
MESH = ROOT + r"\renders\blender\TapBand_render_hires.stl"   # SolidWorks STL, 0.008 mm / 2 deg
t0 = time.time()
for n in ('TapBand', 'TapBand_flat'):
    o = bpy.data.objects.get(n)
    if o:
        me = o.data if o.type == 'MESH' else None
        bpy.data.objects.remove(o, do_unlink=True)
        if me and me.users == 0:
            bpy.data.meshes.remove(me)

bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.stl_import(filepath=MESH, global_scale=0.001)
src = bpy.context.selected_objects[0]; src.name = 'TapBand_flat'
bpy.context.view_layer.objects.active = src
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
bm = bmesh.new(); bm.from_mesh(src.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
L = max(v.co.x for v in bm.verts)
i = 1
while i*0.0005 < L:
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
                           plane_co=(i*0.0005, 0, 0), plane_no=(1, 0, 0))
    i += 1
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6)
bmesh.ops.dissolve_degenerate(bm, dist=1e-7, edges=bm.edges)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
print('sliced: verts %d, non-manifold edges %d, %.0fs' % (
    len(bm.verts), sum(1 for e in bm.edges if not e.is_manifold), time.time() - t0))
bm.to_mesh(src.data); bm.free()
src.hide_set(True); src.hide_render = True

# path (needs bpy.app.driver_namespace['wrist_env'] = (theta, r, x_centre) from the arm slice)
sys.path.insert(0, ROOT + r"\scripts")
if 'wrist_env' not in bpy.app.driver_namespace:                  # stored on the Arm object in the .blend
    arm = bpy.data.objects['Arm']
    bpy.app.driver_namespace['wrist_env'] = (np.array(arm['wrist_theta']), np.array(arm['wrist_r']), float(arm['wrist_xc']))
if 'organic_geom' in sys.modules:
    importlib.reload(sys.modules['organic_geom'])
p = SCR + r"\wrap_path.py"
exec(compile(open(p).read(), p, 'exec'), {'__name__': 'wp'})

# wrapped band = copy shifted so band x0 sits at the path start, + Curve modifier
x0 = bpy.app.driver_namespace['wrap_x0']
me = src.data.copy(); me.name = 'TapBand_mesh'
co = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
co[:, 0] -= x0
me.vertices.foreach_set('co', co.ravel()); me.update()
ob = bpy.data.objects.new('TapBand', me); bpy.context.collection.objects.link(ob)
m = ob.modifiers.new('WrapToWrist', 'CURVE'); m.object = bpy.data.objects['WrapPath']; m.deform_axis = 'POS_X'
bpy.data.objects['WrapPath'].hide_set(True)
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.shade_smooth()
bpy.ops.object.shade_auto_smooth(angle=0.61)
print('done %.0fs' % (time.time() - t0))
