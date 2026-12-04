/* Sintrigger forms: the twisted look any awakened Blip can fall into. Port of tools/overdrive.py (keep the two in step).
   Phase 1 Surge (generic twist), 2 Rampage (the sin shows), 3 Unbound (permanent). window.BlipSin.twist(body, pal, phase, feet, sin) -> {body, pal, feet} */
(function () {
  "use strict";
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const fmt = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.floor(v))).toString(16).padStart(2, "0")).join("");
  const mix = (h, to, k) => { const a = hx(h), b = hx(to); return fmt(a.map((v, i) => v + (b[i] - v) * k)); };
  const LOOK = { 1: [0.22, 0.88, "#ff3a3a", 4, 1, false], 2: [0.42, 0.78, "#ffe23a", 2, 1, true], 3: [0.62, 0.62, "#ffe23a", 2, 2, true] };
  const FEET3 = { stand: "..oo..oo..oo..oo", walk1: ".oo..oo..oo..oo.", walk2: "..oo.oo..oo.oo..", air: "..o..o....o..o.." };
  const SINS = { wrath: ["#c8200c", "#ffe23a"], pride: ["#6a2aa8", "#ffe23a"], greed: ["#b89010", "#fff27a"], envy: ["#2a8a3a", "#9aff5a"],
    sloth: ["#4a5a8a", "#cfd8ff"], gluttony: ["#c8661a", "#ffd23a"], lust: ["#c82a7a", "#ff9ad8"] };
  const NAMES = ["wrath", "pride", "greed", "envy", "sloth", "gluttony", "lust"];
  const PHASE_NAMES = ["", "Surge", "Rampage", "Unbound"];
  const SHAPES = {                                             // [x, y, colour, "over"|"under"|"if" (only where the body is)]
    wrath: [[3, 1, "#2a0a08"], [2, 0, "#2a0a08"], [1, 0, "#ff6a1a"], [12, 1, "#2a0a08"], [13, 0, "#2a0a08"], [14, 0, "#ff6a1a"], [6, 0, "#ff6a1a"], [7, 0, "#ffd23a"], [8, 0, "#ffd23a"], [9, 0, "#ff6a1a"],
      ...[[3, 4], [4, 4], [5, 4], [6, 5], [12, 4], [11, 4], [10, 4], [9, 5]].map(([x, y]) => [x, y, "#1a0408", "if"])],
    pride: [...[4, 5, 6, 7, 8, 9, 10, 11].map((x) => [x, 0, "#ffd23a", "under"]), ...[4, 6, 8, 10].map((x) => [x, 0, "#ffd23a"]), ...[4, 5, 6, 7, 8, 9, 10, 11].map((x) => [x, 1, "#ffd23a", "under"]),
      ...[[6, 9], [7, 9], [8, 9], [9, 9], [7, 10], [8, 10]].map(([x, y]) => [x, y, "#ffd23a", "if"])],
    greed: [...[[3, 5], [3, 6], [6, 5], [6, 6], [9, 5], [9, 6], [12, 5], [12, 6], [4, 7], [5, 7], [10, 7], [11, 7]].map(([x, y]) => [x, y, "#ffd23a", "if"]),
      ...[[0, 10], [1, 10], [1, 11], [2, 11], [13, 11], [14, 11], [14, 10], [15, 10]].map(([x, y]) => [x, y, "#ffe066", "under"])],
    envy: [...[[3, 3], [5, 3], [7, 3], [8, 3], [10, 3], [12, 3], [6, 2], [9, 2]].map(([x, y]) => [x, y, "#b8ff6a", "if"]), ...[[4, 7], [4, 8], [11, 7], [11, 8]].map(([x, y]) => [x, y, "#6aff7a", "if"])],
    sloth: [...[[4, 5], [5, 5], [10, 5], [11, 5]].map(([x, y]) => [x, y, "#10142a"]), ...[[4, 7], [5, 7], [10, 7], [11, 7]].map(([x, y]) => [x, y, "#3a2a58", "if"]),
      ...[[1, 6], [1, 7], [2, 8], [14, 6], [14, 7], [13, 8]].map(([x, y]) => [x, y, "#2a3050", "under"]), ...[[13, 0], [14, 0], [14, 1], [13, 2], [14, 2]].map(([x, y]) => [x, y, "#cfd8ff", "under"])],
    gluttony: [...[6, 7, 8, 9, 10].flatMap((y) => [[0, y, "#3a1a04", "under"], [15, y, "#3a1a04", "under"]]), ...[[7, 10], [7, 11], [8, 10]].map(([x, y]) => [x, y, "#9ad8ff", "under"])],
    lust: [...[[3, 4], [3, 5], [12, 4], [12, 5], [6, 4], [9, 4]].map(([x, y]) => [x, y, "#1a0408"]), ...[[2, 0], [3, 1], [13, 1], [14, 0]].map(([x, y]) => [x, y, "#ff5ab8"]),
      ...[[0, 1], [2, 1], [0, 2], [1, 2], [2, 2], [1, 3], [13, 1], [15, 1], [13, 2], [14, 2], [15, 2], [14, 3]].map(([x, y]) => [x, y, "#ff5ab8", "under"]),   // little hearts floating at the sides
      ...[[3, 7], [12, 7]].map(([x, y]) => [x, y, "#ff9ad8", "if"])],   // flushed cheeks
  };
  function twist(body, pal, phase, feet, sin, sin2) {
    const [mixk, dark, eye, every, height, teeth] = LOOK[phase];
    if (phase < 2) { sin = null; sin2 = null; }
    if (sin2 === sin || !SINS[sin2]) sin2 = null;                                   // the sin stays hidden until phase 2
    const g = body.map((r) => r.split(""));
    const H = g.length, W = g[0].length;
    for (let h = 1; h <= height; h++) for (let x = 0; x < W; x++) {
      if ((x + h) % every) continue;
      let top = -1; for (let y = 0; y < H; y++) if (g[y][x] !== ".") { top = y; break; }
      if (top < 0) continue;
      const y = top - h; if (y >= 0 && g[y][x] === ".") g[y][x] = "o";
    }
    if (teeth) for (let x = 3; x < 13; x++) if (!".o".includes(g[8][x])) g[8][x] = x % 2 ? "1" : "2";
    const np = {};
    for (const [k, v] of Object.entries(pal)) np[k] = typeof v === "string" && v[0] === "#" ? fmt(hx(mix(v, sin ? (sin2 ? mix(SINS[sin][0], SINS[sin2][0], 0.35) : SINS[sin][0]) : "#7a0c1c", mixk)).map((c) => c * dark)) : v;
    np.e = sin && phase > 1 ? SINS[sin][1] : eye; np["1"] = "#fff4e8"; np["2"] = "#12040a";
    if (sin) {
      const pool = "3456789#$%&+=<>?@!~^"; let n = 0; const keys = {};
      const has = (x, y) => x >= 0 && x < W && y >= 0 && y < H && g[y][x] !== ".";
      const put = (x, y, col, over = true) => {
        if (x < 0 || x >= W || y < 0 || y >= H || (g[y][x] !== "." && !over)) return;
        if (!keys[col]) { keys[col] = pool[n++]; np[keys[col]] = col; }
        g[y][x] = keys[col];
      };
      const touched = new Set();
      const draw = (name, second) => { for (const [x, y, c, m] of SHAPES[name]) {
        if (second && (touched.has(x + "," + y) || (m !== "under" && m !== "if" && g[y][x] !== "."))) continue;   // a second sin never paints over the first
        if (m === "if") { if (has(x, y)) put(x, y, c); } else put(x, y, c, m !== "under");
        touched.add(x + "," + y);
      } };
      draw(sin, false); if (sin2) draw(sin2, true);
      if (sin === "greed" || sin2 === "greed") np["1"] = "#ffd23a";
      if (sin === "gluttony") for (let x = 3; x < 13; x++) if (!".o".includes(g[9][x])) g[9][x] = x % 2 ? "2" : "1";
    }
    return { body: g.map((r) => r.join("")), pal: np, feet: phase === 3 ? FEET3 : feet };
  }
  // 🧬 hybrids: each sin has 4 partners (a second Water picks one at random). [partner, name]
  const HYBRIDS = {
    wrath: [["sloth", "Grumpy Nap"], ["pride", "Tyrant"], ["gluttony", "Rampage Buffet"], ["lust", "Hothead"]],
    pride: [["envy", "Main Character"], ["wrath", "Royal Tantrum"], ["greed", "Golden Throne"], ["sloth", "Lazy Majesty"]],
    greed: [["gluttony", "Hoard Mouth"], ["envy", "Keeping Up"], ["pride", "Gilded Snob"], ["lust", "Gold Digger"]],
    envy: [["pride", "Sour Crown"], ["greed", "Green Pockets"], ["wrath", "Spite"], ["lust", "Heartbreaker"]],
    sloth: [["wrath", "Snooze Button Rage"], ["lust", "Pillow Talk"], ["gluttony", "Couch Potato"], ["envy", "Doomscroller"]],
    gluttony: [["greed", "All You Can Hoard"], ["sloth", "Food Coma"], ["lust", "Sweet Tooth"], ["wrath", "Hangry"]],
    lust: [["sloth", "Dreamy Eyes"], ["pride", "Diva"], ["envy", "Wandering Eye"], ["greed", "Trophy Hunter"]],
  };
  const hybridName = (a, b) => { const h = (HYBRIDS[a] || []).find((x) => x[0] === b); return h ? h[1] : null; };
  window.BlipSin = { twist, SINS: NAMES, PHASE_NAMES, colors: SINS, HYBRIDS, hybridName };
})();
