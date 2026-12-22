# -*- coding: utf-8 -*-
"""Finalize Ma3kom TapBand V3 (pebble): tidy view, colourise, save SLDPRT/STEP, metrics JSON
(incl. the X1C-derived chamber numbers), studio renders and detail close-ups.
Run after build_tapband.py. (STL is exported separately by export_stl.py.)"""
import os, sys, json, math, time, traceback, importlib
import win32com.client, pythoncom

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
CAD = os.path.join(ROOT, "cad")
EXP = os.path.join(ROOT, "exports")
REN = os.path.join(ROOT, "renders")
NOTHING = win32com.client.VARIANT(pythoncom.VT_DISPATCH, None)
M = 0.001
PART_NAME = "Ma3kom_TapBand_V3"
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import organic_geom as G
importlib.reload(G)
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

    # ---- metrics ----------------------------------------------------------------
    mp = ext.CreateMassProperty
    vol = mp.Volume
    area = mp.SurfaceArea
    b0 = d.GetBodies2(0, True)[0]
    bb = [0.0] * 6
    for ax in range(3):
        bb[ax] = b0.GetExtremePoint(*[-1.0 if i == ax else 0.0 for i in range(3)])[1 + ax]
        bb[3 + ax] = b0.GetExtremePoint(*[1.0 if i == ax else 0.0 for i in range(3)])[1 + ax]
    feats = []
    f = d.FirstFeature
    while f is not None:
        feats.append({"name": f.Name, "type": f.GetTypeName2})
        f = f.GetNextFeature
    metrics = {
        "version": "V3 (pebble)",
        "parameters": {k: v for k, v in G.P.items() if not isinstance(v, list)},
        "holes_x": G.P["holes"],
        "volume_mm3": vol * 1e9,
        "surface_mm2": area * 1e6,
        "mass_g_tpu120": vol * 1e6 * 1.20,
        "bbox_mm": {"x": [bb[0] / M, bb[3] / M], "y": [bb[1] / M, bb[4] / M], "z": [bb[2] / M, bb[5] / M]},
        "features": feats,
    }
    with open(os.path.join(CAD, "model_metrics.json"), "w") as fh:
        json.dump(metrics, fh, indent=2)
    log("volume_mm3=%.2f mass_g=%.2f" % (metrics["volume_mm3"], metrics["mass_g_tpu120"]))

    # ---- save + STEP export --------------------------------------------------------
    part = os.path.join(CAD, PART_NAME + ".SLDPRT")
    d.SaveAs3(part, 0, 0)
    log("saved sldprt:", os.path.exists(part), os.path.getsize(part) if os.path.exists(part) else 0)
    step = os.path.join(EXP, PART_NAME + ".step")
    try:
        rc = d.SaveAs3(step, 0, 0)
        log("export step rc=", rc, os.path.exists(step), os.path.getsize(step) if os.path.exists(step) else 0)
    except Exception as e:
        log("export step ERR:", e)

    try:
        d.ViewDisplayShaded()
        log("display: shaded (no edges)")
    except Exception as e:
        log("shaded ERR", e)

    # ---- studio renders --------------------------------------------------------
    def render(view_name, view_id, fname):
        p = os.path.join(REN, fname)
        try:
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

    # ---- detail close-ups: orient, select a face on the region, zoom to that selection ----
    def detail(view_name, view_id, pt, fname, zoom_out=1.0):
        p = os.path.join(REN, fname)
        try:
            d.ShowNamedView2(view_name, view_id)
            d.ClearSelection2(True)
            ok = ext.SelectByID2("", "FACE", pt[0] * M, pt[1] * M, pt[2] * M, False, 0, NOTHING, 0)
            d.ViewZoomToSelection()
            d.ClearSelection2(True)
            if zoom_out != 1.0:
                d.ActiveView.Scale2 = d.ActiveView.Scale2 / zoom_out
            d.GraphicsRedraw2()
            d.SaveAs3(p, 0, 0)
            log("detail", fname, "face-select", ok, os.path.exists(p))
        except Exception as e:
            log("detail", fname, "ERR:", e)

    bx = G.P["belly_x"]
    crown = (bx, 12.0, G.ztop(bx, 12.0))
    detail("*Isometric", 7, crown, "detail_belly_iso.png")
    detail("*Trimetric", 8, crown, "detail_belly_trimetric.png")
    detail("*Front", 1, crown, "detail_belly_plan.png")
    detail("*Bottom", 6, crown, "detail_belly_side.png")
    # logo close-up: zoom to the heart's deboss floor, then step back (ViewZoomout zooms about centre)
    glp = json.load(open(os.path.join(ROOT, "scripts", "logo_polys.json")))
    kk = G.P["logo_size"] / glp["size_mm"]
    hcx = bx + sum(q[0] for q in glp["heart"]) / len(glp["heart"]) * kk
    hcy = sum(q[1] for q in glp["heart"]) / len(glp["heart"]) * kk
    d.ShowNamedView2("*Trimetric", 8)
    d.ClearSelection2(True)
    ext.SelectByID2("", "FACE", hcx * M, hcy * M, (G.P["belly_T"] - G.P["logo_depth"]) * M, False, 0, NOTHING, 0)
    d.ViewZoomToSelection()
    d.ClearSelection2(True)
    for _ in range(6):
        d.ViewZoomout()
    d.SaveAs3(os.path.join(REN, "detail_logo.png"), 0, 0)
    log("detail detail_logo.png", os.path.exists(os.path.join(REN, "detail_logo.png")))
    detail("*Isometric", 7, (236.0, 0.0, G.ztop(236.0, 0.0)), "detail_head_stud.png")   # between slot and stud
    detail("*Isometric", 7, (50.0, 6.0, G.ztop(50.0, 6.0)), "detail_tail_holes.png")
    d.ShowNamedView2("*Isometric", 7)
    d.ViewZoomtofit2()
    d.SaveAs3(part, 0, 0)  # re-save with the clean iso view

    log("FINALIZE DONE")


try:
    main()
except Exception as e:
    log("FINALIZE FAILED:", e)
    log(traceback.format_exc())

with open(os.path.join(ROOT, "scripts", "finalize_log.txt"), "w", encoding="utf-8") as fh:
    fh.write("\n".join(LOG))
print("\n".join(LOG))
