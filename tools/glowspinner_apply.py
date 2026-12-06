#!/usr/bin/env python3
"""Writes Glowspinner (a dark spider with neon glow) into blip.pyw (idempotent). Run: python tools/glowspinner_apply.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HALF = ["........", "o.......", ".o...ooo", "..o.obbb", "...ogbbb", "oo.obggb", "..oobggb", "..oobbbb", "oo.obBBb", "..oogbgb", ".o.obBBb", "o..ooooo"]
BODY = [h + h[::-1] for h in HALF]
PAL = dict(o="#0e0a18", b="#2c2444", B="#1c1630", g="#4affb0", l="#a8f0d0", p="#9a82e8", e="#0e0a18")
COLORS = [dict(name="Glow", **PAL),
          dict(name="Ember", **{**PAL, "g": "#ff9a3a", "l": "#ffd8a0", "p": "#e86a6a"}),
          dict(name="Frost", **{**PAL, "g": "#58d8ff", "l": "#c8f0ff", "p": "#8aa8ff"}),
          dict(name="Bubblegum", **{**PAL, "b": "#3a2850", "g": "#ff6ac8", "l": "#ffc0ec", "p": "#c88aff"})]
ENT = dict(noeyes=True, eyes=5, move="walk", speed=0.9, mouth=True, body=BODY, colors=COLORS,
           lines=["*skitters silently*", "i only look spooky. i'm very nice!", "my eyes glow because i'm happy.", "i made you a web. it's mostly a hammock.",
                  "eight legs, zero plans.", "*waves three legs at once*", "dark is cozy. the glow is for finding snacks."])
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
s = re.sub(r"# >>> GLOWSPINNER.*?# <<< GLOWSPINNER\n", "", s, flags=re.S); s = re.sub(r"# >>> GLOWSPINNER TYPE.*?# <<< GLOWSPINNER TYPE\n", "", s, flags=re.S)
mk = "PROWL_KINDS = list(PROWL)"; assert mk in s
s = s.replace(mk, "# >>> GLOWSPINNER (written by tools/glowspinner_apply.py)\nNEW_ANIMALS.update(" + repr({"Glowspinner": ENT}) + ")\n# <<< GLOWSPINNER\n" + mk, 1)
tail = '_NEW_TYPES["frost"] = _NEW_TYPES.get("frost", set()) | {"Clouded Leopard"}'; assert tail in s
s = s.replace(tail, tail + "\n# >>> GLOWSPINNER TYPE (written by tools/glowspinner_apply.py)\n_NEW_TYPES.setdefault('volt', set()).add('Glowspinner')\n# <<< GLOWSPINNER TYPE", 1)
open(p, "w", encoding="utf-8").write(s); print("Glowspinner written")
