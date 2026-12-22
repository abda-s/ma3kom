"""Turn a Bambu Studio G-code into the printed surface as a triangle mesh: every extrusion move becomes
a swept bead (rounded-rectangle section, width = ; LINE_WIDTH, height = ; LAYER_HEIGHT), so stair
steps, wall lines, seams and top-surface line patterns are the slicer's own.

Only features that can be seen are kept (walls, top/bottom surface, gap infill, bridges). The mesh
is moved into the CAD part frame (x 0..251.5, y +-21, z 0..6.8 mm) and resampled every <= 0.6 mm
along each line so a Curve modifier can bend it round a wrist without straight chords.
Ironing is not drawn as beads: it flattens the top surface, so ironed layers get a flat-topped section.

Usage: python gcode_to_mesh.py out/standard/plate_1.gcode out/standard_mesh.npz"""
import math, re, sys, numpy as np

KEEP = {"Outer wall", "Inner wall", "Top surface", "Bottom surface", "Gap infill", "Bridge",
        "Floating vertical shell"}
STEP = 0.6            # mm, max segment length after resampling
PART_X = (0.0, 251.5)  # CAD extents, used to align bed coords to the part frame
PART_Y = (-21.0, 21.0)


def section(w, h, flat):
    """Closed bead cross-section in (side, up) about the bead centre. flat in [0, 1]: 0 = stadium
    (a free extruded line), 1 = squared top (ironed)."""
    r = h / 2
    pts = []
    for a in np.linspace(-math.pi / 2, math.pi / 2, 5):          # right cap, bottom -> top
        pts.append((w / 2 - r + r * math.cos(a), r * math.sin(a)))
    for a in np.linspace(math.pi / 2, 3 * math.pi / 2, 5):       # left cap, top -> bottom
        pts.append((-w / 2 + r + r * math.cos(a), r * math.sin(a)))
    pts = np.array(pts)
    if flat:                                                      # square the upper caps
        up = pts[:, 1] > 0
        pts[up, 0] = np.sign(pts[up, 0]) * (np.abs(pts[up, 0]) * (1 - flat) + (w / 2 - 0.04) * flat)
        pts[up, 1] = pts[up, 1] * (1 - flat) + r * flat
    return pts


def parse(path):
    """Yield polylines: (array Nx2 xy, z_top, layer_h, width, feature, ironed_layer)."""
    x = y = z = 0.0
    feat, w, lh, ztop = "", 0.42, 0.2, 0.0
    poly, cur_key = [], None
    ironed_layers = set()
    lines = open(path, encoding="utf-8", errors="ignore").read().splitlines()
    # first pass: which layers carry ironing
    zt = 0.0
    for ln in lines:
        if ln.startswith("; Z_HEIGHT:"):
            zt = float(ln.split(":")[1])
        elif ln.startswith("; FEATURE: Ironing"):
            ironed_layers.add(round(zt, 3))
    out = []

    def flush():
        nonlocal poly
        if len(poly) > 1 and cur_key:
            out.append((np.array(poly), *cur_key))
        poly = []

    num = re.compile(r"([XYZEIJF])(-?[\d.]+)")
    for ln in lines:
        if ln.startswith(";"):
            if ln.startswith("; FEATURE:"):
                flush(); feat = ln.split(":", 1)[1].strip()
            elif ln.startswith("; LINE_WIDTH:"):
                flush(); w = float(ln.split(":")[1])
            elif ln.startswith("; LAYER_HEIGHT:"):
                lh = float(ln.split(":")[1])
            elif ln.startswith("; Z_HEIGHT:"):
                flush(); ztop = float(ln.split(":")[1])
            continue
        if not ln.startswith(("G0", "G1", "G2", "G3")):
            continue
        g = ln.split(";")[0]
        v = dict((k, float(n)) for k, n in num.findall(g))
        nx, ny = v.get("X", x), v.get("Y", y)
        if "Z" in v:
            z = v["Z"]
        e = v.get("E", 0.0)
        extruding = e > 0 and ("X" in v or "Y" in v) and feat in KEEP and z <= ztop + 0.45
        if not extruding:
            flush(); x, y = nx, ny; continue
        key = (ztop, lh, w, feat, round(ztop, 3) in ironed_layers)
        if cur_key != key:
            flush(); cur_key = key
        if not poly:
            poly = [(x, y)]
        if g.startswith(("G2", "G3")):
            cx, cy = x + v.get("I", 0), y + v.get("J", 0)
            a0, a1 = math.atan2(y - cy, x - cx), math.atan2(ny - cy, nx - cx)
            R = math.hypot(x - cx, y - cy)
            if g.startswith("G3"):
                while a1 <= a0: a1 += 2 * math.pi
            else:
                while a1 >= a0: a1 -= 2 * math.pi
            n = max(2, int(abs(a1 - a0) * R / 0.3) + 1)
            for a in np.linspace(a0, a1, n)[1:]:
                poly.append((cx + R * math.cos(a), cy + R * math.sin(a)))
        else:
            poly.append((nx, ny))
        x, y = nx, ny
    flush()
    return out


def resample(p):
    seg = np.diff(p, axis=0)
    L = np.hypot(seg[:, 0], seg[:, 1])
    keep = L > 1e-4
    p = np.vstack([p[:1], p[1:][keep]]); L = L[keep]
    if len(p) < 2:
        return None
    s = np.concatenate([[0], np.cumsum(L)])
    n = max(2, int(math.ceil(s[-1] / STEP)) + 1)
    t = np.unique(np.concatenate([s, np.linspace(0, s[-1], n)]))
    return np.column_stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])])


def build(polys):
    V, F = [], []
    nv = 0
    for p, ztop, lh, w, feat, ironed in polys:
        p = resample(p)
        if p is None:
            continue
        top = feat == "Top surface"
        sec = section(max(w, lh + 0.02), lh, 0.85 if (top and ironed) else 0.0)
        k = len(sec)
        d = np.gradient(p, axis=0)
        d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-12
        side = np.column_stack([-d[:, 1], d[:, 0]])
        zc = ztop - lh / 2
        ring = (p[:, None, :] + side[:, None, :] * sec[None, :, 0:1])          # n x k x 2
        zz = np.broadcast_to(zc + sec[None, :, 1], ring.shape[:2])
        verts = np.concatenate([ring, zz[..., None]], axis=2).reshape(-1, 3)
        n = len(p)
        i = np.arange(n - 1)[:, None]; j = np.arange(k)[None, :]; j1 = (j + 1) % k
        a = i * k + j; b = i * k + j1; c = (i + 1) * k + j1; dd = (i + 1) * k + j
        quads = np.stack([a, b, c, dd], axis=-1).reshape(-1, 4) + nv
        V.append(verts); F.append(quads)
        nv += len(verts)
    return np.vstack(V), np.vstack(F)


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    polys = parse(src)
    V, F = build(polys)
    # align bed -> part frame on the overall bead envelope (beads overhang the CAD edge by ~w/2 - nothing)
    off = np.array([PART_X[0] - V[:, 0].min() + 0.0, 0.5 * (PART_Y[0] + PART_Y[1]) - 0.5 * (V[:, 1].min() + V[:, 1].max()), 0.0])
    span = V[:, 0].max() - V[:, 0].min()
    off[0] = PART_X[0] - V[:, 0].min() - 0.5 * ((span) - (PART_X[1] - PART_X[0]))
    V = V + off
    np.savez_compressed(dst, V=V.astype(np.float32), F=F.astype(np.int32))
    print("%s: %d lines, %d verts, %d quads, x %.2f..%.2f y %.2f..%.2f z %.2f..%.2f" % (
        dst, len(polys), len(V), len(F), V[:, 0].min(), V[:, 0].max(), V[:, 1].min(), V[:, 1].max(),
        V[:, 2].min(), V[:, 2].max()))
