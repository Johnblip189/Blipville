"""Overdrive: the twisted look any awakened Blip can fall into (phase 1 Surge, 2 Rampage, 3 Unbound).
twist(body, palette, phase) -> (body, palette, feet) works on ANY 16x12 body, so new awakenable Blips get it for free.
Palette keys '1' (tooth white) and '2' (mouth dark) are added for the teeth row."""

def _hx(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def _fmt(c): return "#%02x%02x%02x" % tuple(max(0, min(255, int(v))) for v in c)
def _mix(h, to, k): a, b = _hx(h), _hx(to); return _fmt(tuple(a[i] + (b[i] - a[i]) * k for i in range(3)))

LOOK = {  # phase: (mix toward crimson, darken, eye colour, spike every n, spike height, teeth, outline)
    1: (0.22, 0.88, "#ff3a3a", 4, 1, False, None),
    2: (0.42, 0.78, "#ffe23a", 2, 1, True, "#1a0408"),
    3: (0.62, 0.62, "#ffe23a", 2, 2, True, "#1a0408"),
}
FEET3 = {"stand": "..oo..oo..oo..oo", "walk1": ".oo..oo..oo..oo.", "walk2": "..oo.oo..oo.oo..", "air": "..o..o....o..o.."}

# The seven sins: (colour the Blip bleeds toward, eye colour, motif pixels (dx from centre, y, colour) drawn above/around the head)
SINS = {
    "wrath":    ("#c8200c", "#ffe23a", [(-5, 0, "#ff6a1a"), (-1, 0, "#ff6a1a"), (3, 0, "#ff6a1a"), (5, 0, "#ff6a1a"), (-3, 1, "#ffd23a"), (1, 1, "#ffd23a")]),   # flames
    "pride":    ("#6a2aa8", "#ffe23a", [(-3, 0, "#ffd23a"), (-1, 0, "#ffd23a"), (1, 0, "#ffd23a"), (3, 0, "#ffd23a"), (-3, 1, "#ffd23a"), (-2, 1, "#ffd23a"), (-1, 1, "#ffd23a"), (0, 1, "#ffd23a"), (1, 1, "#ffd23a"), (2, 1, "#ffd23a")]),   # crown
    "greed":    ("#b89010", "#fff27a", [(-6, 2, "#ffd23a"), (-6, 3, "#ffd23a"), (6, 2, "#ffd23a"), (6, 3, "#ffd23a"), (-6, 5, "#ffd23a"), (6, 5, "#ffd23a")]),   # coins
    "envy":     ("#2a8a3a", "#9aff5a", [(-4, 6, "#6aff7a"), (3, 6, "#6aff7a"), (-4, 7, "#6aff7a"), (3, 7, "#6aff7a")]),                                      # green tears
    "sloth":    ("#4a5a8a", "#cfd8ff", [(-4, 5, "#2a3050"), (-3, 5, "#2a3050"), (2, 5, "#2a3050"), (3, 5, "#2a3050")]),                                     # heavy eyelids
    "gluttony": ("#c8661a", "#ffd23a", [(-7, 8, "#ff9a3a"), (-7, 9, "#ff9a3a"), (6, 8, "#ff9a3a"), (6, 9, "#ff9a3a")]),                                     # belly bulges
    "lust":     ("#c82a7a", "#ff9ad8", [(-5, 0, "#ff5ab8"), (-4, 1, "#ff5ab8"), (4, 0, "#ff5ab8"), (3, 1, "#ff5ab8"), (-5, 1, "#ff9ad8"), (4, 1, "#ff9ad8")]),   # hearts
}

def twist(body, pal, phase, feet=None, sin=None):
    mixk, dark, eye, every, height, teeth, outline = LOOK[phase]
    g = [list(r) for r in body]
    H, W = len(g), len(g[0])
    for h in range(1, height + 1):                      # jagged spikes: grow upward off the top edge of each column
        for x in range(W):
            if (x + h) % every:
                continue
            tops = [y for y in range(H) if g[y][x] != "."]
            if not tops:
                continue
            y = tops[0] - h
            if y >= 0 and g[y][x] == ".":
                g[y][x] = "o"
    if teeth:                                           # a row of teeth across the lower face
        row = 8
        for x in range(3, 13):
            if g[row][x] not in ".o":
                g[row][x] = "1" if x % 2 else "2"
    new = {}
    for k, v in pal.items():
        if isinstance(v, str) and v.startswith("#"):
            c = _mix(v, SINS[sin][0] if sin else "#7a0c1c", mixk)
            c = _fmt(tuple(x * dark for x in _hx(c)))
            new[k] = c
        else:
            new[k] = v
    new["e"] = SINS[sin][1] if sin and phase > 1 else eye
    new["1"], new["2"] = "#fff4e8", "#12040a"
    if sin:                                              # the sin's own SHAPE changes: horns, crown, extra eyes, droop, bulk, lashes...
        pool = iter("3456789#$%&+=<>?@!~^")
        keys = {}
        def put(x, y, col, over=True):
            if not (0 <= x < W and 0 <= y < H) or (g[y][x] != "." and not over):
                return
            if col not in keys:
                keys[col] = next(pool)
                new[keys[col]] = col
            g[y][x] = keys[col]
        def has(x, y): return 0 <= x < W and 0 <= y < H and g[y][x] != "."
        sinc, eyec, _m = SINS[sin]
        if sin == "wrath":                               # horns, flames, a furious slanted brow
            for x, y, c in [(3, 1, "#2a0a08"), (2, 0, "#2a0a08"), (1, 0, "#ff6a1a"), (12, 1, "#2a0a08"), (13, 0, "#2a0a08"), (14, 0, "#ff6a1a"), (6, 0, "#ff6a1a"), (7, 0, "#ffd23a"), (8, 0, "#ffd23a"), (9, 0, "#ff6a1a")]:
                put(x, y, c)
            for x, y in [(3, 4), (4, 4), (5, 4), (6, 5), (12, 4), (11, 4), (10, 4), (9, 5)]:
                if has(x, y): put(x, y, "#1a0408")
        elif sin == "pride":                             # a tall crown, a gold chest plate, chin held high
            for x in range(4, 12): put(x, 0, "#ffd23a", over=False)
            for x in (4, 6, 8, 10): put(x, 0, "#ffd23a")
            for x in (4, 5, 6, 7, 8, 9, 10, 11): put(x, 1, "#ffd23a", over=False)
            for x, y in [(6, 9), (7, 9), (8, 9), (9, 9), (7, 10), (8, 10)]:
                if has(x, y): put(x, y, "#ffd23a")
        elif sin == "greed":                             # gold-ringed eyes, gold teeth, coins heaped at the feet
            for x, y in [(3, 5), (3, 6), (6, 5), (6, 6), (9, 5), (9, 6), (12, 5), (12, 6), (4, 7), (5, 7), (10, 7), (11, 7)]:
                if has(x, y): put(x, y, "#ffd23a")
            new["1"] = "#ffd23a"
            for x, y in [(0, 10), (1, 10), (1, 11), (2, 11), (13, 11), (14, 11), (14, 10), (15, 10)]: put(x, y, "#ffe066", over=False)
        elif sin == "envy":                              # a crowd of watching eyes and green tears
            for x, y in [(3, 3), (5, 3), (7, 3), (8, 3), (10, 3), (12, 3), (6, 2), (9, 2)]:
                if has(x, y): put(x, y, "#b8ff6a")
            for x, y in [(4, 7), (4, 8), (11, 7), (11, 8)]:
                if has(x, y): put(x, y, "#6aff7a")
        elif sin == "sloth":                             # heavy lids, eye bags, drooping sides, a floating Z
            for x, y in [(4, 5), (5, 5), (10, 5), (11, 5)]:
                put(x, y, "#10142a")
            for x, y in [(4, 7), (5, 7), (10, 7), (11, 7)]:
                if has(x, y): put(x, y, "#3a2a58")
            for x, y in [(1, 6), (1, 7), (2, 8), (14, 6), (14, 7), (13, 8)]:
                put(x, y, "#2a3050", over=False)
            for x, y in [(13, 0), (14, 0), (14, 1), (13, 2), (14, 2)]: put(x, y, "#cfd8ff", over=False)
        elif sin == "gluttony":                          # a swollen belly, a huge double row of teeth, drool
            for y in range(6, 11):
                put(0, y, "#3a1a04", over=False); put(15, y, "#3a1a04", over=False)
            for x in range(3, 13):
                if g[9][x] not in ".o": g[9][x] = "2" if x % 2 else "1"
            for x, y in [(7, 10), (7, 11), (8, 10)]: put(x, y, "#9ad8ff", over=False)
        elif sin == "lust":                              # long lashes, little horns, floating hearts and flushed cheeks
            for x, y in [(3, 4), (3, 5), (12, 4), (12, 5), (6, 4), (9, 4)]: put(x, y, "#1a0408")
            for x, y in [(2, 0), (3, 1), (13, 1), (14, 0)]: put(x, y, "#ff5ab8")
            for x, y in [(0, 1), (2, 1), (0, 2), (1, 2), (2, 2), (1, 3), (13, 1), (15, 1), (13, 2), (14, 2), (15, 2), (14, 3)]: put(x, y, "#ff5ab8", over=False)   # hearts floating at the sides
            for x, y in [(3, 7), (12, 7)]:
                if has(x, y): put(x, y, "#ff9ad8")                                                                                                   # flushed cheeks
    return ["".join(r) for r in g], new, (FEET3 if phase == 3 else feet)

if __name__ == "__main__":
    import json, sys
    from PIL import Image, ImageDraw
    s = open("go/data.js").read(); d = json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))
    names = sys.argv[2:] or ["Elder Dragon", "Solar Phoenix", "Nine-Tail Kitsune"]
    S = 9; W = 16 * S + 30; img = Image.new("RGB", (W * 4, len(names) * (13 * S + 34)), (36, 32, 46)); dr = ImageDraw.Draw(img)
    for r, nm in enumerate(names):
        k = d["kinds"][nm]; pal0 = k["colors"][0]
        for c, ph in enumerate((0, 1, 2, 3)):
            body, pal, feet = (k["body"], pal0, k["feet"]) if ph == 0 else twist(k["body"], pal0, ph, k["feet"])
            x0, y0 = c * W + 15, r * (13 * S + 34) + 6
            def col(ch):
                if ch == "*": return (255, 255, 255)
                v = pal.get(ch)
                if v is None and ch.isupper() and ch.lower() in pal: return tuple(int(x * .78) for x in _hx(pal[ch.lower()]))
                return _hx(v) if isinstance(v, str) and v.startswith("#") else (255, 0, 255)
            for y, line in enumerate(body):
                for x, ch in enumerate(line):
                    if ch != ".": dr.rectangle([x0 + x * S, y0 + y * S, x0 + x * S + S - 1, y0 + y * S + S - 1], fill=col(ch))
            ft = feet if isinstance(feet, dict) else None
            if ft:
                for x, ch in enumerate(ft["stand"]):
                    if ch != ".": dr.rectangle([x0 + x * S, y0 + 12 * S, x0 + x * S + S - 1, y0 + 12 * S + S - 1], fill=_hx(pal.get("f", pal["o"])))
            for ex in (4, 10):
                for dx in (0, 1):
                    for dy in (0, 1): dr.rectangle([x0 + (ex + dx) * S, y0 + (5 + dy) * S, x0 + (ex + dx) * S + S - 1, y0 + (5 + dy) * S + S - 1], fill=_hx(pal["e"]))
            dr.text((x0, y0 + 13 * S + 4), nm if ph == 0 else f"phase {ph}", fill="white")
    img.save("/tmp/claude-0/-home-user/90f3f5ad-00d3-5e45-bd3b-b36bfbbdf16f/scratchpad/overdrive_phases.png")
