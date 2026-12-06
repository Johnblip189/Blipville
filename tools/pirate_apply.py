#!/usr/bin/env python3
"""Writes the four Pirate Pass Blips into blip.pyw (idempotent). Run: python tools/pirate_apply.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def mk(half): return [h + h[::-1] for h in half]
DECK = ["....oooo", "..occccc", "..onnnnn", ".obbbbbb", "obbbbbbb", "obbbbbbb", "obpbbbbb", "oBbbbbbb", "oxxxxxxx", "obwwwwww", "oxxxxxxx", ".oooBBBB"]
BALL = [".......y", ".......f", "....oooo", "..ooBbbb", ".oBbbbbb", ".obbbllb", "obbbllbb", "obbbbbbb", "obbbbbbb", ".obbbbbb", ".oBBbbbb", "..ooBBBB"]
PARR = ["....oooo", "...okkkk", "..okkkgg", "..okkkkk", ".obbbbbb", "obbbbbbb", "obbbbbbb", "obbbbbyy", "oBbbbbby", ".oBbwwbb", ".oBbwwbb", "ooo.oBBB"]
INK  = [".....ooo", "..oookkk", ".okkkkgg", "..obbbbb", ".obbbbbb", "obbbbbbb", "obbbbbbb", "oBbbbbbb", ".obBBbbb", "oBbBobBb", "oBoBoBoB", ".o.o.o.o"]
PRISM = [".....ooo", "...ossss", "..osssss", "..oSSSSS", ".obbbbbb", "obbbbbbb", "obbbbbbb", "obsbbbbb", "obbbbbbb", "oBbbbbbb", ".oBBbbbb", "..ooBBBB"]
def pal(**k): return k
ENTS = {
 "Prismate": dict(eyes=6, move="walk", speed=1.0, mouth=True, body=mk(PRISM),
   colors=[dict(name="Prism", o="#2a1a48", b="#9a6aff", B="#7a4ad8", l="#d8c0ff", s="#ff6a8a", S="#d8486a", p="#ff9ab0", e="#2a1a48")],
   lines=["i can be any colour. today: this one!", "pick my colours! no wait, i'll pick. no, you!", "the sea's a different blue every hour. so am i.", "*changes to match the sunset*", "i'm a pirate. ...a very fashionable pirate.", "two colours is plenty. i have range."]),
 "Deckhand": dict(eyes=4, move="walk", speed=1.0, mouth=True, body=mk(DECK),
   colors=[dict(name="Navy", o="#1a2440", b="#ffd8b0", B="#e0a878", c="#f4f4f4", n="#2a4a9a", x="#2a4a9a", w="#f4f4f4", p="#ff9a8a", e="#1a2440"),
           dict(name="Crimson", o="#401a1a", b="#ffd8b0", B="#e0a878", c="#f4e8e0", n="#9a2a2a", x="#9a2a2a", w="#f4f4f4", p="#ff9a8a", e="#401a1a"),
           dict(name="Seafoam", o="#1a3a38", b="#ffd8b0", B="#e0a878", c="#f4f8f4", n="#2a9a8a", x="#2a9a8a", w="#f4f4f4", p="#ff9a8a", e="#1a3a38")],
   lines=["swabbing the deck! again!", "aye aye! ...what's an aye?", "i found a mop. best day ever.", "*hums a sea shanty*", "the sea is big. the mop is bigger.", "ten more decks to go!"]),
 "Cannonball": dict(eyes=6, move="walk", speed=0.8, mouth=True, body=mk(BALL),
   colors=[dict(name="Iron", o="#10101a", b="#4a4a5e", B="#2c2c3c", l="#a8a8c0", y="#ffd23a", f="#c88a3a", e="#10101a"),
           dict(name="Gold", o="#3a2a08", b="#e8b830", B="#b88a10", l="#fff0a0", y="#ff6a3a", f="#8a5a2a", e="#3a2a08"),
           dict(name="Powder Blue", o="#102040", b="#6aa0e0", B="#3a68b0", l="#d0e8ff", y="#ffd23a", f="#c88a3a", e="#102040")],
   lines=["BOOM! ...just kidding. mostly.", "don't mind the fuse. it's a hat.", "i'm very round and very brave.", "*sizzles nervously*", "who lit that? ...it was me.", "i roll. that's my whole plan."]),
 "Parrotail": dict(eyes=6, move="float", speed=1.0, mouth=False, body=mk(PARR),
   colors=[dict(name="Scarlet", o="#3a0a0a", b="#e83a3a", B="#a81a1a", k="#14141c", g="#ffd23a", y="#ffb02a", w="#2a8ae8", e="#14141c"),
           dict(name="Emerald", o="#0a2a14", b="#3ac860", B="#1a8a3a", k="#14141c", g="#ffd23a", y="#ffb02a", w="#2a8ae8", e="#14141c"),
           dict(name="Blue-Gold", o="#0a1a3a", b="#3a80e8", B="#1a50b0", k="#14141c", g="#ffd23a", y="#ffb02a", w="#ffd23a", e="#14141c")],
   lines=["pieces of eight! pieces of eight!", "polly wants... a promotion.", "squawk! i'm the captain now.", "*repeats whatever you just said*", "treasure's thataway. or maybe not.", "i'm not a pirate. i'm a hat enthusiast."]),
 "Inkbeard": dict(eyes=5, move="float", speed=0.9, mouth=True, body=mk(INK),
   colors=[dict(name="Midnight", o="#10081e", b="#5a3a9a", B="#38226a", k="#14141c", g="#ffd23a", e="#10081e"),
           dict(name="Crimson Ink", o="#2a0810", b="#b82a4a", B="#7a1a30", k="#14141c", g="#ffd23a", e="#2a0810"),
           dict(name="Abyss", o="#04141c", b="#2a8aa8", B="#1a5a78", k="#14141c", g="#ffd23a", e="#04141c")],
   lines=["eight arms and every one holds treasure.", "my beard is mostly ink. don't ask.", "*tips hat with three arms at once*", "the sea gave me this chest. i gave it hugs.", "captain squid at your service. glub.", "i have the best beard on any seven seas."]),
}
p = os.path.join(ROOT, "blip.pyw"); s = open(p, encoding="utf-8").read()
s = re.sub(r"# >>> PIRATES.*?# <<< PIRATES\n", "", s, flags=re.S); s = re.sub(r"# >>> PIRATES TYPE.*?# <<< PIRATES TYPE\n", "", s, flags=re.S)
mkr = "PROWL_KINDS = list(PROWL)"; assert mkr in s
s = s.replace(mkr, "# >>> PIRATES (written by tools/pirate_apply.py)\nNEW_ANIMALS.update(" + repr(ENTS) + ")\n# <<< PIRATES\n" + mkr, 1)
tail = '_NEW_TYPES["frost"] = _NEW_TYPES.get("frost", set()) | {"Clouded Leopard"}'; assert tail in s
s = s.replace(tail, tail + "\n# >>> PIRATES TYPE (written by tools/pirate_apply.py)\n_NEW_TYPES.setdefault('splash', set()).update({'Deckhand', 'Inkbeard'}); _NEW_TYPES.setdefault('sprout', set()).add('Prismate'); _NEW_TYPES.setdefault('spark', set()).add('Cannonball'); _NEW_TYPES.setdefault('gust', set()).add('Parrotail')\n# <<< PIRATES TYPE", 1)
m = re.search(r'^SECRET_KINDS = \{([^}]*)\}', s, flags=re.M); body = m.group(1)
for k in ENTS:
    if '"%s"' % k not in body: body += ', "%s"' % k
s = s[:m.start(1)] + body + s[m.end(1):]
s = re.sub(r"# >>> PASS SKINS.*?# <<< PASS SKINS\n", "", s, flags=re.S)       # (an earlier version added two animated Blip skins; styles are done in the web app instead)
open(p, "w", encoding="utf-8").write(s); print("Pirates written")
