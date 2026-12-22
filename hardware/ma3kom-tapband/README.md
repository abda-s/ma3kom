# Ma3kom TapBand — V3 "pebble" (organic one-piece TPU NFC bracelet)

A one-piece, 3D-printable **TPU 95A** wristband sculpted as **one continuous body**: the strap swells
smoothly into a soft 42 mm "pebble" that carries the **Ma3kom cradle + heart debossed into its crown**.
A **30 mm NFC sticker is sealed inside the pebble, right under the logo**. You press it into a
0.2 mm recess during a print pause. Tap a phone on the logo and the wearer's Ma3kom emergency page opens
(`https://abda-s.github.io/ma3kom/#/e/<id>`).

![V3 pebble](renders/detail_belly_iso.png)

| | |
|---|---|
| **Material** | TPU 95A only. No supports, no hardware, no glue |
| **Size** | 251.5 mm long; strap 20 × 2.4 mm; pebble 42 mm wide × **4.8 mm** high (V2 was 46 × 6.8); head 29 mm wide |
| **Weight** | **18.8 g** (CAD 15 678 mm³ × 1.20 g/cm³) |
| **Fits** | wrists ≈ 150–205 mm (9 holes, 7 mm pitch). **Pin-and-tuck**: the tail tucks through a slot and lies under the band, so nothing sticks out and no trimming is needed |
| **Tag** | round NTAG215 **sticker**, Ø30 (Ø25 fits too) × ~0.15 mm (recess Ø30.8 × 0.2 = one layer on the **Bambu Lab X1C 0.20 mm** grid) |
| **New vs V2** | the plate-plus-stacked-dome was replaced by one sculpted pebble body · the raised square badge was replaced by a flush 20 mm debossed mark · the sticker recess and pause layer are now derived from the tag size and printer layer height · a **tuck slot** keeps the printed-flat tail against the wrist |

> Earlier versions are kept in `archive/V1/` (round pod) and `archive/V2/` (lofted dome + square badge).

## Why V2 looked wrong, and what V3 changes

| V2 problem | V3 fix |
|---|---|
| a dome stacked on a flat plate, with a hard step where they meet | every cross-section is one **superellipse** `(|y|/w)^p + (z/T)^2 = 1`: flat bed face, bullnose edge, soft crown |
| belly outline and dome height followed different curves | width *and* height swell together with the same C2 **smootherstep** blend, so curvature stays continuous with no highlight breaks |
| slab-sided strap with small 0.6 mm fillets | the whole strap uses the same bullnose section; the ends are that section **revolved** about the tip centre |
| square badge tile looked "stuck on" | Ma3kom cradle + heart **debossed 0.45 mm** into the flat top of the pebble, 20 mm wide |
| 6.8 mm tall dome | 4.8 mm pebble; the thin sticker sits just 1.2 mm under the logo |

See [renders/fig_sections.png](renders/fig_sections.png) and [renders/fig_plan_dimensions.png](renders/fig_plan_dimensions.png).

## Folder map

```
ma3kom-tapband/
├─ README.md / DESIGN_REPORT.md
├─ cad/Ma3kom_TapBand_V3.SLDPRT        ← SolidWorks 2025 part (scripted feature tree)
├─ cad/Ma3kom_TapBand_TagSpacer_0p9mm.SLDPRT   ← only for the 0.9 mm PVC-coin variant
├─ cad/model_metrics.json              ← volume, mass, true extents, all parameters, feature list
├─ exports/Ma3kom_TapBand_V3.STL       ← print this (watertight incl. recess, 18 770 facets, mm)
├─ exports/Ma3kom_TapBand_V3.step
├─ exports/Ma3kom_TapBand_TagSpacer_0p9mm.STL/.step
├─ renders/                            ← SolidWorks renders + close-ups + figures
├─ renders/printed/                    ← Blender renders of the sliced band (real G-code beads) on a wrist
├─ renders/blender/TapBand_on_wrist.blend  ← wrist scene (CAD band + both sliced bands, studio lights)
├─ research/sources.md
├─ archive/V1/, archive/V2/
└─ scripts/
   ├─ organic_geom.py      ← THE design: width/height/section functions, X1C chamber derivation, checks
   ├─ build_tapband.py     ← builds V3 in SolidWorks from organic_geom (43-section loft + caps + cuts)
   ├─ finalize_tapband.py  ← colour, save SLDPRT/STEP, renders, metrics
   ├─ export_stl.py        ← watertight STL (own call)
   ├─ check_stl.py, make_figures.py, gen_logo_polys.py, logo_geom.py, build_spacer.py
   ├─ slicer/              ← Bambu Studio CLI: flatten_profiles.py, slice_variants.py, gcode_to_mesh.py
   └─ blender/             ← prep_band.py + wrap_path.py (wrap on wrist), load_printed.py, studio.py
```

## Print it on a Bambu Lab X1C, with the tag inside

![chamber on the layer grid](renders/fig_chamber_x1c.png)

1. **Measure your sticker.** The model is built for a round NTAG215 sticker, **Ø30 × 0.15 mm with the
   liner peeled off**. A Ø25 sticker also fits the Ø30.8 recess; just press it in the centre. If yours is
   thicker than 0.17 mm (e.g. an anti-metal/ferrite sticker, ~0.5–1 mm), set `tag_t` in
   `scripts/organic_geom.py` and rebuild (see the bottom of this file). The recess depth and the pause
   layer update automatically.
2. **Program the sticker first.** Write an NDEF URL record `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>`
   (NFC Tools), read it back, and lock it or set the NTAG password if you want. Once sealed, it can't be changed.
3. **Bambu Studio** (tested with 2.09.02.65): import `exports/Ma3kom_TapBand_V3.STL` flat side down,
   printer **X1 Carbon 0.4 nozzle**, filament **Bambu TPU 95A** (or "Generic TPU"). Load TPU on the
   **external spool holder**, because the AMS can't feed TPU. Supports off, brim optional.
   **Process, for a smooth pebble (recommended):** start from *0.20mm Standard @BBL X1C* and change
   * Layer height **0.10** (keep the first layer at 0.20)
   * Ironing → **Top surfaces**, ironing speed 20
   * Wall generator → **Arachne**

   With plain 0.20 mm the pebble prints as about 12 visible rings, each about 1.5 mm wide (68 % of the
   pebble slopes < 10°). At 0.10 they halve to about 0.7 mm and read as a fine texture. Ironing makes the
   flat crown around the logo smooth. The cost is 1 h 32 instead of 1 h 06. The sticker recess
   (z 3.4 → 3.6) lies on both the 0.20 and the 0.10 grid, so **the same STL works for either**.
   **Don't use variable (adaptive) layer height**: it moves the layer boundaries, and the recess would
   no longer line up with the pause.

   ![0.20 vs 0.10 + ironing, rendered from the real G-code](renders/printed/compare_layers.png)
4. **Add the pause:** in the preview, find the layer whose **top is z = 3.80 / 3.70 mm** (0.20 / 0.10)
   and choose **Add Pause** on it:

   | process | pause before layer | the X1C stops after |
   |---|---|---|
   | 0.10 + ironing | **36** (top z 3.70) | layer 35 (z 3.60) |
   | 0.20 Standard | **19** (top z 3.80) | layer 18 (z 3.60) |

   At the pause the 0.2 mm-deep Ø30.8 recess in the middle of the pebble is open. Check this in the
   preview on the layer before the pause.
5. At the pause, **peel the liner and press the programmed sticker flat into the recess** (smooth it
   with a fingernail so no edge lifts; don't touch the nozzle, it's hot) and **resume**. The next layer
   prints straight onto the sticker, and the 1.2 mm lid follows (0.75 mm under the logo).
6. Optional extra matte finish: **Fuzzy skin → "Contour"** (thickness 0.2 mm) roughens the side walls and
   hides what is left of the lines on the pebble flanks. Choose "Contour", not "Contour and hole", so
   the holes, slot and stud still fit.
7. First-article checks: tap with an iPhone (XS+) and an Android phone; snap a hole over the stud; wear it.

**Tolerances, in short:**

| | value | why |
|---|---|---|
| recess Ø | sticker + 2 × 0.40 = **30.8** | TPU walls print about 0.1–0.15 mm inward on the X1C. 0.4 mm/side lets a Ø30 sticker lie flat without curling up the wall |
| recess depth | sticker + ≥ 0.03, **rounded up to whole 0.20 mm layers** → **1 layer = 0.2 mm** | the floor and the ceiling sit exactly on layer boundaries, so the pause is at the right moment. The sticker top (z 3.55) stays below the ceiling, and the nozzle tip rides a full layer higher (3.80), so it can't catch an edge |
| Z gap above the sticker | **0.05 mm** | the first lid layer is laid directly on the sticker, so nothing has to bridge open air (a 2.2 mm coin cavity would have needed a 30 mm bridge) |
| solid below | 17 layers = 3.4 mm | the sticker sits high, right under the logo, for the shortest read distance |
| lid | 1.20 at the centre, ≥ 0.66 at the rim, 0.75 under the logo | ≥ 3 layers everywhere and printed onto a supported surface; stickers have small antennas, so a short distance matters |

*Different tag?* For a 2.05 mm epoxy coin, set `tag_t = 2.05`, `z_clear_min = 0.10`, `lid_layers = None`
and rebuild: you get an 11-layer chamber with the pause after layer 17. For a 0.9 mm PVC coin, use
`tag_t = 0.9` (5 layers). The `TagSpacer_0p9mm` disc is only for the coin variants.

## Close it (pin-and-tuck)

![pin-and-tuck closure](renders/fig_closure_section.png)

1. Wrap the band with the pebble on top of the wrist.
2. Lay the tail (9 holes) over the head and **press the right hole over the mushroom stud**
   (the Ø5.4 cap snaps through the Ø5.0 hole).
3. **Tuck the rest of the tail down through the slot** just before the stud (6 × 21 mm), so it lies
   between the band and your skin. The wrist presses it flat. TPU printed flat wants to spring back
   straight, so an untucked tail would stick out from the wrist. Don't trim it: the tucked length is
   what holds it.

| hole s | 27 | 34 | 41 | 48 | 55 | 62 | 69 | 76 | 83 |
|---|---|---|---|---|---|---|---|---|---|
| fits wrist ≈ mm | 205.5 | 198.5 | 191.5 | 184.5 | 177.5 | 170.5 | 163.5 | 156.5 | 149.5 |
| tail tucked under, mm | 13.5 | 20.5 | 27.5 | 34.5 | 41.5 | 48.5 | 55.5 | 62.5 | 69.5 |

On the smallest wrists the tucked end reaches under the edge of the pebble and lifts it by about
2.4 mm. That doesn't change the read distance, because the phone reads through the 1.2 mm lid on top.

**Slot sizing:** a 2.4 mm strap only passes a slot of length *s* in a 2.4 mm strap at a dive angle
of at least 2·atan(2.4/*s*). That's 56° for a 4.5 mm slot and **44° for the 6 mm slot used here**.
The slot is a rounded rectangle (r 1 mm) rather than a stadium, because the strap crosses at an angle
over about 3.4 mm of slot length and needs the full 21 mm width there. The rails beside it are 4 mm
wide, which is why the head was widened from 27 to 29 mm.

## Phones

* iPhone XS / XR and newer: screen on, hold the top of the phone's back on the logo, then tap the banner.
* Android: NFC on, screen unlocked, same tap.

## Change / rebuild the CAD

Everything is parametric in `scripts/organic_geom.py` (`P = dict(...)`): belly width, height and
blend lengths, section squareness `p_strap` / `p_belly`, logo size and depth, tag and printer
(`tag_d`, `tag_t`, `layer_h`, `xy_clear`, `z_clear_min`, `floor_layers`), tuck slot
(`slot_x`, `slot_len`, `slot_w`, `slot_r`). Run
`python scripts/organic_geom.py` to print the clearance checks. Then, inside SolidWorks 2025 through
the SolidWorks MCP server, run `build_tapband.py` → `finalize_tapband.py` → `export_stl.py`
(each in its own `execute_python` call), and finally `python scripts/check_stl.py` and
`python scripts/make_figures.py`.

## See the print before printing it

`scripts/slicer/` slices the STL with the Bambu Studio command line (X1C + TPU 95A system profiles),
then turns every extrusion move in the G-code into a bead (its real line width and layer height):

```
python scripts/slicer/flatten_profiles.py   # resolve the system presets into flat JSON
python scripts/slicer/slice_variants.py     # standard 0.20 and smooth 0.10 + ironing -> out/*/plate_1.gcode
python scripts/slicer/gcode_to_mesh.py scripts/slicer/out/smooth/plate_1.gcode scripts/slicer/out/smooth_mesh.npz
```

In Blender, `scripts/blender/load_printed.py` loads that mesh and wraps it on the wrist with the same
path as the CAD band, and `studio.py` sets up the white-TPU studio look. The renders are in `renders/printed/`.

