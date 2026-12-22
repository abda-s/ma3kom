# Ma3kom TapBand — Organic TPU NFC Bracelet
## Research, design specification and V3 "pebble" CAD release

**Project:** Ma3kom (معكم) — elder-care coordination prototype, HTU Bootcamp Fall 2026
**Deliverable:** one-piece 3D-printable TPU 95A wristband sculpted as a single continuous "pebble" body,
the Ma3kom mark debossed in the middle, and a 30 mm NFC sticker sealed inside directly under the mark
**CAD:** SolidWorks 2025 part `cad/Ma3kom_TapBand_V3.SLDPRT` (built programmatically via the SolidWorks MCP server)
**Date:** 22 Dec 2026 · **Revision:** V3 (pebble) — supersedes V2 (lofted dome, `archive/V2/`) and V1 (round pod, `archive/V1/`)

---

## 1. Executive summary

The TapBand is the physical companion to the Ma3kom app's *Emergency QR* page (`#/e/<id>`). An elderly
wearer keeps it on the wrist; a family member, helper, neighbour or paramedic taps any NFC phone on the
**Ma3kom mark at the centre of the bracelet** and the emergency page opens — no app, no unlocking the
elder's phone, no searching for a card.

**What changed in V3 (review: "make it more organic, it looks bad"):** V2 was a flat plate with an
elliptical dome stacked on it and a square badge stuck on the dome — three shapes meeting at visible
steps. V3 is **one sculpted body**: every cross-section is the same superellipse family (flat bed face,
bullnose edge, soft crown) whose width *and* height swell together with C2-continuous blends into a 42 ×
4.8 mm pebble. The mark is **debossed flush** into the pebble's flat crown. The NFC chamber is now
**derived from the tag and the Bambu Lab X1C layer grid** so the pause lands exactly on a layer boundary.

| Function | Implementation (V3) |
|---|---|
| **Organic form** | analytic body (`scripts/organic_geom.py`): plan half-width `hw(x)` 10 → 21 mm and crown `T(x)` 2.4 → 4.8 mm, both C2 smootherstep bumps centred at x = 148; section `(|y|/hw)^p + (z/T)^2 = 1`, p 4 → 5; built as strap extrude + **43-section smooth loft** + head extrude + two **revolved end caps** |
| **NFC housing** | NTAG215 **sticker** (Ø30 × ~0.15) pressed into a one-layer recess Ø30.8 × 0.2 (z 3.4 → 3.6) at a pause after layer 18 (0.20 mm layers); 1.2 mm lid under the mark |
| **Branding** | Ma3kom cradle + heart, 20 mm, **debossed 0.45 mm** into the flat crown (no raised tile) |
| **Sizing / closure** | nine Ø5.0 holes at 7 mm pitch, Ø5.4 mushroom stud, wrists ≈ 150–205 mm; **pin-and-tuck**: a 6 × 21 mm slot before the stud takes the tail under the band (≥ 13.5 mm tucked on every hole), so the printed-flat TPU tail can't spring away from the wrist |
| **Comfort** | flat skin face, bullnose edges everywhere, 2 mm lower than V2, 2.8 g lighter |

**Key numbers (SolidWorks mass properties):** volume 15 677.9 mm³ · mass **18.81 g** at 1.20 g/cm³ ·
true extents 251.5 × 42.0 × 4.8 mm (6.8 at the stud) · bare body volume 16 504.8 mm³ vs analytic
16 502.4 (0.01 %). **STL verified:** 18 770 facets, every one of 28 155 edges shared by exactly two
triangles (watertight, incl. the internal recess), mesh volume 15 644.7 mm³ (−0.2 % tessellation).

Files: see `README.md` for the folder map and the X1C print-pause / fit / program quick start.

---

## 2. Why this bracelet for Ma3kom

The Ma3kom prototype defines an **Emergency QR public page** (`#/e/<id>`) that opens in Arabic by
default with an **allergy banner first**, plus an **Elderly mode** with four big buttons. The bracelet
turns that page into a physical, wearable object for the persona who will never open an app herself:

* **For the elder:** nothing to charge, nothing to unlock, nothing to operate — worn like a watch, and
  the logo itself is the tap target ("tap the logo on your wrist").
* **For helpers and bystanders:** any NFC phone works, with no Ma3kom app installed.
* **For the family:** the printed tag is simply `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>`; the
  page content stays editable in the app.
* **For the bootcamp pitch:** a real, photographable, wearable prototype in the app's identity (teal
  `#1D5C5A`, peach `#E8A07A`, the cradle-and-heart mark) at the cost of a few grams of filament and a
  ~0.3–1 USD tag.

**Brand mark.** `assets/logo-mark.svg` is a 64 × 64 mark: rounded-square tile (`rx=16`, `#1D5C5A`), a white
5.5-unit round-capped "cradle" stroke (`M13 44 C10 27 21 15 32 26 C43 15 54 27 51 44`) and a peach
heart (`#E8A07A`). The badge geometry is flattened verbatim from those Béziers, buffered to the 5.5-unit
stroke with round caps/joins (shapely), scaled to 20 mm and centred on the pebble crown (V3: debossed, no tile).

---

## 3. Research findings → design decisions

> Full annotated source list: `research/sources.md` (cited as [S#] below). The material, NFC and sizing
> research was done for V1 and still governs V3; the table records where each finding shows up in V3.

### 3.1 NFC physics and what matters for a printed holder

| Finding | Source | What we did with it (V3) |
|---|---|---|
| Phone NFC is **13.56 MHz** inductive coupling; the passive tag is powered by the phone field and the coils must be roughly **parallel and close** (a few cm at best). | [S3] | Tag sits flat under the debossed mark, facing straight out of the wrist — the natural face to tap. |
| **Ordinary plastic is transparent to the field**; range loss comes from *distance*, *metal near the coil* and *small antennas*. | [S3] | All-TPU body, no metal parts anywhere (also no nickel against skin). |
| Cover guidance for a 25 mm tag: **0.6–1.2 mm reads easily**, ~2 mm still reads with care, several mm only for large tags/strong phones. Range scales with tag diameter. | [S3][S4] | **Ø30 mm sticker** (Ø25 fits too) under a **1.20 mm** lid at the centre, 0.75 mm under the deboss, ≥ 0.66 mm at the rim — placed high because sticker antennas are small. |
| Keep **one tag per tap area**. | [S3] | One chamber, one tag. |
| Printed pocket sizing: Ø = tag Ø + ~1 mm; depth = tag thickness + 0.1–0.2 mm. | [S3] | Recess **Ø30.8** (0.4 mm/side, tuned for TPU on the X1C) × **0.2** deep = sticker 0.15 + clearance rounded up to one 0.20 mm layer (0.05 mm gap). |
| Chips: **NTAG213 = 144 B, NTAG215 = 504 B, NTAG216 = 888 B** user memory; NFC Forum Type 2 / ISO 14443-A, read by every NFC phone; a URL record stores `https://` in one byte. | [S3][S4] | **NTAG215** recommended (504 B: URL now, room for a text record/vCard later). |
| **iPhone background tag reading** (no app) needs an NDEF **URL record**; iPhone XS/XR and later, screen on. Android: NFC on, screen unlocked. | [S5][S6][S3] | README instructions: URL record, screen on, top-of-phone tap, test on both families. |
| Tag formats: 30 mm **PVC coins ≈ 0.9 mm**; 30 mm **epoxy coins ≈ 2.0–2.9 mm**, waterproof/shockproof. | [S7][S8][S9][S10] | **User's tag is a sticker** (~0.15 mm): one-layer recess. The chamber is derived from `tag_t`, so coins are a parameter change (2.05 → 11 layers; 0.9 → 5 layers, or the 1.1 mm spacer). |
| Sealing a tag inside a print by **pausing and inserting it** is a standard technique; the layers printed after the pause cover the tag (the tag acts as the floor for the cap layers). | [S3][S27][S28] | Adopted since V2 so the mark can sit over the tag with no pocket seam (see §4.4 for the X1C pause map). |

### 3.2 TPU 95A as the material

| Property (TPU 95A filament) | Value | Source |
|---|---|---|
| Shore hardness | 95A (firm rubber; 85A is noticeably softer) | [S11][S12] |
| Tensile strength | 29.6 ± 0.6 MPa (XY), 23.2 ± 0.5 MPa (Z) — Bambu TPU 95A | [S11] |
| Elongation at break | > 700 % (XY), > 480 % (Z) | [S11] |
| Density | ≈ 1.20 g/cm³ | [S13] |
| Print temperature / bed | 220–235 °C / 40–65 °C; Prusament: 230 ± 10 °C, 65 ± 10 °C bed | [S12][S14] |
| Heat deflection | 78.6 °C at 1.80 MPa (Prusament) | [S12] |
| Moisture / hydrolysis | **Ether-based TPU** (Prusament) has very low moisture absorption, high hydrolysis and microbial resistance; most other TPU filaments are ester-based and less hydrolysis-resistant | [S12][S15] |
| Skin contact | TPU is the default skin-safe FDM family; some grades are certified to **ISO 10993-5 / -10** (e.g. Lubrizol ESTANE 3D TPU M95A passed cytotoxicity and skin-sensitisation tests) | [S16][S17] |

**Decisions:** Shore **95A** (the stud, holes and pebble need shape retention); **one material only** (single
spool, the whole bracelet flexes without a rigid insert cracking out); for production choose a
**polyether-based, skin-contact-certified TPU** and replace the band periodically [S12][S15][S17];
**no metal** anywhere (NFC field + skin) [S3].

### 3.3 FDM design rules applied

| Rule of thumb | Source | Where in the V3 TapBand |
|---|---|---|
| Min wall ≥ 1.2 mm for FDM TPU (≥ 0.9 mm = two 0.4 mm lines for flexible detail) | [S18][S19] | thinnest lid above the sticker 0.66 mm (rim, 3+ layers) — printed directly onto the sticker, no bridge; logo ridge 1.0 mm; strap 2.4 mm; side wall ≥ 2.88 mm |
| Sliding clearance 0.2–0.4 mm/side; TPU tolerance ±0.3–0.4 mm; flexible materials tolerate press-fit interference | [S20][S21][S22] | tag 0.4 mm/side clearance in the chamber; hole Ø5.0 vs stud cap Ø5.4 = 0.2 mm/side interference; stem Ø3.8 leaves 0.6 mm radial play once seated |
| Lead-ins and 45° snap ramps; keep overhangs ≤ 45° for support-free printing | [S23][S18] | stud cap 45° lead-in and 45° underside ramp; **superellipse sections narrow monotonically upward (no overhang at all)** |
| Print flex parts flat so bending happens in the layer plane | [S20][S18] | skin-side face on the bed; layer lines run around the loop; zero supports |
| Print slowly, dry the filament | [S12][S14] | print guide: 20–35 mm/s, dry 60 °C/4 h if humid |

### 3.4 Sizing and ergonomics

| Evidence | Source |
|---|---|
| ANSUR II (n = 6 068 US adults): wrist circumference **women 5th/50th/95th = 142/154/168 mm**, **men = 162/176/191 mm** | [S24][S25] |
| Typical bracelet size = wrist + ease; typical watch strap widths 18–22 mm | [S26] |
| Elderly hands: reduced pinch strength, tremor, swollen joints → large targets, few fine-motor steps | Ma3kom elderly-mode principles |

**Targets:** fit **150–205 mm** wrist; **20 mm strap**, 2.4 mm thick; closure on the **underside**, pebble
and mark on the **top (dorsal) side**; one-press stud closure; 7 mm hole pitch (±3.5 mm resolution plus
TPU stretch); **tucked tail** (no trimming, nothing sticking out).

**Fit arithmetic.** With the stud centre at x = 240 mm and a hole at *s*: `C_mid = 240 − s`; the
skin-side length is shorter by `π·t` (t = 2.4 → 7.54 mm):

```
wrist circumference  ≈  (240 − s) − 7.54   [mm]
```

| hole s (mm) | 27 | 34 | 41 | 48 | 55 | 62 | 69 | 76 | 83 |
|---|---|---|---|---|---|---|---|---|---|
| C_mid (mm) | 213 | 206 | 199 | 192 | 185 | 178 | 171 | 164 | 157 |
| wrist ≈ (mm) | **205.5** | 198.5 | 191.5 | 184.5 | 177.5 | 170.5 | 163.5 | 156.5 | **149.5** |

**Pebble stays on top.** The loop top sits at material x = 120 + s/2, i.e. 133.5–161.5 mm over the hole
range; the pebble centre is at x = 148 → within **±14.5 mm** of the wrist top for every hole (≈ 0.5 mm at
the mid hole s = 55). The pebble (x 109–187) always covers the top of the wrist.

![Worn fit](renders/fig_worn_fit.png)

### 3.5 Prior art and alternatives

| Existing design | How it works | Source | V3 TapBand difference |
|---|---|---|---|
| MakerWorld "NFC Flexible Bracelet" | TPU band, 25 mm adhesive sticker at pause, separate PLA locking pin | [S27] | single material, no second part; same sticker approach, but sealed under a branded pebble at a layer-aligned pause |
| MakerWorld "NFC bracelet — watch style" | TPU, 27 mm sticker inserted at print pause | [S28] | hidden chamber under a branded pebble; no visible pocket |
| MakerWorld "nfc band" | TPU, snap closure, no screws/glue | [S29] | sculpted one-piece pebble + debossed centred mark + elderly sizing |
| Pinshape "Flexible TPU Bracelet" | one-size TPU, button snaps through holes | [S30] | dedicated sealed tag recess + adjustable 150–205 mm fit |

| Option considered | Why not chosen |
|---|---|
| V1: circular Ø38 pod on a 20 mm strap with top-loaded pocket | rejected in review: reads as a circle stuck on the strap; logo could not be in the middle (pocket was there) |
| V2: lofted dome on a flat plate + raised square badge | rejected in review: "looks very bad" — visible steps between plate, dome and tile (§3.6) |
| Top-loaded pocket in the pebble centre | tag must be visible in the centre → no room for the centred badge |
| Bottom-loaded pocket (tag from the wrist side) | the chamber ceiling (Ø31 cover) would print over air — needs supports; not support-free |
| Separate snap-in logo cap over a top-loaded pocket | keeps a visible circular seam in the centre and adds a second part; violates "one piece" |
| Closed stretch band in TPU 95A | needs several hundred newtons to stretch over the hand; loose on the wrist |
| Separate printed buckle / tang pin | extra part, small features, not elderly-friendly |
| Metal stud / buckle | detunes or blocks the 13.56 MHz field, nickel skin contact [S3] |
| 25 mm or 20 mm tag | shorter read range; 30 mm still fits comfortably under the mark [S3][S4] |

### 3.6 Organic form language (V3 research)

* **Why V2 read as "bad":** the eye judges a soft product by its highlights. Where two surfaces meet with
  only position (G0) or tangent (G1) continuity, the highlight jumps or kinks, and the form reads as
  separate parts glued together. Industrial-design surfacing targets **curvature (G2) continuity** so
  the joins disappear [S31][S32]. V2 had a G0 step at the dome base and a G0 tile edge, so it read as a
  plate, a dome and a sticker.
* **Applied rule 1: one family of sections.** Instead of joining primitives, V3 defines the whole band
  as one swept superellipse cross-section with smoothly varying width, height and squareness. A
  multi-section smooth loft (not ruled) carries it in CAD [S33].
* **Applied rule 2: C2 blends.** Width and height use the quintic *smootherstep* `6u⁵ − 15u⁴ + 10u³`,
  whose first and second derivatives are zero at both ends. The swell therefore starts and ends with
  zero slope *and* zero curvature change: no visible "start line" on the strap.
* **Applied rule 3: swell together.** Plan width and crown height share the same centre and similar
  extents, so the pebble grows out of the strap rather than sitting on it.
* **Applied rule 4: the brand is carved, not added.** A flush deboss keeps the silhouette clean (as on
  moulded silicone wearables) and keeps the lid thickness under control.
* **FDM implications:** gentle near-horizontal slopes show stair-stepping, worst below about 20°
  [S34]. Adaptive layer height is the usual fix, but **here it would move the pause layer**, so V3 keeps
  uniform 0.20 mm layers and recommends Bambu Studio *Fuzzy skin → Contour* (holes excluded) for a matte
  finish that hides the flank contour lines. A finer uniform grid (`layer_h = 0.12` or `0.16`) can be
  set in `organic_geom.py`; the chamber and pause re-derive automatically.

---

## 4. How the V3 design works

### 4.1 Plan view (as printed)

![plan](renders/fig_plan_dimensions.png)

### 4.2 Printed model (SolidWorks renders)

| | |
|---|---|
| ![iso](renders/view_iso.png) | ![trimetric](renders/view_trimetric.png) |
| ![pebble](renders/detail_belly_iso.png) | ![logo](renders/detail_logo.png) |
| ![pebble plan](renders/detail_belly_plan.png) | ![head + stud](renders/detail_head_stud.png) |

### 4.3 The pebble geometry

![sections](renders/fig_sections.png)

* `hw(x) = base(x) + 11 · bump(x − 148; plateau 3, fall 36)`, where `base` is 10 mm, blending
  (smootherstep, x 188 → 222) to the 14.5 mm head tab that carries the tuck slot and the stud.
* `T(x) = 2.4 + 2.4 · bump(x − 148; plateau 5, fall 32)`: crown 2.4 → 4.8 mm.
* `p(x) = 4 + 1 · bump(…)`: rounder strap section, slightly squarer pebble, so the tag fits.
* Section: `z = T·sqrt(1 − (|y|/hw)^p)`. The edge meets the bed at 90° (bullnose), so the section
  narrows upward everywhere and has **no overhang**.
* CAD: Boss-Extrude (strap x 10–100) → Loft (43 sections every 3 mm, x 100–226, smooth fit) →
  Boss-Extrude (head x 226–237) → 2 × Revolve 180° of the half-section about the tip centres (x 10 and
  237) → Cut-Revolve (chamber) → Cut-Extrude (logo) → Revolve (stud) → Cut-Extrude (holes). The bare
  body volume matches the analytic integral to 0.01 %, and the true B-rep extents (not the loose
  `GetPartBox`) confirm a perfectly flat z = 0 bed face.

### 4.4 The hidden NFC chamber and the X1C tolerances

![chamber](renders/fig_chamber_x1c.png)

The chamber is **computed**, not drawn (`derive_chamber()` in `organic_geom.py`):

| Quantity | Rule | V3 value (sticker Ø30 × 0.15, X1C 0.20 mm) |
|---|---|---|
| radius | `tag_d/2 + xy_clear` | 15.4 (Ø30.8; 0.4 mm/side) |
| floor | sticker: `round(belly_T/layer_h) − lid_layers − n` layers (coin: `floor_layers`) | 24 − 6 − 1 = 17 layers = 3.4 mm |
| height | `ceil((tag_t + z_clear_min)/layer_h) · layer_h` | n = 1 layer = 0.2 mm → ceiling z = 3.60 |
| Z gap above tag | height − tag_t | 0.05 mm (z_clear_min 0.03) |
| pause | before layer `floor_layers + n + 1` | **layer 19** (top z 3.80), printer stops at z 3.60 |

Why these tolerances matter on an X1C with TPU:

* **XY 0.4 mm/side.** Flexible TPU is extruded slower and walls bulge slightly inward on small
  internal circles (about 0.1–0.15 mm on the X1C). 0.4 mm/side lets a Ø30 sticker lie flat without
  climbing the recess wall (a curled edge could be caught); a Ø25 sticker fits too.
* **Z gap must be > 0 and < 1 layer.** If the tag top were above the ceiling, the nozzle printing layer
  19 could catch it. If the gap were a full layer or more, the first lid layer would have to bridge 30 mm
  of open air. For the 0.15 mm sticker the gap is 0.05 mm, so layer 19 is printed directly onto the
  sticker. Rounding *up* to whole layers guarantees
  0.10 mm ≤ gap < 0.30 mm for any tag thickness.
* **Layer-aligned ceiling.** Bambu Studio pauses between layers. With the ceiling exactly on a layer
  boundary, the chamber is fully open at the pause and fully closed one layer later. (V2's ceiling at
  4.2 on top of a 2.0 floor also happened to be on the grid; V3 makes this a rule.)
* **Lid fixed at 6 layers (`lid_layers`).** For a thin sticker the recess is placed by the lid, not the
  floor: 1.20 mm at the centre, ≥ 0.66 mm at the rim, 0.75 mm under the deboss. That sits inside the
  0.6–1.2 mm "reads easily" band [S3], which matters because sticker antennas are small. The 3.4 mm
  below is solid TPU (+1.6 g vs the coin chamber).

### 4.5 The closure: pin-and-tuck

![closure](renders/fig_closure_section.png)

**Problem (found in the worn render).** The band prints flat, and TPU springs back toward the shape it
was printed in. On V1–V3a the free tail past the stud only lay on top of the head, so in real life it
would lift off the wrist tangentially: 25 mm on a large wrist, about 75 mm on a small one. A
render that bends it onto the wrist hides this.

**Fix: pin-and-tuck, the Apple Sport Band principle** [S35][S36]. After the stud, the tail dives through a
slot in the head and continues between the band and the skin, where wrist pressure holds it flat.
It needs no second part (a sliding keeper loop [S37] can get lost and fits poorly where the head narrows
from 29 to 20 mm) and no bridge (a fixed printed loop would need about 21 mm of TPU bridging).

| Slot parameter | Value | Why |
|---|---|---|
| position | centre x = 229.5, 10.5 mm before the stud | room for the tail's S-bend off the stud cap |
| length (along the band) | **6.0 mm** | a rigid strap t = 2.4 passes a slot of length s in a t = 2.4 strap only at a dive angle ≥ 2·atan(t/s): 56° at 4.5 mm (stiff tuck), **44° at 6 mm** |
| width (across) | **21.0 mm** | tail 20 + 0.5/side (walls print ~0.1–0.15 inward) |
| shape | rounded **rectangle**, r 1 mm | the angled strap occupies ~3.4 mm of slot length and needs the full width there; a stadium narrows to 19.9 mm at ±1.7 mm |
| rails | 4.0 mm each side | head widened 27 → 29 mm |
| tuck length | 13.5 mm (hole 27) … 69.5 mm (hole 83) | Apple-band users report ~12 mm is marginal [S36]; every hole beats it |

The slot is a vertical through-cut in a flat strap, so it prints with no support or bridge. On the
smallest wrists the tucked end slides under the pebble edge and lifts it by about 2.4 mm. The NFC read
distance doesn't change (the phone reads through the 1.2 mm lid). The stud root still starts at z = 1.0
inside the head so it always merges with the crowned top.

The Blender wrist render (`renders/blender/TapBand_on_wrist.blend`) wraps the real STL with a Curve
modifier on a path traced from the wrist section. It models the tuck as a hinge: the head tilts up
across the slot while the tail slopes under it, and the two layers pass each other only inside the
slot opening. The ray-cast check found no tail vertex inside the head and no contact with the skin.

### 4.6 Worn

![worn](renders/fig_worn_fit.png)

---

## 5. Specification

### 5.1 Parameters

All live in `P = dict(...)` in `scripts/organic_geom.py` and are written to `cad/model_metrics.json`.
Main values: L 251.5 · strap 20 × 2.4 · pebble 42 × 4.8 at x = 148 (width plateau 3 + fall 36; height
plateau 5 + fall 32) · p 4 → 5 · head tab 29 wide (shoulder x 188–222, tip centre 237) · tuck slot 6 × 21 r 1 at x 229.5 · tag Ø30.0 ×
0.15 (sticker) · layer 0.20 · xy_clear 0.40 · z_clear_min 0.03 · lid 6 layers · logo 20 mm, 0.45 deep · stud at
x 240 (cap Ø5.4, stem Ø3.8, top z 6.8) · holes Ø5.0 at x 27…83.

### 5.2 Exports and verification

| File | Check | Result |
|---|---|---|
| `cad/Ma3kom_TapBand_V3.SLDPRT` | 1 solid body; volume | 15 677.93 mm³ |
| `exports/Ma3kom_TapBand_V3.STL` | `check_stl.py` | 18 770 facets, 28 155 edges all used twice (watertight); 15 644.7 mm³ |
| `exports/Ma3kom_TapBand_V3.step` | SolidWorks AP214 export | 1.0 MB |
| `organic_geom.checks()` | lid / wall / logo flatness | lid ≥ 0.66 mm, side wall ≥ 2.4 mm at the ceiling, crown drop under the 20 mm mark ≤ 0.14 mm; slot rails 4.0 mm, tuck ≥ 13.5 mm |

---

## 6. Engineering checks

| Check | Calculation | Result |
|---|---|---|
| Mass | 15 678 mm³ × 1.20 g/cm³ | **18.81 g** (V2: 19.92 g) |
| Bending strain round wrist | t/(2R) = 2.4/(2 × 28) | 4.3 % — elastic for TPU 95A |
| Side wall around recess | min over 180 directions at z = 3.6 | 2.4 mm |
| Lid over sticker | 4.8 − 3.6 (centre) … rim (superellipse) | 1.20 / ≥ 0.66 mm; 0.75 under the deboss |
| Recess fit | Ø30.8 vs Ø30, 0.2 vs 0.15 | 0.4 mm/side, 0.05 mm Z gap |
| Hole snap strain | (5.4 − 5.0)/5.0 | 8 % local hoop strain — elastic |
| Overhangs | sections narrow monotonically upward; stud 45° | **zero supports, zero bridges** (lid printed onto the sticker) |
| Min feature | logo ridge 0.8 × 20/16 = 1.0 mm | ≥ 2 lines with a 0.4 mm nozzle |
| Tuck slot | rail 4.0 mm × ≤ 2.4 mm; dive ≥ 44° through a 6 mm slot | prints as a plain through-cut; ≥ 13.5 mm tucked on every hole |

---

## 7. Manufacturing & assembly guide

### 7.1 Printing on a Bambu Lab X1C (short version in README)

* **Orientation:** as exported, skin side on the textured/smooth PEI plate.
* **Profile (recommended, "smooth"):** *0.20mm Standard @BBL X1C* with layer height **0.10** (first
  layer 0.20), **ironing = top surfaces** (20 mm/s), **Arachne** walls; TPU on the **external spool**
  (not AMS), "Bambu TPU 95A" filament profile, supports off. **No variable layer height** (it would move
  the recess off the layer grid). Optional: Fuzzy skin = Contour, 0.2 mm.
* **Pause:** before layer **36** at 0.10 (before layer 19 at 0.20). In both cases the printer stops at
  z 3.60 with the Ø30.8 × 0.2 recess open in the pebble centre.
* **Layer lines, measured.** 68 % of the pebble top slopes < 10°, so a layer of height h shows as a
  tread of width h/tan θ. That is a median 1.47 mm (p90 3.5 mm) at 0.20 mm, about 12 contour rings,
  and 0.73 mm at 0.10 mm. Bambu Studio 2.09 slices (CLI, X1C + TPU 95A system profiles):

  | process | layers | time | TPU |
  |---|---|---|---|
  | 0.20 Standard | 34 | 1 h 06 | 15.2 g |
  | 0.10 + ironing + Arachne | 67 | 1 h 32 | 14.0 g |

  `scripts/slicer/gcode_to_mesh.py` sweeps a bead (width = `; LINE_WIDTH`, height = `; LAYER_HEIGHT`,
  arcs expanded) along every visible extrusion of the G-code, so the renders below show the slicer's
  real stair-steps, seams and top-surface lines on the wrist.

  ![0.20 vs 0.10 + ironing](renders/printed/compare_layers.png)
* **Insert:** peel the liner, press the programmed sticker flat into the recess (no lifted edge), resume.
* **Different tag or layer height:** change `tag_t`, `tag_d` or `layer_h` in `organic_geom.py` and
  rebuild. The pause layer is printed by `python scripts/organic_geom.py` and written to the metrics.

### 7.2 Fit & use

1. Pebble on top of the wrist, head tab underneath.
2. Press the nearest hole over the stud; move one hole (7 mm) if needed.
3. Tuck the rest of the tail down through the slot so it lies under the band. Don't trim it.
   Remove by pulling the tail back out of the slot and peeling it off the stud.

### 7.3 NFC content and protection

* NDEF URL `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>`; NTAG215 504 B [S3][S4].
* Write, verify and optionally lock **before** the pause; the tag can't be replaced afterwards.

---

## 8. Validation plan (bootcamp Task 4 testing stage)

| Test | Measure | Pass target |
|---|---|---|
| Looks (the V3 goal) | 5 people rate V2 render vs V3 print, 1–5 "looks like a finished product" | V3 ≥ 4 |
| Put on unaided | time, prompts | snap + tuck < 45 s |
| Tuck stays put | 8 h wear, arm swings | tail still tucked; no pressure mark from the tucked layer |
| Snap / release force | gauge or 1–5 | "easy but secure" |
| NFC read through the mark | 10 taps per phone (iPhone XS+, Android, with/without case) | ≥ 9/10 first tap |
| Pause / fit on the X1C | sticker lies flat in the recess at layer 18; lid smooth, no nozzle strike, sticker not dragged | pass on first print; else tune `xy_clear` / `z_clear_min` |
| Comfort | 8 h wear + 2 nights | ≥ 4/5, no marks |
| Durability / cleaning | 50 open/close, 50 N tug, soap wash | no tear, no ingress |

---

## 9. Limitations and next steps

* **Tag sealed, pause required:** same trade-off as V2. Production route: over-moulded tag.
* **Tolerances are first-print estimates:** `xy_clear = 0.40` and the TPU wall shrink figure come from
  typical X1C/TPU behaviour, not a measured test coupon. Print a 10-minute chamber coupon (the pebble
  sliced to 4 mm high) first if the tag supply is limited.
* **Flank layer lines:** at 0.10 mm the fine rings still show under raking light (see §7.1).
  Next options: Fuzzy skin on the contour, or a light bead-blast or a matte TPU-compatible topcoat.
  Truly smooth needs a moulded part (production route).
* **Two-colour mark:** the deboss can be paint-filled (cream cradle, peach heart), or use a filament
  swap at the top layers.
* SolidWorks quirks found in V3 (documented in the scripts): a spline with two nearly-coincident end
  points silently becomes a straight line (conical caps); a cut-extrude from a plane lying exactly on a
  curved crown fails (sketch 1 mm above instead); `GetPartBox` is a loose control-point box (use
  `Body.GetExtremePoint`).

---

## 10. Reproducibility — build pipeline (V3)

```
python scripts/organic_geom.py          → prints chamber derivation + clearance checks
scripts/build_tapband.py    (SolidWorks, execute_python) → V3 part, scripts/build_log.txt
scripts/finalize_tapband.py (SolidWorks)  → teal, SLDPRT, STEP, renders + close-ups, cad/model_metrics.json
scripts/export_stl.py       (SolidWorks, own call) → watertight STL
python scripts/check_stl.py                → facets / volume / watertightness
python scripts/make_figures.py             → plan, sections, X1C chamber, closure, worn-fit
scripts/blender/prep_band.py (Blender 5.2) → wraps renders/blender/TapBand_render_hires.stl onto the
                                            wrist in renders/blender/TapBand_on_wrist.blend (Curve
                                            modifier on the arc-length-exact tuck path, wrap_path.py)
```

---

## 11. References

Full annotated list in `research/sources.md`. Key sources:

* [S3] LyraMaker — *NFC tags inside 3D prints* — https://lyramaker.com/guides/nfc-tags-in-prints
* [S4] NXP — *NTAG 213/215/216* — https://www.nxp.com/products/NTAG213_215_216
* [S5] Apple Developer — *Adding Support for Background Tag Reading* — https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading
* [S6] wakdev — *NXP NTAG215* knowledge base — https://wakdev.com/en/knowledge-base/nfc-chips/nxp-ntag215.html
* [S11] Bambu Lab — *TPU 95A* — https://store.bambulab.com/products/tpu-filament
* [S12] Prusament — *TPU 95A* — https://prusament.com/materials/prusament-tpu-95a/
* [S13] Open Filament Database — Bambu TPU 95A density 1.2 g/cm³ — https://openfilamentdatabase.org/brands/bambu_lab/tpu/tpu
* [S16] Lubrizol — *ESTANE 3D TPU M95A ISO 10993-5 / -10* — https://newscenter.lubrizol.com/news-releases/news-release-details/lubrizols-powder-tpu-for-3d-printing-passes-skin-sensitization-tests
* [S24] ANSUR II percentiles — https://getchargerless.com/whoop-5-0-on-wrist ; report https://apps.dtic.mil/sti/tr/pdf/ADA611869.pdf
* [S27][S28] MakerWorld pause-insert NFC bracelets — https://makerworld.com/en/models/2705391-nfc-flexible-bracelet · https://makerworld.com/en/models/677624-nfc-bracelet
* Ma3kom prototype: `README.md`, `assets/logo-mark.svg` (this repository)
* [S31] Autodesk Alias — *Curvature continuity in surface modeling* — https://help.autodesk.com/cloudhelp/2014/ENU/Alias/files/GUID-9DD73E22-A5EF-4952-BB84-2CEE2109993C.htm
* [S32] Wikipedia — *Class A surface* — https://en.wikipedia.org/wiki/Class_A_surface
* [S33] SolidWorks Help — *Loft features* — https://help.solidworks.com/2025/English/swconntutorial/c_tut_loft_start.htm
* [S34] Stair-stepping vs. surface angle and adaptive / non-planar slicing — https://arxiv.org/pdf/2411.07225
* [S35] Apple, "Fasten your Apple Watch band" (Sport Band: snap the pin into a hole, then tuck the end), archived — https://nrs.preservation.mirrorweb.com/public/20170609161940mp_/https://support.apple.com/en-af/HT204512
* [S36] Macworld, "The case of the missing Apple Watch Sport" (about half an inch left to tuck on the last hole felt insecure) — https://www.macworld.com/article/226369/the-case-of-the-missing-apple-watch-sport.html ; Nomad Sport Band (pin through the band, tail tucks against the wrist) — https://nomadgoods.com/products/sport-band-dune
* [S37] Printed TPU strap keeper loops, e.g. Printables 966458 / 142539 — https://printables.com/model/966458-suunto-race-strap-loop
