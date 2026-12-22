# Build the wrist-hugging spiral path for the TapBand Curve modifier (runs inside Blender).
import bpy, numpy as np, organic_geom as G

th, env, XC = bpy.app.driver_namespace['wrist_env']
X_TOP, X_STUD, X_HOLE = 0.148, 0.240, 0.062
tt = np.linspace(-np.pi, np.pi, 8001)
rr0 = np.interp(tt, np.r_[th - 2*np.pi, th, th + 2*np.pi], np.r_[env, env, env])


def build(C, tmap=None):
    """tmap: (tail_x_mm -> head_x_mm, head_x_mm -> tail_x_mm) callables from a previous build's
    real angular positions; default = rigid offset by one loop (x +/- C)."""
    cy = rr0*np.cos(tt); cz = rr0*np.sin(tt)
    s = np.r_[0, np.cumsum(np.hypot(np.diff(cy), np.diff(cz)))]
    sc = C/s[-1]; cy = cy*sc; cz = cz*sc; s = s*sc
    s_top = np.interp(np.pi/2, tt, s)
    dy = np.gradient(cy, s); dz = np.gradient(cz, s); tl = np.hypot(dy, dz)
    ny = dz/tl; nz = -dy/tl
    # Layer lifts (mm) along band x for the pin-and-tuck closure:
    #  * tail rides ON the head from the head tip back to the slot (over the stud),
    #  * dives through the slot (head tilts up while the tail goes down: they swap layers inside it),
    #  * then lies on the skin UNDER the head, which is lifted by the tail thickness up to the tail tip.
    Cm = C*1000; Lb = G.P["L"]; sx = G.P["slot_x"]; a = G.P["slot_len"]/2
    def ss(u):
        u = min(1.0, max(0.0, u)); return u*u*u*(u*(6*u - 15) + 10)
    gx = np.arange(-5, 260, 0.25)
    gap = 0.15
    raw = np.zeros_like(gx)
    tail_m = np.zeros_like(gx, dtype=bool); head_m = np.zeros_like(gx, dtype=bool)
    t2h = tmap[0] if tmap else (lambda x: x + Cm)
    h2t = tmap[1] if tmap else (lambda x: x - Cm)
    # Hinge model of the tuck: the two layers may only pass each other inside the slot opening.
    #  stud side of the slot (h >= e1): tail on top of the head, head on the skin
    #  inside the slot (e0..e1):        tail slopes down to t_e while the head tilts up to t_e + tail
    #  pebble side (h < e0):            tail eases onto the skin over `run` mm, head rides on top of it
    e0, e1 = sx - a, sx + a
    t_e, run = 0.9, 8.0

    def top(h):
        return (max(G.ztop(h, 0.0), 0.0) + gap) if h <= Lb else 0.0

    def tailL(h):                                               # tail lift at head coordinate h
        if h >= e1:
            return top(h)
        if h >= e0:
            return t_e + (top(e1) - t_e)*ss((h - e0)/(e1 - e0))
        return t_e*ss((h - (e0 - run))/run)

    for i, x in enumerate(gx):
        if x < 148.0:                                           # tail side
            tail_m[i] = True
            hc = t2h(x)
            if hc > e0 - run:
                raw[i] = tailL(hc)
        else:                                                   # head side, tail tucked under it
            head_m[i] = True
            xt = h2t(x)
            zt = G.ztop(xt, 0.0) if xt >= 0 else -1.0
            under = (zt + gap) if zt > 0 else 0.0
            if x >= e1 or under == 0.0:
                raw[i] = 0.0
            elif x >= e0:
                raw[i] = (under + t_e)*(1.0 - ss((x - e0)/(e1 - e0)))   # head tilts up across the slot
            else:
                raw[i] = under + tailL(x)

    def cone(mask, slope=0.30):
        r = np.where(mask, raw, 0.0)
        c = np.max(r[None, :] - np.abs(gx[:, None] - gx[None, :])*slope, axis=1).clip(0)
        return np.maximum(c, raw)
    e2 = raw.copy()
    # tail running off the head tip (beyond the stud) and head settling past the tail tip: gentle 1:3.3
    ca = cone(tail_m); sel = tail_m & (gx + Cm > sx + a); e2[sel] = ca[sel]
    cb = cone(head_m); sel = head_m & (gx < sx - a); e2[sel] = cb[sel]
    k = np.exp(-0.5*(np.arange(-12, 13)*0.25/0.5)**2); k /= k.sum()   # sigma 0.5 mm
    lift = np.convolve(np.pad(e2, 12, mode='edge'), k, mode='valid')/1000

    def P(u, x):
        u = u % C
        Ny = np.interp(u, s, ny); Nz = np.interp(u, s, nz); n = np.hypot(Ny, Nz)
        L = np.interp(x*1000, gx, lift)
        return np.array([np.interp(u, s, cy) + Ny/n*L, np.interp(u, s, cz) + Nz/n*L])

    dx = 0.0001
    xs = np.arange(-0.004, 0.2545 + dx/2, dx)
    i0 = np.argmin(np.abs(xs - X_TOP)); u = np.zeros_like(xs); u[i0] = s_top
    du = 2e-5
    # arc-length exact: each 0.1 mm of band = 0.1 mm of path, split into a step around the loop
    # and the radial step dL where the strap climbs/drops a layer (the Curve modifier maps by length)
    Lx = np.interp(xs*1000, gx, lift)
    for i in range(i0 + 1, len(xs)):
        g = np.linalg.norm(P(u[i-1] - du, xs[i]) - P(u[i-1] + du, xs[i]))/(2*du)
        dl = Lx[i] - Lx[i-1]
        u[i] = u[i-1] - np.sqrt(max(dx*dx - dl*dl, 0.0))/min(max(g, 0.8), 1.3)
    for i in range(i0 - 1, -1, -1):
        g = np.linalg.norm(P(u[i+1] - du, xs[i]) - P(u[i+1] + du, xs[i]))/(2*du)
        dl = Lx[i] - Lx[i+1]
        u[i] = u[i+1] + np.sqrt(max(dx*dx - dl*dl, 0.0))/min(max(g, 0.8), 1.3)
    err = np.interp(X_HOLE, xs, u) - (np.interp(X_STUD, xs, u) + C)
    pts = np.array([P(uu, xx) for uu, xx in zip(u, xs)])
    return xs, pts, err, u


HOLE = bpy.app.driver_namespace.get("wrap_hole", 62.0)/1000
X_HOLE = HOLE
lo, hi = 0.168, 0.188
def make_tmap(xs, u, C):
    xm = xs*1000; h = xs > 0.148; t = ~h
    uh, xh = u[h][::-1], xm[h][::-1]          # u falls with x on the head side -> reverse to ascend
    ut, xt = u[t][::-1], xm[t][::-1]          # ... and on the tail side
    t2h = lambda x: float(np.interp(np.interp(x, xm[t], u[t]) - C, uh, xh, left=-1e9, right=1e9))
    h2t = lambda x: float(np.interp(np.interp(x, xm[h], u[h]) + C, ut, xt, left=-1e9, right=1e9))
    return t2h, h2t

def solve(tmap_from=None):
    lo, hi = 0.165, 0.180
    for it in range(16):
        C = (lo + hi)/2
        tm = make_tmap(*tmap_from, C) if tmap_from else None
        xs, pts, err, u = build(C, tm)
        if err > 0: lo = C
        else: hi = C
        if abs(err) < 5e-5: break
    return C, xs, pts, err, u

C, xs, pts, err, u = solve()
for rep in range(2):                           # re-map layers on the real angular positions
    C, xs, pts, err, u = solve((xs, u))
print('C', C*1000, 'hole-stud error mm', err*1000)
seg = np.linalg.norm(np.diff(pts, axis=0), axis=1)
print('path length mm', seg.sum()*1000, 'band span mm', (xs[-1]-xs[0])*1000)

old = bpy.data.objects.get('WrapPath')
if old:
    cdold = old.data; bpy.data.objects.remove(old, do_unlink=True); bpy.data.curves.remove(cdold)
cd = bpy.data.curves.new('WrapPath', 'CURVE'); cd.dimensions = '3D'; cd.twist_mode = 'MINIMUM'
spl = cd.splines.new('POLY')
keep = pts[::5]; kx = xs[::5]                     # one point every 0.5 mm
spl.points.add(len(keep) - 1)
for p, c in zip(spl.points, keep):
    p.co = (XC, c[0], c[1], 1.0)
cob = bpy.data.objects.new('WrapPath', cd); bpy.context.collection.objects.link(cob)
cob.hide_render = True
bpy.app.driver_namespace['wrap_x0'] = float(kx[0])
print('path start at band x =', kx[0]*1000, 'mm')
