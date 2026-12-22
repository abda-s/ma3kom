# -*- coding: utf-8 -*-
"""Build Ma3kom TapBand V2 (organic one-piece TPU NFC wristband) in SolidWorks via COM.
Executed inside the SolidWorks MCP `execute_python` context (globals: sw).
All drawing is done in metres (SolidWorks API internal unit).

V2 changes vs V1:
 * band plan-view outline swells smoothly into a leaf/lens-shaped belly (no circular pod)
 * organic elliptical dome lofted on top of the belly (7 elliptical sections)
 * Ma3kom badge moved to the centre of the dome (raised 0.5 mm, glyph engraved 0.5 mm)
 * NFC tag sits in a sealed internal chamber (Ø30.4 x 2.2 mm) directly under the badge;
   the tag is dropped in at a slicer pause (documented in README/DESIGN_REPORT)
"""
import sys, os, math, time, traceback, importlib, json
import win32com.client, pythoncom

SCRIPTS = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband\scripts"
if SCRIPTS not in sys.path:
    sys.path.insert(0, SCRIPTS)
import logo_geom
importlib.reload(logo_geom)

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
TEMPLATE = r"C:\ProgramData\SolidWorks\SOLIDWORKS 2025\templates\Part.prtdot"
NOTHING = win32com.client.VARIANT(pythoncom.VT_DISPATCH, None)
M = 0.001  # mm -> m
TPU_DENSITY_G_CM3 = 1.20

# ----------------------------------------------------------------------------
# Design parameters (mm)
# ----------------------------------------------------------------------------
P = dict(
    T=2.4, W=20.0,                       # strap thickness / width
    tail_R=10.0,                         # tail tip radius (= W/2)
    # organic belly in plan view: half-width w(x) = W/2 + B*cos^2(pi*(x-belly_x)/(2L))
    belly_x=148.0, belly_B=13.0, belly_L=37.0,
    shoulder_x0=196.0, shoulder_x1=206.0, head_hw=13.5, head_cx=237.0,
    # organic dome (loft of elliptical sections), centred on belly_x
    dome_z0=2.3, dome_z1=5.0,
    dome_a0=25.2, dome_b0=21.2,          # base ellipse semi-axes (at dome_z0)
    dome_a1=20.5, dome_b1=17.5,          # top plateau semi-axes (at dome_z1)
    dome_n=7,                            # number of loft sections
    # badge on the dome top centre
    logo_x=148.0, logo_size=16.0, logo_h=0.5, logo_corner_r=4.0,
    # sealed NFC chamber under the badge (tag dropped in at print pause)
    chamber_R=15.2, chamber_floor=2.0, chamber_ceiling=4.2,
    # closure
    stud_x=240.0,
    stud_stem_r=1.9, stud_stem_top=4.7, stud_cap_r=2.7, stud_cap_bot=5.5,
    stud_cap_top=6.1, stud_cap_top_r=2.0, stud_top=6.8,
    holes=[27.0, 34.0, 41.0, 48.0, 55.0, 62.0, 69.0, 76.0, 83.0], hole_r=2.5,
    edge_fillet=0.6,
)

LOG = []


def log(*a):
    LOG.append(" ".join(str(x) for x in a))


def flush_log():
    try:
        with open(os.path.join(SCRIPTS, "build_log.txt"), "w", encoding="utf-8") as fh:
            fh.write("\n".join(LOG))
    except Exception:
        pass


# ----------------------------------------------------------------------------
# Sketch helpers
# ----------------------------------------------------------------------------
sm = None
fm = None
ext = None
d = None


def sketch_begin(plane_name):
    d.ClearSelection2(True)
    ok = ext.SelectByID2(plane_name, "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    if not ok:
        raise RuntimeError("cannot select plane " + plane_name)
    sm.InsertSketch(True)
    sm.AddToDB = True


def last_sketch_name():
    sk = None
    f = d.FirstFeature
    while f is not None:
        if f.GetTypeName2 == "ProfileFeature":
            sk = f.Name
        f = f.GetNextFeature
    return sk


def sketch_end_select():
    sm.AddToDB = False
    sm.InsertSketch(True)  # close sketch
    d.ClearSelection2(True)
    sk = last_sketch_name()
    ok = ext.SelectByID2(sk, "SKETCH", 0, 0, 0, False, 0, NOTHING, 0)
    if not ok:
        raise RuntimeError("cannot select sketch " + str(sk))
    return sk


def line2d(x1, y1, x2, y2):
    sm.CreateLine(x1 * M, y1 * M, 0.0, x2 * M, y2 * M, 0.0)


def polyline(pts, close=True):
    n = len(pts)
    rng = n if close else n - 1
    for i in range(rng):
        a = pts[i]
        b = pts[(i + 1) % n]
        if abs(a[0] - b[0]) < 1e-9 and abs(a[1] - b[1]) < 1e-9:
            continue
        line2d(a[0], a[1], b[0], b[1])


def circle(cx, cy, r):
    return sm.CreateCircleByRadius(cx * M, cy * M, 0.0, r * M)


def arc(cx, cy, r, a0_deg, a1_deg):
    """CCW arc from angle a0 to a1 (degrees)."""
    a0 = math.radians(a0_deg)
    a1 = math.radians(a1_deg)
    x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
    x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
    return sm.CreateArc(cx * M, cy * M, 0.0, x0 * M, y0 * M, 0.0, x1 * M, y1 * M, 0.0, 1)


def revolve_sketch_coords(x_axis, r, z):
    """Top-plane sketch coords for a point at radius r from a vertical axis at x_axis, height z."""
    return (x_axis + r, -z)


def mass_props():
    mp = ext.CreateMassProperty
    return mp.Volume, mp.SurfaceArea


def feature_names():
    names = []
    f = d.FirstFeature
    while f is not None:
        names.append(f.Name + " | " + f.GetTypeName2)
        f = f.GetNextFeature
    return names


# ----------------------------------------------------------------------------
# Feature helpers
# ----------------------------------------------------------------------------
def extrude_boss(depth_mm, merge=True):
    dep = depth_mm * M
    feat = fm.FeatureExtrusion2(True, False, False, 0, 0, dep, dep, False, False, False, False,
                                0.0, 0.0, False, False, False, False, merge, True, True, 0, 0.0, False)
    if feat is None:
        raise RuntimeError("FeatureExtrusion2 returned None")
    return feat


def extrude_cut(depth_mm, through_all=False, flip_dir=False):
    if through_all:
        ec, dep = 1, 0.0
    else:
        ec, dep = 0, depth_mm * M
    return fm.FeatureCut3(True, False, flip_dir, ec, 0, dep, 0.0, False, False, False, False,
                          0.0, 0.0, False, False, False, False, False, False, False, False, False,
                          False, 0, 0.0, False)


def revolve(is_cut=False, reverse=False):
    feat = fm.FeatureRevolve2(True, True, False, is_cut, reverse, False, 0, 0, 2.0 * math.pi, 0,
                               False, False, 0.01, 0.01, 0, 0, 0, True, True, True)
    if feat is None:
        raise RuntimeError("FeatureRevolve2 returned None")
    return feat


# ----------------------------------------------------------------------------
# Geometry builders
# ----------------------------------------------------------------------------
def smoothstep(t):
    return 3 * t * t - 2 * t * t * t


def belly_halfwidth(x):
    l = P["belly_L"]
    dx = x - P["belly_x"]
    if abs(dx) >= l:
        return P["W"] / 2.0
    return P["W"] / 2.0 + P["belly_B"] * math.cos(math.pi * dx / (2.0 * l)) ** 2


def band_outline_pts():
    """Closed CCW outline of the band plan view (mm), with smooth belly swell."""
    r, W, hw = P["tail_R"], P["W"], P["head_hw"]
    x0, x1, cx = P["shoulder_x0"], P["shoulder_x1"], P["head_cx"]
    bx, bl = P["belly_x"], P["belly_L"]
    nb = 68  # bump segments
    n = 16
    # ---- bottom edge, left -> right
    line2d(r, -W / 2, bx - bl, -W / 2)
    prev = (bx - bl, -belly_halfwidth(bx - bl))
    for i in range(1, nb + 1):
        x = bx - bl + 2.0 * bl * i / nb
        p = (x, -belly_halfwidth(x))
        line2d(prev[0], prev[1], p[0], p[1])
        prev = p
    line2d(bx + bl, -W / 2, x0, -W / 2)
    # shoulder (bottom): (x0,-10) -> (x1,-13.5)
    prev = (x0, -W / 2)
    for i in range(1, n + 1):
        t = i / n
        p = (x0 + (x1 - x0) * t, -W / 2 - (hw - W / 2) * smoothstep(t))
        line2d(prev[0], prev[1], p[0], p[1])
        prev = p
    line2d(x1, -hw, cx, -hw)
    arc(cx, 0.0, hw, -90.0, 90.0)                 # head end
    line2d(cx, hw, x1, hw)
    # shoulder (top): (x1,13.5) -> (x0,10)
    prev = (x1, hw)
    for i in range(1, n + 1):
        t = i / n
        p = (x1 - (x1 - x0) * t, hw - (hw - W / 2) * smoothstep(t))
        line2d(prev[0], prev[1], p[0], p[1])
        prev = p
    # ---- top edge, right -> left
    line2d(x0, W / 2, bx + bl, W / 2)
    prev = (bx + bl, belly_halfwidth(bx + bl))
    for i in range(1, nb + 1):
        x = bx + bl - 2.0 * bl * i / nb
        p = (x, belly_halfwidth(x))
        line2d(prev[0], prev[1], p[0], p[1])
        prev = p
    line2d(bx - bl, W / 2, r, W / 2)
    arc(r, 0.0, r, 90.0, 270.0)                   # tail tip


def dome_section(f):
    """Ellipse semi-axes (a,b) and z at loft fraction f in [0,1] (smoothstep distribution)."""
    s = smoothstep(f)
    z = P["dome_z0"] + (P["dome_z1"] - P["dome_z0"]) * f
    a = P["dome_a0"] - (P["dome_a0"] - P["dome_a1"]) * s
    b = P["dome_b0"] - (P["dome_b0"] - P["dome_b1"]) * s
    return a, b, z


def expected_dome_volume():
    n = 400
    vol = 0.0
    prev_a, prev_b, prev_z = dome_section(0.0)
    prev_A = math.pi * prev_a * prev_b
    for i in range(1, n + 1):
        a, b, z = dome_section(i / n)
        A = math.pi * a * b
        vol += 0.5 * (A + prev_A) * (z - prev_z)
        prev_a, prev_b, prev_z, prev_A = a, b, z, A
    return vol


def expected_band_volume():
    # shoelace over a dense sampling of the outline function
    W = P["W"]
    pts = []
    xs = [i * 0.25 for i in range(0, int(250.5 / 0.25) + 1)]
    # build polygon: bottom edge (x increasing) from 0..250.5 approximated incl. arcs analytically below
    # simpler: numeric integration of area A = integral width dx + end areas
    # straight strap + belly + shoulders + head
    x0, x1, cx, hw = P["shoulder_x0"], P["shoulder_x1"], P["head_cx"], P["head_hw"]
    bx, bl = P["belly_x"], P["belly_L"]
    area = 0.0
    # tail semicircle r=10
    r = P["tail_R"]
    area += 0.5 * math.pi * r * r
    # straight part x=r .. bx-bl  width W
    area += (bx - bl - r) * W
    # belly x from bx-bl .. bx+bl: numeric integral of 2*w(x)
    n = 4000
    for i in range(n):
        x = bx - bl + 2.0 * bl * (i + 0.5) / n
        area += 2.0 * belly_halfwidth(x) * (2.0 * bl / n)
    area += (x0 - (bx + bl)) * W
    # shoulders x0..x1: width goes from W to 2*hw with a symmetric smoothstep -> mean = W/2 + hw
    area += (x1 - x0) * (W / 2.0 + hw)
    area += (cx - x1) * 2 * hw
    area += 0.5 * math.pi * hw * hw
    return area * P["T"]


def revolve_volume(profile):
    """Volume (mm3) of a closed (r,z) polygon revolved about the axis (Pappus / frustum sum)."""
    v = 0.0
    for i in range(len(profile)):
        r1, z1 = profile[i]
        r2, z2 = profile[(i + 1) % len(profile)]
        v += math.pi / 3.0 * (z2 - z1) * (r1 * r1 + r1 * r2 + r2 * r2)
    return v


def build():
    global sm, fm, ext, d
    t_start = time.time()
    d = sw.NewDocument(TEMPLATE, 0, 0, 0)
    if d is None:
        raise RuntimeError("NewDocument failed")
    sm, fm, ext = d.SketchManager, d.FeatureManager, d.Extension

    # ---------------- 1. Band with organic belly -----------------------------
    sketch_begin("Front Plane")
    band_outline_pts()
    sketch_end_select()
    feat = extrude_boss(P["T"])
    v1, a1 = mass_props()
    log("1 band extrude: %s  V=%.1f mm3 (expected ~%.1f)" % (feat.Name, v1 * 1e9, expected_band_volume()))

    # ---------------- 2. Edge fillet on band outline -------------------------
    if P["edge_fillet"] > 0:
        try:
            R = P["edge_fillet"]
            d.ClearSelection2(True)
            ok1 = ext.SelectByID2("", "EDGE", 0.095, 0.010, 0.0024, False, 1, NOTHING, 0)
            ok2 = ext.SelectByID2("", "EDGE", 0.095, 0.010, 0.0, True, 1, NOTHING, 0)
            log("   fillet edge select:", ok1, ok2)
            r_arr = win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, (R * M,))
            zero_arr = win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, (0.0,))
            ff = fm.FeatureFillet3(195, R * M, R * M, 0.0, 0, 0, 0, r_arr, r_arr, zero_arr,
                                   zero_arr, zero_arr, zero_arr, zero_arr)
            v2, a2 = mass_props()
            log("2 edge fillet R=%.2f: %s  V=%.1f mm3 (dV=%.2f)" % (R, ff.Name if ff else None, v2 * 1e9, (v2 - v1) * 1e9))
        except Exception as e:
            log("2 edge fillet FAILED:", e)
            log(traceback.format_exc())
        d.ClearSelection2(True)

    # ---------------- 3. Organic dome (loft of elliptical sections) ----------
    px = P["belly_x"]
    n = P["dome_n"]
    prof_sketches = []
    for i in range(n):
        f = i / (n - 1.0)
        a, b, z = dome_section(f)
        d.ClearSelection2(True)
        ok = ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
        rp = fm.InsertRefPlane(8, z * M, 0, 0, 0, 0)
        if rp is None:
            raise RuntimeError("InsertRefPlane failed for dome section %d" % i)
        rp_name = rp.Name
        sketch_begin(rp_name)
        el = sm.CreateEllipse(px * M, 0.0, 0.0, (px + a) * M, 0.0, 0.0, px * M, b * M, 0.0)
        if el is None:
            raise RuntimeError("CreateEllipse failed for dome section %d" % i)
        sk = sketch_end_select()
        prof_sketches.append(sk)
        log("   dome section %d: z=%.2f a=%.2f b=%.2f  %s (%s)" % (i, z, a, b, sk, rp_name))
    # select profiles in order and loft
    d.ClearSelection2(True)
    ok_all = True
    for i, sk in enumerate(prof_sketches):
        ok = ext.SelectByID2(sk, "SKETCH", 0, 0, 0, (i > 0), 0, NOTHING, 0)
        ok_all = ok_all and bool(ok)
    log("   loft profiles selected:", ok_all)
    feat = fm.InsertProtrusionBlend2(False, True, False, 1.0, 0, 0, 1.0, 1.0, False, False,
                                     False, 0.0, 0.0, 0, True, True, True, 0)
    v3, a3 = mass_props()
    log("3 dome loft: %s  V=%.1f mm3 (dV=%.1f, expected ~+%.1f)" % (
        feat.Name if feat else None, v3 * 1e9, (v3 - v2) * 1e9, expected_dome_volume() - math.pi * P["dome_a0"] * P["dome_b0"] * (P["T"] - P["dome_z0"])))
    if feat is None:
        raise RuntimeError("Dome loft failed")

    # ---------------- 4. Badge tile on dome top ------------------------------
    S = P["logo_size"]
    cx_logo = P["logo_x"]
    tile_pts = logo_geom.rounded_rect(S, S, P["logo_corner_r"], cx_logo, 0.0, n=10)
    sketch_begin("Front Plane")
    polyline(tile_pts)
    sketch_end_select()
    feat = extrude_boss(P["dome_z1"] + P["logo_h"])
    v4, a4 = mass_props()
    log("4 badge tile: %s  V=%.1f mm3 (dV=%.1f)" % (feat.Name, v4 * 1e9, (v4 - v3) * 1e9))

    # ---------------- 5. Badge engraving -------------------------------------
    d.ClearSelection2(True)
    ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    rp = fm.InsertRefPlane(8, (P["dome_z1"] + P["logo_h"]) * M, 0, 0, 0, 0)
    if rp is None:
        raise RuntimeError("InsertRefPlane failed for badge")
    rp_name = rp.Name
    with open(os.path.join(SCRIPTS, "logo_polys.json")) as _fh:
        glyphs = json.load(_fh)
    k_scale = S / glyphs["size_mm"]
    cradle = [(cx_logo + x * k_scale, y * k_scale) for x, y in glyphs["cradle"]]
    heart = [(cx_logo + x * k_scale, y * k_scale) for x, y in glyphs["heart"]]

    def area(poly):
        s = 0.0
        for i in range(len(poly)):
            x1, y1 = poly[i]
            x2, y2 = poly[(i + 1) % len(poly)]
            s += x1 * y2 - x2 * y1
        return abs(s) / 2.0
    a_glyph = area(cradle) + area(heart)
    log("   glyph area = %.2f mm2, expected dV = %.2f mm3" % (a_glyph, a_glyph * P["logo_h"]))
    sketch_begin(rp_name)
    polyline(cradle)
    polyline(heart)
    sketch_end_select()
    feat = extrude_cut(P["logo_h"], through_all=False, flip_dir=False)
    v5, a5 = mass_props()
    log("5 badge engrave: %s  V=%.1f mm3 (dV=%.2f, expected ~-%.2f)" % (
        feat.Name if feat else None, v5 * 1e9, (v5 - v4) * 1e9, a_glyph * P["logo_h"]))

    # ---------------- 6. Sealed NFC chamber (internal revolve cut) -----------
    ch = [(0.0, P["chamber_floor"]), (P["chamber_R"], P["chamber_floor"]),
          (P["chamber_R"], P["chamber_ceiling"]), (0.0, P["chamber_ceiling"])]
    v_ch_exp = revolve_volume(ch)
    log("   chamber expected removed = %.1f mm3" % v_ch_exp)
    sketch_begin("Top Plane")
    sm.CreateCenterLine(px * M, 0.0, 0.0, px * M, -8.0 * M, 0.0)
    polyline([revolve_sketch_coords(px, r_, z_) for r_, z_ in ch])
    sketch_end_select()
    feat = revolve(is_cut=True)
    v6, a6 = mass_props()
    log("6 NFC chamber revolve cut: %s  V=%.1f mm3 (dV=%.1f, expected ~-%.1f)" % (
        feat.Name if feat else None, v6 * 1e9, (v6 - v5) * 1e9, v_ch_exp))

    # ---------------- 7. Stud revolve boss -----------------------------------
    sx = P["stud_x"]
    stud = [(0.0, P["T"]), (P["stud_stem_r"], P["T"]), (P["stud_stem_r"], P["stud_stem_top"]),
            (P["stud_cap_r"], P["stud_cap_bot"]), (P["stud_cap_r"], P["stud_cap_top"]),
            (P["stud_cap_top_r"], P["stud_top"]), (0.0, P["stud_top"])]
    sketch_begin("Top Plane")
    sm.CreateCenterLine(sx * M, 0.0, 0.0, sx * M, -8.0 * M, 0.0)
    polyline([revolve_sketch_coords(sx, r_, z_) for r_, z_ in stud])
    sketch_end_select()
    feat = revolve(is_cut=False)
    v7, a7 = mass_props()
    log("7 stud revolve: %s  V=%.1f mm3 (dV=%.1f)" % (feat.Name, v7 * 1e9, (v7 - v6) * 1e9))

    # ---------------- 8. Adjustment holes ------------------------------------
    sketch_begin("Front Plane")
    for hx in P["holes"]:
        circle(hx, 0.0, P["hole_r"])
    sketch_end_select()
    feat = extrude_cut(0.0, through_all=True, flip_dir=True)
    v_final, a_final = mass_props()
    exp_holes = len(P["holes"]) * math.pi * P["hole_r"] ** 2 * P["T"]
    log("8 holes cut: %s  V=%.1f mm3 (dV=%.1f, expected ~-%.1f)" % (
        feat.Name if feat else None, v_final * 1e9, (v_final - v7) * 1e9, exp_holes))

    # ---------------- summary -------------------------------------------------
    vol_mm3 = v_final * 1e9
    mass_g = v_final * 1e6 * TPU_DENSITY_G_CM3
    bb = d.GetPartBox(True)
    log("FINAL volume = %.2f mm3  surface = %.1f mm2" % (vol_mm3, a_final * 1e6))
    log("FINAL mass @1.20 g/cm3 = %.2f g" % mass_g)
    log("FINAL bbox mm: X[%.2f, %.2f] Y[%.2f, %.2f] Z[%.2f, %.2f]" % (
        bb[0] / M, bb[3] / M, bb[1] / M, bb[4] / M, bb[2] / M, bb[5] / M))
    log("features:")
    for n_ in feature_names():
        log("   ", n_)
    log("build time %.1fs" % (time.time() - t_start))
    return d


try:
    d = build()
    log("BUILD OK")
except Exception as e:
    log("BUILD FAILED:", e)
    log(traceback.format_exc())
    try:
        log("features so far:")
        for n_ in feature_names():
            log("   ", n_)
    except Exception:
        pass

flush_log()
print("\n".join(LOG))
