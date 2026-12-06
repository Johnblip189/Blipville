#!/usr/bin/env python3
"""Writes Vengecko (a gecko who died to an overcharged Implode and came back on a swarm of souls, out for revenge) into blip.pyw (idempotent). Run: python tools/soul_apply.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def mk(half): return [h + h[::-1] for h in half]
def tail(b):                                                  # the lizard's tail curls out on the right (the one asymmetric bit)
    b = list(b); b[9] = b[9][:14] + "Bo"; b[10] = b[10][:12] + "BBBo"; b[11] = b[11][:11] + "oBBBo"; return b
LIZ = [".f.f...s", ".fooobbb", "ofbbbbbb", ".obkbbbb", ".obbbbbb", "..obbbbb", "..oBbsbb", ".obbssbb", ".obxssxb", ".oBbxsbb", "..oBBbbb", ".ooo.obb"]
ENTS = {"Vengecko": dict(eyes=4, move="walk", speed=1.1, mouth=False, body=tail(mk(LIZ)),
   colors=[dict(name="Revenant", o="#10281a", b="#5ab868", B="#3a8a4a", f="#2a6a3a", k="#10281a", x="#2a2a2a", s="#6affea", e="#10281a"),
           dict(name="Ashen", o="#1a2a22", b="#8aa88a", B="#607a62", f="#46604a", k="#1a2a22", x="#303838", s="#8ad8ff", e="#1a2a22"),
           dict(name="Ember Scale", o="#3a1408", b="#e0784a", B="#b0502a", f="#8a3a1a", k="#3a1408", x="#2a2020", s="#ffd23a", e="#3a1408"),
           dict(name="Violet Vengeance", o="#241048", b="#8a6ad8", B="#6244b0", f="#4a2c90", k="#241048", x="#2a2030", s="#ff8aff", e="#241048")],
   lines=["i exploded. i got better.", "overcharged. over it. over here.", "the souls gave me a second chance. i'm using it on revenge.", "who set off my implode?? ...i'll find out.",
          "*glares in several voices*", "i'm not angry. we're angry.", "death was a setback.", "unfinished business: yes. also a lot of souls."])}
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
s = re.sub(r"# >>> SOULS.*?# <<< SOULS\n", "", s, flags=re.S); s = re.sub(r"# >>> SOULS TYPE.*?# <<< SOULS TYPE\n", "", s, flags=re.S)
mkr = "PROWL_KINDS = list(PROWL)"; assert mkr in s
s = s.replace(mkr, "# >>> SOULS (written by tools/soul_apply.py)\nNEW_ANIMALS.update(" + repr(ENTS) + ")\n# <<< SOULS\n" + mkr, 1)
tail = '_NEW_TYPES["frost"] = _NEW_TYPES.get("frost", set()) | {"Clouded Leopard"}'; assert tail in s
s = s.replace(tail, tail + "\n# >>> SOULS TYPE (written by tools/soul_apply.py)\n_NEW_TYPES.setdefault('volt', set()).add('Vengecko')\n# <<< SOULS TYPE", 1)
s = s.replace('"Soulodo", ', '').replace(', "Soulodo"', '')                                  # the earlier dodo draft
m = re.search(r'^SECRET_KINDS = \{([^}]*)\}', s, flags=re.M); body = m.group(1)
for k in ENTS:
    if '"%s"' % k not in body: body += ', "%s"' % k
s = s[:m.start(1)] + body + s[m.end(1):]
open(p, "w", encoding="utf-8").write(s); print("Souls written")
