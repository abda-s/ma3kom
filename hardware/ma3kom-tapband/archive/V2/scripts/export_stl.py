# -*- coding: utf-8 -*-
"""Export the final watertight STL (custom tessellation, model units mm,
not translated into the positive octant). Run as its OWN execute_python call
after finalize_tapband.py - the STL tessellator needs an idle document."""
import os, struct
d = sw.ActiveDoc
sw.SetUserPreferenceToggle(71, True)            # swSTLDontTranslateToPositive
sw.SetUserPreferenceIntegerValue(78, 3)         # swSTLQuality = Custom
sw.SetUserPreferenceDoubleValue(2, 0.00005)     # swSTLDeviation (m) = 0.05 mm
sw.SetUserPreferenceDoubleValue(3, 0.0872665)   # swSTLAngleTolerance (rad) = 5 deg
d.ShowNamedView2("*Isometric", 7)
d.ViewZoomtofit2()
d.ClearSelection2(True)
p = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband\exports\Ma3kom_TapBand_V2.stl"
rc = d.SaveAs3(p, 0, 0)
b = open(p, 'rb').read()
n = struct.unpack('<I', b[80:84])[0]
print("STL rc=%s size=%d facets=%d" % (rc, len(b), n))
