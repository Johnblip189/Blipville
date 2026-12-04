#!/usr/bin/env python3
"""Writes Miso (the orange Blip in a tux) into blip.pyw (idempotent). Run: python tools/miso_apply.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BODY = [".oo..........oo.", ".obo........obo.", ".obpo.oooo.opBo.", ".obbBo*bbBobbBo.", "obbbbb*bbbbbbbBo", "obbbbbbbbbbbbbBo", "obbbbbbbbbbbbbBo", "obpbbbbbbbbbbpBo",
        "oBbbbrrkkrrbbbBo", ".obkkkwwwwkkkBo.", ".oBkkkkwwkkkkBo.", "..ooBkkkkkkBoo.."]
TUX = dict(k="#1a1420", w="#f0ecf8", r="#d03a3a")
COLORS = [dict(name="Marmalade", o="#5a2a0a", b="#ff9a3a", B="#d8701a", l="#ffd09a", p="#ff7a6a", e="#2a1408", **TUX),
          dict(name="Cream", o="#6a4a2a", b="#ffe2a8", B="#e0b878", l="#fff4d8", p="#ff9a9a", e="#2a1a10", **TUX),
          dict(name="Grey Tabby", o="#2a2a38", b="#a8a8b8", B="#7a7a8e", l="#e0e0ec", p="#ff9ab0", e="#1a1a24", **TUX)]
ENT = dict(eyes=5, move="walk", speed=1.0, mouth=True, body=BODY, colors=COLORS,
           lines=["i'm dressed for a wedding. whose? unclear.", "*adjusts bow tie* classy.", "do not spill soup on me.", "formal wear. casual vibes.", "i look like a million cookies."])
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
s = re.sub(r"# >>> MISO.*?# <<< MISO\n", "", s, flags=re.S); s = re.sub(r"# >>> MISO TYPE.*?# <<< MISO TYPE\n", "", s, flags=re.S)
mk = "PROWL_KINDS = list(PROWL)"; assert mk in s
s = s.replace(mk, "# >>> MISO (written by tools/miso_apply.py)\nNEW_ANIMALS.update(" + repr({"Miso": ENT}) + ")\n# <<< MISO\n" + mk, 1)
tail = '_NEW_TYPES["frost"] = _NEW_TYPES.get("frost", set()) | {"Clouded Leopard"}'; assert tail in s
s = s.replace(tail, tail + "\n# >>> MISO TYPE (written by tools/miso_apply.py)\n_NEW_TYPES.setdefault('splash', set()).add('Miso')\n# <<< MISO TYPE", 1)
open(p, "w", encoding="utf-8").write(s); print("Miso written")
