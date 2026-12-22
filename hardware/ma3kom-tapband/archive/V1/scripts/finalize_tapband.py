# -*- coding: utf-8 -*-
"""Finalize the Ma3kom TapBand: tidy the view, colourise, save SLDPRT/STEP/STL,
write metrics JSON and render preview images. Runs after build_tapband.py."""
import os, json, math, time, traceback
import win32com.client, pythoncom

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
CAD = os.path.join(ROOT, "cad")
EXP = os.path.join(ROOT, "exports")
REN = os.path.join(ROOT, "renders")
NOTHING = win32com.client.VARIANT(pythoncom.VT_DISPATCH, None)
M = 0.001
LOG = []


def log(*a):
    LOG.append(" ".join(str(x) for x in a))


def main():
    d = sw.ActiveDoc
    ext = d.Extension
    fm = d.FeatureManager
    sm = d.SketchManager

    # ---- hide utilities / sketches / ref geometry for clean renders ---------
    for tog, v in ((198, True), (5, False), (6, False), (196, False), (205, False), (664, False), (137, False)):
        try:
            d.SetUserPreferenceToggle(tog, v)
        except Exception as e:
            log("toggle", tog, "ERR", e)

    # ---- colour (teal TPU) : face-level so it is stored with the part ----------
    TEAL = (0.50, 0.95, 0.92, 0.90, 1.00, 0.20, 0.30, 0.0, 0.0)
    ORANGE = (1.0, 0.62, 0.36, 1.0, 1.0, 0.0, 0.1, 0.0, 0.40)
    try:
        teal_v = win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, TEAL)
        nfc = 0
        for b in d.GetBodies2(0, True):
            for fc in b.GetFaces():
                try:
                    fc.MaterialPropertyValues = teal_v
                    nfc += 1
                except Exception:
                    pass
        d.GraphicsRedraw2()
        log("teal colour set on", nfc, "faces")
    except Exception as e:
        log("colour ERR:", e)

    # ---- STL quality prefs ----------------------------------------------------
    try:
        sw.SetUserPreferenceToggle(71, True)            # swSTLDontTranslateToPositive
        sw.SetUserPreferenceIntegerValue(78, 3)         # swSTLQuality = Custom
        sw.SetUserPreferenceDoubleValue(2, 0.00005)     # swSTLDeviation (m) = 0.05 mm
        sw.SetUserPreferenceDoubleValue(3, 0.0872665)   # swSTLAngleTolerance (rad) = 5 deg
        log("STL prefs set: quality =", sw.GetUserPreferenceIntegerValue(78), "dev =", sw.GetUserPreferenceDoubleValue(2),
            "angle =", sw.GetUserPreferenceDoubleValue(3), "positive-octant translate =", sw.GetUserPreferenceToggle(71))
    except Exception as e:
        log("STL prefs ERR:", e)

    # ---- metrics ----------------------------------------------------------------
    mp = ext.CreateMassProperty
    vol = mp.Volume
    area = mp.SurfaceArea
    bb = d.GetPartBox(True)
    feats = []
    f = d.FirstFeature
    while f is not None:
        feats.append({"name": f.Name, "type": f.GetTypeName2})
        f = f.GetNextFeature
    metrics = {
        "volume_mm3": vol * 1e9,
        "surface_mm2": area * 1e6,
        "mass_g_tpu120": vol * 1e6 * 1.20,
        "bbox_mm": {"x": [bb[0] / M, bb[3] / M], "y": [bb[1] / M, bb[4] / M], "z": [bb[2] / M, bb[5] / M]},
        "features": feats,
    }
    with open(os.path.join(ROOT, "cad", "model_metrics.json"), "w") as fh:
        json.dump(metrics, fh, indent=2)
    log("volume_mm3=%.2f mass_g=%.2f" % (metrics["volume_mm3"], metrics["mass_g_tpu120"]))

    # ---- save + export ----------------------------------------------------------
    part = os.path.join(CAD, "Ma3kom_TapBand_V1.SLDPRT")
    d.SaveAs3(part, 0, 0)
    log("saved sldprt:", os.path.exists(part), os.path.getsize(part) if os.path.exists(part) else 0)
    # NOTE: the STL is exported separately by export_stl.py (run after this script as its own call),
    # because the STL tessellator must run on an idle document to produce a watertight mesh.
    for name in ("Ma3kom_TapBand_V1.step",):
        p = os.path.join(EXP, name)
        try:
            rc = d.SaveAs3(p, 0, 0)
            log("export", name, "rc=", rc, os.path.exists(p), os.path.getsize(p) if os.path.exists(p) else 0)
        except Exception as e:
            log("export", name, "ERR:", e)

    # ---- renders ----------------------------------------------------------------
    def render(view_name, view_id, fname):
        p = os.path.join(REN, fname)
        try:
            d.ClearSelection2(True)
            d.ClearSelection2(True)
            d.ShowNamedView2(view_name, view_id)
            d.ViewZoomtofit2()
            d.SaveAs3(p, 0, 0)
            log("render", fname, os.path.exists(p), os.path.getsize(p) if os.path.exists(p) else 0)
        except Exception as e:
            log("render", fname, "ERR:", e)

    render("*Front", 1, "view_front.png")
    render("*Isometric", 7, "view_iso.png")
    render("*Trimetric", 8, "view_trimetric.png")
    render("*Back", 2, "view_back.png")
    render("*Bottom", 6, "view_bottom.png")
    render("*Right", 4, "view_right.png")
    render("*Top", 5, "view_topside.png")
    render("*Left", 3, "view_left.png")

    # ---- illustrative render: 30 mm NFC coin seated in the pocket ----------------
    try:
        d.ShowNamedView2("*Front", 1)
        d.ViewZoomtofit2()
        d.ClearSelection2(True)
        ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
        sm.InsertSketch(True)
        sm.AddToDB = True
        sm.CreateCircleByRadius(0.148, 0.0, 0.0, 0.015)
        sm.AddToDB = False
        sm.InsertSketch(True)
        d.ClearSelection2(True)
        f = d.FirstFeature
        sk = None
        while f is not None:
            if f.GetTypeName2 == "ProfileFeature":
                sk = f.Name
            f = f.GetNextFeature
        ext.SelectByID2(sk, "SKETCH", 0, 0, 0, False, 0, NOTHING, 0)
        # separate body, z 0 .. 6.85 mm  (tag top sits 0.1 mm below the retention lip ramp)
        dep = 0.00685
        feat = fm.FeatureExtrusion2(True, False, False, 0, 0, dep, dep, False, False, False, False,
                                    0.0, 0.0, False, False, False, False, False, True, True, 0, 0.0, False)
        log("tag insert body:", feat.Name if feat else None)
        if feat is not None:
            try:
                bodies = d.GetBodies2(0, True)
                info = [(len(b.GetFaces()), b) for b in bodies]
                log("bodies (faces):", [n for n, _ in info])
                tag_body = [b for n, b in info if n == 3][0]   # the coin cylinder has 3 faces
                tvals = win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, ORANGE)
                faces = tag_body.GetFaces()
                cnt = 0
                for fc in faces:
                    try:
                        fc.MaterialPropertyValues = tvals
                        cnt += 1
                    except Exception:
                        pass
                d.GraphicsRedraw2()
                log("tag faces coloured:", cnt, "of", len(faces) if faces else 0)
            except Exception as e:
                log("tag colour ERR:", e)
            render("*Isometric", 7, "view_iso_with_tag.png")
            render("*Front", 1, "view_front_with_tag.png")
            render("*Trimetric", 8, "view_trimetric_with_tag.png")
            # undo tag body
            try:
                d.EditUndo2(1)
                d.ClearSelection2(True)
                d.GraphicsRedraw2()
                v_after = ext.CreateMassProperty.Volume
                log("undo tag body -> volume now %.2f mm3 (expected %.2f)" % (v_after * 1e9, vol * 1e9))
            except Exception as e:
                log("undo ERR:", e)
    except Exception as e:
        log("tag insert ERR:", e)
        log(traceback.format_exc())

    log("FINALIZE DONE")


try:
    main()
except Exception as e:
    log("FINALIZE FAILED:", e)
    log(traceback.format_exc())

with open(os.path.join(ROOT, "scripts", "finalize_log.txt"), "w", encoding="utf-8") as fh:
    fh.write("\n".join(LOG))
print("\n".join(LOG))
