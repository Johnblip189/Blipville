"""Draws the top-bar button icons (go/icons/px/*.png, 14x14) from small ASCII grids. Run: python3 tools/make_icons.py"""
import math, os
from PIL import Image
OUT = os.path.join(os.path.dirname(__file__), "..", "go", "icons", "px")
OL = (26, 20, 38, 255)
H = lambda s: (int(s[1:3], 16), int(s[3:5], 16), int(s[5:7], 16), 255)
ICONS = {
 "bag": (dict(b="#c07c3c", B="#7a4a22", y="#f0c878", s="#e8d8a8"), [
  "....bbbb....", "...bBBBBb...", "..bbBBBBbb..", ".bbbbbbbbbb.", ".bbbbbbbbbb.", ".bbyyyyyybb.",
  ".bbyyssyybb.", ".bbbyyyybbb.", ".bbbbbbbbbb.", ".bbbbbbbbbb.", ".BbbbbbbbbB.", "..BBBBBBBB.."]),
 "board": (dict(p="#b07a3a", w="#f6eedc", k="#8a8a98", c="#3aa85a", l="#b8b0a0"), [
  "....kkkk....", "...kkkkkk...", ".pppkkkkppp.", ".pwwwwwwwwp.", ".pwcllllwwp.", ".pwwwwwwwwp.",
  ".pwcllllwwp.", ".pwwwwwwwwp.", ".pwcllwwwwp.", ".pwwwwwwwwp.", ".pwwwwwwwwp.", ".pppppppppp."]),
 "me": (dict(h="#6a4a2a", s="#f2c8a0", e="#1a1426", t="#4a8ae0", T="#2e62b8"), [
  "....hhhh....", "...hhhhhh...", "...ssssss...", "...sesses...", "...ssssss...", "....ssss....",
  "..tttttttt..", ".tttttttttt.", ".tttttttttt.", ".ttTttttTtt.", "...TT..TT...", "...TT..TT..."]),
 "month": (dict(y="#ffd23a", r="#e03a22", w="#f6eedc", p="#ff8ac0", c="#c07c3c", C="#9a5c28", b="#6a3a1a"), [
  ".....yy.....", ".....rr.....", ".....ww.....", "..pppppppp..", ".pwpwpwpwpp.", ".pppppppppp.",
  ".cccccccccc.", ".cCcCcCcCcc.", ".cccccccccc.", ".bbbbbbbbbb.", ".bbbbbbbbbb.", "............"]),
 "pass": (dict(m="#8a6a3a", k="#2a2438", w="#f6eedc"), [
  ".m..........", ".mkkkkkkkkk.", ".mkkwwwwwkk.", ".mkwwwwwwwk.", ".mkwkwwkwwk.", ".mkwwwwwwwk.",
  ".mkkwwwwwkk.", ".mkkwkwkwkk.", ".mkkkkkkkkk.", ".m..........", ".m..........", ".m.........."]),
 "toxic": (dict(g="#7ad028", G="#4a9a1c", l="#c8f06a"), [
  ".....gg.....", ".....gg.....", "....glGg....", "....glGg....", "...gllGGg...", "..ggllGGGg..",
  "..glGGGGGg..", "..gGGGGGGg..", "..gGGGGGGg..", "...gGGGGg...", "....gggg....", "............"]),
 "sand": (dict(s="#e8c070", S="#c89a48", d="#b08040", D="#8a6030", l="#f6dca0"), [
  "............", "............", ".....ll.....", "....llss....", "...llsssS...", "..lssssssS..",
  ".lsssssssSS.", "lsssssssssSS", "dddddddddddd", "dDdDdDdDdDdD", "DDDDDDDDDDDD", "............"]),
 "advent": (dict(g="#2f9a4a", G="#1c6a32", y="#ffd23a", r="#e03a22", b="#6a3a1a"), [
  ".....yy.....", "....gyyg....", "....gggg....", "...gGgrGg...", "...gggggg...", "..gGgggyGg..",
  "..gggrgggg..", ".gggggggGgg.", ".gGgyggrggG.", "....bbbb....", "....bbbb....", "............"]),
 "look": (dict(y="#ffd23a", Y="#fff4b0", p="#ff8ac0"), [
  "....y.......", "....y.......", "...yYy......", ".yyyYyyy....", "...yYy......", "....y.......",
  "....y...p...", ".......pYp..", "......ppYpp.", ".......pYp..", "........p...", "............"]),
}
def gear():
    pal = (H("#aab4c8"), H("#7a869e"), H("#d8e0f0"))
    g = [[None] * 12 for _ in range(12)]
    for y in range(12):
        for x in range(12):
            dx, dy = x - 5.5, y - 5.5; d = math.hypot(dx, dy); a = math.degrees(math.atan2(dy, dx)) % 45
            tooth = d <= 5.7 and (a < 14 or a > 31) and d > 3.6
            if (d <= 4.5 or tooth) and d > 1.7: g[y][x] = pal[1] if x + y > 12 else (pal[2] if x + y < 8 and d > 2.4 else pal[0])
    return g
def nut():
    g = [[None] * 12 for _ in range(12)]
    for y in range(12):
        for x in range(12):
            dx, dy = x - 5.5, y - 5.5
            if abs(dy) <= 5.4 and abs(dx) * 0.866 + abs(dy) * 0.5 <= 4.9 and math.hypot(dx, dy) > 2.0:
                g[y][x] = H("#8a96ae") if x + y > 11 else (H("#e0e8f6") if x + y < 8 else H("#b4bfd4"))
    return g
def sun():
    g = [[None] * 12 for _ in range(12)]
    for y in range(12):
        for x in range(12):
            dx, dy = x - 5.5, y - 5.5; d = math.hypot(dx, dy); a = math.degrees(math.atan2(dy, dx)) % 45
            if d <= 3.3: g[y][x] = H("#fff4b0") if x + y < 10 else H("#ffd23a")
            elif 4.2 <= d <= 5.8 and (a < 9 or a > 36): g[y][x] = H("#ffd23a")
    return g
def render(name, g):
    im = Image.new("RGBA", (14, 14), (0, 0, 0, 0))
    for y in range(12):
        for x in range(12):
            if g[y][x]: im.putpixel((x + 1, y + 1), g[y][x])
    px = im.load(); out = [(x, y) for y in range(14) for x in range(14) if px[x, y][3] == 0 and any(0 <= x + dx < 14 and 0 <= y + dy < 14 and px[x + dx, y + dy][3] and px[x + dx, y + dy] != OL for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in out: px[x, y] = OL
    im.save(os.path.join(OUT, name + ".png"))
for n, (pal, rows) in ICONS.items():
    assert all(len(r) == 12 for r in rows) and len(rows) == 12, (n, [len(r) for r in rows])
    render(n, [[H(pal[c]) if c in pal else None for c in r] for r in rows])
render("workshop", gear()); render("metal", nut()); render("light", sun())
print("icons drawn")
