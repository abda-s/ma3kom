# Ma3kom TapBand — TPU NFC bracelet (V1)

A one-piece, 3D-printable **TPU 95A** wristband that carries a **30 mm NFC coin tag** in a
snap-in pod on top of the wrist and the **Ma3kom mark** embossed on a raised badge. Tap a phone
on the pod to open the wearer's Ma3kom emergency page (`https://abda-s.github.io/ma3kom/#/e/<id>`).

| | |
|---|---|
| **Material** | TPU 95A (single material, no supports, no hardware, no glue) |
| **Size** | 250.5 × 20 mm strap, 2.4 mm thick; pod Ø38 × 7.5 mm |
| **Weight** | 20.4 g (CAD volume 17.02 cm³ × 1.20 g/cm³) |
| **Fits** | wrists ≈ 150 – 205 mm (9 holes, 7 mm pitch, trim-to-fit tail) |
| **Tag** | 30 mm NTAG215/216 coin, 2.0 – 2.1 mm thick, epoxy-sealed (spacer included for 0.9 mm PVC coins) |

![Final model with tag](renders/detail_iso_with_tag.png)

## Folder map

```
ma3kom-tapband/
├─ README.md                     ← you are here (quick start)
├─ DESIGN_REPORT.md              ← full research, specification, checks, references
├─ cad/
│  ├─ Ma3kom_TapBand_V1.SLDPRT   ← SolidWorks 2025 part (editable feature tree)
│  └─ model_metrics.json         ← volume, mass, bbox, feature list exported from SolidWorks
├─ exports/
│  ├─ Ma3kom_TapBand_V1.stl      ← print this (watertight, 8 798 facets, millimetres)
│  ├─ Ma3kom_TapBand_V1.step     ← neutral CAD exchange
│  └─ Ma3kom_TapBand_TagSpacer_0p9mm.stl / .step / cad/…SLDPRT   ← spacer for 0.9 mm PVC coin tags
├─ renders/                      ← SolidWorks renders, dimensioned drawings, section figures
├─ research/
│  └─ sources.md                 ← annotated source list (what each source contributes)
└─ scripts/                      ← reproducible build pipeline (SolidWorks COM via the MCP server)
   ├─ gen_logo_polys.py          ← Ma3kom mark → clean polygons (from assets/logo-mark.svg)
   ├─ build_tapband.py           ← builds the whole part in SolidWorks (parameters in dict `P`)
   ├─ finalize_tapband.py        ← colour, save SLDPRT/STEP, renders, tag-in-pocket illustration
   ├─ export_stl.py              ← watertight custom STL export (run as its own step)
   ├─ build_spacer.py            ← bonus spacer part
   ├─ check_stl.py               ← STL watertightness / volume check
   └─ make_figures.py            ← report figures (plan, sections, fit diagram, crops)
```

## Print it (FDM, TPU 95A)

1. Slice **`exports/Ma3kom_TapBand_V1.stl`** (already in mm, sitting flat on its skin-side face).
2. Settings that work well: 0.4 mm nozzle · 0.2 mm layers (0.16 mm optional for a crisper logo) ·
   3 perimeters · 4–5 top/bottom layers · 15–20 % gyroid infill · **no supports** (all overhangs are 45°) ·
   4–6 mm brim · nozzle 220–235 °C, bed 50–65 °C (follow your filament), 20–35 mm/s, part cooling 30–50 %.
   Dry the filament (≈ 60 °C, 4 h) if it has been in humid air. Prusament TPU 95A: 230 °C / 65 °C bed.
3. Remove the brim. Do **not** iron the pod face (it would close the lip and the 0.6 mm logo grooves).
4. Press the coin tag into the Ø31.0 pocket — the Ø29.2 lip snaps over it and holds it with a
   0.4 mm radial overlap. The little notch on the right of the pod is there to pry the tag out again.

**0.9 mm PVC coin tag instead of a 2.0 mm epoxy coin?** Print `Ma3kom_TapBand_TagSpacer_0p9mm.stl`
(Ø29.8 × 1.1 mm) and drop it into the pocket first, then the tag — the stack is 2.0 mm again.

## Close it

1. Wrap the band around the wrist with the pod on top.
2. Lay the tail (the end with the 9 holes) over the widened anchor head and **press the nearest hole
   over the mushroom stud** — the Ø5.4 cap snaps through the Ø5.0 hole (0.2 mm/side interference).
3. **Trim the tail with scissors 5–8 mm past the engaged hole.** This is the trim-to-fit step: it
   removes the excess tongue for small wrists and leaves a neat rounded end for large ones.
4. To take it off, peel the tail off the stud. To re-fit, use the next hole (7 mm = one step).

Fit: each hole `s` (mm, measured from the tail tip) gives a wrist of about `240 − s − 7.5` mm:

| hole s | 27 | 34 | 41 | 48 | 55 | 62 | 69 | 76 | 83 |
|---|---|---|---|---|---|---|---|---|---|
| fits wrist ≈ mm | 205.5 | 198.5 | 191.5 | 184.5 | 177.5 | 170.5 | 163.5 | 156.5 | 149.5 |

## Program the tag

* Buy: **NTAG215 (or NTAG216), 30 mm, epoxy-sealed coin, ≈ 2 mm thick** — e.g. 30 mm NTAG215 epoxy
  coin/disk; cheap 30 mm NTAG215 PVC coin cards (0.9 mm) also work with the spacer.
* Write an NDEF **URL record** (NTAG215 = 504 bytes user memory; a URL needs ~50):
  `https://abda-s.github.io/ma3kom/#/e/<ELDER_ID>` — use **NFC Tools** (iOS/Android) or your own writer.
* Test the write **before** inserting the tag. Lock it permanently (or set the NTAG21x PWD/PACK
  password) once the URL is final so the emergency link cannot be overwritten.
* Phones: iPhone XS / XR and newer show a notification banner for URL tags with the screen on, no app
  needed. Android: NFC on, screen unlocked. Tap the **top of the phone's back** on the pod, wait a moment.

## Rebuild the CAD

The part is fully scripted (`scripts/build_tapband.py`, parameters in the `P = dict(...)` block) and was
generated inside **SolidWorks 2025** through the SolidWorks MCP server. Run order:
`build_tapband.py` → `finalize_tapband.py` → `export_stl.py` (each as its own `execute_python` call),
then `python scripts/check_stl.py` and `python scripts/make_figures.py`.
