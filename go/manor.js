/* 🏚️ The Manor: tap the big house in the middle of town. A hall, a cellar door, a tunnel under the town with seven glowing plaques,
   and the Fountain of Sins, where you can take one vial of Water of Sins a day. Pure canvas, no assets.
   app.js hands over the day-limit hooks (BlipManor.init({canTake, take, setOpen, muted})). */
(function () {
  "use strict";
  let api = null, beam = null, open = false, scene = "hall", t = 0, hover = null, raf = 0, muted = false, AC = null, msg = "", msgUntil = 0, fade = 0;
  const LW = 320, LH = 180, $ = (id) => document.getElementById(id);
  const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return AC; };
  function tone(f, d, type = "sine", v = 0.07, slide = 0) {
    if (muted || (api && api.muted && api.muted())) return; const a = ac(); if (!a) return;
    const o = a.createOscillator(), gn = a.createGain(); o.type = type; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), a.currentTime + d);
    gn.gain.value = v; gn.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(gn); gn.connect(a.destination); o.start(); o.stop(a.currentTime + d);
  }
  const snd = { click: () => tone(520, 0.08, "square", 0.04), creak: () => tone(110, 0.5, "sawtooth", 0.06, 60), step: () => tone(70, 0.12, "square", 0.05, -20),
    whisper: () => tone(300, 0.6, "sine", 0.03, -140), drip: () => tone(900, 0.12, "sine", 0.05, -500), fill: () => { tone(400, 0.3, "sine", 0.08, 400); setTimeout(() => tone(800, 0.3, "sine", 0.06, 300), 160); } };
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const SINS = [
    { id: "wrath", col: "#e03a22", whisper: "“Break something.”" },
    { id: "pride", col: "#9a4ae0", whisper: "“You deserve a crown.”" },
    { id: "greed", col: "#e8b820", whisper: "“Just a little more.”" },
    { id: "envy", col: "#3ab85a", whisper: "“Why do they get one?”" },
    { id: "sloth", col: "#6a82c0", whisper: "“Later. Always later.”" },
    { id: "gluttony", col: "#e8802a", whisper: "“Is there any more?”" },
    { id: "lust", col: "#ee5aa6", whisper: "“Look at me.”" },
  ];
  const TITLE = { hall: "The Manor", tunnel: "Under the Town", fountain: "The Fountain" };
  let g;
  // 🗿 The seven Founder statues are hidden around the Manor, one in a quiet corner of a room: [room, centre x, feet y]. They stay out of sight until you find them.
  const SPOT = [["hall", 126, 141], ["hall", 303, 152], ["tunnel", 62, 150], ["tunnel", 178, 150], ["tunnel", 250, 150], ["fountain", 52, 150], ["fountain", 268, 150]];
  const FOUND_KEY = "blipville-manor-found";
  let foundSet = new Set(); try { foundSet = new Set(JSON.parse(localStorage.getItem(FOUND_KEY) || "[]")); } catch (e) {}
  const saveFound = () => { try { localStorage.setItem(FOUND_KEY, JSON.stringify([...foundSet])); } catch (e) {} };
  const seen = (i) => foundSet.has(i) || isPlaced(i) || !!(api && api.stoneHave && api.stoneHave(i));
  const stoneCache = {};
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.floor(v * k).toString(16).padStart(2, "0")).join(""); };
  const GEM = ["#ffd23a", "#4aa0ff", "#8a6aff", "#d03a4a", "#b09a88", "#2a90ff", "#b8f0ff"];     // each Founder's stone colour
  const isPlaced = (i) => !!(api && api.placed && api.placed(i)) || (beam && beam.i === i && t - beam.t0 > 1.6);
  function drawStatue(i, cx, feet) {
    const S = (window.BlipStatues || [])[i]; if (!S) return;
    const live = isPlaced(i), PAL = live ? S.col : S.pal, SC = 1.6, x0 = cx - 8 * SC, y0 = feet - 12 * SC - 9;
    g.save(); g.globalAlpha = 0.5; g.fillStyle = "#000"; g.beginPath(); g.ellipse(cx, feet, 17, 3, 0, 0, Math.PI * 2); g.fill(); g.restore();
    R(g, cx - 14, feet - 8, 28, 4, "#6a667a"); R(g, cx - 14, feet - 5, 28, 3, "#3a3648"); R(g, cx - 14, feet - 8, 28, 1, "#8a869c");                // pedestal
    S.body.forEach((row, y) => { for (let x = 0; x < 16; x++) {
      const ch = row[x]; if (ch === ".") continue;
      g.fillStyle = ch === "*" ? "#e8e8f0" : PAL[ch] || (PAL[ch.toLowerCase()] ? shade(PAL[ch.toLowerCase()], 0.78) : "#8a8a96"); g.fillRect(x0 + x * SC, y0 + y * SC, SC + 0.2, SC + 0.2);
    } });
    const gx = x0 + 7 * SC, gy = y0 + 2 * SC;
    if (live) { const k = 0.75 + 0.25 * Math.sin(t * 3 + i); R(g, gx - 1, gy - 1, SC * 2 + 2, SC * 2 + 2, GEM[i]); g.globalAlpha = 0.4 * k; const gr = g.createRadialGradient(gx + SC, gy + SC, 1, gx + SC, gy + SC, 22); gr.addColorStop(0, GEM[i]); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(gx - 22, gy - 22, 46, 46); g.globalAlpha = 1; }
    else { R(g, gx - 1, gy - 1, SC * 2 + 2, SC * 2 + 2, "#05030a"); }
    if (i === 2) { const px = x0 + 7 * SC, py = y0 - 5; R(g, px, py + 2, 7, 3, "#8a8aa0"); R(g, px + 6, py, 3, 3, "#8a8aa0"); R(g, px + 9, py + 1, 2, 1, "#e8a030"); }
    if (hover === "st" + i) { g.globalAlpha = 0.18; R(g, cx - 15, y0 - 4, 30, 40, "#fff"); g.globalAlpha = 1; }
  }
  // draws whichever statues live in this room (found ones show; the rest just glint once in a while), then any stone-fitting beam
  function statues(room) {
    SPOT.forEach(([r, cx, feet], i) => { if (r !== room) return;
      if (seen(i)) { glowAt(cx, feet - 20, 40, "255,232,176", 0.16); drawStatue(i, cx, feet); }
      else { const ph = (t * 0.25 + i * 0.37) % 1; if (ph < 0.12) { const k = Math.sin(ph / 0.12 * Math.PI); g.save(); g.globalAlpha = 0.9 * k; g.fillStyle = "#fff"; const x = cx + Math.sin(i * 4) * 5, y = feet - 22; g.fillRect(x - 3, y, 7, 1); g.fillRect(x, y - 3, 1, 7); g.restore(); } }
      if (hover === "st" + i && !seen(i)) { /* nothing: keep it hidden */ }
    });
    if (beam && SPOT[beam.i][0] === room) { const e = t - beam.t0, [, cx, feet] = SPOT[beam.i], k = e < 0.5 ? e / 0.5 : e < 2.2 ? 1 : Math.max(0, 1 - (e - 2.2) / 0.9);
      if (k > 0) { const w = 8 + 12 * k, hg = g.createLinearGradient(cx - w, 0, cx + w, 0); hg.addColorStop(0, "rgba(255,255,255,0)"); hg.addColorStop(0.35, "rgba(255,255,255,0.9)"); hg.addColorStop(0.65, "rgba(255,255,255,0.9)"); hg.addColorStop(1, "rgba(255,255,255,0)");
        g.save(); g.globalAlpha = 0.8 * k; g.fillStyle = hg; g.fillRect(cx - w, 0, w * 2, feet - 20); g.restore(); g.save(); g.globalAlpha = 0.3 * k; g.fillStyle = GEM[beam.i]; g.fillRect(cx - w * 1.8, 0, w * 3.6, LH); g.restore(); }
      if (e > 1.4 && e < 2.2) { g.globalAlpha = Math.max(0, 1 - (e - 1.4) / 0.8) * 0.8; R(g, 0, 0, LW, LH, "#fff"); g.globalAlpha = 1; }
      if (e > 1.6 && !beam.done) { beam.done = true; api.summon(beam.i); }
      if (e > 3.2) beam = null; }
  }
  const glowAt = (x, y, r, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  function say(s, sec = 3) { msg = s; msgUntil = t + sec; }
  // ---------------------------------------------------------------- scenes
  const spots = (room) => SPOT.map(([r, cx, feet], i) => r === room ? { id: "st" + i, x: cx - 15, y: feet - 40, w: 30, h: 42, tip: seen(i) ? "A statue" : "" } : null).filter(Boolean);
  // 🎼 The music box (Puppet Master's way to Error 404): tap the box to wind it while the Night Shift crew, in their Classic colors, creep in to stop you. Tap them to fend them off.
  const MB_TUNE = ["E5", "A5", "C6", "B5", "A5", "E5", "F5", "E5", "D#5", "E5"], NOTE = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  const hz = (n) => 440 * Math.pow(2, (NOTE[n.slice(0, -1)] + 12 * (+n.slice(-1) + 1) - 69) / 12);
  const MB_CREW = [{ k: "Robo Bear", c: "#8a5a3a" }, { k: "Robo Bunny", c: "#f0a0c0" }, { k: "Robo Hen", c: "#f0d050" }, { k: "Robo Fox", c: "#e87a2a" }];
  let mb = null;      // { wind, robos[], next, lastT, note, won }
  const MBX = 194, MBY = 126;
  function mbSpots() { return mb && !mb.won ? mb.robos.map((r, i) => ({ id: "mr" + i, x: r.x - 9, y: r.y - 16, w: 18, h: 20, tip: "Fend it off!" })) : []; }
  function mbTap() {
    if (mb && !mb.won) { mb.wind = Math.min(1, mb.wind + 0.07); tone(hz(MB_TUNE[mb.note++ % MB_TUNE.length]), 0.5, "triangle", 0.07); return; }
    const why = api && api.musicBoxReady ? api.musicBoxReady() : "The box is silent.";
    if (why) { snd.whisper(); say(why, 6); return; }
    mb = { wind: 0.05, robos: [], next: t + 1.2, lastT: t, note: 0, won: false }; say("Wind the box! Tap it, and fend off the crew.", 5);
  }
  function mbFend(i) { const r = mb && mb.robos[i]; if (!r) return; mb.robos.splice(i, 1); tone(220, 0.15, "square", 0.05, 200); }
  function mbStep() {
    if (!mb || mb.won) return; const dt = Math.min(0.1, t - mb.lastT); mb.lastT = t;
    if (mb.wind < 1) mb.wind = Math.max(0, mb.wind - 0.028 * dt);
    if (t >= mb.next) { const side = Math.random() < 0.5 ? -1 : 1, c = MB_CREW[Math.floor(Math.random() * 4)]; mb.robos.push({ x: side < 0 ? -8 : LW + 8, y: 138 + Math.random() * 18, c: c.c, k: c.k, v: 17 + Math.random() * 10 + mb.wind * 14 }); mb.next = t + Math.max(0.9, 2.6 - mb.wind * 1.4); }
    for (let i = mb.robos.length - 1; i >= 0; i--) { const r = mb.robos[i], d = MBX - r.x; r.x += Math.sign(d) * r.v * dt; r.y += (MBY + 10 - r.y) * dt * 0.8;
      if (Math.abs(d) < 12) { mb.robos.splice(i, 1); mb.wind = Math.max(0, mb.wind - 0.22); tone(90, 0.3, "sawtooth", 0.07, -40); say("It nibbled the key! The tune slips…", 2); } }
    if (mb.wind >= 1) { mb.won = true; mb.robos = []; say("The tune plays through… and something answers.", 6); tone(660, 1.2, "triangle", 0.08); setTimeout(() => { if (api && api.musicBoxWin) api.musicBoxWin(); }, 1800); setTimeout(() => { mb = null; }, 4000); }
  }
  function mbDraw() {
    // side table + box
    R(g, 172, 132, 44, 4, "#3a2414"); R(g, 175, 136, 4, 14, "#2a180c"); R(g, 209, 136, 4, 14, "#2a180c");
    R(g, 180, 120, 28, 12, "#7a4a2a"); R(g, 180, 118, 28, 4, "#9a6a3a"); R(g, 183, 122, 22, 1, "#c89a40");
    const k = mb ? Math.sin(t * 6) * 3 * mb.wind : 0; R(g, 210, 123, 5, 2, "#c89a40"); R(g, 213 + k * 0.3, 119, 2, 8, "#c89a40");
    if (hover === "mbox") { g.globalAlpha = 0.2; R(g, 176, 114, 36, 26, "#fff"); g.globalAlpha = 1; }
    if (!mb) return; mbStep();
    for (const r of mb.robos) { const bob = Math.abs(Math.sin(t * 8 + r.x)) * 1.5; R(g, r.x - 6, r.y - 12 - bob, 12, 12, r.c); R(g, r.x - 7, r.y - 15 - bob, 3, 4, r.c); R(g, r.x + 4, r.y - 15 - bob, 3, 4, r.c); R(g, r.x - 3, r.y - 9 - bob, 2, 2, "#ff2a3a"); R(g, r.x + 1, r.y - 9 - bob, 2, 2, "#ff2a3a"); R(g, r.x - 6, r.y - bob, 4, 2, "#222"); R(g, r.x + 2, r.y - bob, 4, 2, "#222"); }
    R(g, 100, 6, 120, 8, "#120a1c"); R(g, 101, 7, 118 * mb.wind, 6, mb.won ? "#ffe08a" : "#e8b820"); g.fillStyle = "#f0e8ff"; g.font = "7px system-ui"; g.fillText("♪ wind the music box", 102, 22);
  }
  const HOT = {
    get hall() { return [{ id: "door", x: 38, y: 70, w: 44, h: 80, tip: "A little cellar door…" }, { id: "exit", x: 232, y: 66, w: 50, h: 84, tip: "Back outside" }, { id: "paint", x: 128, y: 34, w: 64, h: 50, tip: "A portrait" }, { id: "clock", x: 284, y: 40, w: 30, h: 70, tip: "A tall clock" }, { id: "mbox", x: 176, y: 114, w: 36, h: 26, tip: "A music box" }, ...spots("hall"), ...mbSpots()]; },
    get tunnel() { return [{ id: "back", x: 0, y: 40, w: 36, h: 110, tip: "Back up" }, { id: "fwd", x: 284, y: 40, w: 36, h: 110, tip: "Further down" },
      ...SINS.map((s, i) => ({ id: "sin" + i, x: 46 + i * 33, y: 56, w: 24, h: 30, tip: "A plaque" })), ...spots("tunnel")]; },
    get fountain() { return [{ id: "back", x: 0, y: 40, w: 36, h: 110, tip: "Back" }, { id: "water", x: 100, y: 78, w: 120, h: 70, tip: "The water" }, ...spots("fountain")]; },
  };
  const hit = (x, y) => { const h = (HOT[scene] || []).slice().reverse().find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); return h ? h.id : null; };
  const SCENES = (() => {
    const TAU = Math.PI * 2, rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
    const fillR = (x, y, w, h, st, vert = true) => { g.fillStyle = lin(x, y, vert ? x : x + w, vert ? y + h : y, st); g.fillRect(x, y, w, h); };
    const glow = (x, y, r, rgb, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const vign = (a = 0.6) => { const q = g.createRadialGradient(160, 92, 60, 160, 92, 200); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = q; g.fillRect(0, 0, LW, LH); };
    const motes = (n, rgb = "255,230,180", ymin = 20, ymax = 150) => { for (let i = 0; i < n; i++) { const x = (rnd(i) * LW + Math.sin(t * 0.3 + i) * 8 + t * (2 + rnd(i + 9) * 3)) % LW, y = ymin + ((rnd(i + 5) * (ymax - ymin) - t * (1.5 + rnd(i + 3) * 2.5)) % (ymax - ymin) + (ymax - ymin)) % (ymax - ymin);
      g.fillStyle = `rgba(${rgb},${0.15 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 2))})`; g.fillRect(x, y, 1, 1); } };
    const arch = (x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); };
    const arrow = (x, flip) => { g.fillStyle = "rgba(10,8,18,0.7)"; g.beginPath(); g.roundRect ? g.roundRect(x - 2, 82, 22, 36, 6) : g.rect(x - 2, 82, 22, 36); g.fill(); g.fillStyle = "#d8cff0"; g.beginPath();
      if (flip) { g.moveTo(x + 14, 90); g.lineTo(x + 4, 100); g.lineTo(x + 14, 110); } else { g.moveTo(x + 4, 90); g.lineTo(x + 14, 100); g.lineTo(x + 4, 110); } g.closePath(); g.fill(); };
    const candle = (cx, cy, k) => { fillR(cx - 2, cy, 4, 18, [[0, "#f4ead0"], [1, "#b8a880"]], false); R(g, cx - 4, cy + 17, 8, 3, "#7a6a48"); R(g, cx - 5, cy + 19, 10, 2, "#4a3c28");
      glow(cx, cy - 4, 36, "255,176,64", 0.45 * k); g.fillStyle = "#ffe08a"; g.beginPath(); g.ellipse(cx, cy - 3, 1.8, 3.6 * (0.8 + 0.2 * k), 0, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.fillRect(cx - 0.5, cy - 3, 1, 2); };
    const wallTex = (y0, y1, base, line, step = 16) => { fillR(0, y0, LW, y1 - y0, [[0, shade(base, 0.8)], [0.5, base], [1, shade(base, 0.7)]]); g.fillStyle = line; for (let x = 0; x < LW; x += step) { g.fillRect(x, y0, 1, y1 - y0); for (let y = y0 + 6; y < y1 - 6; y += 18) { g.fillRect(x + step / 2 - 1, y, 2, 6); g.fillRect(x + step / 2 - 2, y + 2, 4, 2); } } };
    const glyph = (i, cx, cy, col) => { g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.6; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
      if (i === 0) { g.moveTo(cx, cy + 7); g.bezierCurveTo(cx - 8, cy + 3, cx - 4, cy - 4, cx, cy - 8); g.bezierCurveTo(cx + 1, cy - 3, cx + 8, cy + 1, cx, cy + 7); }
      else if (i === 1) { g.moveTo(cx - 7, cy + 5); g.lineTo(cx - 7, cy - 4); g.lineTo(cx - 3, cy); g.lineTo(cx, cy - 6); g.lineTo(cx + 3, cy); g.lineTo(cx + 7, cy - 4); g.lineTo(cx + 7, cy + 5); g.closePath(); }
      else if (i === 2) { g.arc(cx, cy, 6.5, 0, TAU); g.moveTo(cx - 2, cy - 3); g.lineTo(cx + 2, cy - 3); g.moveTo(cx, cy - 4); g.lineTo(cx, cy + 4); g.moveTo(cx - 2, cy + 3); g.lineTo(cx + 2, cy + 3); }
      else if (i === 3) { g.moveTo(cx - 8, cy); g.quadraticCurveTo(cx, cy - 8, cx + 8, cy); g.quadraticCurveTo(cx, cy + 8, cx - 8, cy); g.moveTo(cx + 2.5, cy); g.arc(cx, cy, 2.5, 0, TAU); }
      else if (i === 4) { g.arc(cx, cy, 6.5, 0.6, TAU - 0.6); g.moveTo(cx + 2, cy - 5); g.lineTo(cx + 6, cy - 5); g.lineTo(cx + 2, cy - 1); g.lineTo(cx + 6, cy - 1); }
      else if (i === 5) { g.moveTo(cx - 8, cy - 1); g.lineTo(cx + 8, cy - 1); g.quadraticCurveTo(cx + 7, cy + 7, cx, cy + 7); g.quadraticCurveTo(cx - 7, cy + 7, cx - 8, cy - 1); g.moveTo(cx - 3, cy - 4); g.quadraticCurveTo(cx - 5, cy - 7, cx - 3, cy - 8); g.moveTo(cx + 3, cy - 4); g.quadraticCurveTo(cx + 5, cy - 7, cx + 3, cy - 8); }
      else { g.moveTo(cx, cy + 7); g.bezierCurveTo(cx - 12, cy - 2, cx - 5, cy - 9, cx, cy - 3); g.bezierCurveTo(cx + 5, cy - 9, cx + 12, cy - 2, cx, cy + 7); }
      g.stroke(); };
    return {
      hall() {
        const k = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 5);
        fillR(0, 0, LW, 130, [[0, "#0e0816"], [0.35, "#24182e"], [1, "#2c1c34"]]);
        g.fillStyle = "rgba(255,255,255,0.025)"; for (let x = 6; x < LW; x += 16) for (let y = 30; y < 100; y += 14) { g.beginPath(); g.ellipse(x, y, 2.5, 4, 0, 0, TAU); g.fill(); }        // damask wallpaper
        fillR(0, 0, LW, 16, [[0, "#07040c"], [1, "#1c1226"]]); R(g, 0, 16, LW, 2, "#6a4a30"); R(g, 0, 18, LW, 1, "#2a1a14");                     // crown moulding
        fillR(0, 96, LW, 36, [[0, "#3a2418"], [1, "#24140e"]]); R(g, 0, 94, LW, 3, "#6a4a30");                                                   // wainscot
        for (let x = 4; x < LW; x += 40) { g.strokeStyle = "rgba(0,0,0,0.45)"; g.strokeRect(x + 0.5, 101.5, 32, 24); g.strokeStyle = "rgba(255,220,170,0.12)"; g.strokeRect(x + 1.5, 102.5, 30, 22); }
        for (let y = 130; y < LH; y += 10) { const r = (y - 130) / 10; for (let x = -20; x < LW + 20; x += 24) { g.fillStyle = (r + x / 24) % 2 ? "#2a2028" : "#3a2c34"; g.beginPath(); g.moveTo(x + (r % 2) * 12 - 12 + 12, y); g.lineTo(x + (r % 2) * 12 + 12, y + 5); g.lineTo(x + (r % 2) * 12, y + 10); g.lineTo(x + (r % 2) * 12 - 12, y + 5); g.closePath(); g.fill(); } }   // diamond tiles
        R(g, 0, 130, LW, 3, "#120a10"); fillR(0, 133, LW, 47, [[0, "rgba(0,0,0,0.5)"], [1, "rgba(0,0,0,0)"]]);
        fillR(66, 138, 188, 34, [[0, "#6a1a2c"], [1, "#4a0e1c"]]); R(g, 66, 138, 188, 2, "#c89a40"); R(g, 66, 170, 188, 2, "#c89a40"); R(g, 70, 143, 180, 1, "#a07830"); R(g, 70, 166, 180, 1, "#a07830");   // rug
        for (let x = 84; x < 240; x += 20) { g.fillStyle = "#b8862e"; g.beginPath(); g.moveTo(x, 155); g.lineTo(x + 5, 151); g.lineTo(x + 10, 155); g.lineTo(x + 5, 159); g.closePath(); g.fill(); }
        // cellar door (arched, iron-banded)
        g.fillStyle = "#0a0610"; arch(34, 62, 52, 90); g.fill(); g.fillStyle = lin(0, 64, 0, 150, [[0, "#4a2e1a"], [1, "#2a180e"]]); arch(38, 66, 44, 84); g.fill();
        g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 1; for (let x = 46; x < 82; x += 7) { g.beginPath(); g.moveTo(x, 80); g.lineTo(x, 150); g.stroke(); }
        R(g, 38, 96, 44, 4, "#1a1620"); R(g, 38, 124, 44, 4, "#1a1620"); for (const bx of [42, 76]) for (const by of [97, 125]) R(g, bx, by, 2, 2, "#6a6678");
        R(g, 73, 108, 4, 4, "#e8c030"); glow(60, 148, 38, "120,90,255", 0.18 + 0.06 * Math.sin(t * 2));
        if (hover === "door") { g.globalAlpha = 0.2; g.fillStyle = "#fff"; arch(38, 66, 44, 84); g.fill(); g.globalAlpha = 1; }
        // front door with moon-lit window
        g.fillStyle = "#0a0610"; arch(228, 62, 58, 90); g.fill(); g.fillStyle = lin(0, 64, 0, 150, [[0, "#5a3a24"], [1, "#34200f"]]); arch(232, 66, 50, 84); g.fill();
        g.save(); arch(238, 70, 38, 34); g.clip(); fillR(236, 68, 42, 40, [[0, "#3a4a8a"], [1, "#1a1e44"]]); g.fillStyle = "#fff"; g.beginPath(); g.arc(266, 82, 4, 0, TAU); g.fill(); R(g, 257, 78, 1, 1, "#fff"); R(g, 246, 90, 1, 1, "#fff"); g.restore();
        g.strokeStyle = "#2a1a10"; g.lineWidth = 2; g.beginPath(); g.moveTo(257, 70); g.lineTo(257, 104); g.moveTo(238, 92); g.lineTo(276, 92); g.stroke();
        g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 1; g.beginPath(); g.moveTo(257, 106); g.lineTo(257, 150); g.stroke(); R(g, 262, 120, 4, 4, "#e8c030");
        g.save(); g.globalAlpha = 0.1; g.fillStyle = "#a8b8ff"; g.beginPath(); g.moveTo(240, 104); g.lineTo(274, 104); g.lineTo(256, 172); g.lineTo(210, 172); g.closePath(); g.fill(); g.restore();       // moonlight spill
        if (hover === "exit") { g.globalAlpha = 0.18; g.fillStyle = "#fff"; arch(232, 66, 50, 84); g.fill(); g.globalAlpha = 1; }
        // portrait
        glow(160, 60, 52, "255,200,120", 0.1 * k);
        fillR(124, 30, 72, 58, [[0, "#c89a40"], [0.5, "#7a5420"], [1, "#a87a30"]]); R(g, 127, 33, 66, 52, "#1a1020"); fillR(129, 35, 62, 48, [[0, "#2e2640"], [1, "#161020"]]);
        g.fillStyle = "#3a3050"; g.beginPath(); g.ellipse(160, 74, 20, 14, 0, Math.PI, 0); g.fill(); g.fillStyle = "#4a4060"; g.beginPath(); g.ellipse(160, 56, 10, 12, 0, 0, TAU); g.fill();
        const bl = Math.sin(t * 1.3) > 0.97; g.fillStyle = "#fff"; if (!bl) { g.fillRect(154, 54, 4, 4); g.fillRect(162, 54, 4, 4); g.fillStyle = "#111"; const lx = Math.sin(t * 0.7) * 1; g.fillRect(155 + lx, 55, 2, 2); g.fillRect(163 + lx, 55, 2, 2); } else R(g, 154, 56, 12, 1, "#1a1020");
        if (hover === "paint") { g.globalAlpha = 0.2; R(g, 124, 30, 72, 58, "#fff"); g.globalAlpha = 1; }
        // grandfather clock
        fillR(286, 44, 26, 88, [[0, "#3a2414"], [0.5, "#5a3a22"], [1, "#2a180c"]], false); R(g, 283, 40, 32, 6, "#6a4a2a"); R(g, 283, 130, 32, 5, "#2a180c");
        g.fillStyle = "#e8dcc0"; g.beginPath(); g.arc(299, 58, 9, 0, TAU); g.fill(); g.strokeStyle = "#3a2414"; g.lineWidth = 1; g.stroke();
        { const a1 = t * 0.4, a2 = t * 0.03; g.strokeStyle = "#2a180c"; g.beginPath(); g.moveTo(299, 58); g.lineTo(299 + Math.sin(a1) * 7, 58 - Math.cos(a1) * 7); g.moveTo(299, 58); g.lineTo(299 + Math.sin(a2) * 4.5, 58 - Math.cos(a2) * 4.5); g.stroke(); }
        fillR(290, 74, 18, 46, [[0, "#1a0e08"], [1, "#2a180c"]]); g.fillStyle = "#c89a40"; g.beginPath(); g.arc(299 + Math.sin(t * 2.4) * 4, 106, 4, 0, TAU); g.fill(); g.strokeStyle = "#c89a40"; g.beginPath(); g.moveTo(299, 76); g.lineTo(299 + Math.sin(t * 2.4) * 4, 106); g.stroke();
        if (hover === "clock") { g.globalAlpha = 0.16; R(g, 283, 40, 32, 95, "#fff"); g.globalAlpha = 1; }
        // chandelier + sconces
        g.strokeStyle = "#5a4630"; g.lineWidth = 1; g.beginPath(); g.moveTo(160, 0); g.lineTo(160, 10); g.stroke(); const sw = Math.sin(t * 0.8) * 1.2;
        g.strokeStyle = "#c89a40"; g.lineWidth = 2; g.beginPath(); g.moveTo(138 + sw, 14); g.quadraticCurveTo(160, 22, 182 + sw, 14); g.stroke(); R(g, 158 + sw / 2, 8, 4, 8, "#c89a40");
        for (const cx of [140, 160, 180]) { R(g, cx + sw - 1, 9, 2, 4, "#e8e0d0"); glow(cx + sw, 8, 14, "255,190,90", 0.4 * k); R(g, cx + sw - 1, 6, 2, 3, "#ffe08a"); }
        candle(100, 100, k); candle(218, 100, k * 0.9 + 0.1 * Math.sin(t * 11));
        mbDraw();
        glow(110, 104, 60, "255,170,70", 0.1 * k); motes(26); statues("hall"); vign(0.62);
      },
      tunnel() {
        fillR(0, 0, LW, 130, [[0, "#06040c"], [1, "#16121f"]]);
        for (let y = 0; y < 130; y += 12) for (let x = ((y / 12) % 2) * 10 - 10; x < LW; x += 20) { const n = rnd(x * 3 + y); g.fillStyle = `rgb(${24 + n * 14},${22 + n * 12},${34 + n * 16})`; g.fillRect(x + 1, y + 1, 18, 10); g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(x + 1, y + 1, 18, 1); g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x + 1, y + 10, 18, 1); }
        g.strokeStyle = "#0a0812"; g.lineWidth = 6; for (const x of [0, 107, 214, 320]) { g.beginPath(); g.moveTo(x, 130); g.lineTo(x, 30); g.quadraticCurveTo(x, 8, x + 20, 4); g.stroke(); }
        fillR(0, 0, LW, 30, [[0, "rgba(0,0,0,0.85)"], [1, "rgba(0,0,0,0)"]]);
        fillR(0, 130, LW, 50, [[0, "#1c1826"], [1, "#0a0810"]]); for (let x = 0; x < LW; x += 40) { g.fillStyle = "#242030"; g.fillRect(x, 134, 36, 4); g.fillRect(x + 18, 150, 36, 4); }
        SINS.forEach((s, i) => {
          const x = 46 + i * 33, pulse = 0.55 + 0.35 * Math.sin(t * 1.7 + i * 0.9);
          glow(x + 12, 72, 34, s.col.slice(1).match(/../g).map((h) => parseInt(h, 16)).join(","), 0.35 * pulse);
          g.fillStyle = "#07050c"; arch(x - 3, 52, 30, 38); g.fill(); fillR(x, 56, 24, 32, [[0, "#3a3548"], [1, "#221e2e"]]); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x, 56, 24, 1);
          g.globalAlpha = pulse; glyph(i, x + 12, 72, s.col); g.globalAlpha = 1;
          g.fillStyle = s.col; g.globalAlpha = 0.25 * pulse; g.fillRect(x + 3, 134, 18, 2); g.fillRect(x + 6, 138, 12, 1); g.globalAlpha = 1;                    // reflection on the wet floor
          if (hover === "sin" + i) { g.strokeStyle = "#fff"; g.lineWidth = 1; g.strokeRect(x - 0.5, 55.5, 25, 33); }
        });
        arrow(8, true); arrow(296, false);
        for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i * 0.37) % 1, x = 40 + i * 78 + rnd(i) * 10; g.fillStyle = "#8ac8ff"; g.globalAlpha = 0.8; g.fillRect(x, 20 + ph * 110, 1.4, 3); g.globalAlpha = 1; if (ph > 0.96) snd.drip();
          const rp = Math.max(0, ph - 0.0) ; g.strokeStyle = `rgba(140,200,255,${0.4 * (1 - ph)})`; g.lineWidth = 0.7; g.beginPath(); g.ellipse(x, 141 + (i % 2) * 6, 2 + ph * 9, 1 + ph * 3, 0, 0, TAU); g.stroke(); }
        for (let i = 0; i < 3; i++) { const mx = (t * 6 + i * 110) % (LW + 80) - 40; g.globalAlpha = 0.08; g.fillStyle = "#b8a8ff"; g.beginPath(); g.ellipse(mx, 140 + i * 6, 60, 8, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
        motes(14, "170,150,255", 30, 130); statues("tunnel"); vign(0.7);
      },
      fountain() {
        fillR(0, 0, LW, LH, [[0, "#04020a"], [0.6, "#0e0818"], [1, "#0a0612"]]);
        for (let i = 0; i < 9; i++) { const x = 10 + i * 36 + rnd(i) * 14, h = 14 + rnd(i + 4) * 26; g.fillStyle = "#14101e"; g.beginPath(); g.moveTo(x - 8, 0); g.lineTo(x + 8, 0); g.lineTo(x, h); g.closePath(); g.fill(); g.fillStyle = "rgba(160,140,255,0.08)"; g.beginPath(); g.moveTo(x - 1, 0); g.lineTo(x + 3, 0); g.lineTo(x + 1, h - 2); g.closePath(); g.fill(); }   // stalactites
        glow(160, 104, 150, "110,50,220", 0.38 + 0.05 * Math.sin(t * 1.5));
        fillR(0, 140, LW, 40, [[0, "#14101e"], [1, "#07050c"]]); for (let x = 6; x < LW; x += 38) { g.fillStyle = "#1c1828"; g.beginPath(); g.ellipse(x + rnd(x) * 10, 150 + rnd(x + 1) * 20, 12, 3, 0, 0, TAU); g.fill(); }
        // basin
        g.fillStyle = "#0a0810"; g.beginPath(); g.ellipse(160, 120, 76, 28, 0, 0, TAU); g.fill(); fillR(84, 112, 152, 30, [[0, "#6a6680"], [1, "#2a2638"]]); g.fillStyle = lin(0, 92, 0, 126, [[0, "#8a869c"], [1, "#4a465c"]]); g.beginPath(); g.ellipse(160, 112, 76, 24, 0, 0, TAU); g.fill();
        g.save(); g.beginPath(); g.ellipse(160, 112, 68, 20, 0, 0, TAU); g.clip(); fillR(80, 90, 160, 44, [[0, "#1a0e3a"], [1, "#3a1a7a"]]);
        for (let k = 0; k < 28; k++) { const a = t * (0.5 + (k % 5) * 0.08) + k * 0.9, rr = 10 + (k % 7) * 8, x = 160 + Math.cos(a) * rr, y = 112 + Math.sin(a) * rr * 0.3, s = SINS[k % 7]; g.globalAlpha = 0.7; g.fillStyle = s.col; g.beginPath(); g.ellipse(x, y, 3, 1.4, 0, 0, TAU); g.fill(); }
        g.globalAlpha = 1; g.restore();
        for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; g.strokeStyle = `rgba(220,200,255,${0.5 * (1 - ph)})`; g.lineWidth = 0.8; g.beginPath(); g.ellipse(160, 112, 8 + ph * 56, 2.5 + ph * 17, 0, 0, TAU); g.stroke(); }
        // pillar + jets
        fillR(150, 52, 20, 62, [[0, "#3a3648"], [0.5, "#8a869c"], [1, "#3a3648"]], false); R(g, 146, 48, 28, 6, "#6a667a"); R(g, 152, 42, 16, 8, "#8a869c");
        SINS.forEach((s, i) => { const a = (i / 7) * TAU + t * 0.9, px = 160 + Math.cos(a) * 12, ph = (t * 0.8 + i / 7) % 1; g.fillStyle = s.col; g.globalAlpha = 1 - ph * 0.6; const jx = 160 + Math.cos(a) * ph * 52, jy = 50 + ph * 62 - Math.sin(ph * Math.PI) * 26; g.fillRect(jx, jy, 2, 2); g.globalAlpha = 1; R(g, px - 1, 50, 2, 2, s.col); });
        SINS.forEach((s, i) => { g.globalAlpha = 0.55 + 0.4 * Math.sin(t * 2 + i); R(g, 96 + i * 22, 129, 10, 4, s.col); g.globalAlpha = 1; });
        for (let i = 0; i < 24; i++) { const s = SINS[i % 7], x = 100 + rnd(i) * 120, y = 100 - ((t * (8 + rnd(i + 2) * 10) + rnd(i + 8) * 90) % 90); g.globalAlpha = 0.5; g.fillStyle = s.col; g.fillRect(x, y, 1.5, 1.5); g.globalAlpha = 1; }                   // wisps
        if (hover === "water") { g.globalAlpha = 0.22; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(160, 112, 68, 20, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
        arrow(8, true); statues("fountain"); vign(0.6);
      },
    };
  })();
  // ---------------------------------------------------------------- flow
  function go(sc) {
    fade = 1; $("mwFade").style.opacity = 1;
    setTimeout(() => {
      if (sc === "__close") { close(); return; }
      scene = sc; hover = null; msg = ""; $("mwWhere").textContent = TITLE[sc]; $("mwFade").style.opacity = 0;
      if (sc === "tunnel") say("The walls are whispering. Tap a plaque.", 4);
      if (sc === "fountain") say(api.canTake() ? "The water glows. Tap it to fill a vial." : "The basin is still. Come back tomorrow.", 4);
    }, 300);
  }
  function tapStatue(i) {
    const S = (window.BlipStatues || [])[i]; if (!S) return;
    if (!seen(i)) { foundSet.add(i); saveFound(); snd.whisper(); say("A statue, hidden in the dust: " + S.name + "!", 5); return; }
    if (isPlaced(i) || (beam && beam.i === i)) { snd.whisper(); say(S.name + " is awake. It is somewhere in your town.", 4); }
    else if (!beam && api.stoneHave && api.stoneHave(i)) { if (api.place(i)) { snd.fill(); say("The stone fits. The socket begins to glow…", 4); beam = { i, t0: t, done: false }; } }
    else { snd.whisper(); say(S.joke + " " + ((api.hint && api.hint(i)) || "There is an empty socket in its forehead."), 7); }
  }
  function tap(h) {
    if (!h) return; snd.click();
    if (h.startsWith("st")) return tapStatue(+h.slice(2));
    if (scene === "hall") {
      if (h === "exit") go("__close"); else if (h === "door") { snd.creak(); go("tunnel"); }
      else if (h === "mbox") mbTap(); else if (h.startsWith("mr")) mbFend(+h.slice(2));
      else if (h === "paint") { snd.whisper(); say("The portrait’s eyes follow you. Then it blinks.", 3); }
      else if (h === "clock") { snd.click(); if (api.clock && api.clock()) { say("Thirteen strokes. The hall goes dark…", 3); setTimeout(close, 1100); } else say("The clock ticks. Somewhere, something ticks back.", 3); }
    } else if (scene === "tunnel") {
      if (h === "back") { snd.step(); go("hall"); } else if (h === "fwd") { snd.step(); go("fountain"); }
      else if (h.startsWith("sin")) { snd.whisper(); say(SINS[+h.slice(3)].whisper, 3); }
    } else if (scene === "fountain") {
      if (h === "back") { snd.step(); go("tunnel"); }
      else if (h === "water") {
        if (api.take()) { snd.fill(); say("You fill a little vial. It is warm, and it hums.", 4); } else { snd.drip(); say("The water is still. The fountain only gives one vial a day.", 4); }
      }
    }
  }
  const CSS = `#manorW{position:fixed;inset:0;z-index:9000;background:#05030a;color:#f0e8ff;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#manorW[hidden]{display:none}#mwApp{width:100%;max-width:900px;padding:8px;display:flex;flex-direction:column;gap:8px}
#mwBar{display:flex;justify-content:space-between;align-items:center;font-weight:800;gap:8px}#mwWhere{color:#c8a0ff}
#manorW button{border:0;border-radius:10px;padding:9px 13px;background:#2a1a40;color:#f0e8ff;font:800 13px system-ui}
#mwWrap{position:relative;border-radius:14px;overflow:hidden;border:6px solid #2a1f3a;background:#000;aspect-ratio:16/9}
#mwCv{width:100%;height:100%;display:block;}
#mwHint{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-weight:800;font-size:14px;text-shadow:0 2px 6px #000;pointer-events:none;padding:0 10px}
#mwFade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .3s;z-index:3}`;
  function build() {
    if ($("manorW")) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement("div"); d.id = "manorW"; d.hidden = true;
    d.innerHTML = `<div id="mwApp"><div id="mwBar"><span id="mwWhere">The Manor</span><span><button id="mwDev" hidden>🪨 Stones (dev)</button> <button id="mwLeave">✕ Leave</button></span></div>
 <div id="mwWrap"><canvas id="mwCv" width="960" height="540"></canvas><div id="mwHint"></div><div id="mwFade"></div></div></div>`;
    document.body.appendChild(d);
    g = $("mwCv").getContext("2d"); g.imageSmoothingEnabled = true;
    const cv = $("mwCv"), pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; };
    $("mwLeave").onclick = () => close(); $("mwDev").hidden = !window.__BLIP_DEV; $("mwDev").onclick = () => { api.grantStones && api.grantStones(); for (let i = 0; i < 7; i++) foundSet.add(i); say("Seven Founder Stones are in your bag, and every statue is revealed.", 4); };
    cv.addEventListener("pointermove", (e) => { const [x, y] = pos(e); hover = hit(x, y); cv.style.cursor = hover ? "pointer" : "default"; });
    cv.addEventListener("pointerdown", (e) => { ac() && ac().state === "suspended" && ac().resume(); const [x, y] = pos(e); tap(hit(x, y)); });
    addEventListener("keydown", (e) => { if (open && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  }
  function frame(ms) {
    if (!open) return; raf = requestAnimationFrame(frame); t = ms / 1000;
    g.setTransform(3, 0, 0, 3, 0, 0); g.clearRect(0, 0, LW, LH); SCENES[scene]();
    $("mwHint").textContent = t < msgUntil ? msg : (hover ? (HOT[scene].find((z) => z.id === hover) || {}).tip || "" : "");
  }
  function openManor() {
    if (open) return; build(); open = true; scene = "hall"; hover = null; msg = ""; msgUntil = 0; $("manorW").hidden = false; $("mwWhere").textContent = TITLE.hall; $("mwFade").style.opacity = 0;
    api.setOpen(true); snd.creak(); raf = requestAnimationFrame(frame);
    const got = (api.check && api.check()) || []; if (got.length) say("🪨 You earned the " + got.join(" and ") + " Stone! Find its statue and place it.", 7);
  }
  function close() { open = false; beam = null; mb = null; cancelAnimationFrame(raf); const w = $("manorW"); if (w) w.hidden = true; api.setOpen(false); }
  window.BlipManor = { init: (a) => { api = a; }, open: openManor, close, isOpen: () => open, SINS: SINS.map((s) => s.id), debug: { mb: () => mb, go: (s) => { scene = s; }, scene: () => scene, tap } };
})();
