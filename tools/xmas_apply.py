#!/usr/bin/env python3
"""Adds the six Christmas Pass Blips (art in tools/xmas_art.py) to blip.pyw. Safe to re-run (replaces its own blocks).
Then run tools/export_go_data.py and wire the pass in go/app.js (PASSES)."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from xmas_art import ART
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "blip.pyw")
src = open(P, encoding="utf-8").read()
for tag in ("XMAS ART", "XMAS TYPES", "XMAS DUAL"):
    src = re.sub(r"# >>> %s\n.*?# <<< %s\n" % (tag, tag), "", src, flags=re.S)
SPEED = {"Snowpuff": 0.7, "Gingerbit": 1.1, "Rednose": 1.2, "Jingleo": 0.9, "Yulefir": 0.6, "Kringlet": 0.8}
animals = {k: {"eyes": 5, "move": "walk", "speed": SPEED[k], "mouth": False, "lines": v["lines"], "body": v["body"], "colors": v["colors"]} for k, v in ART.items()}
art = ("# >>> XMAS ART\nSECRET_KINDS |= %r      # 🎄 Christmas Pass rewards (Dec 22)\nNEW_ANIMALS.update(%r)\n# <<< XMAS ART\n" % (set(ART), animals))
types = "# >>> XMAS TYPES\n" + "".join("_NEW_TYPES.setdefault(%r, set()).add(%r)\n" % (v["type"][0], k) for k, v in ART.items()) + "# <<< XMAS TYPES\n"
dual = "# >>> XMAS DUAL\nDUAL_TYPES.update(%r)\n# <<< XMAS DUAL\n" % ({k: v["type"] for k, v in ART.items() if len(v["type"]) == 2})
def after(marker, block, s):
    i = s.index(marker); j = s.index("\n", i) + 1
    return s[:j] + block + s[j:]
src = after("NEW_ANIMALS.update({'Pyrodan'", art, src)
src = after("_NEW_TYPES.setdefault('dread', set()).add('Wraithgora')", types, src)
src = after("DUAL_TYPES.update({'Pyrodan'", dual, src)
open(P, "w", encoding="utf-8").write(src)
print("blip.pyw updated with", ", ".join(ART))
