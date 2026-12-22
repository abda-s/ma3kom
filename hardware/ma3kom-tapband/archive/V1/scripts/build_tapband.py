# -*- coding: utf-8 -*-
"""Build the Ma3kom TapBand (TPU NFC wristband) inside SolidWorks via COM.
Executed inside the SolidWorks MCP `execute_python` context (globals: sw).
All drawing is done in metres (SolidWorks API internal unit).
"""
import sys, os, math, time, traceback, importlib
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
    T=2.4, W=20.0,               # strap thickness / width
    tail_R=10.0,                 # tail tip radius (= W/2)
    shoulder_x0=196.0, shoulder_x1=206.0, head_hw=13.5,   # widened anchor head
    head_cx=237.0,               # centre of head end semicircle (R = head_hw)
    stud_x=240.0,
    stud_stem_r=1.9, stud_stem_top=4.7, stud_cap_r=2.7, stud_cap_bot=5.5,
    stud_cap_top=6.1, stud_cap_top_r=2.0, stud_top=6.8,
    holes=[27.0, 34.0, 41.0, 48.0, 55.0, 62.0, 69.0, 76.0, 83.0], hole_r=2.5,
    pod_x=148.0, pod_R=19.0, pod_top=7.5, pod_round=1.5, pod_straight_top=6.0,
    pocket_floor=4.8, cav_R=15.5, cav_top=6.45, lip_R=14.6, lip_top=7.35, mouth_R=15.1,
    notch_w=2.4, notch_r0=14.2, notch_r1=16.4, notch_depth=1.3,
    logo_x=100.0, logo_size=16.0, logo_h=0.6, logo_corner_r=4.0,
    edge_fillet=0.6,
)

LOG = []


def log(*a):
    s = " ".join(str(x) for x in a)
    LOG.append(s)


def flush_log():
    try:
        with open(os.path.join(SCRIPTS, "build_log.txt"), "w", encoding="utf-8") as fh:
            fh.write("\n".join(LOG))
    except Exception:
        pass


def mm2m(v):
    return v * M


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
    feat = fm.FeatureCut3(True, False, flip_dir, ec, 0, dep, 0.0, False, False, False, False,
                          0.0, 0.0, False, False, False, False, False, False, False, False, False,
                          False, 0, 0.0, False)
    return feat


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


def band_outline_pts():
    """Closed CCW outline of the band plan view (mm)."""
    r, W, hw = P["tail_R"], P["W"], P["head_hw"]
    x0, x1, cx = P["shoulder_x0"], P["shoulder_x1"], P["head_cx"]
    n = 16
    # bottom edge
    line2d(r, -W / 2, x0, -W / 2)
    # shoulder (bottom): (x0,-10) -> (x1,-13.5)
    prev = (x0, -W / 2)
    for i in range(1, n + 1):
        t = i / n
        p = (x0 + (x1 - x0) * t, -W / 2 - (hw - W / 2) * smoothstep(t))
        line2d(prev[0], prev[1], p[0], p[1])
        prev = p
    # bottom of head to arc start
    line2d(x1, -hw, cx, -hw)
    # head end arc: -90 -> +90 (through 0 deg)
    arc(cx, 0.0, hw, -90.0, 90.0)
    # top of head back to shoulder
    line2d(cx, hw, x1, hw)
    # shoulder (top): (x1,13.5) -> (x0,10)
    prev = (x1, hw)
    for i in range(1, n + 1):
        t = i / n
        p = (x1 - (x1 - x0) * t, hw - (hw - W / 2) * smoothstep(t))
        line2d(prev[0], prev[1], p[0], p[1])
        prev = p
    # top edge
    line2d(x0, W / 2, r, W / 2)
    # tail arc: 90 -> 270 (through 180 deg)
    arc(r, 0.0, r, 90.0, 270.0)


def build():
    global sm, fm, ext, d
    t_start = time.time()
    # fresh part
    d = sw.NewDocument(TEMPLATE, 0, 0, 0)
    if d is None:
        raise RuntimeError("NewDocument failed")
    sm, fm, ext = d.SketchManager, d.FeatureManager, d.Extension

    # ---------------- 1. Band ------------------------------------------------
    sketch_begin("Front Plane")
    band_outline_pts()
    sk = sketch_end_select()
    feat = extrude_boss(P["T"])
    v1, a1 = mass_props()
    log("1 band extrude: %s  V=%.1f mm3 (expected ~12565)" % (feat.Name, v1 * 1e9))

    # ---------------- 2. Edge fillet on band outline -------------------------
    if P["edge_fillet"] > 0:
        try:
            R = P["edge_fillet"]
            d.ClearSelection2(True)
            sel = []
            # top (+Z) outline edge along +Y side and bottom (z=0) outline edge along +Y side
            ok1 = ext.SelectByID2("", "EDGE", mm2m(150.0), mm2m(10.0), mm2m(P["T"]), False, 1, NOTHING, 0)
            ok2 = ext.SelectByID2("", "EDGE", mm2m(150.0), mm2m(10.0), 0.0, True, 1, NOTHING, 0)
            log("   fillet edge select:", ok1, ok2)
            vals = (R * M,)
            r_arr = win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, vals)
            zero_arr = win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, (0.0,))
            ff = fm.FeatureFillet3(195, R * M, R * M, 0.0, 0, 0, 0, r_arr, r_arr, zero_arr,
                                   zero_arr, zero_arr, zero_arr, zero_arr)
            v2, a2 = mass_props()
            log("2 edge fillet R=%.2f: %s  V=%.1f mm3 (dV=%.2f)" % (R, ff.Name if ff else None, v2 * 1e9, (v2 - v1) * 1e9))
        except Exception as e:
            log("2 edge fillet FAILED:", e)
            log(traceback.format_exc())
        d.ClearSelection2(True)

    # ---------------- 3. Logo tile -------------------------------------------
    S = P["logo_size"]
    cx_logo = P["logo_x"]
    tile_pts = logo_geom.rounded_rect(S, S, P["logo_corner_r"], cx_logo, 0.0, n=10)
    sketch_begin("Front Plane")
    polyline(tile_pts)
    sketch_end_select()
    feat = extrude_boss(P["T"] + P["logo_h"])
    v_before_logo, _ = mass_props()
    log("3 logo tile: %s  V=%.1f mm3" % (feat.Name, v_before_logo * 1e9))

    # ---------------- 4. Logo engraving --------------------------------------
    # reference plane at z = T + logo_h
    d.ClearSelection2(True)
    ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    rp = fm.InsertRefPlane(8, (P["T"] + P["logo_h"]) * M, 0, 0, 0, 0)
    if rp is None:
        raise RuntimeError("InsertRefPlane failed")
    rp_name = rp.Name
    log("4 ref plane:", rp_name)
    import json as _json
    with open(os.path.join(SCRIPTS, "logo_polys.json")) as _fh:
        glyphs = _json.load(_fh)
    k_scale = S / glyphs["size_mm"]
    cradle = [(cx_logo + x * k_scale, y * k_scale) for x, y in glyphs["cradle"]]
    heart = [(cx_logo + x * k_scale, y * k_scale) for x, y in glyphs["heart"]]
    log("   glyph pts cradle=%d heart=%d" % (len(cradle), len(heart)))
    # area estimate (shoelace)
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
    v_after_glyph, _ = mass_props()
    log("4 logo engrave: %s  V=%.1f mm3 (dV=%.2f, expected ~-%.2f)" % (
        feat.Name if feat else None, v_after_glyph * 1e9, (v_after_glyph - v_before_logo) * 1e9, a_glyph * P["logo_h"]))

    # ---------------- 5. Pod revolve boss ------------------------------------
    px, pR, ptop, pr = P["pod_x"], P["pod_R"], P["pod_top"], P["pod_round"]
    prof = [(0.0, 0.0), (pR, 0.0), (pR, P["pod_straight_top"])]
    # roundover arc: centre (pR - pr, pod_straight_top), from angle 0 to 90
    for i in range(1, 10):
        th = math.radians(90.0 * i / 9.0)
        prof.append((pR - pr + pr * math.cos(th), P["pod_straight_top"] + pr * math.sin(th)))
    prof.append((pR - pr, ptop))
    prof.append((0.0, ptop))
    sketch_begin("Top Plane")
    sm.CreateCenterLine(px * M, 0.0, 0.0, px * M, -8.0 * M, 0.0)
    polyline([revolve_sketch_coords(px, r_, z_) for r_, z_ in prof])
    sketch_end_select()
    feat = revolve(is_cut=False)
    v_pod, _ = mass_props()
    log("5 pod revolve: %s  V=%.1f mm3 (dV=%.1f)" % (feat.Name, v_pod * 1e9, (v_pod - v_after_glyph) * 1e9))

    # ---------------- 6. NFC pocket revolve cut -------------------------------
    fl, cr, ct, lr, lt, mr = (P["pocket_floor"], P["cav_R"], P["cav_top"], P["lip_R"],
                              P["lip_top"], P["mouth_R"])
    pocket = [(0.0, fl), (cr, fl), (cr, ct), (lr, lt), (mr, ptop), (0.0, ptop)]
    # expected volume removed
    def rev_vol(profile):
        # profile: closed list (r,z); numeric integration via polygon Pappus (pieces)
        v = 0.0
        for i in range(len(profile)):
            r1, z1 = profile[i]
            r2, z2 = profile[(i + 1) % len(profile)]
            # frustum volume for the segment: pi/3*(z2-z1)*(r1^2+r1*r2+r2^2)
            v += math.pi / 3.0 * (z2 - z1) * (r1 * r1 + r1 * r2 + r2 * r2)
        return v
    v_rem = rev_vol(pocket) - math.pi * (0.0)  # revolved volume of profile about axis
    log("   pocket expected removed = %.1f mm3" % (v_rem))
    sketch_begin("Top Plane")
    sm.CreateCenterLine(px * M, 0.0, 0.0, px * M, -8.0 * M, 0.0)
    polyline([revolve_sketch_coords(px, r_, z_) for r_, z_ in pocket])
    sketch_end_select()
    feat = revolve(is_cut=True)
    v_pocket, _ = mass_props()
    log("6 pocket revolve cut: %s  V=%.1f mm3 (dV=%.1f, expected ~-%.1f)" % (
        feat.Name if feat else None, v_pocket * 1e9, (v_pocket - v_pod) * 1e9, v_rem))

    # ---------------- 7. Removal notch ---------------------------------------
    nr0, nr1 = px + P["notch_r0"], px + P["notch_r1"]
    nw = P["notch_w"] / 2.0
    notch = logo_geom.rounded_rect(nr1 - nr0, 2 * nw, 1.0, (nr0 + nr1) / 2.0, 0.0, n=6)
    # plane at pod top
    d.ClearSelection2(True)
    ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    rp2 = fm.InsertRefPlane(8, ptop * M, 0, 0, 0, 0)
    rp2_name = rp2.Name
    sketch_begin(rp2_name)
    polyline(notch)
    sketch_end_select()
    feat = extrude_cut(P["notch_depth"], through_all=False, flip_dir=False)
    v_notch, _ = mass_props()
    log("7 removal notch (%s): %s  V=%.1f mm3 (dV=%.1f)" % (rp2_name, feat.Name if feat else None, v_notch * 1e9, (v_notch - v_pocket) * 1e9))

    # ---------------- 8. Stud revolve boss -----------------------------------
    sx = P["stud_x"]
    stud = [(0.0, P["T"]), (P["stud_stem_r"], P["T"]), (P["stud_stem_r"], P["stud_stem_top"]),
            (P["stud_cap_r"], P["stud_cap_bot"]), (P["stud_cap_r"], P["stud_cap_top"]),
            (P["stud_cap_top_r"], P["stud_top"]), (0.0, P["stud_top"])]
    sketch_begin("Top Plane")
    sm.CreateCenterLine(sx * M, 0.0, 0.0, sx * M, -8.0 * M, 0.0)
    polyline([revolve_sketch_coords(sx, r_, z_) for r_, z_ in stud])
    sketch_end_select()
    feat = revolve(is_cut=False)
    v_stud, _ = mass_props()
    log("8 stud revolve: %s  V=%.1f mm3 (dV=%.1f)" % (feat.Name, v_stud * 1e9, (v_stud - v_notch) * 1e9))

    # ---------------- 9. Adjustment holes ------------------------------------
    sketch_begin("Front Plane")
    for hx in P["holes"]:
        circle(hx, 0.0, P["hole_r"])
    sketch_end_select()
    feat = extrude_cut(0.0, through_all=True, flip_dir=True)
    v_holes, _ = mass_props()
    exp_holes = len(P["holes"]) * math.pi * P["hole_r"] ** 2 * P["T"]
    log("9 holes cut: %s  V=%.1f mm3 (dV=%.1f, expected ~-%.1f)" % (
        feat.Name if feat else None, v_holes * 1e9, (v_holes - v_stud) * 1e9, exp_holes))

    # ---------------- 10. (no slot: closure is stud + holes, trim-to-fit tail) --
    v_final, a_final = mass_props()

    # ---------------- summary -------------------------------------------------
    vol_mm3 = v_final * 1e9
    mass_g = v_final * 1e6 * TPU_DENSITY_G_CM3
    bb = d.GetPartBox(True)
    log("FINAL volume = %.1f mm3  surface = %.1f mm2" % (vol_mm3, a_final * 1e6))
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
