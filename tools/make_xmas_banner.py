#!/usr/bin/env python3
"""Makes docs/banner-christmas.png from docs/banner.png: lights, snow, snowflakes and Santa hats on the Blips. Re-run after the banner changes."""
import os, random
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im = Image.open(os.path.join(R, "docs", "banner.png")).convert("RGB"); W, H = im.size
rnd = random.Random(7)
def block(x, y, w, h, c):
    for yy in range(max(0, y), min(H, y + h)):
        for xx in range(max(0, x), min(W, x + w)): im.putpixel((xx, yy), c)
# snow on the ground (bumpy top edge)
GROUND = 562
for x in range(0, W, 6):
    bump = 6 + (rnd.randint(0, 2) * 6 if (x // 6) % 3 else 0)
    block(x, GROUND - bump + 6, 6, bump + 2, (246, 249, 255))
    block(x, GROUND + 2, 6, 6, (206, 222, 244))
# falling snowflakes (not on the text lines)
for _ in range(70):
    x, y = rnd.randint(8, W - 14), rnd.randint(40, GROUND - 30)
    if 70 < x < 660 and 280 < y < 420: continue
    s = rnd.choice([4, 4, 6, 8]); c = rnd.choice([(255, 255, 255), (214, 230, 255)])
    block(x, y, s, s, c)
    if s == 8: block(x - 4, y + 2, 4, 4, c); block(x + 8, y + 2, 4, 4, c); block(x + 2, y - 4, 4, 4, c); block(x + 2, y + 8, 4, 4, c)
# Santa hats: (left, right, top of the head)
HAT = ["......ww..", ".....rrrr.", "....rrrrrr", "...RrrrrrR", "..RRrrrrrr", "wwwwwwwwww"]
COL = {"r": (214, 40, 52), "R": (150, 22, 38), "w": (250, 250, 255)}
def hat(cx, top, u=6):
    x0, y0 = cx - 5 * u, top - 5 * u
    for r, row in enumerate(HAT):
        for c, ch in enumerate(row):
            if ch != ".": block(x0 + c * u, y0 + r * u, u, u, COL[ch])
dark = lambda p: p[0] < 75 and p[1] < 75 and p[2] < 85
def top_of(a, b):
    return min(y for x in range(a, b) for y in range(280, 556) if dark(im.getpixel((x, y))))
for (a, b), drop in [((612, 770), 12), ((786, 930), 6), ((946, 1124), 16), ((1128, 1272), 12)]:     # drop: how far the hat sits below the highest outline pixel (ears, horns)
    hat((a + b) // 2 - 10, top_of(a, b) + drop)
# string of lights along the top
import math
pts = []
for x in range(0, W, 2):
    y = 14 + int(10 * math.sin(x / 64.0))
    block(x, y, 2, 3, (38, 30, 58))
BULB = [(255, 70, 70), (255, 214, 90), (90, 220, 120), (90, 170, 255)]
for i, x in enumerate(range(20, W, 64)):
    y = 14 + int(10 * math.sin(x / 64.0)); c = BULB[i % 4]
    block(x - 3, y + 3, 6, 4, (38, 30, 58)); block(x - 5, y + 7, 10, 12, c); block(x - 3, y + 9, 3, 4, (255, 255, 255))
im.save(os.path.join(R, "docs", "banner-christmas.png"), optimize=True); print("wrote docs/banner-christmas.png")
