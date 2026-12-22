# Ma3kom TapBand product film, EEVEE, transparent background. Run headless:
#   blender -b renders/blender/TapBand_on_wrist.blend -P scripts/blender/animate.py
# Builds 3 shots on camera markers (12 s @ 30 fps), sets EEVEE + alpha, saves TapBand_anim.blend.
# Rig idiom (kevinbadi/blender-skills): camera -> TRACK_TO an empty; orbit = camera parented to a
# rotating empty; Bezier ease-in/out on every move.
import bpy, math
from mathutils import Vector

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
sc = bpy.context.scene
FPS = 30
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, 12 * FPS

# ---- which band: the recommended print (0.10 mm + ironing), real G-code beads
for o in bpy.data.objects:
    if o.name.startswith(('Printed', 'TapBand')):
        show = o.name == 'Printed_smooth'
        o.hide_render = not show; o.hide_viewport = not show

# ---- EEVEE, transparent film
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try:
        sc.render.engine = eng; break
    except TypeError:
        pass
ee = sc.eevee
ee.taa_render_samples = 24
for k, v in (('use_raytracing', True), ('use_shadows', True), ('shadow_ray_count', 2),
             ('shadow_step_count', 8), ('use_fast_gi', True), ('clamp_surface_indirect', 10.0)):
    if hasattr(ee, k):
        setattr(ee, k, v)
if hasattr(ee, 'ray_tracing_options'):
    ee.ray_tracing_options.resolution_scale = '1'
sc.render.film_transparent = True
sc.render.use_motion_blur = True
if hasattr(sc.render, 'motion_blur_shutter'):
    sc.render.motion_blur_shutter = 0.5
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1280, 720, 100
im = sc.render.image_settings
im.file_format = 'PNG'; im.color_mode = 'RGBA'; im.color_depth = '8'; im.compression = 30
sc.render.filepath = ROOT + r"\renders\animation\frames\f_"

# lights were tuned for Cycles; EEVEE has no SSS glow from the world, lift fill a touch
bpy.data.objects['Fill'].data.energy = 2.2
sc.view_settings.exposure = -1.1             # EEVEE renders the white TPU brighter than Cycles


def empty(name, loc):
    e = bpy.data.objects.get(name)
    if e is None:
        e = bpy.data.objects.new(name, None); sc.collection.objects.link(e)
    e.empty_display_type = 'PLAIN_AXES'; e.empty_display_size = 0.01
    e.location = loc; e.animation_data_clear()
    return e


def camera(name, lens, fstop, target):
    c = bpy.data.objects.get(name)
    if c is None:
        c = bpy.data.objects.new(name, bpy.data.cameras.new(name)); sc.collection.objects.link(c)
    c.animation_data_clear(); c.data.animation_data_clear()
    c.parent = None; c.constraints.clear()
    c.data.lens = lens; c.data.sensor_width = 36; c.data.clip_start = 0.005
    c.data.dof.use_dof = True; c.data.dof.aperture_fstop = fstop; c.data.dof.focus_object = target
    t = c.constraints.new('TRACK_TO'); t.target = target
    t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
    return c


def key(obj, path, frame, value):
    setattr(obj, path, value) if not isinstance(value, (tuple, list, Vector)) else setattr(obj, path, value)
    obj.keyframe_insert(path, frame=frame)


PEB = Vector((-0.004, 0.0, 0.026))   # pebble crown
WR = Vector((-0.004, 0.0, 0.0))      # wrist centre (band loop centre)

# ---- shot A 1-120: macro push-in on the pebble, focus slides across the logo, light sweeps
tA = empty('TgtA', PEB)
key(tA, 'location', 1, PEB + Vector((0.010, -0.004, 0.0)))
key(tA, 'location', 120, PEB + Vector((-0.002, 0.002, 0.0)))
cA = camera('Cam_A', 100, 22, tA)          # macro: f/22 keeps ~5 mm sharp
key(cA, 'location', 1, Vector((0.125, -0.165, 0.175)))
key(cA, 'location', 120, Vector((0.085, -0.118, 0.130)))
key_l = bpy.data.objects['Key']
key_l.animation_data_clear()
for f, ang in ((1, -25), (120, 25)):                 # key light swings 50 deg round the wrist
    a = math.radians(ang)
    p = Vector((-0.30, -0.22, 0.16))
    key_l.location = (p.x * math.cos(a) - p.y * math.sin(a), p.x * math.sin(a) + p.y * math.cos(a), p.z)
    key_l.rotation_euler = (Vector((0, 0, 0.02)) - key_l.location).to_track_quat('-Z', 'Y').to_euler()
    key_l.keyframe_insert('location', frame=f); key_l.keyframe_insert('rotation_euler', frame=f)
key_l.keyframe_insert('location', frame=121); key_l.keyframe_insert('rotation_euler', frame=121)

# ---- shot B 121-240: orbit about the arm axis, from the side down under the wrist (clasp + tuck)
rig = empty('OrbitRig', WR)
tB = empty('TgtB', WR + Vector((0, 0, -0.006)))
cB = camera('Cam_B', 55, 8, tB)
cB.parent = rig
cB.location = Vector((0.11, -0.19, 0.02))
rig.rotation_mode = 'XYZ'
key(rig, 'rotation_euler', 121, (math.radians(-55), 0, 0))
key(rig, 'rotation_euler', 240, (math.radians(30), 0, 0))
key(tB, 'location', 121, WR + Vector((0, 0, 0.008)))
key(tB, 'location', 240, WR + Vector((0, 0, -0.008)))

# ---- shot C 241-360: pull back to the hero 3/4 and settle (ease-out), hold the last second
tC = empty('TgtC', WR)
key(tC, 'location', 241, PEB + Vector((0, 0, -0.006)))
key(tC, 'location', 330, Vector((-0.006, 0.0, 0.010)))
cC = camera('Cam_C', 85, 9, tC)
key(cC, 'location', 241, Vector((0.075, -0.115, 0.115)))
key(cC, 'location', 330, Vector((0.19, -0.25, 0.20)))
key(cC, 'location', 360, Vector((0.188, -0.252, 0.199)))   # near-still drift, keeps motion alive

# ---- Bezier everywhere, with stronger ease (long handles) for a filmic start/stop
for ob in (tA, cA, rig, tB, tC, cC, key_l):
    ad = ob.animation_data
    if not ad or not ad.action:
        continue
    fcs = []
    act = ad.action
    if hasattr(act, 'fcurves') and len(getattr(act, 'fcurves', [])):
        fcs = act.fcurves
    else:                                                    # Blender 5.x layered actions
        for layer in act.layers:
            for strip in layer.strips:
                for cb in strip.channelbags:
                    fcs.extend(cb.fcurves)
    for fc in fcs:
        for kp in fc.keyframe_points:
            kp.interpolation = 'BEZIER'; kp.easing = 'AUTO'
            kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'
        fc.update()

# ---- cuts
sc.timeline_markers.clear()
for f, c in ((1, cA), (121, cB), (241, cC)):
    m = sc.timeline_markers.new(c.name, frame=f); m.camera = c
sc.camera = cA

bpy.ops.wm.save_as_mainfile(filepath=ROOT + r"\renders\blender\TapBand_anim.blend", compress=True)
print('ANIM READY', sc.render.engine, sc.frame_end)
