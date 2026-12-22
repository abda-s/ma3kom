# -*- coding: utf-8 -*-
"""Bonus part: 1.1 mm spacer disc so that cheap 0.9 mm PVC coin tags (30 mm)
stack to the same 2.0 mm as the epoxy coin the pocket is designed for."""
import os, traceback, win32com.client, pythoncom
NOTHING = win32com.client.VARIANT(pythoncom.VT_DISPATCH, None)
ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
TEMPLATE = r"C:\ProgramData\SolidWorks\SOLIDWORKS 2025\templates\Part.prtdot"
log = []
try:
    d = sw.NewDocument(TEMPLATE, 0, 0, 0)
    sm, fm, ext = d.SketchManager, d.FeatureManager, d.Extension
    # disc
    ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    sm.InsertSketch(True)
    sm.AddToDB = True
    sm.CreateCircleByRadius(0.0, 0.0, 0.0, 0.0149)
    sm.AddToDB = False
    sm.InsertSketch(True)
    d.ClearSelection2(True)
    ext.SelectByID2("Sketch1", "SKETCH", 0, 0, 0, False, 0, NOTHING, 0)
    f1 = fm.FeatureExtrusion2(True, False, False, 0, 0, 0.0011, 0.0011, False, False, False, False, 0.0, 0.0,
                              False, False, False, False, True, True, True, 0, 0.0, False)
    log.append("disc: " + (f1.Name if f1 else "None"))
    # finger notch at the rim (+X side)
    d.ClearSelection2(True)
    ext.SelectByID2("Front Plane", "PLANE", 0, 0, 0, False, 0, NOTHING, 0)
    sm.InsertSketch(True)
    sm.AddToDB = True
    sm.CreateCircleByRadius(0.0149, 0.0, 0.0, 0.0018)
    sm.AddToDB = False
    sm.InsertSketch(True)
    d.ClearSelection2(True)
    ext.SelectByID2("Sketch2", "SKETCH", 0, 0, 0, False, 0, NOTHING, 0)
    f2 = fm.FeatureCut3(True, False, True, 1, 0, 0.0, 0.0, False, False, False, False, 0.0, 0.0, False, False,
                        False, False, False, False, False, False, False, False, 0, 0.0, False)
    log.append("notch: " + (f2.Name if f2 else "None"))
    mp = ext.CreateMassProperty
    log.append("volume mm3 = %.1f" % (mp.Volume * 1e9))
    # colour teal
    tv = win32com.client.VARIANT(pythoncom.VT_ARRAY | pythoncom.VT_R8, (0.50, 0.95, 0.92, 0.90, 1.00, 0.20, 0.30, 0.0, 0.0))
    for b in d.GetBodies2(0, True):
        for fc in b.GetFaces():
            try:
                fc.MaterialPropertyValues = tv
            except Exception:
                pass
    for tog, v in ((198, True), (5, False), (6, False), (196, False), (205, False)):
        try:
            d.SetUserPreferenceToggle(tog, v)
        except Exception:
            pass
    d.ShowNamedView2("*Isometric", 7)
    d.ViewZoomtofit2()
    d.ClearSelection2(True)
    part = os.path.join(ROOT, "cad", "Ma3kom_TapBand_TagSpacer_0p9mm.SLDPRT")
    d.SaveAs3(part, 0, 0)
    log.append("saved part: %s" % os.path.exists(part))
    sw.SetUserPreferenceToggle(71, True)
    sw.SetUserPreferenceIntegerValue(78, 3)
    sw.SetUserPreferenceDoubleValue(2, 0.00005)
    sw.SetUserPreferenceDoubleValue(3, 0.0872665)
    stl = os.path.join(ROOT, "exports", "Ma3kom_TapBand_TagSpacer_0p9mm.stl")
    d.SaveAs3(stl, 0, 0)
    log.append("saved stl: %s %d" % (os.path.exists(stl), os.path.getsize(stl) if os.path.exists(stl) else 0))
    stp = os.path.join(ROOT, "exports", "Ma3kom_TapBand_TagSpacer_0p9mm.step")
    d.SaveAs3(stp, 0, 0)
    log.append("saved step: %s %d" % (os.path.exists(stp), os.path.getsize(stp) if os.path.exists(stp) else 0))
    png = os.path.join(ROOT, "renders", "spacer_iso.png")
    d.SaveAs3(png, 0, 0)
except Exception as e:
    log.append("ERR " + str(e))
    log.append(traceback.format_exc())
print("\n".join(log))
