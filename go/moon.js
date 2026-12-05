/* 🌙 The Moon: click the moon at night. A cozy, spooky little point-and-click: the Lake (with the S.S. Iron Lunch milk sub) and the Containment Facility.
   Pure canvas, no assets. app.js hands over the game's own sprite drawer and the "found a Blip" hook (BlipMoon.init). */
(function () {
  "use strict";
  let api = null, open = false, scene = "hub", t = 0, hover = null, raf = 0, muted = false, AC = null;
  const LW = 320, LH = 180, $ = (id) => document.getElementById(id);
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  // ---------------------------------------------------------------- sound (tiny, synthesized)
  const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return AC; };
  function tone(f, d, type = "sine", v = 0.07, slide = 0) {
    if (muted || (api && api.muted && api.muted())) return; const a = ac(); if (!a) return;
    const o = a.createOscillator(), gn = a.createGain(); o.type = type; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), a.currentTime + d);
    gn.gain.value = v; gn.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(gn); gn.connect(a.destination); o.start(); o.stop(a.currentTime + d);
  }
  function noise(d, v = 0.1) {
    if (muted || (api && api.muted && api.muted())) return; const a = ac(); if (!a) return;
    const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), gn = a.createGain(); gn.gain.value = v; s.buffer = b; s.connect(gn); gn.connect(a.destination); s.start();
  }
  const snd = { click: () => tone(660, 0.08, "square", 0.05), whoosh: () => tone(200, 0.5, "sine", 0.1, 600), page: () => tone(520, 0.12, "triangle", 0.07, -120),
    bloop: () => { tone(300, 0.2, "sine", 0.1, -120); setTimeout(() => tone(220, 0.2, "sine", 0.08, -80), 120); },
    clunk: () => tone(90, 0.18, "square", 0.12, -30), wall: () => tone(60, 0.3, "sawtooth", 0.1, -20), shutter: () => { noise(0.12, 0.18); tone(1200, 0.05, "square", 0.05); },
    bump: () => { tone(50, 0.6, "sine", 0.25, -20); noise(0.3, 0.05); }, sip: () => { tone(500, 0.1, "sine", 0.08, 200); setTimeout(() => tone(700, 0.12, "sine", 0.07, 150), 120); },
    ding: () => { tone(880, 0.15, "sine", 0.09); setTimeout(() => tone(1320, 0.3, "sine", 0.09), 140); } };
  // ---------------------------------------------------------------- drawing helpers
  let g, sg;                                             // the 320x180 world and the 320x240 sub screen
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const E = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const kind = (c, k, cx, cy, sc, alpha = 1) => { c.save(); c.globalAlpha *= alpha; api.sprite(c, k, cx, cy, sc); c.restore(); };
  const px = (c, rows, pal, cx, cy, sc) => { const h = rows.length, w = rows[0].length; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== "." && pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(Math.round(cx - w * sc / 2 + x * sc), Math.round(cy - h * sc / 2 + y * sc), sc + 0.5, sc + 0.5); } })); };
  const STARS = Array.from({ length: 70 }, (_, i) => [(i * 47) % LW, (i * 31) % 100, i % 3]);
  function stars(c, a = 1) { for (const [x, y, k] of STARS) { c.globalAlpha = a * (0.4 + 0.4 * Math.sin(t * 2 + k * 2 + x)); c.fillStyle = "#fff6d8"; c.fillRect(x, y, k === 2 ? 2 : 1, k === 2 ? 2 : 1); } c.globalAlpha = 1; }
  // ---------------------------------------------------------------- the Moon: surface, lake, facility
  const hubLake = { x: 40, y: 112, w: 110, h: 50 }, hubFac = { x: 188, y: 78, w: 110, h: 84 };
  const CELLS = [
    { id: "A-1", kind: "Moon Bunny", x: 20, title: "CELL A-1: MOON BUNNY", anom: "Sleeps through everything.", hold: "A blanket.", note: "Do not wake. If you do, it just goes back to sleep. We tested this 40 times. Staff morale is high." },
    { id: "A-2", kind: "Moon Moth", x: 78, title: "CELL A-2: MOON MOTH", anom: "Eats light bulbs.", hold: "One (1) lamp, replaced weekly.", note: "Staff keep leaving the lights on on purpose. We are not mad. It's adorable." },
    { id: "B-1", kind: "Moon Wolf", x: 136, title: "CELL B-1: MOON WOLF", anom: "Howls at the Earth.", hold: "A very long walk, daily.", note: "It howls the alphabet backwards. We think. Nobody has asked it to stop. Nobody wants to." },
    { id: "B-2", kind: "Lunar Mothman", x: 194, title: "CELL B-2: LUNAR MOTHMAN", anom: "Stares.", hold: "A staring contest.", note: "We always lose. It always says 'good game' afterwards. It's very polite." },
    { id: "C-3", kind: "Strawbeel", x: 252, title: "CELL C-3: (EMPTY)", anom: "Escaped to the lake.", hold: "Not contained. Not worried.", note: "Left behind: a small puddle of strawberry milk and a postcard that says 'wish you were here (it's wet)'. If you find it at the lake, please be gentle. It's shy." }
  ];
  function hubScene() {
    const c = g; c.fillStyle = "#04030f"; c.fillRect(0, 0, LW, LH); stars(c);
    E(c, 58, 38, 24, 24, "#2a5ad8"); E(c, 50, 30, 9, 6, "#3aa84a"); E(c, 68, 44, 8, 10, "#3aa84a"); E(c, 46, 48, 5, 4, "#3aa84a"); c.globalAlpha = 0.4; E(c, 58, 38, 24, 24, "#9ac8ff"); c.globalAlpha = 1;
    R(c, 66, 28, 2, 2, Math.floor(t * 2) % 2 ? "#ffe08a" : "#fff");          // a tiny light: Blipville
    const gr = c.createLinearGradient(0, 92, 0, LH); gr.addColorStop(0, "#8a8aa0"); gr.addColorStop(1, "#4a4a62"); c.fillStyle = gr; c.beginPath(); c.moveTo(0, 104);
    for (let x = 0; x <= LW; x += 8) c.lineTo(x, 100 + 6 * Math.sin(x / 38) + 3 * Math.sin(x / 13)); c.lineTo(LW, LH); c.lineTo(0, LH); c.fill();
    E(c, 240, 168, 40, 8, "#3a3a52"); E(c, 60, 176, 50, 7, "#3a3a52"); E(c, 170, 156, 22, 5, "#6a6a86");
    const lk = hover === "lake"; E(c, 95, 138, 52, 16, "#5a5a74"); E(c, 95, 139, 46, 12, lk ? "#ffb0d0" : "#ff8ac0");        // the lake: a crater of strawberry milk
    for (let i = 0; i < 5; i++) { const a = (t * 0.8 + i * 1.3) % 4; c.globalAlpha = 0.5 * (1 - a / 4); c.strokeStyle = "#fff0f6"; c.beginPath(); c.ellipse(70 + i * 14, 139, a * 4, a * 1.4, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    R(c, 124, 134, 22, 3, "#8a6a4a"); R(c, 143, 131, 2, 8, "#6a4a2a"); R(c, 120, 128, 2, 10, "#9a9ab0"); R(c, 121, 126, 16, 6, "#fff0f6"); R(c, 122, 127, 14, 1, "#ff8ac0");
    const fc = hover === "facility"; E(c, 244, 138, 52, 10, "#3a3a52"); c.fillStyle = fc ? "#ffffff" : "#e8e8f4"; c.beginPath(); c.arc(244, 134, 40, Math.PI, 0); c.fill();       // the facility dome
    c.fillStyle = "#b8b8d0"; c.beginPath(); c.arc(244, 134, 40, Math.PI, Math.PI * 1.18); c.lineTo(244, 134); c.fill();
    R(c, 232, 118, 24, 16, "#4a3a6a"); R(c, 236, 122, 16, 12, "#ffe08a"); R(c, 243, 122, 2, 12, "#c8a040"); R(c, 208, 126, 8, 5, "#ffe08a"); R(c, 272, 126, 8, 5, "#ffe08a"); R(c, 243, 86, 2, 14, "#aaa"); R(c, 241, 84, 6, 3, Math.floor(t * 1.5) % 2 ? "#ff6a9a" : "#5a2a4a"); R(c, 216, 138, 56, 3, "#6a6a86");
    if (api.has("Nightpearl")) kind(c, "Nightpearl", 170, 148, 1.3);
    c.font = "700 9px system-ui"; c.textAlign = "center";
    if (lk) { R(c, 48, 98, 94, 14, "#000a"); c.fillStyle = "#ffd0e4"; c.fillText("The Lake", 95, 108); }
    if (fc) { R(c, 182, 70, 124, 14, "#000a"); c.fillStyle = "#fff"; c.fillText("Containment Facility", 244, 80); }
    $("mnHint").textContent = "Two places to explore. Click one.";
  }
  function lakeScene() {
    const c = g, gr = c.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, "#0a0a2e"); gr.addColorStop(0.38, "#1a1744"); gr.addColorStop(0.38, "#ff9fc4"); gr.addColorStop(1, "#c0508a"); c.fillStyle = gr; c.fillRect(0, 0, LW, LH); stars(c, 0.9);
    E(c, 60, 34, 18, 18, "#2a5ad8"); E(c, 54, 28, 6, 4, "#3aa84a"); R(c, 0, 70, LW, 3, "#8a8aa0"); for (let i = 0; i < 10; i++) R(c, i * 34 - 8, 64, 30, 6, "#6a6a84");
    for (let i = 0; i < 14; i++) { const a = (t * 0.6 + i * 0.7) % 3; c.globalAlpha = 0.45 * (1 - a / 3); c.strokeStyle = "#fff0f6"; c.beginPath(); c.ellipse(20 + (i * 61) % 290, 90 + (i * 37) % 80, a * 14, a * 3, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    for (let i = 0; i < 24; i++) { const x = (i * 47) % LW, y = ((i * 29 - t * 14) % 110 + 110) % 110 + 72; c.globalAlpha = 0.5; c.fillStyle = "#fff0f6"; c.fillRect(x, y, 2, 2); } c.globalAlpha = 1;
    R(c, 120, 92, 80, 6, "#8a6a4a"); R(c, 126, 98, 3, 16, "#6a4a2a"); R(c, 190, 98, 3, 16, "#6a4a2a");
    E(c, 160, 110, 34, 10, "#5a5a78"); E(c, 160, 108, 30, 8, "#8a8aa8"); E(c, 160, 106, 26, 6, hover === "hatch" ? "#d8d8ee" : "#9a9ab8"); R(c, 150, 103, 20, 6, "#5a4a3a"); R(c, 152, 104, 16, 4, "#8a7a5a");
    c.font = "700 5px ui-monospace,monospace"; c.fillStyle = "#f2e2c8"; c.textAlign = "center"; c.fillText("IRON LUNCH", 160, 108); R(c, 158, 84, 4, 12, "#9a9ab0"); R(c, 146, 82, 28, 4, "#fff0f6");
    const k = (t % 9) / 9;                                                  // a shy ripple: now and then something long and pink slips past
    if (k > 0.5 && k < 0.75) { const u = (k - 0.5) / 0.25, x = 40 + u * 240, y = 150 + Math.sin(u * 9) * 6; c.globalAlpha = 0.8; for (let j = 0; j < 5; j++) E(c, x - j * 10, y + Math.sin(u * 9 - j * 0.8) * 3, 8 - j, 3, "#ffd0e4"); c.globalAlpha = 1; if (!lakeScene.b) { lakeScene.b = 1; snd.bloop(); } } else lakeScene.b = 0;
    $("mnHint").textContent = "The sub is moored at the dock. Click the hatch.";
  }
  function facilityScene() {
    const c = g; c.fillStyle = "#d8d8e8"; c.fillRect(0, 0, LW, LH); R(c, 0, 0, LW, 32, "#b8b8d0"); R(c, 0, 150, LW, 30, "#9a9ab4"); for (let x = 0; x < LW; x += 40) R(c, x, 150, 2, 30, "#8a8aa4");
    R(c, 30, 3, 260, 27, "#fff"); c.textAlign = "center"; c.fillStyle = "#7a2a50"; c.font = "800 10px ui-monospace,monospace"; c.fillText("MOON CONTAINMENT FACILITY", 160, 15); c.font = "700 7px ui-monospace,monospace"; c.fillStyle = "#9a6a80"; c.fillText("please do not feed the anomalies. they are very friendly.", 160, 25);
    for (const cell of CELLS) {
      const h = hover === cell.id, empty = cell.kind === "Strawbeel"; R(c, cell.x - 2, 36, 52, 98, h ? "#ffd23a" : "#6a6a86"); R(c, cell.x, 38, 48, 94, "#2a2040"); R(c, cell.x + 4, 44, 40, 52, "#101828");
      if (empty) { c.globalAlpha = 0.7; E(c, cell.x + 24, 92, 14, 3, "#ff9fc4"); c.globalAlpha = 1; R(c, cell.x + 8, 50, 16, 12, "#f4f0e0"); R(c, cell.x + 10, 53, 12, 1, "#c0304a"); R(c, cell.x + 10, 56, 9, 1, "#7a6a5a"); }
      else kind(c, cell.kind, cell.x + 24, 72 + Math.sin(t * 1.4 + cell.x) * 1.5, 2.3, 0.9);
      R(c, cell.x + 10, 102, 28, 10, "#f4f0e0"); c.font = "800 7px ui-monospace,monospace"; c.fillStyle = "#2a2418"; c.fillText(cell.id, cell.x + 24, 110); R(c, cell.x + 16, 118, 16, 8, "#4a3a6a"); c.fillStyle = "#fff"; c.fillText(empty ? "empty" : "ok", cell.x + 24, 124);
    }
    R(c, 0, 136, LW, 5, "#7a7a96"); kind(c, "Blip", 30, 164, 1.5); R(c, 48, 152, 2, 18, "#8a6a4a"); R(c, 44, 168, 10, 4, "#fff0f6");   // a tiny janitor Blip with a mop
    $("mnHint").textContent = "Click a cell to read its containment report.";
  }
  const SCENES = { hub: hubScene, lake: lakeScene, facility: facilityScene };
  const TITLE = { hub: "The Moon", lake: "The Moon · the Lake", facility: "The Moon · Containment Facility", sub: "S.S. Iron Lunch" };
  function hit(x, y) {
    if (scene === "hub") { if (x > hubLake.x && x < hubLake.x + hubLake.w && y > hubLake.y && y < hubLake.y + hubLake.h) return "lake"; if (x > hubFac.x && x < hubFac.x + hubFac.w && y > hubFac.y && y < hubFac.y + hubFac.h) return "facility"; return null; }
    if (scene === "lake") return x > 140 && x < 182 && y > 96 && y < 116 ? "hatch" : null;
    if (scene === "facility") { const c = CELLS.find((c) => x >= c.x - 2 && x <= c.x + 50 && y >= 36 && y <= 134); return c ? c.id : null; }
    return null;
  }
  function go(s) {
    const f = $("mnFade"); f.style.opacity = 1;
    setTimeout(() => { if (!open) return; scene = s; hover = null; $("mnWhere").textContent = TITLE[s]; $("mnWorld").hidden = s === "sub"; $("mnSub").hidden = s !== "sub"; $("mnDive").hidden = true; f.style.opacity = 0; if (s === "sub") subStart(); }, 330);
  }
  function back() { snd.click(); if (scene === "sub") { subLeave(); go("lake"); } else go(scene === "hub" ? "__close" : "hub"); }
  function pos(e) { const r = $("mnCv").getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; }
  function openCell(c) {
    snd.page(); $("mnPt").textContent = c.title; const pc = $("mnPcv").getContext("2d"); pc.clearRect(0, 0, 42, 34); pc.fillStyle = "#2a2040"; pc.fillRect(0, 0, 42, 34); kind(pc, c.kind, 21, 18, 2.1);
    const owned = c.kind === "Strawbeel" && api.has("Strawbeel");
    $("mnPb").innerHTML = `<p><b>Anomaly:</b> ${c.anom}</p><p><b>Containment:</b> ${c.hold}</p><p><b>Notes:</b> ${c.note}${owned ? " <i>Update: it's in your town now. It sends its regards.</i>" : ""}</p>`;
    $("mnDoc").classList.add("on");
  }
  // ---------------------------------------------------------------- the milk sub: a cozy, spooky photo hunt
  const SW = 40;
  const ORDERS = [
    { id: "bunny", x: 7, y: 31, name: "a napping Moon Bunny", cap: "A Moon Bunny, asleep on a marshmallow raft. It has a tiny blanket. 💤" },
    { id: "cookie", x: 33, y: 28, name: "a floating cookie", cap: "One (1) cookie, dunked. Somebody's snack. Somebody's very sad snack." },
    { id: "berry", x: 14, y: 8, name: "a giant strawberry", cap: "A strawberry the size of a house. It smells exactly like a strawberry. 🍓" },
    { id: "duck", x: 36, y: 6, name: "a rubber duck", cap: "A rubber duck. Staring. It has been staring for a very long time. 🦆" },
    { id: "jelly", x: 22, y: 37, name: "a glowing Space Jelly", cap: "A Space Jelly, glowing softly. It waved. It WAVED. 👋" },
    { id: "wreck", x: 4, y: 5, name: "the S.S. Iron Lunch II", cap: "The previous sub. There's a note: \"if you read this: bring snacks.\"" }];
  const DEEP = { id: "deep", x: 28, y: 14, name: "???", cap: "The Deep. A Star Whale, humming a lullaby. It was just a big, sleepy friend." };
  const ART = {
    cookie: { p: { o: "#5a3414", b: "#d89a54", l: "#f0c078", c: "#3a1e0c" }, r: ["....oooooo....", "..ooblllllboo.", "..oblbbbblbbo.", "obllbcbbbblbbo", "oblbbbbbcbbbbo", "oblbbcbblbbblo", "oblbbbbbbbcbbo", "oblcbbbbbblbbo", "obbbbbclbbbbbo", ".obbbcbbbbbbo.", "..obbbbbcbbo..", "...oobbbbboo...", "......oooo...."] },
    berry: { p: { o: "#3a0a14", r: "#e8304a", d: "#a81a30", l: "#ff7a8a", g: "#3aa84a", y: "#ffe08a" }, r: ["......gg.gg....", "....ggggggg....", "...ggg.gg.ggg..", "...ooooooooo...", "..orrrrrrrrro..", "..orlrryrrrro..", "..orrrrrrrdrro.", "..orryrrrrrrro.", "..orrrrrlrrdro.", "...orrrrryrrro.", "...orryrrrrrdo.", "....orrrrdrro..", ".....orrrrro...", "......oooo....."] },
    duck: { p: { o: "#5a3a00", y: "#ffd23a", l: "#fff0a0", b: "#ff8a1a", e: "#1a1a1a" }, r: ["....oooo....", "...oyyyyo...", "..oyyeyyyo..", "..oyyyybbbo.", "..oyyyyybbo.", "...oyyyyyo..", "oooyyyyyyyoo", "oyyyyyyyyyyyo", "oyyyyyyyyyyyo", ".oyyyyyyyyo..", "..oooooooo..."] },
    wreck: { p: { o: "#1a1030", s: "#7a8aa8", l: "#b8c8e8", w: "#ffd23a", r: "#e8304a" }, r: ["...........oooo....", "..........osssso...", "...oooooooosllsso..", "..osssssssssssssso.", "..oslwwsllwwslwwso.", "..osssssssssssssso.", "..oosssssrrsssssoo.", "....ooooooooooooo..", "......o......o....."] },
    raft: { p: { o: "#9a7a9a", w: "#ffffff", l: "#ffeef6", p: "#ffc8dc" }, r: ["..oooooooooooooo..", ".owwwwwwwwwwwwwwo.", "owwlwwwwwwwwwwwwwo", "owwwwwwwwwwwwwwlwo", "owwwwwwwwwwwwwwwwo", ".oowwwwwwwwwwwwoo.", "...oooooooooooo..."] } };
  const SAY = {
    start: ["this is fine. smells like strawberries.", "we have a camera and snacks. we're ready!"],
    move: ["clunk. we're moving!", "*creeeak* ...that's normal.", "left a bit. or right. i trust you."],
    wall: ["we hit the wall of the sea. it's very pink.", "clunk. that's the edge. no more milk that way."],
    empty: ["just milk. delicious, probably.", "nothing here. nothing here. nothing... here.", "a bubble. a proud one."],
    near: ["ooh. the map says we're close.", "i smell something. it smells like... a photo.", "warmer. definitely warmer."],
    bump: ["that was nothing. that was the sea. (it was not the sea.)", "*thump* ...we're not scared. we are professionals.", "it's just the pipes. we have pipes. (we don't.)"],
    eyes: ["did you see that? don't look. don't look.", "two eyes. they're blinking. that's fine. that's fine!"],
    sip: ["mmm. warm. brave again.", "cocoa. the best invention."] };
  let s = null, sbub = [], sacc = 0, subRaf = 0, lastMs = 0;
  const freshSub = () => { s = { x: 20, y: 20, photos: {}, spook: 0, last: 0, photoTimer: 0, photo: null, deepDone: false, over: false, nextBump: performance.now() + rnd(22000, 38000) }; };
  const allDone = () => ORDERS.every((o) => s.photos[o.id]);
  const nearest = () => { let best = null, bd = 99; for (const o of ORDERS.concat(allDone() ? [DEEP] : [])) { if (s.photos[o.id]) continue; const d = Math.abs(o.x - s.x) + Math.abs(o.y - s.y); if (d < bd) { bd = d; best = o; } } return { o: best, d: bd }; };
  const say = (k) => { $("mnSay").textContent = pick(SAY[k] || [k]); };
  const cap = (x) => { $("mnCap").textContent = x; };
  function hud() { $("mnCx").textContent = "X " + s.x; $("mnCy").textContent = "Y " + s.y; $("mnDep").textContent = s.spook > 70 ? "depth: ...a lot" : s.spook > 35 ? "depth: a little spooky" : "depth: cozy"; }
  function sheet() {
    const ul = $("mnSheet"); ul.innerHTML = ""; const list = ORDERS.map((o) => ({ o, done: !!s.photos[o.id] })); if (allDone()) list.push({ o: DEEP, done: !!s.photos.deep });
    list.forEach(({ o, done }) => { const li = document.createElement("li"); if (done) li.className = "done"; li.innerHTML = `<span>${o.id === "deep" ? "the Deep" : o.name}</span><b>${o.x},${o.y}</b>`; ul.appendChild(li); });
  }
  function shake() { const w = $("mnScreenWrap"); w.classList.remove("mnShake"); void w.offsetWidth; w.classList.add("mnShake"); }
  function subStart() {
    freshSub(); sbub = Array.from({ length: 30 }, () => ({ x: rnd(0, 320), y: rnd(0, 240), r: rnd(1, 4), v: rnd(8, 30) }));
    $("mnEnd").hidden = true; cap("No window. Please use the camera. 📷"); say("start"); sheet(); hud(); snd.click();
  }
  function subLeave() { if (s) s.over = true; }
  function move(dx, dy) {
    if (!s || s.over || scene !== "sub") return; const n = performance.now(); if (n - s.last < 220) return; s.last = n; ac() && ac().state === "suspended" && ac().resume();
    const nx = s.x + dx, ny = s.y + dy;
    if (nx < 0 || ny < 0 || nx >= SW || ny >= SW) { snd.wall(); say("wall"); s.spook = Math.min(100, s.spook + 4); hud(); shake(); return; }
    s.x = nx; s.y = ny; snd.clunk(); hud(); const { d } = nearest(); if (d <= 3 && d > 0 && Math.random() < 0.4) say("near"); else if (Math.random() < 0.08) say("move");
  }
  function bump() { s.nextBump = performance.now() + rnd(24000, 42000); snd.bump(); shake(); s.spook = Math.min(100, s.spook + 18); cap("thump… (something tapped the hull)"); say("bump"); hud(); }
  function photo() {
    if (!s || s.over || scene !== "sub") return; ac() && ac().state === "suspended" && ac().resume(); snd.shutter();
    const o = ORDERS.find((o) => !s.photos[o.id] && o.x === s.x && o.y === s.y) || (allDone() && !s.deepDone && s.x === DEEP.x && s.y === DEEP.y ? DEEP : null);
    if (o) {
      s.photos[o.id] = 1; s.photo = o.id; s.photoTimer = t + 4.2; cap("📸 " + o.cap); snd.ding(); $("mnSay").textContent = "got it! that's one for the album."; s.spook = Math.max(0, s.spook - 12);
      if (o.id === "deep") { s.deepDone = true; setTimeout(eelScene, 4400); }
      else if (allDone()) setTimeout(() => { if (open && s && !s.over) { say("everything on the list! one more spot has appeared on the map… " + DEEP.x + ", " + DEEP.y); sheet(); } }, 1500);
      sheet(); hud(); return;
    }
    if (Math.random() < 0.18) { s.photo = "eyes"; s.photoTimer = t + 3; cap("📸 ...two eyes. they blinked."); say("eyes"); s.spook = Math.min(100, s.spook + 14); }
    else { s.photo = "empty"; s.photoTimer = t + 2.4; cap("📸 " + pick(["Just pink. Very pink.", "Milk. 100% milk.", "A bubble. A very proud bubble.", "Strawberry swirls. Cozy.", "Nothing. Suspiciously nothing."])); say("empty"); }
    hud();
  }
  function eelScene() {
    if (!open || !s || s.over) return; snd.bump(); shake(); s.photo = "eel"; s.photoTimer = t + 6; cap("📸 ...oh. THAT was the thumping. A big, shy strawberry eel. It just wanted a hug. 🍓");
    $("mnSay").textContent = "it's an eel! hi! hi eel! (we were being so brave.)"; setTimeout(() => { if (open && s && !s.over) { snd.ding(); finish(); } }, 6100);
  }
  function cocoa() { if (!s || s.over || scene !== "sub") return; snd.sip(); s.spook = Math.max(0, s.spook - 45); say("sip"); cap("☕ a warm sip. nerves down."); hud(); }
  function finish() {
    s.over = true; const had = api.has("Strawbeel"); if (!had) api.found("Strawbeel");
    const ec = $("mnEndCv").getContext("2d"); ec.clearRect(0, 0, 96, 78); kind(ec, "Strawbeel", 48, 40, 5);
    $("mnEndT").textContent = had ? "Strawbeel says hi again! 🍓" : "A new friend! 🍓";
    $("mnEndB").innerHTML = had ? "Your Strawbeel was waiting at the dock. It bumped the hull anyway. (it's nervous. it loves you.)"
      : "<b>Strawbeel</b> followed you up from the deep and joined your town.<br>It's shy, it smells like strawberries, and it only bumps the hull when it's nervous.";
    $("mnEnd").hidden = false;
  }
  const SUBJ = {
    bunny: (c) => { px(c, ART.raft.r, ART.raft.p, 160, 150, 10); kind(c, "Moon Bunny", 160, 118 + Math.sin(t * 1.5) * 2, 7); },
    cookie: (c) => px(c, ART.cookie.r, ART.cookie.p, 160 + Math.sin(t) * 8, 118 + Math.cos(t * 0.8) * 5, 10),
    berry: (c) => px(c, ART.berry.r, ART.berry.p, 160, 118, 11), duck: (c) => px(c, ART.duck.r, ART.duck.p, 160, 120, 13), wreck: (c) => px(c, ART.wreck.r, ART.wreck.p, 160, 130, 13),
    jelly: (c) => { c.fillStyle = "#ff8ac040"; c.beginPath(); c.arc(160, 120, 86 + Math.sin(t * 2) * 4, 0, 7); c.fill(); kind(c, "Space Jelly", 160, 116 + Math.sin(t * 2) * 4, 8); },
    deep: (c) => { c.fillStyle = "#ffe08a30"; c.beginPath(); c.arc(160, 120, 110, 0, 7); c.fill(); for (let i = 0; i < 14; i++) { c.fillStyle = "#fff6c0"; c.fillRect(40 + ((i * 53 + t * 10) % 240), 30 + ((i * 37) % 170), 3, 3); } kind(c, "Star Whale", 160, 116 + Math.sin(t) * 4, 12); },
    eel: (c) => { c.fillStyle = "#ffe0ee40"; c.beginPath(); c.arc(160, 120, 105 + Math.sin(t * 2) * 5, 0, 7); c.fill(); kind(c, "Strawbeel", 160 + Math.sin(t * 1.7) * 10, 118 + Math.sin(t * 2.6) * 5, 14);
      for (let i = 0; i < 5; i++) { c.fillStyle = "#ff6a9a"; c.font = "800 20px system-ui"; c.fillText("♥", 60 + i * 50 + Math.sin(t * 2 + i) * 6, 110 - ((t * 30 + i * 40) % 90) * 0.4); } },
    eyes: (c) => { const a = Math.floor(t * 2) % 5 !== 0; c.fillStyle = "#2a0a30"; c.fillRect(0, 0, 320, 240); if (a) { c.fillStyle = "#ffe66a"; c.fillRect(110, 100, 22, 18); c.fillRect(188, 100, 22, 18); c.fillStyle = "#fff"; c.fillRect(110, 100, 8, 8); c.fillRect(188, 100, 8, 8); } } };
  function subFrame() {
    const c = sg, dark = s.spook / 100;
    if (s.photo && t < s.photoTimer) {
      const gr = c.createLinearGradient(0, 0, 0, 240); gr.addColorStop(0, "#e0709a"); gr.addColorStop(1, "#7a2a58"); c.fillStyle = gr; c.fillRect(0, 0, 320, 240);
      c.fillStyle = "#ffd0e460"; for (const b of sbub) { const y = ((b.y - t * b.v) % 260 + 260) % 260 - 10; c.beginPath(); c.arc(b.x + Math.sin(t + b.r) * 4, y, b.r, 0, 7); c.fill(); }
      const v = c.createRadialGradient(160, 120, 30, 160, 120, 210); v.addColorStop(0, "#0000"); v.addColorStop(1, `rgba(10,0,20,${0.55 + dark * 0.3})`); c.fillStyle = v; c.fillRect(0, 0, 320, 240);
      if (SUBJ[s.photo]) SUBJ[s.photo](c); if (s.photo === "eyes") { c.globalAlpha = 0.9; SUBJ.eyes(c); c.globalAlpha = 1; }
      c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(5, 5, 310, 230);
    } else {
      s.photo = null; c.fillStyle = "#2a2a38"; c.fillRect(0, 0, 320, 240); for (let i = 0; i < 700; i++) { const v = Math.random() * 70 | 0; c.fillStyle = `rgb(${v},${v * 0.8 | 0},${v + 10})`; c.fillRect(Math.random() * 320, Math.random() * 240, 2, 2); }
      c.fillStyle = "#5a4a3a"; c.beginPath(); c.arc(160, 120, 96, 0, 7); c.fill(); c.fillStyle = "#3a2e24"; c.beginPath(); c.arc(160, 120, 84, 0, 7); c.fill();       // the welded porthole
      c.fillStyle = "#7a6a52"; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.arc(160 + Math.cos(a) * 90, 120 + Math.sin(a) * 90, 4, 0, 7); c.fill(); }
      c.strokeStyle = "#6a5a44"; c.lineWidth = 6; c.beginPath(); c.moveTo(90, 60); c.lineTo(230, 180); c.moveTo(230, 60); c.lineTo(90, 180); c.stroke();
      c.fillStyle = "#ffffff30"; c.font = "800 14px ui-monospace,monospace"; c.textAlign = "center"; c.fillText("NO WINDOW", 160, 125);
    }
    c.fillStyle = "#0003"; for (let y = 0; y < 240; y += 3) c.fillRect(0, y, 320, 1);                    // scanlines, and a flicker that grows with the nerves
    if (Math.sin(t * 37) > 0.97 - dark * 0.12) { c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(0, 0, 320, 240); }
    if (performance.now() > s.nextBump && !s.over) bump();
    $("mnSpook").style.width = s.spook + "%";
    const pc = $("mnPilot").getContext("2d"); pc.clearRect(0, 0, 32, 26); pc.save(); pc.translate(0, Math.sin(t * 3) * 0.6); kind(pc, "Blip", 16, 13, 1.6); R(pc, 22, 15, 6, 6, "#fff"); R(pc, 23, 16, 4, 4, "#8a5a2a"); R(pc, 27, 17, 2, 2, "#c89a6a"); pc.restore();
  }
  // ---------------------------------------------------------------- the overlay
  const CSS = `#moonW{position:fixed;inset:0;z-index:9000;background:#0a0618;color:#f4e8ff;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:auto;-webkit-user-select:none;user-select:none;touch-action:manipulation}
#moonW[hidden]{display:none}#mnApp{width:100%;max-width:900px;padding:8px;display:flex;flex-direction:column;gap:8px}
#mnBar{display:flex;justify-content:space-between;align-items:center;font-weight:800;gap:8px}#mnWhere{color:#ffd23a}
#moonW button{border:0;border-radius:10px;padding:9px 13px;background:#3a2158;color:#f4e8ff;font:800 13px system-ui}#moonW button:active{transform:scale(.96)}
#moonW button.go{background:#ff8ac0;color:#3a0a28}
#mnWrap{position:relative;border-radius:14px;overflow:hidden;border:6px solid #3a2a5a;background:#000;aspect-ratio:16/9}
#mnCv,#mnScreen{width:100%;height:100%;display:block;image-rendering:pixelated}
#mnHint{position:absolute;left:0;right:0;top:8px;text-align:center;font-weight:800;font-size:14px;text-shadow:0 2px 6px #000;pointer-events:none}
#mnFade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .35s;z-index:3}
#mnDoc{position:absolute;inset:0;background:#000b;display:none;align-items:center;justify-content:center;padding:10px;z-index:2}#mnDoc.on{display:flex}
#mnPaper{background:#f4f0e0;color:#2a2418;border-radius:6px;max-width:520px;width:100%;padding:14px 16px;font:13px/1.45 ui-monospace,monospace;box-shadow:0 8px 30px #000a;position:relative}
#mnPaper h3{margin:0 0 6px;font-size:14px;letter-spacing:.05em}#mnPaper .stamp{position:absolute;right:12px;top:10px;border:2px solid #c0304a;color:#c0304a;padding:1px 6px;font-weight:800;transform:rotate(6deg);font-size:11px}
#mnPcv{float:left;width:84px;height:68px;image-rendering:pixelated;background:#2a2040;border-radius:6px;margin:0 10px 4px 0}#mnPaper p{margin:6px 0}#mnPaper b{color:#7a2a50}#mnPaper .x{margin-top:8px;text-align:right;clear:both}#mnPaper button{background:#2a2040!important}
#mnMain{display:grid;grid-template-columns:1fr 250px;gap:8px}@media(max-width:700px){#mnMain{grid-template-columns:1fr}}
#mnScreenWrap{position:relative;background:#000;border-radius:14px;border:6px solid #4a3a6a;overflow:hidden;aspect-ratio:4/3}
#mnSticker{position:absolute;right:8px;top:8px;background:#ffd23a;color:#3a2a00;font:800 10px ui-monospace,monospace;padding:3px 6px;transform:rotate(-4deg);border-radius:3px}
#mnCap{position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(transparent,#000c);text-align:center;font-weight:800;font-size:14px;min-height:2.6em}
.mnCard{background:#2a1740;border-radius:14px;padding:10px}#mnCoords{font:800 22px ui-monospace,monospace;color:#ffd23a;letter-spacing:.06em}#mnCoords small{display:block;font:700 11px system-ui;color:#a890c8;letter-spacing:0}
#mnSheet{margin:6px 0 0;padding:0;list-style:none;font-size:13px}#mnSheet li{padding:3px 0;display:flex;justify-content:space-between;gap:8px;color:#a890c8}#mnSheet li.done{color:#9ad8a8;text-decoration:line-through}#mnSheet li b{font-family:ui-monospace,monospace;color:#ffd0e4}
#mnPilotRow{display:flex;gap:8px;align-items:center;margin-top:8px}#mnPilot{width:64px;height:52px;image-rendering:pixelated;background:#1a0d2a;border-radius:10px}
#mnSay{background:#fff;color:#3a1a50;border-radius:12px;padding:6px 9px;font-size:12px;font-weight:700;flex:1;min-height:40px;display:flex;align-items:center}
.mnMeter{height:8px;background:#0006;border-radius:6px;overflow:hidden;margin-top:6px}.mnMeter>div{height:100%;background:linear-gradient(90deg,#9ad8a8,#ffd23a,#ff6a8a);width:0%;transition:width .3s}
#mnPad{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#mnPad button{padding:14px 4px!important;font-size:18px!important;background:#3a2158}#mnPad button.photo{background:#ff8ac0!important;color:#3a0a28!important}
#mnCocoa{background:#6a4a2a!important}
#mnEnd{position:fixed;inset:0;background:#000d;display:flex;align-items:center;justify-content:center;z-index:9100;text-align:center}#mnEnd[hidden]{display:none}
#mnEnd .box{background:#2a1740;border-radius:18px;padding:22px;max-width:360px}#mnEnd h2{margin:0 0 6px;color:#ffd23a}#mnEnd button{margin-top:12px;background:#ff8ac0!important;color:#3a0a28!important}
.mnShake{animation:mnsh .35s}@keyframes mnsh{0%,100%{transform:translate(0,0)}20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-3px,-2px)}80%{transform:translate(3px,2px)}}`;
  function build() {
    if ($("moonW")) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement("div"); d.id = "moonW"; d.hidden = true;
    d.innerHTML = `<div id="mnApp">
 <div id="mnBar"><span id="mnWhere">The Moon</span><span style="display:flex;gap:6px"><button id="mnBack">← Back</button><button id="mnMute">🔊</button></span></div>
 <div id="mnWorld"><div id="mnWrap"><canvas id="mnCv" width="320" height="180"></canvas><div id="mnHint"></div><div id="mnFade"></div>
  <div id="mnDoc"><div id="mnPaper"><span class="stamp">FRIENDLY</span><canvas id="mnPcv" width="42" height="34"></canvas><h3 id="mnPt"></h3><div id="mnPb"></div><div class="x"><button id="mnPclose">Close</button></div></div></div></div>
  <div id="mnActs" style="margin-top:8px"><button id="mnDive" class="go" hidden>🚢 Dive in the sub</button></div></div>
 <div id="mnSub" hidden><div id="mnMain"><div id="mnScreenWrap"><canvas id="mnScreen" width="320" height="240"></canvas><div id="mnSticker">DO NOT TAP THE PORTHOLE</div><div id="mnCap"></div></div>
  <div class="mnCard"><div id="mnCoords"><span id="mnCx">X 20</span> · <span id="mnCy">Y 20</span><small id="mnDep">depth: cozy</small></div>
   <div style="font-size:12px;color:#a890c8;margin-top:8px;font-weight:700">PHOTO ORDERS</div><ul id="mnSheet"></ul>
   <div id="mnPilotRow"><canvas id="mnPilot" width="32" height="26"></canvas><div id="mnSay"></div></div>
   <div style="font-size:11px;color:#a890c8;margin-top:8px;font-weight:700">NERVES</div><div class="mnMeter"><div id="mnSpook"></div></div></div></div>
  <div id="mnPad" style="margin-top:8px"><button id="mnL">◀</button><button id="mnU">▲</button><button id="mnD">▼</button><button id="mnR">▶</button><button class="photo" id="mnP">📷</button></div>
  <button id="mnCocoa" style="margin-top:6px;width:100%">☕ Sip cocoa (C)</button>
  <div style="font-size:11px;color:#a890c8;text-align:center;margin-top:6px">arrow keys / WASD to steer · space = photo · C = cocoa</div></div></div>
 <div id="mnEnd" hidden><div class="box"><canvas id="mnEndCv" width="96" height="78" style="image-rendering:pixelated;width:192px;height:156px;margin:0 auto 6px;display:block"></canvas><h2 id="mnEndT"></h2><div id="mnEndB"></div><button id="mnEndOk">Back to the Moon</button></div></div>`;
    document.body.appendChild(d);
    g = $("mnCv").getContext("2d"); g.imageSmoothingEnabled = false; sg = $("mnScreen").getContext("2d"); sg.imageSmoothingEnabled = false;
    const cv = $("mnCv");
    $("mnBack").onclick = back; $("mnMute").onclick = () => { muted = !muted; $("mnMute").textContent = muted ? "🔇" : "🔊"; };
    $("mnDive").onclick = () => { snd.whoosh(); go("sub"); };
    $("mnPclose").onclick = () => { snd.click(); $("mnDoc").classList.remove("on"); };
    $("mnEndOk").onclick = () => { snd.click(); $("mnEnd").hidden = true; subLeave(); go("lake"); };
    cv.addEventListener("pointermove", (e) => { const [x, y] = pos(e); hover = hit(x, y); cv.style.cursor = hover ? "pointer" : "default"; });
    cv.addEventListener("pointerdown", (e) => {
      ac() && ac().state === "suspended" && ac().resume(); const [x, y] = pos(e), h = hit(x, y); if (!h) return; snd.click();
      if (h === "lake" || h === "facility") go(h); else if (h === "hatch") { snd.whoosh(); go("sub"); } else openCell(CELLS.find((c) => c.id === h));
    });
    [["mnL", -1, 0], ["mnR", 1, 0], ["mnU", 0, -1], ["mnD", 0, 1]].forEach(([id, dx, dy]) => $(id).addEventListener("click", () => move(dx, dy)));
    $("mnP").addEventListener("click", photo); $("mnCocoa").addEventListener("click", cocoa);
    addEventListener("keydown", (e) => {
      if (!open) return; const k = e.key; let used = true;
      if (k === "Escape") { if ($("mnDoc").classList.contains("on")) $("mnDoc").classList.remove("on"); else if (!$("mnEnd").hidden) $("mnEndOk").click(); else back(); }
      else if (scene === "sub") { if (k === "ArrowLeft" || k === "a") move(-1, 0); else if (k === "ArrowRight" || k === "d") move(1, 0); else if (k === "ArrowUp" || k === "w") move(0, -1); else if (k === "ArrowDown" || k === "s") move(0, 1); else if (k === " ") photo(); else if (k === "c" || k === "C") cocoa(); else used = false; }
      else used = false;
      if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }
  function frame(ms) {
    if (!open) return; raf = requestAnimationFrame(frame); t = ms / 1000;
    if (scene === "sub") { if (s) subFrame(); } else if (SCENES[scene]) { g.clearRect(0, 0, LW, LH); SCENES[scene](); }
  }
  function openMoon() {
    if (open) return; build(); open = true; scene = "hub"; hover = null; $("moonW").hidden = false; $("mnWorld").hidden = false; $("mnSub").hidden = true; $("mnEnd").hidden = true; $("mnDoc").classList.remove("on");
    $("mnWhere").textContent = TITLE.hub; $("mnFade").style.opacity = 0; api.setOpen(true); snd.whoosh(); raf = requestAnimationFrame(frame);
  }
  function close() { open = false; cancelAnimationFrame(raf); if (s) s.over = true; $("moonW").hidden = true; api.setOpen(false); }
  const _go = go; go = function (sc) { if (sc === "__close") { close(); return; } if (sc === "lake" || sc === "facility") $("mnDive").hidden = true; _go(sc); if (sc === "lake") setTimeout(() => { if (open && scene === "lake") $("mnDive").hidden = false; }, 360); };
  window.BlipMoon = { init: (a) => { api = a; }, open: openMoon, close, isOpen: () => open, debug: { go: (x) => go(x), sub: () => s, photo, move, bump, finish, eel: eelScene, orders: ORDERS, deep: DEEP, scene: () => scene, cells: CELLS } };
})();
