#!/usr/bin/env python3
"""A new tier, Starborn ✨ (night-sky Blips for those who keep coming back), with its first Blip, Lumifawn. Idempotent.
    python3 tools/starborn_apply.py [--preview out.png]"""
import sys
p = "blip.pyw"
BODY = ["s..s........s..s", ".o.o........o.o.", ".oooo......oooo.", "..oooooooooooo..", "pobbbbbbbbbbbbop", "obbbbbbbbbbbbbbo", "obbbbbbbbbbbbbbo", "obbbbllllllbbbbo",
        ".obbbbllllbbbbo.", ".oBbbbbbbbbbbBo.", ".obbsbbbbbbsbbo.", "..oo.oooooo.oo.."]
COLORS = [{"name": "Midnight", "o": "#120a36", "b": "#4a3a9a", "B": "#2e2470", "l": "#8a7ae8", "s": "#ffe27a", "p": "#ff9ac8", "e": "#fff2a8"},
          {"name": "Dawn", "o": "#3a1a4a", "b": "#ffb8d8", "B": "#d888b8", "l": "#fff0f8", "s": "#ffd23a", "p": "#ff7aa8", "e": "#3a1a4a"}]
ENT = {"Lumifawn": {"eyes": 5, "move": "walk", "speed": 1.0, "feet": True, "mouth": False, "body": BODY, "colors": COLORS,
                    "lines": ["*stars drift off my back*", "i count constellations to fall asleep", "the sky is a very long story", "make a wish. i'll hold it"]}}
if "--preview" in sys.argv:
    from PIL import Image
    im = Image.new("RGB", (16 * 12 * 2 + 36, 12 * 12 + 24), (40, 40, 60))
    for n, c in enumerate(COLORS):
        for r, row in enumerate(BODY):
            for k, ch in enumerate(row):
                if ch in c:
                    rgb = tuple(int(c[ch][j:j + 2], 16) for j in (1, 3, 5))
                    for a in range(12):
                        for b in range(12): im.putpixel((12 + n * 204 + k * 12 + b, 12 + r * 12 + a), rgb)
    im.save(sys.argv[sys.argv.index("--preview") + 1]); sys.exit()
s = open(p, encoding="utf-8").read()


def strip(start):
    global s
    a = s.find(start)
    if a >= 0:
        e = s.find("\n", s.find("# <<<", a)) + 1
        s = s[:a] + s[e:].lstrip("\n")


for n in ("STARBORN", "STARBORN TYPE", "STARBORN STATS"):
    strip(f"# >>> {n} ")
blk = ("# >>> STARBORN (written by tools/starborn_apply.py: a new tier, night-sky Blips for those who keep coming back)\nSTARBORN = " + repr(ENT) +
       "\nSTARBORN_KINDS = list(STARBORN)\nSTARBORN_DAYS = 10          # visit on this many different days and the Starborn come out\nNEW_ANIMALS.update(STARBORN)\nTAB_GROUPS.append(('Starborn ✨', list(STARBORN)))\nSECRET_KINDS |= set(STARBORN)\n# <<< STARBORN\n")
mk = "PROWL_KINDS = list(PROWL)"
assert mk in s
s = s.replace(mk, blk + mk, 1)
tail = "# <<< NEXUS TYPE\n"
s = s.replace(tail, tail + "# >>> STARBORN TYPE (written by tools/starborn_apply.py)\n_NEW_TYPES.setdefault('light', set()).add('Lumifawn')\n# <<< STARBORN TYPE\n", 1)
tail = "# <<< NEXUS STATS\n"
s = s.replace(tail, tail + "# >>> STARBORN STATS (written by tools/starborn_apply.py)\nif 'Lumifawn' in ARENA_STATS:\n    ARENA_STATS['Lumifawn'].update({'type': 'light', 'hp': 128, 'atk': 22, 'spd': 15})\n# <<< STARBORN STATS\n", 1)
if "def starborn_check" not in s:
    s = s.replace("    def founder_check(self):", '''    def starborn_check(self):
        """✨ Visit on enough different days and the Starborn come out."""
        mk = self.save.setdefault("merch_kinds", [])
        new = [k for k in STARBORN_KINDS if k not in mk] if self.stat("days") >= STARBORN_DAYS else []
        for k in new:
            mk.append(k)
        if new:
            write_save(self.save)
            pet = None if len(self.pets) >= self.MAX_PETS else self.add_pet(new[0], new[0], greet=False)
            if pet:
                self.sound.play("fanfare")
                pet.say("✨ the Starborn are out tonight!", 4)
                pet.burst("heart", 10)

    def founder_check(self):''', 1)
    s = s.replace('            self.bump("days")\n', '            self.bump("days")\n            self.starborn_check()\n', 1)
open(p, "w", encoding="utf-8").write(s)
print("ok")
