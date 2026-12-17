/* 🕹️ The Arcade (dev): a prize counter (hearts -> tickets), a SKILL claw machine and a no-luck CAPSULE shop (you pick the Blip, you pay, you get it). Capsules show their prize tumbling around inside.
   Pure canvas + a little DOM. app.js calls BlipArcade.init(api). Only creators, mods and testers get the button (see app.js). */
(function () {
  "use strict";
  const CW = 400, CH = 250, $ = (id) => document.getElementById(id);
  let api = null, built = false, open = false, raf = 0, t = 0, last = 0, c = null, AC = null;
  const TIERS = {   // cost = tickets per try; zone = how close (px) the claw must stop to the capsule; w = swing speed
    skin: { name: "Skin", cost: 2, zone: 22, w: 1.0, col: "#7ad8ff" }, mid: { name: "Medium", cost: 3, zone: 18, w: 1.2, col: "#7aff8a" },
    hard: { name: "Hard", cost: 5, zone: 15, w: 1.4, col: "#ffd23a" }, top: { name: "Hardest", cost: 8, zone: 12, w: 1.6, col: "#ff7ad8" },
    apex: { name: "Legendary", cost: 12, zone: 10, w: 1.8, col: "#ff4a4a" } };
  const TICKET_PRICE = 40; let MIRROR_ODDS = 0.000001;
  const SLOTS = 6, X0 = 130, GAP = 46, CAP_Y = 160, R = 22, CHUTE_X = 52, RAIL_Y = 40;
  let mode = "claw", ccaps = [], ct = 0, cbuy = null;   // 💊 capsule shop: today's 4 capsules, the selected one, and the purchase animation
  const CAP_COST = { skin: 4, mid: 6, hard: 10, top: 15 }, CAP_SLOTS = 5, CAP_X0 = 52, CAP_GAP = 74;
  let pool = null, caps = [], rng = Math.random, target = 0, claw, msg = "", msgT = 0, wins = [];
  function seedRng(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // ---- sound
  const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return AC; };
  function tone(f, d, type = "square", v = 0.05, slide = 0) { const a = ac(); if (!a || (api && api.muted && api.muted())) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), a.currentTime + d); g.gain.value = v; g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d); }
  const snd = { click: () => tone(660, 0.06, "square", 0.04), drop: () => tone(300, 0.5, "sawtooth", 0.05, -180), grab: () => tone(180, 0.12, "square", 0.06), miss: () => tone(140, 0.4, "sawtooth", 0.05, -60),
    win: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, "square", 0.06), i * 110)); }, tick: () => tone(1200, 0.03, "square", 0.025) };
  // ---- the prize pool (tiers by how hard each is to get the normal way)
  function buildPool() {
    const D = api.data, G = D.groups || {}, tab = (n) => ((G.tabs || []).find((x) => x[0].startsWith(n)) || [0, []])[1];
    const T = { apex: [], top: [], hard: [], mid: [], skin: [] }, add = (tier, kind) => { if (api.ok(kind) && !api.owned(kind) && !T[tier].some((p) => p.kind === kind)) T[tier].push({ id: kind, kind, color: 0, label: kind, tier }); };
    add("apex", "Vengecko");
    for (const k of [...tab("Nexus"), "Silvertear-03", "Clockwork Rex", "Gloamcore", ...(G.starborn || [])]) add("top", k);
    for (const k of [...(G.kaiju || []).filter((k) => k !== "Silvertear-03" && k !== "Clockwork Rex"), ...(G.legends || []), ...tab("Egypt"), ...(G.cryptids || [])]) add("hard", k);
    for (const k of [...(G.ghosts || []), ...(G.rare || []), "Wind-Up Hare"]) add("mid", k);
    const today = api.today(), cake = D.cakeDay;
    if (cake) for (const kind of Object.values(cake.prizes || {})) { const col = api.colorOf(kind, cake.skin_name), id = `skin:${kind}:${cake.skin_name}`;
      if (col >= 0 && api.ok(kind) && !api.hasSkin(kind, cake.skin_name)) T.skin.push({ id, kind, color: col, skinName: cake.skin_name, label: `${kind} · ${cake.skin_name}`, tier: "skin", giveKind: true }); }
    for (const e of D.events || []) if (e.until < today) for (const [kind, skin] of e.rewards || []) { const col = api.colorOf(kind, skin), id = `skin:${kind}:${skin}`;
      if (col >= 0 && api.ok(kind) && (api.owned(kind)) && !api.hasSkin(kind, skin)) T.skin.push({ id, kind, color: col, skinName: skin, label: `${kind} · ${skin}`, tier: "skin" }); }
    return T;
  }
  function takeFrom(tier) { const l = pool[tier]; while (l.length) { const p = l.splice(Math.floor(rng() * l.length), 1)[0]; if (!caps.some((q) => q && q.prize.id === p.id)) return p; } return null; }
  function anyPrize(order) { for (const tr of order) { const p = takeFrom(tr); if (p) return p; } return null; }
  function stock() {
    pool = buildPool(); rng = seedRng(api.today() + ":arcade" + (api.state().round | 0)); caps = [];
    const plan = [rng() < 0.3 && pool.apex.length ? "apex" : "top", "top", "hard", "hard", "mid", "skin"], fallback = { apex: ["top", "hard"], top: ["hard", "mid", "skin"], hard: ["top", "mid", "skin"], mid: ["hard", "skin", "top"], skin: ["mid", "hard", "top"] };
    plan.forEach((tr, i) => { const p = anyPrize([tr, ...fallback[tr]]); caps.push(p ? mk(p, i) : null); });
    target = Math.max(0, caps.findIndex(Boolean));
  }
  // ---- 💊 the capsule shop: no luck. Today's stock is picked once (seeded by the date) and saved, so it never shifts under you.
  function stockCap() {   // fixed stock: only the shop exclusives, each until you buy it. Empty slots say SOON.
    const s = st(); s.capBought = Array.isArray(s.capBought) ? s.capBought : [];
    const have = (api.shopKinds ? api.shopKinds() : []).filter((k) => !s.capBought.includes(k) && !(api.owned(k)));
    ccaps = []; for (let i = 0; i < CAP_SLOTS; i++) { const k = have[i]; ccaps.push(k ? { prize: { id: k, kind: k, color: 0, label: k, tier: "top" }, x: CAP_X0 + i * CAP_GAP, y: 118, ph: i * 1.7, shake: 0, state: "idle" } : null); }
    if (!ccaps[ct]) ct = Math.max(0, ccaps.findIndex(Boolean));
  }
  function buyCap() {
    const cp = ccaps[ct]; if (!open || mode !== "cap" || cbuy || !cp) return;
    const cost = CAP_COST[cp.prize.tier] || 6; if (st().tickets < cost) { say(`you need ${cost} 🎟️ for this one. Visit the prize counter!`); snd.miss(); return; }
    st().tickets -= cost; api.persist(true); snd.drop(); cp.state = "held"; cbuy = { i: ct, t0: t, sounded: false }; refresh();
  }
  function finishCap() {
    if (!cbuy) return; const cp = ccaps[cbuy.i], q = cp.prize; cbuy = null;
    st().capBought.push(q.id); if (q.skinName) api.awardSkin(q.kind, q.skinName, !!q.giveKind); else api.awardKind(q.kind);
    ccaps[ccaps.indexOf(cp)] = null; wins.push(q); ct = Math.max(0, ccaps.findIndex(Boolean)); api.toast(`💊 You got ${q.label}!`); refresh();
  }
  function stepCap() {
    if (!cbuy) return; const cp = ccaps[cbuy.i], k = t - cbuy.t0;
    if (k < 0.6) cp.y = 118 + 62 * (k / 0.6) * (k / 0.6); else if (!cbuy.sounded) { cbuy.sounded = true; snd.win(); }
    if (k > 2.2) finishCap();
  }
  const mk = (p, i) => ({ prize: p, x: X0 + i * GAP, y: CAP_Y, ph: Math.random() * 6.28, born: t, shake: 0, state: "idle" });
  // ---- save
  const st = () => { const s = api.state(); s.tickets = s.tickets | 0; return s; };
  function say(m, s = 2.6) { msg = m; msgT = t + s; }
  // ---- the claw
  function resetClaw() { claw = { phase: "swing", x: 235, sw: 0, y: RAIL_Y + 8, open: 1, carry: null, t0: 0 }; }
  function swingX(tier) { return 235 + 145 * Math.sin(claw.sw * TIERS[tier].w); }
  function drop() {
    const cp = caps[target]; if (!open || !claw || claw.phase !== "swing" || !cp) return;
    const tier = TIERS[cp.prize.tier]; if (st().tickets < tier.cost) { say(`you need ${tier.cost} 🎟️ for this one. Visit the prize counter!`); snd.miss(); return; }
    st().tickets -= tier.cost; api.persist(true); refresh(); snd.drop();
    claw.phase = "down"; claw.t0 = t; claw.x = swingX(cp.prize.tier); claw.tier = cp.prize.tier; claw.mirror = !api.owned(api.MIRROR) && Math.random() < MIRROR_ODDS; wins.length = 0;
  }
  function stepClaw(dt) {
    if (!claw) return; const cp = caps[target], k = t - claw.t0;
    if (claw.phase === "swing") { claw.sw += dt; claw.x = swingX(cp ? cp.prize.tier : "skin"); }
    else if (claw.phase === "down") { claw.y = RAIL_Y + 8 + Math.min(1, k / 0.9) * (CAP_Y - R - RAIL_Y - 18); if (k > 0.9) { claw.phase = "close"; claw.t0 = t; snd.grab(); } }
    else if (claw.phase === "close") { claw.open = Math.max(0, 1 - k / 0.4); if (k > 0.5) {
      if (claw.mirror) { claw.phase = "mirror"; claw.t0 = t; say("…something golden just fell from the ceiling?!", 4); return; }
      const dist = cp ? Math.abs(claw.x - cp.x) : 999, zone = TIERS[claw.tier].zone;
      if (cp && dist <= zone) { claw.carry = cp; cp.state = "held"; claw.hit = true; say(dist <= zone / 3 ? "PERFECT!" : "got it!", 1.6); } else { claw.hit = false; claw.miss = dist; say(dist <= zone * 2 ? "so close!" : "missed!", 1.8); snd.miss(); }
      claw.phase = "up"; claw.t0 = t; } }
    else if (claw.phase === "up") { const f = Math.min(1, k / 0.8); claw.y = (RAIL_Y + 8 + (CAP_Y - R - RAIL_Y - 18)) * (1 - f) + (RAIL_Y + 8) * f; if (claw.carry) { claw.carry.y = claw.y + 34; claw.carry.x = claw.x; }
      if (k > 0.8) { if (claw.carry) { claw.phase = "carry"; claw.t0 = t; } else { claw.open = 1; resetClawKeep(); } } }
    else if (claw.phase === "carry") { const f = Math.min(1, k / 1.1); claw.x = claw.x + (CHUTE_X - claw.x) * Math.min(1, dt * 3.5); claw.carry.x = claw.x; claw.carry.y = claw.y + 34; if (Math.abs(claw.x - CHUTE_X) < 3 || k > 1.6) { claw.phase = "release"; claw.t0 = t; claw.open = 1; } }
    else if (claw.phase === "release") { const cc = claw.carry; cc.y += (t - claw.t0) * 260 * dt * 3; if (cc.y >= 205) { cc.y = 205; claw.phase = "pop"; claw.t0 = t; snd.win(); } }
    else if (claw.phase === "pop") { if (k > 1.6) { finishWin(claw.carry.prize); claw.carry = null; resetClawKeep(); } }
    else if (claw.phase === "mirror") { claw.mirrorY = Math.min(205, 20 + k * 320); if (k > 1.4) { finishWin({ id: "mirror", kind: api.MIRROR, color: 0, label: "Owner's Mirrorshade", tier: "apex" }); resetClawKeep(); } }
  }
  function resetClawKeep() { const sw = claw ? claw.sw : 0; resetClaw(); claw.sw = sw; }
  function finishWin(p) {
    wins.push(p);
    if (p.skinName) api.awardSkin(p.kind, p.skinName, !!p.giveKind); else api.awardKind(p.kind);
    const i = caps.findIndex((q) => q && q.prize.id === p.id);
    if (i >= 0) { const np = anyPrize([p.tier, "hard", "mid", "skin", "top"]); caps[i] = np ? mk(np, i) : null; if (target === i && !caps[i]) target = Math.max(0, caps.findIndex(Boolean)); }
    api.toast(`🕹️ You won ${p.label}!`); refresh();
  }
  // ---- drawing
  function capsule(cp, tier) {
    const col = TIERS[tier].col, cx = cp.x, cy = cp.y + (cp.state === "idle" ? Math.sin(t * 1.5 + cp.ph) * 0.8 : 0), sh = cp.shake > 0 ? Math.sin(t * 50) * 2 : 0, p = cp.prize;
    c.save(); c.translate(cx + sh, cy);
    c.fillStyle = "rgba(180,220,255,.16)"; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, R - 1, 0, 7); c.clip();                         // 🌀 the prize tumbles around inside
    const a = t * 1.1 + cp.ph, ox = Math.sin(a * 1.3) * 4.5, oy = Math.cos(a * 1.7) * 3.5 + Math.abs(Math.sin(a * 2.1)) * -3 + 3;
    c.translate(ox, oy); c.rotate(Math.sin(a * 1.9) * 0.45);
    api.draw(c, p.kind, p.color, 0, 0, 2);
    c.restore();
    c.fillStyle = col + "99"; c.beginPath(); c.arc(0, 0, R, 0.15, Math.PI - 0.15); c.fill();  // coloured bottom half
    c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(-R, 0); c.lineTo(R, 0); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R - 5, 3.6, 4.4); c.stroke();
    c.restore();
  }
  function drawCap() {
    const bg = c.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, "#0a2a3a"); bg.addColorStop(1, "#1a1050"); c.fillStyle = bg; c.fillRect(0, 0, CW, CH);
    c.fillStyle = "#4ad8ff"; c.fillRect(0, 0, CW, 4); c.fillStyle = "#ff4ad8"; c.fillRect(0, CH - 4, CW, 4);
    for (let i = 0; i < 18; i++) { c.fillStyle = (Math.floor(t * 3) + i) % 3 === 0 ? "#ffd23a" : "#2a5a8a"; c.fillRect(8 + i * 22, 10, 8, 8); }
    c.fillStyle = "#0b0620"; c.fillRect(12, 24, CW - 24, 176); c.strokeStyle = "#4ad8ff"; c.lineWidth = 3; c.strokeRect(12, 24, CW - 24, 176);
    c.fillStyle = "#3a2a6a"; c.fillRect(12, 146, CW - 24, 8);                                                              // the shelf
    c.fillStyle = "#ffd23a"; c.font = "800 10px system-ui"; c.textAlign = "center"; c.fillText("💊 CAPSULE SHOP · EXCLUSIVE BLIPS · NO LUCK", CW / 2, 40);
    ccaps.forEach((cp, i) => {
      if (!cp) { const x = CAP_X0 + i * CAP_GAP, sold = st().capBought.length > i; c.fillStyle = "#2a1a4a"; c.beginPath(); c.arc(x, 118, 21, 0, 7); c.fill(); c.strokeStyle = "#4a3a7a"; c.lineWidth = 2; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]); c.fillStyle = "#7a6aa8"; c.font = "800 10px system-ui"; c.fillText(sold ? "OWNED" : "SOON", x, 122); return; }
      const tier = cp.prize.tier, cost = CAP_COST[tier] || 6;
      if (cbuy && cbuy.i === i && t - cbuy.t0 >= 0.6) return;
      if (i === ct && !cbuy) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.setLineDash([4, 3]); c.strokeRect(cp.x - 31, 66, 62, 128); c.setLineDash([]); }
      capsule(cp, tier);
      c.fillStyle = TIERS[tier].col; c.font = "800 11px system-ui"; c.textAlign = "center"; c.fillText(`${cost} 🎟️`, cp.x, 172); c.fillStyle = "#fff"; c.font = "800 8px system-ui"; c.fillText(cp.prize.label, cp.x, 184);
    });
    if (cbuy && t - cbuy.t0 >= 0.6) {                                                                                      // the capsule pops open and the Blip jumps out
      const k = Math.min(1, (t - cbuy.t0 - 0.6) / 0.9), p = ccaps[cbuy.i].prize;
      c.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; c.fillRect(14, 24, CW - 28, 176);
      c.save(); c.translate(CW / 2, 170 - 70 * Math.sin(k * 3.14)); api.draw(c, p.kind, p.color, 0, 0, 3 + k * 2); c.restore();
      for (let i = 0; i < 12; i++) { const a = i * 0.52 + k * 2; c.fillStyle = TIERS[p.tier].col; c.fillRect(CW / 2 + Math.cos(a) * 60 * k, 130 + Math.sin(a) * 40 * k, 3, 3); }
    }
    if (t < msgT) { c.fillStyle = "rgba(10,4,24,.85)"; c.fillRect(70, 205, CW - 140, 28); c.fillStyle = "#fff"; c.font = "800 12px system-ui"; c.textAlign = "center"; c.fillText(msg, CW / 2, 223); }
    c.textAlign = "left";
  }
  function draw() {
    if (mode === "cap") return drawCap();
    const bg = c.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, "#1a0a3a"); bg.addColorStop(1, "#2a1050"); c.fillStyle = bg; c.fillRect(0, 0, CW, CH);
    c.fillStyle = "#ff4ad8"; c.fillRect(0, 0, CW, 4); c.fillStyle = "#4ad8ff"; c.fillRect(0, CH - 4, CW, 4);
    for (let i = 0; i < 18; i++) { c.fillStyle = (Math.floor(t * 3) + i) % 3 === 0 ? "#ffd23a" : "#5a2a8a"; c.fillRect(8 + i * 22, 10, 8, 8); }                  // marquee lights
    c.fillStyle = "#0b0620"; c.fillRect(12, 24, CW - 24, 176); c.strokeStyle = "#ff4ad8"; c.lineWidth = 3; c.strokeRect(12, 24, CW - 24, 176);               // the glass
    c.fillStyle = "#2a1a4a"; c.fillRect(12, 184, CW - 24, 16);
    c.fillStyle = "#3a2a6a"; c.fillRect(14, 186, 76, 12); c.fillStyle = "#ffd23a"; c.font = "800 9px system-ui"; c.textAlign = "center"; c.fillText("PRIZE ▼", 52, 195);
    c.fillStyle = "#4a3a7a"; c.fillRect(14, 28, CW - 28, 6);                                                                                                   // the rail
    caps.forEach((cp, i) => {
      if (!cp) return; if (cp.state === "held" && claw && claw.phase === "pop") return;
      capsule(cp, cp.prize.tier);
      if (i === target && (!claw || claw.phase === "swing")) {                                                           // the grab zone on the targeted capsule
        const z = TIERS[cp.prize.tier].zone; c.strokeStyle = "#ffffff"; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(cp.x - z, cp.y - R - 8); c.lineTo(cp.x + z, cp.y - R - 8); c.stroke(); c.setLineDash([]);
        c.fillStyle = "#fff"; c.fillRect(cp.x - 1, cp.y - R - 14, 2, 12);
      }
    });
    // the claw
    if (claw) {
      const hx = claw.x, hy = claw.y, op = 5 + claw.open * 9;
      c.strokeStyle = "#cfd8ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, 31); c.lineTo(hx, hy); c.stroke(); c.fillStyle = "#8a9ad8"; c.fillRect(hx - 8, 26, 16, 8);
      c.fillStyle = "#ffd23a"; c.fillRect(hx - 6, hy - 2, 12, 6);
      c.strokeStyle = "#ffd23a"; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 5, hy + 2); c.lineTo(hx - op, hy + 18); c.lineTo(hx - op + 5, hy + 26); c.moveTo(hx + 5, hy + 2); c.lineTo(hx + op, hy + 18); c.lineTo(hx + op - 5, hy + 26); c.stroke();
      if (claw.carry && claw.phase !== "pop") capsule(claw.carry, claw.carry.prize.tier);
      if (claw.phase === "mirror") { c.fillStyle = "#ffd23a"; c.beginPath(); c.arc(CHUTE_X, claw.mirrorY, 18, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); c.fillStyle = "#fff"; c.fillRect(CHUTE_X - 6, claw.mirrorY - 4, 12, 3); }
      if (claw.phase === "pop") {                                                                                         // the capsule bursts and the prize pops out big
        const k = Math.min(1, (t - claw.t0) / 0.7), p = claw.carry.prize;
        c.fillStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; c.fillRect(14, 24, CW - 28, 176);
        c.save(); c.translate(CHUTE_X + 70 * k, 190 - 40 * Math.sin(k * 3.14) - 30 * k); api.draw(c, p.kind, p.color, 0, 0, 3 + k * 2); c.restore();
        for (let i = 0; i < 10; i++) { const a = i * 0.63 + k * 2; c.fillStyle = TIERS[p.tier].col; c.fillRect(CHUTE_X + Math.cos(a) * 40 * k, 180 + Math.sin(a) * 30 * k - 10, 3, 3); }
      }
    }
    if (t < msgT) { c.fillStyle = "rgba(10,4,24,.85)"; c.fillRect(70, 205, CW - 140, 28); c.fillStyle = "#fff"; c.font = "800 12px system-ui"; c.textAlign = "center"; c.fillText(msg, CW / 2, 223); }
    c.textAlign = "left";
  }
  function frame(ms) { if (!open) return; raf = requestAnimationFrame(frame); const now = ms / 1000, dt = Math.min(0.05, now - (last || now)); last = now; t = now; if (mode === "cap") stepCap(); else stepClaw(dt); for (const cp of caps) if (cp && cp.shake > 0) cp.shake -= dt; for (const cp of ccaps) if (cp && cp.shake > 0) cp.shake -= dt;
    c.setTransform(c.canvas.width / CW, 0, 0, c.canvas.height / CH, 0, 0); c.imageSmoothingEnabled = false; c.clearRect(0, 0, CW, CH); draw(); }
  // ---- DOM
  function refresh() {
    if (!built) return; const s = st(), cp = mode === "cap" ? ccaps[ct] : caps[target], tier = cp && TIERS[cp.prize.tier];
    $("arTix").textContent = s.tickets; $("arHearts").textContent = api.hearts();
    $("arM1").style.background = mode === "claw" ? "#ff3a8a" : ""; $("arM2").style.background = mode === "cap" ? "#ff3a8a" : "";
    if (mode === "cap") { const cost = cp ? CAP_COST[cp.prize.tier] || 6 : 0;
      $("arInfo").innerHTML = cp ? `<b>${cp.prize.label}</b> · ${tier.name} · ${cost} 🎟️ · you get exactly this one` : "nothing left in the shop right now… more Blips are coming soon!";
      $("arDrop").textContent = cp ? `💊 GET IT (${cost} 🎟️)` : "💊 GET IT"; $("arDrop").disabled = !cp || !!cbuy;
      for (const [id, n] of [["arBuy1", 1], ["arBuy5", 5], ["arBuy10", 10]]) $(id).disabled = api.hearts() < n * TICKET_PRICE; return; }
    $("arInfo").innerHTML = cp ? `<b>${cp.prize.label}</b> · ${tier.name} · ${tier.cost} 🎟️ per try · grab zone ±${tier.zone}px` : "the machine is empty… come back tomorrow!";
    $("arDrop").textContent = cp ? `🔻 DROP (${tier.cost} 🎟️)` : "🔻 DROP"; $("arDrop").disabled = !cp;
    for (const [id, n] of [["arBuy1", 1], ["arBuy5", 5], ["arBuy10", 10]]) $(id).disabled = api.hearts() < n * TICKET_PRICE;
  }
  function buy(n) { if (!api.spend(n * TICKET_PRICE)) { say("not enough hearts!"); return; } st().tickets += n; api.persist(true); snd.win(); refresh(); say(`+${n} 🎟️`); }
  function build() {
    if (built) return; built = true;
    const style = document.createElement("style");
    style.textContent = `#arW{position:fixed;inset:0;z-index:9000;background:#0a0418;color:#fff;display:flex;flex-direction:column;align-items:center;font-family:system-ui,sans-serif}#arW[hidden]{display:none}
#arApp{width:min(100vw,520px);height:100%;display:flex;flex-direction:column;padding:8px;box-sizing:border-box;gap:8px}#arBar{display:flex;justify-content:space-between;align-items:center;font-weight:800}
#arW button{border:0;border-radius:10px;padding:10px 13px;background:#3a2158;color:#f4e8ff;font:800 13px system-ui}#arW button:disabled{opacity:.4}#arCv{width:100%;aspect-ratio:${CW}/${CH};display:block;image-rendering:pixelated;border-radius:12px;border:4px solid #ff4ad8;background:#000;touch-action:none}
#arInfo{font-size:13px;text-align:center;min-height:34px}#arRow{display:flex;gap:8px}#arRow button{flex:1}#arDrop{background:#ff3a8a!important;font-size:16px!important;padding:14px!important}#arCounter{background:#1c1038;border-radius:12px;padding:8px;font-size:12px}#arCounter .r{display:flex;gap:6px;margin-top:6px}#arCounter button{flex:1;background:#2a6a8a}`;
    document.head.appendChild(style);
    const d = document.createElement("div"); d.id = "arW"; d.hidden = true;
    d.innerHTML = `<div id="arApp"><div id="arBar"><span>🕹️ ARCADE</span><span>🎟️ <b id="arTix">0</b> · 💖 <b id="arHearts">0</b></span><button id="arBack">← Back</button></div>
<div id="arMode" style="display:flex;gap:8px"><button id="arM1" style="flex:1">🦾 Claw</button><button id="arM2" style="flex:1">💊 Capsules</button></div>
<canvas id="arCv" width="${CW * 2}" height="${CH * 2}"></canvas><div id="arInfo"></div>
<div id="arRow"><button id="arPrev">◀ prize</button><button id="arDrop">🔻 DROP</button><button id="arNext">prize ▶</button></div>
<div id="arCounter"><b>🎟️ Prize counter</b> · ${TICKET_PRICE} 💖 per ticket<div class="r"><button id="arBuy1">1 🎟️</button><button id="arBuy5">5 🎟️</button><button id="arBuy10">10 🎟️</button></div></div></div>`;
    document.body.appendChild(d); c = $("arCv").getContext("2d");
    $("arBack").onclick = close; const go = () => mode === "cap" ? buyCap() : drop();
    $("arDrop").onclick = () => { ac() && ac().state === "suspended" && ac().resume(); go(); };
    const setMode = (m) => { if (cbuy || (claw && claw.phase !== "swing")) return; mode = m; if (m === "cap") stockCap(); snd.click(); refresh(); }; $("arM1").onclick = () => setMode("claw"); $("arM2").onclick = () => setMode("cap");
    const pick = (dir) => { if (mode === "cap") { if (cbuy) return; const n = ccaps.length; for (let i = 1; i <= n; i++) { const j = (ct + dir * i + n * 4) % n; if (ccaps[j]) { ct = j; ccaps[j].shake = 0.25; snd.tick(); break; } } refresh(); return; }
      if (claw && claw.phase !== "swing") return; for (let i = 1; i <= SLOTS; i++) { const j = (target + dir * i + SLOTS * 4) % SLOTS; if (caps[j]) { target = j; caps[j].shake = 0.25; snd.tick(); break; } } refresh(); };
    $("arPrev").onclick = () => pick(-1); $("arNext").onclick = () => pick(1);
    $("arBuy1").onclick = () => buy(1); $("arBuy5").onclick = () => buy(5); $("arBuy10").onclick = () => buy(10);
    $("arCv").addEventListener("pointerdown", (e) => { const r = $("arCv").getBoundingClientRect(), x = (e.clientX - r.left) * CW / r.width, y = (e.clientY - r.top) * CH / r.height;
      if (mode === "cap") { const j = ccaps.findIndex((q) => q && Math.hypot(q.x - x, q.y - y) < R + 6); if (j >= 0 && !cbuy) { ct = j; ccaps[j].shake = 0.25; snd.tick(); refresh(); } return; }
      const i = caps.findIndex((q) => q && Math.hypot(q.x - x, q.y - y) < R + 4); if (i >= 0 && (!claw || claw.phase === "swing")) { target = i; caps[i].shake = 0.25; snd.tick(); refresh(); } else if (y < 200) drop(); });
    addEventListener("keydown", (e) => { if (!open) return; if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); close(); } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); go(); }
      else if (e.key === "ArrowLeft") pick(-1); else if (e.key === "ArrowRight") pick(1); }, true);
  }
  function openArcade() {
    if (open) return; build(); open = true; $("arW").hidden = false; api.setOpen && api.setOpen(true); last = 0;
    const s = st(); if (s.free !== api.today()) { s.free = api.today(); s.tickets += 1; api.persist(true); api.toast("🎟️ Your free daily ticket!"); }
    stock(); resetClaw(); stockCap(); refresh(); raf = requestAnimationFrame(frame);
  }
  function close() { finishCap(); open = false; cancelAnimationFrame(raf); if ($("arW")) $("arW").hidden = true; api && api.setOpen && api.setOpen(false); api.persist(true); }
  window.BlipArcade = { init: (a) => { api = a; const ab = $("arcadeBtn"); if (ab) { ab.hidden = false; ab.onclick = () => { api.closeSheets(); openArcade(); }; } },
    open: openArcade, close, isOpen: () => open, debug: { cap: () => ({ ccaps, ct, cbuy }), buyCap, setMode: (m) => { mode = m; if (m === "cap") stockCap(); refresh(); }, caps: () => caps, state: () => claw, target: (i) => { target = i; refresh(); }, drop, tix: () => st().tickets, stock, pool: () => pool, wins: () => wins, buy, forceMirror: (v) => { MIRROR_ODDS = v; } } };
})();
