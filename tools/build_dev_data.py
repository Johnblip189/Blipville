#!/usr/bin/env python3
"""Builds tools/dev_data.js: the game's data PLUS the concept Blips (Founders, Elementals, Bakery Row) that aren't in the real game yet.
Only the encrypted /dev page uses it (see build_dev.py). Nothing here touches blip.pyw or go/data.js."""
import importlib.util, os, sys, tempfile, runpy
from unittest.mock import MagicMock
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.join(ROOT, "tools", "concepts")
def load(f):
    sp = importlib.util.spec_from_file_location("c_" + f[:-3], os.path.join(C, f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
ents, types = {}, {}
for n, k in load("founders.py").K.items():
    ents[n] = dict(eyes=k.get("eyes", 5), move="walk", speed=0.9, mouth=False, lines=["a concept Blip: " + k.get("job", "")], body=k["body"], colors=[{kk: v for kk, v in c.items() if kk != "unlock"} for c in k["colors"]]); types[n] = k.get("type", "cosmic")
ents["Firstlight"]["lines"] = ["i made the light because it sounded fun.", "the dark was lonely. so i said: let there be sparkle.", "mirrorshade? he's my opposite. we don't talk much.", "the town is so bright. i did that. kind of."]
ents["Firstlight"]["move"] = "float"
_FL = {"Hourglint": ["tick. tock. you're early. or late. i can't tell.", "i keep time. i just never keep appointments."], "Spanglow": ["i'm everywhere. mostly here, though.", "don't mind the pigeon. he pays rent."], "Duskmirror": ["i walk backwards so you don't have to.", "the dark side of the mirror is very polite."], "Stonemantle": ["i am the ground. you're welcome.", "slow and steady. mostly slow."], "Tidemantle": ["the sea says hi. loudly.", "i come and go. that's called a tide."], "Rimeveil": ["it's cold where i'm from. i brought some.", "shh. the frost is listening."]}
for _n, _l in _FL.items():
    if _n in ents: ents[_n]["lines"] = _l
for n, k in load("elementals.py").E.items():
    pal = dict(k["pal"]); pal["name"] = k.get("name2", "Base")
    ents[n] = dict(eyes=5, move="walk", speed=0.8, mouth=False, lines=[k.get("note", "an Elemental")], body=k["body"], colors=[pal]); types[n] = k.get("type", "splash")
for n, k in load("bakery.py").K.items():
    ents[n] = dict(eyes=5, noeyes=True, move="walk", speed=0.9, mouth=False, lines=k["lines"], body=k["body"], colors=[{kk: v for kk, v in c.items() if kk != "unlock"} for c in k["colors"]]); types[n] = "sweet"
src = open(os.path.join(ROOT, "blip.pyw"), encoding="utf-8").read()
marker = "PROWL_KINDS = list(PROWL)"
assert marker in src
src = src.replace(marker, "NEW_ANIMALS.update(" + repr(ents) + ")\n" + marker, 1)
tail = '_NEW_TYPES["frost"] = _NEW_TYPES.get("frost", set()) | {"Clouded Leopard"}'
assert tail in src
add = "\n".join(f"_NEW_TYPES.setdefault({t!r}, set()).add({n!r})" for n, t in types.items())
src = src.replace(tail, tail + "\n" + add, 1)
tmp = tempfile.mkdtemp(); bp = os.path.join(tmp, "blip_dev.pyw"); open(bp, "w", encoding="utf-8").write(src)
ex = open(os.path.join(ROOT, "tools", "export_go_data.py"), encoding="utf-8").read()
ex = ex.replace('os.path.join(ROOT, "blip.pyw")', repr(bp)).replace('os.path.join(ROOT, "go", "data.js")', repr(os.path.join(ROOT, "tools", "dev_data.js")))
open(os.path.join(tmp, "ex.py"), "w", encoding="utf-8").write(ex.replace("ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))", f"ROOT = {ROOT!r}"))
for name in ("tkinter", "tkinter.font", "tkinter.messagebox", "tkinter.ttk", "tkinter.filedialog", "tkinter.simpledialog", "tkinter.colorchooser"): sys.modules[name] = MagicMock()
sys.path.insert(0, ROOT)
runpy.run_path(os.path.join(tmp, "ex.py"), run_name="__main__")
