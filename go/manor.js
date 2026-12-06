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
  const TITLE = { hall: "The Manor", tunnel: "Under the Town", fountain: "The Fountain", gallery: "The Founders' Gallery" };
  let g;
  const STAT_POS = [[62, 22], [132, 22], [202, 22], [272, 22], [97, 98], [167, 98], [237, 98]];                // [centre x, top y] of each statue (seven Founders)
  const stoneCache = {};
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.floor(v * k).toString(16).padStart(2, "0")).join(""); };
  const GEM = ["#ffd23a", "#4aa0ff", "#8a6aff", "#d03a4a", "#b09a88", "#2a90ff", "#b8f0ff"];     // each Founder's stone colour
  const isPlaced = (i) => !!(api && api.placed && api.placed(i)) || (beam && beam.i === i && t - beam.t0 > 1.6);
  function drawStatue(i, cx, top) {
    const S = (window.BlipStatues || [])[i]; if (!S) return;
    const live = isPlaced(i), PAL = live ? S.col : S.pal;
    const SC = 3, x0 = Math.round(cx - 8 * SC), y0 = top + 4;
    R(g, cx - 28, y0 + 12 * SC + 2, 56, 7, "#14101e"); R(g, cx - 26, y0 + 12 * SC + 3, 52, 5, "#6a667a"); R(g, cx - 26, y0 + 12 * SC + 7, 52, 3, "#3a3648");   // pedestal
    S.body.forEach((row, y) => { for (let x = 0; x < 16; x++) {
      const ch = row[x]; if (ch === ".") continue;
      const col = ch === "*" ? "#e8e8f0" : PAL[ch] || (PAL[ch.toLowerCase()] ? shade(PAL[ch.toLowerCase()], 0.78) : "#8a8a96");
      R(g, x0 + x * SC, y0 + y * SC, SC, SC, col);
    } });
    R(g, x0 + 7 * SC - 1, y0 + 2 * SC - 1, SC * 2 + 2, SC * 2 + 2, "#14101e");
    if (live) { const k = 0.75 + 0.25 * Math.sin(t * 3 + i); R(g, x0 + 7 * SC, y0 + 2 * SC, SC * 2, SC * 2, GEM[i]); R(g, x0 + 7 * SC, y0 + 2 * SC, SC, SC, "#fff"); g.globalAlpha = 0.35 * k; const gr = g.createRadialGradient(cx, y0 + 3 * SC, 1, cx, y0 + 3 * SC, 20); gr.addColorStop(0, GEM[i]); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(cx - 20, y0 - 18, 40, 40); g.globalAlpha = 1; }
    else { R(g, x0 + 7 * SC, y0 + 2 * SC, SC * 2, SC * 2, "#05030a"); R(g, x0 + 7 * SC, y0 + 4 * SC, SC * 2, 1, "#6a667a"); }   // an orb-shaped socket in the middle of the forehead, waiting
    if (!live) for (const ex of [4, 10]) R(g, x0 + ex * SC, y0 + 5 * SC, SC * 2, SC * 2, "#4a4858");                                                         // blank stone eyes
    if (i === 2) { const px = x0 + 7 * SC, py = y0 - 7;                                                                                              // a pigeon on Spanglow
      R(g, px, py + 3, 10, 5, "#8a8aa0"); R(g, px + 8, py, 4, 4, "#8a8aa0"); R(g, px + 12, py + 1, 2, 1, "#e8a030"); R(g, px + 9, py + 1, 1, 1, "#111"); R(g, px - 3, py + 4, 4, 2, "#6a6a80"); }
    if (hover === "st" + i) { g.globalAlpha = 0.18; R(g, cx - 26, top, 52, 76, "#fff"); g.globalAlpha = 1; }
  }
  function say(s, sec = 3) { msg = s; msgUntil = t + sec; }
  // ---------------------------------------------------------------- scenes
  const HOT = {
    hall: [{ id: "door", x: 38, y: 70, w: 44, h: 80, tip: "A little cellar door…" }, { id: "exit", x: 232, y: 66, w: 50, h: 84, tip: "Back outside" },
      { id: "paint", x: 128, y: 34, w: 64, h: 50, tip: "A portrait" }, { id: "gal", x: 288, y: 60, w: 32, h: 90, tip: "A gallery" }],
    gallery: [{ id: "back", x: 0, y: 40, w: 28, h: 110, tip: "Back" }, ...STAT_POS.map((p, i) => ({ id: "st" + i, x: p[0] - 26, y: p[1] - 4, w: 52, h: 76, tip: "A statue" }))],
    tunnel: [{ id: "back", x: 0, y: 40, w: 36, h: 110, tip: "Back up" }, { id: "fwd", x: 284, y: 40, w: 36, h: 110, tip: "Further down" },
      ...SINS.map((s, i) => ({ id: "sin" + i, x: 46 + i * 33, y: 56, w: 24, h: 30, tip: "A plaque" }))],
    fountain: [{ id: "back", x: 0, y: 40, w: 36, h: 110, tip: "Back" }, { id: "water", x: 100, y: 78, w: 120, h: 70, tip: "The water" }],
  };
  const hit = (x, y) => { const h = (HOT[scene] || []).find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h); return h ? h.id : null; };
  const SCENES = {
    hall() {
      R(g, 0, 0, LW, LH, "#1c1426"); R(g, 0, 0, LW, 20, "#12091c");
      for (let x = 0; x < LW; x += 20) R(g, x, 20, 2, 110, "#241a32");                              // wall panels
      R(g, 0, 130, LW, 50, "#2a1c1c"); for (let x = 0; x < LW; x += 28) R(g, x + ((x / 28) % 2) * 6, 134, 2, 46, "#1c1212");
      R(g, 70, 140, 180, 32, "#5a1a28"); R(g, 70, 140, 180, 3, "#8a2a3c"); R(g, 70, 169, 180, 3, "#3a0e18");   // carpet
      R(g, 36, 66, 48, 84, "#14101e"); R(g, 38, 68, 44, 80, "#3a2616"); R(g, 41, 72, 38, 76, "#2a1a0e"); R(g, 74, 108, 3, 3, "#e8c030");   // cellar door
      R(g, 232, 64, 54, 88, "#14101e"); R(g, 234, 66, 50, 84, "#4a3020"); R(g, 262, 106, 3, 3, "#e8c030");                                 // front door
      R(g, 126, 32, 68, 54, "#14101e"); R(g, 128, 34, 64, 50, "#6a4a22"); R(g, 131, 37, 58, 44, "#2a2438");                                // portrait frame
      R(g, 150, 46, 20, 24, "#3a3050"); R(g, 154, 52, 4, 4, "#fff"); R(g, 162, 52, 4, 4, "#fff");                                          // a figure, eyes
      if (Math.sin(t * 1.3) > 0.97) R(g, 154, 52, 12, 4, "#3a3050");
      if (!(api && api.noGallery)) { R(g, 292, 90, 24, 36, "#14121a"); g.fillStyle = "#c8c0e0"; g.font = "bold 14px sans-serif"; g.fillText("▶", 298, 113); }                 // to the gallery
      const f = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 5);                                                                          // candles
      for (const cx of [100, 218]) { R(g, cx, 100, 4, 22, "#d8c8a0"); R(g, cx - 1, 120, 6, 3, "#6a5a40"); g.globalAlpha = 0.5 * f; R(g, cx - 1, 92, 6, 8, "#ffb040"); g.globalAlpha = 0.12 * f; R(g, cx - 28, 70, 60, 60, "#ffb040"); g.globalAlpha = 1; R(g, cx + 1, 94, 2, 5, "#ffe888"); }
    },
    gallery() {
      R(g, 0, 0, LW, LH, "#1a1522"); R(g, 0, 0, LW, 14, "#0e0a16");
      for (let x = 0; x < LW; x += 20) R(g, x, 14, 2, 120, "#221a2c");
      R(g, 0, 150, LW, 30, "#26202a"); for (let x = 0; x < LW; x += 28) R(g, x + ((x / 28) % 2) * 6, 154, 2, 26, "#18141c");
      for (const [cx, ty] of STAT_POS) { const gr = g.createRadialGradient(cx, ty + 30, 4, cx, ty + 30, 52); gr.addColorStop(0, "rgba(255,232,176,0.30)"); gr.addColorStop(1, "rgba(255,232,176,0)"); g.fillStyle = gr; g.fillRect(cx - 52, ty - 24, 104, 108); }                                   // spotlights
      STAT_POS.forEach(([cx, ty], i) => drawStatue(i, cx, ty));
      if (beam) { const e = t - beam.t0, [cx, ty] = STAT_POS[beam.i], k = e < 0.5 ? e / 0.5 : e < 2.2 ? 1 : Math.max(0, 1 - (e - 2.2) / 0.9);
        if (k > 0) { const w = 12 + 18 * k, hg = g.createLinearGradient(cx - w, 0, cx + w, 0); hg.addColorStop(0, "rgba(255,255,255,0)"); hg.addColorStop(0.35, "rgba(255,255,255,0.9)"); hg.addColorStop(0.65, "rgba(255,255,255,0.9)"); hg.addColorStop(1, "rgba(255,255,255,0)"); const vg = g.createLinearGradient(0, 0, 0, ty + 40); vg.addColorStop(0, "rgba(255,255,255,0.2)"); vg.addColorStop(1, "rgba(255,255,255,1)");
          g.save(); g.globalAlpha = 0.8 * k; g.fillStyle = hg; g.fillRect(cx - w, 0, w * 2, ty + 40); g.globalCompositeOperation = "source-atop"; g.restore(); g.save(); g.globalAlpha = 0.35 * k; g.fillStyle = GEM[beam.i]; const hg2 = g.createLinearGradient(cx - w * 1.6, 0, cx + w * 1.6, 0); hg2.addColorStop(0, "rgba(0,0,0,0)"); hg2.addColorStop(0.5, GEM[beam.i]); hg2.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = hg2; g.fillRect(cx - w * 1.6, 0, w * 3.2, ty + 40); g.restore();
          if (e > 1.4 && e < 2.2) { g.globalAlpha = Math.max(0, 1 - (e - 1.4) / 0.8) * 0.8; R(g, 0, 0, LW, LH, "#fff"); g.globalAlpha = 1; } }
        if (e > 1.6 && !beam.done) { beam.done = true; api.summon(beam.i); }
        if (e > 3.2) beam = null; }
      R(g, 6, 70, 10, 50, "#14121a"); g.fillStyle = "#c8c0e0"; g.font = "bold 14px sans-serif"; g.fillText("◀", 12, 100);
    },
    tunnel() {
      R(g, 0, 0, LW, LH, "#0a0812");
      for (let y = 0; y < 130; y += 12) for (let x = ((y / 12) % 2) * 10; x < LW; x += 20) R(g, x, y, 18, 10, y % 24 ? "#1c1a26" : "#201e2c");  // bricks
      R(g, 0, 130, LW, 50, "#14121a"); for (let x = 0; x < LW; x += 24) R(g, x, 150, 14, 2, "#201e2c");
      g.globalAlpha = 0.35; R(g, 0, 0, LW, 18, "#000"); R(g, 0, 118, LW, 12, "#000"); g.globalAlpha = 1;
      SINS.forEach((s, i) => {
        const x = 46 + i * 33, pulse = 0.55 + 0.35 * Math.sin(t * 1.7 + i * 0.9);
        R(g, x - 2, 54, 28, 34, "#0a0812"); R(g, x, 56, 24, 30, "#2a2638");
        g.globalAlpha = pulse * 0.4; R(g, x - 6, 50, 36, 42, s.col); g.globalAlpha = 1;
        g.globalAlpha = pulse; R(g, x + 6, 62, 12, 18, s.col); R(g, x + 9, 66, 6, 10, "#fff6"); g.globalAlpha = 1;
        if (hover === "sin" + i) R(g, x - 1, 55, 26, 1, "#fff");
      });
      R(g, 6, 70, 10, 50, "#14121a"); R(g, 8, 60, 6, 12, "#6a5a40");                                                                    // arrows
      g.fillStyle = "#c8c0e0"; g.font = "bold 14px sans-serif"; g.fillText("◀", 12, 100); g.fillText("▶", 296, 100);
      for (let i = 0; i < 3; i++) { const dy = (t * 40 + i * 70) % 90; R(g, 60 + i * 80, 20 + dy, 1, 3, "#7ac0ff"); }                   // drips
      if (Math.floor(t * 3) % 17 === 0) snd.drip();
    },
    fountain() {
      R(g, 0, 0, LW, LH, "#08060e");
      g.globalAlpha = 0.5; const gl = g.createRadialGradient(160, 100, 4, 160, 100, 120); gl.addColorStop(0, "#6a2ac8"); gl.addColorStop(1, "#08060e00"); g.fillStyle = gl; g.fillRect(0, 0, LW, LH); g.globalAlpha = 1;
      R(g, 0, 140, LW, 40, "#12101a");
      R(g, 92, 70, 136, 80, "#14101e"); R(g, 96, 74, 128, 72, "#4a4658"); R(g, 100, 78, 120, 62, "#2a2638");                              // basin
      R(g, 150, 40, 20, 40, "#4a4658"); R(g, 154, 36, 12, 8, "#6a667a");                                                                // pillar
      SINS.forEach((s, i) => { g.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + i); R(g, 102 + i * 17, 144, 10, 4, s.col); g.globalAlpha = 1; });   // seven gems on the rim
      for (let k = 0; k < 18; k++) {                                                                                                      // swirling water
        const a = t * 0.8 + k * 0.7, x = 160 + Math.cos(a) * (20 + (k % 6) * 14), y = 108 + Math.sin(a) * (8 + (k % 6) * 4), s = SINS[k % 7];
        g.globalAlpha = 0.85; R(g, x, y, 4, 3, s.col); g.globalAlpha = 1;
      }
      R(g, 140 + Math.sin(t * 3) * 3, 104, 40, 2, "#fff4"); if (hover === "water") { g.globalAlpha = 0.25; R(g, 100, 78, 120, 62, "#fff"); g.globalAlpha = 1; }
      R(g, 6, 70, 10, 50, "#14101e"); g.fillStyle = "#c8c0e0"; g.font = "bold 14px sans-serif"; g.fillText("◀", 12, 100);
    },
  };
  // ---------------------------------------------------------------- flow
  function go(sc) {
    fade = 1; $("mwFade").style.opacity = 1;
    setTimeout(() => {
      if (sc === "__close") { close(); return; }
      scene = sc; hover = null; msg = ""; $("mwWhere").textContent = TITLE[sc]; $("mwFade").style.opacity = 0;
      if (sc === "gallery") say("Seven statues. Seven very serious faces. Tap one.", 4);
      if (sc === "tunnel") say("The walls are whispering. Tap a plaque.", 4);
      if (sc === "fountain") say(api.canTake() ? "The water glows. Tap it to fill a vial." : "The basin is still. Come back tomorrow.", 4);
    }, 300);
  }
  function tap(h) {
    if (!h) return; snd.click();
    if (scene === "hall") {
      if (h === "exit") go("__close"); else if (h === "door") { snd.creak(); go("tunnel"); } else if (h === "gal") { if (api.noGallery) return; snd.step(); const got = (api.check && api.check()) || []; go("gallery"); if (got.length) say("🪨 You earned the " + got.join(" and ") + " Stone! Tap its statue to place it.", 6); } else if (h === "paint") { snd.whisper(); say("The portrait’s eyes follow you. Then it blinks.", 3); }
    } else if (scene === "gallery") {
      if (h === "back") { snd.step(); go("hall"); } else if (h.startsWith("st")) { const i = +h.slice(2), S = (window.BlipStatues || [])[i]; if (S) {
        if (isPlaced(i) || (beam && beam.i === i)) { snd.whisper(); say(S.name + " is awake. It is somewhere in your town.", 4); }
        else if (!beam && api.stoneHave && api.stoneHave(i)) { if (api.place(i)) { snd.fill(); say("The stone fits. The socket begins to glow…", 4); beam = { i, t0: t, done: false }; } }
        else { snd.whisper(); say(S.joke + " " + ((api.hint && api.hint(i)) || "There is an empty socket in its forehead."), 7); } } }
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
#mwCv{width:100%;height:100%;display:block;image-rendering:pixelated}
#mwHint{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-weight:800;font-size:14px;text-shadow:0 2px 6px #000;pointer-events:none;padding:0 10px}
#mwFade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .3s;z-index:3}`;
  function build() {
    if ($("manorW")) return;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement("div"); d.id = "manorW"; d.hidden = true;
    d.innerHTML = `<div id="mwApp"><div id="mwBar"><span id="mwWhere">The Manor</span><span><button id="mwDev" hidden>🪨 Stones (dev)</button> <button id="mwLeave">✕ Leave</button></span></div>
 <div id="mwWrap"><canvas id="mwCv" width="320" height="180"></canvas><div id="mwHint"></div><div id="mwFade"></div></div></div>`;
    document.body.appendChild(d);
    g = $("mwCv").getContext("2d"); g.imageSmoothingEnabled = false;
    const cv = $("mwCv"), pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; };
    $("mwLeave").onclick = () => close(); $("mwDev").hidden = !window.__BLIP_DEV; $("mwDev").onclick = () => { api.grantStones && api.grantStones(); say("Seven Founder Stones are in your bag. Tap a statue.", 4); };
    cv.addEventListener("pointermove", (e) => { const [x, y] = pos(e); hover = hit(x, y); cv.style.cursor = hover ? "pointer" : "default"; });
    cv.addEventListener("pointerdown", (e) => { ac() && ac().state === "suspended" && ac().resume(); const [x, y] = pos(e); tap(hit(x, y)); });
    addEventListener("keydown", (e) => { if (open && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);
  }
  function frame(ms) {
    if (!open) return; raf = requestAnimationFrame(frame); t = ms / 1000;
    g.clearRect(0, 0, LW, LH); SCENES[scene]();
    $("mwHint").textContent = t < msgUntil ? msg : (hover ? (HOT[scene].find((z) => z.id === hover) || {}).tip || "" : "");
  }
  function openManor() {
    if (open) return; build(); open = true; scene = "hall"; hover = null; msg = ""; msgUntil = 0; $("manorW").hidden = false; $("mwWhere").textContent = TITLE.hall; $("mwFade").style.opacity = 0;
    api.setOpen(true); snd.creak(); raf = requestAnimationFrame(frame);
  }
  function close() { open = false; beam = null; cancelAnimationFrame(raf); const w = $("manorW"); if (w) w.hidden = true; api.setOpen(false); }
  window.BlipManor = { init: (a) => { api = a; }, open: openManor, close, isOpen: () => open, SINS: SINS.map((s) => s.id), debug: { go: (s) => { scene = s; }, scene: () => scene, tap } };
})();
