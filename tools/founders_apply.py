#!/usr/bin/env python3
"""Writes the seven Founders into blip.pyw (idempotent): their art from tools/concepts/founders.py, lines, Arena types, and SECRET_KINDS.
They are earned with Founder Stones in the Manor's gallery (see go/manor.js + FOUNDER_TRIALS in go/app.js). Run: python tools/founders_apply.py"""
import importlib.util, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sp = importlib.util.spec_from_file_location("founders_c", os.path.join(ROOT, "tools", "concepts", "founders.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
LINES = {
 "Firstlight": ["i made the light because it sounded fun.", "the dark was lonely. so i said: let there be sparkle.", "mirrorshade? he's my opposite. we don't talk much.", "the town is so bright. i did that. kind of."],
 "Hourglint": ["tick. tock. you're early. or late. i can't tell.", "i keep time. i just never keep appointments."],
 "Spanglow": ["i'm everywhere. mostly here, though.", "don't mind the pigeon. he pays rent."],
 "Duskmirror": ["i walk backwards so you don't have to.", "the dark side of the mirror is very polite."],
 "Stonemantle": ["i am the ground. you're welcome.", "slow and steady. mostly slow."],
 "Tidemantle": ["the sea says hi. loudly.", "i come and go. that's called a tide."],
 "Rimeveil": ["it's cold where i'm from. i brought some.", "shh. the frost is listening."]}
ents, types = {}, {}
for n, k in m.K.items():
    ents[n] = dict(eyes=k.get("eyes", 5), move="float" if n == "Firstlight" else "walk", speed=0.9, mouth=False, lines=LINES[n], body=k["body"],
                   colors=[{kk: v for kk, v in c.items() if kk != "unlock"} for c in k["colors"]]); types[n] = k.get("type", "cosmic")
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
s = re.sub(r"# >>> FOUNDERS.*?# <<< FOUNDERS\n", "", s, flags=re.S)
s = re.sub(r"# >>> FOUNDER TYPES.*?# <<< FOUNDER TYPES\n", "", s, flags=re.S)
mk = "PROWL_KINDS = list(PROWL)"; assert mk in s
s = s.replace(mk, "# >>> FOUNDERS (written by tools/founders_apply.py)\nNEW_ANIMALS.update(" + repr(ents) + ")\nSECRET_KINDS |= " + repr(set(ents)) + "\n# <<< FOUNDERS\n" + mk, 1)
tail = '_NEW_TYPES["frost"] = _NEW_TYPES.get("frost", set()) | {"Clouded Leopard"}'; assert tail in s
s = s.replace(tail, tail + "\n# >>> FOUNDER TYPES (written by tools/founders_apply.py)\n" + "\n".join(f"_NEW_TYPES.setdefault({t!r}, set()).add({n!r})" for n, t in types.items()) + "\n# <<< FOUNDER TYPES", 1)
open(p, "w", encoding="utf-8").write(s); print("founders written:", ", ".join(ents))
