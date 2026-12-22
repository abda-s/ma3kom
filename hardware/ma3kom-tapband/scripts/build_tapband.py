# -*- coding: utf-8 -*-
"""Build Ma3kom TapBand V3 ('pebble' organic one-piece TPU NFC wristband) in SolidWorks via COM.
Executed inside the SolidWorks MCP `execute_python` context (globals: sw). API units are metres.

V3 = one continuous sculpted body instead of 'plate + stacked dome + stuck-on badge':
 * every cross-section is a superellipse (flat bed face, bullnose edge, soft crown)  -> organic_geom.py
 * plan width and crown height swell together with C2 (smootherstep) blends  -> no visible steps
 * body = strap extrude + smooth loft through 43 sections (belly + shoulder) + head extrude
          + two revolved end caps (the section spun about the tip centre = same edge everywhere)
 * Ma3kom cradle+heart DEBOSSED flush into the flat crown (no raised tile)
 * sealed NFC sticker recess (one 0.2 mm layer) under the logo, sticker pressed in at a print pause
 * tuck slot through the head strap: the tail goes over the stud, then dives under the head (pin-and-tuck)
"""
import sys, os, math, time, traceback, importlib, json
import win32com.client, pythoncom

SCRIPTS = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband\scripts"
if SCRIPTS not in sys.path:
    sys.path.insert(0, SCRIPTS)
import organic_geom as G
importlib.reload(G)
P = G.P

TEMPLATE = r"C:\ProgramData\SolidWorks\SOLIDWORKS 2025\templates\Part.prtdot"
NOTHING = win32com.client.VARIANT(pythoncom.VT_DISPATCH, None)
M = 0.001
TPU_DENSITY_G_CM3 = 1.20
LOFT_X0, LOFT_X1, LOFT_STEP = 100.0, 226.0, 3.0
N_SEC_PTS = 33

LOG = []
sm = fm = ext = d = None


def log(*a):
    LOG.append(" ".join(str(x) for x in a))


def flush_log():
    with open(os.path.join(SCRIPTS, "build_log.txt"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(LOG))


def vol_mm3():
    return ext.CreateMassProperty.Volume * 1e9


def last_sketch_name():
    sk = None
    f = d.FirstFeature
    while f is not None:
        if f.GetTypeName2 == "ProfileFeature":
            sk = f.Name
        f = f.GetNextFeature
    return sk


def sketch_begin(plane_name):
    d.ClearSelection2(True)
    if not ext.SelectByID2(plane_name, "PLANE", 0, 0, 0, False, 0, NOTHING, 0):
        raise RuntimeError("cannot select plane " + plane_name)
    sm.InsertSketch(True)
    sm.AddToDB = True


def sketch_end(select=True):
    sm.AddToDB = False
    sm.InsertSketch(True)
    d.ClearSelection2(True)
    sk = last_sketch_name()
    if select and not ext.SelectByID2(sk, "SKETCH", 0, 0, 0, False, 0, NOTHING, 0):
        raise RuntimeError("cannot select sketch " + str(sk))
    return sk


def m2s_fn():
    """model(mm) -> sketch(m) mapper for the active sketch."""
    a = tuple(sm.ActiveSketch.ModelToSketchTransform.ArrayData)

    def f(x, y, z):
        x, y, z = x * M, y * M, z * M
        return (x * a[0] + y * a[3] + z * a[6] + a[9], x * a[1] + y * a[4] + z * a[7] + a[10])
    return f


def plane_at_x(x):
    d.ClearSelection2(True)
    ext.SelectByID2("Right Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    if abs(x) < 1e-9:
        return "Right Plane"
    rp = fm.InsertRefPlane(8, x * M, 0, 0, 0, 0)
    if rp is None:
        raise RuntimeError("InsertRefPlane failed at x=%s" % x)
    return rp.Name


def plane_at_z(z):
    d.ClearSelection2(True)
    ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    rp = fm.InsertRefPlane(8, z * M, 0, 0, 0, 0)
    if rp is None:
        raise RuntimeError("InsertRefPlane failed at z=%s" % z)
    return rp.Name


def spline(m2s, pts_model):
    flat = []
    for (x, y, z) in pts_model:
        sx, sy = m2s(x, y, z)
        flat += [sx, sy, 0.0]
    sp = sm.CreateSpline2(win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, tuple(flat)), False)
    if sp is None:
        raise RuntimeError("CreateSpline2 failed")
    return sp


def line(m2s, p, q, centre=False):
    a, b = m2s(*p), m2s(*q)
    if centre:
        return sm.CreateCenterLine(a[0], a[1], 0.0, b[0], b[1], 0.0)
    return sm.CreateLine(a[0], a[1], 0.0, b[0], b[1], 0.0)


def section_sketch(x, half=False):
    """Closed section at station x (full or +y half for the cap revolves). Returns sketch name."""
    pl = plane_at_x(x)
    sketch_begin(pl)
    m2s = m2s_fn()
    pts = G.section_pts(x, N_SEC_PTS)
    w, t = G.hw(x), G.T(x)
    if not half:
        spline(m2s, [(x, y, z) for y, z in pts])
        line(m2s, (x, -w, 0.0), (x, w, 0.0))
    else:
        hp = [(y, z) for y, z in pts if y >= -1e-9]          # +hw .. 0 (top centre)
        # snap the last point EXACTLY onto the axis. (Appending a 2nd point 1e-7 mm away made
        # SolidWorks silently degenerate the spline into a straight line -> conical caps.)
        hp[-1] = (0.0, t)
        spline(m2s, [(x, y, z) for y, z in hp])
        line(m2s, (x, 0.0, t), (x, 0.0, 0.0))
        line(m2s, (x, 0.0, 0.0), (x, w, 0.0))
        line(m2s, (x, 0.0, -1.0), (x, 0.0, t + 1.0), centre=True)
    return sketch_end(select=True)


def extrude(depth_mm, reverse=False, merge=True):
    dep = depth_mm * M
    f = fm.FeatureExtrusion2(True, False, reverse, 0, 0, dep, dep, False, False, False, False,
                             0.0, 0.0, False, False, False, False, merge, True, True, 0, 0.0, False)
    if f is None:
        raise RuntimeError("FeatureExtrusion2 returned None")
    return f


def extrude_cut(depth_mm, through_all=False, flip_dir=False):
    ec, dep = (1, 0.0) if through_all else (0, depth_mm * M)
    return fm.FeatureCut3(True, False, flip_dir, ec, 0, dep, 0.0, False, False, False, False,
                          0.0, 0.0, False, False, False, False, False, False, False, False, False,
                          False, 0, 0.0, False)


def revolve(angle=2 * math.pi, is_cut=False, reverse=False):
    f = fm.FeatureRevolve2(True, True, False, is_cut, reverse, False, 0, 0, angle, 0,
                           False, False, 0.01, 0.01, 0, 0, 0, True, True, True)
    if f is None:
        raise RuntimeError("FeatureRevolve2 returned None")
    return f


def bbox():
    b = d.GetPartBox(True)
    return [round(v / M, 3) for v in b]


def tight_bbox():
    b = d.GetBodies2(0, True)[0]
    out = []
    for ax in range(3):
        lo = b.GetExtremePoint(*[-1.0 if i == ax else 0.0 for i in range(3)])
        hi = b.GetExtremePoint(*[1.0 if i == ax else 0.0 for i in range(3)])
        out.append((round(lo[1 + ax] / M, 3), round(hi[1 + ax] / M, 3)))
    return [out[0][0], out[1][0], out[2][0], out[0][1], out[1][1], out[2][1]]


def top_plane_poly(pts_xz):
    """Top Plane sketch: model (x, z) -> sketch (x, -z)."""
    n = len(pts_xz)
    for i in range(n):
        (x1, z1), (x2, z2) = pts_xz[i], pts_xz[(i + 1) % n]
        sm.CreateLine(x1 * M, -z1 * M, 0.0, x2 * M, -z2 * M, 0.0)


def front_poly(pts):
    n = len(pts)
    for i in range(n):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
        if abs(x1 - x2) < 1e-9 and abs(y1 - y2) < 1e-9:
            continue
        sm.CreateLine(x1 * M, y1 * M, 0.0, x2 * M, y2 * M, 0.0)


def build():
    global sm, fm, ext, d
    t0 = time.time()
    d = sw.NewDocument(TEMPLATE, 0, 0, 0)
    sm, fm, ext = d.SketchManager, d.FeatureManager, d.Extension
    tx, hx = P["tail_cx"], P["head_cx"]

    # 1. strap: constant section extruded x = tail_cx .. LOFT_X0 ---------------------------
    section_sketch(tx)
    f = extrude(LOFT_X0 - tx)
    log("1 strap extrude %s  V=%.1f  bbox=%s" % (f.Name, vol_mm3(), bbox()))

    # 2. organic loft through the belly + shoulder ------------------------------------------
    stations = []
    x = LOFT_X0
    while x <= LOFT_X1 + 1e-9:
        stations.append(round(x, 3))
        x += LOFT_STEP
    sks = [section_sketch(s) for s in stations]
    d.ClearSelection2(True)
    for i, sk in enumerate(sks):
        ext.SelectByID2(sk, "SKETCH", 0, 0, 0, i > 0, 0, NOTHING, 0)
    v_before = vol_mm3()
    f = fm.InsertProtrusionBlend2(False, True, False, 1.0, 1, 1, 1.0, 1.0, False, False,
                                  False, 0.0, 0.0, 0, True, True, True, 0)
    if f is None:
        log("   loft with normal-to-profile tangency failed; retrying with none")
        d.ClearSelection2(True)
        for i, sk in enumerate(sks):
            ext.SelectByID2(sk, "SKETCH", 0, 0, 0, i > 0, 0, NOTHING, 0)
        f = fm.InsertProtrusionBlend2(False, True, False, 1.0, 0, 0, 1.0, 1.0, False, False,
                                      False, 0.0, 0.0, 0, True, True, True, 0)
    if f is None:
        raise RuntimeError("body loft failed")
    log("2 loft %s through %d sections (x=%.0f..%.0f)  dV=%.1f  bbox=%s" % (
        f.Name, len(sks), stations[0], stations[-1], vol_mm3() - v_before, bbox()))

    # 3. head: constant section x = LOFT_X1 .. head_cx --------------------------------------
    section_sketch(LOFT_X1)
    f = extrude(hx - LOFT_X1)
    log("3 head extrude %s  V=%.1f  bbox=%s" % (f.Name, vol_mm3(), bbox()))

    # 4/5. revolved end caps (half section spun 180 deg about the tip centre) -------------
    for name, cx, want_min in (("tail", tx, True), ("head", hx, False)):
        v0 = vol_mm3()
        section_sketch(cx, half=True)
        f = revolve(angle=math.pi)
        bb = bbox()
        ok = (bb[0] < 0.5) if want_min else (bb[3] > P["L"] - 0.5)
        if not ok:
            d.EditUndo2(1)
            sk = last_sketch_name()
            d.ClearSelection2(True)
            ext.SelectByID2(sk, "SKETCH", 0, 0, 0, False, 0, NOTHING, 0)
            f = revolve(angle=math.pi, reverse=True)
            bb = bbox()
        w_, t_, p_ = G.hw(cx), G.T(cx), G.pexp(cx)
        exp = sum(G.ztop_sec(w_ * (i + .5) / 2000, w_, t_, p_) * math.pi * w_ * (i + .5) / 2000 * w_ / 2000
                  for i in range(2000))
        dv = vol_mm3() - v0
        log("%d %s cap %s  dV=%.1f (analytic %.1f)  bbox=%s" % (4 if want_min else 5, name, f.Name, dv, exp, bb))
        if abs(dv - exp) > 0.03 * exp:
            raise RuntimeError("%s cap volume off (spline degenerated?)" % name)

    # 5b. the bed face must be exactly flat at z = 0 (GetPartBox is a loose control-point box,
    #     so measure the true extreme points of the B-rep instead)
    tb = tight_bbox()
    log("5b true extents mm: %s" % tb)
    if tb[2] < -1e-3:
        raise RuntimeError("body goes below the bed plane")

    v_body = vol_mm3()
    log("   bare body V=%.1f mm3 (analytic %.1f)" % (v_body, G.body_volume()))

    # 6. sealed NFC chamber ----------------------------------------------------------------
    bx = P["belly_x"]
    ch = [(0.0, P["chamber_floor"]), (P["chamber_R"], P["chamber_floor"]),
          (P["chamber_R"], P["chamber_ceiling"]), (0.0, P["chamber_ceiling"])]
    sketch_begin("Top Plane")
    sm.CreateCenterLine(bx * M, 0.0, 0.0, bx * M, -8.0 * M, 0.0)
    top_plane_poly([(bx + r, z) for r, z in ch])
    sketch_end()
    v0 = vol_mm3()
    f = revolve(is_cut=True)
    exp = math.pi * P["chamber_R"] ** 2 * (P["chamber_ceiling"] - P["chamber_floor"])
    log("6 NFC chamber %s  dV=%.1f (expected -%.1f)" % (f.Name, vol_mm3() - v0, exp))

    # 7. Ma3kom cradle + heart debossed flush into the crown -------------------------------
    with open(os.path.join(SCRIPTS, "logo_polys.json")) as fh:
        glyphs = json.load(fh)
    k = P["logo_size"] / glyphs["size_mm"]
    cradle = [(bx + x * k, y * k) for x, y in glyphs["cradle"]]
    heart = [(bx + x * k, y * k) for x, y in glyphs["heart"]]
    # sketch on a plane 1 mm ABOVE the crown and cut down through air into it (a cut from a
    # plane lying on the crown surface fails in SolidWorks)
    pl = plane_at_z(P["belly_T"] + 1.0)
    sketch_begin(pl)
    front_poly(cradle)
    front_poly(heart)
    sketch_end()
    v0 = vol_mm3()
    f = extrude_cut(1.0 + P["logo_depth"], flip_dir=False)
    log("7 logo deboss %s  dV=%.2f" % (f.Name if f else None, vol_mm3() - v0))
    if f is None or abs(vol_mm3() - v0) < 5.0:
        raise RuntimeError("logo deboss failed")

    # 8. closure stud (base sunk into the body so it always merges) ---------------------------
    sx = P["stud_x"]
    stud = [(0.0, P["stud_base"]), (P["stud_stem_r"], P["stud_base"]),
            (P["stud_stem_r"], P["stud_stem_top"]), (P["stud_cap_r"], P["stud_cap_bot"]),
            (P["stud_cap_r"], P["stud_cap_top"]), (P["stud_cap_top_r"], P["stud_top"]),
            (0.0, P["stud_top"])]
    sketch_begin("Top Plane")
    sm.CreateCenterLine(sx * M, 0.0, 0.0, sx * M, -8.0 * M, 0.0)
    top_plane_poly([(sx + r, z) for r, z in stud])
    sketch_end()
    v0 = vol_mm3()
    f = revolve()
    log("8 stud %s  dV=%.1f" % (f.Name, vol_mm3() - v0))

    # 9. adjustment holes ---------------------------------------------------------------------
    sketch_begin("Front Plane")
    for hxp in P["holes"]:
        sm.CreateCircleByRadius(hxp * M, 0.0, 0.0, P["hole_r"] * M)
    sketch_end()
    v0 = vol_mm3()
    f = extrude_cut(0.0, through_all=True, flip_dir=True)
    if f is None or abs(vol_mm3() - v0) < 1.0:
        if f is not None:
            d.EditUndo2(1)
        sk = last_sketch_name()
        d.ClearSelection2(True)
        ext.SelectByID2(sk, "SKETCH", 0, 0, 0, False, 0, NOTHING, 0)
        f = extrude_cut(0.0, through_all=True, flip_dir=False)
    log("9 holes %s  dV=%.1f" % (f.Name if f else None, vol_mm3() - v0))

    # 10. tuck slot: rounded rectangle through the head strap (long axis across the band) -------
    sx, a, b, r = P["slot_x"], P["slot_len"] / 2.0, P["slot_w"] / 2.0, P["slot_r"]
    sketch_begin("Front Plane")
    x0_, x1_, y0_, y1_ = sx - a, sx + a, -b, b
    sm.CreateLine(x1_ * M, (y0_ + r) * M, 0.0, x1_ * M, (y1_ - r) * M, 0.0)
    sm.CreateArc((x1_ - r) * M, (y1_ - r) * M, 0.0, x1_ * M, (y1_ - r) * M, 0.0, (x1_ - r) * M, y1_ * M, 0.0, 1)
    sm.CreateLine((x1_ - r) * M, y1_ * M, 0.0, (x0_ + r) * M, y1_ * M, 0.0)
    sm.CreateArc((x0_ + r) * M, (y1_ - r) * M, 0.0, (x0_ + r) * M, y1_ * M, 0.0, x0_ * M, (y1_ - r) * M, 0.0, 1)
    sm.CreateLine(x0_ * M, (y1_ - r) * M, 0.0, x0_ * M, (y0_ + r) * M, 0.0)
    sm.CreateArc((x0_ + r) * M, (y0_ + r) * M, 0.0, x0_ * M, (y0_ + r) * M, 0.0, (x0_ + r) * M, y0_ * M, 0.0, 1)
    sm.CreateLine((x0_ + r) * M, y0_ * M, 0.0, (x1_ - r) * M, y0_ * M, 0.0)
    sm.CreateArc((x1_ - r) * M, (y0_ + r) * M, 0.0, (x1_ - r) * M, y0_ * M, 0.0, x1_ * M, (y0_ + r) * M, 0.0, 1)
    sketch_end()
    v0 = vol_mm3()
    f = extrude_cut(0.0, through_all=True, flip_dir=True)
    if f is None or abs(vol_mm3() - v0) < 1.0:
        if f is not None:
            d.EditUndo2(1)
        sk = last_sketch_name()
        d.ClearSelection2(True)
        ext.SelectByID2(sk, "SKETCH", 0, 0, 0, False, 0, NOTHING, 0)
        f = extrude_cut(0.0, through_all=True, flip_dir=False)
    area = 4 * a * b - (4 - math.pi) * r * r
    log("10 tuck slot %s  dV=%.1f (plan area %.1f mm2 x ~2.4 = %.1f)" % (
        f.Name if f else None, vol_mm3() - v0, area, area * P["strap_T"]))
    if f is None or abs(vol_mm3() - v0) < 0.5 * area * P["strap_T"]:
        raise RuntimeError("tuck slot cut failed")

    # summary
    v = vol_mm3()
    bodies = d.GetBodies2(0, True)
    log("FINAL volume = %.2f mm3, mass @1.20 = %.2f g, bodies = %d" % (v, v * 1e-3 * TPU_DENSITY_G_CM3, len(bodies)))
    log("FINAL true extents mm = %s" % tight_bbox())
    log("build time %.1fs" % (time.time() - t0))


try:
    build()
    log("BUILD OK")
except Exception as e:
    log("BUILD FAILED:", e)
    log(traceback.format_exc())
flush_log()
print("\n".join(LOG))
