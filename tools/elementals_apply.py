#!/usr/bin/env python3
"""The four Elementals: one World Legend for each new battle element (Metal, Toxic, Light, Sand). Idempotent.
    python3 tools/elementals_apply.py --preview out.png     # contact sheet
    python3 tools/elementals_apply.py                       # write them into blip.pyw
Bodies are the LEFT 8 columns of 12 rows (mirrored). Eyes are drawn by the game over rows 5-6, so keep those plain."""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
mir = lambda half: [r + r[::-1] for r in half]


def col(name, **kw):
    return dict(name=name, **kw)


ELEM = {
    "Starforge Ram": dict(
        world="Space World", type="metal", move="walk", feet=True, mouth=False, speed=0.7,
        lines=["*CLANG* (that's my hello)", "i was forged inside a falling star", "my horns ring like a bell", "careful. i'm still a little hot.", "ramming speed is the only speed"],
        half=['hh......', 'hHh.oooo', 'hHhobbbb', '.hhobbbb', '..obbbbb', '..obbbbb', '..obbbbb', '..obllll', '.obbllll', '.obbgggg', '.obbgggg', '.oooooHH'],
        colors=[col("Starforge", l="#b4bed4", o="#10121c", b="#8a94aa", h="#c8d0e0", H="#5a6278", r="#e8f0ff", g="#ff9a2a", p="#ff9a8a", e="#10121c"),
                col("Nebula Steel", l="#aa9ad8", o="#0e0a1e", b="#7a6aa8", h="#b8a8e8", H="#4a3a78", r="#f0e8ff", g="#4adaff", p="#ff9ac8", e="#0e0a1e")]),
    "Bog Matriarch": dict(
        world="Plant World", type="toxic", move="walk", feet=True, mouth=True, speed=0.6,
        lines=["*glorp*", "the swamp is my kingdom. mind the puddles", "i brew a very strong tea. no, you can't have any", "my warts are a crown, thank you", "bubble bubble… hello, dear"],
        half=['.....s.s', '..ooooss', '.obbbbbb', 'obbwbbbb', 'obbbbbbb', 'obbbbbbb', 'obbbbbbb', 'obbbbwbb', 'obtttttt', 'obblllll', '.obblllll', '..oooooo'],
        colors=[col("Bog", l="#c0e090", o="#102a14", b="#6aa83a", s="#c8e84a", w="#e8f8a0", t="#a050c8", p="#e8a090", e="#102a14"),
                col("Blight", l="#d0b0e8", o="#1a0a2a", b="#8a5ab0", s="#e0ff6a", w="#f0e0ff", t="#6aff4a", p="#ffa0c0", e="#1a0a2a")]),
    "Glasswing Seraph": dict(
        world="Sweets World", type="light", move="flutter", feet=False, mouth=False, speed=0.9,
        lines=["*a soft chime, like a spoon on a glass*", "i'm made of spun sugar and sunrise", "hold still. i'm collecting the light", "even the shadows taste sweet when i'm near", "*shines gently on your cookie*"],
        half=['....yyyy', '....y...', 'hh..oobb', 'hhhoobbb', 'hhhobbbb', '.hhobbbb', '..obbbbb', '..obpbbb', '..obllll', '.obbllll', '.obbbbbb', '.oooooo.'],
        colors=[col("Sunrise", o="#8a4a2a", b="#fff0b0", h="#ffffff", y="#ffd84a", l="#ffe08a", p="#ffb0a0", e="#6a3a1a"),
                col("Moonglass", o="#3a4a8a", b="#e0ecff", h="#ffffff", y="#a8d8ff", l="#c0d8ff", p="#ffb0e0", e="#2a3a6a")]),
    "Dunescale Drake": dict(
        world="Dino World", type="sand", move="walk", feet=True, mouth=True, speed=0.9,
        lines=["*sand pours off my back*", "i sleep under the dunes. it's very cozy", "the wind wrote my name in the sand", "don't worry. i only bury the rude ones", "*shakes, and the room fills with grit*"],
        half=['....s..s', '..s.ssos', '..sosbbb', '.sobbbbb', 'sobbbbbb', 'sobbbbbb', 'sobbbbbb', 'sobpbbbb', 'bobbllll', 'bbobbbll', '..obbbbb', '...ooooo'],
        colors=[col("Dune", o="#3a2a10", b="#e8c070", s="#c89a48", l="#f6dca0", p="#e8907a", e="#2a1a08"),
                col("Red Mesa", o="#3a1408", b="#d8784a", s="#a8502a", l="#f0b890", p="#ffa08a", e="#2a0e06"),
                col("Moon Sand", o="#242a3a", b="#c8d0e0", s="#8a96b0", l="#eef2ff", p="#f0a0c0", e="#1a2030")]),
}


def entry(d):
    return dict(eyes=5, move=d["move"], feet=d["feet"], mouth=d["mouth"], speed=d["speed"], lines=d["lines"], body=mir(d["half"]), colors=d["colors"])


def preview(out):
    from PIL import Image
    sc, gap = 8, 10
    names = list(ELEM)
    cols = max(len(d["colors"]) for d in ELEM.values())
    im = Image.new("RGB", (len(names) * (16 * sc + gap) + gap, cols * (12 * sc + gap) + gap), (70, 70, 110))
    hexrgb = lambda h: tuple(int(h.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
    for ni, n in enumerate(names):
        d = ELEM[n]
        for ci, c in enumerate(d["colors"]):
            ox, oy = gap + ni * (16 * sc + gap), gap + ci * (12 * sc + gap)
            grid = mir(d["half"])
            for y, r in enumerate(grid):
                for x, ch in enumerate(r):
                    if ch in c:
                        im.paste(hexrgb(c[ch]), (ox + x * sc, oy + y * sc, ox + (x + 1) * sc, oy + (y + 1) * sc))
            for ex in (4, 10):
                im.paste(hexrgb(c["e"]), (ox + ex * sc, oy + 5 * sc, ox + (ex + 2) * sc, oy + 7 * sc))
                im.paste((255, 255, 255), (ox + ex * sc, oy + 5 * sc, ox + ex * sc + sc, oy + 5 * sc + sc))
    im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
    im.save(out)


def apply():
    p = os.path.join(ROOT, "blip.pyw")
    s = open(p, encoding="utf-8").read()
    for t in ("ELEMENTALS", "ELEMENTALS TYPE"):
        s = re.sub(rf"# >>> {t}\b.*?# <<< {t}\n", "", s, flags=re.S)
    mk = "PROWL_KINDS = list(PROWL)"
    assert mk in s
    ents = {n: entry(d) for n, d in ELEM.items()}
    worlds = {n: d["world"] for n, d in ELEM.items()}
    s = s.replace(mk, "# >>> ELEMENTALS (written by tools/elementals_apply.py)\nLEGENDS.update(" + repr(ents) + ")\nLEGEND_WORLD.update(" + repr(worlds) + ")\n# <<< ELEMENTALS\n" + mk, 1)
    tail = "# <<< DODOOM TYPE"
    assert tail in s
    lines = "\n".join(f"_NEW_TYPES.setdefault({d['type']!r}, set()).add({n!r})" for n, d in ELEM.items())
    s = s.replace(tail, tail + "\n# >>> ELEMENTALS TYPE (written by tools/elementals_apply.py)\n" + lines + "\n# <<< ELEMENTALS TYPE", 1)
    open(p, "w", encoding="utf-8").write(s)
    print("elementals written")


if __name__ == "__main__":
    if "--preview" in sys.argv:
        preview(sys.argv[sys.argv.index("--preview") + 1])
    else:
        apply()
