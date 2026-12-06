/* 🌱 World remasters. Plant World is first: a layered scene (sun beams, drifting pollen, fireflies at dusk, swaying grass), a small Garden to plant and harvest,
   and a soft generative soundtrack. app.js hands over the canvas and the little bits of game state it needs through BlipWorlds.init. */
(function () {
  "use strict";
  const DEFS = {}, CAVES = {};
  let E = null, tAud = 0, nextNote = 0, nextBird = 0, bus = null;
  const WORLD = "Plant World";
  const PLOTS = 5, GROW = [0, 8 * 60e3, 18 * 60e3], DAILY_CAP = 40;      // sprout, bud after 8 min, bloom after 18 min (real time)
  const rs = (i) => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
  const R = (x, y, w, h, c) => { E.ctx.fillStyle = c; E.ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const dims = () => { const W = E.W(), H = E.H(), g = E.ground(), u = Math.max(3, Math.round(W / 130)); return { W, H, g, u }; };
  const hour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const dusk = () => { const h = hour(); return h >= 17.5 || h < 6.5; };
  const FLOWER = ["#ff8ab8", "#ffd23a", "#ffffff", "#b88aff", "#ff7a4a"];

  // ------------------------------------------------------------------ the scene
  function back(t) {
    const { W, H, g, u } = dims(), c = E.ctx;
    // far hills, softly lit
    c.fillStyle = "#b8e8b0"; for (let x = 0; x < W; x += 6) { const hh = 70 + 18 * Math.sin(x / 120 + 1) + 9 * Math.sin(x / 41); c.fillRect(x, g - hh, 6, hh); }
    c.fillStyle = "#8ed49a"; for (let x = 0; x < W; x += 6) { const hh = 46 + 14 * Math.sin(x / 85 + 3) + 7 * Math.sin(x / 29); c.fillRect(x, g - hh, 6, hh); }
    // god rays through the canopy
    c.save(); c.globalAlpha = 0.12 + 0.05 * Math.sin(t * 0.7); c.fillStyle = "#fff6c0";
    for (let i = 0; i < 4; i++) { const x = W * (0.12 + i * 0.24) + Math.sin(t * 0.3 + i) * 8; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + u * 5, 0); c.lineTo(x + u * 20, g); c.lineTo(x + u * 8, g); c.fill(); }
    c.restore();
    // hanging vines
    for (let i = 0; i < 9; i++) { const x = W * (0.04 + i * 0.115), len = u * (6 + rs(i) * 10), sw = Math.sin(t * 1.2 + i) * u * 0.6;
      for (let k = 0; k < len; k += u) R(x + sw * (k / len), k, u, u, k % (u * 4) === 0 ? "#2f9a4a" : "#3aae56"); R(x + sw - u / 2, len, u * 2, u, FLOWER[i % 5]); }
    // trees and giant mushrooms (they breathe a little)
    for (let i = 0; i < 6; i++) {
      const x = W * (0.07 + i * 0.18), br = Math.sin(t * 0.9 + i) * 0.04;
      if (i % 2 === 0) {
        const h = u * 11; R(x - u, g - h, u * 2, h, "#f4e8d0"); R(x - u, g - h, u * 0.7, h, "#fff6e8");
        c.beginPath(); c.ellipse(x, g - h, u * (7 + br * 20), u * (5 + br * 10), 0, Math.PI, 0); c.fillStyle = i % 4 === 0 ? "#e8483a" : "#b86ae8"; c.fill();
        for (const [dx, dy] of [[-4, -2], [0, -4], [4, -2]]) R(x + dx * u - u / 2, g - h + dy * u, u, u, "#fff");
        c.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2 + i); c.fillStyle = i % 4 === 0 ? "#ffb0a0" : "#e0b0ff"; c.beginPath(); c.ellipse(x, g - h + u, u * 8, u * 3, 0, 0, 7); c.fill(); c.globalAlpha = 1;
      } else {
        R(x - u, g - u * 12, u * 2, u * 12, "#7a5a3a"); R(x - u, g - u * 12, u * 0.7, u * 12, "#9a7a52");
        const blob = (col, list) => { c.fillStyle = col; for (const [bx, by, r] of list) { c.beginPath(); c.moveTo(bx + r, by); c.arc(bx, by, r, 0, 7); c.fill(); } };      // one path per leaf blob so none get dropped
        blob("#2f9a4a", [[x, g - u * 15, u * 7], [x - u * 5, g - u * 11, u * 4.5], [x + u * 5, g - u * 11, u * 4.5], [x - u * 3, g - u * 13, u * 5], [x + u * 3, g - u * 13, u * 5]]);
        blob("#3dba5c", [[x - u * 2, g - u * 17, u * 3], [x + u * 3, g - u * 14, u * 2.5], [x - u * 4, g - u * 12.5, u * 2.5]]);
        R(x - u * 3, g - u * 17, u, u, "#ff8ab0"); R(x + u * 2, g - u * 14, u, u, "#ffd23a");
      }
    }
    hollow(t);
    if (dusk()) { c.fillStyle = "rgba(18,14,58,.42)"; c.fillRect(0, 0, W, H); }          // evening and night: the whole forest dims, fireflies take over
    // pollen drifting through the light
    for (let i = 0; i < 22; i++) { const px = ((rs(i) * W + t * (6 + rs(i + 3) * 10)) % (W + 20)) - 10, py = (rs(i + 9) * g * 0.8 + Math.sin(t * 0.8 + i) * 12 + g * 0.1);
      c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i); R(px, py, u * 0.7, u * 0.7, "#fff6b0"); } c.globalAlpha = 1;
  }
  function front(t) {
    const { W, H, g, u } = dims(), c = E.ctx;
    // swaying grass blades along the ground edge
    for (let x = 0; x < W; x += u * 1.4) { const k = Math.floor(x / u), h = u * (2 + (k % 3)), sw = Math.sin(t * 2 + k * 0.7) * u * 0.8;
      c.fillStyle = k % 2 ? "#3aae56" : "#2f9a4a"; c.beginPath(); c.moveTo(x, g + 4); c.lineTo(x + u * 0.8, g + 4); c.lineTo(x + u * 0.4 + sw, g - h); c.fill(); }
    // flowers that open and close
    for (let i = 0; i < 26; i++) { const x = rs(i) * W, y = g + 12 + rs(i + 40) * (H - g - 20), open = 0.5 + 0.5 * Math.sin(t * 0.8 + i), col = FLOWER[i % 5];
      R(x + u / 3, y - u * 1.2, u / 3, u * 1.4, "#2f7a3a"); R(x, y - u * 1.2 - open * u * 0.5, u, u, col); if (open > 0.5) { R(x - u * 0.8, y - u * 1.2, u * 0.8, u * 0.8, col); R(x + u, y - u * 1.2, u * 0.8, u * 0.8, col); } }
    // fireflies at dusk and night
    if (dusk()) for (let i = 0; i < 18; i++) { const x = rs(i + 70) * W + Math.sin(t * 0.6 + i) * 24, y = g * (0.45 + rs(i + 90) * 0.5) + Math.cos(t * 0.5 + i * 2) * 14, a = 0.3 + 0.7 * Math.max(0, Math.sin(t * 1.6 + i * 2.3));
      c.globalAlpha = a * 0.35; R(x - u, y - u, u * 3, u * 3, "#e8ff7a"); c.globalAlpha = a; R(x, y, u, u, "#f6ffb0"); } c.globalAlpha = 1;
    garden(t);
  }


  // ------------------------------------------------------------------ the hidden hollow (a knot-hole in the fourth tree) and the Glow Cave beneath
  let hTaps = 0, hLast = 0, cavT0 = 0;
  const hollowBox = () => { const { W, g, u } = dims(); return { x: W * 0.61 - u * 1.2, y: g - u * 5.5, w: u * 2.4, h: u * 5, u }; };
  function hollow(t) {
    const b = hollowBox(), c = E.ctx, u = b.u, cx = b.x + b.w / 2;
    c.fillStyle = "#2a1a12"; c.beginPath(); c.moveTo(b.x, b.y + b.h); c.lineTo(b.x, b.y + b.h * 0.4); c.quadraticCurveTo(cx, b.y - u * 0.8, b.x + b.w, b.y + b.h * 0.4); c.lineTo(b.x + b.w, b.y + b.h); c.fill();   // a dark knot-hole, easy to take for bark
    const pulse = 0.12 + 0.1 * Math.max(0, Math.sin(t * 0.8)); c.fillStyle = `rgba(120,255,170,${pulse})`; c.fillRect(b.x + u * 0.3, b.y + b.h * 0.55, b.w - u * 0.6, b.h * 0.45);   // a faint green glow from inside
    const a = 0.25 + 0.6 * Math.max(0, Math.sin(t * 1.4)); c.globalAlpha = a;                                           // one firefly that never leaves
    R(cx + Math.cos(t * 0.9) * u * 2.2, b.y + b.h * 0.3 + Math.sin(t * 1.3) * u * 1.4, u * 0.8, u * 0.8, "#c8ffd8"); c.globalAlpha = 1;
    if (hTaps > 0 && t - hLast < 4) { c.fillStyle = `rgba(150,255,190,${0.18 * hTaps})`; c.fillRect(b.x, b.y + 3, b.w, b.h - 3); }
  }
  function hollowTap(px, py) {
    const b = hollowBox(); if (px < b.x - 12 || px > b.x + b.w + 12 || py < b.y - 8 || py > b.y + b.h + 8) return false;
    const t = Date.now() / 1000; hTaps = t - hLast > 4 ? 1 : hTaps + 1; hLast = t;
    if (hTaps >= 3) { hTaps = 0; E.sfx("fanfare"); cavT0 = performance.now() / 1000; E.enterCave("emerald"); } else E.sfx("pop");
    return true;
  }
  const bloomBox = () => { const { W, g, u } = dims(); return { x: W * 0.2, y: g - u * 24, u, g }; };
  function plantCave(t) {
    const { W, H, g, u } = dims(), c = E.ctx, bb = bloomBox(), gl = (a) => `rgba(90,255,170,${a})`;
    const gr = c.createLinearGradient(0, 0, 0, g); gr.addColorStop(0, "#020d0c"); gr.addColorStop(1, "#0a3a32"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = 0.1 + 0.04 * Math.sin(t * 0.6); c.fillStyle = "#d8ffe8"; c.beginPath(); c.moveTo(W * 0.4, 0); c.lineTo(W * 0.6, 0); c.lineTo(W * 0.74, g); c.lineTo(W * 0.26, g); c.fill(); c.restore();   // daylight through the roots
    c.fillStyle = "#06201a"; c.fillRect(0, 0, W, u * 3);                                                                // roof, then rough walls
    for (let x = 0; x < W; x += u * 6) { const h = u * (3 + Math.abs(Math.sin(x * 0.31 + 1)) * 8); c.beginPath(); c.moveTo(x, u * 2); c.lineTo(x + u * 3, u * 2 + h); c.lineTo(x + u * 6, u * 2); c.fill(); }
    c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.1, 0); c.quadraticCurveTo(W * 0.02, g * 0.5, W * 0.08, g); c.lineTo(0, g); c.fill();
    c.beginPath(); c.moveTo(W, 0); c.lineTo(W * 0.9, 0); c.quadraticCurveTo(W * 0.98, g * 0.5, W * 0.92, g); c.lineTo(W, g); c.fill();
    for (let i = 0; i < 12; i++) { const x = W * (0.08 + i * 0.077) + rs(i) * 14, len = u * (5 + rs(i + 5) * 12), sw = Math.sin(t * 0.9 + i) * u * 0.5;   // glowing roots hanging from the roof
      for (let k = 0; k < len; k += u) R(x + sw * (k / len), u * 2 + k, u * 0.8, u, "#3a2a1c"); const a = 0.5 + 0.5 * Math.sin(t * 1.5 + i); c.globalAlpha = a; R(x + sw - u * 0.4, u * 2 + len, u * 1.6, u * 1.6, "#7affc0"); c.globalAlpha = a * 0.25; R(x + sw - u, u * 2 + len - u * 0.6, u * 3.2, u * 3.2, "#7affc0"); c.globalAlpha = 1; }
    c.fillStyle = "#0a2a22"; c.fillRect(0, g, W, H - g); c.fillStyle = "#1c5a3a"; c.fillRect(0, g, W, 5);                // mossy floor
    c.fillStyle = "#0e4a58"; c.beginPath(); c.ellipse(W * 0.78, g + (H - g) * 0.45, W * 0.16, (H - g) * 0.2, 0, 0, 7); c.fill();   // a still glowing pool
    c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 1.1); c.strokeStyle = gl(0.8); c.lineWidth = 2; c.beginPath(); c.ellipse(W * 0.78, g + (H - g) * 0.45, W * 0.1, (H - g) * 0.12, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
    for (const [fx, sz, col] of [[0.12, 5, "#5affd0"], [0.2, 3, "#9a7aff"], [0.28, 4, "#5affd0"], [0.72, 4, "#ff8ad8"], [0.8, 6, "#5affd0"], [0.88, 3, "#9a7aff"], [0.36, 2.5, "#ff8ad8"]]) {   // little glowing mushrooms
      const x = W * fx, k = sz * u, a = 0.7 + 0.3 * Math.sin(t * 1.8 + fx * 20);
      R(x - u * 0.5, g - k, u, k, "#d8f0e0"); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(x, g - k, k * 0.9, k * 0.6, 0, Math.PI, 0); c.fill(); c.globalAlpha = 0.18 * a; c.beginPath(); c.arc(x, g - k, k * 2, 0, 7); c.fill(); c.globalAlpha = 1; }
    R(bb.x - u * 9, g - u * 3, u * 18, u * 3, "#1f4a2a"); R(bb.x - u * 7, g - u * 5, u * 14, u * 2, "#2a6a3a");      // the Glowbloom on its mossy mound
    const bloomed = (E.save().glowDay || "") !== new Date().toDateString(), br = 1 + 0.06 * Math.sin(t * 1.6), pet = bloomed ? 1 : 0.35;
    const halo = c.createRadialGradient(bb.x, bb.y, 4, bb.x, bb.y, u * 20); halo.addColorStop(0, gl(0.5 * pet)); halo.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = halo; c.fillRect(bb.x - u * 22, bb.y - u * 22, u * 44, u * 44);
    R(bb.x - u * 0.5, bb.y, u, g - u * 5 - bb.y, "#3aae56");
    for (let k = 0; k < 8; k++) { const ang = (k / 8) * Math.PI * 2 + t * 0.15; c.save(); c.translate(bb.x, bb.y); c.rotate(ang); c.globalAlpha = 0.5 + 0.5 * pet; c.fillStyle = k % 2 ? "#9affd0" : "#5affb0"; c.beginPath(); c.ellipse(u * 4 * br, 0, u * 4 * br, u * 1.8, 0, 0, 7); c.fill(); c.restore(); }
    c.globalAlpha = 1; c.fillStyle = bloomed ? "#fff6a0" : "#a0a890"; c.beginPath(); c.arc(bb.x, bb.y, u * 1.8, 0, 7); c.fill();
    c.globalAlpha = 1;
  }
  function caveTap(px, py) {
    const b = bloomBox(); if (Math.abs(px - b.x) > b.u * 9 || py < b.y - b.u * 6 || py > b.g) return false;
    const s = E.save(), day = new Date().toDateString();
    if (s.glowDay === day) { E.sfx("pop"); E.toast("🌸 The Glowbloom is resting. It opens again tomorrow.", 2.5); return true; }
    s.glowDay = day; E.sfx("fanfare"); E.hearts(15); E.toast("✨ The Glowbloom opens! +15 💖", 3); E.persist(true); return true;
  }

  // ------------------------------------------------------------------ the Garden
  const G = () => { const s = E.save(); if (!Array.isArray(s.garden) || s.garden.length !== PLOTS) s.garden = Array.from({ length: PLOTS }, () => ({ s: 0, t: 0, c: 0 })); return s.garden; };
  const stage = (p) => { if (!p.s) return 0; const age = Date.now() - p.t; return age >= GROW[2] ? 3 : age >= GROW[1] ? 2 : 1; };
  const plotBox = (i) => { const { W, g, u } = dims(); return { x: W * (0.1 + i * 0.2), y: g - u * 6, w: u * 9, h: u * 9, u }; };      // soil sits on the grass strip, plants grow up from it
  function garden(t) {
    const gd = G(), { u } = dims(), c = E.ctx;
    gd.forEach((p, i) => {
      const b = plotBox(i), st = stage(p), cx = b.x, by = b.y + b.h;
      c.fillStyle = "#6a4a2a"; c.beginPath(); c.ellipse(cx, by - u, u * 4.6, u * 2.2, 0, 0, 7); c.fill(); c.fillStyle = "#8a6a3a"; c.beginPath(); c.ellipse(cx, by - u * 1.4, u * 3.6, u * 1.4, 0, 0, 7); c.fill();
      const sw = Math.sin(t * 2 + i) * u * 0.3, col = FLOWER[p.c % 5];
      if (st === 1) { R(cx - u / 2, by - u * 4, u, u * 3, "#3aae56"); R(cx - u * 1.6 + sw, by - u * 4.4, u * 1.4, u, "#4ac86a"); R(cx + u * 0.4 + sw, by - u * 4.4, u * 1.4, u, "#4ac86a"); }
      else if (st === 2) { R(cx - u / 2, by - u * 7, u, u * 6, "#3aae56"); R(cx - u * 2 + sw, by - u * 4, u * 1.8, u, "#4ac86a"); R(cx + u * 0.3 + sw, by - u * 5, u * 1.8, u, "#4ac86a"); R(cx - u + sw, by - u * 8.2, u * 2, u * 1.6, col); }
      else if (st === 3) { R(cx - u / 2, by - u * 7, u, u * 6, "#3aae56"); R(cx - u * 2 + sw, by - u * 4, u * 1.8, u, "#4ac86a"); R(cx + u * 0.3 + sw, by - u * 5, u * 1.8, u, "#4ac86a");
        for (const [dx, dy] of [[-2, -1], [2, -1], [0, -3], [0, 1], [-1.4, -2.4], [1.4, -2.4]]) R(cx + dx * u * 0.9 - u * 0.7 + sw, by - u * 9 + dy * u * 0.9, u * 1.4, u * 1.4, col);
        R(cx - u * 0.7 + sw, by - u * 9, u * 1.4, u * 1.4, "#ffd23a"); c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 4 + i); R(cx - u * 3.5, by - u * 12, u * 7, u * 7, "#fff6c0"); c.globalAlpha = 1; }
      else { c.globalAlpha = 0.55; R(cx - u * 0.6, by - u * 3.2, u * 1.2, u * 1.2, "#e8d8a8"); c.globalAlpha = 1; }
    });
  }
  function tap(px, py) {
    if (E.world() !== WORLD) return false;
    if (E.inCave()) return E.inCave() === "emerald" && caveTap(px, py);
    if (hollowTap(px, py)) return true;
    const gd = G();
    for (let i = 0; i < PLOTS; i++) {
      const b = plotBox(i); if (Math.abs(px - b.x) > b.w / 2 + b.u || py < b.y - b.u * 6 || py > b.y + b.h + b.u * 2) continue;
      const p = gd[i], st = stage(p);
      if (!st) { p.s = 1; p.t = Date.now(); p.c = Math.floor(Math.random() * 5); E.sfx("pop"); E.toast("🌱 Planted! It blooms in a little while (even when you're away).", 2.5); }
      else if (st === 3) {
        const s = E.save(), day = new Date().toDateString(); if (s.gardenDay !== day) { s.gardenDay = day; s.gardenGot = 0; }
        const gain = Math.max(0, Math.min(DAILY_CAP - (s.gardenGot || 0), 5 + (Math.random() < 0.08 ? 20 : 0)));
        p.s = 0; p.t = 0; E.sfx("fanfare"); if (gain > 0) { s.gardenGot = (s.gardenGot || 0) + gain; E.hearts(gain); E.toast(`🌸 Harvested! +${gain} 💖`, 2.5); } else E.toast("🌸 What a lovely bloom! (the garden has given all it can today)", 3);
      } else { const left = Math.ceil(((st === 1 ? GROW[1] : GROW[2]) - (Date.now() - p.t)) / 60e3); E.sfx("pop"); E.toast(`🌱 Still growing… about ${Math.max(1, left)} min to ${st === 1 ? "a bud" : "bloom"}.`, 2); }
      E.persist(true); return true;
    }
    return false;
  }

  // ------------------------------------------------------------------ the soundtrack (soft, generative, only while you are in Plant World with sound on)
  const PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
  function note(a, f, when, dur, vol, type, att) { const o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter(); o.type = type || "triangle"; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vol, when + (att || 0.25)); g.gain.exponentialRampToValueAtTime(0.0001, when + dur); o.connect(lp).connect(g).connect(a.destination); o.start(when); o.stop(when + dur + 0.1); }
  function chirp(a, when) { const o = a.createOscillator(), g = a.createGain(), f0 = 2400 + Math.random() * 1400; o.type = "sine";
    for (let k = 0; k < 3; k++) { const t0 = when + k * 0.13; o.frequency.setValueAtTime(f0 + k * 220, t0); o.frequency.exponentialRampToValueAtTime(f0 * (1.25 + Math.random() * 0.2), t0 + 0.09); }
    g.gain.setValueAtTime(0.0001, when); for (let k = 0; k < 3; k++) { g.gain.linearRampToValueAtTime(0.025, when + k * 0.13 + 0.02); g.gain.linearRampToValueAtTime(0.0001, when + k * 0.13 + 0.1); }
    o.connect(g).connect(a.destination); o.start(when); o.stop(when + 0.5); }
  const nextAt = {};
  function genericMusic(a, m, key) {         // a soft generative bed per world: m = { scale, wave, oct, len, vol, gap:[min,max], drone, extra(a, now) }
    const now = a.currentTime; if (!(now >= (nextAt[key] || 0))) return;
    const f = m.scale[Math.floor(Math.random() * m.scale.length)] * (m.oct || 1);
    note(a, f, now + 0.05, m.len || 3, m.vol || 0.02, m.wave, m.att);
    if (Math.random() < 0.5) note(a, m.scale[Math.floor(Math.random() * m.scale.length)] * (m.oct || 1) * (Math.random() < 0.3 ? 2 : 1), now + 0.35 + Math.random() * 0.6, (m.len || 3) * 0.8, (m.vol || 0.02) * 0.8, m.wave, m.att);
    if (m.drone && Math.random() < 0.35) note(a, m.drone, now + 0.05, 7, (m.vol || 0.02) * 0.7, "sine", 1.2);
    if (m.extra) m.extra(a, now);
    nextAt[key] = now + m.gap[0] + Math.random() * (m.gap[1] - m.gap[0]);
  }
  function musicTick() {
    if (!E || !E.sound() || document.hidden) return;
    const wn = E.world(), df = DEFS[wn || "Town"];
    if (wn !== WORLD) { if (df && df.music && !E.inCave()) { const a = E.audio(); if (a) genericMusic(a, df.music, wn || "Town"); } return; }
    const a = E.audio(); if (!a) return; const now = a.currentTime;
    if (now >= nextNote) { const i = Math.floor(Math.random() * PENTA.length); note(a, PENTA[i] / 2, now + 0.05, 4.5, 0.025); if (Math.random() < 0.6) note(a, PENTA[(i + 2) % 7], now + 0.5 + Math.random(), 3.5, 0.016); nextNote = now + 2.6 + Math.random() * 2.4; }
    if (now >= nextBird && !dusk()) { chirp(a, now + 0.05); nextBird = now + 5 + Math.random() * 9; }
  }

  window.BlipWorlds = {
    init(env) { E = env; tAud = setInterval(musicTick, 500); return true; },
    has: (name) => name === WORLD || !!DEFS[name],
    add: (name, def) => { DEFS[name] = def; },
    def: (name) => DEFS[name],
    enter: (id) => E.enterCave(id),
    kit: { R: (...a) => R(...a), dims, rs, hour, dusk: () => dusk(), E: () => E },
    back: (t, n) => (n && DEFS[n] ? DEFS[n].back(t) : back(t)),
    front: (t, n) => (n && DEFS[n] ? DEFS[n].front(t) : front(t)),
    town: (t, o) => DEFS.Town && DEFS.Town.back(t, o),
    tap: (px, py) => { const w = E.world(); if (w !== WORLD) { const d = DEFS[w || "Town"]; return !!(d && d.tap && d.tap(px, py)); } return tap(px, py); },
    caveBack: (id, t) => { if (id === "emerald") { plantCave(t); return true; } if (CAVES[id]) { CAVES[id](t); return true; } return false; },
    addCave: (id, fn) => { CAVES[id] = fn; },
    debug: { hollow: () => hollowBox(), bloom: () => bloomBox(), garden: () => G(), grow: () => { G().forEach((p) => { if (p.s) p.t = Date.now() - GROW[2] - 1; }); }, plant: () => { G().forEach((p) => { p.s = 1; p.t = Date.now(); p.c = Math.floor(Math.random() * 5); }); } },
  };
})();
