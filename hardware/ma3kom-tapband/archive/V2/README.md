# Ma3kom TapBand — V2 (organic one-piece TPU NFC bracelet)

A one-piece, 3D-printable **TPU 95A** wristband that swells smoothly into a leaf-shaped **organic dome**
(no separate circular pod). The **Ma3kom badge sits in the middle of the dome**, and a **30 mm NFC coin
tag is sealed inside the dome right under the badge** — the tag is dropped into a hidden chamber at a
slicer pause. Tap a phone on the badge to open the wearer's Ma3kom emergency page
(`https://abda-s.github.io/ma3kom/#/e/<id>`).

![V2 model](renders/detail_iso.png)

| | |
|---|---|
| **Material** | TPU 95A (single material, no supports, no hardware, no glue) |
| **Size** | 250.5 mm long; strap 20 mm wide × 2.4 mm; belly swell 46 mm wide; dome top 5.0 mm (2.6 mm proud) |
| **Weight** | 19.9 g (CAD volume 16.60 cm³ × 1.20 g/cm³) |
| **Fits** | wrists ≈ 150 – 205 mm (9 holes, 7 mm pitch, trim-to-fit tail) |
| **Tag** | 30 mm NTAG215/216 coin, 2.0 – 2.1 mm thick, epoxy-sealed — **programmed and inserted at the print pause** |
| **New vs V1** | organic belly + lofted dome instead of a round pod · Ma3kom badge moved to the centre of the dome · tag now hidden inside the dome (sealed at print pause) instead of an open pocket |

> Looking for the earlier circular-pod version? It is archived in `archive/V1/`.

## Folder map

```
ma3kom-tapband/
├─ README.md                     ← you are here (quick start)
├─ DESIGN_REPORT.md              ← full research, specification, checks, references
├─ cad/
│  ├─ Ma3kom_TapBand_V2.SLDPRT   ← SolidWorks 2025 part (editable feature tree)
│  ├─ Ma3kom_TapBand_TagSpacer_0p9mm.SLDPRT
│  └─ model_metrics.json         ← volume, mass, bbox, feature list exported from SolidWorks
├─ exports/
│  ├─ Ma3kom_TapBand_V2.stl      ← print this (watertight incl. internal chamber, 12 814 facets, mm)
│  ├─ Ma3kom_TapBand_V2.step     ← neutral CAD exchange
│  └─ Ma3kom_TapBand_TagSpacer_0p9mm.stl / .step   ← 1.1 mm spacer for 0.9 mm PVC coin tags
├─ renders/                      ← SolidWorks renders, dimensioned plan, chamber section, worn-fit
├─ research/sources.md           ← annotated source list
├─ archive/V1/                   ← the first (round-pod) version: CAD, exports, renders, scripts, docs
└─ scripts/                      ← reproducible build pipeline (SolidWorks COM via the MCP server)
   ├─ gen_logo_polys.py          ← Ma3kom mark → clean polygons (from assets/logo-mark.svg)
   ├─ build_tapband.py           ← builds the V2 part in SolidWorks (parameters in dict `P`)
   ├─ finalize_tapband.py        ← colour, save SLDPRT/STEP, renders, metrics
   ├─ export_stl.py              ← watertight custom STL export (run as its own step)
   ├─ build_spacer.py            ← spacer part
   ├─ check_stl.py               ← STL watertightness / volume check
   └─ make_figures.py            ← report figures (plan, chamber & closure sections, worn-fit, crops)
```

## Print it — with the tag inside (FDM, TPU 95A)

1. **Program the tag first.** Write an NDEF URL record
   `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>` to a **30 mm NTAG215/216 epoxy coin, ≈ 2.0 mm thick**
   (NFC Tools on iOS/Android). Read it back with a phone to confirm. Lock it / set the NTAG password
   now if you want it permanent — it cannot be changed once the bracelet is sealed.
2. Slice **`exports/Ma3kom_TapBand_V2.stl`** (already in mm, skin-side face on the bed):
   0.4 mm nozzle · **0.2 mm layers** · 3 perimeters · 4–5 top/bottom layers · 15–20 % gyroid infill ·
   **supports OFF** · brim 4–6 mm · nozzle 220–235 °C, bed 50–65 °C · 20–35 mm/s · part cooling 30–50 %.
   (Prusament TPU 95A: 230 °C / 65 °C bed. Dry the filament ≈ 60 °C / 4 h if humid.)
3. **Add a pause at height `z = 2.0 mm`** (after layer 10 at 0.2 mm layers — the first layer above the
   floor of the hidden chamber). In the slicer preview you will see the circular chamber appear in the
   centre of the dome; that is the layer where the print stops.
4. When the printer pauses: drop the **programmed tag flat into the circular chamber** in the middle of
   the dome (it self-centres in the Ø30.4 recess), then **resume**. The next layers print the 0.8 mm
   cover directly over the tag and finish the dome and the badge. *(A 0.9 mm PVC coin card also works:
   drop the printed `TagSpacer_0p9mm` disc in first, then the tag.)*
5. Do **not** iron — ironing would seal the 0.5 mm logo grooves.
6. First-article checks: badge reads with an iPhone (XS/XR or newer, screen on) and an Android phone
   (NFC on, unlocked); snap a hole over the stud; wear it.

> **Why a pause?** The badge is in the middle of the dome, exactly where the NFC tag has to be. With the
> tag sealed under the badge the outside is one smooth, organic, seamless surface. The trade-off: the
> tag is not replaceable (reprint to change it) and the print needs the 1-minute pause. If you skip the
> pause the cover still prints, but as a drum-skin over an empty chamber — the tag will be missing.

## Close it

1. Wrap the band around the wrist with the dome on top.
2. Lay the tail (the end with the 9 holes) over the widened anchor head and **press the nearest hole
   over the mushroom stud** — the Ø5.4 cap snaps through the Ø5.0 hole (0.2 mm/side interference).
3. **Trim the tail with scissors 5–8 mm past the engaged hole** (trim-to-fit).
4. To take it off, peel the tail off the stud; re-fit on the next hole (7 mm = one step).

Fit: hole `s` (mm from the tail tip) gives a wrist of about `240 − s − 7.5` mm:

| hole s | 27 | 34 | 41 | 48 | 55 | 62 | 69 | 76 | 83 |
|---|---|---|---|---|---|---|---|---|---|
| fits wrist ≈ mm | 205.5 | 198.5 | 191.5 | 184.5 | 177.5 | 170.5 | 163.5 | 156.5 | 149.5 |

## Phones

* iPhone XS / XR and newer: screen on, hold the **top of the phone's back** on the badge; the link
  banner appears, tap it (no app needed).
* Android: NFC on, screen unlocked, same tap.

## Rebuild the CAD

The part is fully scripted (`scripts/build_tapband.py`, parameters in the `P = dict(...)` block) and was
generated inside **SolidWorks 2025** through the SolidWorks MCP server. Run order:
`build_tapband.py` → `finalize_tapband.py` → `export_stl.py` (each as its own `execute_python` call),
then `python scripts/check_stl.py` and `python scripts/make_figures.py`.
