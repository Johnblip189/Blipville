#!/usr/bin/env python3
"""A personal creator-only Blip: the Knight of Destruction (a Blip with an axe). Its move Slash EX always goes first and one-shots. Idempotent."""
import sys
p = "blip.pyw"
BODY = ["......rr....aaa.", ".....roor..aaaaa", "....obbbbo.aaaaa", "...obllbbbo.aaa.", "...obeebeebo.h..", "...obbbbbbbo.h..", "..oobbbbbbboo.h.", "..obBbbbbbBbo.h.",
        "..obBbbbbbBbo.h.", "...obbBBBbbo..h.", "...oBBo.oBBo..h.", "...ooo...ooo..o."]
COLORS = [{"name": "Roaring", "o": "#0a0a14", "b": "#3a3a52", "B": "#22222e", "l": "#7a7a9a", "e": "#ff3a3a", "a": "#cfd8e8", "h": "#6a4a2a", "r": "#c8203a"},
          {"name": "Ember", "o": "#1a0a04", "b": "#6a3a1a", "B": "#3a1c0a", "l": "#c8803a", "e": "#ffd23a", "a": "#ffb050", "h": "#4a2a10", "r": "#ffd23a"}]
ENT = {"eyes": 5, "move": "walk", "speed": 1.2, "feet": False, "mouth": False, "noeyes": True, "body": BODY, "colors": COLORS,
       "lines": ["*the axe hums*", "Slash EX. no questions.", "i go first. i always go first.", "*taps the axe on the ground*", "this Blip has a bit too much axe"]}
if "--preview" in sys.argv:
    from PIL import Image
    S = 12
    im = Image.new("RGB", (2 * (16 * S + 16) + 16, 12 * S + 32), (40, 40, 60))
    for n, c in enumerate(COLORS):
        for r, row in enumerate(BODY):
            for k, ch in enumerate(row):
                if ch in c:
                    rgb = tuple(int(c[ch][j:j + 2], 16) for j in (1, 3, 5))
                    for a in range(S):
                        for b in range(S): im.putpixel((16 + n * (16 * S + 16) + k * S + b, 16 + r * S + a), rgb)
    im.save(sys.argv[sys.argv.index("--preview") + 1]); sys.exit()
s = open(p, encoding="utf-8").read()


def strip(start):
    global s
    a = s.find(start)
    if a >= 0:
        e = s.find("\n", s.find("# <<<", a)) + 1
        s = s[:a] + s[e:].lstrip("\n")


for n in ("ROARING", "ROARING STATS"):
    strip(f"# >>> {n} ")
mk = "CREATOR_KINDS = list(CREATOR)"
assert mk in s
s = s.replace(mk, "# >>> ROARING (written by tools/roaring_apply.py: a personal creator-only Blip)\nCREATOR['Knight of Destruction'] = " + repr(ENT) + "\n# <<< ROARING\n" + mk, 1)
tail = "# <<< WARPED STATS\n"
assert tail in s
s = s.replace(tail, tail + """# >>> ROARING STATS (written by tools/roaring_apply.py)
# Slash EX: always goes first and one-shots whatever it hits (it can still miss a Phantom's ghost-dodge). It outspeeds everything.
if 'Knight of Destruction' in ARENA_STATS:
    ARENA_STATS['Knight of Destruction'].update({'type': 'phantom', 'hp': 160, 'atk': 36, 'spd': 99, 'move': 'Slash EX'})
    ARENA_STATS['Knight of Destruction']['moves'] = [{'name': 'Slash EX', 'type': 'phantom', 'power': 9, 'acc': 1.0, 'fast': True, 'ohko': True}, {'name': 'Axe Swing', 'type': 'phantom', 'power': 1.3, 'acc': 1.0},
                                              {'name': 'Roar', 'type': 'phantom', 'power': 0.8, 'acc': 1.0, 'fast': True}, {'name': 'Snack', 'type': '', 'power': 0, 'acc': 1.0, 'heal': SNACK_HEAL}]
# <<< ROARING STATS
""", 1)
s = s.replace("        dfn.hp = max(0, dfn.hp - dmg)\n        self.last = (side, dmg, mult)", "        if m.get(\"ohko\"):\n            dmg = max(dmg, dfn.hp)                            # ⚔️ Slash EX one-shots\n            note += \" · ONE SHOT!\"\n        dfn.hp = max(0, dfn.hp - dmg)\n        self.last = (side, dmg, mult)", 1) if 'm.get("ohko")' not in s else s
s = s.replace('("Guardian", "Guardian", "🛡️ on duty!")):', '("Guardian", "Guardian", "🛡️ on duty!"), ("Knight of Destruction", "Knight of Destruction", "*the axe hums*")):', 1) if '"Knight of Destruction", "Knight of Destruction"' not in s else s
s = s.replace('CREATOR_TIER = {', "CREATOR_TIER = {\"Knight of Destruction\": 1.3, ", 1) if '"Knight of Destruction": 1.3' not in s else s
open(p, "w", encoding="utf-8").write(s)
print("ok")
