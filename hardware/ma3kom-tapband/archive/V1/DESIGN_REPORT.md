# Ma3kom TapBand — TPU NFC Bracelet
## Research, design specification and V1 CAD release

**Project:** Ma3kom (معكم) — elder-care coordination prototype, HTU Bootcamp Fall 2026
**Deliverable:** one-piece 3D-printable TPU 95A wristband carrying a 30 mm NFC coin tag and the Ma3kom mark
**CAD:** SolidWorks 2025 part `cad/Ma3kom_TapBand_V1.SLDPRT` (built programmatically via the SolidWorks MCP server)
**Date:** 22 Dec 2026 · **Revision:** V1

---

## 1. Executive summary

The TapBand is the physical companion to the Ma3kom app's *Emergency QR* page (`#/e/<id>`). An elderly
wearer keeps it on the wrist; a family member, helper, neighbour or paramedic taps any NFC phone on the
round pod at the top of the wrist and the emergency page opens — no app, no unlocking the elder's phone,
no searching for a card.

The whole bracelet is **one printed TPU 95A part**: no screws, no glue, no metal, no separate buckle, no
supports. It combines four functions in 20.4 g of material:

| Function | Implementation |
|---|---|
| **NFC housing** | Ø38 × 7.5 mm pod on top of the wrist; Ø31.0 × 2.7 mm pocket holds a 30 mm epoxy coin tag, retained by a 45° snap lip (Ø29.2 mouth, 0.4 mm radial overlap) + pry notch for service |
| **Branding** | Ma3kom mark re-drawn from `assets/logo-mark.svg` as a 16 × 16 mm raised badge (0.6 mm relief) with the cradle stroke and heart engraved 0.6 mm into it |
| **Sizing / closure** | 20 mm wide, 2.4 mm thick strap; nine Ø5.0 mm holes at 7 mm pitch snap onto a Ø5.4 mushroom stud on the outer face; fits wrists ≈ 150–205 mm; tail trimmed 5–8 mm past the engaged hole ("trim-to-fit") |
| **Comfort** | 0.6 mm fillets along both strap edges, flat pod back flush with the skin side, no metal against skin (also keeps the NFC field clean) |

**Key numbers (SolidWorks mass properties):** volume 17 020.7 mm³ · mass 20.42 g at 1.20 g/cm³ ·
bounding box 250.5 × 38.0 × 7.5 mm · tag face sits 0.65 mm below the outer surface.
**STL verified:** 8 798 facets, every edge shared by exactly two triangles (watertight), mesh volume
17 012.9 mm³ (0.05 % tessellation difference).

Files: see `README.md` for the folder map and the print / fit / program quick start.

---

## 2. Why this bracelet for Ma3kom

The Ma3kom prototype (README of this repository) already defines an **Emergency QR public page**
(`#/e/<id>`) that "opens in Arabic by default" and shows an **allergy banner first**, and an
**Elderly mode** with four big buttons for the older adult. The bracelet turns that page into a
physical, wearable object for the persona who will never open an app herself:

* **For the elder:** nothing to charge, nothing to unlock, nothing to operate — it is worn like a
  watch. The pod is a tactile target ("tap here") on top of the wrist.
* **For helpers and bystanders:** any phone with NFC works. A helper who does not have Ma3kom installed
  can still read the emergency page.
* **For the family:** the tag ID is fixed per elder, so the printed content is simply
  `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>`; the page content stays editable in the app.
* **For the bootcamp pitch:** a real, photographable, wearable hardware prototype that matches the app's
  visual identity (brand teal `#1D5C5A`, peach `#E8A07A`, the cradle-and-heart mark) at a unit cost of
  a few grams of filament plus a ~0.3–1 USD tag.

**Brand mark.** `assets/logo-mark.svg` is a 64 × 64 mark: rounded-square tile (`rx=16`, `#1D5C5A`), a white
5.5-unit round-capped "cradle" stroke (`M13 44 C10 27 21 15 32 26 C43 15 54 27 51 44`) and a peach
heart (`#E8A07A`). The same two paths are used verbatim for the engraved badge (§5.3) — the geometry
is flattened from the SVG Béziers, buffered to the 5.5-unit stroke with round caps/joins, scaled
16/64 and centred. A redraw of the vector is shown in `renders/fig_plan_dimensions.png`.

---

## 3. Research findings → design decisions

> Full source list with links and what each contributes: `research/sources.md` (cited as [S#] below).

### 3.1 NFC physics and what matters for a printed holder

| Finding | Source | What we did with it |
|---|---|---|
| Phone NFC is **13.56 MHz** inductive coupling; the passive tag is powered by the phone field and answers by load modulation. The phone coil and tag coil must be roughly **parallel and close** (a few cm at best). | [S3] | Tag sits flat under the pod's outer face, facing straight out of the wrist — the natural face to tap on top of the wrist. |
| **Ordinary plastic is transparent to the field**; range loss comes from *distance*, *metal near the coil* and *small antennas*. | [S3] | All-TPU body, no metal parts anywhere (also no nickel against skin). Tag is flush with the outer face, not buried. |
| Cover/thickness guidance for a 25 mm tag: **0.6–1.2 mm reads easily**, ~2 mm still reads with careful placement, several mm only for large tags/strong phones. Coil range scales with tag diameter. | [S3][S4] | Chose the **largest practical coin: Ø30 mm**. The tag's top face sits **0.65 mm** below the pod's outer face — inside the "reads easily" band — because the pocket opens to the outside rather than covering the tag with TPU. Only the 0.8 mm-wide lip rim overlaps the tag's outer 0.4 mm edge. |
| Keep **one tag per tap area**; two overlapping tags confuse the reader. | [S3] | One pocket, one tag. |
| Pocket sizing rule of thumb: pocket Ø = tag Ø + 0.6–1.0 mm (printed holes come out small); depth = tag thickness + 0.1–0.2 mm. | [S3] | Cavity **Ø31.0** for a Ø30.0 tag (+1.0 mm); floor at 2.7 mm depth with the 2.05 mm tag sitting recessed 0.65 mm. |
| Chips: **NTAG213 = 144 B, NTAG215 = 504 B, NTAG216 = 888 B** user memory; all are NFC Forum Type 2 / ISO 14443-A and read by every NFC phone. A URL record stores `https://` in one byte, so even NTAG213 holds >100 characters. | [S3][S4] | **NTAG215** recommended (504 B): URL now, room for a text/vCard record or a longer deep link later; NTAG216 acceptable (same antenna, same size). |
| **iPhone background tag reading** (no app) requires an NDEF **URL record**; supported from **iPhone XS / XR** onward with the screen on. Older iPhones need Control Centre/app. Android needs NFC enabled and screen unlocked. | [S5][S6][S3] | README instructions specify URL record, screen-on tap, top-of-phone coil, and a "test on both phone families" step. |
| Tag formats: **30 mm PVC coin cards ≈ 0.9 mm** thick; **30 mm epoxy-dome coin tags ≈ 2.0–2.9 mm**, waterproof/shockproof. Stickers are thin and flexible; hard coins survive handling. | [S7][S8][S9][S10] | Holder is designed around the **2.0 mm epoxy-sealed coin** (waterproof, sweat-proof, thick enough to sit in a pocket without a cover). A **1.1 mm spacer** (bonus STL) lets 0.9 mm PVC coin cards reach the same 2.0 mm stack. A sticker-type tag is not recommended for a wristband (needs sealing and is not replaceable). |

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
| Skin contact | TPU is the default skin-safe FDM family; some TPU grades are certified to **ISO 10993-5 / -10** (e.g. Lubrizol ESTANE 3D TPU M95A passed cytotoxicity and skin-sensitisation tests) | [S16][S17] |

**Decisions**
* **Shore 95A, not 85A:** the stud, hinge-free snap holes and pod lip need shape retention and a
  repeatable snap fit; 95A is still soft enough to bend round a wrist (bending strain ≈ 4 %) and to
  stretch locally at a hole.
* **One material only** keeps the print to a single spool and lets the whole bracelet flex without a
  rigid insert cracking out. The NFC pod is a thickened region of the same TPU.
* **For a production/pilot run** choose a *polyether-based, skin-contact-certified* TPU and replace the
  band every few months; FDM layer lines are cleanable but not sterile, and sweat/humidity is the long
  term enemy of ester TPUs [S12][S15][S17]. For the bootcamp prototype any reputable TPU 95A works.
* **No metal** anywhere: a metal stud or buckle would sit millimetres from the NFC coil (detuning or
  blocking it) and adds a nickel-skin concern [S3].

### 3.3 FDM design rules applied

| Rule of thumb | Source | Where in the TapBand |
|---|---|---|
| Min wall ≥ 1.2 mm for FDM TPU (≥ 0.9 mm = two 0.4 mm lines for flexible detail) | [S18][S19] | thinnest free wall: pocket lip ring wall ≈ 3.5 mm; strap 2.4 mm; side margin of holes 7.5 mm; logo grooves 1.375 mm wide with a 0.80 mm ridge between cradle and heart (2 extrusion lines) |
| Holes print small; sliding fits need 0.2–0.4 mm/side clearance; ±0.3–0.4 mm dimensional tolerance on TPU | [S20][S21][S22] | tag cavity +0.5 mm radial clearance to the tag; hole Ø5.0 vs stud cap Ø5.4 = **0.2 mm/side interference** (retention, not sliding); stud stem Ø3.8 gives 0.6 mm radial play once seated; Ø29.2 lip over a Ø30.0 tag = 0.4 mm/side interference (elastic) |
| Lead-in chamfers 25–35°+ and 45° snap ramps; flexible materials tolerate larger local strains | [S23][S3] | stud cap has 45° lead-in on top and 45° underside ramp; pocket lip underside is a 45° conical ramp and its top is a lead-in chamfer |
| Keep overhangs ≤ 45° for support-free printing; print flex parts flat so bending happens *in the layer plane* | [S18][S20] | print orientation = flat on the skin-side face (z = 0). Every overhang is 45°: lip underside, stud cap underside & top, pod roundover. Layer lines run round the loop (in-plane bending, no interlayer peel). Zero supports. |
| TPU bridges well and tolerates small overhangs | [S12][S14] | no bridges needed; the 45° ramps are 0.8–0.9 mm radial only |
| Print slowly, dry the filament | [S12][S14] | print guide in README: 20–35 mm/s, dry at 60 °C/4 h if humid |

### 3.4 Sizing and ergonomics

The band must fit the wrists of **elderly Jordanian men and women**, including mild oedema, without a
clasp the user has to operate with one hand.

| Evidence | Source |
|---|---|
| ANSUR II (n = 6 068 US adults): wrist circumference **women 5th / 50th / 95th = 142 / 154 / 168 mm**, **men = 162 / 176 / 191 mm** (NATICK/TR-15/007) | [S24][S25] |
| Typical bracelet size = wrist + 10–25 mm ease depending on fit preference; typical watch strap widths 18–22 mm | [S26] |
| Elderly hands: reduced pinch strength, tremor, swollen joints → prefer large targets, no tiny clasps, as few fine-motor steps as possible | Ma3kom design principles (elderly mode, big buttons) |

**Design targets derived from this**
* Fit range **150–205 mm** wrist circumference: covers the female 5th percentile (142 mm) with a
  slightly loose fit through the male 95th percentile (191 mm) + ≈ 14 mm ease / oedema.
* **20 mm strap width, 2.4 mm thick** (within the normal watch-strap range; thick enough to hold the
  stud and the 2.4 mm hole wall, thin enough to bend easily).
* Closure at the **underside of the wrist**, pod on the **top** (dorsal side) — the same place people
  already look for a watch and instinctively tap a phone.
* Closure = **mushroom stud + hole** (no separate buckle part, no threading): one press to close, peel
  to open; 7 mm hole pitch = ±3.5 mm resolution plus TPU stretch.
* **Trim-to-fit tail:** the free tongue is trimmed with scissors 5–8 mm past the engaged hole. This
  gives large, easy-to-grip material before trimming and a neat, snag-free end after.

**Fit arithmetic.** With the stud centre at strap coordinate *x* = 240 mm (measured from the tail tip)
and a hole at *s*, the closed loop's mid-surface length is `C_mid = 240 − s`. The skin-side length is
shorter by `π·t` (t = 2.4 mm → 7.54 mm), so

```
wrist circumference  ≈  (240 − s) − 7.54   [mm]
```

| hole s (mm) | 27 | 34 | 41 | 48 | 55 | 62 | 69 | 76 | 83 |
|---|---|---|---|---|---|---|---|---|---|
| C_mid (mm) | 213 | 206 | 199 | 192 | 185 | 178 | 171 | 164 | 157 |
| wrist ≈ (mm) | **205.5** | 198.5 | 191.5 | 184.5 | 177.5 | 170.5 | 163.5 | 156.5 | **149.5** |

A 7 mm step is coarser than a watch pin, so the TPU's own stretch/compression (±3–4 mm comfortable) is
part of the fit. The pod centre (x = 148) is within ~14 mm of the loop top for every hole
(loop top sits at x ≈ 135–162 over the range), so the NFC pod stays at the top of the wrist.

### 3.5 Prior art — what exists and how the TapBand differs

| Existing design | How it works | Source | What the TapBand does differently |
|---|---|---|---|
| MakerWorld "NFC Flexible Bracelet" | TPU band, 25 mm adhesive sticker sealed during print, separate **PLA locking pin** closes it | [S27] | single material, no second part; 30 mm replaceable coin instead of a sticker frozen in the print |
| MakerWorld "NFC bracelet — watch style" | TPU, 27 mm sticker inserted at a print pause | [S28] | no pause, no glue, tag can be replaced/pried out through the notch |
| MakerWorld "nfc band" | TPU, snap closure, "no screws, no glue" | [S29] | adds the branded badge and a serviceable pocket lip + spacer system |
| Pinshape "Flexible TPU Bracelet" | one-size TPU band with button snaps through holes | [S30] | dedicated Ø30 coin pod instead of a tag pocket in the strap thickness; wider sizing range (150–205 mm) |

No existing design found combines: single-material TPU + replaceable 30 mm coin with a printed snap
lip + brand mark in relief + an adjustable stud closure sized for elderly wrists.

### 3.6 Design alternatives considered (and why the chosen one won)

| Option | Why not chosen |
|---|---|
| Closed stretch band in TPU 95A | to slide over the hand a 3 mm × 20 mm TPU 95A loop must stretch ~15–20 %, which needs several hundred newtons; it would also be loose on the wrist |
| Separate printed buckle / tang pin | extra part, extra assembly, small geometry (not elderly-friendly) |
| Slot + ladder / belt-through closure | needs threading (fine-motor skill), leaves a long loose tongue; tested on the model and rejected because the tongue overhang grows to > 50 mm on small wrists without a keeper |
| Tag inserted at a print pause and sealed | not replaceable, requires babysitting the print for 10–20 min, nozzle-heat risk on the tag [S3] |
| Metal stud / buckle | detunes or blocks the 13.56 MHz field next to the coil, nickel skin contact [S3] |
| 25 mm or 20 mm tag | shorter read range; 30 mm still fits a 38 mm pod comfortably [S3][S4] |
| Square pod | round is a better tactile target, avoids corners against sleeves, and matches the round coin |

---

## 4. How the design works

### 4.1 Plan view (as printed)

![Plan view with dimensions](renders/fig_plan_dimensions.png)

### 4.2 Printed model (SolidWorks renders)

| Render | What it shows |
|---|---|
| ![Iso with tag](renders/detail_iso_with_tag.png) | **Complete bracelet**, 30 mm tag seated (orange = the coin, illustrative) |
| ![Iso](renders/detail_iso.png) | The printed part as it comes off the bed, pocket empty |
| ![Flat](renders/detail_front_flat.png) | Flat plan with the 9 holes, badge, pod, widened anchor head and stud |

Detail crops: `renders/detail_pod_with_tag.png` (pocket + lip + pry notch + tag),
`renders/detail_pod.png` (empty pocket), `renders/detail_logo.png` (badge),
`renders/detail_tail_holes.png` (holes & rounded tail), `renders/detail_closure_stud.png` (stud).
Other SolidWorks views (`view_*.png`): front, back, isometric, trimetric, left/right/bottom/top-side.

### 4.3 The NFC pod (radial cross-section)

![Pocket section](renders/fig_pocket_section.png)

* Pod **Ø38.0**, top at **z = 7.5 mm**, straight wall to z = 6.0 then a 1.5 mm roundover (no sharp
  edge against sleeves; the pod rises 5.1 mm above the strap's outer face and is flush with the
  skin-side face at z = 0).
* Pocket: floor **z = 4.8** (2.7 mm deep from the rim), cylindrical cavity **Ø31.0** up to z = 6.45,
  then a **45° lip ramp** from Ø31.0 at z = 6.45 to the **Ø29.2 lip ridge** at z = 7.35, then a lead-in
  chamfer to Ø30.2 at the rim. (All these are one revolved cut.)
* **Retention of the tag:** the tag (Ø30.0) rests on the floor and its top is at z = 6.85. At the
  tag's radius the lip ramp is at z = 6.95 → the tag has **0.10 mm vertical play** and is overlapped
  radially by **0.40 mm** (lip ridge Ø29.2 vs tag Ø30.0). The lip must stretch elastically and the tag
  lift ≥ 0.5 mm to escape: it snaps in, sits captive, and only comes out through the notch.
* **Service:** a 2.4 mm wide **pry notch** through the lip on the +X side lets a fingernail or pin lift
  the tag edge.
* **Tag thickness window:** `vertical play = 2.15 − t_tag`. With the recommended 2.0–2.1 mm epoxy coin
  the play is 0.05–0.15 mm (firm, rattle-free). A 0.9 mm PVC coin needs the 1.1 mm printed spacer.
* **NFC side:** the tag's top face is 0.65 mm below the pod's outer face, and only the 0.8 mm lip rim
  overlaps its outer 0.4 mm — equivalent to the "0.6–1.2 mm cover reads easily" case [S3].

### 4.4 The closure (stud + hole + trim-to-fit tail)

![Closure section](renders/fig_closure_section.png)

* **Stud** (revolved about its own vertical axis, on the outer face of the widened anchor head at
  x = 240 mm): stem **Ø3.8** from the strap face z = 2.4 to z = 4.7 (2.3 mm tall), **45° underside
  ramp** 0.8 mm to the **Ø5.4 cap** at z = 5.5, cap cylinder to z = 6.1, **45° lead-in chamfer** to a
  flat Ø4.0 top at z = 6.8. Height above the strap: 4.4 mm.
* **Holes:** nine **Ø5.0** through-holes at x = 27, 34, …, 83 mm (7 mm pitch).
* **Snap:** the Ø5.4 cap passes through the Ø5.0 hole: **0.2 mm/side elastic interference**
  (0.4 mm on Ø5.0 ≈ 8 % local hoop strain — TPU 95A elongates > 650 % [S11]) guided by the 45° lead-in.
  Once the tail is on the head, the cap underside ramp stands at z = 5.3 above the hole edge while the
  tail's outer face is at z = 4.8 → **0.5 mm axial clearance** under the cap: the tail is held flat
  with no squeeze and no rattle. Pull-off reverses the ramp + 0.2 mm/side stretch.
* **Why a stud, not a snap hook:** one part, one motion (press), can be operated with a thumb, no
  small features to thread. Opening is a deliberate peel of the tail.
* **Trim-to-fit:** the tongue beyond the engaged hole is cut 5–8 mm past the hole. Without trimming
  the tongue simply lies over the band; try the fit first, then cut once.

### 4.5 The Ma3kom badge

![Logo detail](renders/detail_logo.png)

* **Raised badge:** a 16 × 16 mm rounded square (corner R4, i.e. the app-icon tile at 1/4 scale of the
  64-unit SVG tile) standing **0.6 mm** proud of the strap, centred at x = 100 mm (between the last
  hole and the pod).
* **Engraved mark:** the cradle stroke and the heart are cut **0.6 mm deep** back to strap level. In
  the original they are the *coloured* elements on the tile; engraving them gives the same figure–ground
  reading in a single-colour print (and fills nicely if someone paints the grooves white / peach).
* **Geometry fidelity:** cradle stroke = 5.5/64 × 16 = **1.375 mm** wide with round caps/joins; heart
  ≈ 5.2 × 4.4 mm; minimum ridge between cradle groove and heart groove **0.80 mm** (two 0.4 mm lines —
  printable, verified with shapely buffering; 140 + 56 polygon vertices in the CAD sketch).
* SolidWorks volume check: the engraving removed exactly 23.91 mm³ = 39.85 mm² glyph area × 0.6 mm.

---

## 5. Specification

### 5.1 Parameters (all mm; CAD frame: X along strap from tail tip, Y across strap, Z out of the skin)

| Group | Parameter | Value |
|---|---|---|
| Strap | overall length / width / thickness | 250.5 / 20.0 / 2.4 |
| | tail end radius | 10.0 (full round) |
| | shoulder (flare to anchor head) | x = 196 → 206 |
| | anchor head width, end radius | 27.0 wide, R13.5 semicircular end (ends at x = 250.5) |
| | edge fillets | R0.6 on top and bottom outline loops |
| Holes | count / Ø / pitch / positions | 9 / Ø5.0 / 7.0 / x = 27, 34, 41, 48, 55, 62, 69, 76, 83 |
| Badge | size / corner radius / relief / engraving depth / centre | 16.0 / 4.0 / 0.6 / 0.6 / x = 100 |
| | cradle stroke width / min ridge to heart | 1.375 / 0.80 |
| Pod | centre / outer Ø / top height / roundover | x = 148 / Ø38.0 / 7.5 / R1.5 (from z = 6.0) |
| Pocket | floor z / depth | 4.8 / 2.7 |
| | cavity Ø / cavity top z | Ø31.0 / 6.45 |
| | lip ridge Ø / ridge z / ramp angle | Ø29.2 / 7.35 / 45° |
| | mouth Ø at rim / lead-in | Ø30.2 / 45° |
| | pry notch | 2.4 wide × 1.3 deep, radial 14.2–16.4 from pod centre, +X side |
| Tag (BOM) | NTAG215/216, Ø30.0 × 2.0–2.1, epoxy coin | sits z = 4.8 → 6.85 (2.05 mm) |
| Stud | centre | x = 240 |
| | stem Ø / stem top z | Ø3.8 / 4.7 |
| | ramp 45° to cap Ø / cap start z | Ø5.4 / 5.5 |
| | cap cylinder top z / top chamfer | 6.1 / 45° to Ø4.0 at z = 6.8 |
| Material | TPU 95A | density 1.20 g/cm³ |

### 5.2 SolidWorks feature tree (`Ma3kom_TapBand_V1.SLDPRT`)

| # | Feature | Type | Notes |
|---|---|---|---|
| 1 | `Boss-Extrude1` | band outline | arcs for tail/head ends, eased shoulders |
| 2 | `Fillet1` | R0.6 | both outline edge loops (tangent-propagated) |
| 3 | `Boss-Extrude2` | badge tile | rounded-square outline (44-gon), 3.0 mm from z = 0 so 0.6 mm stands proud |
| 4 | `Plane1` + `Cut-Extrude1` | badge engraving | cradle + heart polygons (196 segments), 0.6 mm deep |
| 5 | `Revolve1` | pod | profile with R1.5 roundover |
| 6 | `Cut-Revolve1` | NFC pocket | floor, cavity, 45° lip, lead-in |
| 7 | `Plane2` + `Cut-Extrude2` | pry notch | 1.3 mm deep from pod top |
| 8 | `Revolve2` | stud | stem, 45° ramp, cap, 45° lead-in |
| 9 | `Cut-Extrude3` | 9 × Ø5.0 holes | through all |

Mass properties (from SolidWorks `CreateMassProperty`): **volume 17 020.69 mm³**, surface 13 529.2 mm²,
**mass 20.42 g** at 1.20 g/cm³, bbox X[0, 250.5] Y[−19, 19] Z[0, 7.5].
Every feature was cross-checked against its analytic volume in the build log (`scripts/build_log.txt`):
e.g. holes removed 424.1 mm³ (analytic 424.1), pocket 1989.9 mm³ (analytic 1989.9), badge engraving
23.91 mm³ (analytic 23.91).

### 5.3 Exports and verification

| File | Check |
|---|---|
| `cad/Ma3kom_TapBand_V1.SLDPRT` | 464.9 kB SolidWorks 2025 part, feature tree above, teal display colour |
| `exports/Ma3kom_TapBand_V1.step` | AP214/STEP, 869 kB |
| `exports/Ma3kom_TapBand_V1.stl` | 8 798 facets, binary, millimetres, y centred; **watertight** (13 197 edges, all used exactly twice), volume 17 012.9 mm³ vs CAD 17 020.7 mm³ (0.05 %) — `scripts/check_stl.py` |
| `cad/Ma3kom_TapBand_TagSpacer_0p9mm.SLDPRT` + STL/STEP | Ø29.8 × 1.1 mm disc with finger notch, volume 761.8 mm³, for 0.9 mm PVC coin tags |

The STL is exported with custom tessellation (deviation 0.05 mm, angle 5°) and *not* translated into
the positive octant. Note: SolidWorks' STL tessellator must run on an idle document — export it as its
own call (`scripts/export_stl.py`), otherwise the top face around the holes can export with open edges.

---

## 6. Engineering checks

| Check | Calculation | Result |
|---|---|---|
| Mass | 17 020.7 mm³ × 1.20 g/cm³ | **20.42 g** |
| Bending strain round wrist | t / (2R) = 2.4 / (2 × 28) | 4.3 % — elastic for TPU 95A (> 650 % elongation) |
| Hole snap strain | (5.4 − 5.0) / 5.0 | 8 % local hoop strain at the hole edge — elastic, repeatable |
| Snap push/pull force (order of magnitude) | stress at ~8 % strain (~1–3 MPa) × resisting ligaments (20 − 5) × 2.4 = 36 mm² | ≈ 20–40 N (2–4 kgf) — thumb-pressable; **verify on the first print**; reduce interference by 0.05 mm/side if too stiff |
| Seated axial play under cap | ramp z at r = 2.5 is 5.3; tail top 4.8 | 0.5 mm clearance (no squeeze, cap visibly holds the tail) |
| Tag capture | lip overlap 15.0 − 14.6 = 0.4 mm; vertical play 6.95 − 6.85 | 0.4 mm radial overlap, 0.10 mm play — captive, rattle-free |
| Tag insertion/release strain | 0.4 / 15.0 | 2.7 % elastic stretch of the lip ring, snaps over the tag |
| Read distance (field) | tag top 0.65 mm below outer face; only 0.4 mm rim overlap; Ø30 antenna; no metal | inside "reads easily" 0.6–1.2 mm band for a 25 mm tag; Ø30 mm gives more margin [S3] |
| Wrist fit | C_mid = 240 − s; wrist ≈ C_mid − π·2.4 | 149.5–205.5 mm over 9 holes |
| Pod position vs loop top | loop top at x = s + 16 + C_mid/2 → 135–162 mm | pod centre at 148 mm → stays within ~14 mm of the wrist top |
| Overhangs | lip ramp 45°, stud ramps 45°, pod roundover R1.5 | none steeper than 45° → no supports |
| Min printable feature | ridge 0.80 mm; stroke 1.375 mm; lip wall 3.5 mm; hole web (7 − 5) = 2.0 mm | ≥ 2 lines with a 0.4 mm nozzle |

---

## 7. Manufacturing & assembly guide

### 7.1 Printing (see README for the short version)

* **Orientation:** exactly as exported — skin-side face (z = 0) on the bed, pod opening up. The layer
  lines then run round the loop: wrist bending is in-plane, and the stud grows upward without support.
* **Profile:** 0.4 mm nozzle · 0.2 mm layers (0.16 mm for crisper logo grooves) · 3 perimeters ·
  4–5 top/bottom layers (the pocket floor is solid 4.8 mm) · 15–20 % gyroid infill · no supports ·
  brim 4–6 mm · nozzle 220–235 °C, bed 50–65 °C (Prusament TPU 95A: 230/65 °C) · 20–35 mm/s ·
  part cooling 30–50 %. Dry filament 60 °C / 4 h if stored in humid air [S12][S14].
* **Do not iron** — ironing would seal the 0.6 mm logo grooves and the lip lead-in.
* **First-article checks:** (1) drop the coin in — it should snap under the lip and not rattle;
  (2) snap a hole over the stud — it should seat with a distinct click and hold when pulled gently;
  (3) tap with an iPhone and an Android phone.

### 7.2 Fit & use

1. Wrap with the pod on top of the wrist, anchor head under the wrist.
2. Stretch the tail over the head and press the nearest hole over the cap.
3. If it sits loose/tight, move one hole (7 mm) — do not trim until satisfied.
4. Trim the tail 5–8 mm beyond the engaged hole with scissors.
5. To remove: peel the tail hole off the stud.

### 7.3 NFC content and protection

* NDEF URL record: `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>` (the prototype already serves
  `#/e/<id>` with the allergy banner first, Arabic default — README of the repository).
* NTAG215: 504 B user memory is far more than the ~50 B URL needs; the headroom allows adding a
  text record (name, "In case of emergency call …") or a vCard later [S3][S4].
* Write before inserting, verify by reading back with a second phone; then lock the tag permanently
  or set the NTAG21x password/PACK (the URL for an elder rarely changes; a locked tag can't be
  maliciously re-written with a fake emergency link).

---

## 8. Validation plan (for the bootcamp Task 4 testing stage)

Suggested protocol with ≥ 5 target users (older adult + caregiver pairs) and 2 phone families:

| Test | Measure | Pass target |
|---|---|---|
| Put on unaided (after one demonstration) | time, number of verbal prompts | close + trim in < 45 s, no help after demo |
| Snap / release force | spring gauge or qualitative 1–5 | "easy but secure"; if ≥ 4 → reprint with 0.05 mm less interference |
| First-tap read success | 10 taps per phone on iPhone (XS+) and Android, with and without a phone case | ≥ 9/10, no app, banner in < 1.5 s |
| Comfort | 8 h wear + 2 nights, 1–5 scale, comments on pod bump | ≥ 4/5, no skin marks |
| Durability | 50 open/close cycles, 20 tag insert/remove? (no – 5), tug 50 N on closed band | no tear, same snap force |
| Cleanability | wash with soap/water, wipe | no tag water ingress, no colour transfer |
| Accessibility review | can a caregiver with arthritic hands close it? | yes, thumb-press |

Record actual findings vs assumptions (snap force, read range with thick cases and dark skin/arm
hair, comfort of the 4.4 mm stud, trim length). These become V2 inputs.

---

## 9. Limitations and V2 ideas

* **Fit table is arithmetic + TPU stretch estimate**, not yet measured on a printed part; confirm with
  the first print (and per-filament Shore differences).
* **Tag thickness tolerance:** pocket is tuned for 2.0–2.1 mm; other tags need the spacer or a
  parameter change (`pocket_floor` in `scripts/build_tapband.py`).
* **Snap force** is an estimate — the 0.2 mm/side interference is deliberately conservative; the
  parameter `hole_r` / `stud_cap_r` can trade retention for ease of fastening.
* **V2 ideas:** optional 25 mm tag variant (pod Ø33); printed QR fallback engraved on the skin side;
  a small ID/name field on the anchor head; two-colour print (teal band + white/peach badge inlay via
  filament swap or a second spool); softer TPU 85A band with 95A pod; production in moulded
  polyether TPU or liquid silicone with the tag over-moulded (IP68, ISO 10993); pod underside
  chamfered to reduce the height at the wrist; include a printed sizing gauge card.
* SolidWorks files are native 2025; STEP/STL are provided for other CAD systems.
* The SolidWorks MCP server's `list_open_documents` tool currently fails on this machine (a small bug
  in `documents.py`); all other 23 tools worked. A fix is outside this deliverable.

---

## 10. Reproducibility — build pipeline

```
scripts/gen_logo_polys.py   (system Python + shapely)  → scripts/logo_polys.json   (140 + 56 vertices)
scripts/build_tapband.py    (SolidWorks, execute_python) → features 1–9, volume log → scripts/build_log.txt
scripts/finalize_tapband.py (SolidWorks)  → teal face colour, SLDPRT, STEP, 8 views + tag-in-pocket renders,
                                             cad/model_metrics.json, scripts/finalize_log.txt
scripts/export_stl.py       (SolidWorks, own call) → watertight custom STL
scripts/check_stl.py        (system Python)  → facets / volume / watertightness
scripts/make_figures.py     (system Python)  → dimensioned plan, sections, worn-fit diagram, crops
scripts/build_spacer.py     (SolidWorks)     → 0.9 mm PVC coin spacer part
```

To change the design, edit the `P = dict(...)` block at the top of `scripts/build_tapband.py`
(e.g. `holes`, `pod_x`, `logo_x`, `hole_r`, `stud_cap_r`, `pocket_floor`, `edge_fillet`) and re-run the
pipeline. CAD conventions: SolidWorks API units are metres; the Front Plane is z = 0 and extrudes +Z;
the Top Plane sketch maps (u, v) → (x, −z) and is used for all revolves.

---

## 11. References

Full annotated list in `research/sources.md`. Key sources:

* [S3] LyraMaker — *NFC tags inside 3D prints* (13.56 MHz coupling, plastic thickness, pocket sizing, metal, NTAG table) — https://lyramaker.com/guides/nfc-tags-in-prints
* [S4] NXP — *NTAG 213/215/216* product page (Type 2, ISO 14443A, 144/504/888 B) — https://www.nxp.com/products/NTAG213_215_216
* [S5] Apple Developer — *Adding Support for Background Tag Reading* — https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading
* [S6] wakdev — *NXP NTAG215* knowledge base (iPhone XS/XR onward background reading) — https://wakdev.com/en/knowledge-base/nfc-chips/nxp-ntag215.html
* [S11] Bambu Lab — *TPU 95A* filament page & TDS (29.6 MPa XY, > 700 % XY) — https://store.bambulab.com/products/tpu-filament
* [S12] Prusament — *TPU 95A* (ether-based, hydrolysis resistance, 230/65 °C, HDT 78.6 °C) — https://prusament.com/materials/prusament-tpu-95a/
* [S13] Open Filament Database — Bambu TPU 95A density 1.2 g/cm³ — https://openfilamentdatabase.org/brands/bambu_lab/tpu/tpu
* [S16] Lubrizol — *ESTANE 3D TPU M95A passes ISO 10993-5 / -10 skin sensitisation & cytotoxicity tests* — https://newscenter.lubrizol.com/news-releases/news-release-details/lubrizols-powder-tpu-for-3d-printing-passes-skin-sensitization-tests
* [S24] ANSUR II percentile figures (women 142/154/168 mm, men 162/176/191 mm) — https://getchargerless.com/whoop-5-0-on-wrist ; report DTIC ADA611869 — https://apps.dtic.mil/sti/tr/pdf/ADA611869.pdf
* Ma3kom prototype: `README.md`, `assets/logo-mark.svg` (this repository)
