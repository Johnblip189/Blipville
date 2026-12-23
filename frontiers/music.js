// "Waterman Duo Theme": the cabin music for PumpkinHare + WitchSheep (Frontiers only). A little synth that plays one 8-bar loop:
// bars 1-4 are PumpkinHare (hoppy), bars 5-8 are WitchSheep (a lullaby that goes wrong). Settings come from the owner's
// track sheet: Cursed Minor scale, 112 bpm, wow 29, reverb 45, drone 30, celesta / organ / bass / drums / static mixer.
// play("ambient") = no drums (walking around the cabin), play("battle") = with drums.
(function () {
  const BPM = 112, BEAT = 60 / BPM, LOOP = 32;
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = n.match(/^([A-G])([#b]?)(\d)$/); return 440 * Math.pow(2, ((SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12) - 69) / 12); };
  const MEL = [["D5", .5], ["F5", .5], ["A5", .5], ["F5", .5], ["D5", .5], ["Eb5", .5], ["D5", 1],
    ["A4", .5], ["D5", .5], ["F5", .5], ["A5", .5], ["Bb5", 1], ["A5", .5], ["G5", .5],
    ["F5", .5], ["G5", .5], ["A5", .5], ["Bb5", .5], ["A5", 1], ["F5", 1],
    ["C#5", .5], ["D5", .5], ["Eb5", .5], ["D5", .5], ["A4", 2],
    ["A5", 1.5], ["G5", .5], ["F5", 1], ["D5", 1],
    ["Eb5", 1.5], ["D5", .5], ["C#5", 1], ["D5", 1],
    ["F5", 1], ["A5", 1], ["Bb5", 1], ["A5", .5], ["G5", .5],
    ["F5", 1], ["Eb5", 1], ["D5", 2]];
  const CHORDS = [["D3", "F3", "A3"], ["G3", "Bb3", "D4"], ["Bb3", "D4", "F4"], ["A3", "C#4", "E4"], ["D3", "F3", "A3"], ["Eb3", "G3", "Bb3"], ["G3", "Bb3", "D4"], ["A3", "C#4", "G4"]];
  const ROOTS = ["D2", "G2", "Bb2", "A2", "D2", "Eb2", "G2", "A2"];
  const events = [];   // {b: beat, k: kind, ...}
  { let b = 0; MEL.forEach(([n, d]) => { events.push({ b, k: "cel", n, d }); b += d; }); }
  CHORDS.forEach((c, i) => events.push({ b: i * 4, k: "org", ns: c, d: 4 }));
  ROOTS.forEach((r, i) => [0, 1, 2, 3].forEach(j => events.push({ b: i * 4 + j, k: "bass", n: j === 2 ? r.replace("2", "3").replace(/^(.)/, "$1") : r, d: 0.9 })));
  for (let b = 0; b < LOOP; b++) { if (b % 2 === 0) events.push({ b, k: "kick", drum: 1 }); else events.push({ b, k: "snare", drum: 1 }); events.push({ b, k: "hat", drum: 1 }); events.push({ b: b + 0.5, k: "hat", drum: 1 }); }
  events.sort((a, c) => a.b - c.b);
  const noiseBuf = (ctx, secs) => { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  function bus(ctx) {   // master + reverb (reverb 45) + compressor
    const out = ctx.createGain(); out.gain.value = 0.7; const comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination);
    const dry = ctx.createGain(); dry.gain.value = 0.85; dry.connect(out);
    const conv = ctx.createConvolver(), len = Math.floor(ctx.sampleRate * 1.8), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    conv.buffer = ir; const wet = ctx.createGain(); wet.gain.value = 0.45 * 0.6; conv.connect(wet); wet.connect(out);
    const send = ctx.createGain(); send.connect(dry); send.connect(conv);
    return { out, input: send, noise: noiseBuf(ctx, 2) };
  }
  function env(ctx, g, t, a, peak, hold, rel) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel); }
  function play(ctx, B, e, t) {
    const dur = (e.d || 0) * BEAT;
    if (e.k === "cel") { const f = hz(e.n); for (const [mul, vol, rel] of [[1, 0.5, 1.3], [4, 0.14, 0.25], [2.01, 0.12, 0.5]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f * mul; o.detune.setValueAtTime(0, t); o.detune.linearRampToValueAtTime(29 * 0.35 * Math.sin(t * 5), t + 0.4);   // wow 29
        env(ctx, g, t, 0.005, vol * 0.85, 0.02, rel); o.connect(g); g.connect(B.input); o.start(t); o.stop(t + rel + 0.1); } }
    else if (e.k === "org") { const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; const g = ctx.createGain(); env(ctx, g, t, 0.08, 0.055 * 0.8, dur - 0.5, 0.45); lp.connect(g); g.connect(B.input);
      e.ns.forEach((n, i) => { const o = ctx.createOscillator(); o.type = i === 0 ? "sawtooth" : "square"; o.frequency.value = hz(n); o.detune.value = (i - 1) * 6; o.connect(lp); o.start(t); o.stop(t + dur + 0.2); }); }
    else if (e.k === "bass") { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = hz(e.n); env(ctx, g, t, 0.01, 0.5 * 0.88, dur * 0.4, 0.25); o.connect(g); g.connect(B.input); o.start(t); o.stop(t + dur + 0.4); }
    else if (e.k === "kick") { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16); env(ctx, g, t, 0.003, 0.7 * 0.82, 0.02, 0.2); o.connect(g); g.connect(B.input); o.start(t); o.stop(t + 0.3); }
    else if (e.k === "snare" || e.k === "hat") { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = B.noise; f.type = "highpass"; f.frequency.value = e.k === "hat" ? 7000 : 1800; const len = e.k === "hat" ? 0.05 : 0.16; env(ctx, g, t, 0.002, (e.k === "hat" ? 0.12 : 0.4) * 0.82, 0.005, len); s.connect(f); f.connect(g); g.connect(B.input); s.start(t, Math.random()); s.stop(t + len + 0.05); }
  }
  function beds(ctx, B, t) {   // the always-on layers: static (0.22) and the drone (30)
    const nodes = [], s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = B.noise; s.loop = true; f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = 0.6; g.gain.value = 0.22 * 0.1; s.connect(f); f.connect(g); g.connect(B.input); s.start(t); nodes.push(s);
    for (const [fr, vol] of [[hz("D1"), 0.3 * 0.16], [hz("D2"), 0.3 * 0.08]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "sine"; o.frequency.value = fr; og.gain.value = vol; o.connect(og); og.connect(B.input); o.start(t); nodes.push(o); }
    return nodes;
  }
  let live = null, muted = false; try { muted = localStorage.getItem("blipville-frontiers-music") === "off"; } catch (e) {}
  const btn = document.createElement("button"); btn.style.cssText = "position:fixed;left:12px;bottom:56px;background:rgba(20,12,40,.82);color:#fff;border:0;border-radius:12px;padding:6px 10px;font-size:16px;cursor:pointer;display:none;z-index:6";
  const showBtn = () => { btn.textContent = muted ? "🔇" : "🎵"; btn.style.display = live ? "block" : "none"; };
  btn.onclick = () => { muted = !muted; try { localStorage.setItem("blipville-frontiers-music", muted ? "off" : "on"); } catch (e) {} if (live) live.B.out.gain.setTargetAtTime(muted ? 0 : 0.7, live.ctx.currentTime, 0.05); showBtn(); };
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(btn)); if (document.body) document.body.appendChild(btn);
  const API = {
    play(mode) { try {
      if (live) { live.mode = mode; return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ctx = new AC(); if (ctx.state === "suspended") ctx.resume();
      const B = bus(ctx); if (muted) B.out.gain.value = 0; B.out.gain.setValueAtTime(muted ? 0 : 0.0001, ctx.currentTime); if (!muted) B.out.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 1.2);
      const st = { ctx, B, mode, i: 0, loop: 0, t0: ctx.currentTime + 0.15, beds: beds(ctx, B, ctx.currentTime) };
      st.timer = setInterval(() => { const horizon = ctx.currentTime + 0.5; for (let guard = 0; guard < 400; guard++) { const e = events[st.i], t = st.t0 + (st.loop * LOOP + e.b) * BEAT; if (t > horizon) break; if (t >= ctx.currentTime - 0.05 && (!e.drum || st.mode === "battle")) play(ctx, B, e, Math.max(t, ctx.currentTime)); st.i++; if (st.i >= events.length) { st.i = 0; st.loop++; } } }, 120);
      live = st; showBtn(); } catch (e) { /* no audio here: stay quiet */ } },
    stop() { if (!live) return; const st = live; live = null; clearInterval(st.timer); try { st.B.out.gain.setTargetAtTime(0, st.ctx.currentTime, 0.25); setTimeout(() => { st.beds.forEach(n => { try { n.stop(); } catch (e) {} }); st.ctx.close(); }, 1500); } catch (e) {} showBtn(); },
    playing: () => !!live,
    renderWav(mode, secs) {   // for previews: renders a few seconds into a 16-bit mono WAV (base64)
      const sr = 22050, ctx = new OfflineAudioContext(1, sr * secs, sr), B = bus(ctx); beds(ctx, B, 0);
      for (let loop = 0; loop * LOOP * BEAT < secs; loop++) for (const e of events) { const t = (loop * LOOP + e.b) * BEAT; if (t < secs && (!e.drum || mode === "battle")) play(ctx, B, e, t); }
      return ctx.startRendering().then(buf => { const d = buf.getChannelData(0), n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
        w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
        let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i])); const k = peak ? 0.9 / peak : 1; for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * k)) * 32767, true);
        let s = ""; const u = new Uint8Array(v.buffer); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return { b64: btoa(s), peak }; }); }
  };
  window.BlipMusic = API;
})();
