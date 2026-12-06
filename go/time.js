/* ⏳ The Time Hub (dev prototype): a ring of portals to other eras. Only the Bad Future works so far, and far behind its ruins
   a neon racetrack loops under the stars: the Starrun Speedtrack (tap its sign). Pure canvas, no assets. app.js calls BlipTime.init. */
(function () {
  "use strict";
  let hintT = 0, api = null, open = false, scene = "hub", t = 0, hover = null, raf = 0, AC = null, noteT = 0, note = "";
  const LW = 320, LH = 180, $ = (id) => document.getElementById(id);
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const E = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return AC; };
  function tone(f, d, type = "sine", v = 0.06, slide = 0) { const a = ac(); if (!a || (api && api.muted && api.muted())) return; const o = a.createOscillator(), gn = a.createGain(); o.type = type; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), a.currentTime + d); gn.gain.value = v; gn.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(gn); gn.connect(a.destination); o.start(); o.stop(a.currentTime + d); }
  const snd = { click: () => tone(660, 0.07, "square", 0.04), whoosh: () => tone(160, 0.6, "sine", 0.09, 700), buzz: () => tone(110, 0.25, "sawtooth", 0.06, -30), ding: () => { tone(880, 0.14, "sine", 0.08); setTimeout(() => tone(1320, 0.3, "sine", 0.08), 130); } };
  const PORTALS = [
    { id: "beta", name: "Beta", sub: "(coming soon)", col: "#c8a060", x: 52, y: 118 },
    { id: "redux", name: "Redux 1.0", sub: "(coming soon)", col: "#58b0ff", x: 106, y: 98 },
    { id: "half", name: "Halfway", sub: "(coming soon)", col: "#a888ff", x: 160, y: 90 },
    { id: "future", name: "The Future", sub: "(coming soon)", col: "#58f0c8", x: 214, y: 98 },
    { id: "bad", name: "Bad Future", sub: "enter if you dare", col: "#ff4a6a", x: 268, y: 118, live: true }];
  // the shy one: a faint little shape that hides between the portals. Tap it 3 times (it darts off each time).
  const SPOTS = [[96, 150], [224, 150], [160, 40], [60, 70], [262, 72], [130, 60], [196, 62]];
  let shy = { i: 0, taps: 0, t0: 0 };
  const shyPos = () => { const s = SPOTS[shy.i % SPOTS.length]; return [s[0] + Math.sin(t * 1.6) * 3, s[1] + Math.cos(t * 2.1) * 3]; };
  const STARS = Array.from({ length: 80 }, (_, i) => [(i * 47) % LW, (i * 29) % 120, i % 3]);
  function stars(c, a = 1, tint = "#fff6d8") { for (const [x, y, k] of STARS) { c.globalAlpha = a * (0.35 + 0.4 * Math.sin(t * 2 + k * 2 + x)); c.fillStyle = tint; c.fillRect(x, y, k === 2 ? 2 : 1, k === 2 ? 2 : 1); } c.globalAlpha = 1; }
  // ---------------------------------------------------------------- the hub
  function hubScene() {
    const c = g; const bg = c.createLinearGradient(0, 0, 0, LH); bg.addColorStop(0, "#0a0618"); bg.addColorStop(1, "#1c1034"); c.fillStyle = bg; c.fillRect(0, 0, LW, LH); stars(c, 0.6);
    E(c, 160, 168, 150, 14, "#2a1a48"); E(c, 160, 166, 120, 9, "#3a2a5e");
    c.strokeStyle = "#ffffff22"; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(160, 166, 60 + i * 30 + (t * 8) % 30, 5 + i * 3, 0, 0, 7); c.stroke(); }
    // a big clock face behind everything
    c.strokeStyle = "#ffd23a55"; c.lineWidth = 2; c.beginPath(); c.arc(160, 70, 52, 0, 7); c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R(c, 160 + Math.cos(a) * 46 - 1, 70 + Math.sin(a) * 46 - 1, 2, 2, "#ffd23a88"); }
    const a1 = -1.57 + t * 0.35, a2 = -1.57 + t * 0.03; c.strokeStyle = "#ffd23acc"; c.beginPath(); c.moveTo(160, 70); c.lineTo(160 + Math.cos(a1) * 42, 70 + Math.sin(a1) * 42); c.moveTo(160, 70); c.lineTo(160 + Math.cos(a2) * 28, 70 + Math.sin(a2) * 28); c.stroke();
    for (const p of PORTALS) {
      const h = hover === p.id, pulse = 0.6 + 0.4 * Math.sin(t * 3 + p.x), rx = 15 + (h ? 2 : 0), ry = 23 + (h ? 2 : 0), dim = p.live ? 1 : 0.55;
      c.globalAlpha = dim * 0.3 * pulse; E(c, p.x, p.y, rx + 7, ry + 7, p.col); c.globalAlpha = dim; E(c, p.x, p.y, rx + 2, ry + 2, p.col); E(c, p.x, p.y, rx - 1, ry - 1, "#0a0618");
      for (let i = 0; i < 4; i++) { c.globalAlpha = dim * 0.5; c.strokeStyle = p.col; c.beginPath(); c.ellipse(p.x, p.y, (rx - 2) * (0.3 + ((t * 0.5 + i / 4) % 1) * 0.7), (ry - 2) * (0.3 + ((t * 0.5 + i / 4) % 1) * 0.7), 0, 0, 7); c.stroke(); }
      c.globalAlpha = 1; R(c, p.x - 14, p.y + ry + 4, 28, 3, "#4a3a6e");
    }
    c.font = "700 8px system-ui"; c.textAlign = "center";
    const hp = PORTALS.find((p) => p.id === hover);
    if (hp) { R(c, hp.x - 40, hp.y - 50, 80, 22, "#000b"); c.fillStyle = "#fff"; c.fillText(hp.name, hp.x, hp.y - 40); c.fillStyle = hp.live ? "#ff8aa0" : "#aaa"; c.fillText(hp.sub, hp.x, hp.y - 31); }
    if (!api.has("Protoblip")) { const [sx, sy] = shyPos(); c.globalAlpha = 0.28 + 0.2 * Math.sin(t * 3) + (hover === "shy" ? 0.25 : 0); api.sprite(c, "Protoblip", sx, sy, 0.9); c.globalAlpha = 1; }
    if (api.pet()) api.sprite(c, api.pet(), 160, 150, 1.4);
    if (t > hintT) $("tmHint").textContent = "Pick a portal.";
  }
  // ---------------------------------------------------------------- the Bad Future (with the Starrun Speedtrack far behind)
  const SIGN = { x: 188, y: 26, w: 112, h: 18 };
  function track(c) {
    // a huge looping neon track, tiny and far away: two glowing lanes, with dashes racing round and a few lamps
    const cx = 230, cy = 76, rx = 70, ry = 22;
    c.save(); c.globalAlpha = 0.9;
    for (const [dx, col, w] of [[0, "#ff4a6a", 3], [5, "#58f0ff", 2]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(cx, cy, rx - dx, ry - dx * 0.4, 0, 0, 7); c.stroke(); }
    c.setLineDash([6, 10]); c.lineDashOffset = -t * 40; c.strokeStyle = "#fff6d8"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(cx, cy, rx - 2.5, ry - 1, 0, 0, 7); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R(c, cx + Math.cos(a) * (rx + 4), cy + Math.sin(a) * (ry + 3) - 3, 1, 4, i % 2 ? "#ffd23a" : "#ff8ac0"); }
    const a = t * 1.3; R(c, cx + Math.cos(a) * (rx - 2.5) - 2, cy + Math.sin(a) * (ry - 1) - 1, 4, 2, "#58f0ff");     // a tiny racer
    c.restore();
  }
  function badScene() {
    const c = g; const sky = c.createLinearGradient(0, 0, 0, LH); sky.addColorStop(0, "#14101e"); sky.addColorStop(0.55, "#3a2638"); sky.addColorStop(1, "#1a1018"); c.fillStyle = sky; c.fillRect(0, 0, LW, LH);
    stars(c, 0.5, "#ffb0c0"); track(c);
    // the sign: some of its letters are dead
    const hs = hover === "sign", txt = "STARRUN SPEEDTRACK";
    R(c, SIGN.x, SIGN.y, SIGN.w, SIGN.h, hs ? "#2a1020" : "#1a0c18"); c.strokeStyle = hs ? "#ffd23a" : "#ff4a6a"; c.lineWidth = 1; c.strokeRect(SIGN.x + 0.5, SIGN.y + 0.5, SIGN.w - 1, SIGN.h - 1);
    c.font = "800 8px ui-monospace,monospace"; c.textAlign = "left";
    for (let i = 0; i < txt.length; i++) { const dead = i === 2 || i === 10 || (i === 5 && Math.sin(t * 9) > 0), flick = Math.sin(t * 13 + i * 2.1) > 0.92; if (txt[i] === " ") continue; c.fillStyle = dead ? "#3a1a2a" : flick ? "#fff" : "#58f0ff"; c.fillText(txt[i], SIGN.x + 5 + i * 5.7, SIGN.y + 12); }
    // ruined skyline
    const sil = (x, w, h, col) => { R(c, x, 132 - h, w, h + 40, col); for (let y = 132 - h + 6; y < 130; y += 9) for (let xx = x + 3; xx < x + w - 3; xx += 7) if (((xx * 7 + y * 3) | 0) % 11 < 2) R(c, xx, y, 2, 3, "#ff4a6a55"); };
    sil(0, 34, 70, "#1e1424"); sil(30, 26, 42, "#241829"); sil(54, 40, 88, "#1a1020"); sil(96, 30, 52, "#221628"); sil(150, 36, 64, "#1c1222");
    R(c, 0, 130, LW, 50, "#120a14"); R(c, 0, 130, LW, 2, "#ff4a6a66");
    for (let x = 6; x < LW; x += 38) R(c, x + (t * 6) % 38 - 38 + 38, 150, 18, 2, "#ffffff22");      // broken road dashes drifting
    // a dead robot husk and a flickering street lamp
    R(c, 214, 140, 26, 16, "#3a3042"); R(c, 220, 130, 14, 12, "#4a3e54"); R(c, 224, 134, 3, 2, Math.sin(t * 5) > 0.2 ? "#ff4a6a" : "#2a1a22"); R(c, 202, 150, 18, 5, "#2e2436");
    R(c, 276, 104, 2, 46, "#4a3e54"); R(c, 270, 102, 10, 3, "#4a3e54"); if (Math.sin(t * 11) > -0.3) { c.globalAlpha = 0.25; E(c, 275, 112, 16, 26, "#ffd0a0"); c.globalAlpha = 1; R(c, 272, 105, 6, 2, "#ffe0b0"); }
    if (api.pet()) api.sprite(c, api.pet(), 130, 146, 1.5);
    if (t < noteT) { c.font = "700 9px system-ui"; c.textAlign = "center"; c.fillStyle = "#000c"; c.fillRect(20, 150, 280, 20); c.fillStyle = "#fff"; c.fillText(note, 160, 163); }
    c.fillStyle = "#0000001a"; for (let y = 0; y < LH; y += 3) c.fillRect(0, y, LW, 1);
    $("tmHint").textContent = "The Bad Future. Something glows far away…";
  }
  const SCENES = { hub: hubScene, bad: badScene };
  const TITLE = { hub: "⏳ The Time Hub", bad: "⏳ Bad Future" };
  let g;
  function pos(e) { const r = $("tmCv").getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; }
  function hit(x, y) {
    if (scene === "hub") { if (!api.has("Protoblip")) { const [sx, sy] = shyPos(); if (Math.hypot(x - sx, y - sy) < 14) return "shy"; } const p = PORTALS.find((p) => ((x - p.x) / 20) ** 2 + ((y - p.y) / 27) ** 2 < 1); return p ? p.id : null; }
    if (scene === "bad") return x > SIGN.x && x < SIGN.x + SIGN.w && y > SIGN.y && y < SIGN.y + SIGN.h ? "sign" : null;
    return null;
  }
  function go(s) { const f = $("tmFade"); f.style.opacity = 1; snd.whoosh(); setTimeout(() => { if (!open) return; scene = s; hover = null; $("tmWhere").textContent = TITLE[s]; f.style.opacity = 0; }, 320); }
  function say(m, d = 4) { note = m; noteT = t + d; }
  const EGG = ["…that's a racetrack. Out here. Somebody's still racing.", "STARRUN SPEEDTRACK. The neon's mostly dead but the track isn't.", "you hear a very faint 'gotta go fast' and decide not to ask."];
  function tapSign() {
    snd.ding(); const first = api.egg ? api.egg() : false;
    say(first ? "✨ You noticed the Starrun Speedtrack! +10 💖" : EGG[Math.floor(Math.random() * EGG.length)], 4.5);
  }
  function build() {
    if ($("timeW")) return;
    const st = document.createElement("style"); st.textContent = `#timeW{position:fixed;inset:0;z-index:9000;background:#0a0618;color:#f4e8ff;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:auto;user-select:none}
#timeW[hidden]{display:none}#tmApp{width:100%;max-width:900px;padding:8px;display:flex;flex-direction:column;gap:8px}#tmBar{display:flex;justify-content:space-between;align-items:center;font-weight:800}#tmWhere{color:#ffd23a}
#timeW button{border:0;border-radius:10px;padding:9px 13px;background:#3a2158;color:#f4e8ff;font:800 13px system-ui}#tmWrap{position:relative;border-radius:14px;overflow:hidden;border:6px solid #3a2a5a;background:#000;aspect-ratio:16/9}
#tmCv{width:100%;height:100%;display:block;image-rendering:pixelated}#tmHint{position:absolute;left:0;right:0;top:8px;text-align:center;font-weight:800;font-size:14px;text-shadow:0 2px 6px #000;pointer-events:none}
#tmFade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .32s}`;
    document.head.appendChild(st);
    const d = document.createElement("div"); d.id = "timeW"; d.hidden = true;
    d.innerHTML = `<div id="tmApp"><div id="tmBar"><span id="tmWhere">⏳ The Time Hub</span><button id="tmBack">← Back</button></div><div id="tmWrap"><canvas id="tmCv" width="320" height="180"></canvas><div id="tmHint"></div><div id="tmFade"></div></div></div>`;
    document.body.appendChild(d); g = $("tmCv").getContext("2d"); g.imageSmoothingEnabled = false;
    $("tmBack").onclick = () => { snd.click(); if (scene === "hub") close(); else go("hub"); };
    const cv = $("tmCv");
    cv.addEventListener("pointermove", (e) => { const [x, y] = pos(e); hover = hit(x, y); cv.style.cursor = hover ? "pointer" : "default"; });
    cv.addEventListener("pointerdown", (e) => { ac() && ac().state === "suspended" && ac().resume(); const [x, y] = pos(e), h = hit(x, y); if (!h) return;
      if (h === "shy") { shy.taps++; snd.ding(); if (shy.taps >= 3) { api.found("Protoblip"); { $("tmHint").textContent = "…it followed you home. ⏳"; hintT = t + 4; } } else { shy.i += 2 + shy.taps; $("tmHint").textContent = ["*giggles and darts away*", "hehe! catch me!"][shy.taps - 1]; hintT = t + 2.5; } return; }
      if (scene === "hub") { const p = PORTALS.find((p) => p.id === h); if (p.live) go("bad"); else { snd.buzz(); $("tmHint").textContent = p.name + " isn't built yet."; } } else if (h === "sign") tapSign(); });
    addEventListener("keydown", (e) => { if (open && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); $("tmBack").click(); } }, true);
  }
  function frame(ms) { if (!open) return; raf = requestAnimationFrame(frame); t = ms / 1000; g.clearRect(0, 0, LW, LH); SCENES[scene](); }
  function openTime() { if (open) return; build(); open = true; scene = "hub"; hover = null; $("timeW").hidden = false; $("tmWhere").textContent = TITLE.hub; $("tmFade").style.opacity = 0; api.setOpen(true); snd.whoosh(); raf = requestAnimationFrame(frame); }
  function close() { open = false; cancelAnimationFrame(raf); $("timeW").hidden = true; api.setOpen(false); }
  window.BlipTime = { init: (a) => { api = a; }, open: openTime, close, isOpen: () => open, debug: { go: (s) => go(s), shy: () => shyPos() } };
})();
