"""The Dec redraw pass: new 16x12 drawings for the Blips that read badly at size.
Each entry is the LEFT 8 columns of 12 rows (mirrored automatically; '*' becomes 'b' on the right, and a body 'b' touching
the right outline becomes 'B'), or a full list of 16-char rows under FULL. Keep rows 5-8, cols 3-12 plain body colour:
the eyes and mouth are drawn over them.

    python3 tools/redraw_cull.py            # print the REDRAW lines
    python3 tools/redraw_cull.py --apply    # write them into blip.pyw (replaces the old line for each kind)
    python3 tools/redraw_cull.py --preview out.png   # before/after sheet
"""
import json, re, sys

HALF = {
    "Hummingbird": ["wW......", "wwW..ooo", ".wWo*bbb", ".wWobbbb", "wwWobbbb", "wWobbbbb", "wWobbbbb", "wWobbbbr",
                    ".wWobbrk", "..woRrrk", "...ooRRR", ".....ooo"],
    "Ostrich": ["......oo", ".....oww", ".....owk", ".oooobww", "obbbbbww", "obbwwwww", "obbwwwww", "obbwwwww", "obbwwwww",
                "obbbwwww", ".oBBbbbb", "..oooooo"],
    "Emu": ["...o.o.o", "..obobob", ".obbbbbb", "obbwbwbb", "obbbbbbb", "obbbbbbb", "obwbbbbb", "obbbbbbk", "owbbbbkk",
            "oWbwbwbw", ".oWbWbWb", "..oooooo"],
    "Rhino": [".......h", ".oo...hh", "oaAoooho", "obbbbbhh", "obbbbbbh", "o*bbbbbb", "obbbbbbb", "obbbbbbb", "obblllll",
              "oBblllll", ".oBBLLLL", "..oooooo"],
}
FULL = {}


def mirror(left):
    rows = []
    for l in left:
        r = "".join("b" if c == "*" else c for c in reversed(l))
        row = list(l + r)
        for i in range(8, 15):
            if row[i] == "b" and row[i + 1] == "o":
                row[i] = "B"
        rows.append("".join(row))
    return rows


def bodies():
    out = {k: mirror(v) for k, v in HALF.items()}
    out.update(FULL)
    for k, v in out.items():
        assert len(v) == 12 and all(len(r) == 16 for r in v), (k, [len(r) for r in v])
    return out


def lines():
    return {k: ' "%s": %s,' % (k, json.dumps(v)) for k, v in bodies().items()}


def apply(path="blip.pyw"):
    src = open(path).read().split("\n")
    start = next(i for i, l in enumerate(src) if l.startswith("REDRAW = {"))
    new = lines()
    for k, line in new.items():
        for i in range(start, len(src)):
            if src[i].startswith(' "%s": [' % k):
                src[i] = line
                break
        else:
            raise SystemExit("no REDRAW line for " + k)
    open(path, "w").write("\n".join(src))


def preview(out):
    from PIL import Image, ImageDraw
    s = open("go/data.js").read()
    d = json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))
    ks = list(bodies())
    S = 8
    img = Image.new("RGB", (len(ks) * 150, 2 * 125 + 20), (36, 32, 46))
    dr = ImageDraw.Draw(img)
    for n, (k, body) in enumerate(bodies().items()):
        pal = d["kinds"][k]["colors"][0]
        for row, b in enumerate([d["kinds"][k]["body"], body]):
            for y, line in enumerate(b):
                for x, ch in enumerate(line):
                    if ch == ".":
                        continue
                    c = pal.get(ch if ch != "*" else "l")
                    if ch == "*":
                        c = "#ffffff"
                    if ch.isupper() and ch.lower() in pal and ch not in pal:
                        h = pal[ch.lower()]
                        c = "#%02x%02x%02x" % tuple(int(int(h[i:i + 2], 16) * .78) for i in (1, 3, 5))
                    if not isinstance(c, str) or not c.startswith("#"):
                        c = "#ff00ff"
                    dr.rectangle([n * 150 + 11 + x * S, row * 125 + y * S + 6, n * 150 + 11 + x * S + S - 1, row * 125 + y * S + 6 + S - 1], fill=c)
            e = pal["e"]
            for ex in (4, 10):
                for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
                    dr.rectangle([n * 150 + 11 + (ex + dx) * S, row * 125 + (5 + dy) * S + 6, n * 150 + 11 + (ex + dx) * S + S - 1, row * 125 + (5 + dy) * S + 6 + S - 1], fill=e)
        dr.text((n * 150 + 40, 2 * 125), k, fill="white")
    img.save(out)


if __name__ == "__main__":
    if "--apply" in sys.argv:
        apply()
    elif "--preview" in sys.argv:
        preview(sys.argv[sys.argv.index("--preview") + 1])
    else:
        print("\n".join(lines().values()))
