#!/usr/bin/env python3
"""Writes Amir (a little fennec prince with a crown and a red scarf) into blip.pyw (idempotent). Run: python tools/amir_apply.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BODY = [".o............o.", ".oao..y..y..oao.", ".oabyyyyyyyybao.", ".obbbbbbbbbbbbo.", "obbbbbbbbbbbbbbo", "obbsbbbbbbbbsbbo", "obbbbbbbbbbbbbbo", "obpbbbbbbbbbbpbo",
        "obbbbbbllbbbbbbo", "orrrrrrrrrrrrrro", ".obbbbbbbbbbbbo.", "..oooooooooooo.."]
COLORS = [dict(name="Sand", o="#4a2a10", b="#f0c890", a="#ffb0a0", s="#c89a60", l="#fff0d8", p="#ff9a7a", y="#ffd23a", r="#c83a3a", e="#1a0a02"),
          dict(name="Moonlit", o="#2a2a44", b="#d8dce8", a="#ffc0d0", s="#9aa2bc", l="#ffffff", p="#ffa0c0", y="#ffe27a", r="#3a6ac8", e="#10142a"),
          dict(name="Midnight", o="#120a2a", b="#6a5aa8", a="#ff9ac8", s="#46387e", l="#c8b8f0", p="#ff8ac8", y="#ffd23a", r="#ffd23a", e="#fff27a")]
ENT = dict(eyes=5, move="walk", speed=1.1, mouth=True, body=BODY, colors=COLORS,
           lines=["*adjusts crown* a prince's work is never done.", "my name means 'prince'. my crown is slightly too big.", "ears up! i heard a cookie.", "royal decree: snack time.", "the sand is warm. the scarf is warmer."])
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
s = re.sub(r"# >>> AMIR.*?# <<< AMIR\n", "", s, flags=re.S); s = re.sub(r"# >>> AMIR TYPE.*?# <<< AMIR TYPE\n", "", s, flags=re.S)
mk = "PROWL_KINDS = list(PROWL)"; assert mk in s
s = s.replace(mk, "# >>> AMIR (written by tools/amir_apply.py)\nNEW_ANIMALS.update(" + repr({"Amir": ENT}) + ")\n# <<< AMIR\n" + mk, 1)
tail = "_NEW_TYPES.setdefault('splash', set()).add('Miso')\n# <<< MISO TYPE"; assert tail in s
s = s.replace(tail, tail + "\n# >>> AMIR TYPE (written by tools/amir_apply.py)\n_NEW_TYPES.setdefault('stone', set()).add('Amir')\n# <<< AMIR TYPE", 1)
open(p, "w", encoding="utf-8").write(s); print("Amir written")
