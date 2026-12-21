# 🤖 Make a custom Blip with an AI

You don't have to draw pixel by pixel. Ask any AI chat to design your Blip, then paste its answer into the game.

## In the game (phone, laptop, browser)

1. Open the **Zoo → Custom 🎨** tab → **Make a Blip** → **🤖 Build with AI**.
2. Tap **Copy the AI prompt**, paste it into an AI chat, and add your idea at the end.
3. Paste the AI's answer into the box and tap **Fill in the maker**.
4. Tweak anything you like, tick the guidelines box, and make it. (Anything the AI gets wrong, like a move that hits too hard, is fixed for you.)

## The grey template picture

`docs/blip-template.png` is a greyed-out Blip on a 16x12 grid with every letter explained, `docs/blip-template-clean.png` is the same Blip as a plain 16x12 picture
(scaled up), and `docs/blip-template.txt` is its rows as text. Give any of them to an AI and say "recolour and redesign this Blip, keep the 16x12 grid and the eyes".

## The template (for people and AIs)

A custom Blip is one JSON object:

```json
{
  "name": "Puddle Cloud",
  "tier": "Animal",
  "rows": [
    "................",
    "....oooooooo....",
    "...obbbbbbbbo...",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    "..ob**bbbb**bo..",
    "..ob**bbbb**bo..",
    "..obbbbllbbbbo..",
    "..obbllllllbbo..",
    "..oBbbbbbbbbBo..",
    "...oBBBBBBBBo...",
    "....oooooooo...."
  ],
  "pal": { "o": "#223355", "b": "#8ec5ff", "B": "#5a8ad0", "l": "#e6f3ff", "*": "#102040" },
  "moves": [
    { "name": "Drizzle", "type": "splash", "dmg": 14, "acc": 95, "fast": false, "heal": 0 },
    { "name": "Nap", "type": "splash", "dmg": 0, "acc": 100, "fast": false, "heal": 30 }
  ]
}
```

- **name:** 2-12 letters, numbers or spaces. It can't match an existing Blip.
- **tier:** `Critter`, `Animal`, `Rare`, `Cryptid`, `Kaiju`, `Ghost` or `Legend` (higher tiers cost more 💖).
- **rows:** exactly 12 strings of exactly 16 characters.
  - `.` see-through · `o` outline · `b` body · `B` shade · `l` light (belly, highlights) · `p` cheeks · `k` dark detail · `w` white · `r` red · `*` eye colour
  - Put a 2×2 block of `*` for each eye at rows 5-6, columns 4-5 and 10-11, and keep the area around the eyes plain.
- **pal:** a `#rrggbb` hex colour for each letter you used (`*` is the eye colour).
- **moves:** up to 4, with at least one attack. Attacks do 1-25 damage (fast moves 1-15), accuracy is 50-100. A heal move has `heal` 10-35 and `dmg` 0.
  - **type:** `spark`, `splash`, `sprout`, `volt`, `stone`, `gust`, `frost`, `sweet`, `phantom`, `cosmic`, `metal`, `toxic`, `light` or `sand`.

### Tips for a good-looking Blip

AIs tend to draw a plain round blob unless you tell them otherwise. The in-game prompt already asks for these, and you can add them to your own prompt too:

1. Give it a clear **silhouette**: ears, horns, a crest, wings, a tail or tentacles sticking out past the round body.
2. **Shade** it: `B` along the bottom and right edges, `l` for a lighter belly or muzzle, plus 2-3 small details (stripes, spots, a gem, a scarf).
3. Choose colours that suit the idea, with an outline darker than the body (not plain black).
4. Keep the eye area plain so the eyes read clearly.
5. Show the AI a good example. A fox with the right shading is built into the in-game prompt.

### Guidelines

Keep it friendly and make it your own: no copyrighted or trademarked characters, no real people, and nothing hateful, sexual or gory. Every Blip is looked at by a person before anyone else can see it.

## On the desktop app

Right-click a pet → **🤖 Build a Blip with AI…**. Copy the prompt, paste it into any AI chat with your idea, then paste the answer back and press **Add my Blip**. It joins your town and is saved to your `my_blips.json`. (This needs the desktop app version that has the menu item.)

You can also edit the `my_blips.json` file yourself. See **Your own custom Blips** in the [README](../README.md#your-own-custom-blips-). An AI can write that file too: tell it to follow the `my_blips.json` format from the README (a `"blips"` list with `name`, `eyes`, `lines`, a 12 × 16 `body`, and `colors`).
