"""Slice the TapBand with Bambu Studio's command line on X1C + Bambu TPU 95A, in two variants, and
print the layer facts that matter (pause layer, time, mass).

  standard  0.20 mm Standard as shipped (what you get if you change nothing)
  smooth    0.10 mm layers, top-surface ironing, Arachne walls. The sticker recess z 3.4 -> 3.6
            sits on the 0.10 grid as well (two layers), so the CAD does not change.

Usage: python flatten_profiles.py ; python slice_variants.py
Outputs: out/<variant>/plate_1.gcode and out/<variant>.3mf"""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
EXE = r"C:\Program Files\Bambu Studio\bambu-studio.exe"
STL = os.path.normpath(os.path.join(HERE, "..", "..", "exports", "Ma3kom_TapBand_V3.STL"))
PROF = os.path.join(HERE, "profiles")
RECESS_TOP = 3.6          # mm: top of the sticker recess (organic_geom chamber); pause after this layer

VARIANTS = {
    "standard": {},
    "smooth": {
        "layer_height": "0.1",
        "ironing_type": "top",
        "ironing_speed": "20",
        "wall_generator": "arachne",
    },
}


def run(name, over):
    base = json.load(open(os.path.join(PROF, "process.json"), encoding="utf-8"))
    base.update(over)
    if over:
        base["name"] = base["name"] + " (" + name + ")"
    out = os.path.join(HERE, "out", name)
    os.makedirs(out, exist_ok=True)
    proc = os.path.join(out, "process.json")
    json.dump(base, open(proc, "w", encoding="utf-8"), indent=1)
    cmd = [EXE, "--arrange", "1", "--orient", "0", "--slice", "0",
           "--load-settings", os.path.join(PROF, "machine.json") + ";" + proc,
           "--load-filaments", os.path.join(PROF, "filament.json"),
           "--outputdir", out, "--export-3mf", name + ".3mf", STL]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    res = json.load(open(os.path.join(out, "result.json")))
    g = open(os.path.join(out, "plate_1.gcode"), encoding="utf-8", errors="ignore").read()
    z = [float(v) for v in re.findall(r"^; Z_HEIGHT: ([\d.]+)", g, re.M)]
    k = next(i for i, v in enumerate(z) if abs(v - RECESS_TOP) < 1e-3) + 1   # 1-based layer number
    t = re.search(r"total estimated time: (.*)", g).group(1)
    grams = res["sliced_plates"][0]["filaments"][0]["total_used_g"]
    print("%-9s %3d layers  %s  %.1f g  pause AFTER layer %d (z %.2f) = before layer %d" % (
        name, len(z), t, grams, k, z[k - 1], k + 1))
    return dict(layers=len(z), time=t, grams=round(grams, 1), pause_after_layer=k)


if __name__ == "__main__":
    names = sys.argv[1:] or list(VARIANTS)
    facts = {n: run(n, VARIANTS[n]) for n in names}
    json.dump(facts, open(os.path.join(HERE, "out", "slice_facts.json"), "w"), indent=1)
