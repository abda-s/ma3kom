# -*- coding: utf-8 -*-
"""Report figures for Ma3kom TapBand V3 (pebble). All geometry comes from organic_geom.py, the same
functions the SolidWorks build uses, so the drawings match the CAD exactly.
 - fig_plan_dimensions.png   plan outline + crown height contours + dimensions
 - fig_sections.png          long section (y=0) and cross-sections at strap / belly flank / belly centre
 - fig_chamber_x1c.png       NFC chamber on the Bambu Lab X1C 0.20 mm layer grid: tolerances + pause
 - fig_closure_section.png   stud closure
 - fig_worn_fit.png          worn loop + fit table
 - detail_iso.png / detail_front_flat.png  crops of the SolidWorks renders
Run with system Python (matplotlib, numpy, PIL).
"""
import os, sys, math, json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Polygon, Rectangle, Circle
from PIL import Image

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import organic_geom as G
P = G.P
REN = os.path.join(ROOT, "renders")
TEAL = "#1D5C5A"; TEAL_L = "#2E8B85"; DARK = "#1F2A2A"; ORANGE = "#E8A07A"; CREAM = "#F4F1EA"; GREY = "#8a8f8f"; RUST = "#B8643F"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9})


def crop_from_render(src, dst, pad=14, scale=1.0):
    im = Image.open(os.path.join(REN, src)).convert("RGB")
    a = np.array(im).astype(int)
    m = (a[:, :, 1] - a[:, :, 0] > 18) & (a[:, :, 1] > 60)
    ys, xs = np.where(m)
    c = im.crop((xs.min() - pad, ys.min() - pad, xs.max() + pad, ys.max() + pad))
    c = c.resize((int(c.width * scale), int(c.height * scale)), Image.LANCZOS)
    c.save(os.path.join(REN, dst))


def dim(ax, p1, p2, text, off=0.0, fs=8.5, color=DARK):
    ax.annotate("", xy=p1, xytext=p2, arrowprops=dict(arrowstyle="<->", lw=0.8, color=color, shrinkA=0, shrinkB=0))
    xm, ym = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
    dx, dy = p2[0] - p1[0], p2[1] - p1[1]
    L = math.hypot(dx, dy) or 1.0
    rot = math.degrees(math.atan2(dy, dx))
    if rot > 90 or rot < -90:
        rot += 180
    ax.text(xm - dy / L * off, ym + dx / L * off, text, ha="center", va="center", fontsize=fs, color=color,
            rotation=rot, rotation_mode="anchor", bbox=dict(fc="white", ec="none", pad=0.6, alpha=0.85))


def leader(ax, xy, xytext, text, fs=8.5, color=DARK, ha="left"):
    ax.annotate(text, xy=xy, xytext=xytext, fontsize=fs, color=color, ha=ha, va="center",
                arrowprops=dict(arrowstyle="-", lw=0.7, color=color, shrinkA=0, shrinkB=1),
                bbox=dict(fc="white", ec="none", pad=0.4, alpha=0.88))


def outline():
    tx, hx = P["tail_cx"], P["head_cx"]
    xs = np.arange(tx, hx + 1e-9, 0.5)
    top = [(x, G.hw(x)) for x in xs]
    pts = [(x, -G.hw(x)) for x in xs]
    pts += [(hx + G.hw(hx) * math.cos(a), G.hw(hx) * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 40)]
    pts += top[::-1]
    pts += [(tx + G.hw(tx) * math.cos(a), G.hw(tx) * math.sin(a)) for a in np.linspace(math.pi / 2, 1.5 * math.pi, 40)]
    return pts


def glyphs():
    with open(os.path.join(ROOT, "scripts", "logo_polys.json")) as fh:
        g = json.load(fh)
    k = P["logo_size"] / g["size_mm"]
    return {n: [(P["belly_x"] + x * k, y * k) for x, y in g[n]] for n in ("cradle", "heart")}


# ------------------------------------------------------------------ plan -------
def fig_plan():
    fig, ax = plt.subplots(figsize=(13.6, 5.4), dpi=170)
    ol = outline()
    ax.add_patch(Polygon(ol, closed=True, fc=TEAL, ec=DARK, lw=0.8, zorder=2))
    xs = np.linspace(0, P["L"], 1100); ys = np.linspace(-22, 22, 260)
    Z = np.array([[G.ztop(x, y) for x in xs] for y in ys])
    Z = np.ma.masked_less(Z, 0)
    cs = ax.contour(xs, ys, Z, levels=[1.0, 2.0, 2.8, 3.4, 4.0, 4.6], colors="#BFE3E0", linewidths=0.55, zorder=3)
    ax.clabel(cs, fmt="%.1f", fontsize=6.0, inline=True)
    for n, col in (("cradle", CREAM), ("heart", ORANGE)):
        ax.add_patch(Polygon(glyphs()[n], closed=True, fc=col, ec="none", zorder=5))
    bx = P["belly_x"]
    ax.add_patch(Circle((bx, 0), P["chamber_R"], fc="none", ec="white", lw=0.9, ls=(0, (2.5, 2)), zorder=6))
    for hx_ in P["holes"]:
        ax.add_patch(Circle((hx_, 0), P["hole_r"], fc="white", ec=DARK, lw=0.8, zorder=5))
    ax.add_patch(Circle((P["stud_x"], 0), P["stud_cap_r"], fc="#8FC9C4", ec=DARK, lw=0.8, zorder=6))
    ax.add_patch(FancyBboxPatch((P["slot_x"] - P["slot_len"] / 2 + P["slot_r"], -P["slot_w"] / 2 + P["slot_r"]),
                                P["slot_len"] - 2 * P["slot_r"], P["slot_w"] - 2 * P["slot_r"],
                                boxstyle="round,pad=%.2f" % P["slot_r"], fc="white", ec=DARK, lw=0.8, zorder=5))

    yd = -33
    ax.plot([0, 0], [-10, yd - 2], color=GREY, lw=0.5, ls=":"); ax.plot([P["L"], P["L"]], [-13.5, yd - 2], color=GREY, lw=0.5, ls=":")
    dim(ax, (0, yd), (P["L"], yd), "%.1f overall" % P["L"], off=-2.2, fs=9)
    dim(ax, (70, -10), (70, 10), "20.0", fs=8.2)
    dim(ax, (bx + 28, -21), (bx + 28, 21), "42.0", fs=8.2)
    dim(ax, (P["stud_x"] + 5.5, -P["head_hw"]), (P["stud_x"] + 5.5, P["head_hw"]), "%.1f" % (2 * P["head_hw"]), fs=8.2)
    leader(ax, (bx - 6, 7), (bx - 70, 29), "Ma3kom cradle + heart debossed 0.45 mm\ninto the flat crown (20 mm mark)")
    leader(ax, (bx - 11, -10.5), (bx - 34, -27), "hidden NFC chamber Ø%.1f (dashed)" % (2 * P["chamber_R"]))
    leader(ax, (bx + 24, 14), (bx + 38, 29), "pebble belly: width 20 → 42, crown 2.4 → 4.8 mm,\nC2 smootherstep blends over ±39 mm (no steps)")
    leader(ax, (float(np.mean(P["holes"])), 2.5), (28, 22), "9 × Ø5.0 holes, 7 mm pitch (x = 27 … 83)")
    leader(ax, (P["stud_x"], 2.7), (P["stud_x"] - 2, 22), "mushroom stud", ha="left")
    leader(ax, (P["slot_x"], -P["slot_w"] / 2 + 1), (P["slot_x"] - 33, -27),
           "tuck slot %.0f × %.0f (r %.0f): tail goes over the stud,\nthen under the head" % (P["slot_len"], P["slot_w"], P["slot_r"]))
    ax.text(2, -21, "contours = top-surface height (mm); every section is a superellipse with a bullnose edge",
            fontsize=7.6, color=GREY)
    ax.set_xlim(-6, 258); ax.set_ylim(-40, 36); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("Ma3kom TapBand V3 'pebble' — plan view (as printed, outer face up). mm.", fontsize=10.2, color=DARK)
    fig.tight_layout(); fig.savefig(os.path.join(REN, "fig_plan_dimensions.png"), facecolor="white"); plt.close(fig)


# ------------------------------------------------------------------ sections ---
def fig_sections():
    fig = plt.figure(figsize=(12.6, 6.4), dpi=170)
    ax = fig.add_axes([0.03, 0.56, 0.94, 0.36])
    xs = np.linspace(0, P["L"], 1500)
    zs = [max(G.ztop(x, 0.0), 0) for x in xs]
    ax.fill_between(xs, 0, zs, color=TEAL, lw=0)
    bx, R = P["belly_x"], P["chamber_R"]
    ax.add_patch(Rectangle((bx - R, P["chamber_floor"]), 2 * R, P["chamber_ceiling"] - P["chamber_floor"], fc="white", ec=DARK, lw=0.6))
    ax.add_patch(Rectangle((bx - P["tag_d"] / 2, P["chamber_floor"]), P["tag_d"], P["tag_t"], fc=ORANGE, ec="#9c5a30", lw=0.6))
    for hx_ in P["holes"]:
        ax.add_patch(Rectangle((hx_ - P["hole_r"], 0), 2 * P["hole_r"], P["strap_T"], fc="white", ec="none"))
    ax.add_patch(Rectangle((P["slot_x"] - P["slot_len"] / 2, 0), P["slot_len"], P["strap_T"] + 0.1, fc="white", ec="none"))
    sx = P["stud_x"]
    prof = [(0, P["stud_base"]), (P["stud_stem_r"], P["stud_base"]), (P["stud_stem_r"], P["stud_stem_top"]), (P["stud_cap_r"], P["stud_cap_bot"]),
            (P["stud_cap_r"], P["stud_cap_top"]), (P["stud_cap_top_r"], P["stud_top"]), (0, P["stud_top"])]
    ax.add_patch(Polygon([(sx + r, z) for r, z in prof] + [(sx - r, z) for r, z in reversed(prof)], fc=TEAL, ec="none"))
    ax.set_xlim(-2, 254); ax.set_ylim(-0.5, 7.5); ax.set_aspect(4.0)
    ax.set_yticks([0, 2.4, 4.8]); ax.set_xticks([0, 27, 83, 110, 148, 186, 222, P["slot_x"], P["L"]]); ax.tick_params(labelsize=7)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.set_title("Long section at y = 0 (vertical scale ×4) — one continuous crown, no step between strap and belly", fontsize=9.6, color=DARK)

    for i, (x, title) in enumerate(((60.0, "strap  x = 60"), (128.0, "belly flank  x = 128"), (148.0, "belly centre  x = 148"))):
        a = fig.add_axes([0.04 + i * 0.32, 0.06, 0.29, 0.4])
        pts = G.section_pts(x, 120)
        a.add_patch(Polygon(pts, closed=True, fc=TEAL, ec=DARK, lw=0.8))
        if x == 148.0:
            a.add_patch(Rectangle((-R, P["chamber_floor"]), 2 * R, P["chamber_ceiling"] - P["chamber_floor"], fc="white", ec=DARK, lw=0.6))
            a.add_patch(Rectangle((-P["tag_d"] / 2, P["chamber_floor"]), P["tag_d"], P["tag_t"], fc=ORANGE, ec="#9c5a30", lw=0.6))
        w, t = G.hw(x), G.T(x)
        a.set_xlim(-23, 23); a.set_ylim(-1, 6); a.set_aspect("equal")
        a.set_title("%s:  %.1f wide × %.2f high, p = %.1f" % (title, 2 * w, t, G.pexp(x)), fontsize=8.6, color=DARK)
        a.axhline(0, color=GREY, lw=0.6, ls=(0, (4, 3)))
        a.tick_params(labelsize=7)
        for s in ("top", "right"):
            a.spines[s].set_visible(False)
    fig.text(0.5, 0.005, "section: (|y|/w)^p + (z/T)^2 = 1  → flat bed face, vertical-tangent bullnose edge (no overhang), soft crown",
             ha="center", fontsize=8.2, color=GREY)
    fig.savefig(os.path.join(REN, "fig_sections.png"), facecolor="white"); plt.close(fig)


# ------------------------------------------------------------------ X1C chamber --
def fig_chamber_x1c():
    fig, ax = plt.subplots(figsize=(12.6, 4.4), dpi=175)
    bx, R = P["belly_x"], P["chamber_R"]
    lh, zf, zc = P["layer_h"], P["chamber_floor"], P["chamber_ceiling"]
    X0, X1 = -25.0, 25.0
    ys = np.linspace(-G.hw(bx), G.hw(bx), 600)
    top = [(y, max(G.ztop(bx, y), 0.0)) for y in ys]
    ax.add_patch(Polygon([(-G.hw(bx), 0)] + top + [(G.hw(bx), 0)], closed=True, fc=TEAL, ec=DARK, lw=0.9, zorder=2))
    ax.add_patch(Rectangle((-R, zf), 2 * R, zc - zf, fc="white", ec=DARK, lw=0.9, zorder=3))
    ax.add_patch(Rectangle((-P["tag_d"] / 2, zf), P["tag_d"], P["tag_t"], fc=ORANGE, ec="#9c5a30", lw=0.9, zorder=4))
    leader(ax, (9, zf + P["tag_t"] / 2), (6.0, -1.15), "NTAG215 sticker Ø%.0f × %.2f (liner peeled), pressed onto the recess floor at the pause" % (P["tag_d"], P["tag_t"]), fs=7.8, color="#7a3d17", ha="left")
    # logo grooves at this section
    for poly in glyphs().values():
        xs_ = []
        for i in range(len(poly)):
            (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]
            if (x1 - bx > 0) != (x2 - bx > 0):
                t = (bx - x1) / (x2 - x1); xs_.append(y1 + t * (y2 - y1))
        xs_.sort()
        for j in range(0, len(xs_) - 1, 2):
            ax.add_patch(Rectangle((xs_[j], P["belly_T"] - P["logo_depth"]), xs_[j + 1] - xs_[j], P["logo_depth"] + 0.1, fc="white", ec="none", zorder=6))
    # layer grid
    n_layers = int(round(P["belly_T"] / lh)) + 1
    for k in range(n_layers + 1):
        z = k * lh
        ax.plot([X0, X1], [z, z], color="#d9dede", lw=0.35, zorder=1)
    for k in range(0, n_layers + 1, 5):
        ax.text(X1 + 0.4, k * lh, "L%d" % k, fontsize=6.4, color=GREY, va="center")
    # pause line
    ax.plot([X0, X1], [zc, zc], color=RUST, lw=1.6, ls=(0, (5, 2)), zorder=7)
    ax.text(X0 - 0.5, zc, "PAUSE\nz = %.2f" % zc, ha="right", va="center", fontsize=8.6, color=RUST, fontweight="bold")
    # tolerance callouts
    gap = P["z_gap_above_tag"]
    leader(ax, (R - 0.2, zc - gap / 2), (R + 1.0, 6.7), "recess = %d layer (%.1f mm); sticker top %.2f mm\nbelow the ceiling. The nozzle tip rides one\nlayer higher, so it never catches the sticker;\nthe first lid layer prints straight onto it\n(no bridge over open air)" % (P["chamber_layers"], zc - zf, gap), fs=7.8)
    leader(ax, (-R, zf + 1.0), (-R - 3.5, 6.7), "recess Ø%.1f (%.2f mm/side) — TPU walls print\n≈0.1–0.15 mm inward; a Ø30 sticker drops in,\na Ø25 sticker fits too (just centre it)" % (2 * R, P["xy_clear"]), fs=7.8, ha="right")
    leader(ax, (-8, zf / 2), (-R - 3.5, -1.3), "solid below: %d layers = %.1f mm" % (P["floor_layers"], zf), fs=7.8, ha="right")
    leader(ax, (6, (zc + P["belly_T"]) / 2), (-9.0, 7.6),
           "lid over tag: %.2f mm at centre, ≥%.2f mm at the rim,\n%.2f under the debossed logo (≈%d layers) — short read\ndistance for the sticker's small antenna" % (
               P["belly_T"] - zc, G.checks(False)["cover_min"], P["belly_T"] - P["logo_depth"] - zc, int((P["belly_T"] - P["logo_depth"] - zc) / lh)), fs=7.8)
    ax.text(0, -1.9, "Bambu Studio, X1C, 0.20 mm layers (first layer 0.20): recess = %s (%d × %.2f = %.1f mm = tag %.2f + clearance rounded UP to whole layers).\n"
            "Add a pause on the layer slider at the layer whose TOP is z = %.2f (layer %d) → printer stops after layer %d (z = %.2f): press the programmed sticker in, resume."
            % (("layer %d" % (P["floor_layers"] + 1)) if P["chamber_layers"] == 1 else ("layers %d–%d" % (P["floor_layers"] + 1, P["floor_layers"] + P["chamber_layers"])),
               P["chamber_layers"], lh, zc - zf, P["tag_t"],
               P["pause_z_top"], P["pause_layer"], P["pause_layer"] - 1, zc),
            ha="center", va="top", fontsize=8.0, color=DARK)
    ax.set_xlim(-34, 34); ax.set_ylim(-3.5, 8.6); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("NFC chamber on the X1C layer grid — cross-section through the belly centre (x = 148), flat-print orientation", fontsize=10, color=DARK)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.93, bottom=0.01)
    fig.savefig(os.path.join(REN, "fig_chamber_x1c.png"), facecolor="white"); plt.close(fig)


# ------------------------------------------------------------------ closure -----
def fig_closure():
    """Long section at y = 0 of the fastened pin-and-tuck closure (hole 62 on the stud), true scale,
    unrolled (wrist curvature removed). Uses the same hinge model as the Blender wrap."""
    T = P["strap_T"]; gap = 0.15; sx, a = P["slot_x"], P["slot_len"] / 2
    e0, e1, t_e, run = sx - a, sx + a, 0.9, 8.0
    h_hole = 62.0; C = P["stud_x"] - h_hole          # tail x = head x - C
    ssf = G.smootherstep
    top = lambda h: (max(G.ztop(h, 0.0), 0.0) + gap) if h <= P["L"] else 0.0

    def tailL(h):
        if h >= e1: return top(h)
        if h >= e0: return t_e + (top(e1) - t_e) * ssf((h - e0) / (e1 - e0))
        return t_e * ssf((h - (e0 - run)) / run)

    def headL(h):
        under = max(G.ztop(h - C, 0.0), 0.0) + gap
        if h >= e1: return 0.0
        if h >= e0: return (under + t_e) * (1 - ssf((h - e0) / (e1 - e0)))
        return under + tailL(h)

    fig, ax = plt.subplots(figsize=(12.4, 4.6), dpi=170)
    xs = np.linspace(196, P["L"] + 9, 1400)
    # head strap (thickness = its crown), opening at the slot and the stud on top
    hb = np.array([headL(x) for x in xs]); ht = np.array([max(G.ztop(x, 0.0), 0.0) for x in xs])
    m = (xs <= P["L"]) & ~((xs > e0) & (xs < e1))
    ax.fill_between(xs, hb, hb + ht, where=m, color=TEAL, lw=0, zorder=2)
    # tail: rides on the head up to the slot, drops through it, then lies on the skin under the head
    tb = np.array([tailL(x) for x in xs]); tt = np.array([max(G.ztop(x - C, 0.0), 0.0) for x in xs])
    # over the head's rounded tip the tail can't follow the cap down: 1:3.3 run-off cone to the skin
    on = xs >= e1
    cone = np.max(np.where(on, tb, 0.0)[None, :] - np.abs(xs[:, None] - xs[None, :]) * 0.30, axis=1)
    tb = np.where(on, np.maximum(tb, cone), tb)
    hole = np.abs(xs - P["stud_x"]) < P["hole_r"]
    ax.fill_between(xs, tb, tb + T, where=~hole, color=TEAL_L, lw=0, zorder=3)
    prof = [(0, P["stud_base"]), (P["stud_stem_r"], P["stud_base"]), (P["stud_stem_r"], P["stud_stem_top"]), (P["stud_cap_r"], P["stud_cap_bot"]),
            (P["stud_cap_r"], P["stud_cap_top"]), (P["stud_cap_top_r"], P["stud_top"]), (0, P["stud_top"])]
    ax.add_patch(Polygon([(P["stud_x"] + r, z) for r, z in prof] + [(P["stud_x"] - r, z) for r, z in reversed(prof)],
                         fc="#8FC9C4", ec=DARK, lw=0.8, zorder=5))
    ax.plot([xs[0], xs[-1]], [0, 0], color=GREY, lw=0.8, ls=(0, (5, 3)))
    ax.text(xs[0] + 0.5, -0.35, "skin", fontsize=8, color=GREY, va="top")
    leader(ax, (247, 3.6), (244, 9.6), "tail (light) on top of the head,\nstud through hole 62", fs=8.2)
    leader(ax, (sx, 2.2), (sx - 3, 9.6), "tuck slot %.0f mm: the tail\ndives through it (min ≈ %.0f° for a\nrigid strap; TPU bends easily)" % (
        P["slot_len"], G.tuck_checks()["slot_min_dive_deg"]), fs=8.2)
    leader(ax, (208, 1.2), (199, -2.6), "tucked tail lies on the skin, pressed flat by the head (%.1f mm on this hole;\n≥ %.1f mm on every hole) — it can't spring away from the wrist" % (
        G.tuck_checks()["tuck_len_by_hole"][h_hole], G.tuck_checks()["tuck_len_min"]), fs=8.0, color=RUST)
    leader(ax, (214, 4.3), (203, 7.6), "head (dark) tilts up across the slot\nand rides on the tucked tail", fs=8.2)
    ax.annotate("", xy=(197, 0.6), xytext=(203, 0.6), arrowprops=dict(arrowstyle="->", color=RUST, lw=1.0))
    ax.set_xlim(xs[0] - 1, xs[-1] + 1); ax.set_ylim(-4.2, 12.2); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("Pin-and-tuck closure — long section at y = 0, fastened on hole 62, unrolled (true scale, mm)", fontsize=10.5, color=DARK)
    fig.tight_layout(); fig.savefig(os.path.join(REN, "fig_closure_section.png"), facecolor="white"); plt.close(fig)


# ------------------------------------------------------------------ worn fit ----
def fig_worn():
    fig, (ax, axt) = plt.subplots(1, 2, figsize=(11.6, 5.6), dpi=170, gridspec_kw={"width_ratios": [1.2, 1.0]})
    s_h = 55.0
    R = (240.0 - s_h) / (2 * math.pi)
    ax.add_patch(Circle((0, 0), R - 1.2, fc="#F3E3D3", ec=GREY, lw=0.8, ls=(0, (4, 3)), zorder=1))
    # band thickness around the loop from the real crown profile: material coordinate along the loop
    th = np.linspace(0, 2 * np.pi, 720)
    x_mat = 120 + s_h / 2 + (th - np.pi / 2) / (2 * np.pi) * (240 - s_h)   # loop top (th = 90°) -> x = 120 + s/2
    thick = np.array([max(G.T(min(max(x, 10), 237)), 0.5) for x in x_mat])
    r_in = R - 1.2
    outer = np.c_[np.cos(th) * (r_in + thick), np.sin(th) * (r_in + thick)]
    inner = np.c_[np.cos(th) * r_in, np.sin(th) * r_in]
    ax.add_patch(Polygon(np.r_[outer, inner[::-1]], closed=True, fc=TEAL, ec=DARK, lw=0.6, zorder=2))
    ax.add_patch(Circle((0, -(R + 2.4)), 1.6, fc="#8FC9C4", ec=DARK, lw=0.8, zorder=6))
    leader(ax, (0, -(R + 2.4)), (10, -R - 9.5), "stud in hole s = 55\n(wrist ≈ 177.5 mm)", fs=8.2)
    leader(ax, (0, R + 3.6), (R + 2, R + 12), "4.8 mm pebble on the back of the wrist\n(logo + NFC: ★ tap here)", fs=8.2, color=RUST)
    ax.text(0, 0, "wrist\n≈ 177.5 mm", ha="center", va="center", fontsize=8, color="#7a5a3a")
    ax.set_xlim(-R - 14, R + 40); ax.set_ylim(-R - 15, R + 20); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("Worn configuration (side view of the loop, true thickness)", fontsize=9.6, color=DARK)
    axt.axis("off")
    tk = G.tuck_checks()["tuck_len_by_hole"]
    rows = [["%d" % s, "%.1f" % (240 - s), "%.1f" % (240 - s - 7.5), "%.1f" % tk[s]] for s in P["holes"]]
    tbl = axt.table(cellText=rows, colLabels=["hole s", "loop C_mid", "fits wrist ≈", "tucked under"], loc="upper center",
                    cellLoc="center", colWidths=[0.2, 0.26, 0.28, 0.28])
    tbl.auto_set_font_size(False); tbl.set_fontsize(8.6); tbl.scale(1.0, 1.32)
    for (r, c), cell in tbl.get_celld().items():
        cell.set_edgecolor("#cfd4d3")
        if r == 0:
            cell.set_facecolor(TEAL); cell.set_text_props(color="white", weight="bold")
        elif r % 2 == 0:
            cell.set_facecolor("#EEF5F4")
    axt.text(0.5, 0.10, "C_mid = 240 − s      wrist ≈ C_mid − π·t  (t = 2.4 mm)", transform=axt.transAxes, ha="center", fontsize=9, color=DARK, weight="bold")
    axt.text(0.5, 0.03, "Smallest wrist ≈ 150 mm (s = 83) · largest ≈ 205 mm (s = 27).  TPU stretch adds ≈ ±4 mm of comfort.",
             transform=axt.transAxes, ha="center", fontsize=7.6, color=GREY)
    axt.set_title("Adjustment holes (7 mm pitch), all mm", fontsize=9.8, color=DARK)
    fig.tight_layout(); fig.savefig(os.path.join(REN, "fig_worn_fit.png"), facecolor="white"); plt.close(fig)


if __name__ == "__main__":
    crop_from_render("view_iso.png", "detail_iso.png")
    crop_from_render("view_front.png", "detail_front_flat.png", pad=24, scale=1.4)
    fig_plan()
    fig_sections()
    fig_chamber_x1c()
    fig_closure()
    fig_worn()
    print("figures done")
