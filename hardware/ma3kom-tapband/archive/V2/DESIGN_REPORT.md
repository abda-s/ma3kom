# Ma3kom TapBand — Organic TPU NFC Bracelet
## Research, design specification and V2 CAD release

**Project:** Ma3kom (معكم) — elder-care coordination prototype, HTU Bootcamp Fall 2026
**Deliverable:** one-piece 3D-printable TPU 95A wristband with an organic leaf-shaped swell, the Ma3kom
badge in the middle, and a 30 mm NFC coin tag sealed inside the dome directly under the badge
**CAD:** SolidWorks 2025 part `cad/Ma3kom_TapBand_V2.SLDPRT` (built programmatically via the SolidWorks MCP server)
**Date:** 22 Dec 2026 · **Revision:** V2 (organic) — supersedes V1 (round pod, kept in `archive/V1/`)

---

## 1. Executive summary

The TapBand is the physical companion to the Ma3kom app's *Emergency QR* page (`#/e/<id>`). An elderly
wearer keeps it on the wrist; a family member, helper, neighbour or paramedic taps any NFC phone on the
**Ma3kom badge at the centre of the bracelet** and the emergency page opens — no app, no unlocking the
elder's phone, no searching for a card.

**What changed in V2 (from the review sketch):** the round Ø38 pod glued onto the strap is gone. The
strap now **swells smoothly into a leaf/lens-shaped belly** (20 → 46 → 20 mm over 74 mm), and an
**organic elliptical dome** rises out of that belly with the **Ma3kom badge at its centre**. Because the
badge now occupies the centre where the tag pocket used to be, the **NFC tag moved inside**: it sits in
a sealed Ø30.4 × 2.2 mm chamber directly under the badge and is dropped in during a slicer pause.
Result: one continuous silhouette, one material, logo front and centre, tag invisible.

| Function | Implementation (V2) |
|---|---|
| **Organic form** | strap outline with a cos² belly swell (x 111–185, half-width 10 → 23 mm) + **lofted elliptical dome** through 7 sections (base 50.4 × 42.4 → plateau 41 × 35, top at z = 5.0 mm) |
| **NFC housing** | hidden chamber Ø30.4 × 2.2 mm (z 2.0 → 4.2) inside the dome; 30 mm coin tag rests on the floor, 0.2 mm/side clearance, 0.95 mm from the tag top to the outer face |
| **Branding** | 16 × 16 mm Ma3kom badge at the dome centre (x = 148, y = 0): rounded-square tile raised 0.5 mm, cradle + heart engraved 0.5 mm deep (groove floors at the dome top) |
| **Sizing / closure** | 2.4 mm thick strap; nine Ø5.0 mm holes at 7 mm pitch snap onto a Ø5.4 mushroom stud on the outer face; fits wrists ≈ 150–205 mm; tail trimmed 5–8 mm past the engaged hole |
| **Comfort** | 0.6 mm fillets along both strap edges, underside completely smooth (no pocket, no lip, no metal), dome top only 2.6 mm proud of the strap |

**Key numbers (SolidWorks mass properties):** volume 16 602.9 mm³ · mass **19.92 g** at 1.20 g/cm³ ·
bounding box 250.5 × 46.0 × 6.8 mm · cover above tag 0.80 mm TPU + 0.15 mm gap = 0.95 mm to tag top.
**STL verified:** 12 814 facets, every edge shared by exactly two triangles (watertight, including the
internal chamber), mesh volume 16 600.3 mm³ (0.02 % tessellation difference).

Files: see `README.md` for the folder map and the print-pause / fit / program quick start.

---

## 2. Why this bracelet for Ma3kom

The Ma3kom prototype defines an **Emergency QR public page** (`#/e/<id>`) that opens in Arabic by
default with an **allergy banner first**, plus an **Elderly mode** with four big buttons. The bracelet
turns that page into a physical, wearable object for the persona who will never open an app herself:

* **For the elder:** nothing to charge, nothing to unlock, nothing to operate — worn like a watch, and
  the badge itself is the tap target ("tap the logo on your wrist").
* **For helpers and bystanders:** any NFC phone works, with no Ma3kom app installed.
* **For the family:** the printed tag is simply `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>`; the
  page content stays editable in the app.
* **For the bootcamp pitch:** a real, photographable, wearable prototype in the app's identity (teal
  `#1D5C5A`, peach `#E8A07A`, the cradle-and-heart mark) at the cost of a few grams of filament and a
  ~0.3–1 USD tag.

**Brand mark.** `assets/logo-mark.svg` is a 64 × 64 mark: rounded-square tile (`rx=16`, `#1D5C5A`), a white
5.5-unit round-capped "cradle" stroke (`M13 44 C10 27 21 15 32 26 C43 15 54 27 51 44`) and a peach
heart (`#E8A07A`). The badge geometry is flattened verbatim from those Béziers, buffered to the 5.5-unit
stroke with round caps/joins (shapely), scaled 16/64 and centred on the dome.

---

## 3. Research findings → design decisions

> Full annotated source list: `research/sources.md` (cited as [S#] below). The material, NFC and sizing
> research was done for V1 and still governs V2; the table records where each finding shows up in V2.

### 3.1 NFC physics and what matters for a printed holder

| Finding | Source | What we did with it (V2) |
|---|---|---|
| Phone NFC is **13.56 MHz** inductive coupling; the passive tag is powered by the phone field and the coils must be roughly **parallel and close** (a few cm at best). | [S3] | Tag sits flat under the badge, facing straight out of the wrist — the natural face to tap. |
| **Ordinary plastic is transparent to the field**; range loss comes from *distance*, *metal near the coil* and *small antennas*. | [S3] | All-TPU body, no metal parts anywhere (also no nickel against skin). |
| Cover guidance for a 25 mm tag: **0.6–1.2 mm reads easily**, ~2 mm still reads with care, several mm only for large tags/strong phones. Range scales with tag diameter. | [S3][S4] | **Ø30 mm coin** (largest practical) and only **0.95 mm** of TPU between the tag top and the outer face (0.80 mm cover at the badge plate, 1.45 mm at the raised tile top and 0.95 mm in the engraved grooves). |
| Keep **one tag per tap area**. | [S3] | One chamber, one tag. |
| Printed pocket sizing: Ø = tag Ø + ~1 mm; depth = tag thickness + 0.1–0.2 mm. | [S3] | Chamber **Ø30.4** for Ø30.0 tag (0.2 mm/side) × **2.2** high for a 2.05 mm tag (0.15 mm gap). |
| Chips: **NTAG213 = 144 B, NTAG215 = 504 B, NTAG216 = 888 B** user memory; NFC Forum Type 2 / ISO 14443-A, read by every NFC phone; a URL record stores `https://` in one byte. | [S3][S4] | **NTAG215** recommended (504 B: URL now, room for a text record/vCard later). |
| **iPhone background tag reading** (no app) needs an NDEF **URL record**; iPhone XS/XR and later, screen on. Android: NFC on, screen unlocked. | [S5][S6][S3] | README instructions: URL record, screen on, top-of-phone tap, test on both families. |
| Tag formats: 30 mm **PVC coins ≈ 0.9 mm**; 30 mm **epoxy coins ≈ 2.0–2.9 mm**, waterproof/shockproof. | [S7][S8][S9][S10] | Chamber tuned to the **2.0 mm epoxy coin**; the **1.1 mm spacer** STL stacks a 0.9 mm PVC coin up to the same 2.0 mm (drop spacer then tag at the pause). |
| Sealing a tag inside a print by **pausing and inserting it** is a standard technique; the layers printed after the pause cover the tag (the tag acts as the floor for the cap layers). | [S3][S27][S28] | Adopted for V2 so the badge can sit over the tag with no pocket seam (see §4.3 for the pause map). |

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

**Decisions:** Shore **95A** (the stud, holes and dome need shape retention); **one material only** (single
spool, the whole bracelet flexes without a rigid insert cracking out); for production choose a
**polyether-based, skin-contact-certified TPU** and replace the band periodically [S12][S15][S17];
**no metal** anywhere (NFC field + skin) [S3].

### 3.3 FDM design rules applied

| Rule of thumb | Source | Where in the V2 TapBand |
|---|---|---|
| Min wall ≥ 1.2 mm for FDM TPU (≥ 0.9 mm = two 0.4 mm lines for flexible detail) | [S18][S19] | thinnest cover above the tag 0.80 mm (4 layers) — supported by the tag underneath; logo ridge 0.80 mm; strap 2.4 mm; chamber wall to dome surface ≥ 2.3 mm at the top |
| Sliding clearance 0.2–0.4 mm/side; TPU tolerance ±0.3–0.4 mm; flexible materials tolerate press-fit interference | [S20][S21][S22] | tag 0.2 mm/side clearance in the chamber; hole Ø5.0 vs stud cap Ø5.4 = 0.2 mm/side interference; stem Ø3.8 leaves 0.6 mm radial play once seated |
| Lead-ins and 45° snap ramps; keep overhangs ≤ 45° for support-free printing | [S23][S18] | stud cap 45° lead-in and 45° underside ramp; **dome sides flare outward toward the base (no overhang at all)** |
| Print flex parts flat so bending happens in the layer plane | [S20][S18] | skin-side face on the bed; layer lines run around the loop; zero supports |
| Print slowly, dry the filament | [S12][S14] | print guide: 20–35 mm/s, dry 60 °C/4 h if humid |

### 3.4 Sizing and ergonomics

| Evidence | Source |
|---|---|
| ANSUR II (n = 6 068 US adults): wrist circumference **women 5th/50th/95th = 142/154/168 mm**, **men = 162/176/191 mm** | [S24][S25] |
| Typical bracelet size = wrist + ease; typical watch strap widths 18–22 mm | [S26] |
| Elderly hands: reduced pinch strength, tremor, swollen joints → large targets, few fine-motor steps | Ma3kom elderly-mode principles |

**Targets:** fit **150–205 mm** wrist; **20 mm strap**, 2.4 mm thick; closure on the **underside**, dome
and badge on the **top (dorsal) side**; one-press stud closure; 7 mm hole pitch (±3.5 mm resolution plus
TPU stretch); **trim-to-fit tail**.

**Fit arithmetic.** With the stud centre at x = 240 mm and a hole at *s*: `C_mid = 240 − s`; the
skin-side length is shorter by `π·t` (t = 2.4 → 7.54 mm):

```
wrist circumference  ≈  (240 − s) − 7.54   [mm]
```

| hole s (mm) | 27 | 34 | 41 | 48 | 55 | 62 | 69 | 76 | 83 |
|---|---|---|---|---|---|---|---|---|---|
| C_mid (mm) | 213 | 206 | 199 | 192 | 185 | 178 | 171 | 164 | 157 |
| wrist ≈ (mm) | **205.5** | 198.5 | 191.5 | 184.5 | 177.5 | 170.5 | 163.5 | 156.5 | **149.5** |

**Dome stays on top.** The loop top sits at material x = 120 + s/2, i.e. 133.5–161.5 mm over the hole
range; the dome centre is at x = 148 → within **±14.5 mm** of the wrist top for every hole (≈ 0.5 mm at
the mid hole s = 55). The belly (x 111–185) always covers the top of the wrist.

![Worn fit](renders/fig_worn_fit.png)

### 3.5 Prior art and alternatives

| Existing design | How it works | Source | V2 TapBand difference |
|---|---|---|---|
| MakerWorld "NFC Flexible Bracelet" | TPU band, 25 mm adhesive sticker at pause, separate PLA locking pin | [S27] | single material, no second part; 30 mm coin instead of a sticker |
| MakerWorld "NFC bracelet — watch style" | TPU, 27 mm sticker inserted at print pause | [S28] | hidden chamber under a branded dome; no visible pocket |
| MakerWorld "nfc band" | TPU, snap closure, no screws/glue | [S29] | organic one-piece silhouette + centred brand badge + elderly sizing |
| Pinshape "Flexible TPU Bracelet" | one-size TPU, button snaps through holes | [S30] | dedicated coin chamber + adjustable 150–205 mm fit |

| Option considered | Why not chosen |
|---|---|
| V1: circular Ø38 pod on a 20 mm strap with top-loaded pocket | rejected in review: reads as a circle stuck on the strap; logo could not be in the middle (pocket was there) |
| Top-loaded pocket in the dome centre | tag must be visible in the centre → no room for the centred badge |
| Bottom-loaded pocket (tag from the wrist side) | the chamber ceiling (Ø31 cover) would print over air — needs supports; not support-free |
| Separate snap-in logo cap over a top-loaded pocket | keeps a visible circular seam in the centre and adds a second part; violates "one piece" |
| Closed stretch band in TPU 95A | needs several hundred newtons to stretch over the hand; loose on the wrist |
| Separate printed buckle / tang pin | extra part, small features, not elderly-friendly |
| Metal stud / buckle | detunes or blocks the 13.56 MHz field, nickel skin contact [S3] |
| 25 mm or 20 mm tag | shorter read range; 30 mm still fits comfortably under the badge [S3][S4] |

---

## 4. How the V2 design works

### 4.1 Plan view (as printed)

![Plan view with dimensions](renders/fig_plan_dimensions.png)

### 4.2 Printed model (SolidWorks renders)

| Render | What it shows |
|---|---|
| ![Iso](renders/detail_iso.png) | Complete V2 bracelet: strap → leaf-shaped belly → lofted dome with the badge in the middle |
| ![Flat](renders/detail_front_flat.png) | Plan: 9 holes, belly swell, dome, badge, anchor head, stud |
| ![Dome](renders/detail_dome.png) | Dome + badge close-up (loft shoulder, raised tile, engraved mark) |
| ![Badge](renders/detail_badge.png) | Badge macro |
| ![Tail](renders/detail_tail_holes.png) · ![Stud](renders/detail_closure_stud.png) | Holes / tail and stud details |

Other SolidWorks views (`renders/view_*.png`): front, back, isometric, trimetric, left, right, bottom,
top-side. The back view shows the wrist side: one smooth leaf-shaped surface with no openings.

### 4.3 The organic form and the hidden NFC chamber

**Plan silhouette.** Strap half-width `w(x) = 10 + 13·cos²(π(x − 148)/74)` for |x − 148| ≤ 37 mm
(20 → **46** → 20 mm wide over x = 111…185), tangent to the 20 mm strap at both ends; the anchor-head
flare (20 → 27 mm, x = 196…206) repeats the same soft language at the other end.

**Dome.** A loft through **7 elliptical sections** from z = 2.3 mm (inside the band) to z = 5.0 mm,
interpolating with a smoothstep so the surface leaves the band perpendicularly (vertical tangent at the
base) and flattens into the top plateau:

| section f | z (mm) | semi-axis X a (mm) | semi-axis Y b (mm) |
|---|---|---|---|
| 0.00 | 2.30 | 25.20 | 21.20 |
| 0.17 | 2.75 | 24.85 | 20.93 |
| 0.33 | 3.20 | 23.98 | 20.24 |
| 0.50 | 3.65 | 22.85 | 19.35 |
| 0.67 | 4.10 | 21.72 | 18.46 |
| 0.83 | 4.55 | 20.85 | 17.77 |
| 1.00 | 5.00 | 20.50 | 17.50 |

Base ellipse ≈ **50.4 × 42.4 mm** at the strap surface → plateau ellipse **41 × 35 mm** at z = 5.0 mm
(2.6 mm proud of the 2.4 mm strap). The base sits inside the flat part of the belly with ≥ 0.7 mm to
spare all round (so the 0.6 mm band-edge fillet never touches it), and ≥ 2.3 mm of dome wall surrounds the
chamber even at the narrowest (±Y) side next to the plateau.

**Badge (centre of the dome).** 16 × 16 mm rounded square (corner R4) raised **0.5 mm** above the
plateau (z 5.0 → 5.5), with the cradle stroke and heart engraved **0.5 mm** deep back to the plateau
(z = 5.0). Cradle stroke 1.375 mm wide, heart ≈ 5.2 × 4.4 mm, minimum ridge between grooves **0.80 mm**
(two 0.4 mm lines), 140 + 56 polygon vertices. SolidWorks volume checks: tile +121.0 mm³, engraving
exactly **−19.93 mm³** (39.85 mm² glyph area × 0.5 mm).

**Hidden chamber.** Revolved internal void: **Ø30.4 mm** (r = 15.2) from **z = 2.0** (floor) to
**z = 4.2** (ceiling) = 2.2 mm tall, centred under the badge (x = 148, y = 0). It is completely enclosed
(SolidWorks reports −1596.8 mm³, exactly π·15.2²·2.2). The wrist-side face, the rim and the whole outer
dome are one continuous surface; the tag is never visible.

![Chamber section](renders/fig_chamber_section.png)

**The tag and the paste-in "pause" step.** A Ø30.0 × 2.05 mm coin rests on the chamber floor (z 2.0 →
4.05); 0.2 mm/side clearance self-centres it; the ceiling at z = 4.2 leaves a 0.15 mm gap. The slicer is
paused at **z = 2.0 mm** (after layer 10 at 0.2 mm layers; the circular Ø30.4 chamber is visible in the
preview), the programmed tag is dropped in flat, and the print resumes. The next layers (0.8 mm of TPU:
0.6–1.2 mm is the "reads easily" band [S3]) print across the chamber as a bridge that lands on the tag
and become the floor of the badge — the same pause-and-cover method used by printed NFC bracelets
[S27][S28]. The badge tile adds only 0.5 mm: from the tag top to the outer face is **0.95 mm** at the
plateau and in the engraved grooves, **1.45 mm** on the raised tile top. A **0.9 mm PVC coin** works too:
drop the 1.1 mm spacer disc (bonus part) into the chamber first, then the tag → 2.0 mm stack.

**Why not keep the tag replaceable?** A top-loaded pocket needs the centre of the dome, which is where
the badge must be; a bottom-loaded pocket cannot print without supports (the cover would bridge over
air); a separate screw-in or snap-in lid adds a part and a seam in the middle of the design. Sealing at
the pause is the only way to get an uninterrupted organic surface with the logo centred over the tag.
Trade-off documented in §9: not replaceable; write/lock the tag before printing.

### 4.4 The closure (unchanged from V1 — it worked)

![Closure section](renders/fig_closure_section.png)

* **Stud** (revolved, on the widened anchor head at x = 240): stem **Ø3.8** z 2.4 → 4.7 (2.3 mm tall),
  **45° underside ramp** to the **Ø5.4 cap** at z = 5.5, cap to z = 6.1, **45° lead-in chamfer** to a flat
  Ø4.0 top at z = 6.8. Height above the strap 4.4 mm.
* **Holes:** nine **Ø5.0** through-holes at x = 27, 34, …, 83 mm (7 mm pitch).
* **Snap:** Ø5.4 cap through Ø5.0 hole = **0.2 mm/side elastic interference** (≈ 8 % local hoop strain —
  TPU 95A elongates > 650 % [S11]); once seated the cap underside stands at z = 5.3 over the hole edge
  while the tail's outer face is at z = 4.8 → **0.5 mm clearance**, no squeeze, no rattle.
* **Trim-to-fit:** cut the tongue 5–8 mm past the engaged hole (scissors); try the fit on an untrimmed
  tail first. Remove by peeling the tail off the stud.

---

## 5. Specification

### 5.1 Parameters (mm; CAD frame: X along strap from tail tip, Y across strap, Z out of the skin)

| Group | Parameter | Value |
|---|---|---|
| Strap | overall length / width / thickness | 250.5 / 20.0 / 2.4 |
| | tail end radius | 10.0 (full round) |
| | shoulder (flare to anchor head) | x = 196 → 206 |
| | anchor head width, end radius | 27.0, R13.5 semicircular end (ends at x = 250.5) |
| | edge fillets | R0.6 on the top and bottom outline loops |
| Organic belly | centre x / half-width gain B / half-length L | 148.0 / 13.0 / 37.0 → width 20 → 46 → 20 mm, x 111…185 |
| Dome | loft sections / z range | 7 ellipses, z 2.3 → 5.0 |
| | base ellipse (z 2.3) / plateau ellipse (z 5.0) | 50.4 × 42.4 / 41.0 × 35.0 |
| Badge | size / corner radius / centre | 16.0 / 4.0 / x = 148, y = 0 |
| | tile relief / engraving depth | 0.5 / 0.5 (groove floors at z = 5.0) |
| | cradle stroke width / min ridge to heart | 1.375 / 0.80 |
| NFC chamber | Ø / z floor → ceiling | 30.4 / 2.0 → 4.2 (2.2 tall) |
| | tag fit / clearance | Ø30.0 × 2.05 coin; 0.2 mm/side; 0.15 mm gap to ceiling |
| | cover over tag | 0.80 mm TPU + 0.15 gap = 0.95 mm (plateau & grooves); 1.45 mm on tile top |
| Holes | count / Ø / pitch / positions | 9 / Ø5.0 / 7.0 / x = 27, 34, 41, 48, 55, 62, 69, 76, 83 |
| Stud | centre | x = 240 |
| | stem Ø / stem top z | Ø3.8 / 4.7 |
| | cap Ø / ramp start–cap z / cap top z / top chamfer | Ø5.4 / 5.5–6.1 / 6.8 / 45° to Ø4.0 |
| Material | TPU 95A | density 1.20 g/cm³ |

### 5.2 SolidWorks feature tree (`Ma3kom_TapBand_V2.SLDPRT`)

| # | Feature | Type | Notes |
|---|---|---|---|
| 1 | `Boss-Extrude1` | band outline with belly | 68-segment belly polyline on each edge + line shoulders + end arcs |
| 2 | `Fillet1` | R0.6 | both outline edge loops (tangent propagation) |
| 3 | `Plane1…7` + `Sketch2…8` + `Loft1` | organic dome | 7 ellipses (2.30 … 5.00 mm), merged into the band |
| 4 | `Boss-Extrude2` | badge tile | rounded-square 16 × 16 R4, z 0 → 5.5 |
| 5 | `Plane8` + `Cut-Extrude1` | badge engraving | cradle + heart polygons, 0.5 mm deep |
| 6 | `Cut-Revolve1` | hidden NFC chamber | Ø30.4 × 2.2 internal void |
| 7 | `Revolve1` | stud | stem, 45° ramp, cap, 45° lead-in |
| 8 | `Cut-Extrude2` | 9 × Ø5.0 holes | through all |

Mass properties: **volume 16 602.92 mm³**, surface 15 523.7 mm², **mass 19.92 g** at 1.20 g/cm³, bbox
X[0, 250.5] Y[−23, 23] Z[0, 6.8]. Feature-by-feature volume checks in `scripts/build_log.txt`:
band 14 873.7 mm³ (analytic 14 873.7), fillet −17.4, dome +3 601.1 (analytic 3 600.5), tile +121.0,
engraving −19.93 (analytic 19.93), chamber −1 596.8 (analytic 1 596.8), stud +65.4, holes −424.1
(analytic 424.1).

### 5.3 Exports and verification

| File | Check |
|---|---|
| `cad/Ma3kom_TapBand_V2.SLDPRT` | ~604 kB SolidWorks 2025 part, feature tree above, teal display colour |
| `exports/Ma3kom_TapBand_V2.step` | STEP AP214, 1.12 MB |
| `exports/Ma3kom_TapBand_V2.stl` | 12 814 facets, binary, mm; **watertight including the internal chamber** (19 221 edges, each used exactly twice); mesh volume 16 600.3 mm³ vs CAD 16 602.9 mm³ (0.02 %) — `scripts/check_stl.py` |
| `cad/Ma3kom_TapBand_TagSpacer_0p9mm.SLDPRT` + STL/STEP | Ø29.8 × 1.1 mm disc with finger notch (761.8 mm³) for 0.9 mm PVC coins |
| `archive/V1/` | the superseded round-pod version: CAD, exports, renders, scripts, docs |

STL notes: custom tessellation (deviation 0.05 mm, angle 5°), not translated into the positive octant,
and exported as its own call on an idle document (SolidWorks' STL tessellator can drop triangles around
tangent faces if run in the same call as other work — `scripts/export_stl.py`).

---

## 6. Engineering checks

| Check | Calculation | Result |
|---|---|---|
| Mass | 16 602.9 mm³ × 1.20 g/cm³ | **19.92 g** |
| Bending strain round wrist | t/(2R) = 2.4/(2 × 28) | 4.3 % — elastic for TPU 95A |
| Dome wall around chamber at the top | plateau half-minor 17.5 − 15.2 | 2.3 mm (≥ 2.0 at every z: at z = 4.2 → 18.3 − 15.2 = 3.1 mm) |
| NFC cover thickness | 5.0 − 4.2 = 0.80 mm; + 0.15 gap; tag top at 4.05 → 0.95 mm | inside 0.6–1.2 mm "reads easily" band [S3]; tile top 1.45 mm, grooves 0.95 mm |
| Chamber fit | Ø30.4 vs Ø30.0 tag; 2.2 vs 2.05 tag | 0.2 mm/side radial clearance, 0.15 mm axial gap — drop-in, no rattle |
| Pause map | floor at z = 2.0 mm; at 0.2 mm layers = after layer 10; ceiling at layer 21 | pause at layer 10, insert, resume; 4 cover layers land on the tag |
| Hole snap strain | (5.4 − 5.0)/5.0 | 8 % local hoop strain — elastic, repeatable |
| Snap force (order of magnitude) | ~1–3 MPa at 8 % strain × ligament (20 − 5) × 2.4 = 36 mm² | ≈ 20–40 N — thumb-pressable; **verify on first print**; if too stiff reduce `hole_r`/`stud_cap_r` difference by 0.05 |
| Seated axial play under cap | ramp z at r = 2.5 is 5.3; tail top 4.8 | 0.5 mm clearance |
| Wrist fit | C_mid = 240 − s; wrist ≈ C_mid − π·2.4 | 149.5–205.5 mm over 9 holes |
| Dome position vs loop top | top = material x 120 + s/2 | 133.5–161.5 vs dome centre 148 → within ±14.5 mm |
| Overhangs | dome sides flare outward toward the base; stud ramps 45°; no pocket ceilings | **none over 45° → zero supports** (only the pause-bridge over the inserted tag) |
| Min printable feature | ridge 0.80 mm; stroke 1.375 mm; cover 0.80 mm; belly facet chord error < 0.01 mm | ≥ 2 lines with a 0.4 mm nozzle |

---

## 7. Manufacturing & assembly guide

### 7.1 Printing (short version in README)

* **Orientation:** exactly as exported — skin-side face on the bed, dome and badge up. All overhangs are
  absent or ≤ 45°; the domed loft grows outward as it rises, so every layer is supported by the one below.
* **Profile:** 0.4 mm nozzle · **0.2 mm layers** (0.16 mm possible for crisper grooves, then pause at
  z = 2.0 mm = layer 12–13) · 3 perimeters · 4–5 top/bottom layers · 15–20 % gyroid · **supports OFF** ·
  brim 4–6 mm · nozzle 220–235 °C, bed 50–65 °C · 20–35 mm/s · part cooling 30–50 %; dry filament
  60 °C/4 h if humid [S12][S14]. Do not iron.
* **Pause:** add "pause at height z = 2.0 mm" (PrusaSlicer/Orca: *Add pause at height*; Cura: *Post-processing → Pause at height*). Check in the preview that layer 10 finishes the floor of the round
  chamber in the dome centre; the circular recess is the landmark on the print bed.
* **Insert:** place the **programmed** Ø30 coin flat in the recess (spacer first if using a 0.9 mm PVC
  coin), then resume. Do not touch the tag face with greasy fingers; it is fine if it sits 0.05–0.15 mm
  below the chamber ceiling — the bridge lines land on it.
* **After printing:** remove the brim, check the badge reading with both phone families, snap-test a hole
  on the stud.

### 7.2 Fit & use

1. Wrap with the dome/badge on top of the wrist, anchor head under the wrist.
2. Stretch the tail over the head and press the nearest hole over the cap.
3. Loose/tight? move one hole (7 mm) — do not trim until satisfied.
4. Trim the tail 5–8 mm beyond the engaged hole.
5. Remove by peeling the tail hole off the stud.

### 7.3 NFC content and protection

* NDEF URL record: `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>` (the prototype serves `#/e/<id>`
  with the allergy banner first, Arabic default).
* NTAG215: 504 B user memory (URL ≈ 50 B; room for a text/vCard record later) [S3][S4].
* Write & verify **before** the pause; then lock the tag permanently or set the NTAG21x password/PACK.
  Once the dome is closed the tag cannot be replaced — reprint to change it.

---

## 8. Validation plan (bootcamp Task 4 testing stage)

| Test | Measure | Pass target |
|---|---|---|
| Put on unaided (after one demo) | time, prompts | close + trim < 45 s |
| Snap / release force | gauge or 1–5 | "easy but secure"; if ≥ 4 reprint with 0.05 mm less interference |
| **NFC read through the badge** | 10 taps per phone (iPhone XS+ and Android, with/without case), note where on the badge reads best | ≥ 9/10 first tap, banner < 1.5 s |
| Tag seating after print | tap test immediately after print; check no rattle; inspect cover over chamber | reads, smooth cover, no visible sag |
| Comfort | 8 h wear + 2 nights, 1–5, comments on the 2.6 mm dome | ≥ 4/5, no skin marks |
| Durability | 50 open/close cycles, 50 N tug on closed band, squeeze the dome | no tear, unchanged snap force |
| Cleaning | soap/water wash, wipe | no water ingress, no fading |
| Accessibility | caregiver with arthritic hands closes it | yes, thumb-press |

Record actual findings vs assumptions (snap force, read range over the 0.95–1.45 mm cover, comfort of
the dome, trim length, pause usability). These become V3 inputs.

---

## 9. Limitations and next steps

* **Tag is sealed (not replaceable)** — the price of a seamless centre badge; write/lock before printing.
  Production options: over-moulded tag in the same dome (injection TPU/liquid silicone, IP68, ISO
  10993), or a small screw-in/watch-case-back service lid for a later premium variant.
* **Pause print required** — one manual step at z = 2.0 mm; if skipped the cover prints over an empty
  chamber. Mitigation in production: pre-placed tag in over-moulding; or the archived V1 pocket variant.
* **Fit table is arithmetic + TPU stretch estimate**, not yet measured on a printed part; snap force ~20–40 N
  is an estimate. Confirm on the first print.
* **Two-color logo** not done: the badge is monochrome relief (engraved grooves can be paint-filled
  white / peach). A filament swap at z = 5.0 or a second spool would colour the tile.
* **V3 ideas:** 25 mm tag variant (smaller dome 44 × 36), QR fallback engraved on the wrist side, name/ID
  field on the anchor head, softer 85A strap with the 95A dome, printed sizing gauge, a slightly wider
  hole pitch option for very small wrists.
* SolidWorks files are native 2025; STEP/STL for other CAD systems.
* The SolidWorks MCP server's `list_open_documents` tool still fails on this machine (small bug in
  `documents.py`); the other tools worked.

---

## 10. Reproducibility — build pipeline (V2)

```
scripts/gen_logo_polys.py   (system Python + shapely)  → scripts/logo_polys.json   (140 + 56 vertices)
scripts/build_tapband.py    (SolidWorks, execute_python) → features 1–8, volume log → scripts/build_log.txt
scripts/finalize_tapband.py (SolidWorks)  → teal faces, SLDPRT, STEP, 8 renders, cad/model_metrics.json
scripts/export_stl.py       (SolidWorks, own call) → watertight custom STL
scripts/check_stl.py        (system Python)  → facets / volume / watertightness
scripts/make_figures.py     (system Python)  → dimensioned plan, chamber & closure sections, worn-fit, crops
scripts/build_spacer.py     (SolidWorks)     → 0.9 mm PVC coin spacer part
```

Edit `P = dict(...)` at the top of `scripts/build_tapband.py` to change the design (belly `belly_B`,
`belly_L`; dome `dome_a0/b0`, `dome_a1/b1`, `dome_z1`; `chamber_R/floor/ceiling`; `holes`; `hole_r`;
`stud_cap_r`; `logo_x`, `logo_size`, `logo_h`). CAD conventions: SolidWorks API units are metres; the
Front Plane is z = 0 and extrudes +Z; the Top Plane sketch maps (u, v) → (x, −z) and is used for revolves.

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
