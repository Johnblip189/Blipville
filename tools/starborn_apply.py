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

# ---- the twelve zodiac signs (Starborn too): each shows up during its own real-world season
FEAT = {  # rows 0-4, left half (mirrored)
 "Aries": ["..yyy...", ".yooyy..", ".yo.ooo.", ".yooobbb", "..obbbbb"],
 "Taurus": ["y.......", "yy......", ".yoooooo", "..obbbbb", ".obbbbbb"],
 "Gemini": ["..oo....", ".obbo..s", ".obboooo", "..obbbbb", ".obbbbbb"],
 "Cancer": ["...o..o.", "...e..e.", "yy.ooooo", "yyyobbbb", ".yobbbbb"],
 "Leo": ["..yyyy..", ".yyyyyyy", "yyyooooo", "yybbbbbb", "yobbbbbb"],
 "Virgo": ["...ooooo", "..ohhhhh", ".ohhhhhh", ".ohhbbbb", ".ohbbbbb"],
 "Libra": ["oooooooo", "o......y", "yyy..ooo", ".obbbbbb", "obbbbbbb"],
 "Scorpio": [".......y", "......oy", "yy.ooooo", "yyyobbbb", ".yobbbbb"],
 "Sagittarius": [".......y", ".......o", "..oo.ooo", "..obbbbb", ".obbbbbb"],
 "Capricorn": ["..y.y...", "..oyo...", "..oyoooo", "..obbbbb", ".obbbbbb"],
 "Aquarius": [".c..c...", "..c..c..", "..oooooo", ".obbbbbb", "obbbbbbb"],
 "Pisces": ["........", "cc......", "ccooooo.", ".obbbbbb", "obbbbbbb"],
}
LOWER = ["obbbbbbb", "obbpbbbb", "obbbbbbb", ".oBbbbbb", ".obbsbbb", ".oBbbbbb", "..oo..oo"]
ELEM = {"fire": ("spark", {"b": "#e8683a", "B": "#b8402a", "y": "#ffd23a", "o": "#3a1208", "h": "#ffd23a"}),
        "earth": ("stone", {"b": "#5aa85a", "B": "#3a7a3a", "y": "#d8b87a", "o": "#14300f", "h": "#7a5a3a"}),
        "air": ("gust", {"b": "#7ac8f0", "B": "#4a98c8", "y": "#ffffff", "o": "#0c2a4a", "h": "#e8f4ff"}),
        "water": ("splash", {"b": "#4a78e8", "B": "#2e50b8", "y": "#8ae8ff", "o": "#0a1a4a", "h": "#8ae8ff"})}
SIGNS = [("Aries", "fire", (3, 21)), ("Taurus", "earth", (4, 20)), ("Gemini", "air", (5, 21)), ("Cancer", "water", (6, 21)), ("Leo", "fire", (7, 23)), ("Virgo", "earth", (8, 23)),
         ("Libra", "air", (9, 23)), ("Scorpio", "water", (10, 23)), ("Sagittarius", "fire", (11, 22)), ("Capricorn", "earth", (12, 22)), ("Aquarius", "air", (1, 20)), ("Pisces", "water", (2, 19))]
ZLINES = {"Aries": "i go first. always.", "Taurus": "i'm not stubborn. i'm *committed*.", "Gemini": "we were just talking about you. both of us.", "Cancer": "*sideways hug*",
          "Leo": "the spotlight found me. again.", "Virgo": "i alphabetised your Blips. you're welcome.", "Libra": "on one hand, snacks. on the other hand, snacks.", "Scorpio": "i know your secrets. i won't use them. probably.",
          "Sagittarius": "*aims at the horizon*", "Capricorn": "slow climb. big view.", "Aquarius": "*pours stardust*", "Pisces": "i was dreaming. were you in it?"}
NIGHT = {"name": "Constellation", "o": "#0a0a20", "b": "#2a2a5a", "B": "#1a1a3e", "l": "#6a6ad8", "y": "#ffe27a", "s": "#ffffff", "p": "#ff9ac8", "e": "#fff2a8", "h": "#8a8ae8", "c": "#58e8ff"}
GLYPH = {"Aries": ["y....y", ".y..y.", "..yy.."], "Taurus": [".y..y.", "yyyyyy", ".yyyy."], "Gemini": ["yyyyyy", ".y..y.", "yyyyyy"], "Cancer": ["..yyyy", ".y....", "yyyy.."],
         "Leo": [".yyy..", "y...y.", "y..yy."], "Virgo": ["y.y.yy", "y.y.y.", "yyy.y."], "Libra": [".yyyy.", "y....y", "yyyyyy"], "Scorpio": ["yy.yy.", "y.y.yy", "y.y..y"],
         "Sagittarius": ["...yyy", "..yy..", "yyy..."], "Capricorn": ["y.y...", "y.yyy.", "yy..y."], "Aquarius": ["y.y.y.", ".y.y.y", "y.y.y."], "Pisces": ["y....y", "yyyyyy", "y....y"]}
SIGN_TYPE, SIGN_START = {}, {}
for _n, _el, _st in SIGNS:
    _t, _pal = ELEM[_el]
    _half = FEAT[_n] + LOWER
    _body = [h + h[::-1] for h in _half]
    for _r, _g in zip((8, 9, 10), GLYPH[_n]):                      # the sign's emblem on the belly
        _body[_r] = _body[_r][:5] + "".join(c if c != "." else _body[_r][5 + i] for i, c in enumerate(_g)) + _body[_r][11:]
    _col = {"name": _el.title(), "o": _pal["o"], "b": _pal["b"], "B": _pal["B"], "l": "#ffffff", "y": _pal["y"], "s": "#ffe27a", "p": "#ff9ac8", "e": "#fff2a8", "h": _pal["h"], "c": "#58e8ff"}
    ENT[_n] = {"eyes": 5, "move": "walk", "speed": 1.0, "feet": True, "mouth": False, "body": _body, "colors": [_col, NIGHT], "lines": [ZLINES[_n], f"{_n} season, baby", "the stars are on my side today"]}
    SIGN_TYPE[_n], SIGN_START[_n] = _t, _st

if "--preview" in sys.argv:
    from PIL import Image
    S, names = 8, list(ENT)
    im = Image.new("RGB", (4 * (16 * S + 16) + 16, 4 * (12 * S + 16) + 16), (40, 40, 60))
    for n, nm in enumerate(names):
        for ci, c in enumerate(ENT[nm]["colors"][:1]):
            ox, oy = 16 + (n % 4) * (16 * S + 16), 16 + (n // 4) * (12 * S + 16)
            for r, row in enumerate(ENT[nm]["body"]):
                for k, ch in enumerate(row):
                    if ch in c:
                        rgb = tuple(int(c[ch][j:j + 2], 16) for j in (1, 3, 5))
                        for a in range(S):
                            for b in range(S): im.putpixel((ox + k * S + b, oy + r * S + a), rgb)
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
zod = [(n, el, st) for n, el, st in SIGNS]
blk = ("# >>> STARBORN (written by tools/starborn_apply.py: a new tier, night-sky Blips: Lumifawn, plus the twelve zodiac signs)\nSTARBORN = " + repr(ENT) +
       "\nSTARBORN_KINDS = list(STARBORN)\nSTARBORN_DAYS = 10          # visit on this many different days and Lumifawn comes out\n"
       "ZODIAC = " + repr([(n, st[0], st[1]) for n, el, st in zod]) + "          # (sign, start month, start day): each sign's season runs to the next one's start\n"
       "ZODIAC_KINDS = [z[0] for z in ZODIAC]\n"
       "def zodiac_now(today=None):\n    \"\"\"The sign whose season it is (today = (month, day)).\"\"\"\n    m, d = today or (int(time.strftime('%m')), int(time.strftime('%d')))\n"
       "    cur = max(ZODIAC, key=lambda z: (z[1], z[2]))[0]          # before the first season of the year it is still the last one\n    for n, sm, sd in sorted(ZODIAC, key=lambda z: (z[1], z[2])):\n        if (m, d) >= (sm, sd):\n            cur = n\n    return cur\n"
       "NEW_ANIMALS.update(STARBORN)\nTAB_GROUPS.append(('Starborn ✨', list(STARBORN)))\nSECRET_KINDS |= set(STARBORN)\n# <<< STARBORN\n")
mk = "PROWL_KINDS = list(PROWL)"
assert mk in s
s = s.replace(mk, blk + mk, 1)
tail_ = "# <<< NEXUS TYPE\n"
types = "_NEW_TYPES.setdefault('light', set()).add('Lumifawn')\n" + "".join(f"_NEW_TYPES.setdefault({SIGN_TYPE[n]!r}, set()).add({n!r})\n" for n in SIGN_TYPE)
s = s.replace(tail_, tail_ + "# >>> STARBORN TYPE (written by tools/starborn_apply.py)\n" + types + "# <<< STARBORN TYPE\n", 1)
tail_ = "# <<< NEXUS STATS\n"
stats = ("# >>> STARBORN STATS (written by tools/starborn_apply.py)\nfor _sk, _st in {'Lumifawn': ('light', 128, 22, 15)," +
         ", ".join(f"{n!r}: ({SIGN_TYPE[n]!r}, 132, {24 if SIGN_TYPE[n] == 'spark' else 21}, {15 if SIGN_TYPE[n] == 'gust' else 13})" for n in SIGN_TYPE) +
         "}.items():\n    if _sk in ARENA_STATS:\n        ARENA_STATS[_sk].update({'type': _st[0], 'hp': _st[1], 'atk': _st[2], 'spd': _st[3]})\n# <<< STARBORN STATS\n")
s = s.replace(tail_, tail_ + stats, 1)
a = s.find("    def starborn_check(self):")
if a >= 0:
    s = s[:a] + s[s.find("    def founder_check(self):"):]
s = s.replace("    def founder_check(self):", '''    def starborn_check(self):
        """✨ Lumifawn comes out after enough different days; each zodiac sign is yours once you play during its season."""
        mk = self.save.setdefault("merch_kinds", [])
        want = ([k for k in STARBORN_KINDS if k not in ZODIAC_KINDS] if self.stat("days") >= STARBORN_DAYS else []) + [zodiac_now()]
        new = [k for k in want if k not in mk]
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
if "self.starborn_check()" not in s:
    s = s.replace('            self.bump("days")\n', '            self.bump("days")\n            self.starborn_check()\n', 1)
open(p, "w", encoding="utf-8").write(s)
print("ok")
