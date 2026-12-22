"""Resolve Bambu Studio system presets (which use "inherits") into flat JSON files that the
bambu-studio command line accepts. Writes into scripts/slicer/profiles/.
Usage: python flatten_profiles.py"""
import json, os, glob

BBL = r"C:\Program Files\Bambu Studio\resources\profiles\BBL"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "profiles")
os.makedirs(OUT, exist_ok=True)

index = {}
for kind in ("machine", "process", "filament"):
    for f in glob.glob(os.path.join(BBL, kind, "**", "*.json"), recursive=True):
        try:
            d = json.load(open(f, encoding="utf-8"))
        except Exception:
            continue
        if "name" in d:
            index[(kind, d["name"])] = d


def resolve(kind, name):
    d = dict(index[(kind, name)])
    parent = d.pop("inherits", None)
    if parent:
        base = resolve(kind, parent)
        base.update(d)
        d = base
    return d


PRESETS = {
    "machine": "Bambu Lab X1 Carbon 0.4 nozzle",
    "process": "0.20mm Standard @BBL X1C",
    "filament": "Bambu TPU 95A @BBL X1C",
}
for kind, name in PRESETS.items():
    d = resolve(kind, name)
    d["name"] = name
    d["from"] = "system"
    d.setdefault("type", kind)
    d.pop("instantiation", None)
    p = os.path.join(OUT, kind + ".json")
    json.dump(d, open(p, "w", encoding="utf-8"), indent=1)
    print(kind, "->", p, len(d), "keys")
