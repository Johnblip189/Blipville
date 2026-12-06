"""Redo of the seven Founders (tools/concepts/founders.py): silhouettes that say their job.
    python3 tools/founders_redo.py --preview out.png     # contact sheet
    python3 tools/founders_redo.py --apply               # rewrite the bodies + colours in tools/concepts/founders.py
"""
import re, sys
sys.path.insert(0, "tools")
from redraw_cull import mirror

HALF = {
 "Firstlight": ["y..y.yy.", ".y.yy.y.", "..yooooo", ".oobbbbb", "obbbbbbb", "obvbbbbb", "obbbbbbb", "obpbbbbb", "oBbbbyyy", ".obbbyyl", ".oBBbbbv", "..ooBBBB"],
 "Hourglint": [".ccccccc", ".obbbbbb", ".obbbbbb", "..obbbbb", "..obbbbb", "..obbbbb", "..opbbbb", "....oobb", "....oooy", "...obbbb", ".obbyyyy", ".ccccccc"],
 "Spanglow": ["w...oooo", "..ooobbb", ".obbbbbb", "obbbbbbb", "obbwbbbb", "obbbbbbb", "obbbbbbb", "cobbbbbb", "ccobbbbb", "cccobbbb", ".ccooobb", "....oooo"],
 "Stonemantle": [".....ooo", "...oobww", "..obbbbw", ".obbbbbb", "obbbbbbb", "obbbbbbb", "obbbbbbb", "obbbbbbb", "orbbbbbb", ".orrbbbb", ".oBbrrbb", "..ooBBBB"],
 "Rimeveil": ["w.w.w.w.", ".w.w.w.w", "..ooooww", ".obbbbbb", "obbbbbbb", "obbbbbbb", "obbbbbbb", "obpbbbbb", "oBbbbbbb", "oBbBbbbb", "oBBBbbBb", "w.wBw.wB"],
}
FULL = {
 "Tidemantle": ["...cccccc.......", "..cwwwwwwc..cc..", ".cwwccccwwccwwc.", ".cwcobbbbbocwc..", "obcbbbbbbbbbbbBo", "obbbbbbbbbbbbbBo", "obbbbbbbbbbbbbBo", "obpbbbbbbbbbbpBo",
                 "cbbbbbbbbbbbbbBc", ".cbbbbbbbbbbbBc.", ".oBbbbbbbbbbBBo.", "..ooBBBBBBBBoo.."],
 "Duskmirror": ["gg.oo......oo.gg", "g.obbo....oBBog.", ".obbbbooooBBBBo.", "obbbbbbbkBBBBBBo", "obbbbbbbkBBBBBBo", "obbbbbbbkBBBBBBo", "obbbbbbkkBBBBBBo", "obpbbbbbkBBBBpBo",
                "obbbbbbkkBBBBBBo", ".obbbbbbkBBBBBo.", ".ooBbbbbkBBBBoo.", "..oooooookoooo.."],
}
COLORS = {
 "Firstlight": 'dict(name="Dawn",o="#1a1030",b="#fff4d8",l="#ffffff",p="#ffb8c0",y="#ffcf3a",v="#5a3a8a",e="#2a1a48")',
 "Hourglint": 'dict(name="Brass",o="#101c38",b="#4a78c8",l="#9ac0ff",c="#d8b040",w="#f4f0e0",k="#3a2a10",y="#ff9a3a",p="#ff9ab4",e="#0a1226")',
 "Spanglow": 'dict(name="Nebula",o="#140a30",b="#4a3a9a",l="#a88ae8",c="#ffd23a",w="#ffffff",p="#ff8ab4",e="#ffe27a")',
 "Duskmirror": 'dict(name="Reverse",o="#0c0818",b="#b8a8f0",B="#2a1a44",l="#d8d0ff",k="#d03a4a",g="#ffd23a",p="#ffd23a",e="#ff5a6a")',
 "Stonemantle": 'dict(name="Basalt",o="#1a0e0a",b="#7a6a62",l="#b8a8a0",w="#f4f0ec",r="#ff6a1a",p="#ff8a6a",e="#ffb83a")',
 "Tidemantle": 'dict(name="Deep",o="#06142a",b="#2a70d8",l="#8ac8ff",c="#58d8f0",w="#e8f8ff",p="#ff9ab4",e="#06101e")',
 "Rimeveil": 'dict(name="Glacial",o="#14284a",b="#a8d8f0",B="#6aa0c8",l="#eaf8ff",w="#ffffff",p="#ffb0d0",e="#0a1a38")',
}
def bodies():
    out = {k: mirror(v) for k, v in HALF.items()}; out.update(FULL)
    for k, v in out.items(): assert len(v) == 12 and all(len(r) == 16 for r in v), (k, [len(r) for r in v])
    return out
def apply(path="tools/concepts/founders.py"):
    s = open(path, encoding="utf-8").read()
    for k, b in bodies().items():
        i = s.index(f' "{k}": dict(')
        a = s.index("body=[", i); e = s.index("],\n", a) + 3
        rows = ",\n        ".join(repr(r) for r in b)
        s = s[:a] + "body=[" + rows + "],\n" + s[e:]
        c = s.index("colors=[", i); ce = s.index(")]),", c) + 4
        s = s[:c] + "colors=[" + COLORS[k] + "])," + s[ce:]
    open(path, "w", encoding="utf-8").write(s)
def preview(out):
    from PIL import Image, ImageDraw
    S = 8; bs = bodies(); img = Image.new("RGB", (len(bs) * 150, 150), (36, 32, 46)); dr = ImageDraw.Draw(img)
    hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    for n, (k, b) in enumerate(bs.items()):
        pal = dict(re.findall(r'(\w+)="(#[0-9a-f]{6})"', COLORS[k]))
        for y, row in enumerate(b):
            for x, ch in enumerate(row):
                if ch == ".": continue
                c = (255, 255, 255) if ch == "*" else hx(pal[ch]) if ch in pal else tuple(int(q * .78) for q in hx(pal[ch.lower()])) if ch.lower() in pal else (255, 0, 255)
                dr.rectangle([n * 150 + 11 + x * S, 6 + y * S, n * 150 + 11 + x * S + S - 1, 6 + y * S + S - 1], fill=c)
        for ex in (4, 10):
            for dx in (0, 1):
                for dy in (0, 1): dr.rectangle([n * 150 + 11 + (ex + dx) * S, 6 + (5 + dy) * S, n * 150 + 11 + (ex + dx) * S + S - 1, 6 + (5 + dy) * S + S - 1], fill=hx(pal["e"]))
        dr.text((n * 150 + 10, 126), k, fill="white")
    img.save(out)
if __name__ == "__main__":
    if "--apply" in sys.argv: apply()
    else: preview(sys.argv[sys.argv.index("--preview") + 1])
