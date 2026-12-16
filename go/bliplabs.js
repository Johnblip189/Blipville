/* 🧪 Bliplabs: a new world. A pixel laboratory with bubbling tubes, humming monitors and a lab bot that wanders by (tap it for hearts).
   Tap the Experiment Bench in the middle to open the bench (app.js listens for "bliplabs-bench"). Same API as worlds2.js. */
(function () {
  "use strict";
  const B = window.BlipWorlds; if (!B) return;
  const K = B.kit, R = K.R, rs = K.rs, dims = K.dims, E = () => K.E(), ctx = () => E().ctx;
  const TAU = Math.PI * 2;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); c.fill(); };
  const LIQ = ["#5affb0", "#ff6ad0", "#6ac8ff", "#ffe05a", "#b86aff"];
  let bot = null, nextBot = 0, bench = null;

  // 🤖 Something is floating in one of the tubes...
  const CHROME = ["..aa........aa..", ".adaa..aa..aada.", ".acdaaddddaadca.", "aacddddddddddcaa", "acddbbddddbbddca", "acdbhhbddbhhbdca", "acdbhhbbbbhhbdca", "acddeebbbbeeddca", ".acdgeeeeeegdca.", ".acddffffffddca.", "..acddffffddca..", "....aaaaaaaa...."];
  const CHROME_PAL = { a: "#0a0e1c", b: "#0b0c12", c: "#6a1183", d: "#9c1fd6", e: "#b096af", f: "#c083c9", g: "#d91c2b", h: "#ff1a2a" };
  function chromeInTube(c, x, y, tw, t) {
    const cs = tw * 0.84 / 16, bob = Math.sin(t * 0.9) * cs * 1.2, ox = x - cs * 8, oy = y + bob, glow = 0.55 + 0.45 * Math.sin(t * 2.3);
    for (let r = 0; r < 12; r++) for (let q = 0; q < 16; q++) { const ch = CHROME[r][q]; if (ch === ".") continue; R(ox + q * cs, oy + r * cs, cs + 0.6, cs + 0.6, ch === "h" ? `rgba(255,${Math.round(26 + 90 * (1 - glow))},42,1)` : CHROME_PAL[ch]); }
    c.globalAlpha = 0.18 * glow; circ(c, ox + cs * 4.5, oy + cs * 6, cs * 3.2, "#ff1a2a"); circ(c, ox + cs * 11.5, oy + cs * 6, cs * 3.2, "#ff1a2a"); c.globalAlpha = 1;
  }


  // 💎 ...and in another corner, a Blip is stuck in a big crystal. It's fine. It says it's fine.
  const CRYSTAL_BLIP = [".oo..........oo.", ".obo........obo.", ".obpo.oooo.opBo.", ".obbBo.bbBobbBo.", "obbbbb.bbbbbbbBo", "obbbbbbbbbbbbbBo", "obbbbbbbbbbbbbBo", "obpbbbbbbbbbbpBo", "oBbbbbbllbbbbbBo", ".obbbbllllbbbBo.", ".oBbllllllbBBo..", "..ooBBBBBBBBoo.."];
  const CB_PAL = { o: "#2b1d3a", b: "#9b7bd8", B: "#7a5cb8", l: "#ddd0ff", p: "#ff8fb3" };
  const CB_LINES = ["...help.", "it's cozy in here though", "is it lunch yet", "*taps the glass*", "i'm fine. this is fine", "nice crystal, huh", "ten out of ten. would not recommend"];
  function blipInCrystal(c, x, y0, th, tw, t) {
    const w = tw * 0.95, cs = tw * 1.1 / 16, ox = x - cs * 8, oy = y0 + th * 0.36, base = y0 + th, pts = [[x, y0], [x + w, y0 + th * 0.22], [x + w * 0.9, y0 + th * 0.82], [x, base], [x - w * 0.9, y0 + th * 0.82], [x - w, y0 + th * 0.22]];
    R(x - tw * 0.8, base, tw * 1.6, u0(th) * 0.5, "#3a4a66"); R(x - tw * 0.6, base + u0(th) * 0.5, tw * 1.2, u0(th) * 0.4, "#8aa0b8");
    for (let r = 0; r < 12; r++) for (let q = 0; q < 16; q++) { const ch = CRYSTAL_BLIP[r][q]; if (ch !== ".") R(ox + q * cs, oy + r * cs, cs + 0.6, cs + 0.6, CB_PAL[ch]); }
    const blink = (t % 3.4) > 3.25, eye = blink ? "#9b7bd8" : "#1a1024"; for (const ex of [5, 11]) { R(ox + ex * cs, oy + 4 * cs, cs, 2 * cs, eye); }
    R(ox + 7.4 * cs, oy + 8.2 * cs, cs * 1.2, cs * 0.5, "#1a1024");
    c.save(); c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath();
    const gr = c.createLinearGradient(x - w, y0, x + w, base); gr.addColorStop(0, "rgba(190,250,255,0.55)"); gr.addColorStop(0.5, "rgba(120,200,255,0.30)"); gr.addColorStop(1, "rgba(200,140,255,0.5)"); c.fillStyle = gr; c.fill();
    c.lineWidth = 2; c.strokeStyle = "rgba(235,255,255,0.9)"; c.stroke();
    c.lineWidth = 1; c.strokeStyle = "rgba(255,255,255,0.55)"; c.beginPath(); c.moveTo(x, y0); c.lineTo(x - w * 0.35, y0 + th * 0.4); c.lineTo(x, base); c.moveTo(x, y0); c.lineTo(x + w * 0.35, y0 + th * 0.4); c.lineTo(x, base); c.moveTo(x - w, y0 + th * 0.22); c.lineTo(x - w * 0.35, y0 + th * 0.4); c.moveTo(x + w, y0 + th * 0.22); c.lineTo(x + w * 0.35, y0 + th * 0.4); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.25)"; c.beginPath(); c.moveTo(x - w * 0.8, y0 + th * 0.3); c.lineTo(x - w * 0.45, y0 + th * 0.22); c.lineTo(x - w * 0.5, y0 + th * 0.7); c.lineTo(x - w * 0.8, y0 + th * 0.75); c.closePath(); c.fill(); c.restore();
    for (let k = 0; k < 3; k++) { const ph = (t * 0.7 + k * 0.33) % 1, sx = x + (k - 1) * w * 0.9 + Math.sin(t + k) * 4, sy = y0 + th * (0.1 + 0.8 * ((k * 0.37 + 0.2) % 1)), a = Math.sin(ph * Math.PI); c.globalAlpha = a; R(sx - 1, sy - 5, 2, 10, "#ffffff"); R(sx - 5, sy - 1, 10, 2, "#ffffff"); c.globalAlpha = 1; }
    const cyc = Math.floor(t / 7), ph2 = t % 7;
    if (ph2 < 4) { const txt = CB_LINES[cyc % CB_LINES.length]; c.font = "bold " + Math.max(11, Math.round(tw * 0.28)) + "px system-ui, sans-serif"; const tw2 = c.measureText(txt).width + 14, bx = x - tw2 / 2, by = y0 - 30; c.globalAlpha = Math.min(1, ph2 * 3, (4 - ph2) * 3); c.fillStyle = "#fff"; c.fillRect(bx, by, tw2, 22); c.fillRect(x - 4, by + 22, 8, 5); c.fillStyle = "#2b1d3a"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, x, by + 11); c.globalAlpha = 1; }
  }
  const u0 = (th) => th / 15;

  function back(t) {
    const { W, H, g, u } = dims(), c = ctx();
    R(0, 0, W, g, "#1d2b3a");
    for (let x = 0; x < W; x += u * 8) R(x, 0, 1, g, "#27394d");
    for (let y = u * 6; y < g; y += u * 8) R(0, y, W, 1, "#27394d");
    R(0, g - u * 3, W, u * 3, "#33485f"); R(0, g - u * 3, W, 2, "#5a7a9a");
    for (let i = 0; i < 4; i++) { const x = W * (0.14 + i * 0.24), sw = Math.sin(t * 0.8 + i) * u * 0.3; R(x - 1, 0, 2, u * 5, "#0e1620"); R(x - u * 3 + sw, u * 5, u * 6, u * 1.4, "#c8d8e8");
      c.globalAlpha = 0.1 + 0.03 * Math.sin(t * 5 + i); c.fillStyle = "#e8f8ff"; c.beginPath(); c.moveTo(x - u * 3 + sw, u * 6.4); c.lineTo(x + u * 3 + sw, u * 6.4); c.lineTo(x + u * 9, g); c.lineTo(x - u * 9, g); c.fill(); c.globalAlpha = 1; }
    { const wx = W * 0.5 - u * 9, wy = u * 7; R(wx - 2, wy - 2, u * 18 + 4, u * 12 + 4, "#0e1620"); R(wx, wy, u * 18, u * 12, "#0a1030");
      for (let i = 0; i < 7; i++) { const bx = wx + i * u * 2.6, bh = u * (3 + rs(i + 2) * 6); R(bx, wy + u * 12 - bh, u * 2.2, bh, "#141c40"); for (let k = 0; k < 3; k++) if (rs(i * 5 + k) > 0.4) R(bx + u * 0.6, wy + u * 12 - bh + u * (0.8 + k * 1.6), u * 0.6, u * 0.6, "#ffe48a"); }
      R(wx + u * 9 - 1, wy, 2, u * 12, "#0e1620"); }
    for (const fx of [0.12, 0.84]) { const x = W * fx, y = u * 14; R(x - u * 6, y, u * 12, u * 9, "#0e1620"); R(x - u * 5, y + u, u * 10, u * 6.4, "#06281c");
      for (let k = 0; k < 5; k++) { const w = u * (2 + ((Math.floor(t * 2) + k * 3) % 7)); R(x - u * 4.4, y + u * (1.6 + k * 1.1), Math.min(w, u * 8.8), u * 0.5, k % 2 ? "#3aff8a" : "#1ac86a"); }
      R(x - u * 5, y + u + ((t * 12) % (u * 6)), u * 10, 2, "rgba(120,255,180,0.5)"); R(x - u * 1, y + u * 9, u * 2, u * 2, "#0e1620"); }
    for (let i = 0; i < 5; i++) { const x = W * (0.2 + i * 0.15), th = u * 15, tw = u * 5, y0 = g - th - u * 3, col = LIQ[i % LIQ.length];
      if (Math.abs(x - W * 0.5) < u * 8) continue;
      if (i === 3) { blipInCrystal(c, x, y0 - u * 2, th + u * 2, tw, t); continue; }
      R(x - tw / 2, y0, tw, th, "rgba(180,220,255,0.15)"); R(x - tw / 2, y0 + u * 5, tw, th - u * 5, col + "88");
      if (i === 1) chromeInTube(c, x, y0 + th * 0.5, tw, t);
      R(x - tw / 2 - 2, y0 - 3, tw + 4, 4, "#8aa0b8"); R(x - tw / 2 - 2, y0 + th, tw + 4, 5, "#8aa0b8");
      for (let k = 0; k < 4; k++) { const ph = (t * 0.5 + k * 0.27 + i * 0.13) % 1; circ(c, x + Math.sin(ph * 9 + k) * u * 1.4, y0 + th - ph * (th - u * 5), u * 0.5, "rgba(255,255,255,0.7)"); }
      R(x - tw / 2 + 2, y0 + 3, 2, th - 6, "rgba(255,255,255,0.25)"); }
  }

  function front(t) {
    const { W, H, g, u } = dims(), c = ctx();
    for (let y = g, r = 0; y < H; y += u * 4, r++) for (let x = (r % 2) * u * 4; x < W; x += u * 8) R(x, y, u * 4, u * 4, "rgba(255,255,255,0.05)");
    const bx = W * 0.5, by = g + u * 2; bench = { x: bx, y: by, w: u * 16, h: u * 12 };
    R(bx - u * 8, by - u * 6, u * 16, u * 2, "#a8bcd0"); R(bx - u * 8, by - u * 4, u * 16, u * 6, "#4a6078"); R(bx - u * 7, by - u * 3, u * 14, u * 1, "#3a5068"); R(bx - u * 7, by - u * 1, u * 14, u * 1, "#3a5068");
    const flask = (x, col, ph) => { R(x - u * 0.6, by - u * 11, u * 1.2, u * 3, "#d8ecff"); c.fillStyle = col; c.beginPath(); c.moveTo(x - u * 0.6, by - u * 8); c.lineTo(x + u * 0.6, by - u * 8); c.lineTo(x + u * 2.2, by - u * 6); c.lineTo(x - u * 2.2, by - u * 6); c.fill();
      c.globalAlpha = 0.5; R(x - u * 2.2, by - u * 6.4, u * 4.4, u * 0.5, "#fff"); c.globalAlpha = 1; circ(c, x + Math.sin(t * 2 + ph) * u * 0.5, by - u * 9 - ((t * 0.7 + ph) % 1) * u * 2, u * 0.4, col); };
    flask(bx - u * 5, LIQ[0], 0); flask(bx, LIQ[1], 1.3); flask(bx + u * 5, LIQ[2], 2.6);
    c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4); R(bx + u * 5.5, by - u * 5.4, u * 1, u * 1, "#ff4a4a"); c.globalAlpha = 1;
    if (Math.floor(t * 1.6) % 2) { c.fillStyle = "#fff"; c.font = `${Math.round(u * 2.2)}px sans-serif`; c.textAlign = "center"; c.fillText("🧪 bench", bx, by - u * 12.5); }
    const now = Date.now();
    if (!nextBot) nextBot = now + 8000;
    if (!bot && now >= nextBot) bot = { x: W * (0.15 + Math.random() * 0.7), y: g + u * 5 + Math.random() * Math.max(10, H - g - u * 12), born: now };
    if (bot && now - bot.born > 16000) { bot = null; nextBot = now + 25000 + Math.random() * 25000; }
    if (bot) { const a = (now - bot.born) / 1000, fade = Math.min(1, a * 2, (16 - a) * 1.5), x = bot.x, y = bot.y - Math.abs(Math.sin(t * 3)) * u * 0.8; c.globalAlpha = Math.max(0, fade);
      R(x - u * 2.5, y - u * 3, u * 5, u * 4, "#c8d8e8"); R(x - u * 2, y - u * 2.4, u * 4, u * 2.2, "#0e1620"); R(x - u * 1.4, y - u * 1.8, u * 0.9, u * 0.9, "#5affb0"); R(x + u * 0.5, y - u * 1.8, u * 0.9, u * 0.9, "#5affb0");
      R(x - 1, y - u * 4.6, 2, u * 1.6, "#8aa0b8"); circ(c, x, y - u * 4.8, u * 0.7, Math.floor(t * 4) % 2 ? "#ff6a6a" : "#ffd0d0"); R(x - u * 1.6, y + u, u * 3.2, u * 0.8, "rgba(90,255,176,0.6)"); c.globalAlpha = 1; }
  }

  function tap(px, py) {
    const { u } = dims();
    if (bot && Math.abs(px - bot.x) < u * 5 + 10 && Math.abs(py - (bot.y - u * 2)) < u * 5 + 10) {
      const e = E(), s = e.save(), day = new Date().toDateString(); if (s.visDay !== day) { s.visDay = day; s.visGot = 0; }
      const gain = Math.max(0, Math.min(60 - (s.visGot || 0), 3 + (Math.random() < 0.15 ? 5 : 0)));
      bot = null; nextBot = Date.now() + 25000 + Math.random() * 25000; e.sfx("fanfare");
      if (gain > 0) { s.visGot = (s.visGot || 0) + gain; e.hearts(gain); e.toast(`🤖 Beep boop! A lab bot! +${gain} 💖`, 2.5); } else e.toast("🤖 Beep boop! (the worlds have given all they can today)", 3);
      e.persist(true); return true;
    }
    if (bench && Math.abs(px - bench.x) < bench.w / 2 + 10 && py > bench.y - bench.h - 20 && py < bench.y + u * 3) { window.dispatchEvent(new CustomEvent("bliplabs-bench")); return true; }
    return false;
  }

  B.add("Bliplabs", { back, front, tap, music: { scale: [196, 233.08, 261.63, 311.13, 392], wave: "sine", len: 2.2, vol: 0.02, att: 0.05, gap: [1.2, 3], drone: 98 } });
})();
