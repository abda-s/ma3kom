# Rebuild the TapBand the way the slicer will print it: every layer = the part's outline at the
# layer's mid-height, extruded straight up by the layer height (FDM stair-stepping), in the flat
# print frame. Then slice along the length so the Curve modifier can bend it, and round the layer
# edges like an extruded bead. Runs inside Blender; set LAYERS before exec:
#   bpy.app.driver_namespace['layer_job'] = dict(name='Printed_020', first=0.20, h=0.20)
import bpy, bmesh, time, numpy as np

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
MESH = ROOT + r"\renders\blender\TapBand_render_hires.stl"
job = bpy.app.driver_namespace['layer_job']
t0 = time.time()

# layer boundaries (m)
TOP = 0.0068
zb = [0.0, job['first'] / 1000]
while zb[-1] < TOP - 1e-9:
    zb.append(round(zb[-1] + job['h'] / 1000, 7))

# source: the smooth part, unsliced (fewer triangles -> fast sections)
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.stl_import(filepath=MESH, global_scale=0.001)
src = bpy.context.selected_objects[0]
bpy.context.view_layer.objects.active = src
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
base = bmesh.new(); base.from_mesh(src.data)
bmesh.ops.remove_doubles(base, verts=base.verts, dist=1e-7)

out = bmesh.new()
area_sum = 0.0
for k in range(len(zb) - 1):
    z0, z1 = zb[k], zb[k + 1]
    zm = 0.5 * (z0 + z1)
    bm = base.copy()
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
                           plane_co=(0, 0, zm), plane_no=(0, 0, 1), clear_inner=True, clear_outer=True)
    if not bm.edges:
        bm.free(); continue
    bmesh.ops.delete(bm, geom=bm.faces[:], context='FACES_ONLY')
    fill = bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=False, edges=bm.edges[:], normal=(0, 0, 1))
    faces = [f for f in fill['geom'] if isinstance(f, bmesh.types.BMFace)]
    for f in faces:
        if f.normal.z < 0:
            f.normal_flip()
    area_sum += sum(f.calc_area() for f in faces) * (z1 - z0)
    for v in bm.verts:
        v.co.z = z0
    ext = bmesh.ops.extrude_face_region(bm, geom=faces)
    top_v = [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top_v, vec=(0, 0, z1 - z0))
    # drop the stray un-filled edges (none expected) and append
    me = bpy.data.meshes.new('tmp'); bm.to_mesh(me); bm.free()
    out.from_mesh(me); bpy.data.meshes.remove(me)

base.free()
bpy.data.objects.remove(src, do_unlink=True)
bmesh.ops.recalc_face_normals(out, faces=out.faces[:])
print('%s: %d layers, stacked volume %.1f mm3, %d faces, %.0fs' % (
    job['name'], len(zb) - 1, area_sum * 1e9, len(out.faces), time.time() - t0))

# slice along the band every 1 mm so it bends smoothly (sagitta at R27: 0.005 mm)
L = max(v.co.x for v in out.verts)
i = 1
while i * 0.001 < L:
    bmesh.ops.bisect_plane(out, geom=out.verts[:] + out.edges[:] + out.faces[:],
                           plane_co=(i * 0.001, 0, 0), plane_no=(1, 0, 0))
    i += 1
bmesh.ops.remove_doubles(out, verts=out.verts, dist=1e-7)
me = bpy.data.meshes.new(job['name'] + '_mesh'); out.to_mesh(me); out.free()

# shift into the wrap-path frame (path starts at band x = wrap_x0) and wrap
x0 = bpy.app.driver_namespace.get('wrap_x0', -0.004)
co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
co[:, 0] -= x0
me.vertices.foreach_set('co', co.ravel()); me.update()
old = bpy.data.objects.get(job['name'])
if old:
    bpy.data.objects.remove(old, do_unlink=True)
ob = bpy.data.objects.new(job['name'], me); bpy.context.collection.objects.link(ob)
bv = ob.modifiers.new('Bead', 'BEVEL')                       # rounded layer edges (extruded bead)
bv.width = job['h'] / 1000 * 0.42; bv.segments = 4; bv.limit_method = 'ANGLE'
bv.angle_limit = np.radians(40); bv.harden_normals = False; bv.miter_outer = 'MITER_ARC'
cm = ob.modifiers.new('WrapToWrist', 'CURVE'); cm.object = bpy.data.objects['WrapPath']; cm.deform_axis = 'POS_X'
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
bpy.ops.object.shade_smooth()
bpy.ops.object.shade_auto_smooth(angle=np.radians(30))
print('%s done: %d verts, %.0fs' % (job['name'], len(me.vertices), time.time() - t0))
