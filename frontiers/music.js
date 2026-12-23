// "Daisy Bell (Uncanny Major)": the cabin theme for PumpkinHare + WitchSheep (Frontiers only), built from the owner's track sheet
// (48 steps, 6 steps a bar, wobble 44, echo 43, drive 0, instruments: fm-bell music box, sub-saw bass, ps1-organ lead, synth-kit drums, tape-drone vhs).
// Phase 1 (108 bpm: music box + bass + soft drums) plays inside the cabin; phase 2 (142 bpm: the lead joins, full drums) plays in their fights.
// BlipMusic.play("ambient") = phase 1, BlipMusic.play("battle") = phase 2.
(function () {
  const STEPS = 48, SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = n.match(/^([A-G])([#b]?)(\d)$/); return 440 * Math.pow(2, ((SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12) - 69) / 12); };
  // [step, note, length in steps, velocity]
  const BOX = [[0, "G5", 5, .88], [6, "E5", 5, .84], [12, "C5", 5, .86], [18, "G4", 5, .8], [24, "A4", 2, .82], [26, "B4", 2, .84], [28, "C5", 2, .88], [30, "A4", 4, .82], [34, "C5", 2, .86], [36, "G4", 8, .9], [44, "D5", 2, .72], [46, "G4", 2, .78]];
  const BASS = [[0, "C2", 2, .85], [2, "G2", 1, .6], [4, "G2", 1, .6], [6, "C2", 2, .85], [8, "G2", 1, .6], [10, "G2", 1, .6], [12, "A1", 2, .85], [14, "E2", 1, .6], [16, "E2", 1, .6], [18, "G1", 2, .88], [20, "D2", 1, .6], [22, "D2", 1, .6],
    [24, "F1", 2, .88], [26, "C2", 1, .6], [28, "C2", 1, .6], [30, "D2", 2, .88], [32, "C2", 1, .6], [34, "C2", 1, .6], [36, "G1", 3, .92], [40, "D2", 2, .72], [42, "G1", 4, .9]];
  const LEAD = [[0, "G5", 3], [6, "E5", 3], [12, "C5", 3], [18, "G4", 3], [24, "A4", 2], [26, "B4", 2], [28, "C5", 2], [30, "A4", 3], [34, "C5", 2], [36, "G4", 3], [44, "D5", 2], [46, "G4", 2]].map(n => [n[0], n[1], n[2], .92]);
  const drums1 = [], drums2 = [];
  for (let bar = 0; bar < 8; bar++) { const s = bar * 6; drums1.push([s, "KICK", 1, .65], [s + 3, "HAT", 1, .45]); drums2.push([s, "KICK", 1, .95], [s + 2, "SNARE", 1, .88], [s + 3, "KICK", 1, .82], [s + 4, "HAT", 1, .75], [s + 5, "SNARE", 1, .72]); }
  const PHASES = { ambient: { bpm: 108, box: BOX, bass: BASS, lead: [], drums: drums1 }, battle: { bpm: 142, box: BOX, bass: BASS, lead: LEAD, drums: drums2 } };
  const MIX = { box: 0.85, bass: 0.85, lead: 0.8, drums: 0.85, vhs: 0.13 }, WOBBLE = 44, ECHO = 43;
  const events = {}; for (const k in PHASES) { const P = PHASES[k], list = []; for (const [inst, arr] of [["box", P.box], ["bass", P.bass], ["lead", P.lead], ["drums", P.drums]]) arr.forEach(([st, n, d, v]) => list.push({ st, inst, n, d, v })); list.sort((a, b) => a.st - b.st); events[k] = list; }
  const stepLen = k => 60 / PHASES[k].bpm / 2;   // 6 steps a bar = a waltz of eighth notes
  const noiseBuf = (ctx, secs) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  function bus(ctx) {   // master -> compressor; an echo (43) and a slow tape wobble (44) that every pitched voice listens to
    const out = ctx.createGain(); out.gain.value = 0.7; const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
    const input = ctx.createGain(); input.connect(out);
    const dl = ctx.createDelay(1); dl.delayTime.value = 0.33; const fb = ctx.createGain(); fb.gain.value = ECHO / 100 * 0.8; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; const wet = ctx.createGain(); wet.gain.value = ECHO / 100 * 0.6;
    input.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(out);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.65; lg.gain.value = WOBBLE * 0.45; lfo.connect(lg); lfo.start(0);   // cents
    return { out, input, wobble: lg, noise: noiseBuf(ctx, 2) };
  }
  function adsr(g, t, len, a, d, s, r, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.linearRampToValueAtTime(Math.max(0.0001, peak * s), t + a + d); const end = Math.max(t + a + d, t + len); g.gain.setValueAtTime(Math.max(0.0001, peak * s), end); g.gain.exponentialRampToValueAtTime(0.0001, end + r); return end + r; }
  function osc(ctx, B, type, f, t, stop, dest, cents) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; if (cents) o.detune.value = cents; B.wobble.connect(o.detune); o.connect(dest); o.start(t); o.stop(stop); return o; }
  function play(ctx, B, e, t, sl) {
    const len = e.d * sl, v = e.v * MIX[e.inst];
    if (e.inst === "box") { const f = hz(e.n), g = ctx.createGain(), end = adsr(g, t, Math.min(len, 0.5), 0.008, 0.45, 0.05, 0.35, 0.5 * v); g.connect(B.input);   // fm-bell: triangle + a sine overtone, 6 cents apart
      osc(ctx, B, "triangle", f, t, end + 0.1, g, 6); const og = ctx.createGain(); og.gain.value = 0.45; og.connect(g); osc(ctx, B, "sine", f * 2.76, t, end + 0.1, og, -6); osc(ctx, B, "sine", f * 2, t, end + 0.1, og, 0); }
    else if (e.inst === "bass") { const f = hz(e.n), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 260; lp.Q.value = 3.2; const end = adsr(g, t, len, 0.012, 0.22, 0.4, 0.14, 0.55 * v); lp.connect(g); g.connect(B.input);
      osc(ctx, B, "sawtooth", f, t, end + 0.1, lp, 0); osc(ctx, B, "sine", f, t, end + 0.1, lp, 0); }
    else if (e.inst === "lead") { const f = hz(e.n), g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200; lp.Q.value = 3.5; const end = adsr(g, t, len, 0.01, 0.18, 0.5, 0.12, 0.22 * v); lp.connect(g); g.connect(B.input);
      osc(ctx, B, "sawtooth", f, t, end + 0.1, lp, -5); osc(ctx, B, "square", f, t, end + 0.1, lp, 5); }
    else if (e.n === "KICK") { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(145, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.17); adsr(g, t, 0.02, 0.003, 0.05, 0.3, 0.18, 0.8 * v); o.connect(g); g.connect(B.input); o.start(t); o.stop(t + 0.35); }
    else { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), hat = e.n === "HAT"; s.buffer = B.noise; f.type = hat ? "highpass" : "bandpass"; f.frequency.value = hat ? 6800 : 1800; if (!hat) f.Q.value = 0.8; adsr(g, t, 0.01, 0.002, hat ? 0.03 : 0.1, 0.1, 0.05, (hat ? 0.22 : 0.55) * v); s.connect(f); f.connect(g); g.connect(B.input); s.start(t, Math.random()); s.stop(t + 0.3); }
  }
  function beds(ctx, B, t) {   // vhs: a tape drone (41.2 Hz against 41.8 Hz, so it beats) and hiss around 3200 Hz
    const nodes = [], vol = MIX.vhs;
    for (const fr of [41.2, 41.8]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = fr; g.gain.value = vol * 0.9; o.connect(g); g.connect(B.input); o.start(t); nodes.push(o); }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = B.noise; s.loop = true; f.type = "bandpass"; f.frequency.value = 3200; f.Q.value = 0.7; g.gain.value = vol * 0.12; s.connect(f); f.connect(g); g.connect(B.input); s.start(t); nodes.push(s);
    return nodes;
  }
  let live = null, muted = false; try { muted = localStorage.getItem("blipville-frontiers-music") === "off"; } catch (e) {}
  const btn = document.createElement("button"); btn.style.cssText = "position:fixed;left:12px;bottom:56px;background:rgba(20,12,40,.82);color:#fff;border:0;border-radius:12px;padding:6px 10px;font-size:16px;cursor:pointer;display:none;z-index:6";
  const showBtn = () => { btn.textContent = muted ? "🔇" : "🎵"; btn.style.display = live ? "block" : "none"; };
  btn.onclick = () => { muted = !muted; try { localStorage.setItem("blipville-frontiers-music", muted ? "off" : "on"); } catch (e) {} if (live) live.B.out.gain.setTargetAtTime(muted ? 0 : 0.7, live.ctx.currentTime, 0.05); showBtn(); };
  if (document.body) document.body.appendChild(btn); else document.addEventListener("DOMContentLoaded", () => document.body.appendChild(btn));
  const API = {
    play(mode) { try {
      if (!PHASES[mode]) mode = "ambient";
      if (live) { if (live.mode !== mode) { live.mode = mode; live.i = 0; live.loop = 0; live.t0 = live.ctx.currentTime + 0.12; } return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ctx = new AC(); if (ctx.state === "suspended") ctx.resume();
      const B = bus(ctx); B.out.gain.setValueAtTime(muted ? 0 : 0.0001, ctx.currentTime); if (!muted) B.out.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 1.2);
      const st = { ctx, B, mode, i: 0, loop: 0, t0: ctx.currentTime + 0.15, beds: beds(ctx, B, ctx.currentTime) };
      st.timer = setInterval(() => { const horizon = ctx.currentTime + 0.5, sl = stepLen(st.mode), ev = events[st.mode]; for (let guard = 0; guard < 400; guard++) { const e = ev[st.i], t = st.t0 + (st.loop * STEPS + e.st) * sl; if (t > horizon) break; if (t >= ctx.currentTime - 0.05) play(ctx, B, e, Math.max(t, ctx.currentTime), sl); st.i++; if (st.i >= ev.length) { st.i = 0; st.loop++; } } }, 120);
      live = st; showBtn(); } catch (e) { /* no audio here: stay quiet */ } },
    stop() { if (!live) return; const st = live; live = null; clearInterval(st.timer); try { st.B.out.gain.setTargetAtTime(0, st.ctx.currentTime, 0.25); setTimeout(() => { st.beds.forEach(n => { try { n.stop(); } catch (e) {} }); st.ctx.close(); }, 1500); } catch (e) {} showBtn(); },
    playing: () => !!live,
    renderWav(mode, secs) {   // for previews: renders into a 16-bit mono WAV (base64)
      const sr = 22050, ctx = new OfflineAudioContext(1, sr * secs, sr), B = bus(ctx), sl = stepLen(mode); beds(ctx, B, 0);
      for (let loop = 0; loop * STEPS * sl < secs; loop++) for (const e of events[mode]) { const t = (loop * STEPS + e.st) * sl; if (t < secs) play(ctx, B, e, t, sl); }
      return ctx.startRendering().then(buf => { const d = buf.getChannelData(0), n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
        w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
        let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i])); const k = peak ? 0.9 / peak : 1; for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * k)) * 32767, true);
        let s = ""; const u = new Uint8Array(v.buffer); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return { b64: btoa(s), peak }; }); }
  };
  window.BlipMusic = API;
})();
