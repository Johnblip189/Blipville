/* 🌍 World remasters, part 2: Sweets, Ocean, Dino, Space, Egypt, Magma Ridge and the Town. Each world gets a layered scene, a little "catch it" visitor
   that appears now and then (tap it for hearts), and its own soft generative music. Plant World lives in worlds.js. The town keeps its slots clear
   for the Manor (centre), the Gilded Room crack (78%), the Griffin (13%) and the Peddler (27%) so they can come back. */
(function () {
  "use strict";
  const B = window.BlipWorlds; if (!B) return;
  const K = B.kit, R = K.R, rs = K.rs, dims = K.dims, E = () => K.E(), ctx = () => E().ctx;
  const TAU = Math.PI * 2;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); c.fill(); };
  const ell = (c, x, y, rx, ry, col, a0, a1) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, a0 || 0, a1 === undefined ? TAU : a1); c.fill(); };
  const tri = (c, x1, y1, x2, y2, x3, y3, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.fill(); };
  const lerpH = (a, b, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");

  // ------------------------------------------------------------------ the visitor: a little thing that shows up now and then; tap it for hearts (capped per day)
  const vis = {};                                                   // world -> { x, y, born, got }
  const nextVis = {};
  function visitor(name, t, draw, label, emoji) {
    const { W, H, g, u } = dims(), c = ctx(), now = Date.now(); let v = vis[name];
    if (nextVis[name] === undefined) nextVis[name] = now + 8000;
    if (!v && now >= nextVis[name]) { v = vis[name] = { x: W * (0.12 + Math.random() * 0.76), y: g + 14 + Math.random() * Math.max(10, H - g - 110), born: now }; }
    if (v && now - v.born > 16000) { vis[name] = v = null; nextVis[name] = now + 25000 + Math.random() * 25000; }
    if (!v) return;
    const age = (now - v.born) / 1000, fade = Math.min(1, age * 2, (16 - age) * 1.5);
    c.globalAlpha = Math.max(0, fade) * (0.25 + 0.2 * Math.sin(t * 5)); circ(c, v.x, v.y - u, u * 4.5, "#fff8c0"); c.globalAlpha = Math.max(0, fade);
    draw(c, v.x, v.y - Math.abs(Math.sin(t * 3)) * u * 0.8, u, t); c.globalAlpha = 1;
    if (Math.floor(t * 2) % 2) { c.fillStyle = "#fff"; c.fillRect(v.x + u * 3.4, v.y - u * 4, 2, 6); c.fillRect(v.x + u * 3, v.y - u * 3.4, 6, 2); }
  }
  function visitorTap(name, px, py, label, emoji) {
    const v = vis[name]; if (!v) return false;
    const { u } = dims(); if (Math.abs(px - v.x) > u * 5 + 10 || Math.abs(py - (v.y - u)) > u * 5 + 10) return false;
    const e = E(), s = e.save(), day = new Date().toDateString(); if (s.visDay !== day) { s.visDay = day; s.visGot = 0; }
    const gain = Math.max(0, Math.min(60 - (s.visGot || 0), 3 + (Math.random() < 0.15 ? 5 : 0)));
    vis[name] = null; nextVis[name] = Date.now() + 25000 + Math.random() * 25000; e.sfx("fanfare");
    if (gain > 0) { s.visGot = (s.visGot || 0) + gain; e.hearts(gain); e.toast(`${emoji} ${label} +${gain} 💖`, 2.5); } else e.toast(`${emoji} ${label.split("!")[0]}! (the worlds have given all they can today)`, 3);
    e.persist(true); return true;
  }
  const mk = (name, o) => B.add(name, o);
  B.visDebug = () => vis;

  // ------------------------------------------------------------------ 🍭 Sweets World
  const SW = ["#ff7ab0", "#7ad8ff", "#ffd23a", "#8af05a", "#b88aff"];
  mk("Sweets World", {
    back(t) {
      const { W, g, u } = dims(), c = ctx();
      for (let i = 0; i < 4; i++) { const x = ((t * 5 + i * W / 3.5) % (W + 240)) - 120, y = g * (0.14 + 0.09 * (i % 3)); for (const [dx, dy, r] of [[0, 0, 14], [16, 3, 11], [-15, 4, 10], [6, -7, 9]]) circ(c, x + dx * u / 3, y + dy * u / 3, r * u / 3, i % 2 ? "#ffd8ec" : "#d8ecff"); }   // cotton-candy clouds
      const cols = ["#ffc0dc", "#c8f0d8", "#fff0a8", "#d8c8ff"];
      for (let i = 0; i < 9; i++) { const x = W * (i / 8) + rs(i) * 20 - 10, r = u * (7 + rs(i + 4) * 7); c.fillStyle = cols[i % 4]; c.beginPath(); c.moveTo(x + r, g); c.arc(x, g, r, Math.PI, 0); c.fill(); circ(c, x - r * 0.35, g - r * 0.6, r * 0.12, "rgba(255,255,255,.7)"); }   // gumdrop mounds
      for (let i = 0; i < 5; i++) {                                                  // lollipop trees with turning swirls
        const x = W * (0.09 + i * 0.205), y = g - u * 17, r = u * (5 + (i % 2));
        R(x - u / 2, y, u, g - y, "#fff"); R(x - u / 2, y, u * 0.4, g - y, "#ffd0e0");
        c.save(); c.translate(x, y); c.rotate(t * 0.18 * (i % 2 ? 1 : -1)); for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? "#ffffff" : SW[(i + k) % 5]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, k * TAU / 8, (k + 1) * TAU / 8); c.fill(); } c.restore();
        c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
      }
      for (let i = 0; i < 4; i++) {                                                  // candy canes
        const x = W * (0.2 + i * 0.205), h = u * 11; for (let k = 0; k < 11; k++) R(x - u / 2, g - h + k * u, u, u, k % 2 ? "#fff" : "#ff4a6a");
        c.strokeStyle = "#ff4a6a"; c.lineWidth = u; c.beginPath(); c.arc(x + u * 1.5, g - h, u * 1.5, Math.PI, 0); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = u * 0.5; c.beginPath(); c.arc(x + u * 1.5, g - h, u * 1.5, Math.PI * 1.4, Math.PI * 1.8); c.stroke();
      }
      const hx = W * 0.52, hy = g;                                                    // a gingerbread house with a chimney that puffs
      R(hx - u * 7, hy - u * 8, u * 14, u * 8, "#b8703a"); R(hx - u * 7, hy - u * 8, u * 14, u * 0.7, "#e8a868"); tri(c, hx - u * 8.5, hy - u * 8, hx, hy - u * 15, hx + u * 8.5, hy - u * 8, "#fff"); tri(c, hx - u * 7.5, hy - u * 8, hx, hy - u * 14, hx + u * 7.5, hy - u * 8, "#ff8ab8");
      R(hx - u * 1.5, hy - u * 4.5, u * 3, u * 4.5, "#7a4a22"); R(hx + u * 3, hy - u * 6, u * 2.5, u * 2.5, "#ffe88a"); R(hx - u * 5.5, hy - u * 6, u * 2.5, u * 2.5, "#ffe88a");
      for (let k = 0; k < 7; k++) circ(c, hx - u * 6 + k * u * 2, hy - u * 8, u * 0.5, SW[k % 5]);
      R(hx + u * 4, hy - u * 17, u * 1.8, u * 4, "#ff8ab8"); for (let k = 0; k < 3; k++) { c.globalAlpha = 0.5 - k * 0.15; circ(c, hx + u * 5 + Math.sin(t + k) * u, hy - u * 18 - ((t * 8 + k * 9) % (u * 9)), u * (1 + k * 0.5), "#fff"); } c.globalAlpha = 1;
    },
    front(t) {
      const { W, H, g, u } = dims(), c = ctx();
      for (let x = 0; x < W + u * 3; x += u * 3.2) { const r = u * (1.3 + rs(x) * 1.3); circ(c, x, g + 1, r, "#ffb8d8"); if (rs(x + 5) > 0.5) R(x - r * 0.5, g + r * 0.5, u * 0.8, r * 1.4, "#ffb8d8"); }   // pink icing dripping over the ground edge
      for (let i = 0; i < 50; i++) { const x = rs(i) * W, y = g + 10 + rs(i + 50) * (H - g - 14); R(x, y, u * (rs(i + 7) > 0.5 ? 1.6 : 0.7), u * (rs(i + 7) > 0.5 ? 0.7 : 1.6), SW[i % 5]); }
      for (let i = 0; i < 6; i++) { const x = W * (0.07 + i * 0.17), y = g + 18 + (i % 3) * 14; circ(c, x, y, u * 1.6, SW[(i + 2) % 5]); circ(c, x - u * 0.5, y - u * 0.6, u * 0.4, "rgba(255,255,255,.75)"); }
      visitor("Sweets World", t, (c2, x, y, uu) => { R(x - uu * 2, y - uu * 1.4, uu * 4, uu * 2.8, "#ff5a8a"); R(x - uu * 2, y - uu * 1.4, uu * 4, uu * 0.6, "#ff9ac0"); tri(c2, x - uu * 2, y, x - uu * 3.6, y - uu * 1.4, x - uu * 3.6, y + uu * 1.4, "#fff"); tri(c2, x + uu * 2, y, x + uu * 3.6, y - uu * 1.4, x + uu * 3.6, y + uu * 1.4, "#fff"); }, "Wrapped candy!", "🍬");
    },
    tap(px, py) { return visitorTap("Sweets World", px, py, "Wrapped candy!", "🍬"); },
    music: { scale: [523.25, 587.33, 659.25, 784, 880, 1046.5], wave: "sine", len: 1.8, vol: 0.016, att: 0.02, gap: [0.7, 1.6] },
  });

  // ------------------------------------------------------------------ 🌊 Ocean World
  mk("Ocean World", {
    back(t) {
      const { W, g, u } = dims(), c = ctx();
      const dp = c.createLinearGradient(0, 0, 0, g); dp.addColorStop(0, "rgba(0,20,70,.3)"); dp.addColorStop(1, "rgba(0,60,90,0)"); c.fillStyle = dp; c.fillRect(0, 0, W, g);
      const wx = ((t * 9) % (W + 500)) - 250, wy = g * 0.3 + Math.sin(t * 0.3) * 6; c.globalAlpha = 0.3; ell(c, wx, wy, u * 20, u * 6, "#06204a"); tri(c, wx - u * 17, wy, wx - u * 27, wy - u * 6 + Math.sin(t * 1.2) * 4, wx - u * 24, wy + u * 3, "#06204a"); c.globalAlpha = 1;   // a whale far away
      for (let i = 0; i < 12; i++) { const dir = i % 2 ? 1 : -1, x = (((t * (14 + (i % 3) * 5) * dir + i * 97) % (W + 80)) + W + 80) % (W + 80) - 40, y = g * (0.3 + 0.35 * rs(i)) + Math.sin(t * 2 + i) * 5, col = ["#ffa43a", "#ffd23a", "#ff7ab0", "#7affd8"][i % 4];
        ell(c, x, y, u * 1.6, u * 0.9, col); tri(c, x - dir * u * 1.2, y, x - dir * u * 2.6, y - u * 1, x - dir * u * 2.6, y + u * 1, col); R(x + dir * u * 0.7, y - u * 0.3, u * 0.4, u * 0.4, "#102030"); }
      for (let i = 0; i < 10; i++) { const x = W * (0.03 + i * 0.105) + rs(i) * 10, n = 6 + Math.floor(rs(i + 2) * 6);                    // kelp
        for (let k = 0; k < n; k++) R(x + Math.sin(t * 1.1 + i + k * 0.45) * u * (0.4 + k * 0.18), g - (k + 1) * u * 1.7, u * 1.3, u * 1.8, k % 2 ? "#2a9a5a" : "#36b86a"); }
      for (const [fx, col] of [[0.2, "#ff7ab0"], [0.45, "#b88aff"], [0.7, "#ff8a4a"], [0.9, "#ff7ab0"]]) { const x = W * fx; R(x - u * 0.6, g - u * 7, u * 1.2, u * 7, col); for (const [dx, dy, l] of [[-3, 5, 4], [3, 4, 5], [-2, 2, 3], [2, 1, 3]]) { R(x + dx * u - u * 0.5, g - u * dy - u * l * 0.5, u, u * l, col); circ(c, x + dx * u, g - u * dy - u * l * 0.5, u * 0.9, lerpH(col, "#ffffff", 0.35)); } }   // coral
      const sx = W * 0.62; c.save(); c.translate(sx, g); c.rotate(-0.12); R(-u * 10, -u * 6, u * 22, u * 6, "#4a3220"); R(-u * 10, -u * 6, u * 22, u * 0.8, "#6a4a2e"); for (let k = 0; k < 5; k++) R(-u * 8 + k * u * 4, -u * 4, u * 1.5, u * 1.5, "#0a1a2a"); R(-u * 1, -u * 15, u * 1.2, u * 9, "#3a2616"); tri(c, u * 0.2, -u * 14, u * 5, -u * 11, u * 0.2, -u * 9, "rgba(210,200,170,.7)"); c.restore();   // a wreck
    },
    front(t) {
      const { W, H, g, u } = dims(), c = ctx();
      for (let i = 0; i < 9; i++) { const y = g + 14 + i * ((H - g - 30) / 9); c.globalAlpha = 0.22; R(0, y + Math.sin(t * 0.8 + i) * 2, W, 2, "#fff6d0"); } c.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { const x = W * (0.1 + i * 0.2), y = g + 22 + (i % 3) * 16; R(x - u * 0.3, y - u * 3, u * 0.6, u * 3, "#2a9a5a"); R(x + u, y - u * 2, u * 0.6, u * 2, "#36b86a"); }
      for (let i = 0; i < 4; i++) { const x = W * (0.15 + i * 0.23), y = g + 16 + (i % 2) * 22; c.fillStyle = ["#ff8a5a", "#ff7ab0"][i % 2]; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10 - 1.57, r = k % 2 ? u * 0.8 : u * 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }   // starfish
      visitor("Ocean World", t, (c2, x, y, uu) => { ell(c2, x, y + uu * 0.5, uu * 3.2, uu * 1.6, "#d8a8c8", 0, Math.PI); ell(c2, x, y + uu * 0.5 - Math.abs(Math.sin(t * 2)) * uu * 1.2, uu * 3.2, uu * 1.4, "#e8b8d8", Math.PI, 0); circ(c2, x, y, uu * 1.3, "#ffffff"); circ(c2, x - uu * 0.4, y - uu * 0.4, uu * 0.4, "#e8f8ff"); }, "A pearl!", "🦪");
    },
    tap(px, py) { return visitorTap("Ocean World", px, py, "A pearl!", "🦪"); },
    music: { scale: [196, 220, 261.63, 293.66, 329.63], wave: "sine", len: 6, vol: 0.028, att: 1.2, gap: [2.2, 4.2], drone: 98,
      extra(a, now) { if (Math.random() < 0.6) for (let k = 0; k < 2; k++) { const o = a.createOscillator(), gn = a.createGain(), w = now + 0.2 + k * 0.18; o.frequency.setValueAtTime(700 + Math.random() * 500, w); o.frequency.exponentialRampToValueAtTime(1500, w + 0.08); gn.gain.setValueAtTime(0.0001, w); gn.gain.linearRampToValueAtTime(0.02, w + 0.02); gn.gain.linearRampToValueAtTime(0.0001, w + 0.1); o.connect(gn).connect(a.destination); o.start(w); o.stop(w + 0.2); } } },
  });

  // ------------------------------------------------------------------ 🦕 Dino World
  mk("Dino World", {
    back(t) {
      const { W, g, u } = dims(), c = ctx();
      const vp = 0.7 + 0.3 * Math.sin(t * 1.3), gl = c.createRadialGradient(W * 0.77, g * 0.45, 4, W * 0.77, g * 0.45, u * 26); gl.addColorStop(0, `rgba(255,130,40,${0.45 * vp})`); gl.addColorStop(1, "rgba(255,90,20,0)"); c.fillStyle = gl; c.fillRect(W * 0.77 - u * 28, g * 0.45 - u * 28, u * 56, u * 56);   // the volcano's glow
      const px = ((t * 26) % (W + 160)) - 80, py = g * 0.2 + Math.sin(t * 0.8) * g * 0.05, fl = Math.sin(t * 7) * u * 1.6;                                  // a pterodactyl gliding by
      c.strokeStyle = "#3a2a2a"; c.lineWidth = u * 0.9; c.beginPath(); c.moveTo(px - u * 4, py - fl); c.lineTo(px, py); c.lineTo(px + u * 4, py - fl); c.stroke(); R(px - u * 0.8, py - u * 0.5, u * 2.6, u, "#3a2a2a"); tri(c, px + u * 1.8, py - u * 0.6, px + u * 3.6, py, px + u * 1.8, py + u * 0.4, "#3a2a2a");
      const bx = ((t * 6) % (W + 360)) - 180, by = g - u * 1, ph = t * 2;                                                                                       // a long-neck dino on the horizon
      c.globalAlpha = 0.5; ell(c, bx, by - u * 7, u * 8, u * 3.5, "#3a4a2a"); c.strokeStyle = "#3a4a2a"; c.lineWidth = u * 2; c.beginPath(); c.moveTo(bx + u * 6, by - u * 8); c.quadraticCurveTo(bx + u * 11, by - u * 13, bx + u * 10, by - u * 17); c.stroke(); circ(c, bx + u * 10.5, by - u * 17.5, u * 1.4, "#3a4a2a");
      c.lineWidth = u * 1.5; for (let k = 0; k < 4; k++) { const lx = bx - u * 5 + k * u * 3.4, sw = Math.sin(ph + k * 1.6) * u * 0.8; c.beginPath(); c.moveTo(lx, by - u * 5); c.lineTo(lx + sw, by); c.stroke(); } c.beginPath(); c.moveTo(bx - u * 7, by - u * 8); c.quadraticCurveTo(bx - u * 13, by - u * 7, bx - u * 15, by - u * 4); c.stroke(); c.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const x = W * (0.06 + i * 0.18), h = u * (11 + (i % 3) * 3), lean = (i % 2 ? 1 : -1) * u * 1.5;                                  // tall palms
        c.strokeStyle = "#6a4a2a"; c.lineWidth = u * 1.8; c.beginPath(); c.moveTo(x, g); c.quadraticCurveTo(x + lean, g - h * 0.5, x + lean * 1.6, g - h); c.stroke(); const tx = x + lean * 1.6, ty = g - h;
        c.strokeStyle = i % 2 ? "#2f8a3a" : "#3aa04a"; c.lineWidth = u * 1.3; for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6) * Math.PI, sw = Math.sin(t * 1.4 + i + k) * u * 0.5; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * u * 4, ty + Math.sin(a) * u * 3 - u * 2 + sw, tx + Math.cos(a) * u * 8, ty + Math.sin(a) * u * 2 + u * 3 + sw); c.stroke(); } }
      const nx = W * 0.3; ell(c, nx, g - u * 0.6, u * 5, u * 1.6, "#8a6a2a"); for (const [dx, col] of [[-2.2, "#f0e8c8"], [0, "#e8e0b8"], [2.2, "#f0e8c8"]]) { ell(c, nx + dx * u, g - u * 2.2, u * 1.4, u * 1.9, col); circ(c, nx + dx * u - u * 0.3, g - u * 2.6, u * 0.3, "#9a8a4a"); circ(c, nx + dx * u + u * 0.4, g - u * 1.8, u * 0.3, "#9a8a4a"); }   // a nest of eggs
    },
    front(t) {
      const { W, H, g, u } = dims(), c = ctx();
      for (let i = 0; i < 7; i++) { const x = W * (0.05 + i * 0.15) + rs(i) * 20, y = g + 10 + (i % 3) * 6; c.strokeStyle = "#2f7a3a"; c.lineWidth = u * 0.7; for (let k = 0; k < 6; k++) { const a = -2.6 + k * 0.42 + Math.sin(t * 1.5 + i) * 0.05; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * u * 3, y + Math.sin(a) * u * 3 - u * 1.5, x + Math.cos(a) * u * 5, y + Math.sin(a) * u * 4); c.stroke(); } }
      for (let i = 0; i < 5; i++) { const x = W * (0.12 + i * 0.2), y = g + 22 + (i * 17) % 40; c.fillStyle = "rgba(40,24,10,.45)"; for (const [dx, dy] of [[0, 0], [1.4, -1.8], [-1.4, -1.8]]) { c.beginPath(); c.ellipse(x + dx * u, y + dy * u, u * 0.7, u * 1.1, 0, 0, TAU); c.fill(); } }
      c.strokeStyle = "#e8e0c0"; c.lineWidth = u * 0.7; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(W * 0.9, g + 30, u * (2 + k * 0.5), Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } R(W * 0.9 - u * 0.4, g + 30 - u, u * 0.8, u * 4, "#e8e0c0");
      visitor("Dino World", t, (c2, x, y, uu) => { R(x - uu * 3, y - uu * 0.4, uu * 6, uu * 0.9, "#f4ecd0"); for (const sx of [-1, 1]) { circ(c2, x + sx * uu * 3.2, y - uu * 0.9, uu * 0.9, "#f4ecd0"); circ(c2, x + sx * uu * 3.2, y + uu * 0.9, uu * 0.9, "#f4ecd0"); } }, "A fossil bone!", "🦴");
    },
    tap(px, py) { return visitorTap("Dino World", px, py, "A fossil bone!", "🦴"); },
    music: { scale: [98, 110, 130.81, 146.83, 164.81], wave: "triangle", len: 4, vol: 0.03, att: 0.4, gap: [1.6, 3.4],
      extra(a, now) { if (Math.random() < 0.6) { const o = a.createOscillator(), gn = a.createGain(); o.frequency.setValueAtTime(90, now + 0.3); o.frequency.exponentialRampToValueAtTime(40, now + 0.6); gn.gain.setValueAtTime(0.06, now + 0.3); gn.gain.exponentialRampToValueAtTime(0.0001, now + 0.7); o.connect(gn).connect(a.destination); o.start(now + 0.3); o.stop(now + 0.8); } } },
  });

  // ------------------------------------------------------------------ 🚀 Space World
  mk("Space World", {
    back(t) {
      const { W, g, u } = dims(), c = ctx();
      for (const [fx, fy, col, r] of [[0.25, 0.3, "120,60,200", 90], [0.7, 0.5, "40,160,200", 110], [0.5, 0.15, "200,60,160", 80]]) { const x = W * fx + Math.sin(t * 0.1 + fx * 9) * 20, y = g * fy, gr = c.createRadialGradient(x, y, 4, x, y, r * u / 3); gr.addColorStop(0, `rgba(${col},.28)`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.fillRect(x - r * u / 2, y - r * u / 2, r * u, r * u); }   // nebula clouds
      const cyc = (t % 9) / 9; if (cyc < 0.12) { const k = cyc / 0.12, x = W * (0.1 + 0.5 * k) + (Math.floor(t / 9) % 3) * W * 0.12, y = g * (0.08 + 0.3 * k); c.strokeStyle = `rgba(255,255,255,${1 - k})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - u * 9, y - u * 5); c.stroke(); R(x, y, u, u, "#fff"); }   // a shooting star
      circ(c, W * 0.12, g * 0.42, u * 3, "#ff9a6a"); circ(c, W * 0.12 - u, g * 0.42 - u, u, "#ffc8a0");
      const ux = ((t * 14) % (W + 200)) - 100, uy = g * 0.3 + Math.sin(t * 1.2) * 8;                                                                               // a flying saucer with a beam
      ell(c, ux, uy, u * 4.5, u * 1.3, "#aab4c8"); ell(c, ux, uy - u * 0.8, u * 2.2, u * 1.6, "rgba(160,240,255,.8)", Math.PI, 0); for (let k = -2; k <= 2; k++) R(ux + k * u * 1.5 - u * 0.3, uy, u * 0.6, u * 0.6, Math.floor(t * 4 + k) % 2 ? "#ffd23a" : "#ff5a8a");
      if (Math.floor(t / 11) % 2 === 0) { c.globalAlpha = 0.12; tri(c, ux - u, uy + u, ux + u, uy + u, ux + u * 3, g, "#a8ffe0"); tri(c, ux - u, uy + u, ux - u * 3, g, ux + u * 3, g, "#a8ffe0"); c.globalAlpha = 1; }
      const dx = W * 0.4; c.fillStyle = "rgba(170,220,255,.35)"; c.beginPath(); c.moveTo(dx - u * 9, g); c.arc(dx, g, u * 9, Math.PI, 0); c.fill(); c.strokeStyle = "#cfe0f4"; c.lineWidth = 2; c.stroke();   // a moon-base dome
      R(dx - u * 10, g - u * 1.5, u * 20, u * 1.5, "#8a9ab8"); for (let k = 0; k < 4; k++) R(dx - u * 5 + k * u * 3, g - u * 4, u * 1.4, u * 2, Math.floor(t * 0.7 + k) % 4 === 0 ? "#fff6a0" : "#ffd23a"); R(dx + u * 7, g - u * 14, u * 0.4, u * 6, "#aab4c8"); if (Math.floor(t * 1.2) % 2) R(dx + u * 6.5, g - u * 14.8, u * 1.4, u * 1.4, "#ff5a5a");
      for (const [fx, h, col] of [[0.1, 12, "#5ae8ff"], [0.15, 8, "#b88aff"], [0.9, 14, "#b88aff"], [0.85, 9, "#5ae8ff"]]) { const x = W * fx, k = 0.6 + 0.4 * Math.sin(t * 1.6 + fx * 8); tri(c, x - u * 2, g, x, g - h * u, x + u * 2, g, col); c.globalAlpha = 0.25 * k; circ(c, x, g - h * u * 0.5, u * 5, col); c.globalAlpha = 1; }   // glowing crystals
    },
    front(t) {
      const { W, H, g, u } = dims(), c = ctx();
      for (const [fx, w] of [[0.15, 9], [0.42, 6], [0.62, 11], [0.88, 7]]) { const x = W * fx, y = g + 24 + (fx * 70) % 30; ell(c, x, y, u * w * 0.6, u * w * 0.15, "rgba(30,30,60,.38)"); ell(c, x, y - u * 0.3, u * w * 0.55, u * w * 0.11, "rgba(190,190,220,.18)"); }   // craters
      const fx = W * 0.72, fy = g + 6; R(fx, fy - u * 9, u * 0.5, u * 9, "#e8e8f0"); c.fillStyle = "#ff5a6a"; c.beginPath(); c.moveTo(fx + u * 0.5, fy - u * 9); for (let k = 0; k <= 6; k++) c.lineTo(fx + u * 0.5 + k * u * 0.8, fy - u * 8.4 + Math.sin(t * 3 + k * 0.7) * u * 0.4); for (let k = 6; k >= 0; k--) c.lineTo(fx + u * 0.5 + k * u * 0.8, fy - u * 6.4 + Math.sin(t * 3 + k * 0.7) * u * 0.4); c.fill();   // a little flag
      for (let i = 0; i < 4; i++) { const x = W * (0.2 + i * 0.22), y = g + 34 + (i % 2) * 20, k = 0.5 + 0.5 * Math.sin(t * 2 + i); R(x - u * 0.3, y - u * 4, u * 0.6, u * 4, "#4ad8a8"); c.globalAlpha = 0.3 + 0.4 * k; circ(c, x, y - u * 4.5, u * 1.8, "#7affd8"); c.globalAlpha = 1; circ(c, x, y - u * 4.5, u * 0.9, "#c8fff0"); }   // glow-bulbs
      visitor("Space World", t, (c2, x, y, uu) => { c2.fillStyle = "#ffe64a"; c2.beginPath(); for (let k = 0; k < 10; k++) { const a = k * TAU / 10 - 1.57 + t * 0.6, r = k % 2 ? uu * 1.1 : uu * 2.6; c2.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c2.fill(); tri(c2, x - uu * 4, y - uu * 5, x - uu * 1, y - uu * 1, x - uu * 0.4, y - uu * 2, "rgba(255,230,120,.5)"); }, "A fallen star!", "⭐");
    },
    tap(px, py) { return visitorTap("Space World", px, py, "A fallen star!", "⭐"); },
    music: { scale: [523.25, 659.25, 783.99, 987.77, 1174.66], wave: "sine", len: 4.5, vol: 0.016, att: 0.6, gap: [1.0, 2.2], drone: 55 },
  });

  // ------------------------------------------------------------------ 🏜️ Egypt World
  mk("Egypt World", {
    back(t) {
      const { W, g, u } = dims(), c = ctx();
      const sg = c.createRadialGradient(W * 0.8, g * 0.18, 4, W * 0.8, g * 0.18, u * 30); sg.addColorStop(0, "rgba(255,240,190,.55)"); sg.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = sg; c.fillRect(W * 0.8 - u * 32, 0, u * 64, g * 0.18 + u * 32);
      for (const [fx, h, w] of [[0.16, 26, 34], [0.38, 34, 46], [0.6, 20, 26]]) { const x = W * fx, hh = u * h, ww = u * w / 2;                                    // pyramids, lit from the sun side
        tri(c, x - ww, g, x, g - hh, x, g, "#f0c878"); tri(c, x, g, x, g - hh, x + ww, g, "#c8964a");
        c.strokeStyle = "rgba(120,80,30,.25)"; c.lineWidth = 1; for (let k = 1; k < 8; k++) { const y = g - hh * k / 8, f = 1 - k / 8; c.beginPath(); c.moveTo(x - ww * f, y); c.lineTo(x + ww * f, y); c.stroke(); } }
      const sx = W * 0.82; R(sx - u * 7, g - u * 4, u * 12, u * 4, "#d8a858"); R(sx - u * 7, g - u * 4, u * 12, u * 0.7, "#f0c878"); R(sx + u * 3, g - u * 9, u * 4, u * 5, "#d8a858"); R(sx + u * 2.5, g - u * 9.5, u * 5, u * 1.4, "#3a6ac8"); R(sx + u * 6.5, g - u * 5, u * 1.6, u * 2, "#d8a858");      // the sphinx
      for (const fx of [0.5, 0.96]) { const x = W * fx; tri(c, x - u * 1.4, g - u * 15, x, g - u * 18.5, x + u * 1.4, g - u * 15, "#ffd23a"); R(x - u * 1.4, g - u * 15, u * 2.8, u * 15, "#d8b060"); R(x - u * 1.4, g - u * 15, u * 0.8, u * 15, "#f0c878"); for (let k = 0; k < 5; k++) R(x - u * 0.4 + (k % 2) * u * 0.4, g - u * 13 + k * u * 2.3, u * 0.9, u * 0.9, "#8a5a22"); }   // obelisks with hieroglyphs
      const cx = ((t * 7) % (W + 240)) - 120; c.globalAlpha = 0.45; for (let k = 0; k < 3; k++) { const x = cx - k * u * 9, bob = Math.sin(t * 2 + k) * u * 0.4; ell(c, x, g - u * 3.6 + bob, u * 2.8, u * 1.5, "#5a3a1a"); circ(c, x, g - u * 5.6 + bob, u * 1.2, "#5a3a1a"); R(x + u * 2.4, g - u * 6.5 + bob, u * 0.9, u * 3, "#5a3a1a"); for (const lx of [-1.6, -0.6, 0.8, 1.8]) R(x + lx * u, g - u * 2.6, u * 0.6, u * 2.6, "#5a3a1a"); } c.globalAlpha = 1;   // a caravan far away
      c.globalAlpha = 0.07; for (let k = 0; k < 5; k++) R(0, g - u * 3 - k * u * 1.2 + Math.sin(t * 2 + k) * 2, W, u * 0.6, "#fff"); c.globalAlpha = 1;   // heat shimmer
    },
    front(t) {
      const { W, H, g, u } = dims(), c = ctx();
      for (let i = 0; i < 9; i++) { const y = g + 14 + i * ((H - g - 26) / 9); c.strokeStyle = "rgba(150,100,40,.22)"; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 14) c.lineTo(x, y + Math.sin(x / 40 + i + t * 0.3) * 3); c.stroke(); }
      c.globalAlpha = 0.3; for (let i = 0; i < 6; i++) { const x = ((t * 55 + i * W / 5) % (W + 120)) - 60, y = g + 10 + rs(i) * (H - g - 30); R(x, y, u * 5, u * 0.4, "#fff2c8"); } c.globalAlpha = 1;
      for (const fx of [0.05, 0.93]) { const x = W * fx, y = g + 26; R(x - u * 0.4, y - u * 8, u * 0.8, u * 8, "#5a3a1a"); R(x - u * 1.2, y - u * 9.4, u * 2.4, u * 1.4, "#8a5a22"); const fl = 0.8 + 0.2 * Math.sin(t * 9 + fx * 30); tri(c, x - u * 1, y - u * 9.4, x, y - u * (13 + fl * 1.5), x + u * 1, y - u * 9.4, "#ff9a2a"); tri(c, x - u * 0.5, y - u * 9.4, x, y - u * (11.5 + fl), x + u * 0.5, y - u * 9.4, "#ffe88a"); c.globalAlpha = 0.16; circ(c, x, y - u * 11, u * 7, "#ffb040"); c.globalAlpha = 1; }   // torches
      visitor("Egypt World", t, (c2, x, y, uu) => { ell(c2, x, y, uu * 1.8, uu * 2.4, "#2a8aa8"); ell(c2, x, y - uu * 0.6, uu * 1.2, uu * 1.2, "#5ad8e8"); circ(c2, x, y - uu * 2.6, uu * 0.9, "#1a5a78"); c2.strokeStyle = "#1a5a78"; c2.lineWidth = 2; for (const sd of [-1, 1]) for (let k = -1; k <= 1; k++) { c2.beginPath(); c2.moveTo(x + sd * uu * 1.4, y + k * uu * 1.1); c2.lineTo(x + sd * (uu * 2.8 + Math.sin(t * 12 + k) * 2), y + k * uu * 1.8); c2.stroke(); } }, "A golden scarab!", "🪲");
    },
    tap(px, py) { return visitorTap("Egypt World", px, py, "A golden scarab!", "🪲"); },
    music: { scale: [220, 277.18, 293.66, 369.99, 392, 440], wave: "triangle", len: 2.6, vol: 0.026, att: 0.04, gap: [0.9, 2.2], drone: 110 },
  });

  // ------------------------------------------------------------------ 🌋 Magma Ridge
  mk("Magma Ridge", {
    back(t) {
      const { W, g, u } = dims(), c = ctx();
      const lg = c.createLinearGradient(0, g * 0.4, 0, g); lg.addColorStop(0, "rgba(255,80,20,0)"); lg.addColorStop(1, `rgba(255,90,20,${0.4 + 0.1 * Math.sin(t * 1.5)})`); c.fillStyle = lg; c.fillRect(0, g * 0.4, W, g * 0.6);
      for (let i = 0; i < 9; i++) { const x = W * (i / 8) + rs(i) * 24 - 12, h = u * (12 + rs(i + 3) * 18), w = u * (5 + rs(i + 6) * 4); tri(c, x - w, g, x, g - h, x + w, g, i % 2 ? "#1a1214" : "#241a1c"); tri(c, x, g - h, x + w, g, x + w * 0.3, g, "#120c0e"); }   // basalt spires
      for (const fx of [0.22, 0.58, 0.86]) { const x = W * fx; for (let k = 0; k < 14; k++) { const y = g * 0.2 + k * (g * 0.8 / 14); R(x - u * 0.8 + Math.sin(t * 1.4 + k * 0.5 + fx * 9) * u * 0.3, y, u * 1.6, g * 0.8 / 14 + 1, k % 3 ? "#ff6a1a" : "#ffb03a"); } c.globalAlpha = 0.2; R(x - u * 3, g * 0.2, u * 6, g * 0.8, "#ff7a2a"); c.globalAlpha = 1; }   // lava falls
    },
    front(t) {
      const { W, H, g, u } = dims(), c = ctx();
      for (let i = 0; i < 8; i++) { const y = g + 16 + i * ((H - g - 30) / 8), a = 0.25 + 0.2 * Math.sin(t * 1.6 + i); c.strokeStyle = `rgba(255,${100 + i * 12},30,${a})`; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 18) c.lineTo(x, y + Math.sin(x / 33 + i * 2) * 5); c.stroke(); }
      for (let i = 0; i < 7; i++) { const ph = (t * 0.7 + i * 0.37) % 1, x = W * (0.08 + i * 0.14), y = g + 30 + (i % 3) * 22; if (ph < 0.5) { c.globalAlpha = 1 - ph * 2; c.strokeStyle = "#ffb03a"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, u * (0.6 + ph * 3), 0, TAU); c.stroke(); c.globalAlpha = 1; } }   // bubbling lava
      visitor("Magma Ridge", t, (c2, x, y, uu) => { tri(c2, x, y - uu * 3, x + uu * 2, y, x, y + uu * 3, "#ff6a1a"); tri(c2, x, y - uu * 3, x - uu * 2, y, x, y + uu * 3, "#ffb03a"); tri(c2, x, y - uu * 1.6, x + uu * 0.8, y, x, y + uu * 1.4, "#fff0a0"); }, "An ember crystal!", "🔥");
    },
    tap(px, py) { return visitorTap("Magma Ridge", px, py, "An ember crystal!", "🔥"); },
    music: { scale: [55, 65.41, 73.42, 82.41], wave: "sawtooth", len: 5, vol: 0.012, att: 1, gap: [2, 4.5], oct: 1 },
  });


  // ------------------------------------------------------------------ 🕳️ hidden cave doors (3 taps in a row) for Ocean, Egypt and Magma Ridge. Plant World's lives in worlds.js
  const entTaps = {};
  const ENTR = {
    "Ocean World": { core: "cobalt", fx: 0.48, w: 5, h: 6,
      draw(c, b, u, t, g) { ell(c, b.x + b.w / 2, g, u * 6.5, u * 4.2, "#1a3a58", Math.PI, 0); ell(c, b.x + b.w / 2, g, u * 4.2, u * 2.6, "#223f5e", Math.PI, 0); c.fillStyle = "#04101e"; c.beginPath(); c.moveTo(b.x + u * 1, g); c.lineTo(b.x + u * 1, g - u * 2.4); c.quadraticCurveTo(b.x + b.w / 2, g - u * 4.6, b.x + b.w - u * 1, g - u * 2.4); c.lineTo(b.x + b.w - u * 1, g); c.fill();
        c.globalAlpha = 0.1 + 0.1 * Math.max(0, Math.sin(t * 0.9)); R(b.x + u * 1.2, g - u * 2.2, b.w - u * 2.4, u * 2.2, "#6ab8ff"); c.globalAlpha = 1;
        for (let k = 0; k < 4; k++) { const ph = (t * 0.5 + k * 0.27) % 1; c.globalAlpha = 0.7 * (1 - ph); R(b.x + b.w / 2 + Math.sin(ph * 9 + k) * u, g - u * 2 - ph * u * 9, u * 0.5, u * 0.5, "#e8f8ff"); } c.globalAlpha = 1; } },
    "Egypt World": { core: "amber", fx: 0.38, w: 4, h: 5.5,
      draw(c, b, u, t, g) { const x = b.x, y = g - b.h; R(x, y + u, b.w, b.h - u, "#b8884a"); c.fillStyle = "#b8884a"; c.beginPath(); c.moveTo(x, y + u); c.quadraticCurveTo(x + b.w / 2, y - u * 1.2, x + b.w, y + u); c.fill(); R(x + u * 0.5, y + u * 1.4, b.w - u, b.h - u * 1.4, "#8a5e2e");
        c.strokeStyle = "rgba(60,36,10,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x + b.w / 2, y + u * 1.2); c.lineTo(x + b.w / 2, g); c.stroke();
        const a = 0.2 + 0.35 * Math.max(0, Math.sin(t * 0.8)), cx = x + b.w / 2, cy = y + u * 2.8; c.globalAlpha = a; c.strokeStyle = "#ffcf5a"; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, u * 0.7, 0, TAU); c.moveTo(cx, cy + u * 0.7); c.lineTo(cx, cy + u * 2.6); c.moveTo(cx - u * 1, cy + u * 1.4); c.lineTo(cx + u * 1, cy + u * 1.4); c.stroke(); c.globalAlpha = 1; } },
    "Magma Ridge": { core: "crimson", fx: 0.7, w: 4, h: 9,
      draw(c, b, u, t, g) { const x = b.x + b.w / 2; c.strokeStyle = `rgba(255,${80 + 60 * Math.max(0, Math.sin(t * 1.3))},30,${0.4 + 0.3 * Math.max(0, Math.sin(t * 1.3))})`; c.lineWidth = 3; c.beginPath(); c.moveTo(x, g); for (let k = 1; k <= 8; k++) c.lineTo(x + (k % 2 ? -1 : 1) * u * 0.7, g - k * u); c.stroke(); c.globalAlpha = 0.12 + 0.1 * Math.max(0, Math.sin(t * 1.3)); R(x - u * 1.6, g - u * 8.5, u * 3.2, u * 8.5, "#ff6a2a"); c.globalAlpha = 1; } },
  };
  function entDraw(name, t) { const e = ENTR[name]; if (!e) return; const { W, g, u } = dims(), b = { x: W * e.fx - e.w * u / 2, y: g - e.h * u, w: e.w * u, h: e.h * u }, c = ctx(); e.draw(c, b, u, t, g); const n = entTaps[name]; if (n && n.k > 0 && Date.now() - n.at < 4000) { c.fillStyle = `rgba(255,220,150,${0.14 * n.k})`; c.fillRect(b.x, b.y + 4, b.w, b.h - 4); } }
  function entTap(name, px, py) {
    const e = ENTR[name]; if (!e) return false; const { W, g, u } = dims(), x = W * e.fx - e.w * u / 2, y = g - e.h * u;
    if (px < x - 10 || px > x + e.w * u + 10 || py < y - 6 || py > g + 6) return false;
    const now = Date.now(), n = entTaps[name] || (entTaps[name] = { k: 0, at: 0 }); n.k = now - n.at > 4000 ? 1 : n.k + 1; n.at = now;
    if (n.k >= 3) { n.k = 0; E().sfx("fanfare"); E().enterCave(e.core); } else E().sfx("pop"); return true;
  }
  for (const nm of Object.keys(ENTR)) {                                          // add the door to each world's scene and its tap handling
    const df = B.def(nm), b0 = df.back, t0 = df.tap; df.back = (t) => { b0(t); entDraw(nm, t); }; df.tap = (px, py) => entTap(nm, px, py) || t0(px, py);
  }

  // ------------------------------------------------------------------ the Nexus caves, remastered: each draws the whole backdrop (the sleeper and its slab are drawn by app.js on top)
  const cavBase = (c, W, H, g, u, top, bot, wall, floor, edge) => {
    const gr = c.createLinearGradient(0, 0, 0, g); gr.addColorStop(0, top); gr.addColorStop(1, bot); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.fillStyle = wall; c.fillRect(0, 0, W, u * 3); for (let x = 0; x < W; x += u * 6) { const h = u * (3 + Math.abs(Math.sin(x * 0.31 + 1)) * 8); c.beginPath(); c.moveTo(x, u * 2); c.lineTo(x + u * 3, u * 2 + h); c.lineTo(x + u * 6, u * 2); c.fill(); }
    c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.1, 0); c.quadraticCurveTo(W * 0.02, g * 0.5, W * 0.08, g); c.lineTo(0, g); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(W * 0.9, 0); c.quadraticCurveTo(W * 0.98, g * 0.5, W * 0.92, g); c.lineTo(W, g); c.fill();
    c.fillStyle = floor; c.fillRect(0, g, W, H - g); c.fillStyle = edge; c.fillRect(0, g, W, 5);
  };
  B.addCave("cobalt", (t) => {                                                   // 🌊 a sunken grotto: surface light, drifting jellyfish, glowing crystals, pearls on the sand
    const { W, H, g, u } = dims(), c = ctx(); cavBase(c, W, H, g, u, "#020b1c", "#0c2c5a", "#06142c", "#0c1e3a", "#2a5a8a");
    c.save(); c.globalAlpha = 0.13 + 0.05 * Math.sin(t * 0.7); c.fillStyle = "#bfe8ff"; c.beginPath(); c.moveTo(W * 0.38, 0); c.lineTo(W * 0.62, 0); c.lineTo(W * 0.78, g); c.lineTo(W * 0.22, g); c.fill(); c.restore();
    for (let i = 0; i < 5; i++) { const x = W * (0.12 + i * 0.19) + Math.sin(t * 0.4 + i * 2) * 24, y = g * (0.25 + 0.4 * rs(i + 3)) + Math.sin(t * 0.8 + i) * 14, r = u * (2 + (i % 3));     // jellyfish
      c.globalAlpha = 0.28; circ(c, x, y, r * 2.4, "#6ab8ff"); c.globalAlpha = 0.85; ell(c, x, y, r, r * 0.8, "#9ad8ff", Math.PI, 0); c.strokeStyle = "#9ad8ff"; c.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * r * 0.4, y); c.quadraticCurveTo(x + k * r * 0.4 + Math.sin(t * 2 + k + i) * 5, y + r * 1.4, x + k * r * 0.3, y + r * 2.4); c.stroke(); } c.globalAlpha = 1; }
    for (const [fx, h, col] of [[0.1, 16, "#4a90ff"], [0.16, 24, "#6ab0ff"], [0.88, 20, "#4a90ff"], [0.93, 13, "#7ac8ff"]]) { const x = W * fx, hh = h * u / 3, k = 0.6 + 0.4 * Math.sin(t * 1.5 + fx * 9); tri(c, x - hh * 0.3, g, x, g - hh, x + hh * 0.3, g, col); c.globalAlpha = 0.25 * k; circ(c, x, g - hh * 0.5, hh * 0.9, col); c.globalAlpha = 1; }
    for (let i = 0; i < 9; i++) { const x = W * (0.06 + i * 0.11) + rs(i + 5) * 12, y = g + 14 + rs(i + 9) * (H - g - 36), k = 0.5 + 0.5 * Math.sin(t * 2 + i); circ(c, x, y, u * 0.9, "#f0f4ff"); c.globalAlpha = 0.5 * k; circ(c, x, y, u * 2, "#bfe8ff"); c.globalAlpha = 1; }   // pearls
    c.globalAlpha = 0.12; for (let i = 0; i < 6; i++) ell(c, W * (0.1 + i * 0.17) + Math.sin(t * 0.6 + i) * 20, g + 20 + (i % 3) * 18, u * 7, u * 1.2, "#9ad8ff"); c.globalAlpha = 1;      // light on the floor
    for (let i = 0; i < 12; i++) { const ph = (t * 0.2 + rs(i) * 4) % 1; c.globalAlpha = 0.6 * (1 - ph); R(rs(i + 1) * W + Math.sin(ph * 8 + i) * 8, g - ph * g * 0.9, u * 0.6, u * 0.6, "#e8f8ff"); } c.globalAlpha = 1;
  });
  B.addCave("amber", (t) => {                                                    // 🏺 a tomb chamber: stone bricks, hieroglyph pillars, torches, treasure and drifting dust
    const { W, H, g, u } = dims(), c = ctx(); cavBase(c, W, H, g, u, "#140c04", "#4a300c", "#24160a", "#2e1e0a", "#7a5a22");
    c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 1; for (let y = u * 4; y < g; y += u * 4) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = ((y / (u * 4)) % 2) * u * 5; x < W; x += u * 10) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + u * 4); c.stroke(); } }
    for (const fx of [0.14, 0.86]) { const x = W * fx; R(x - u * 2.6, u * 3, u * 5.2, g - u * 3, "#6a4a22"); R(x - u * 2.6, u * 3, u * 1, g - u * 3, "#8a6a32"); R(x - u * 3.2, g - u * 2, u * 6.4, u * 2, "#4a3216"); R(x - u * 3.2, u * 2, u * 6.4, u * 2, "#4a3216");
      for (let k = 0; k < 7; k++) { c.fillStyle = "#c89a3a"; c.fillRect(x - u * 1.4 + (k % 2) * u * 1.4, u * 6 + k * u * 3.4, u * 1.1, u * 1.1); } }      // hieroglyph pillars
    for (const fx of [0.3, 0.7]) { const x = W * fx, y = g * 0.42, fl = 0.8 + 0.2 * Math.sin(t * 9 + fx * 30); R(x - u * 0.4, y, u * 0.8, u * 3, "#4a3216"); tri(c, x - u * 1.2, y, x, y - u * (3.6 + fl), x + u * 1.2, y, "#ff9a2a"); tri(c, x - u * 0.6, y, x, y - u * (2.4 + fl * 0.6), x + u * 0.6, y, "#ffe88a"); const gl = c.createRadialGradient(x, y - u * 2, 2, x, y - u * 2, u * 14); gl.addColorStop(0, `rgba(255,170,60,${0.35 * fl})`); gl.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = gl; c.fillRect(x - u * 14, y - u * 16, u * 28, u * 28); }   // torches
    c.save(); c.globalAlpha = 0.1; c.fillStyle = "#ffe0a0"; c.beginPath(); c.moveTo(W * 0.43, 0); c.lineTo(W * 0.57, 0); c.lineTo(W * 0.7, g); c.lineTo(W * 0.3, g); c.fill(); c.restore();
    for (const [fx, n] of [[0.24, 9], [0.78, 11]]) { const x = W * fx; for (let k = 0; k < n; k++) { const xx = x + (rs(k + fx * 9) - 0.5) * u * 9, yy = g - rs(k + 3) * u * 2.5 - u * 0.5; R(xx, yy, u * 1.2, u * 0.9, k % 3 ? "#ffd23a" : "#ffe88a"); } ell(c, x, g, u * 6, u * 1.6, "#ffd23a", Math.PI, 0); }      // treasure piles
    c.fillStyle = "#ffe8a8"; for (let i = 0; i < 24; i++) { const x = (i * 71.3 + t * 6 * (1 + i % 3)) % W, y = ((i * 43 + t * 3) % (g - 10)); c.globalAlpha = 0.15 + 0.35 * Math.abs(Math.sin(t * 0.7 + i)); c.fillRect(x, y, 2, 2); } c.globalAlpha = 1;
  });
  B.addCave("crimson", (t) => {                                                  // 🌋 a lava chamber: black basalt, lava falls, glowing cracks, a river across the floor
    const { W, H, g, u } = dims(), c = ctx(); cavBase(c, W, H, g, u, "#0c0202", "#5a1406", "#160606", "#1c0a08", "#5a1c10");
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);
    for (const fx of [0.12, 0.3, 0.72, 0.9]) { const x = W * fx, h = u * (14 + 6 * rs(fx * 9)); R(x - u * 2.4, g - h, u * 4.8, h, "#1c1214"); R(x - u * 2.4, g - h, u * 1, h, "#2e2024"); c.strokeStyle = `rgba(255,${90 + 40 * pulse},30,${0.4 + 0.3 * pulse})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x + u * 0.4, g); for (let k = 1; k < 7; k++) c.lineTo(x + (k % 2 ? -1 : 1) * u * 0.6, g - h * k / 7); c.stroke(); }     // basalt columns with glowing cracks
    for (const fx of [0.46, 0.56]) { const x = W * fx; for (let k = 0; k < 10; k++) R(x - u * 0.6 + Math.sin(t * 1.5 + k * 0.5 + fx * 9) * u * 0.3, u * 2 + k * (g * 0.55 / 10), u * 1.2, g * 0.55 / 10 + 1, k % 3 ? "#ff6a1a" : "#ffb03a"); c.globalAlpha = 0.18; R(x - u * 2.4, u * 2, u * 4.8, g * 0.6, "#ff7a2a"); c.globalAlpha = 1; }   // lava falls from the roof
    const ry = g + (H - g) * 0.5; c.fillStyle = "#c83a10"; c.beginPath(); c.moveTo(0, ry - u * 1.6); for (let x = 0; x <= W; x += 16) c.lineTo(x, ry - u * 1.6 + Math.sin(x / 40 + t * 1.2) * 3); for (let x = W; x >= 0; x -= 16) c.lineTo(x, ry + u * 1.6 + Math.sin(x / 33 + t) * 3); c.fill();
    c.fillStyle = "#ff9a2a"; c.beginPath(); c.moveTo(0, ry - u * 0.6); for (let x = 0; x <= W; x += 16) c.lineTo(x, ry - u * 0.6 + Math.sin(x / 40 + t * 1.2 + 1) * 3); for (let x = W; x >= 0; x -= 16) c.lineTo(x, ry + u * 0.6 + Math.sin(x / 33 + t + 1) * 3); c.fill();
    c.globalAlpha = 0.18 + 0.08 * pulse; R(0, g - u * 6, W, u * 6 + (ry - g), "#ff5a1a"); c.globalAlpha = 1;
    for (let i = 0; i < 20; i++) { const ph = (t * 0.25 + rs(i) * 5) % 1, x = rs(i + 2) * W + Math.sin(ph * 6 + i) * 10; c.globalAlpha = 1 - ph; R(x, g - ph * g * 0.9, u * 0.5, u * 0.5, i % 3 ? "#ffb03a" : "#ff6a1a"); } c.globalAlpha = 1;       // embers
  });

  // ------------------------------------------------------------------ 🏘️ Town
  const hillH = (x) => { const xs = Math.floor(x / 6) * 6; return 26 + 14 * Math.sin(xs / 70) + 8 * Math.sin(xs / 23); };      // the town's hill line (same formula as app.js), so houses sit on it
  let wishDay = "";
  mk("Town", {
    back(t, o) {
      const { W, H, g, u } = dims(), c = ctx(), night = o.night, dusk = o.dusk, winter = o.sea === "winter", lit = night || dusk;
      const roofs = o.sea === "autumn" ? ["#c8602a", "#a8402a", "#d8902a"] : o.sea === "spooky" ? ["#4a3a6a", "#3a2a5a", "#5a2a4a"] : ["#d8584a", "#4a7ac8", "#c88a3a"];
      for (let i = 0; i < 9; i++) {                                                  // a far-off village on the hills: little houses, a steeple, chimney smoke
        const x = W * (0.03 + i * 0.115) + rs(i) * 10, w = u * (4 + rs(i + 2) * 3), h = u * (3 + rs(i + 5) * 2.6), y = g - Math.min(...[-1, -0.5, 0, 0.5, 1].map((k) => hillH(x + k * w))) + 3;      // sit on the lowest point under the house so no corner hangs in the air
        c.globalAlpha = night ? 0.95 : 0.8; R(x - w, y - h, w * 2, h, night ? "#46467a" : "#f0e4d0"); tri(c, x - w - u * 0.6, y - h, x, y - h - u * 3, x + w + u * 0.6, y - h, winter ? "#f4f8ff" : roofs[i % 3]); c.globalAlpha = 1;
        if (lit) { c.globalAlpha = night ? 0.9 : 0.5; R(x - u * 0.8, y - h * 0.7, u * 1.4, u * 1.4, "#ffd870"); c.globalAlpha = 1; }
        if (i % 3 === 1) { c.globalAlpha = 0.35; for (let k = 0; k < 3; k++) circ(c, x + w * 0.5 + Math.sin(t + k + i) * u, y - h - u * 3.6 - ((t * 7 + k * 6) % (u * 7)), u * (0.8 + k * 0.4), night ? "#a8a8c8" : "#ffffff"); c.globalAlpha = 1; }
      }
      { const sx = W * 0.455, sy = g - Math.min(hillH(sx - u * 2), hillH(sx), hillH(sx + u * 2)) + 3; tri(c, sx - u * 2, sy - u * 6, sx, sy - u * 15, sx + u * 2, sy - u * 6, "#8a6a4a"); R(sx - u * 1.6, sy - u * 6, u * 3.2, u * 6, night ? "#46467a" : "#e8d8c0"); if (night) R(sx - u * 0.5, sy - u * 4, u, u * 1.6, "#ffd870"); }   // a steeple (behind where the Manor goes)
      const by = g * 0.2, cols = ["#ff7a7a", "#ffd23a", "#7ad8ff", "#8af05a"];        // bunting across the sky
      c.strokeStyle = "rgba(60,50,70,.5)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, by); c.quadraticCurveTo(W * 0.25, by + u * 6, W * 0.5, by); c.quadraticCurveTo(W * 0.75, by + u * 6, W, by); c.stroke();
      for (let k = 0; k < 20; k++) { const f = (k + 0.5) / 20, x = W * f, y = by + (f < 0.5 ? Math.sin(f * 2 * Math.PI) : Math.sin((f - 0.5) * 2 * Math.PI)) * u * 3 + u * 0.4, sw = Math.sin(t * 2 + k) * 1.5; tri(c, x - u, y, x + u, y, x + sw, y + u * 2.2, winter ? ["#ff7a7a", "#f4f8ff"][k % 2] : cols[k % 4]); }
    },
    front(t, o) { },
    tap(px, py) {
      const { W, g, u } = dims(), fx = W * 0.9; if (Math.abs(px - fx) > u * 7 || py < g - u * 9 || py > g + u * 10) return false;     // the fountain: make a wish once a day
      const e = E(), s = e.save(), day = new Date().toDateString();
      if (s.wishDay === day) { e.sfx("pop"); e.toast("⛲ Your wish is already on its way.", 2.2); return true; }
      s.wishDay = day; wishDay = day; e.sfx("fanfare"); e.hearts(5); e.toast("⛲ You made a wish… +5 💖", 3); e.persist(true); return true;
    },
    music: { scale: [392, 440, 523.25, 587.33, 659.25], wave: "sine", len: 2.2, vol: 0.011, att: 0.02, gap: [1.4, 3] },
  });
  // the town's foreground (lamps, fence, fountain) is drawn from town() right after the back layer, since the town has no separate front hook
  const townBack = B.town;
  B.town = function (t, o) {
    townBack(t, o);
    const { W, H, g, u } = dims(), c = ctx(), lit = o.night || o.dusk;
    c.fillStyle = o.sea === "winter" ? "#c8d0e0" : "#b8a890"; c.fillRect(0, g + 6, W, u * 2.4); for (let x = 0; x < W; x += u * 5) R(x, g + 6, 1, u * 2.4, "rgba(0,0,0,.12)");   // a cobbled path along the ground edge
    for (const fx of [0.045, 0.35, 0.65, 0.975]) {                                                      // lamp posts, lit at dusk (the slots at 13%, 27%, 50% and 78% stay open)
      const x = W * fx; R(x - u * 0.4, g - u * 11, u * 0.8, u * 11.5, "#2a2a34"); R(x - u * 1.4, g - u * 12.4, u * 2.8, u * 1.6, "#2a2a34"); R(x - u * 1, g - u * 12, u * 2, u * 1.2, lit ? "#ffe8a0" : "#d8d8e0");
      if (lit) { const gr = c.createRadialGradient(x, g - u * 11.4, 2, x, g - u * 11.4, u * 12); gr.addColorStop(0, "rgba(255,225,140,.45)"); gr.addColorStop(1, "rgba(255,225,140,0)"); c.fillStyle = gr; c.fillRect(x - u * 12, g - u * 24, u * 24, u * 24); }
    }
    const fx = W * 0.9, fy = g + 4;                                                                       // the wishing fountain
    ell(c, fx, fy, u * 6, u * 1.8, "#7a8a9a"); ell(c, fx, fy - u * 0.5, u * 5, u * 1.3, "#6ac8f0"); R(fx - u * 0.8, fy - u * 5, u * 1.6, u * 5, "#9aa8b8"); ell(c, fx, fy - u * 5, u * 2.6, u * 0.9, "#9aa8b8");
    c.strokeStyle = "rgba(190,235,255,.85)"; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(fx, fy - u * 5.4); c.quadraticCurveTo(fx + k * u * 1.4, fy - u * 8 + Math.sin(t * 5 + k) * 2, fx + k * u * 2.2, fy - u * 0.8); c.stroke(); }
    if (wishDay !== new Date().toDateString() && Math.floor(t * 2) % 2) R(fx - 3, fy - u * 9.6, 6, 6, "#ffd23a");
    for (let x = u * 2; x < W; x += u * 8) { if (Math.abs(x - W * 0.5) < W * 0.12) continue; R(x, g + 1, u * 0.8, u * 3, o.sea === "winter" ? "#f4f8ff" : "#fff"); }   // a low picket fence, skipped around the Manor's spot
  };

  // ------------------------------------------------------------------ 🏚️ the Manor and 🧪 the Peddler's stall, remastered (app.js keeps their taps and rules)
  B.manor = function (t, m, night) {
    const { W, g } = dims(), c = ctx(), u = m.u, x0 = Math.round(m.x - m.w / 2), y0 = g - m.h + 2, X = (x) => x0 + x * u, Y = (y) => y0 + y * u;
    const rect = (x, y, w, h, col) => R(X(x), Y(y), w * u, h * u, col);
    for (let i = 0; i < 3; i++) { const bx = m.x + Math.cos(t * 0.5 + i * 2.1) * u * 16, by = Y(-1) + Math.sin(t * 0.8 + i * 2.1) * u * 3; if (night) { c.globalAlpha = 0.9; tri(c, bx - u, by, bx, by - u * 0.6 + Math.sin(t * 14 + i) * u * 0.6, bx + u, by, "#120a1c"); c.globalAlpha = 1; } }   // bats circle the towers at night
    const flash = night && (t % 14) < 0.18;
    rect(-2, 8, 34, 14, "#161022"); rect(0, 9, 30, 13, "#352648"); for (let k = 0; k < 6; k++) rect(0, 10 + k * 2, 30, 0.12, "rgba(0,0,0,.3)");      // main hall, with brick lines
    rect(0, 9, 30, 0.8, "#4e3a6a"); rect(-1, 8.4, 32, 1, "#241838");
    for (const tx of [1, 21]) { rect(tx, 3, 8, 6, "#161022"); rect(tx + 1, 4, 6, 18, "#3e2c58"); rect(tx + 1, 4, 1.2, 18, "#5a4278"); tri(c, X(tx - 1), Y(4), X(tx + 4), Y(-5), X(tx + 9), Y(4), "#241838"); tri(c, X(tx + 4), Y(-5), X(tx + 9), Y(4), X(tx + 6), Y(4), "#161022"); rect(tx + 3.8, -7, 0.4, 2.4, "#161022"); }        // twin towers with pointed roofs
    tri(c, X(7), Y(9), X(15), Y(-1), X(23), Y(9), "#241838"); tri(c, X(15), Y(-1), X(23), Y(9), X(17), Y(9), "#161022"); rect(18, 1, 2, 4, "#161022");           // gable and chimney
    const bat = 1 + 0.05 * Math.sin(t * 2); c.save(); c.translate(X(15), Y(-2.4)); c.scale(bat, bat); c.fillStyle = "#161022"; c.fillRect(-u * 1.4, -u * 0.4, u * 2.8, u * 0.8); c.fillRect(-u * 0.4, -u * 1.4, u * 0.8, u * 1.4); c.restore();   // a weather-vane bat
    const lit = night ? 0.9 : 0.45;
    [[3, 5.2], [23, 5.2], [3, 12], [9.5, 12], [19.5, 12], [25.5, 12], [13, 4]].forEach(([wx, wy], i) => {                                                    // arched windows with candle flicker
      const fl = lit * (0.78 + 0.22 * Math.sin(t * (5 + i) + i * 1.7)) * (flash ? 1.6 : 1); c.fillStyle = "#0e0818"; c.fillRect(X(wx) - 2, Y(wy) - 2, u * 2.6 + 4, u * 3.4 + 2); c.beginPath(); c.arc(X(wx) + u * 1.3, Y(wy) - 2, u * 1.3 + 2, Math.PI, 0); c.fill();
      c.globalAlpha = Math.min(1, fl); c.fillStyle = "#ffb85a"; c.fillRect(X(wx), Y(wy), u * 2.6, u * 3.2); c.beginPath(); c.arc(X(wx) + u * 1.3, Y(wy), u * 1.3, Math.PI, 0); c.fill(); c.globalAlpha = 1; c.fillStyle = "#0e0818"; c.fillRect(X(wx) + u * 1.2, Y(wy) - u, 2, u * 4.2); });
    if (night) { const sx = X(15) + Math.sin(t * 0.6) * u * 3; c.fillStyle = "#0e0818"; c.fillRect(sx, Y(12.8), u * 1, u * 2.4); c.fillRect(sx - u * 0.2, Y(12.4), u * 1.4, u * 0.8); }     // something moves behind a window
    rect(12.4, 14, 5.2, 8, "#0c0714"); c.fillStyle = "#0c0714"; c.beginPath(); c.arc(X(15), Y(14), u * 2.6, Math.PI, 0); c.fill(); rect(13.4, 15, 3.2, 7, "#5a3a22"); rect(15.2, 18.6, 0.8, 0.8, "#e8c030");   // the door
    c.globalAlpha = 0.18 + 0.1 * Math.sin(t * 3); rect(12, 22, 6, 0.7, "#ffb85a"); c.globalAlpha = 1;
    rect(11, 21.4, 8, 0.9, "#4e3a6a"); rect(10, 22, 10, 0.8, "#3e2c58");
    c.strokeStyle = "#0c0714"; c.lineWidth = Math.max(2, u * 0.45); for (let k = -2; k <= 32; k += 2) { if (k >= 11 && k <= 19) continue; c.beginPath(); c.moveTo(X(k), Y(22.4)); c.lineTo(X(k), Y(19.2)); c.stroke(); tri(c, X(k) - u * 0.4, Y(19.4), X(k), Y(18.2), X(k) + u * 0.4, Y(19.4), "#0c0714"); } c.beginPath(); c.moveTo(X(-2), Y(20.4)); c.lineTo(X(11), Y(20.4)); c.moveTo(X(19), Y(20.4)); c.lineTo(X(32), Y(20.4)); c.stroke();         // an iron fence with a gate
    c.strokeStyle = "#1a1018"; c.lineWidth = u * 0.8; c.beginPath(); c.moveTo(X(-5), g); c.quadraticCurveTo(X(-5.4), Y(15), X(-4), Y(11)); c.moveTo(X(-4.7), Y(15)); c.lineTo(X(-7), Y(12.6)); c.moveTo(X(-4.2), Y(12)); c.lineTo(X(-2.8), Y(9.6)); c.stroke();      // a dead tree
    for (let i = 0; i < 5; i++) { const fx = x0 + ((i * 0.23 + t * 0.012) % 1.2) * m.w * 1.3 - m.w * 0.2; c.globalAlpha = 0.16; ell(c, fx, g - u * 0.4, u * 6, u * 1.4, night ? "#a8a0c8" : "#ffffff"); } c.globalAlpha = 1;      // fog rolling along the ground
    if (flash) { c.globalAlpha = 0.18; c.fillStyle = "#d8e0ff"; c.fillRect(0, 0, W, g); c.globalAlpha = 1; }
  };
  B.peddler = function (t, pd, avail) {
    const { g } = dims(), c = ctx(), u = pd.u, x0 = pd.x - 8 * u, y0 = g - 14 * u, bob = Math.sin(t * 2) * u * 0.35, X = (x) => x0 + x * u, Y = (y) => y0 + y * u, rect = (x, y, w, h, col) => R(X(x), Y(y), w * u, h * u, col);
    rect(0, 2.4, 0.9, 11.6, "#4a3220"); rect(15, 2.4, 0.9, 11.6, "#4a3220");                                                                                    // awning poles
    for (let k = 0; k < 8; k++) tri(c, X(-1 + k * 2.25), Y(2.6), X(1.25 + k * 2.25), Y(2.6), X(0.1 + k * 2.25), Y(4.4 + Math.sin(t * 1.5 + k) * 0.15), k % 2 ? "#e8c050" : "#6a3aa8"); for (let k = 0; k < 8; k++) rect(-1 + k * 2.25, 1.2, 2.25, 1.5, k % 2 ? "#e8c050" : "#6a3aa8"); tri(c, X(-1.2), Y(1.2), X(8), Y(-0.6), X(17.2), Y(1.2), "#4a2a80");   // a striped awning
    const sw = Math.sin(t * 1.6) * u * 0.6, lx = X(14.2) + sw; c.strokeStyle = "#3a2a18"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(14.2), Y(4.4)); c.lineTo(lx, Y(6.2)); c.stroke(); circ(c, lx, Y(6.8), u * 0.9, "#ffd870"); c.globalAlpha = 0.25; circ(c, lx, Y(6.8), u * 3, "#ffc050"); c.globalAlpha = 1;   // a swaying lantern
    rect(5, 6, 6, 4.6 , "#2a1858"); rect(4.4, 4.2, 7.2, 2.2, "#3a1a6a"); rect(6.4, 2.6, 3.2, 2, "#3a1a6a"); tri(c, X(5.4), Y(4.4), X(8), Y(0.4), X(10.6), Y(4.4), "#3a1a6a");      // the cloaked figure and hat
    rect(6, 5.6 + bob / u, 4, 2.6, "#f0d0b0"); const bl = Math.floor(t * 0.6) % 6 === 0 ? 0.2 : 1; rect(6.8, 6.4 + bob / u, 0.9, 0.9 * bl, "#14101e"); rect(8.6, 6.4 + bob / u, 0.9, 0.9 * bl, "#14101e"); rect(7.4, 7.4 + bob / u, 1.2, 0.3, "#8a4a3a");
    rect(0, 10.6, 16, 1.8, "#8a5a2a"); rect(0, 10.6, 16, 0.5, "#b07a3a"); rect(0.6, 12.4, 14.8, 1.6, "#5a3a1a");                                               // the counter
    [["#ff6ac8", 1.2], ["#6ae8ff", 4.2], ["#ffd23a", 11], ["#8aff7a", 13.2]].forEach(([col, bx], i) => { rect(bx, 8.2, 1.6, 2.4, col); rect(bx + 0.3, 7.4, 1, 0.9, "#dfe6f5"); c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 2 + i); circ(c, X(bx + 0.8), Y(9.4), u * 2.2, col); c.globalAlpha = 1; const ph = (t * 0.6 + i * 0.3) % 1; c.globalAlpha = 1 - ph; R(X(bx + 0.7) + Math.sin(ph * 8) * u * 0.5, Y(7.2) - ph * u * 3, u * 0.4, u * 0.4, col); c.globalAlpha = 1; });   // bottles that glow and fizz
    const cx = X(-3.6); ell(c, cx, g - u * 1.8, u * 2.6, u * 2.2, "#1c1424"); R(cx - u * 2.6, g - u * 4, u * 5.2, u * 0.9, "#2a2034"); ell(c, cx, g - u * 4, u * 2.2, u * 0.7, "#6aff7a");       // a bubbling cauldron
    for (let k = 0; k < 4; k++) { const ph = (t * 0.45 + k * 0.25) % 1; c.globalAlpha = 0.5 * (1 - ph); circ(c, cx + Math.sin(ph * 6 + k * 2) * u * 1.2, g - u * 4.5 - ph * u * 7, u * (0.7 + ph), "#9affa8"); } c.globalAlpha = 1;
    if (avail) { c.fillStyle = "#ffd23a"; c.font = "800 " + (11 + u) + "px sans-serif"; c.textAlign = "center"; c.fillText("!", pd.x, Y(-2) + Math.round(Math.sin(t * 4) * 3)); }
  };
})();
