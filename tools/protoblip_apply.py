#!/usr/bin/env python3
"""Writes Protoblip (the first Time Blip) into blip.pyw (idempotent). Run: python tools/protoblip_apply.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HALF = [".......g", ".....ogg", "...ooobb", "..oblbbb", ".obbbbbb", ".obbbbbb", "obbbbbbb", "obpbbbbb", "oBbbbbll", ".obbbllg", ".oBBbllg", "..ooBBBB"]
BODY = [h + h[::-1] for h in HALF]
PAL = dict(o="#3a2a6a", b="#e8dcff", B="#b8a0ee", l="#ffffff", p="#ffb0e0", g="#58f0c8", y="#ffd23a", e="#2a1a4a")
COLORS = [dict(name="Proto", **PAL),
          dict(name="Dawn", **{**PAL, "o": "#6a3a3a", "b": "#ffe0cc", "B": "#f0a888", "g": "#ff8a6a"}),
          dict(name="Echo", **{**PAL, "o": "#1a3a4a", "b": "#cceeff", "B": "#80b8e0", "g": "#a8ff8a"}),
          dict(name="Static", **{**PAL, "o": "#2a2a38", "b": "#d0d0dc", "B": "#9898b0", "g": "#ff4a6a", "p": "#ff9ab0"})]
ENT = dict(eyes=5, move="float", speed=0.9, mouth=True, body=BODY, colors=COLORS,
           lines=["hi! are you the one who found me?", "i'm new! well. i'm the first new. after the big ones.", "can i borrow that? ...i borrowed it.",
                  "i remember being everyone a little bit!", "*copies the nearest Blip's wiggle*", "time is silly. wanna play?", "the old ones made me last. i was a good last."])
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
s = re.sub(r"# >>> PROTOBLIP.*?# <<< PROTOBLIP\n", "", s, flags=re.S); s = re.sub(r"# >>> PROTOBLIP TYPE.*?# <<< PROTOBLIP TYPE\n", "", s, flags=re.S)
mk = "PROWL_KINDS = list(PROWL)"; assert mk in s
s = s.replace(mk, "# >>> PROTOBLIP (written by tools/protoblip_apply.py)\nNEW_ANIMALS.update(" + repr({"Protoblip": ENT}) + ")\n# <<< PROTOBLIP\n" + mk, 1)
tail = '_NEW_TYPES["frost"] = _NEW_TYPES.get("frost", set()) | {"Clouded Leopard"}'; assert tail in s
s = s.replace(tail, tail + "\n# >>> PROTOBLIP TYPE (written by tools/protoblip_apply.py)\n_NEW_TYPES.setdefault('cosmic', set()).add('Protoblip')\n# <<< PROTOBLIP TYPE", 1)
s = s.replace('SECRET_KINDS = {"Error 404", "Mimic", "Daybeam", "Nightpearl", "Purrkin", "Strawbeel"}', 'SECRET_KINDS = {"Error 404", "Mimic", "Daybeam", "Nightpearl", "Purrkin", "Strawbeel", "Protoblip"}', 1)
open(p, "w", encoding="utf-8").write(s); print("Protoblip written")
