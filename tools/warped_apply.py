#!/usr/bin/env python3
"""The Warped Core boss: four twisted Elementals, the Core itself, its friendly reward Blip (Gloamcore), and a trophy. Idempotent."""
import ast, sys
p = "blip.pyw"
s = open(p, encoding="utf-8").read()


def strip(start):
    global s
    a = s.find(start)
    if a >= 0:
        e = s.find("\n", s.find("# <<<", a)) + 1
        s = s[:a] + s[e:].lstrip("\n")


for n in ("WARPED", "WARPED TYPE", "WARPED STATS"):
    strip(f"# >>> {n} ")
a = s.index("LEGENDS.update(", s.index("# >>> ELEMENTALS (")) + len("LEGENDS.update(")
b = s.index("\nLEGEND_WORLD.update(", a)
EL = ast.literal_eval(s[a:b].rstrip().rstrip(")"))
TW = {"Starforge Ram": "Twisted Ram", "Bog Matriarch": "Twisted Matriarch", "Glasswing Seraph": "Twisted Seraph", "Dunescale Drake": "Twisted Drake"}


def twist(hexc):
    r, g, bl = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return "#%02x%02x%02x" % (min(255, int(r * 0.38 + 22)), min(255, int(g * 0.26 + 8)), min(255, int(bl * 0.5 + 44)))


ents = {}
for base, nm in TW.items():
    e = EL[base]
    col = {k: (twist(v) if isinstance(v, str) and v.startswith("#") else v) for k, v in e["colors"][0].items()}
    col["name"] = "Twisted"
    if "e" in col:
        col["e"] = "#ff3040"
    ents[nm] = {**{k: v for k, v in e.items() if k not in ("colors", "lines")}, "colors": [col],
                "lines": ["…the light hurts…", "*twisted whisper*", "the Core is hungry", "you shouldn't have come"]}
HALF = ["t...oooo", ".t.ooBBB", "..oBbbbb", ".oBbbbbb", "oBbbwwww", "oBbwwrrr", "oBbwwrrr", "oBbbwwww", ".oBbbbbb", "..oBbbbb", ".t.ooBBB", "t...oooo"]
BODY = [h + h[::-1] for h in HALF]
WARP = {"o": "#05020f", "B": "#1a0a30", "b": "#3a1a5a", "w": "#e8e0ff", "r": "#ff2a4a", "t": "#6a2a9a", "e": "#ff2a4a"}
GLOAM = {"name": "Gloam", "o": "#0a0a20", "B": "#2a2060", "b": "#4a3a9a", "w": "#ffffff", "r": "#58e8ff", "t": "#58e8ff", "e": "#58e8ff"}
ents["The Warped Core"] = {"eyes": 5, "move": "float", "speed": 0.8, "feet": False, "mouth": False, "noeyes": True, "body": BODY, "colors": [{"name": "Warped", **WARP}],
                           "lines": ["…", "light. i hate light.", "*the dark leans in*"]}
GLO = {"eyes": 5, "move": "float", "speed": 1.0, "feet": False, "mouth": False, "noeyes": True, "body": BODY, "colors": [GLOAM, {"name": "Warped", **WARP}],
       "lines": ["*tiny glowing blink*", "i used to be the dark. now i'm a nightlight", "you carried the light. thank you", "boop?"]}
reward = {"Gloamcore": GLO}
blk = ("# >>> WARPED (written by tools/warped_apply.py: the Warped Core boss, boss-only Blips plus its reward Blip)\nWARPED_FOES = " + repr(ents) + "\nWARPED = " + repr(reward) +
       "\nWARPED_ORDER = " + repr(list(TW.values())) + "          # the four twisted Elementals, fought one after another, then the Core itself\nWARPED_BASE = " + repr(TW) +
       "\nNEW_ANIMALS.update(WARPED_FOES)\nNEW_ANIMALS.update(WARPED)\nTAB_GROUPS.append(('Warped 🌑', list(WARPED)))\nSECRET_KINDS |= set(WARPED_FOES) | set(WARPED)\n# <<< WARPED\n")
mk = "PROWL_KINDS = list(PROWL)"
assert mk in s
s = s.replace(mk, blk + mk, 1)
tail = "# <<< STARBORN TYPE\n"
types = "".join(f"_NEW_TYPES.setdefault({{'Starforge Ram': 'metal', 'Bog Matriarch': 'toxic', 'Glasswing Seraph': 'light', 'Dunescale Drake': 'sand'}}[{b!r}], set()).add({n!r})\n" for b, n in TW.items())
types += "_NEW_TYPES.setdefault('phantom', set()).update({'The Warped Core', 'Gloamcore'})\n"
s = s.replace(tail, tail + "# >>> WARPED TYPE (written by tools/warped_apply.py)\n" + types + "# <<< WARPED TYPE\n", 1)
tail = "# <<< STARBORN STATS\n"
stats = ("# >>> WARPED STATS (written by tools/warped_apply.py)\nfor _tk, (_hp, _atk, _spd) in {'Twisted Ram': (150, 22, 10), 'Twisted Matriarch': (140, 24, 9), 'Twisted Seraph': (145, 20, 10), 'Twisted Drake': (165, 21, 8)}.items():\n"
         "    if _tk in ARENA_STATS:\n        ARENA_STATS[_tk].update({'hp': _hp, 'atk': _atk, 'spd': _spd})\n"
         "if 'The Warped Core' in ARENA_STATS:\n    ARENA_STATS['The Warped Core'].update({'type': 'phantom', 'hp': 260, 'atk': 27, 'spd': 12})\n"
         "if 'Gloamcore' in ARENA_STATS:\n    ARENA_STATS['Gloamcore'].update({'type': 'phantom', 'hp': 120, 'atk': 22, 'spd': 14})\n# <<< WARPED STATS\n")
s = s.replace(tail, tail + stats, 1)
tr = 'TROPHIES.append(("warped-core", "🌑", "Lightbearer", "Beat the Warped Core", lambda a: a.stat("warped_wins") >= 1, 50))\n'
if "warped-core" not in s:
    k = "TROPHIES = [t for t in TROPHIES if FEATURES.get"
    assert k in s
    s = s.replace(k, tr + k, 1)
open(p, "w", encoding="utf-8").write(s)
print("ok")
