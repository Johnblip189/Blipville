#!/usr/bin/env python3
"""Writes Dodoom (the least threatening Blip; secretly deadly) into blip.pyw (idempotent). Run: python tools/dodoom_apply.py
Then: python tools/awaken_new.py --apply   (adds Dodoom Supreme)."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HALF = ["........", ".....ooo", "...oobbb", "..owwwbb", ".obwewbb", ".obwwwbb", "aobbbbkk", "aabbbbbK", ".oblllll", ".oblllll", "..ooollo", "...ffoof"]
BODY = [r + r[::-1] for r in HALF]
COL = lambda name, o, b, l, a, k, f, K: dict(name=name, o=o, b=b, l=l, a=a, k=k, K=K, f=f, w="#ffffff", e="#14101a")
COLORS = [COL("Dusty", "#2a2218", "#c9b48c", "#f0e4c8", "#a8946c", "#ffb02a", "#e0802a", "#c8741a"),
          COL("Sunny", "#3a2a0a", "#ffd84a", "#fff4b0", "#e0b030", "#ff8a2a", "#e0702a", "#c85a14"),
          COL("Mud", "#1a140e", "#7a6248", "#b8a07c", "#5a4630", "#e8a028", "#a8581a", "#a8741a"),
          COL("Berry", "#2a1030", "#b878d8", "#ecd0f8", "#8a50a8", "#ffc02a", "#e8802a", "#d0881a")]
ENT = dict(eyes=5, noeyes=True, move="walk", speed=0.8, mouth=False, body=BODY, colors=COLORS,
           lines=["*stares*", "i'm harmless. (don't test it.)", "*blinks. once. slowly*", "peck. peck. peck. peck.", "i remember everything you did.", "nothing to see here. just a bird."])
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
for t in ("DODOOM", "DODOOM TYPE", "DODOOM STATS"): s = re.sub(rf"# >>> {t}\b.*?# <<< {t}\n", "", s, flags=re.S)
mk = "PROWL_KINDS = list(PROWL)"; assert mk in s
s = s.replace(mk, "# >>> DODOOM (written by tools/dodoom_apply.py)\nNEW_ANIMALS.update(" + repr({"Dodoom": ENT}) + ")\nTAB_GROUPS[0][1].append('Dodoom')       # Dino World\n# <<< DODOOM\n" + mk, 1)
tail = "# <<< GLOWSPINNER TYPE"; assert tail in s
s = s.replace(tail, tail + "\n# >>> DODOOM TYPE (written by tools/dodoom_apply.py)\n_NEW_TYPES.setdefault('stone', set()).add('Dodoom')       # stubborn and tanky\n# <<< DODOOM TYPE", 1)
# every Blip gets a power level (lv): common 0, gifts/robots/rare/cryptids 1, gods/legends/kaiju 2. Dodoom's Underestimated uses it.
if '"lv":' not in s:
    old = "    if kind in AWAKEN_BASE:\n        tier *= 1.25"
    assert old in s
    s = s.replace(old, "    lv = 2 if tier >= 1.15 else 1 if tier > 1.0 else 0\n" + old, 1)
    old2 = '    return {"type": kind_type, **({"type2"'
    assert old2 in s
    s = s.replace(old2, '    return {"lv": lv, "type": kind_type, **({"type2"', 1)
blk = '''# >>> DODOOM STATS (written by tools/dodoom_apply.py)
# Dodoom: low attack, high HP, and a "def" (a slice of every hit is shrugged off). Underestimated: less damage from Blips with a higher
# power level (lv: common 0, rare and friends 1, legends 2, plus +1 per Awakening). Peck of Doom: weak, but +25% per use in one battle (up to 8 uses).
# Grudge: every KO of one species gives Dodoom a lasting bonus against it (+2% each, up to +50%), saved with the player's save.
DODOOM_PASSIVE = {"def": 0.15, "under": 0.12, "under_cap": 0.4, "stack": 0.25, "stack_max": 8, "grudge": 0.02, "grudge_cap": 0.5}
for _dk, _hp, _atk, _spd, _hits in (("Dodoom", 112, 13, 5, 1), ("Dodoom Supreme", 150, 17, 6, 2)):
    if _dk in ARENA_STATS:
        _s = ARENA_STATS[_dk]
        _s.update({"type": "stone", "hp": _hp, "atk": _atk, "spd": _spd, "def": DODOOM_PASSIVE["def"], "dodoom": True, "move": "Peck of Doom"})
        _s["moves"][0] = {"name": "Peck of Doom", "type": "stone", "power": 0.75, "acc": 1.0, "stack": DODOOM_PASSIVE["stack"], "hits": _hits}
# <<< DODOOM STATS
'''
mk2 = "# Arena backgrounds: little scenes 120 x 40"; assert mk2 in s
s = s.replace(mk2, blk + "\n" + mk2, 1)
open(p, "w", encoding="utf-8").write(s); print("Dodoom written")
