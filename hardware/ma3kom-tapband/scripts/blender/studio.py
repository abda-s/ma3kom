# Studio look for the TapBand renders: white matte TPU, soft skin, neutral seamless background,
# three soft area lights, Cycles. Idempotent: re-running replaces what it made.
import bpy, math
from mathutils import Vector

sc = bpy.context.scene
try:
    sc.render.engine = 'CYCLES'
except TypeError as e:
    print('engine', e)
cy = sc.cycles
cy.samples = 256; cy.use_denoising = True
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for dt in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
        try:
            prefs.compute_device_type = dt; prefs.get_devices()
            if any(d.type == dt for d in prefs.devices):
                for d in prefs.devices: d.use = True
                cy.device = 'GPU'; print('GPU', dt); break
        except TypeError:
            pass
except Exception as e:
    print('gpu', e)
sc.render.resolution_x, sc.render.resolution_y = 1600, 1200
sc.view_settings.view_transform = 'AgX'
try:
    sc.view_settings.look = 'AgX - Medium High Contrast'
except TypeError:
    pass


def mat(name):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    return m, next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


# white TPU 95A: matte, a little subsurface (TPU is slightly translucent), faint sheen
tpu, b = mat('TPU_white')
b.inputs['Base Color'].default_value = (0.86, 0.86, 0.84, 1)
b.inputs['Roughness'].default_value = 0.48
b.inputs['Subsurface Weight'].default_value = 0.25
b.inputs['Subsurface Radius'].default_value = (1.0, 0.9, 0.8)
b.inputs['Subsurface Scale'].default_value = 0.0015
b.inputs['Sheen Weight'].default_value = 0.15

skin, s = mat('Skin')
s.inputs['Base Color'].default_value = (0.62, 0.42, 0.33, 1)
s.inputs['Roughness'].default_value = 0.5
s.inputs['Subsurface Weight'].default_value = 1.0
s.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.2)
s.inputs['Subsurface Scale'].default_value = 0.004
s.inputs['Specular IOR Level'].default_value = 0.35

for o in bpy.data.objects:
    if o.type == 'MESH' and (o.name.startswith('Printed') or o.name.startswith('TapBand')):
        o.data.materials.clear(); o.data.materials.append(tpu)
arm = bpy.data.objects['Arm']
arm.data.materials.clear(); arm.data.materials.append(skin)
for p in arm.data.polygons:
    p.use_smooth = True

# background: soft vertical gradient, neutral warm grey (white product needs a darker ground)
w = sc.world or bpy.data.worlds.new('World'); sc.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground')
tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
ramp = nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position = 0.35; ramp.color_ramp.elements[0].color = (0.16, 0.155, 0.15, 1)
ramp.color_ramp.elements[1].position = 0.75; ramp.color_ramp.elements[1].color = (0.42, 0.41, 0.40, 1)
mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value = -1; mp.inputs['From Max'].default_value = 1
nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mp.inputs['Value'])
nt.links.new(mp.outputs['Result'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 0.6
nt.links.new(bg.outputs[0], out.inputs[0])


def area(name, loc, size, energy, color=(1, 1, 1)):
    o = bpy.data.objects.get(name)
    if o is None:
        o = bpy.data.objects.new(name, bpy.data.lights.new(name, 'AREA'))
        sc.collection.objects.link(o)
    o.data.shape = 'DISK'; o.data.size = size; o.data.energy = energy; o.data.color = color
    o.location = loc
    d = Vector((0, 0, 0)) - Vector(loc)
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    return o


area('Key', (-0.18, -0.30, 0.42), 0.45, 120, (1.0, 0.97, 0.93))
area('Fill', (0.35, -0.10, 0.12), 0.6, 35, (0.92, 0.95, 1.0))
area('Rim', (0.05, 0.35, 0.25), 0.25, 70)
print('studio ready', sc.render.engine, cy.device)
