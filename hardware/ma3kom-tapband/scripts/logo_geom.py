"""Ma3kom mark geometry, flattened from assets/logo-mark.svg (viewBox 0 0 64 64).

All outputs are closed polygons (lists of (x, y) tuples) in millimetres,
centred on the badge centre, y-axis pointing up.
"""
import math

# Cubic Bezier segments of the cradle stroke centreline (SVG units, y down)
CRADLE_SEGS = [
    ((13.0, 44.0), (10.0, 27.0), (21.0, 15.0), (32.0, 26.0)),
    ((32.0, 26.0), (43.0, 15.0), (54.0, 27.0), (51.0, 44.0)),
]
# Filled heart outline (SVG units, y down, closed loop)
HEART_SEGS = [
    ((32.0, 48.0), (23.5, 42.5), (21.5, 36.0), (25.2, 32.6)),
    ((25.2, 32.6), (28.0, 30.2), (30.8, 31.2), (32.0, 33.6)),
    ((32.0, 33.6), (33.2, 31.2), (36.0, 30.2), (38.8, 32.6)),
    ((38.8, 32.6), (42.5, 36.0), (40.5, 42.5), (32.0, 48.0)),
]
STROKE_W = 5.5  # SVG units, round cap + round join


def _cubic(p0, p1, p2, p3, n):
    pts = []
    for i in range(n + 1):
        t = i / n
        mt = 1.0 - t
        x = mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0]
        y = mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def _polyline(segs, n=32):
    pts = []
    for i, s in enumerate(segs):
        c = _cubic(*s, n)
        pts.extend(c if i == 0 else c[1:])
    return pts


def _resample(pts, step):
    """Resample a polyline to roughly uniform spacing `step`."""
    out = [pts[0]]
    acc = 0.0
    for i in range(1, len(pts)):
        a, b = pts[i - 1], pts[i]
        seg = math.hypot(b[0] - a[0], b[1] - a[1])
        if seg < 1e-12:
            continue
        pos = step - acc
        while pos <= seg:
            t = pos / seg
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
            pos += step
        acc = (seg - (pos - step)) if pos - step <= seg else seg
    if math.hypot(out[-1][0] - pts[-1][0], out[-1][1] - pts[-1][1]) > 1e-6:
        out.append(pts[-1])
    return out


def cradle_outline_svg(step=0.8):
    """Closed outline polygon of the inflated (stroked) cradle, SVG units, y down."""
    cl = _resample(_polyline(CRADLE_SEGS, 24), step)
    hw = STROKE_W / 2.0
    left, right = [], []
    n = len(cl)
    for i, p in enumerate(cl):
        # tangent from neighbours
        a = cl[max(i - 1, 0)]
        b = cl[min(i + 1, n - 1)]
        tx, ty = b[0] - a[0], b[1] - a[1]
        L = math.hypot(tx, ty) or 1.0
        tx, ty = tx / L, ty / L
        nx, ny = -ty, tx  # left normal (in SVG y-down frame)
        left.append((p[0] + nx * hw, p[1] + ny * hw))
        right.append((p[0] - nx * hw, p[1] - ny * hw))
    # round caps: start cap around cl[0] from right[0] to left[0], end cap from left[-1] to right[-1]
    def cap(center, p_from, p_to, nseg=8):
        a0 = math.atan2(p_from[1] - center[1], p_from[0] - center[0])
        a1 = math.atan2(p_to[1] - center[1], p_to[0] - center[0])
        # choose the arc going the "short way" that is on the outside of the end
        d = a1 - a0
        while d <= -math.pi:
            d += 2 * math.pi
        while d > math.pi:
            d -= 2 * math.pi
        pts = []
        for k in range(1, nseg):
            a = a0 + d * k / nseg
            pts.append((center[0] + hw * math.cos(a), center[1] + hw * math.sin(a)))
        return pts

    poly = []
    poly.extend(left)                       # left side, start -> end
    poly.extend(cap(cl[-1], left[-1], right[-1]))  # end cap
    poly.extend(reversed(right))             # right side, end -> start
    poly.extend(cap(cl[0], right[0], left[0]))     # start cap
    return poly


def heart_outline_svg(n=20):
    pts = []
    for i, s in enumerate(HEART_SEGS):
        c = _cubic(*s, n)
        pts.extend(c if i == 0 else c[1:])
    if math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) < 1e-6:
        pts.pop()
    return pts


def to_mm(poly_svg, size_mm=16.0):
    """Scale the 64-unit SVG tile to size_mm and centre it. y flipped up."""
    k = size_mm / 64.0
    return [((x - 32.0) * k, (32.0 - y) * k) for x, y in poly_svg]


def logo_polygons(size_mm=16.0):
    """Return dict with 'cradle' and 'heart' closed polygons in mm."""
    return {
        "cradle": to_mm(cradle_outline_svg(), size_mm),
        "heart": to_mm(heart_outline_svg(), size_mm),
    }


def rounded_rect(w, h, r, cx=0.0, cy=0.0, n=10):
    """Closed rounded rectangle polygon (CCW)."""
    pts = []
    hw, hh = w / 2.0, h / 2.0
    corners = [(cx + hw - r, cy + hh - r, 0), (cx - hw + r, cy + hh - r, 90),
               (cx - hw + r, cy - hh + r, 180), (cx + hw - r, cy - hh + r, 270)]
    for (ox, oy, a0) in corners:
        for i in range(n + 1):
            a = math.radians(a0 + 90.0 * i / n)
            pts.append((ox + r * math.cos(a), oy + r * math.sin(a)))
    return pts


if __name__ == "__main__":
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import Polygon as MplPoly

    S = 16.0
    polys = logo_polygons(S)
    # min gap between cradle outline and heart
    import itertools
    A = polys["cradle"]; B = polys["heart"]
    dmin = min(math.hypot(a[0] - b[0], a[1] - b[1]) for a in A for b in B)
    print("points cradle/heart:", len(A), len(B), " min gap mm: %.3f" % dmin)

    fig, ax = plt.subplots(figsize=(5, 5), dpi=160)
    ax.add_patch(MplPoly(rounded_rect(S, S, S / 4), closed=True, fc="#1D5C5A", ec="none"))
    ax.add_patch(MplPoly(A, closed=True, fc="#FFFFFF", ec="none"))
    ax.add_patch(MplPoly(B, closed=True, fc="#E8A07A", ec="none"))
    ax.set_xlim(-S * 0.62, S * 0.62); ax.set_ylim(-S * 0.62, S * 0.62)
    ax.set_aspect("equal"); ax.axis("off")
    out = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband\renders\logo_preview.png"
    fig.savefig(out, bbox_inches="tight", transparent=False, facecolor="white")
    print("saved", out)
