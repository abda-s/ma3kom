"""Generate clean, non-self-intersecting Ma3kom mark polygons (cradle stroke + heart)
from the SVG mark definition, using shapely (run with system Python).
Outputs scripts/logo_polys.json in millimetres, y-up, centred on (0,0).
"""
import json, math, os
import shapely
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
import logo_geom

CRADLE = logo_geom.CRADLE_SEGS
HEART = logo_geom.HEART_SEGS
STROKE_W = 5.5


def cubic(p0, p1, p2, p3, n=64):
    pts = []
    for i in range(n + 1):
        t = i / n
        mt = 1 - t
        pts.append((
            mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0],
            mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1],
        ))
    return pts


line_pts = []
for i, s in enumerate(CRADLE):
    c = cubic(*s, 96)
    line_pts.extend(c if i == 0 else c[1:])
line = LineString(line_pts)
stroke = line.buffer(STROKE_W / 2.0, cap_style="round", join_style="round", quad_segs=12)
stroke = stroke.simplify(0.03, preserve_topology=True)

heart_pts = []
for i, s in enumerate(HEART):
    c = cubic(*s, 32)
    heart_pts.extend(c if i == 0 else c[1:])
heart = Polygon(heart_pts).buffer(0)
heart = heart.simplify(0.03, preserve_topology=True)

print("stroke valid:", stroke.is_valid, "type:", stroke.geom_type, "pts:", len(stroke.exterior.coords))
print("heart valid:", heart.is_valid, "type:", heart.geom_type, "pts:", len(heart.exterior.coords))
print("gap mm @16mm:", stroke.distance(heart) * 16.0 / 64.0)


def to_mm(coords, size_mm=16.0):
    k = size_mm / 64.0
    return [((x - 32.0) * k, (32.0 - y) * k) for x, y in list(coords)[:-1]]


out = {
    "size_mm": 16.0,
    "cradle": to_mm(stroke.exterior.coords),
    "heart": to_mm(heart.exterior.coords),
}
with open(os.path.join(HERE, "logo_polys.json"), "w") as fh:
    json.dump(out, fh)
print("saved logo_polys.json  cradle=%d heart=%d" % (len(out["cradle"]), len(out["heart"])))

# preview
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon as MP

fig, ax = plt.subplots(figsize=(5, 5), dpi=160)
ax.add_patch(MP(logo_geom.rounded_rect(16, 16, 4), closed=True, fc="#1D5C5A", ec="none"))
ax.add_patch(MP(out["cradle"], closed=True, fc="#FFFFFF", ec="none"))
ax.add_patch(MP(out["heart"], closed=True, fc="#E8A07A", ec="none"))
ax.set_xlim(-10, 10); ax.set_ylim(-10, 10); ax.set_aspect("equal"); ax.axis("off")
fig.savefig(os.path.join(os.path.dirname(HERE), "renders", "logo_preview.png"), bbox_inches="tight", facecolor="white")
print("preview saved")
