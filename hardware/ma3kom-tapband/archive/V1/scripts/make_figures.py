# -*- coding: utf-8 -*-
"""Generate report figures for the Ma3kom TapBand:
 - detail crops of the SolidWorks renders
 - dimensioned plan drawing
 - NFC pocket cross-section
 - stud closure cross-section
 - worn-fit diagram + fit table
Run with system Python (matplotlib, numpy, PIL).
"""
import os, math, json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Rectangle, Circle, FancyBboxPatch
from PIL import Image

ROOT = r"E:\Documents\projects\bootcamp_protoyipe\hardware\ma3kom-tapband"
REN = os.path.join(ROOT, "renders")
TEAL = "#1D5C5A"; TEAL_L = "#2E8B85"; ORANGE = "#E8A07A"; DARK = "#1F2A2A"; CREAM = "#F4F1EA"; GREY = "#8a8f8f"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9})


# ---------------------------------------------------------------- crops ----
def crop_from_render(src, dst, pad=14, scale=2.0, box=None):
    im = Image.open(os.path.join(REN, src)).convert("RGB")
    a = np.array(im).astype(int)
    if box is None:
        teal = (a[:, :, 1] - a[:, :, 0] > 18) & (a[:, :, 1] > 60)
        orange = (a[:, :, 0] - a[:, :, 2] > 50) & (a[:, :, 0] > 120)
        m = teal | orange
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


# ---------------------------------------------------------------- plan ----
P = dict(T=2.4, W=20.0, tail_R=10.0, x0=196.0, x1=206.0, hw=13.5, hcx=237.0, stud_x=240.0,
         holes=[27, 34, 41, 48, 55, 62, 69, 76, 83], hole_r=2.5, pod_x=148.0, pod_R=19.0,
         logo_x=100.0, logo_S=16.0)


def ss(t):
    return 3 * t * t - 2 * t * t * t


def band_outline():
    r, W, hw = P["tail_R"], P["W"], P["hw"]
    x0, x1, cx = P["x0"], P["x1"], P["hcx"]
    pts = [(r, -W / 2), (x0, -W / 2)]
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
    pts.append((r, W / 2))
    for i in range(1, 33):
        a = math.radians(90 + 180 * i / 32)
        pts.append((r + r * math.cos(a), r * math.sin(a)))
    return pts


def fig_plan():
    fig, ax = plt.subplots(figsize=(13.6, 4.8), dpi=170)
    ax.add_patch(Polygon(band_outline(), closed=True, fc=TEAL, ec=DARK, lw=0.8, zorder=2))
    tile = FancyBboxPatch((P["logo_x"] - 8, -8), 16, 16, boxstyle="round,pad=0,rounding_size=4",
                          fc="#2A7A75", ec=DARK, lw=0.8, zorder=3)
    ax.add_patch(tile)
    with open(os.path.join(ROOT, "scripts", "logo_polys.json")) as fh:
        glyphs = json.load(fh)
    for key, col in (("cradle", "#BFE3E0"), ("heart", ORANGE)):
        pts = [(P["logo_x"] + x, y) for x, y in glyphs[key]]
        ax.add_patch(Polygon(pts, closed=True, fc=col, ec="none", zorder=4))
    for hx in P["holes"]:
        ax.add_patch(Circle((hx, 0), P["hole_r"], fc="white", ec=DARK, lw=0.8, zorder=5))
    ax.add_patch(Circle((P["pod_x"], 0), P["pod_R"], fc="#2A7A75", ec=DARK, lw=0.9, zorder=4))
    ax.add_patch(Circle((P["pod_x"], 0), 15.5, fc=CREAM, ec=DARK, lw=0.8, zorder=5))
    ax.add_patch(Circle((P["pod_x"], 0), 15.0, fc=ORANGE, ec="#B8643F", lw=0.8, zorder=6))
    ax.add_patch(Circle((P["pod_x"], 0), 14.6, fc="none", ec="#B8643F", lw=0.6, ls=(0, (2, 1.5)), zorder=7))
    ax.add_patch(Circle((P["stud_x"], 0), 2.7, fc="#8FC9C4", ec=DARK, lw=0.8, zorder=6))
    ax.add_patch(Circle((P["stud_x"], 0), 1.9, fc="none", ec=DARK, lw=0.6, ls=(0, (1.5, 1.2)), zorder=7))

    # ---- dimensions ----
    yd = -40.0
    ax.plot([0, 0], [0, yd - 2], color=GREY, lw=0.5, ls=":")
    ax.plot([250.5, 250.5], [0, yd - 2], color=GREY, lw=0.5, ls=":")
    dim(ax, (0, yd), (250.5, yd), "250.5 overall", off=-2.2, fs=9)
    dim(ax, (88, -10), (88, 10), "20.0", off=0, fs=8.5)
    dim(ax, (216, -13.5), (216, 13.5), "27.0", off=3.2, fs=8.5)
    leader(ax, (P["pod_x"] - 11, -15.6), (P["pod_x"] - 21, -31.5), "NFC pod Ø38.0\n(top at 7.5 mm)", ha="right")
    leader(ax, (P["pod_x"] + 11, -15.6), (P["pod_x"] + 20, -31.5), "30 mm NTAG215 coin tag\nin pocket Ø31.0 (lip Ø29.2)", ha="left")
    leader(ax, (P["logo_x"], 8), (P["logo_x"] - 22, 28.5), "Ma3kom mark badge 16 × 16, relief 0.6 mm,\nengraved 0.6 mm")
    leader(ax, (float(np.mean(P["holes"])), 2.5), (70, 24), "9 × Ø5.0 holes, 7 mm pitch (x = 27 … 83)")
    leader(ax, (P["stud_x"], 2.7), (P["stud_x"] + 3, 24), "mushroom stud Ø5.4 cap /\nØ3.8 stem, 3.4 mm high")
    leader(ax, (201, 12.4), (176, 30), "flared anchor head (shoulder 196 → 206)")
    leader(ax, (P["pod_x"] + 15.8, 0.5), (P["pod_x"] + 27, 16), "pry notch")

    ax.set_xlim(-12, 280)
    ax.set_ylim(-47, 40)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("Ma3kom TapBand — plan view (as printed, outer face up).  All dimensions in mm.", fontsize=10.5, color=DARK, pad=2)
    fig.tight_layout()
    fig.savefig(os.path.join(REN, "fig_plan_dimensions.png"), facecolor="white")
    plt.close(fig)


# ---------------------------------------------------------------- pocket ----
def fig_pocket():
    fig, ax = plt.subplots(figsize=(10.5, 5.6), dpi=170)
    px = P["pod_x"]
    tp = [(px - 19, 0), (px + 19, 0), (px + 19, 6.0), (px + 17.5, 7.5), (px - 17.5, 7.5), (px - 19, 6.0)]
    prof = [(0.0, 4.8), (15.5, 4.8), (15.5, 6.45), (14.6, 7.35), (15.1, 7.5)]
    void_r = [(0.0, 7.5)] + [(r, z) for r, z in prof] + [(0.0, 4.8)]
    void = [(px + r, z) for r, z in void_r] + [(px - r, z) for r, z in reversed(void_r[:-1])]
    ax.add_patch(Polygon(tp, closed=True, fc=TEAL, ec=DARK, lw=1.0, zorder=2))
    ax.add_patch(Rectangle((px - 46, 0), 27, 2.4, fc=TEAL, ec=DARK, lw=1.0, zorder=2))
    ax.add_patch(Rectangle((px + 19, 0), 27, 2.4, fc=TEAL, ec=DARK, lw=1.0, zorder=2))
    ax.add_patch(Polygon(void, closed=True, fc=CREAM, ec=DARK, lw=0.8, zorder=3))
    ax.add_patch(FancyBboxPatch((px - 15.0, 4.8), 30.0, 2.05, boxstyle="round,pad=0,rounding_size=0.35",
                                fc=ORANGE, ec="#9c5a30", lw=1.0, zorder=5))
    ax.text(px, 5.82, "NTAG215 coin tag  Ø30.0 × 2.05", ha="center", va="center", fontsize=8.5, color="#5a2f14", zorder=6)
    ax.plot([px - 46, px + 46], [0, 0], color=GREY, lw=0.8, ls=(0, (5, 3)))
    ax.text(px + 37, -0.55, "wrist side (z = 0)", ha="right", va="top", fontsize=8, color=GREY)
    ax.annotate("", xy=(px, 12.3), xytext=(px, 9.0), arrowprops=dict(arrowstyle="-|>", lw=1.4, color=TEAL_L))
    ax.text(px, 12.8, "phone taps here  (tag is 0.65 mm below the outer face → reads through the TPU lip)",
            ha="center", va="bottom", fontsize=8.5, color=TEAL_L)

    ax.annotate("", xy=(px - 21.8, 7.5), xytext=(px - 21.8, 0), arrowprops=dict(arrowstyle="<->", lw=0.8))
    ax.text(px - 22.6, 3.75, "7.5 total height", rotation=90, ha="right", va="center", fontsize=8.5)
    y = -3.0
    ax.annotate("", xy=(px + 19, y), xytext=(px - 19, y), arrowprops=dict(arrowstyle="<->", lw=0.8))
    ax.text(px, y - 0.25, "Ø38.0 pod", ha="center", va="top", fontsize=8.5)
    ax.annotate("", xy=(px - 15.5, 8.4), xytext=(px + 15.5, 8.4), arrowprops=dict(arrowstyle="<->", lw=0.8, color=GREY))
    ax.text(px, 8.4, "cavity Ø31.0", ha="center", va="center", fontsize=8, color="#555555",
            bbox=dict(fc="white", ec="none", pad=0.5))
    leader(ax, (px - 15.05, 7.42), (px - 27, 11.2), "lead-in chamfer → mouth Ø29.2", fs=8, ha="left")
    leader(ax, (px + 14.9, 7.0), (px + 21.5, 10.6), "lip ridge Ø29.2, 0.4 mm radial overlap\n(45° underside, self-supporting)", fs=8, ha="left")
    leader(ax, (px - 9, 4.8), (px - 33, 3.2), "pocket floor z = 4.8\n(2.7 mm deep)", fs=8, ha="right")
    leader(ax, (px + 15.0, 4.9), (px + 25, 2.6), "0.5 mm radial clearance\nfor the tag", fs=8, ha="left")
    leader(ax, (px + 15.9, 7.15), (px + 27, 6.0), "pry notch\n(2.4 mm wide)", fs=8, ha="left")
    ax.text(px - 40, 1.2, "strap 2.4 thick", ha="center", va="center", fontsize=8, color="white")

    ax.set_xlim(px - 49, px + 49)
    ax.set_ylim(-5.2, 14.0)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("NFC pocket — radial cross-section through the pod (flat-print orientation)", fontsize=10.5, color=DARK)
    fig.tight_layout()
    fig.savefig(os.path.join(REN, "fig_pocket_section.png"), facecolor="white")
    plt.close(fig)


# ---------------------------------------------------------------- closure ----
def fig_closure():
    fig, ax = plt.subplots(figsize=(10.5, 4.8), dpi=170)
    sx = 0.0
    ax.add_patch(Rectangle((sx - 24, 0), 34.5, 2.4, fc=TEAL, ec=DARK, lw=1.0, zorder=2))
    # tail layer on top: hole radius 2.5, trimmed tip 6 mm past the hole edge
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
    fig, (ax, axt) = plt.subplots(1, 2, figsize=(11.2, 5.2), dpi=170, gridspec_kw={"width_ratios": [1.15, 1.0]})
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

    a_pod = math.radians(phi_deg(148.0))
    px_, py_ = (R + 1.2) * math.cos(a_pod), (R + 1.2) * math.sin(a_pod)
    ax.add_patch(Circle((px_, py_), 19.0, fc="#2A7A75", ec=DARK, lw=0.9, zorder=5))
    ax.add_patch(Circle((px_, py_), 15.0, fc=ORANGE, ec="#9c5a30", lw=0.8, zorder=6))
    ax.text(px_, py_, "tag", ha="center", va="center", fontsize=8, color="#5a2f14", zorder=7)
    leader(ax, (px_ - 12, py_ + 13), (-R - 22, R + 12), "NFC pod on top of wrist\n(Ø38, 5.1 mm proud)", fs=8.2, ha="left")
    a_logo = math.radians(phi_deg(100.0))
    lx, ly = (R + 1.2) * math.cos(a_logo), (R + 1.2) * math.sin(a_logo)
    ax.add_patch(Circle((lx, ly), 2.6, fc=CREAM, ec=DARK, lw=0.7, zorder=6))
    leader(ax, (lx + 2, ly), (R + 8, R * 0.2), "Ma3kom badge (side of wrist)", fs=8.2, ha="left")

    ax.text(0, -R_in * 0.45, "wrist\ninner circumference\n≈ 177.5 mm", ha="center", va="center", fontsize=7.8, color="#7a5a3a")
    ax.set_xlim(-R - 30, R + 38)
    ax.set_ylim(-R - 15, R + 17)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.set_title("Worn configuration — hole s = 55 mm (back of wrist)", fontsize=9.8, color=DARK)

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
    axt.text(0.5, 0.035, "TPU stretch adds ≈ ±4 mm of comfort; steps of 7 mm give ±3.5 mm resolution.\n"
                         "Smallest wrist ≈ 150 mm (s = 83) · largest ≈ 205 mm (s = 27)",
             transform=axt.transAxes, ha="center", fontsize=7.8, color=GREY)
    axt.set_title("Adjustment holes (spacing 7 mm)", fontsize=9.8, color=DARK)
    fig.tight_layout()
    fig.savefig(os.path.join(REN, "fig_worn_fit.png"), facecolor="white")
    plt.close(fig)


if __name__ == "__main__":
    crop_from_render("view_iso_with_tag.png", "detail_iso_with_tag.png", scale=1.0)
    crop_from_render("view_iso.png", "detail_iso.png", scale=1.0)
    crop_from_render("view_front_with_tag.png", "detail_front_flat.png", pad=24, scale=1.5)
    crop_from_render("view_iso.png", "detail_pod.png", box=(770, 370, 1040, 610), scale=3.0)
    crop_from_render("view_iso_with_tag.png", "detail_pod_with_tag.png", box=(770, 370, 1040, 610), scale=3.0)
    crop_from_render("view_iso.png", "detail_logo.png", box=(660, 300, 830, 440), scale=5.0)
    crop_from_render("view_iso.png", "detail_tail_holes.png", box=(370, 130, 720, 360), scale=3.0)
    crop_from_render("view_iso.png", "detail_closure_stud.png", box=(1080, 570, 1310, 740), scale=4.0)
    fig_plan()
    fig_pocket()
    fig_closure()
    fig_worn()
    print("figures done")
