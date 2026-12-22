# -*- coding: utf-8 -*-
"""Ma3kom TapBand V3 - analytic 'pebble' geometry shared by the CAD build, checks and figures.

The whole band is ONE continuous body defined by two smooth functions along the length x:
    hw(x) : plan half-width  (mm)
    T(x)  : crown thickness   (mm)
and a superellipse cross-section in every YZ plane:
    (|y|/hw)^p + (z/T)^2 = 1 ,  0 <= z
which gives a flat print bed face, a vertical-tangent 'bullnose' edge and a soft crowned top.
All transitions use the C2 smootherstep so curvature is continuous (no visible highlight breaks).
"""
import math

P = dict(
    L=None,                            # derived: head_cx + head_hw (tip of the revolved head cap)
    tail_cx=10.0, strap_hw=10.0, strap_T=2.4,
    # organic belly (NFC + logo), centred at belly_x
    belly_x=148.0,
    belly_hw=21.0, belly_w_plateau=3.0, belly_w_fall=36.0,      # plan swell 20 -> 42 mm wide
    belly_T=4.8, belly_t_plateau=5.0, belly_t_fall=32.0,        # crown 2.4 -> 4.8 mm
    p_strap=4.0, p_belly=5.0,                                    # section squareness
    # head tab that carries the closure stud
    shoulder_x0=188.0, shoulder_x1=222.0, head_hw=14.5, head_cx=237.0,   # 29 wide: room for the tuck slot rails
    # NFC chamber (sealed; tag inserted at a print pause) - derived from the tag + printer below
    # default tag = round NTAG215 STICKER (liner peeled). Measure yours! Ø25 stickers also fit the Ø30.8 recess.
    # (2.05 mm epoxy coin instead: tag_t=2.05, z_clear_min=0.10, lid_layers=None, floor_layers=6)
    tag_d=30.0, tag_t=0.15,
    layer_h=0.20,                      # Bambu X1C '0.20mm Standard' (first layer also 0.20)
    xy_clear=0.40,                     # per side: TPU walls print ~0.1-0.15 mm inward + tag size spread
    z_clear_min=0.03,                  # tag top must sit at/below the ceiling (nozzle tip is a layer above it)
    lid_layers=6,                      # sticker: recess placed so the lid over it is exactly 6 layers (1.2 mm)
    floor_layers=6,                    # used only when lid_layers is None (coin: 1.2 mm skin-side floor)
    # logo deboss
    logo_size=20.0, logo_depth=0.45,
    # closure (unchanged positions from V1/V2)
    stud_x=240.0, stud_base=1.0,
    stud_stem_r=1.9, stud_stem_top=4.7, stud_cap_r=2.7, stud_cap_bot=5.5,
    stud_cap_top=6.1, stud_cap_top_r=2.0, stud_top=6.8,
    holes=[27.0, 34.0, 41.0, 48.0, 55.0, 62.0, 69.0, 76.0, 83.0], hole_r=2.5,
    # tuck slot (pin-and-tuck): after the stud the tail dives through this slot and lies between
    # the head strap and the skin, so the printed-flat TPU tail can't spring away from the wrist.
    # Rounded rectangle in plan, long axis across the band.
    slot_x=229.5,                      # slot centre, 10.5 mm before the stud (room for the S-bend)
    slot_len=6.0,                      # along the band: a t=2.4 strap needs s >= t*cot(a/2) -> dives at ~44 deg
    slot_w=21.0,                       # across the band: tail 20 + 0.5/side (walls print ~0.1-0.15 inward)
    slot_r=1.0,                        # corner radius: a rounded RECTANGLE, not a stadium - the tail crosses at
                                       # an angle over ~3.4 mm of slot length and needs the full 21 mm there
)
P["L"] = P["head_cx"] + P["head_hw"]


def derive_chamber():
    """Chamber snapped to the printer's layer grid so the pause lands exactly on the ceiling layer.
    height = tag + clearance rounded UP to whole layers -> Z gap above tag in [z_clear_min, z_clear_min+layer)."""
    lh = P["layer_h"]
    P["chamber_R"] = P["tag_d"] / 2.0 + P["xy_clear"]
    n = math.ceil((P["tag_t"] + P["z_clear_min"]) / lh - 1e-9)
    if P.get("lid_layers"):
        # thin sticker: sit it high, right under a fixed lid -> short, reliable read distance
        P["floor_layers"] = int(round(P["belly_T"] / lh)) - P["lid_layers"] - n
    P["chamber_floor"] = round(P["floor_layers"] * lh, 4)
    P["chamber_layers"] = n
    P["chamber_ceiling"] = round(P["chamber_floor"] + n * lh, 4)
    P["z_gap_above_tag"] = round(P["chamber_ceiling"] - P["chamber_floor"] - P["tag_t"], 4)
    P["pause_layer"] = P["floor_layers"] + n + 1          # 1-based layer printed right after the pause
    P["pause_z_top"] = round(P["chamber_ceiling"] + lh, 4)  # Bambu Studio shows this Z on the slider


derive_chamber()


def smootherstep(u):
    u = min(1.0, max(0.0, u))
    return u * u * u * (u * (6.0 * u - 15.0) + 10.0)


def bump(dx, plateau, fall):
    """1 on |dx|<=plateau, C2 falloff to 0 at |dx|=plateau+fall."""
    a = abs(dx)
    if a <= plateau:
        return 1.0
    return 1.0 - smootherstep((a - plateau) / fall)


def hw(x):
    b = bump(x - P["belly_x"], P["belly_w_plateau"], P["belly_w_fall"])
    base = P["strap_hw"] + (P["head_hw"] - P["strap_hw"]) * smootherstep(
        (x - P["shoulder_x0"]) / (P["shoulder_x1"] - P["shoulder_x0"]))
    return base + (P["belly_hw"] - P["strap_hw"]) * b


def T(x):
    b = bump(x - P["belly_x"], P["belly_t_plateau"], P["belly_t_fall"])
    return P["strap_T"] + (P["belly_T"] - P["strap_T"]) * b


def pexp(x):
    b = bump(x - P["belly_x"], P["belly_t_plateau"], P["belly_t_fall"])
    return P["p_strap"] + (P["p_belly"] - P["p_strap"]) * b


def section_pts(x, n=33):
    """(y,z) points of the crowned part of the section, from (+hw,0) over the top to (-hw,0)."""
    w, t, p = hw(x), T(x), pexp(x)
    pts = []
    for i in range(n):
        phi = math.pi * i / (n - 1)
        c = math.cos(phi)
        y = math.copysign(abs(c) ** (2.0 / p), c) * w
        z = t * math.sin(phi)
        if i == 0:
            y, z = w, 0.0
        if i == n - 1:
            y, z = -w, 0.0
        pts.append((y, z))
    return pts


def ztop_sec(y, w, t, p):
    u = abs(y) / w
    if u >= 1.0:
        return -1.0
    return t * math.sqrt(1.0 - u ** p)


def ztop(x, y):
    """Top surface height at plan point (x,y); -1 outside the body. Includes the end caps."""
    tx, hx = P["tail_cx"], P["head_cx"]
    if x < tx:  # tail cap = section at tx revolved about vertical axis
        r = math.hypot(x - tx, y)
        return ztop_sec(r, hw(tx), T(tx), pexp(tx))
    if x > hx:
        r = math.hypot(x - hx, y)
        return ztop_sec(r, hw(hx), T(hx), pexp(hx))
    return ztop_sec(y, hw(x), T(x), pexp(x))


def section_area(x):
    w, t, p = hw(x), T(x), pexp(x)
    n = 400
    s = 0.0
    for i in range(n):
        y = -w + 2 * w * (i + 0.5) / n
        s += ztop_sec(y, w, t, p) * 2 * w / n
    return s


def body_volume(dx=0.25):
    """Volume of the bare pebble body (before cuts / stud)."""
    v = 0.0
    x = P["tail_cx"]
    while x < P["head_cx"] - 1e-9:
        v += section_area(x + dx / 2) * dx
        x += dx
    # caps: revolve half-section by 180 deg -> Pappus on half area
    for cx in (P["tail_cx"], P["head_cx"]):
        w, t, p = hw(cx), T(cx), pexp(cx)
        n = 2000
        vv = 0.0
        for i in range(n):
            r = w * (i + 0.5) / n
            vv += ztop_sec(r, w, t, p) * math.pi * r * (w / n)
        v += vv
    return v


def checks(verbose=True):
    """Clearance checks for the sealed NFC chamber, logo deboss and the strap."""
    bx, R = P["belly_x"], P["chamber_R"]
    ceil, floor = P["chamber_ceiling"], P["chamber_floor"]
    min_cover, min_cover_at = 1e9, None
    for i in range(0, 61):
        r = R * i / 60
        for k in range(72):
            a = 2 * math.pi * k / 72
            x, y = bx + r * math.cos(a), r * math.sin(a)
            c = ztop(x, y) - ceil
            if c < min_cover:
                min_cover, min_cover_at = c, (round(x, 1), round(y, 1))
    # side wall: horizontal distance from chamber wall to outer surface at z = ceiling
    min_wall, min_wall_dir = 1e9, None
    for k in range(180):
        a = 2 * math.pi * k / 180
        r = R
        while ztop(bx + r * math.cos(a), r * math.sin(a)) >= ceil:
            r += 0.02
        if r - R < min_wall:
            min_wall, min_wall_dir = r - R, round(math.degrees(a))
    logo_drop = 0.0
    h = P["logo_size"] / 2
    for i in range(-10, 11):
        for j in range(-10, 11):
            z = ztop(bx + h * i / 10, h * j / 10)
            logo_drop = max(logo_drop, P["belly_T"] - z)
    res = dict(
        cover_centre=P["belly_T"] - ceil,
        cover_min=min_cover, cover_min_at=min_cover_at,
        cover_under_logo_min=P["belly_T"] - P["logo_depth"] - ceil,
        side_wall_min_at_ceiling=min_wall, side_wall_dir_deg=min_wall_dir,
        logo_crown_drop_max=logo_drop,
        floor=floor, max_width=2 * hw(bx), max_height=P["belly_T"],
        body_volume=body_volume(),
    )
    res.update(tuck_checks())
    if verbose:
        for k, v in res.items():
            print("%-28s %s" % (k, v if not isinstance(v, float) else round(v, 3)))
    return res


def tuck_checks():
    """Rail width beside the tuck slot and how much tail is left to tuck on each hole."""
    sx, sl, sw = P["slot_x"], P["slot_len"], P["slot_w"]
    rail = min(hw(sx + sl / 2 * k / 10) for k in range(-10, 11)) - sw / 2
    # a rigid strap of thickness t passes a slot of length s in a strap of thickness t at angle a when
    # s >= t*cot(a/2); the full slot_w is available over all but the slot_r corners
    ang = 2 * math.atan(P["strap_T"] / sl)
    # worn on hole h: the tail tip lies at head coordinate (stud_x - h); it must pass the slot's near edge
    tuck = {h: round((sx - sl / 2) - (P["stud_x"] - h), 1) for h in P["holes"]}
    return dict(slot_rail_min=rail, slot_min_dive_deg=math.degrees(ang), tuck_len_by_hole=tuck,
                tuck_len_min=min(tuck.values()), stud_to_slot=P["stud_x"] - sx)


if __name__ == "__main__":
    checks()
