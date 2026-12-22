# -*- coding: utf-8 -*-
"""Generate report figures for the Ma3kom TapBand V2 (organic version):
 - detail crops of the SolidWorks renders
 - dimensioned plan drawing
 - NFC chamber cross-section (with tag + print-pause annotation)
 - stud closure cross-section
 - worn-fit diagram + fit table
Run with system Python (matplotlib, numpy, PIL).
"""
import os, math, json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Rectangle, Circle, FancyBboxPatch, Ellipse
from PIL import Image

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
REN = os.path.join(ROOT, "renders")
TEAL = "#1D5C5A"; TEAL_L = "#2E8B85"; TEAL_D = "#174A48"; ORANGE = "#E8A07A"; DARK = "#1F2A2A"; CREAM = "#F4F1EA"; GREY = "#8a8f8f"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9})


# ---------------------------------------------------------------- crops ----
def crop_from_render(src, dst, pad=14, scale=2.0, box=None):
    im = Image.open(os.path.join(REN, src)).convert("RGB")
    a = np.array(im).astype(int)
    if box is None:
        teal = (a[:, :, 1] - a[:, :, 0] > 18) & (a[:, :, 1] > 60)
        m = teal
        ys, xs = np.where(m)
        box = (xs.min() - pad, ys.min() - pad, xs.max() + pad, ys.max() + pad)
    c = im.crop(box)
    c = c.resize((int(c.width * scale), int(c.height * scale)), Image.LANCZOS)
    c.save(os.path.join(REN, dst))


def dim(ax, p1, p2, text, off=0.0, color=DARK, fs=8.5, ha="center", va="center", rot=None, lw=0.8):
    ax.annotate("", xy=p1, xytext=p2, arrowprops=dict(arrowstyle="<->", lw=lw, color=color, shrinkA=0, shrinkB=0))
    xm, ym = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    L = math.hypot(dx, dy) or 1.0
    nx, ny = -dy / L, dx / L
    if rot is None:
        rot = math.degrees(math.atan2(dy, dx))
        if rot > 90 or rot < -90:
            rot += 180
    ax.text(xm + nx * off, ym + ny * off, text, ha=ha, va=va, fontsize=fs, color=color, rotation=rot,
            rotation_mode="anchor", bbox=dict(fc="white", ec="none", pad=0.6, alpha=0.85))


def leader(ax, xy, xytext, text, fs=8.5, color=DARK, ha="left"):
    ax.annotate(text, xy=xy, xytext=xytext, fontsize=fs, color=color, ha=ha, va="center",
                arrowprops=dict(arrowstyle="-", lw=0.7, color=color, shrinkA=0, shrinkB=1),
                bbox=dict(fc="white", ec="none", pad=0.4, alpha=0.85))


# ---------------------------------------------------------------- params ----
P = dict(T=2.4, W=20.0, tail_R=10.0,
         belly_x=148.0, belly_B=13.0, belly_L=37.0,
         x0=196.0, x1=206.0, hw=13.5, hcx=237.0, stud_x=240.0,
         holes=[27, 34, 41, 48, 55, 62, 69, 76, 83], hole_r=2.5,
         dome_z0=2.3, dome_z1=5.0, dome_a0=25.2, dome_b0=21.2, dome_a1=20.5, dome_b1=17.5,
         logo_x=148.0, logo_S=16.0, logo_H=0.5,
         chamber_R=15.2, chamber_floor=2.0, chamber_ceiling=4.2)


def ss(t):
    return 3 * t * t - 2 * t * t * t


def w_half(x):
    dx = x - P["belly_x"]
    if abs(dx) >= P["belly_L"]:
        return P["W"] / 2.0
    return P["W"] / 2.0 + P["belly_B"] * math.cos(math.pi * dx / (2.0 * P["belly_L"])) ** 2


def dome_section(f):
    s = ss(f)
    z = P["dome_z0"] + (P["dome_z1"] - P["dome_z0"]) * f
    a = P["dome_a0"] - (P["dome_a0"] - P["dome_a1"]) * s
    b = P["dome_b0"] - (P["dome_b0"] - P["dome_b1"]) * s
    return a, b, z


def dome_a_at_z(z):
    f = (z - P["dome_z0"]) / (P["dome_z1"] - P["dome_z0"])
    f = max(0.0, min(1.0, f))
    # invert smoothstep numerically
    lo, hi = 0.0, 1.0
    target = f
    for _ in range(40):
        mid = 0.5 * (lo + hi)
        if ss(mid) < target:
            lo = mid
        else:
            hi = mid
    s = 0.5 * (lo + hi)
    return P["dome_a0"] - (P["dome_a0"] - P["dome_a1"]) * s


def band_outline():
    r, W, hw = P["tail_R"], P["W"], P["hw"]
    x0, x1, cx = P["x0"], P["x1"], P["hcx"]
    bx, bl = P["belly_x"], P["belly_L"]
    pts = [(r, -W / 2)]
    xs = [bx - bl + 2 * bl * i / 80 for i in range(81)]
    for x in xs:
        pts.append((x, -w_half(x)))
    pts.append((x0, -W / 2))
    for i in range(1, 17):
        t = i / 16
        pts.append((x0 + (x1 - x0) * t, -W / 2 - (hw - W / 2) * ss(t)))
    pts.append((cx, -hw))
    for i in range(1, 33):
        a = math.radians(-90 + 180 * i / 32)
        pts.append((cx + hw * math.cos(a), hw * math.sin(a)))
    pts.append((x1, hw))
    for i in range(1, 17):
        t = i / 16
        pts.append((x1 - (x1 - x0) * t, hw - (hw - W / 2) * ss(t)))
    for x in reversed(xs):
        pts.append((x, w_half(x)))
    for i in range(1, 33):
        a = math.radians(90 + 180 * i / 32)
        pts.append((r + r * math.cos(a), r * math.sin(a)))
    return pts


def load_glyphs():
    with open(os.path.join(ROOT, "scripts", "logo_polys.json")) as fh:
        return json.load(fh)


# ---------------------------------------------------------------- plan ----
def fig_plan():
    fig, ax = plt.subplots(figsize=(13.6, 5.6), dpi=170)
    cx, cy = P["belly_x"], 0.0
    ax.add_patch(Polygon(band_outline(), closed=True, fc=TEAL, ec=DARK, lw=0.8, zorder=2))
    # dome base outline (on the band surface) & top plateau
    ax.add_patch(Ellipse((cx, cy), 2 * P["dome_a0"], 2 * P["dome_b0"], fc="#23706C", ec=DARK, lw=0.7, zorder=3))
    ax.add_patch(Ellipse((cx, cy), 2 * P["dome_a1"], 2 * P["dome_b1"], fc="#2C8681", ec="#BFE3E0", lw=0.8, ls=(0, (3, 2)), zorder=4))
    # badge tile + glyphs
    tile = FancyBboxPatch((cx - 8, -8), 16, 16, boxstyle="round,pad=0,rounding_size=4", fc="#1D5C5A", ec="#BFE3E0", lw=0.8, zorder=5)
    ax.add_patch(tile)
    g = load_glyphs()
    for key, col in (("cradle", "#EAF6F5"), ("heart", ORANGE)):
        pts = [(cx + x, y) for x, y in g[key]]
        ax.add_patch(Polygon(pts, closed=True, fc=col, ec="none", zorder=6))
    # hidden chamber
    ax.add_patch(Circle((cx, cy), P["chamber_R"], fc="none", ec="#BFE3E0", lw=0.8, ls=(0, (2, 2)), zorder=7))
    # holes
    for hx in P["holes"]:
        ax.add_patch(Circle((hx, 0), P["hole_r"], fc="white", ec=DARK, lw=0.8, zorder=5))
    # stud
    ax.add_patch(Circle((P["stud_x"], 0), 2.7, fc="#8FC9C4", ec=DARK, lw=0.8, zorder=6))
    ax.add_patch(Circle((P["stud_x"], 0), 1.9, fc="none", ec=DARK, lw=0.6, ls=(0, (1.5, 1.2)), zorder=7))

    # ---- dimensions ----
    yd = -38.0
    ax.plot([0, 0], [-10, yd - 2], color=GREY, lw=0.5, ls=":")
    ax.plot([250.5, 250.5], [-13.5, yd - 2], color=GREY, lw=0.5, ls=":")
    dim(ax, (0, yd), (250.5, yd), "250.5 overall", off=-2.2, fs=9)
    dim(ax, (95, -10), (95, 10), "20.0", off=0, fs=8.5)
    dim(ax, (216, -13.5), (216, 13.5), "27.0", off=3.2, fs=8.5)
    leader(ax, (cx + 20.5, 0), (cx + 20, 32.5), "Ma3kom badge 16 × 16\nat dome centre (tile +0.5,\nglyph engraved 0.5 mm)", ha="left")
    leader(ax, (cx + 13, -7.8), (cx + 40, -20), "hidden NFC chamber Ø30.4 × 2.2\n(tag dropped in at print pause, z 2.0 → 4.2)", ha="left")
    leader(ax, (cx - 18.5, 14.5), (cx - 40, 33.5), "lofted organic dome:\nbase 50.4 × 42.4 → plateau 41 × 35\ntop z = 5.0", ha="left")
    leader(ax, (cx - 31, 15.2), (104, 14.2), "belly swell: width 20 → 46 → 20\nover 74 mm (x 111 → 185), cos² flanks", ha="right")
    leader(ax, (float(np.mean(P["holes"])), 2.5), (30, 22.5), "9 × Ø5.0 holes, 7 mm pitch (x = 27 … 83)")
    leader(ax, (P["stud_x"], 2.7), (P["stud_x"] + 3, 22.5), "mushroom stud Ø5.4 cap /\nØ3.8 stem, 4.4 mm high")
    leader(ax, (201, 12.4), (203, 16.5), "flared anchor head", ha="center")
    leader(ax, (P["holes"][-1] + 1.5, 2.5), (102, -22), "trim-to-fit tail:\ncut 5–8 mm past the used hole", ha="left", color="#B8643F")

    ax.set_xlim(-14, 292)
    ax.set_ylim(-46, 42)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("Ma3kom TapBand V2 — plan view (as printed, outer face up).  All dimensions in mm.  Dashed = hidden or loft section.", fontsize=10.2, color=DARK, pad=2)
    fig.tight_layout()
    fig.savefig(os.path.join(REN, "fig_plan_dimensions.png"), facecolor="white")
    plt.close(fig)


# ---------------------------------------------------------------- chamber section ----
def glyph_intervals_at_y(cx_logo, poly):
    """x-intervals (mm) where the closed polygon covers y = 0."""
    xs = []
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % n]
        if (y1 > 0) != (y2 > 0):
            t = (0.0 - y1) / (y2 - y1)
            xs.append(cx_logo + x1 + t * (x2 - x1))
    xs.sort()
    return [(xs[i], xs[i + 1]) for i in range(0, len(xs) - 1, 2)]


def fig_chamber():
    fig, ax = plt.subplots(figsize=(12.4, 4.4), dpi=175)
    cx = P["belly_x"]
    R = P["chamber_R"]; zf = P["chamber_floor"]; zc = P["chamber_ceiling"]; zt = P["dome_z1"]
    X0, X1 = cx - 38, cx + 38
    # band section
    ax.add_patch(Rectangle((X0, 0), X1 - X0, P["T"], fc=TEAL, ec=DARK, lw=1.0, zorder=2))
    # dome section (y = 0 cut): from z = 2.4 up to z = 5.0
    zs = np.linspace(P["T"], zt, 60)
    left = [(cx - dome_a_at_z(z), z) for z in zs]
    right = [(cx + dome_a_at_z(z), z) for z in reversed(zs)]
    dome_poly = [(cx - dome_a_at_z(P["T"]), P["T"])] + left + right + [(cx + dome_a_at_z(P["T"]), P["T"])]
    ax.add_patch(Polygon(dome_poly, closed=True, fc=TEAL, ec=DARK, lw=1.0, zorder=3))
    # chamber void
    ax.add_patch(Rectangle((cx - R, zf), 2 * R, zc - zf, fc="#FBFAF6", ec=DARK, lw=0.9, zorder=4))
    # tag
    ax.add_patch(Rectangle((cx - 15.0, zf), 30.0, 2.05, fc=ORANGE, ec="#9c5a30", lw=1.0, zorder=5))
    ax.text(cx, zf + 1.02, "NTAG215 coin tag  Ø30.0 × 2.05", ha="center", va="center", fontsize=8.2, color="#5a2f14", zorder=6)
    # badge tile + engraved grooves
    ax.add_patch(Rectangle((cx - 8, zt), 16, P["logo_H"], fc="#2C8681", ec=DARK, lw=0.9, zorder=5))
    g = load_glyphs()
    for key in ("cradle", "heart"):
        for (x1, x2) in glyph_intervals_at_y(cx, g[key]):
            ax.add_patch(Rectangle((x1, zt), x2 - x1, P["logo_H"], fc=CREAM, ec="none", zorder=6))
    # wrist line
    ax.plot([X0 - 3, X1 + 3], [0, 0], color=GREY, lw=0.8, ls=(0, (5, 3)), zorder=1)

    # ---- annotations, all placed in the free margins ----
    # phone arrow above the badge
    ax.annotate("", xy=(cx, zt + 0.75), xytext=(cx, 7.3), arrowprops=dict(arrowstyle="-|>", lw=1.6, color=TEAL_L))
    ax.text(cx, 10.6, "phone taps the badge  →  opens the Ma3kom emergency page", ha="center", va="bottom", fontsize=8.8, color=TEAL_L)
    # left top label 1 : badge
    ax.annotate("Ma3kom badge on top: tile +0.5 mm,\nglyph grooves 0.5 mm deep (floors at z = 5.0)",
                xy=(cx - 8.0, zt + 0.35), xytext=(X0, 9.2), fontsize=8.2, color=DARK, ha="left", va="center",
                arrowprops=dict(arrowstyle="-", lw=0.7, color=DARK, shrinkA=0, shrinkB=1),
                bbox=dict(fc="white", ec="none", pad=0.4, alpha=0.9))
    # left top label 2 : dome
    ax.annotate("lofted organic dome: top z = 5.0\n(2.6 mm proud of the 2.4 mm strap)",
                xy=(cx - 17.5, 4.6), xytext=(X0, 6.0), fontsize=8.2, color=DARK, ha="left", va="center",
                arrowprops=dict(arrowstyle="-", lw=0.7, color=DARK, shrinkA=0, shrinkB=1),
                bbox=dict(fc="white", ec="none", pad=0.4, alpha=0.9))
    # right top label 1 : chamber
    ax.annotate("hidden chamber Ø30.4 × 2.2 (z 2.0 → 4.2)\nchamber ceiling = first layer over the tag (z = 4.2)\n— it lands on the inserted tag when printing resumes",
                xy=(cx + 13.5, 4.2), xytext=(cx + 16.5, 9.2), fontsize=8.2, color=DARK, ha="left", va="center",
                arrowprops=dict(arrowstyle="-", lw=0.7, color=DARK, shrinkA=0, shrinkB=1),
                bbox=dict(fc="white", ec="none", pad=0.4, alpha=0.9))
    # right top label 2 : cover / read distance
    ax.annotate("0.80 mm TPU + 0.15 mm gap = 0.95 mm\nfrom tag top to the outer face\n(\"0.6–1.2 mm reads easily\")",
                xy=(cx + 9.5, 4.55), xytext=(cx + 16.5, 5.7), fontsize=8.2, color=DARK, ha="left", va="center",
                arrowprops=dict(arrowstyle="-", lw=0.7, color=DARK, shrinkA=0, shrinkB=1),
                bbox=dict(fc="white", ec="none", pad=0.4, alpha=0.9))

    # pause line (dashed) across the chamber floor
    ax.plot([cx - 20.5, cx + 20.5], [zf, zf], color="#B8643F", lw=1.3, ls=(0, (4, 2)), zorder=8)

    # bottom labels
    ax.annotate("PAUSE at z = 2.0 mm (layer 10 at 0.2 mm layers): drop the programmed tag into the chamber, then resume",
                xy=(cx - 13.5, zf), xytext=(cx, -1.7), fontsize=8.6, color="#B8643F", ha="center", va="center", fontweight="bold",
                arrowprops=dict(arrowstyle="-", lw=0.8, color="#B8643F", shrinkA=0, shrinkB=1),
                bbox=dict(fc="white", ec="none", pad=0.4, alpha=0.9))
    ax.text(cx, -4.2, "dome base Ø50.4 at the strap surface → plateau Ø41 at the top  ·  tag clearance 0.2 mm/side  ·  wrist side (z = 0), strap 2.4 mm thick",
            ha="center", va="center", fontsize=8.0, color="#555555")
    # band thickness dim
    ax.annotate("", xy=(X0 + 3.5, 0), xytext=(X0 + 3.5, P["T"]), arrowprops=dict(arrowstyle="<->", lw=0.8))
    ax.text(X0 + 2.8, P["T"] / 2, "2.4", rotation=90, ha="right", va="center", fontsize=8.2)

    ax.set_xlim(cx - 44, cx + 44)
    ax.set_ylim(-5.4, 12.4)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("NFC chamber — section at y = 0 through dome, badge and hidden tag (flat-print orientation)", fontsize=10.4, color=DARK, pad=6)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.9, bottom=0.02)
    fig.savefig(os.path.join(REN, "fig_chamber_section.png"), facecolor="white")
    plt.close(fig)


# ---------------------------------------------------------------- closure ----
def fig_closure():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), dpi=170)
    sx = 0.0
    ax.add_patch(Rectangle((sx - 24, 0), 34.5, 2.4, fc=TEAL, ec=DARK, lw=1.0, zorder=2))
    ax.add_patch(Rectangle((sx - 2.5, 2.4), 8.5, 2.4, fc=TEAL_L, ec=DARK, lw=1.0, zorder=4))
    ax.add_patch(Rectangle((sx - 22, 2.4), 19.5, 2.4, fc=TEAL_L, ec=DARK, lw=1.0, zorder=4))
    prof = [(0, 2.4), (1.9, 2.4), (1.9, 4.7), (2.7, 5.5), (2.7, 6.1), (2.0, 6.8), (0, 6.8)]
    right = [(sx + r, z) for r, z in prof]
    left = [(sx - r, z) for r, z in reversed(prof[1:-1])]
    ax.add_patch(Polygon(right + left, closed=True, fc="#8FC9C4", ec=DARK, lw=1.0, zorder=6))
    ax.plot([sx - 24, sx + 12], [0, 0], color=GREY, lw=0.8, ls=(0, (5, 3)))
    ax.text(sx - 23.5, -0.45, "wrist side", fontsize=8, color=GREY, va="top")

    leader(ax, (sx - 12, 4.8), (sx - 30, 7.6), "tail (top layer): 2.4 mm thick, hole Ø5.0", fs=8.5, ha="left")
    leader(ax, (sx - 14, 1.2), (sx - 22, -2.4), "anchor head (bottom layer)", fs=8.5, ha="left")
    leader(ax, (sx + 2.9, 6.3), (sx + 8.5, 8.6), "mushroom cap Ø5.4 — 45° lead-in & underside\n= snaps through the hole, 0.2 mm/side interference", fs=8.5, ha="left")
    leader(ax, (sx + 1.95, 3.4), (sx + 8.5, 4.0), "stem Ø3.8 (2.3 mm tall) → 0.6 mm radial play\ninside the hole keeps fastening easy", fs=8.5, ha="left")
    leader(ax, (sx + 6.2, 3.2), (sx + 4.0, -2.3), "trim the tail 5–8 mm beyond the engaged hole", fs=8.0, ha="left", color="#B8643F")
    ax.annotate("", xy=(sx - 2.5, 4.98), xytext=(sx + 2.5, 4.98), arrowprops=dict(arrowstyle="<->", lw=0.8, color="#333333"))
    ax.text(sx, 5.12, "hole Ø5.0", ha="center", va="bottom", fontsize=8, zorder=12,
            bbox=dict(fc="white", ec="none", pad=0.3, alpha=0.9))
    ax.annotate("", xy=(sx - 25.5, 0), xytext=(sx - 25.5, 4.8), arrowprops=dict(arrowstyle="<->", lw=0.8))
    ax.text(sx - 26.1, 2.4, "0 → 4.8", rotation=90, ha="right", va="center", fontsize=8)

    ax.set_xlim(sx - 36, sx + 30)
    ax.set_ylim(-4.6, 10.6)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("Closure — section through the stud in the fastened state", fontsize=10.5, color=DARK)
    fig.tight_layout()
    fig.savefig(os.path.join(REN, "fig_closure_section.png"), facecolor="white")
    plt.close(fig)


# ---------------------------------------------------------------- worn fit ----
def fig_worn():
    fig, (ax, axt) = plt.subplots(1, 2, figsize=(11.6, 5.6), dpi=170, gridspec_kw={"width_ratios": [1.2, 1.0]})
    s_h = 55.0
    C_mid = 240.0 - s_h
    R = C_mid / (2 * math.pi)
    R_in = R - 1.2
    ax.add_patch(Circle((0, 0), R_in, fc="#F3E3D3", ec=GREY, lw=0.8, ls=(0, (4, 3)), zorder=1))
    th = np.linspace(0, 2 * np.pi, 400)
    outer = np.c_[np.cos(th), np.sin(th)]
    ax.add_patch(Polygon(np.r_[outer * (R + 1.2), (outer * (R - 1.2))[::-1]], closed=True, fc=TEAL, ec=DARK, lw=0.6, zorder=2))

    def phi_deg(s):
        return -90.0 - math.degrees((240.0 - s) / R)

    s_tip = s_h - 7.4
    p1, p2 = phi_deg(s_h), phi_deg(s_tip)
    ang = np.radians(np.linspace(p2, p1, 30))
    band_o = np.c_[np.cos(ang), np.sin(ang)] * (R + 3.6)
    band_i = np.c_[np.cos(ang), np.sin(ang)] * (R + 1.2)
    ax.add_patch(Polygon(np.r_[band_o, band_i[::-1]], closed=True, fc=TEAL_L, ec=DARK, lw=0.7, zorder=4))
    ax.add_patch(Circle((0, -(R + 2.4)), 1.6, fc="#8FC9C4", ec=DARK, lw=0.8, zorder=6))
    leader(ax, (0, -(R + 2.4)), (10, -R - 9.5), "stud in hole Ø5.0\n(hole 55 → wrist ≈ 177.5 mm)", fs=8.2, ha="left")
    leader(ax, tuple(np.array([math.cos(math.radians(p2)), math.sin(math.radians(p2))]) * (R + 3.0)),
           (-R - 15, -R - 6.5), "tail trimmed 5–8 mm past hole", fs=8.2, ha="left", color="#B8643F")

    # organic belly / dome at the top (schematic top-down view of the swell, centred on the loop top)
    top_y = R + 1.2
    ax.add_patch(Ellipse((0, top_y), 74.0, 30.0, fc=TEAL, ec=DARK, lw=0.7, zorder=5))          # belly (46 wide) shown foreshortened
    ax.add_patch(Ellipse((0, top_y), 50.4, 24.0, fc="#23706C", ec="#BFE3E0", lw=0.7, zorder=6))  # dome base
    ax.add_patch(Ellipse((0, top_y), 41.0, 19.5, fc="#2C8681", ec="none", zorder=7))          # dome plateau
    ax.add_patch(FancyBboxPatch((-4.4, top_y - 4.4), 8.8, 8.8, boxstyle="round,pad=0,rounding_size=2.2", fc="#EAF6F5", ec=DARK, lw=0.7, zorder=8))
    ax.text(0, top_y, "logo", ha="center", va="center", fontsize=6.2, color=DARK, zorder=9)
    leader(ax, (-18, top_y + 8), (-R - 24, R + 26), "organic dome + badge on top of wrist\n(belly 46 mm wide, dome top 2.6 mm proud)", fs=8.2, ha="left")
    leader(ax, (4.5, top_y - 3.5), (R + 6, R + 6), "★ tap here", fs=8.4, ha="left", color="#B8643F")

    ax.text(0, -R_in * 0.45, "wrist\ninner circumference\n≈ 177.5 mm", ha="center", va="center", fontsize=7.8, color="#7a5a3a")
    ax.set_xlim(-R - 30, R + 40)
    ax.set_ylim(-R - 15, R + 32)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("Worn configuration — hole s = 55 mm (schematic, back of wrist)", fontsize=9.6, color=DARK)

    holes = P["holes"]
    axt.axis("off")
    rows = [["hole s (mm)", "loop C_mid (mm)", "fits wrist ≈ (mm)"]]
    for s in holes:
        rows.append(["%d" % s, "%.1f" % (240 - s), "%.1f" % (240 - s - 7.5)])
    tbl = axt.table(cellText=rows[1:], colLabels=rows[0], loc="upper center", cellLoc="center",
                    colWidths=[0.28, 0.34, 0.38])
    tbl.auto_set_font_size(False)
    tbl.set_fontsize(8.6)
    tbl.scale(1.0, 1.32)
    for (r, c), cell in tbl.get_celld().items():
        cell.set_edgecolor("#cfd4d3")
        if r == 0:
            cell.set_facecolor(TEAL)
            cell.set_text_props(color="white", weight="bold")
        elif r % 2 == 0:
            cell.set_facecolor("#EEF5F4")
    axt.text(0.5, 0.10, "C_mid = 240 − s      wrist ≈ C_mid − π·t  (t = 2.4 mm)",
             transform=axt.transAxes, ha="center", fontsize=9, color=DARK, weight="bold")
    axt.text(0.5, 0.03, "TPU stretch adds ≈ ±4 mm of comfort; steps of 7 mm give ±3.5 mm resolution.\n"
                        "Smallest wrist ≈ 150 mm (s = 83) · largest ≈ 205 mm (s = 27)\n"
                        "Loop top = material x 120 + s/2 → dome centre (x = 148) stays within ±14.5 mm of the wrist top.",
             transform=axt.transAxes, ha="center", fontsize=7.6, color=GREY)
    axt.set_title("Adjustment holes (spacing 7 mm)", fontsize=9.8, color=DARK)
    fig.tight_layout()
    fig.savefig(os.path.join(REN, "fig_worn_fit.png"), facecolor="white")
    plt.close(fig)


if __name__ == "__main__":
    crop_from_render("view_iso.png", "detail_iso.png", scale=1.0)
    crop_from_render("view_front.png", "detail_front_flat.png", pad=24, scale=1.6)
    # feature crops from the 1650x873 iso render
    crop_from_render("view_iso.png", "detail_dome.png", box=(770, 345, 1070, 625), scale=3.4)
    crop_from_render("view_iso.png", "detail_badge.png", box=(815, 415, 965, 560), scale=6.0)
    crop_from_render("view_iso.png", "detail_tail_holes.png", box=(440, 160, 730, 360), scale=3.2)
    crop_from_render("view_iso.png", "detail_closure_stud.png", box=(1120, 590, 1310, 750), scale=4.5)
    fig_plan()
    fig_chamber()
    fig_closure()
    fig_worn()
    print("figures done")
