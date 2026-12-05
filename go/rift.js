/* 🟡🔴 The Gilded Room: a secret 2D room that pulses from gold to red in waves, with the statue of a Blip nobody has met yet. A shimmering crack
   appears in town (0.001% of visits, always in dev). Tap the statue when the room is fully gold, then again when it is fully red.
   BlipRift.init({setOpen, reward}); BlipRift.open() */
(function () {
  "use strict";
  let api = null, open = false, t = 0, raf = 0, AC = null, msg = "", msgUntil = 0, g, hover = false, dark = false, dTap = false, dFree = false, dT0 = 0, closing = false, speaking = 0, stage = 0, done = false, t0 = 0, doneAt = 0;
  const LW = 320, LH = 180, $ = (id) => document.getElementById(id);
  const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return AC; };
  function tone(f, d, type = "sine", v = 0.06, slide = 0) {
    const a = ac(); if (!a) return; const o = a.createOscillator(), gn = a.createGain(); o.type = type; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), a.currentTime + d);
    gn.gain.value = v; gn.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(gn); gn.connect(a.destination); o.start(); o.stop(a.currentTime + d);
  }
  // after the room is solved the statue speaks, then slowly shatters and the shade underneath is revealed
  const LINES = ["My, my... look who we have here.", "You know, I miss the quiet. It was a simpler time—just me and the darkness around my mere being.", "Peaceful... until a sudden spark—your “Firstlight”—pierced the dark.",
    "After that, I drifted through the cold Void, drawn to the hum of your little world.", "Your planet, the creatures on it, those shiny Nexus Orbs... it fascinated me.",
    "Therefore, I hollowed out your stone idol and chose this little Blip as my vessel.", "And now I've found you...", "and I want to thank you for letting me out."];
  const DUR = LINES.map((l) => Math.max(2.8, 1.6 + l.length * 0.055)), STARTS = DUR.map((_, k) => DUR.slice(0, k).reduce((a, b) => a + b, 0)), CRACK_T = 4.5, FALL_T = 11, SHATTER_T = CRACK_T + FALL_T;           // longer lines stay up longer
  const talkEnd = () => STARTS[STARTS.length - 1] + DUR[DUR.length - 1], lineAt = (e) => { let k = 0; while (k + 1 < LINES.length && e >= STARTS[k + 1]) k++; return k; };
  const phase = () => (!done ? 0 : t - doneAt < talkEnd() ? 1 : t - doneAt < talkEnd() + SHATTER_T ? 2 : 3);                 // 1 talks (still whole), 2 cracks then shatters, 3 Mirrorshade
  const sh = (x, y) => { const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return n - Math.floor(n); };
  const GOLD = [255, 200, 40], RED = [210, 36, 40];
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const rgb = (c, m = 1) => "rgb(" + c.map((v) => Math.max(0, Math.min(255, Math.round(v * m)))).join(",") + ")";
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const level = () => 0.5 + 0.5 * Math.sin((t - t0) * 0.45 - Math.PI / 2);           // 0 = gold, 1 = red, a slow 14 s cycle that starts on gold
  const wave = (x, y) => Math.max(0, Math.min(1, level() + 0.3 * Math.sin(x * 0.045 + y * 0.03 - (t - t0) * 1.1) * Math.sin((t - t0) * 0.45)));
  // the statue: a Blip that is not in the Zoo (yet). Left half, 8 columns x 12 rows, mirrored. o outline, b stone, y crown and rays, r inlay, p cheeks.
  const HALF = ["........", "........", "..oooooo", ".obbbbbb", "oBbbbbbb", "obbbbbbb", "obbbbbbb", "obpbbbbb", "obbbbbbb", ".obbbbBb", "..oBbbbb", "...ooooo"];
  const GREY = { o: 52, b: 150, B: 112, y: 205, r: 96, p: 172 };
  const BODY = HALF.map((r) => r + r.split("").reverse().join(""));
  const makeShards = (BODY) => { const X0 = 112 - 6, Y0 = 38 - 6, CW = 12, NX = 10, NY = 8, P = [], out = [];                  // a jittered grid split into triangles = a glass-like break pattern
    for (let r = 0; r < NY; r++) for (let c = 0; c < NX; c++) { const edge = r === 0 || c === 0 || r === NY - 1 || c === NX - 1; P.push([X0 + c * CW + (edge ? 0 : (sh(c, r) - 0.5) * 9), Y0 + r * CW + (edge ? 0 : (sh(r, c + 3) - 0.5) * 9)]); }
    for (let r = 0; r < NY - 1; r++) for (let c = 0; c < NX - 1; c++) { const a = P[r * NX + c], b = P[r * NX + c + 1], d = P[(r + 1) * NX + c], e = P[(r + 1) * NX + c + 1], flip = sh(c, r + 9) > 0.5;
      for (const v of flip ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]) { const xs = v.map((q) => q[0]), ys = v.map((q) => q[1]);
        out.push({ v, cx: (xs[0] + xs[1] + xs[2]) / 3, cy: (ys[0] + ys[1] + ys[2]) / 3, bb: [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1] }); } }
    return out.filter((sd) => { for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) { if (BODY[y][x] === ".") continue; const px = 112 + x * 6, py = 38 + y * 6; if (px + 6 > sd.bb[0] && px < sd.bb[2] && py + 6 > sd.bb[1] && py < sd.bb[3]) return true; } return false; }); };
  const SHARDS = makeShards(BODY); let SHARDS_FL = null;
  // glass-style cracks: rays spread out from the socket, branch, and are joined by jagged rings like a spiderweb. White highlight on one side, dark gap on the other.
  const CR = (() => { const rays = [], N = 12, STEPS = 9;
    for (let i = 0; i < N; i++) { let a = (i / N) * Math.PI * 2 + (sh(i, 3) - 0.5) * 0.45, x = 0, y = 0; const pts = [[0, 0]], br = [];
      for (let k = 1; k <= STEPS; k++) { a += (sh(i, k + 7) - 0.5) * 0.5; const L = 7 + sh(k, i) * 6; x += Math.cos(a) * L; y += Math.sin(a) * L * 0.9; pts.push([x, y]);
        if (k >= 2 && k <= 6 && sh(i * 3, k) > 0.62) { let b = a + (sh(k, i + 5) > 0.5 ? 0.7 : -0.7), bx = x, by = y; const bp = [[x, y]]; for (let m = 0; m < 3; m++) { b += (sh(m, k + i) - 0.5) * 0.4; bx += Math.cos(b) * 7; by += Math.sin(b) * 6; bp.push([bx, by]); } br.push({ at: k, pts: bp }); } }
      rays.push({ pts, br }); }
    return { rays, N, STEPS }; })();
  function cracks(x0, y0, SC, cp, p, body) {
    if (p > 0.55) return; const cx = x0 + 8 * SC, cy = y0 + 4 * SC, vis = cp * CR.STEPS * 1.05, fa = 1 - p * 1.7;
    g.save(); g.beginPath(); (body || BODY).forEach((row, y) => { for (let x = 0; x < 16; x++) if (row[x] !== ".") g.rect(x0 + x * SC, y0 + y * SC, SC, SC); }); g.clip();       // cracks only on the stone
    const stroke = (pts, upto, dx, dy, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(cx + pts[0][0] + dx, cy + pts[0][1] + dy);
      for (let k = 1; k < pts.length && k <= Math.ceil(upto); k++) { const fr = Math.min(1, upto - (k - 1)), a = pts[k - 1], b = pts[k]; g.lineTo(cx + a[0] + (b[0] - a[0]) * fr + dx, cy + a[1] + (b[1] - a[1]) * fr + dy); } g.stroke(); };
    g.lineJoin = "miter"; g.lineCap = "butt"; g.globalAlpha = Math.max(0, fa);
    for (const [col, w, dx, dy] of [["#0a0508", 1.6, 0, 0], ["rgba(255,255,255,0.75)", 0.7, -1, -1]]) {
      for (const r of CR.rays) { stroke(r.pts, vis, dx, dy, col, w); for (const b of r.br) if (vis > b.at) stroke(b.pts, (vis - b.at) * 1.2, dx, dy, col, w * 0.8); }
      for (const ring of [2, 4, 6, 8]) { if (vis < ring) continue; g.strokeStyle = col; g.lineWidth = w * 0.8; g.beginPath();
        for (let i = 0; i <= CR.N; i++) { const q = CR.rays[i % CR.N].pts[ring]; const px = cx + q[0] + dx, py = cy + q[1] + dy; if (i === 0) g.moveTo(px, py); else if (sh(i, ring) > 0.28) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
    }
    g.restore(); g.globalAlpha = 1;
  }
  function eyeSocket(x0, y0, SC) {                                                                          // the forehead socket: empty until the stone is complete, then it opens as Mirrorshade's red eye
    R(x0 + 7 * SC - 2, y0 + 3 * SC - 2, SC * 2 + 4, SC * 2 + 4, "#1a0e0a"); R(x0 + 7 * SC, y0 + 3 * SC, SC * 2, SC * 2, "#08040a");
    if (!done) return; const k = Math.min(1, (t - doneAt) / 1.2), pulse = 0.75 + 0.25 * Math.sin(t * 3), blink = Math.sin(t * 0.9) > 0.97 ? 0.25 : 1;
    g.globalAlpha = 0.25 * k * pulse; R(x0 + 7 * SC - 8, y0 + 3 * SC - 8, SC * 2 + 16, SC * 2 + 16, "#ff2a2a"); g.globalAlpha = 1;                               // red glow
    R(x0 + 7 * SC, y0 + 3 * SC + SC * (1 - blink * k), SC * 2, SC * 2 * blink * k, "rgb(" + Math.round(255 * pulse) + ",30,30)");
    if (blink === 1 && k > 0.6) { R(x0 + 8 * SC - 2, y0 + 3 * SC + 2, 4, SC * 2 - 4, "#2a0004"); R(x0 + 7 * SC + 1, y0 + 3 * SC + 1, 3, 3, "#ffc0c0"); }                // slit pupil and a glint
  }
  function statue() {
    const SC = 6, x0 = 160 - 8 * SC, y0 = 38, f = level(), tint = mix(GOLD, RED, f), ph = phase(), p = ph === 2 ? Math.max(0, (t - doneAt - talkEnd() - CRACK_T) / FALL_T) : ph >= 3 ? 1.2 : 0;
    R(x0 - 10, y0 + 12 * SC + 2, 16 * SC + 20, 14, "#1a0e0a"); R(x0 - 6, y0 + 12 * SC + 4, 16 * SC + 12, 8, rgb(tint, 0.42)); R(x0 - 6, y0 + 12 * SC + 12, 16 * SC + 12, 4, rgb(tint, 0.25));   // pedestal
    if (ph >= 2) {                                                                                        // the shade underneath: black wisps, one red eye
      const FL = (window.BlipStatues || [])[0], MS = (window.BlipStatues || [])[7], md = MS ? meltT() : 0, mt = FL ? morphT() : 0, flc = (ch) => { const base = ch === "*" ? "#ffffff" : FL.col[ch] || (FL.col[ch.toLowerCase()] ? FL.col[ch.toLowerCase()] : "#ff00ff"), c = [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16)); return "rgb(" + c.map((v, i) => Math.round(v * 0.07 + [8, 3, 16][i] * 0.93 + (ch === "y" ? 22 : 0) + (ch === "l" ? 6 : 0))).join(",") + ")"; };      // Firstlight, but as a shadow
      for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) {                                          // shade pixels dissolve into Firstlight's, spreading out from the red eye
        const sc = BODY[y][x] !== ".", fl = !!FL && FL.body[y][x] !== ".", dg = !!MS && MS.body[y][x] !== ".";
        if (!sc && !fl && !dg) continue; const th = Math.hypot(x - 10.5, y - 5.5) / 14 * 0.6 + sh(x, y) * 0.3, k = ease((mt - th) / 0.14), k2 = ease((md - (sh(y, x) * 0.45 + (1 - y / 12) * 0.4)) / 0.14);
        if (sc && k < 1) { const w = Math.sin(t * 2 + x * 1.3 + y) * 0.5; g.globalAlpha = 0.9 * (1 - k); R(x0 + x * SC + w, y0 + y * SC - (y < 3 ? Math.abs(w) * 2 : 0), SC, SC, "#08040c"); }
        if (fl && k > 0 && k2 < 1) { g.globalAlpha = k * (1 - k2); R(x0 + x * SC, y0 + y * SC + k2 * 18 * (0.5 + sh(x, y)), SC, SC, flc(FL.body[y][x])); }                          // the mimicry sags and drips as it melts
        if (dg && k2 > 0) { const ch = MS.body[y][x]; g.globalAlpha = k2; R(x0 + x * SC, y0 + y * SC, SC, SC, MS.col[ch] || (MS.col[ch.toLowerCase()] ? dk(MS.col[ch.toLowerCase()], 0.78) : "#ff00ff")); }
        g.globalAlpha = 1;
      }
      for (let i = 0; i < 14; i++) { const wx = x0 + ((i * 37) % 96), wy = y0 + 12 * SC - ((t * 18 + i * 23) % 80); g.globalAlpha = 0.35 * (1 - mt * 0.3); R(wx, wy, 3, 6, "#08040c"); g.globalAlpha = 1; }   // smoke rising off it
      const ke = 0, blink = Math.sin(t * 0.9) > 0.97 ? 0.2 : 1, ex = x0 + 10 * SC, ey = y0 + 5 * SC;
      g.globalAlpha = 1 - ke; R(ex - 4, ey - 4, SC * 2 + 8, SC * 2 + 8, "rgba(255,40,40,0.18)"); R(ex, ey + SC * (1 - blink), SC * 2, SC * 2 * blink, "#ff2a2a"); if (blink === 1) { R(ex + SC - 2, ey + 2, 4, SC * 2 - 4, "#2a0004"); R(ex + 1, ey + 1, 3, 3, "#ffc0c0"); }
      R(x0 + 4 * SC, y0 + 5 * SC, SC * 2, SC * 2, "#000"); g.globalAlpha = 1;
      const k3 = ease((md - 0.5) / 0.3); if (k3 > 0) { g.globalAlpha = k3; R(x0 + 4 * SC - 2, y0 + 5 * SC - 2, SC * 2 + 4, SC * 2 + 4, "rgba(255,40,40,0.2)"); R(x0 + 4 * SC, y0 + 5 * SC, SC * 2, SC * 2 * blink, "#ff2a2a"); g.globalAlpha = 1; }          // the second eye opens: it is the dog now
    }
    if (ph >= 3 || (ph === 2 && p >= 1)) return;
    const paint = (bx0, by0, bx1, by1) => {                                                                // the stone, drawn only inside a bounding box (used per shard)
      BODY.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x], px = x0 + x * SC, py = y0 + y * SC; if (ch === "." || px + SC < bx0 || px > bx1 || py + SC < by0 || py > by1) continue;
        R(px, py, SC, SC, rgb(mix([255, 255, 255], tint, 0.55), GREY[ch] / 255 * 1.25)); } });
      for (const ex of [4, 10]) R(x0 + ex * SC, y0 + 5 * SC, SC * 2, SC * 2, "#2a1410");
      eyeSocket(x0, y0, SC);
    };
    const crackP = ph === 2 ? Math.min(1, (t - doneAt - talkEnd()) / CRACK_T) : 0;
    if (ph === 2 && p > 0) {                                                                                        // the statue breaks into glass shards that fall from the socket outward
      const cx = x0 + 8 * SC, cy = y0 + 4 * SC;
      SHARDS.forEach((sd, n) => {
        const th = Math.min(0.94, (Math.hypot(sd.cx - cx, (sd.cy - cy) * 1.25) / 70) * 0.7 + sh(n, 4) * 0.2), dp = p - th; let dx = 0, dy = 0, rot = 0, al = 1;
        if (dp > 0) { dy = dp * dp * 800 + dp * 30; dx = (sh(n, 9) - 0.5) * dp * 150; rot = (sh(9, n) - 0.5) * dp * 6; al = Math.max(0, 1 - dp * 2.6); if (al <= 0) return; }
        g.save(); g.globalAlpha = al; g.translate(sd.cx + dx, sd.cy + dy); g.rotate(rot); g.translate(-sd.cx, -sd.cy);
        g.beginPath(); g.moveTo(sd.v[0][0], sd.v[0][1]); g.lineTo(sd.v[1][0], sd.v[1][1]); g.lineTo(sd.v[2][0], sd.v[2][1]); g.closePath(); g.clip();
        paint(sd.bb[0], sd.bb[1], sd.bb[2], sd.bb[3]); cracks(x0, y0, SC, 1, 0);
        g.restore(); g.save(); g.globalAlpha = al * 0.6; g.translate(sd.cx + dx, sd.cy + dy); g.rotate(rot); g.translate(-sd.cx, -sd.cy);                                   // bright glass edge
        g.strokeStyle = "rgba(255,255,255,0.4)"; g.lineWidth = 0.7; g.beginPath(); g.moveTo(sd.v[0][0], sd.v[0][1]); g.lineTo(sd.v[1][0], sd.v[1][1]); g.lineTo(sd.v[2][0], sd.v[2][1]); g.closePath(); g.stroke(); g.restore();
      });
    } else {
      BODY.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch === ".") continue; R(x0 + x * SC, y0 + y * SC, SC, SC, rgb(mix([255, 255, 255], tint, 0.55), GREY[ch] / 255 * 1.25)); } });
      cracks(x0, y0, SC, ph === 2 ? crackP : 0, 0);
      for (const ex of [4, 10]) R(x0 + ex * SC, y0 + 5 * SC, SC * 2, SC * 2, "#2a1410");
      eyeSocket(x0, y0, SC);
    }
    if (stage >= 1 && !done) { g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 6); R(x0 + 7 * SC + 3, y0 + 3 * SC + 3, SC * 2 - 6, SC * 2 - 6, rgb(GOLD)); g.globalAlpha = 1; }
    if (hover && !done) { g.globalAlpha = 0.16; R(x0, y0, 16 * SC, 12 * SC, "#fff"); g.globalAlpha = 1; }
  }
  const MORPH_T = 16, morphT = () => (phase() >= 3 ? ease((t - (doneAt + talkEnd() + SHATTER_T + 3)) / MORPH_T) : 0);                  // Mirrorshade slowly turns into Firstlight
  const HOLD1 = 3, MELT_T = 9, HOLD2 = 3.5, KICK_T = 1.8, melt0 = () => doneAt + talkEnd() + SHATTER_T + 3 + MORPH_T + HOLD1;                   // shade -> shadow Firstlight -> melts into Mirrorshade -> you are shown out
  const meltT = () => (phase() >= 3 ? ease((t - melt0()) / MELT_T) : 0), kickAt = () => melt0() + MELT_T + HOLD2;
  const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16); return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)).join(",") + ")"; };
  const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // 🌑 every visit after the first: a pitch-black room, one light over another statue (Firstlight's idol), and many red eyes in the dark, all turned toward it
  const EYES = Array.from({ length: 38 }, (_, i) => { const a = sh(i, 1), b = sh(i, 2); let x = 8 + a * 304, y = 10 + b * 160; if (Math.abs(x - 160) < 62 && y > 28 && y < 132) x += x < 160 ? -68 : 68; return { x, y, s: 1 + Math.floor(sh(i, 3) * 2.4), ph: sh(i, 4) * 9, per: 3 + sh(i, 5) * 5 }; });
  const flReal = (FL, ch) => (ch === "*" ? "#ffffff" : FL.col[ch] || (FL.col[ch.toLowerCase()] ? dk2(FL.col[ch.toLowerCase()], 0.78) : "#ff00ff"));
  function darkScene() {
    const FL = (window.BlipStatues || [])[0], SC = 6, x0 = 112, y0 = 38, e = dFree ? 99 : dTap ? t - dT0 : -1, POP = 2.4, FALL = 5, rev = ease((e - POP - 1) / (FALL + 1)), ef = 1 - ease((e - POP) / 6);
    if (dTap && !dFree && e > POP + FALL + 4 && !dFree) { dFree = true; api.markFree && api.markFree(true); }
    g.fillStyle = "#020104"; g.fillRect(0, 0, LW, LH);
    const lit = 1 + 0.9 * rev, cone = g.createLinearGradient(0, 0, 0, 150); cone.addColorStop(0, "rgba(255,236,190,0.0)"); cone.addColorStop(0.15, "rgba(255,236,190," + 0.1 * lit + ")"); cone.addColorStop(1, "rgba(255,236,190," + 0.22 * lit + ")");
    g.fillStyle = cone; g.beginPath(); g.moveTo(150, 0); g.lineTo(170, 0); g.lineTo(232, 150); g.lineTo(88, 150); g.closePath(); g.fill();                  // the cone of light
    const pool = g.createRadialGradient(160, 140, 4, 160, 140, 90 + 30 * rev); pool.addColorStop(0, "rgba(255,236,190," + 0.3 * lit + ")"); pool.addColorStop(1, "rgba(255,236,190,0)"); g.fillStyle = pool; g.fillRect(40, 60, 240, 120);
    if (FL) {
      R(x0 - 10, y0 + 12 * SC + 2, 16 * SC + 20, 14, "#14100c"); R(x0 - 6, y0 + 12 * SC + 4, 16 * SC + 12, 8, "#6a604a"); R(x0 - 6, y0 + 12 * SC + 12, 16 * SC + 12, 4, "#3a3426");
      if (e >= POP) {                                                                                           // the real Firstlight underneath: cream, violet outline, gold crown
        const bob = Math.sin(t * 1.6) * 1.5 * rev; g.globalAlpha = Math.min(1, 0.4 + rev);
        FL.body.forEach((row, y) => { for (let x = 0; x < 16; x++) { if (row[x] === ".") continue; R(x0 + x * SC, y0 + y * SC + bob, SC, SC, flReal(FL, row[x])); } });
        for (const ex of [4, 10]) R(x0 + ex * SC, y0 + 5 * SC + bob, SC * 2, SC * 2, FL.col.e || "#2a1a48"); g.globalAlpha = 1;
        if (rev > 0.3) { const gg = g.createRadialGradient(160, 74, 8, 160, 74, 80); gg.addColorStop(0, "rgba(255,232,160," + (0.3 * rev * (0.7 + 0.3 * Math.sin(t * 2))) + ")"); gg.addColorStop(1, "rgba(255,232,160,0)"); g.fillStyle = gg; g.fillRect(60, 0, 200, 160); }                                  // it shines a little
      }
      const stone = (clipRect) => { FL.body.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch === ".") continue; const px = x0 + x * SC, py = y0 + y * SC; if (clipRect && (px + SC < clipRect[0] || px > clipRect[2] || py + SC < clipRect[1] || py > clipRect[3])) continue; R(px, py, SC, SC, FL.pal[ch] || (FL.pal[ch.toLowerCase()] ? dk2(FL.pal[ch.toLowerCase()], 0.78) : "#8a8a96")); } });
        g.globalAlpha = 0.18; R(x0, y0, 16 * SC, 12 * SC, "#ffe8b0"); g.globalAlpha = 1; for (const ex of [4, 10]) R(x0 + ex * SC, y0 + 5 * SC, SC * 2, SC * 2, "#4a4858"); };
      if (e < POP) {                                                                                            // idle stone (shakes and cracks while the eye swells)
        const sk = e > 0 ? Math.min(1, e / POP) : 0; g.save(); if (e > 0) g.translate(Math.sin(t * 55) * 1.2 * sk, Math.cos(t * 41) * 1.2 * sk); stone();
        R(x0 + 7 * SC - 2, y0 + 3 * SC - 2, SC * 2 + 4, SC * 2 + 4, "#1a1410"); R(x0 + 7 * SC, y0 + 3 * SC, SC * 2, SC * 2, "#050302");
        if (e > 0) cracks(x0, y0, SC, Math.min(1, e / (POP * 0.9)), 0, FL.body);
        if (e > 0) { const k = ease(e / (POP - 0.2)), m = 1 + k * 3.6, w = 12 * m, cx = 160, cy = y0 + 4 * SC, bl = Math.sin(t * 0.9) > 0.97 ? 0.2 : 1, pulse = 0.8 + 0.2 * Math.sin(t * 5);   // a blue eye, built exactly like Mirrorshade's red one, swells out of the socket
          g.globalAlpha = 0.18 * pulse; R(cx - w / 2 - 4 * m, cy - w / 2 - 4 * m, w + 8 * m, w + 8 * m, "#2a6aff"); g.globalAlpha = 1;
          R(cx - w / 2, cy - w / 2 + w * (1 - bl) / 2, w, w * bl, "#2a6aff");
          if (bl === 1) { R(cx - 2 * m, cy - w / 2 + 2 * m, 4 * m, w - 4 * m, "#02103a"); R(cx - w / 2 + 1 * m, cy - w / 2 + 1 * m, 3 * m, 3 * m, "#c8e0ff"); } }
        g.restore();
      } else if (e < POP + FALL) {                                                                              // the eye bursts and the stone breaks into shards
        if (!SHARDS_FL) SHARDS_FL = makeShards(FL.body);
        const p = (e - POP) / FALL, cx = x0 + 8 * SC, cy = y0 + 4 * SC;
        SHARDS_FL.forEach((sd, n) => { const th = Math.min(0.94, (Math.hypot(sd.cx - cx, (sd.cy - cy) * 1.25) / 70) * 0.7 + sh(n, 4) * 0.2), dp = p - th; let dx = 0, dy = 0, rot = 0, al = 1;
          if (dp > 0) { dy = dp * dp * 800 + dp * 30; dx = (sh(n, 9) - 0.5) * dp * 150; rot = (sh(9, n) - 0.5) * dp * 6; al = Math.max(0, 1 - dp * 2.6); if (al <= 0) return; }
          g.save(); g.globalAlpha = al; g.translate(sd.cx + dx, sd.cy + dy); g.rotate(rot); g.translate(-sd.cx, -sd.cy); g.beginPath(); g.moveTo(sd.v[0][0], sd.v[0][1]); g.lineTo(sd.v[1][0], sd.v[1][1]); g.lineTo(sd.v[2][0], sd.v[2][1]); g.closePath(); g.clip();
          stone(sd.bb); cracks(x0, y0, SC, 1, 0, FL.body); g.restore(); g.save(); g.globalAlpha = al * 0.5; g.translate(sd.cx + dx, sd.cy + dy); g.rotate(rot); g.translate(-sd.cx, -sd.cy);
          g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 0.7; g.beginPath(); g.moveTo(sd.v[0][0], sd.v[0][1]); g.lineTo(sd.v[1][0], sd.v[1][1]); g.lineTo(sd.v[2][0], sd.v[2][1]); g.closePath(); g.stroke(); g.restore(); });
        if (e < POP + 2) for (let i = 0; i < 34; i++) { const a = sh(i, 11) * 6.283, v = 30 + sh(i, 12) * 90, tt = e - POP, px = cx + Math.cos(a) * v * tt, py = cy + Math.sin(a) * v * tt + 60 * tt * tt; g.globalAlpha = Math.max(0, 1 - tt / 2); R(px, py, 3, 3, i % 3 ? "#6ab4ff" : "#f4f8ff"); g.globalAlpha = 1; }        // blue eye fragments
      }
    }
    if (ef > 0) for (const e2 of EYES) {                                                                          // pairs of red eyes, looking at the statue
      const ph = (t + e2.ph) % e2.per, blink = ph > e2.per - 0.18 ? 0.15 : 1, gap = 5 + e2.s * 3, dx = 160 - e2.x, dy = 90 - e2.y, d = Math.hypot(dx, dy) || 1, px = (dx / d) * e2.s * 0.9, py = (dy / d) * e2.s * 0.5;
      const pulse = (0.55 + 0.35 * Math.sin(t * 1.3 + e2.ph)) * ef;
      for (const ox of [-gap / 2, gap / 2]) {
        g.globalAlpha = 0.18 * pulse; R(e2.x + ox - e2.s * 2, e2.y - e2.s * 1.5, e2.s * 4, e2.s * 3, "#ff2a2a");
        g.globalAlpha = pulse; R(e2.x + ox - e2.s, e2.y - e2.s * 0.5 * blink, e2.s * 2, e2.s * blink, "#ff2a2a");
        if (blink === 1) { g.globalAlpha = 0.95 * ef; R(e2.x + ox - e2.s * 0.5 + px, e2.y - e2.s * 0.5 + py, Math.max(1, e2.s * 0.7), e2.s, "#240004"); }
        g.globalAlpha = 1;
      }
    }
    const vg = g.createRadialGradient(160, 90, 60, 160, 90, 200); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0," + (0.6 - 0.25 * rev) + ")"); g.fillStyle = vg; g.fillRect(0, 0, LW, LH);
  }
  const dk2 = (hex, k) => { const n = parseInt(hex.slice(1), 16); return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k)).join(",") + ")"; };
  function scene() {
    const f = level(), T = 20, ph = phase(), q = ph === 2 ? Math.max(0, (t - doneAt - talkEnd() - CRACK_T) / FALL_T) : ph >= 3 ? 1 : 0;
    g.save(); if (ph === 2) g.translate(Math.sin(t * 60) * 1.2 * (1 - q), Math.cos(t * 47) * 1.2 * (1 - q));
    for (let ty = 0; ty < LH; ty += T) for (let tx = 0; tx < LW; tx += T) {                                       // walls and floor tiles each follow their own wave of the pattern
      const k = wave(tx, ty), c = mix(GOLD, RED, k), floor = ty >= 120, chk = ((tx / T) + (ty / T)) % 2;
      R(tx, ty, T, T, rgb(c, floor ? (chk ? 0.42 : 0.34) : (chk ? 0.62 : 0.54)));
      R(tx, ty, T, 1, rgb(c, 0.8)); R(tx, ty, 1, T, rgb(c, 0.8));
    }
    R(0, 118, LW, 4, rgb(mix(GOLD, RED, f), 0.9)); R(0, 0, LW, 8, rgb(mix(GOLD, RED, 1 - f), 0.35));
    for (const cx of [26, 294]) { const k = wave(cx, 60), c = mix(GOLD, RED, k); R(cx - 6, 30, 12, 92, rgb(c, 0.3)); R(cx - 8, 26, 16, 6, rgb(c, 0.9)); R(cx - 8, 118, 16, 6, rgb(c, 0.9)); }   // two pillars
    const gr = g.createRadialGradient(160, 90, 10, 160, 90, 150); gr.addColorStop(0, "rgba(" + mix(GOLD, RED, f).map(Math.round).join(",") + ",0.28)"); gr.addColorStop(1, "rgba(0,0,0,0.45)"); g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
    if (q === 0) statue();
    if (q > 0) { g.fillStyle = "rgba(10,0,4," + (0.55 * Math.min(1, q * 1.4) ) + ")"; g.fillRect(0, 0, LW, LH); statue(); }                       // the room darkens as the statue goes; the shade stays lit
    g.restore();
    if (ph >= 3) { const k = ease((t - (doneAt + talkEnd() + SHATTER_T)) / 2.5); if (k > 0) { g.save(); g.globalAlpha = k; g.textAlign = "center"; g.font = "bold 15px sans-serif"; g.fillStyle = "#ff2a2a"; g.shadowColor = "#ff0000"; g.shadowBlur = 8; g.fillText("M I R R O R S H A D E", 160, 149); g.font = "bold 8px sans-serif"; g.shadowBlur = 4; g.fillStyle = "#ff7a7a"; g.fillText("a.k.a. “Destiny”", 160, 161); g.restore(); } }
    if (ph >= 3 && t > kickAt()) { const kk = Math.min(1, (t - kickAt()) / KICK_T); g.fillStyle = "rgba(0,0,0," + kk + ")"; g.fillRect(0, 0, LW, LH);                                     // shown out
      if (!closing && kk >= 1) { closing = true; api.markSeen && api.markSeen(true); setTimeout(() => { close(); try { api.toast && api.toast("…you were shown out."); } catch (e) {} }, 250); } }
    const st = f < 0.04 ? "GOLD" : f > 0.96 ? "RED" : ""; g.fillStyle = "rgba(255,255,255,.8)"; g.font = "bold 9px sans-serif"; g.textAlign = "right"; g.fillText(st ? "● " + st : "", 312, 14); g.textAlign = "left";
  }
  const hit = (x, y) => dark ? (x >= 108 && x < 212 && y >= 34 && y < 118) : x >= 160 - 52 && x < 160 + 52 && y >= 34 && y < 118;
  function tap() {
    if (dark && !dTap && !dFree) { dTap = true; dT0 = t; msg = ""; msgUntil = 0; tone(180, 0.9, "sine", 0.05, 120); return; }
    if (dark && (dFree || t - dT0 > 9)) { msg = ["…it’s warm in here.", "A little light, in all that dark.", "It hums. Very quietly.", "The dark is still here. It is just not looking at the statue anymore.", "Firstlight does not mind the dark. It made the light for fun."][Math.floor(Math.random() * 5)]; msgUntil = t + 5; tone(520, 0.4, "sine", 0.04, 120); return; }
    if (dark && dTap) return;
    if (dark) { msg = ["Firstlight’s idol. It looks warm. Nothing in the dark dares come near it.", "The eyes do not blink at you. They never look at you.", "A light, a statue, and everything else watching.", "The socket in its forehead is empty. They are all waiting to see what goes in it."][Math.floor(Math.random() * 4)]; msgUntil = t + 5; tone(260, 0.5, "sine", 0.04, -60); return; }
    const f = level(), gold = f < 0.06, red = f > 0.94;
    if (done) { const ph = phase(); if (ph >= 3) { msg = ["…", "Mirrorshade is looking at you.", "(one red eye blinks, slowly)", "Some call it Destiny. It does not say anything. It does not need to."][Math.floor(Math.random() * 4)]; tone(110, 0.5, "sawtooth", 0.04, -40); } else { msg = ""; } }
    else if (stage === 0 && gold) { stage = 1; msg = "The stone goes warm. Gold answers. Now wait for the red."; tone(784, 0.35, "sine", 0.07, 200); }
    else if (stage === 1 && red) { stage = 2; done = true; doneAt = t; speaking = 0; tone(220, 0.9, "sawtooth", 0.05, 220); setTimeout(() => tone(880, 0.6, "sine", 0.07, 300), 300); api.reward(); msg = ""; }
    else if (stage === 1) { msg = "It stirs. Not yet. Wait for the red."; tone(400, 0.2, "square", 0.03); }
    else { msg = ["A Blip nobody has met. Its plaque is blank.", "It stands very still. It is probably thinking.", "Tap it when the room is fully gold."][Math.floor(Math.random() * 3)]; tone(330, 0.3, "sine", 0.04, -60); }
    msgUntil = t + 5;
  }
  const CSS = `#riftW{position:fixed;inset:0;z-index:9000;background:#05030a;color:#fff4e0;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#riftW[hidden]{display:none}#rfApp{width:100%;max-width:900px;padding:8px;display:flex;flex-direction:column;gap:8px}
#rfBar{display:flex;justify-content:space-between;align-items:center;font-weight:800;gap:8px}#rfWhere{color:#ffd23a}
#riftW button{border:0;border-radius:10px;padding:9px 13px;background:#3a1a14;color:#fff4e0;font:800 13px system-ui}
#rfWrap{position:relative;border-radius:14px;overflow:hidden;border:6px solid #3a2414;background:#000;aspect-ratio:16/9}
#rfCv{width:100%;height:100%;display:block;image-rendering:pixelated}
#rfHint{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-weight:800;font-size:14px;text-shadow:0 2px 6px #000;pointer-events:none;padding:0 10px}`;
  function build() {
    if ($("riftW")) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement("div"); d.id = "riftW"; d.hidden = true;
    d.innerHTML = `<div id="rfApp"><div id="rfBar"><span id="rfWhere">The Gilded Room</span><span><button id="rfReplay" hidden>↺ Replay (dev)</button> <button id="rfLeave">✕ Leave</button></span></div><div id="rfWrap"><canvas id="rfCv" width="320" height="180"></canvas><div id="rfHint"></div></div></div>`;
    document.body.appendChild(d); g = $("rfCv").getContext("2d"); g.imageSmoothingEnabled = false;
    const cv = $("rfCv"), pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; };
    $("rfLeave").onclick = close; $("rfReplay").onclick = () => { api.markSeen && api.markSeen(false); api.markFree && api.markFree(false); close(); setTimeout(openRift, 50); };
    cv.addEventListener("pointermove", (e) => { const [x, y] = pos(e); hover = hit(x, y); cv.style.cursor = hover ? "pointer" : "default"; });
    cv.addEventListener("pointerdown", (e) => { ac() && ac().state === "suspended" && ac().resume(); const [x, y] = pos(e); if (hit(x, y)) tap(); });
    addEventListener("keydown", (e) => { if (open && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  }
  function frame(ms) { if (!open) return; raf = requestAnimationFrame(frame); t = ms / 1000; if (!t0) t0 = t; g.clearRect(0, 0, LW, LH); if (dark) darkScene(); else scene(); if (dark) { $("rfHint").textContent = t < msgUntil ? msg : dFree ? "Firstlight stands in the light." : dTap ? "" : "Something is watching. All of it is watching the statue."; return; }
    const ph = phase(), i = ph === 1 ? lineAt(t - doneAt) : 0;
    if (ph === 1 && i >= speaking) { speaking = i + 1; tone(150 + i * 12, 0.5, "triangle", 0.05, -40); }
    if (ph === 2 && Math.random() < 0.15) tone(120 + Math.random() * 300, 0.08, "square", 0.03, -60);
    $("rfHint").textContent = ph === 1 ? LINES[i] : ph === 2 ? "" : t < msgUntil ? msg : (ph >= 3 ? "Mirrorshade stands where the statue was." : "A statue stands in the middle of the room."); }
  function openRift() { if (open) return; build(); stage = 0; done = false; t0 = 0; doneAt = 0; speaking = 0; closing = false; dark = !!(api.seen && api.seen()); dFree = dark && !!(api.free && api.free()); dTap = false; dT0 = 0; open = true; { const rb = $("rfReplay"); if (rb) rb.hidden = !(dark && window.__BLIP_DEV); } msg = ""; msgUntil = 0; $("riftW").hidden = false; api.setOpen(true); tone(300, 0.7, "sine", 0.06, -200); raf = requestAnimationFrame(frame); }
  function close() { open = false; cancelAnimationFrame(raf); const w = $("riftW"); if (w) w.hidden = true; api.setOpen(false); }
  window.BlipRift = { isDark: () => dark, init: (a) => { api = a; }, open: openRift, close, isOpen: () => open,
    debug: { level, skip: (ph) => { done = true; stage = 2; doneAt = t - (ph === 1 ? 0.1 : ph === 2 ? talkEnd() + 0.1 : talkEnd() + SHATTER_T + 0.1); }, phase, setPhase: (k) => { t0 = t - (k === "gold" ? 0 : Math.PI / 0.45); }, tap, talkEnd: () => talkEnd(), stage: () => stage, done: () => done } };
})();
