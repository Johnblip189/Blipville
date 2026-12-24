#!/usr/bin/env python3
"""Make a Minecraft Figura avatar out of a Blip's real pixel art.  usage: python3 tools/make_figura.py Bun OUTDIR"""
import base64, json, os, struct, sys, uuid, zlib

kind, out = sys.argv[1], sys.argv[2]
src = open(os.path.join(os.path.dirname(__file__), "..", "go", "data.js")).read()
KINDS = json.loads(src[src.index("{"):src.rindex("}") + 1])["kinds"]
cabin = open(os.path.join(os.path.dirname(__file__), "..", "frontiers", "cabin.js")).read()     # PumpkinHare + WitchSheep live here
KINDS.update(json.JSONDecoder().raw_decode(cabin, cabin.index("K = {") + 4)[0])
K = KINDS[kind]
P = K["colors"][0]
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
mix = lambda a, b, f: tuple(round(x * (1 - f) + y * f) for x, y in zip(a, b))
COL = {"o": rgb(P["o"]), "b": rgb(P["b"]), "l": rgb(P["l"]), "p": rgb(P["p"]), "B": mix(rgb(P["b"]), (0, 0, 0), .25),
       "*": mix(rgb(P["b"]), (255, 255, 255), .5), "k": (27, 20, 36), "w": (255, 255, 255), "r": (208, 58, 58),
       "eye": rgb(P["e"]), "shine": (255, 255, 255)}
for c in ("B", "k", "w", "r"):              # a Blip with its own colour for these keeps it
    if c in P: COL[c] = rgb(P[c])
names = list(COL)

def png(w, h, px):  # px(x, y) -> (r, g, b, a)
    raw = b"".join(b"\0" + b"".join(bytes(px(x, y)) for x in range(w)) for y in range(h))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")

def swatch(x, y):
    i = y // 4 * 8 + x // 4
    return COL[names[i]] + (255,) if i < len(names) else (0, 0, 0, 0)

rows = [r for r in K["body"]] + [K["feet"]["stand"]]
for y in (K["eyes"], K["eyes"] + 1):          # art that already draws its eyes: clear them, so blinking works
    rows[y] = "".join("b" if (i in (4, 5, 10, 11) and ch in "*w") else ch for i, ch in enumerate(rows[y]))
H, W, S = len(rows), 16, 1.25            # S = model units per sprite pixel (32 units = 2 blocks)
filled = lambda x, y: 0 <= y < H and 0 <= x < W and rows[y][x] != "."
def depth(x, y):                          # thicker in the middle, like the 3D Blips in Frontiers
    if y == H - 1: return 3
    d = 1
    while d < 6 and all(filled(x + dx * d, y + dy * d) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): d += 1
    return max(3, min(8, round(d * 1.5) + 2))

uid = lambda: str(uuid.uuid4())
elements = []
def cube(x, y, z0, z1, colour, hide=(), back=None):   # sprite column x, row y. The front of a Minecraft model is -Z, so column 0 is at +X
    x1 = (W / 2 - x) * S; x0 = x1 - S; y0 = (H - y - 1) * S; y1 = y0 + S
    i = names.index(colour); u, v = i % 8 * 4 + 1, i // 8 * 4 + 1
    faces = {f: ({"uv": [0, 0, 0, 0], "texture": None} if f in hide else {"uv": [u, v, u + 2, v + 2], "texture": 0}) for f in ("north", "east", "south", "west", "up", "down")}
    if back and "south" not in hide:            # belly and cheeks are on the front only
        j = names.index(back); bu, bv = j % 8 * 4 + 1, j // 8 * 4 + 1; faces["south"] = {"uv": [bu, bv, bu + 2, bv + 2], "texture": 0}
    e = {"name": f"{colour}_{x}_{y}", "from": [x0, y0, z0 * S], "to": [x1, y1, z1 * S], "origin": [0, 0, 0], "uuid": uid(), "type": "cube", "box_uv": False, "faces": faces}
    elements.append(e); return e["uuid"]

def group(name, origin, children): return {"name": name, "origin": origin, "uuid": uid(), "visibility": True, "export": True, "children": children}

parts = {n: [] for n in ("Body", "EarL", "EarR", "FootL", "FootR")}
for y in range(H):
    for x in range(W):
        if not filled(x, y): continue
        n = depth(x, y)
        part = ("FootL" if x < 8 else "FootR") if y == H - 1 else ("EarL" if x < 8 else "EarR") if y < 4 else "Body"
        hide = []
        # a side face is hidden only when the neighbour is in the same moving part and at least as deep
        same = lambda xx, yy: filled(xx, yy) and depth(xx, yy) >= n and (yy < 4) == (y < 4) and (yy == H - 1) == (y == H - 1)
        if same(x - 1, y): hide.append("east")     # column x-1 is on the +X side
        if same(x + 1, y): hide.append("west")
        if same(x, y - 1): hide.append("up")
        if same(x, y + 1): hide.append("down")
        ch = rows[y][x]
        parts[part].append(cube(x, y, -min(n, 5) / 2, n / 2, ch if ch in COL else "b", hide, "b" if ch not in "obB" else None))

# the eyes: a 2x2 block at columns 4-5 and 10-11, one shine pixel top-left, sitting just in front of the face
er = K["eyes"]
eyes, lids = [], []
for sx in (4, 10):
    for a in range(2):
        for dy in range(2):
            front = -min(depth(sx + a, er + dy), 5) / 2
            eyes.append(cube(sx + a, er + dy, front - 0.15, front, "shine" if a == 0 and dy == 0 else "eye", ("south",)))
        front = -min(depth(sx + a, er + 1), 5) / 2
        lids.append(cube(sx + a, er + 1, front - 0.15, front, "o", ("south",)))

ear = lambda ids, sign: group(ids, [sign * 4 * S, (H - 4) * S, 0], parts[ids])
root = group("Bun" if kind == "Bun" else "Blip", [0, 0, 0], [
    group("Torso", [0, S, 0], parts["Body"] + [group("Eyes", [0, 0, 0], eyes), group("Lids", [0, 0, 0], lids), ear("EarL", 1), ear("EarR", -1)]),
    group("FootL", [4 * S, S, 0], parts["FootL"]), group("FootR", [-4 * S, S, 0], parts["FootR"])])

tex = png(32, 32, swatch)
model = {"meta": {"format_version": "4.5", "model_format": "free", "box_uv": False}, "name": kind, "resolution": {"width": 32, "height": 32},
         "elements": elements, "outliner": [root],
         "textures": [{"name": "palette.png", "id": "0", "uuid": uid(), "width": 32, "height": 32, "uv_width": 32, "uv_height": 32,
                       "source": "data:image/png;base64," + base64.b64encode(tex).decode()}]}

lua = '''-- Blipville %(kind)s: you turn into the Blip
vanilla_model.PLAYER:setVisible(false)
vanilla_model.ARMOR:setVisible(false)
vanilla_model.ELYTRA:setVisible(false)

local blip = models.model.%(root)s
local torso = blip.Torso
local ticks, step, lastStep, amount, lastAmount = 0, 0, 0, 0, 0

function events.tick()
  ticks = ticks + 1
  local speed = player:getVelocity().x_z:length()
  lastStep, lastAmount = step, amount
  amount = amount + (math.min(speed * 5, 1) - amount) * 0.4
  step = step + 0.6 * math.min(speed * 5, 1.4)
  -- blink every few seconds, and keep the eyes shut while sleeping
  local shut = ticks %% 90 < 4 or player:getPose() == "SLEEPING"
  torso.Eyes:setVisible(not shut)
  torso.Lids:setVisible(shut)
end

function events.render(delta)
  local s = math.lerp(lastStep, step, delta)
  local a = math.lerp(lastAmount, amount, delta)
  local t = ticks + delta
  local hop = math.abs(math.sin(s)) * 3 * a
  local breathe = math.sin(t * 0.1) * 0.02
  torso:setPos(0, hop, 0)
  blip.FootL:setPos(0, math.max(0, math.sin(s)) * 2.5 * a, 0)
  blip.FootR:setPos(0, math.max(0, -math.sin(s)) * 2.5 * a, 0)
  if player:isCrouching() then blip:setScale(1.1, 0.75, 1.1) else blip:setScale(1, 1, 1) end
  torso:setScale(1 - breathe, 1 + breathe, 1 - breathe)
  -- ears flop back when you run and bounce as you hop
  local flop = -math.cos(s * 2) * 8 * a + math.sin(t * 0.07) * 3
  torso.EarL:setRot(a * 18 + flop, 0, 0)
  torso.EarR:setRot(a * 18 + flop, 0, 0)
end
''' % {"kind": kind, "root": root["name"]}

os.makedirs(out, exist_ok=True)
json.dump(model, open(os.path.join(out, "model.bbmodel"), "w"))
open(os.path.join(out, "script.lua"), "w").write(lua)
json.dump({"name": f"Blipville {kind}", "description": f"Turn into a {kind} from Blipville.", "authors": ["Blipville"], "version": "0.1.0"}, open(os.path.join(out, "avatar.json"), "w"), indent=2)

def icon(x, y):                            # 64x64 picture for the avatar list
    c, r = x // 4, (y - 6) // 4
    if not filled(c, r): return (0, 0, 0, 0)
    for sx in (4, 10):
        if sx <= c < sx + 2 and er <= r < er + 2: return (COL["shine"] if c == sx and r == er else COL["eye"]) + (255,)
    ch = rows[r][c]; return COL.get(ch, COL["b"]) + (255,)
open(os.path.join(out, "avatar.png"), "wb").write(png(64, 64, icon))
print(len(elements), "cubes")
