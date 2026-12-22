# Quick EEVEE stills with a transparent background (RGBA PNG), from TapBand_anim.blend:
#   blender -b renders/blender/TapBand_anim.blend -P scripts/blender/stills.py
# wrist_hero / wrist_macro / wrist_clasp on the arm, plus flat_* product shots of the band alone.
import bpy, sys
from mathutils import Vector

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
OUT = ROOT + r"\renders\stills\\"
sc = bpy.context.scene
ONLY = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []   # e.g. -- flat
sc.timeline_markers.clear()                 # markers would override sc.camera
sc.frame_set(1)
sc.eevee.taa_render_samples = 96
sc.render.use_motion_blur = False
sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = 1600, 1200


def aim(cam, loc, tgt, lens, fstop):
    c = bpy.data.objects.get(cam) or bpy.data.objects.new(cam, bpy.data.cameras.new(cam))
    if cam not in sc.collection.objects:
        sc.collection.objects.link(c)
    c.constraints.clear(); c.parent = None; c.animation_data_clear()
    c.location = loc; c.data.lens = lens; c.data.clip_start = 0.005
    c.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.data.dof.use_dof = True; c.data.dof.focus_object = None
    c.data.dof.focus_distance = (Vector(tgt) - Vector(loc)).length; c.data.dof.aperture_fstop = fstop
    sc.camera = c


def shot(name):
    if ONLY and not any(name.startswith(o) for o in ONLY):
        return
    sc.render.filepath = OUT + name + '.png'
    bpy.ops.render.render(write_still=True)
    print('STILL', name)


def show(names):
    for o in bpy.data.objects:
        if o.type == 'MESH':
            on = o.name in names
            o.hide_render = not on; o.hide_viewport = not on


# key light back where the stills were lit (the animation moves it)
k = bpy.data.objects['Key']; k.animation_data_clear()
k.location = (-0.30, -0.22, 0.16)
k.rotation_euler = (Vector((0, 0, 0.02)) - k.location).to_track_quat('-Z', 'Y').to_euler()

# ---- on the wrist (printed 0.10 + ironing band)
show({'Arm', 'Printed_smooth'})
aim('Still_cam', (0.19, -0.23, 0.21), (-0.006, 0.0, 0.010), 100, 9);  shot('wrist_hero')
aim('Still_cam', (0.085, -0.118, 0.130), (-0.004, 0.0, 0.025), 100, 22); shot('wrist_macro')
aim('Still_cam', (0.16, -0.20, -0.14), (-0.004, 0.0, -0.012), 85, 11); shot('wrist_clasp')

# ---- band alone, lying flat as printed (part frame: x 0..0.2515 m, y +-0.021, z 0..0.0068)
show({'Printed_smooth_flat'})
mid = Vector((0.126, 0.0, 0.002))
for l, (loc, e) in {'Key': ((0.02, -0.30, 0.25), 6), 'Fill': ((0.40, 0.15, 0.30), 1.5),
                    'Rim': ((0.15, 0.35, 0.12), 4)}.items():
    o = bpy.data.objects[l]; o.animation_data_clear(); o.location = loc; o.data.energy = e
    o.data.size = 0.5
    o.rotation_euler = (mid - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
sc.render.resolution_x, sc.render.resolution_y = 2000, 1000
aim('Still_cam', (0.126, -0.36, 0.24), mid, 52, 16);  shot('flat_three_quarter')
aim('Still_cam', (0.126, 0.0, 0.42), mid, 55, 16);    shot('flat_top')
