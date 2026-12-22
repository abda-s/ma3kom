# Load a toolpath mesh made by scripts/slicer/gcode_to_mesh.py (part frame, mm) into the wrist scene:
# scale to m, shift by wrap_x0 and bend with the same WrapPath Curve modifier as the CAD band, so the
# printed bands sit exactly where TapBand sits. Also makes a flat copy (no wrap) for product shots.
# Set before exec:  bpy.app.driver_namespace['printed_job'] = dict(name='Printed_standard', npz=r'...')
import bpy, numpy as np

job = bpy.app.driver_namespace['printed_job']
d = np.load(job['npz'])
V = d['V'].astype(np.float64) * 0.001
F = d['F']


def make(name, verts, wrap):
    old = bpy.data.objects.get(name)
    if old:
        me_old = old.data
        bpy.data.objects.remove(old, do_unlink=True)
        if me_old.users == 0:
            bpy.data.meshes.remove(me_old)
    me = bpy.data.meshes.new(name + '_mesh')
    me.vertices.add(len(verts)); me.vertices.foreach_set('co', verts.ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4))
    me.polygons.foreach_set('loop_total', np.full(len(F), 4))
    me.update(calc_edges=True)
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if wrap:
        cm = ob.modifiers.new('WrapToWrist', 'CURVE')
        cm.object = bpy.data.objects['WrapPath']; cm.deform_axis = 'POS_X'
    return ob


x0 = bpy.app.driver_namespace.get('wrap_x0', -0.004)
Vw = V.copy(); Vw[:, 0] -= x0
make(job['name'], Vw, True)
make(job['name'] + '_flat', V, False)
print(job['name'], len(V), 'verts', len(F), 'quads')
