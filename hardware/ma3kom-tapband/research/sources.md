# Ma3kom TapBand — annotated sources

All web sources accessed 22 Dec 2026. Numbers in `[S#]` match the citations in `DESIGN_REPORT.md`.

## Project context (local files)

* **[S1] Ma3kom prototype README** — `E:\Documents\projects\bootcamp_protoyipe\README.md`
  Emergency QR public page `#/e/<id>` (allergy banner first, Arabic default), elderly mode with four big
  buttons, helper app, wearables under Health. Basis for the NFC payload and the user scenario.
* **[S2] Ma3kom mark** — `E:\Documents\projects\bootcamp_protoyipe\assets\logo-mark.svg` (+ `logo.svg`)
  64 × 64 tile, `rx=16`, teal `#1D5C5A`, white 5.5-unit cradle stroke (`M13 44 C10 27 21 15 32 26
  C43 15 54 27 51 44`, round caps), peach `#E8A07A` heart. Source geometry of the engraved badge.

## NFC in printed parts

* **[S3] LyraMaker — "NFC tags inside 3D prints"** (updated 16 Oct 2026)
  https://lyramaker.com/guides/nfc-tags-in-prints
  * 13.56 MHz inductive coupling, passive tag powered by the phone; coil must lie roughly parallel to the
    phone coil and under the face the user will touch.
  * Ordinary plastic is transparent to the field; limits are distance, metal near the coil, antenna size.
  * Working numbers for a 25 mm tag: 0.6–1.2 mm cover reads easily; ~2 mm usually reads with care;
    several mm only with large tags / good phones.
  * Pocket sizing: Ø = tag Ø + 0.6–1.0 mm (holes print small); depth = tag thickness + 0.1–0.2 mm.
  * Chip memory table: NTAG213 144 B / NTAG215 504 B / NTAG216 888 B; URL stored compactly
    (`https://` = 1 byte), even NTAG213 holds > 100-character URLs.
  * Metal in/behind the print is the main range killer; one tag per tap area; mark the tap spot.
  * Methods: sealed at pause (not replaceable) vs back pocket with lid vs open recess; tags are
    generally fine under a few layers.
* **[S4] NXP — NTAG 213/215/216 product page**
  https://www.nxp.com/products/NTAG213_215_216
  NFC Forum Type 2 Tag compliant ICs, ISO/IEC 14443A, 144 / 504 / 888 bytes user memory.
* **[S5] Apple Developer — "Adding Support for Background Tag Reading"**
  https://developer.apple.com/documentation/corenfc/adding-support-for-background-tag-reading
  Background scanning without an app for NDEF tags that contain a URL record.
* **[S6] wakdev — NXP NTAG215 knowledge base**
  https://wakdev.com/en/knowledge-base/nfc-chips/nxp-ntag215.html
  Background reading available from iPhone XS / XR onward; NDEF URL record required.

## NFC tag formats

* **[S7] NFCwork — 30 mm epoxy NFC sticker (on-metal version)**
  https://nfcwork.com/nfc-product/nfc-sticker-epoxy-on-metal-30-mm-ntag-213-180-byte-black
  Example of a 30 mm epoxy-sealed disc: **thickness 2.05 mm** — the nominal thickness the pocket is
  dimensioned for.
* **[S8] NTAG215 30 mm PVC coin cards — retail listings** (Amazon B07PFC2FH5; Newegg 30-pack)
  https://amazon.com/Ntag215-Compatible-Amiibo-Enabled-Devices/dp/B07PFC2FH5
  Round 25/30/35 mm PVC coins, **0.9 mm thick**, 504 B — the cheap option that needs the 1.1 mm spacer.
* **[S9] ID RFID Tech — NFC coin tags (epoxy dome)**
  https://idrfidtech.com/nfc-coin-tag
  30/33 mm epoxy-dome NTAG/MIFARE coins, waterproof, shockproof.
* **[S10] Seritag — coin NFC tag**
  https://seritag.com/nfc-tags/coin-nfc-tag
  Full-colour printed PVC disc tags (25–30 mm) with genuine NXP NTAG213/215/424.

## TPU 95A material data

* **[S11] Bambu Lab — TPU 95A filament store page + TDS**
  https://store.bambulab.com/products/tpu-filament
  Shore 95A; tensile strength 29.6 ± 0.6 MPa (XY), 23.2 ± 0.5 MPa (Z); elongation at break > 700 % (XY),
  > 480 % (Z).
* **[S12] Prusament — TPU 95A material page**
  https://prusament.com/materials/prusament-tpu-95a/
  Ether-diol based (very low moisture absorption, high hydrolysis and microbial resistance); Shore 95A;
  HDT 78.6 °C @ 1.80 MPa; nozzle 230 ± 10 °C, bed 65 ± 10 °C; dry 4 h at 60 °C if humid; low stringing.
* **[S13] Open Filament Database — Bambu Lab TPU 95A**
  https://openfilamentdatabase.org/brands/bambu_lab/tpu/tpu
  Density 1.2 g/cm³ (used for the 20.42 g mass figure), Shore 95A.
* **[S14] Additive3D — Tips for 3D printing with TPU 95A**
  https://additive3d.net/blogs/tips-for-3d-printing-with-tpu-95a/
  Print slowly (15–30 mm/s), bed 40–60 °C, part cooling 0–30 %, dry the filament.
* **[S15] JCH Trade — TPU vs TPE vs silicone for skin-contact wearables**
  https://jchtrade.com/answers/which-molded-materials-are-suitable-for-skin-contact-wearables-tpu-tpe-or-silicone
  Ether-based TPU performs better than ester-based in sweat/humidity (hydrolysis); some aromatic
  isocyanates raise sensitisation questions → prefer certified skin-contact grades for production.
* **[S16] Lubrizol — ESTANE 3D TPU M95A passes ISO 10993-5 / 10993-10 tests**
  https://newscenter.lubrizol.com/news-releases/news-release-details/lubrizols-powder-tpu-for-3d-printing-passes-skin-sensitization-tests
  Example of a TPU qualified for skin sensitisation / cytotoxicity (production path).
* **[S17] Filabase — Skin-safe filaments for wearables: biocompatible materials compared**
  https://filaments.ai-driven.ai/content/filament-skin-safe-biocompatible-wearables
  ISO 10993 as the reference standard for skin contact; TPU as the standard flexible choice.

## FDM / TPU design rules

* **[S18] LayerX3D — TPU flexible 3D printing end-use parts design guide**
  https://layerx3d.in/blog/tpu-flexible-3d-printing-end-use-parts-design-guide
  Minimum wall thickness ≈ 1.2 mm for FDM TPU (structural), ≥ 0.9 mm for flexible detail with a 0.4 mm nozzle.
* **[S19] KapyCad — Designing flexible parts**
  https://kapycad.com/en/academy/3dprint/designing-flexible-parts
  Keep at least 2 extrusion lines (0.9 mm with a 0.4 mm nozzle) for detail/text.
* **[S20] CLT 3D Printing — Designing snap fits for FDM printing**
  https://clt3dprinting.com/blog/designing-snap-fits-for-fdm-3d-printing
  Mating/sliding clearance 0.2–0.4 mm per side as a starting point on FDM; snap features need explicit gaps.
* **[S21] Formada — FDM design guidelines (PLA, PETG, TPU and more)**
  https://formada3d.com/design-guidelines/fdm
  TPU 95A dimensional tolerance about ±0.3 mm (flexible parts measure differently under load).
* **[S22] Simple Machining — TPU 95A FDM material guide**
  https://simplemachining.com/materials/tpu-95a-fdm
  For sliding snap-fit features allow 0.4–0.5 mm clearance per side; because of compliance, press-fits
  need tighter interference than rigid plastics.
* **[S23] 3D Calculators — 3D print snap fit: cantilever hook sizes from the strain formula**
  https://3dcalculators.com/blog/3d-print-snap-fit
  Undercut 0.5–1.2 mm to start; lead-in angle 25–35° (Bayer/DuPont guidance for rigid plastics; TPU is
  far more compliant, so 0.2 mm/side radial interference was chosen for the stud).

## Anthropometrics & sizing

* **[S24] ANSUR II wrist circumference percentiles** (as tabulated by getchargerless.com, citing
  NATICK/TR-15/007, n = 6 068)
  https://getchargerless.com/whoop-5-0-on-wrist
  Women 5th/50th/95th = **142 / 154 / 168 mm**; men = **162 / 176 / 191 mm**.
* **[S25] Gordon et al. — 2012 Anthropometric Survey of U.S. Army Personnel (ANSUR II), DTIC ADA611869**
  https://apps.dtic.mil/sti/tr/pdf/ADA611869.pdf
  Primary source for the percentile figures above.
* **[S26] Provence Jewellery — Bracelet size guide**
  https://provencejewellery.com/blog/bracelet-size-guide
  Typical adult bracelet length = wrist + 12–38 mm depending on fit; used to set the 10–20 mm ease
  target of the 150–205 mm fit range.

## Comparable printed NFC bracelets

* **[S27] MakerWorld — "NFC Flexible Bracelet"** (Forest87)
  https://makerworld.com/en/models/2705391-nfc-flexible-bracelet
  TPU bracelet, 25 mm adhesive NFC tag inserted at a pause, separate PLA locking pin, 6 g.
* **[S28] MakerWorld — "NFC bracelet — watch style"**
  https://makerworld.com/en/models/677624-nfc-bracelet
  TPU watch-style band, up to 27 mm NFC sticker placed at a print pause.
* **[S29] MakerWorld — "nfc band"**
  https://makerworld.com/en/models/1671686-nfc-band
  TPU-only band, snap fit, "no screws, no glue".
* **[S30] Pinshape — "Flexible TPU Bracelet"**
  https://pinshape.com/items/23525-3d-printed-flexible-tpu-bracelet
  One-size flexible TPU bracelet closed by button snaps through holes.

## V3 additions — organic form

- **[S31]** Autodesk Alias Help — *Curvature Continuity in Surface Modeling* — https://help.autodesk.com/cloudhelp/2014/ENU/Alias/files/GUID-9DD73E22-A5EF-4952-BB84-2CEE2109993C.htm — G1 joins still show a highlight break; G2 (matching curvature) hides the seam. Basis for the C2 smootherstep blends.
- **[S32]** Wikipedia — *Class A surface* — https://en.wikipedia.org/wiki/Class_A_surface — curvature-continuous surfacing used for consumer-product housings; the target look for the pebble.
- **[S33]** SolidWorks Help — *Loft Features* tutorial — https://help.solidworks.com/2025/English/swconntutorial/c_tut_loft_start.htm — smooth multi-profile loft used for the 43-section body.
- **[S34]** arXiv 2411.07225 — stair-stepping on shallow FDM surfaces, adaptive and non-planar top layers — https://arxiv.org/pdf/2411.07225 — why the pebble flanks show layer lines and why V3 keeps uniform layers (pause alignment) and suggests fuzzy skin / finer `layer_h`.


## V3 additions — pin-and-tuck closure

* [S35] Apple, "Fasten your Apple Watch band" (archived) — https://nrs.preservation.mirrorweb.com/public/20170609161940mp_/https://support.apple.com/en-af/HT204512 — Sport Band: snap the pin into a hole, then tuck the end.
* [S36] Macworld, Apple Watch Sport review — https://www.macworld.com/article/226369/the-case-of-the-missing-apple-watch-sport.html — about half an inch left to tuck on the last hole felt insufficient. Nomad Sport Band — https://nomadgoods.com/products/sport-band-dune — the tail tucks against the wrist.
* [S37] Printed TPU keeper loops — https://printables.com/model/966458-suunto-race-strap-loop , https://printables.com/model/142539-garmin-forerunner-245-watch-band-loop-replacement — the alternative we rejected (a separate part).
* Blender strap wrapping: Curve modifier along a path on the limb, with the strap subdivided densely along its length — https://blenderartists.org/t/bending-my-bracelet-from-straight-to-a-curve/1544139 , https://blenderartists.org/t/wrap-around-arm-technique/1521704
