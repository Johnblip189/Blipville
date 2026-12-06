/* ✨ Looks (shaders): a WebGL pass that re-draws the finished town canvas with a mood. Soft glow, Cozy Night (the default), Retro CRT, or Off.
   Pure post-process: it only reads the 2D canvas, so nothing in the game changes. It turns itself off on slow devices. app.js calls BlipShade.init. */
(function () {
  "use strict";
  const MODES = ["off", "soft", "cozy", "crt"], NAMES = { off: "Off", soft: "Soft glow", cozy: "Cozy night", crt: "Retro CRT" };
  let src = null, ov = null, gl = null, prog = null, tex = null, U = {}, mode = "cozy", raf = 0, last = 0, slow = 0, frames = 0, api = null, t0 = performance.now();
  const WORLD_TINT = { "Plant World": [0.92, 1.05, 0.9, 0.4], "Sweets World": [1.05, 0.97, 1.05, 0.25], "Ocean World": [0.85, 1.0, 1.1, 0.35], "Dino World": [1.08, 1.0, 0.88, 0.3], "Space World": [0.95, 0.95, 1.12, 0.3], "Egypt World": [1.08, 1.0, 0.88, 0.3], "Magma Ridge": [1.12, 0.92, 0.85, 0.35] };      // r, g, b multiplier and how much of it
  const reduce = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  const VS = "attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
  const FS = `precision mediump float; varying vec2 v; uniform sampler2D tx; uniform vec2 res; uniform float time, night, m, calm, tintAmt; uniform vec3 tint;
  vec3 bloom(vec2 uv, float r) { vec3 s = vec3(0.0); float tw = 0.0;
    for (int i = 0; i < 12; i++) { float a = float(i) * 2.399; float d = sqrt((float(i) + 0.5) / 12.0); vec2 o = vec2(cos(a), sin(a)) * d * r / res; vec3 c = texture2D(tx, uv + o).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)); float w = smoothstep(0.84, 1.0, l) * (1.0 - d * 0.5); s += c * w; tw += 1.0; }
    return s / tw; }
  void main() {
    vec2 uv = vec2(v.x, 1.0 - v.y); vec3 c = texture2D(tx, uv).rgb; float amtB = m < 1.5 ? 0.55 : m < 2.5 ? 0.85 : 0.45;
    vec3 b = bloom(uv, 7.0 * (res.y / 700.0)) + bloom(uv, 16.0 * (res.y / 700.0)) * 0.6;
    float l0 = dot(c, vec3(0.299, 0.587, 0.114)); c += b * amtB * (0.35 + night * 1.1) * (1.0 - l0 * 0.85); c = clamp(c, 0.0, 1.0);
    if (m > 1.5 && m < 2.5) {                                   // cozy: warm highlights, cool violet shadows at night, a soft S-curve
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      vec3 warm = c * vec3(1.07, 0.99, 0.87), cool = c * vec3(0.76, 0.82, 1.08);
      c = mix(c, warm, 0.55 * (1.0 - night)); c = mix(c, mix(cool, warm * 0.85, smoothstep(0.35, 0.9, l)), night * 0.7);
      c = mix(vec3(l), c, 1.12); c = c * c * (3.0 - 2.0 * c) * 0.55 + c * 0.45;
    }
    if (m > 2.5) {                                              // crt: scanlines + a little colour fringe
      float sl = 0.86 + 0.14 * sin(uv.y * res.y * 3.14159 / 2.0 * 1.0);
      c.r = mix(c.r, texture2D(tx, uv + vec2(1.2 / res.x, 0.0)).r, 0.6); c.b = mix(c.b, texture2D(tx, uv - vec2(1.2 / res.x, 0.0)).b, 0.6);
      c *= sl; c *= 1.08;
    }
    c = mix(c, c * tint, tintAmt);                                // a world's mood
    vec2 q = v - 0.5; float vg = 1.0 - smoothstep(0.35, 0.85, length(q * vec2(1.0, 0.95))) * (m < 1.5 ? 0.18 : m < 2.5 ? 0.38 + 0.2 * night : 0.5); c *= vg;
    if (calm < 0.5) c += (fract(sin(dot(uv * res + time, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * (m > 1.5 ? 0.025 : 0.01);
    gl_FragColor = vec4(c, 1.0);
  }`;
  function sh(type, text) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function setup() {
    ov = document.createElement("canvas"); ov.id = "shade"; ov.setAttribute("aria-hidden", "true"); ov.style.cssText = "position:fixed;inset:0;width:100vw;height:100dvh;pointer-events:none;display:none;image-rendering:auto";
    src.parentNode.insertBefore(ov, src.nextSibling);
    gl = ov.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false }) || ov.getContext("experimental-webgl");
    if (!gl) throw new Error("no webgl");
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["tx", "res", "time", "night", "m", "calm", "tint", "tintAmt"]) U[n] = gl.getUniformLocation(prog, n);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U.tx, 0);
  }
  const nightAmt = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; return Math.max(ss(18, 21, h), 1 - ss(5, 7.5, h)) * (h >= 12 ? 1 : 1) * ((h >= 18 || h < 7.5) ? 1 : 0); };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (mode === "off" || document.hidden) return;
    const dt = now - last; last = now;
    if (dt > 45 && ++slow > 60 && frames > 120) { set("off", true); return; }       // too slow: switch the look off by itself
    if (dt <= 45 && slow > 0) slow -= 0.25;
    frames++;
    const w = src.width, h = src.height; if (!w || !h) return;
    if (ov.width !== w || ov.height !== h) { ov.width = w; ov.height = h; gl.viewport(0, 0, w, h); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); } catch (e) { return; }
    gl.uniform2f(U.res, w, h); gl.uniform1f(U.time, ((now - t0) / 1000) % 100); gl.uniform1f(U.night, api && api.night ? api.night() : nightAmt());
    gl.uniform1f(U.m, mode === "soft" ? 1 : mode === "cozy" ? 2 : 3); gl.uniform1f(U.calm, reduce ? 1 : 0);
    const wt = (api && api.world && WORLD_TINT[api.world()]) || null; gl.uniform3f(U.tint, wt ? wt[0] : 1, wt ? wt[1] : 1, wt ? wt[2] : 1); gl.uniform1f(U.tintAmt, wt ? wt[3] : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function set(m, auto) {
    if (!MODES.includes(m)) return; mode = m; slow = 0; frames = 0;
    if (ov) ov.style.display = m === "off" ? "none" : "block";
    try { localStorage.setItem("blipville-look", m); } catch (e) {}
    if (api && api.onChange) api.onChange(m, NAMES[m], !!auto);
  }
  window.BlipShade = {
    init(canvas, opts) {
      api = opts || {}; src = canvas;
      try { setup(); } catch (e) { api = null; return false; }
      let saved = null; try { saved = localStorage.getItem("blipville-look"); } catch (e) {}
      set(MODES.includes(saved) ? saved : "cozy"); raf = requestAnimationFrame(frame); return true;
    },
    cycle() { const i = MODES.indexOf(mode); set(MODES[(i + 1) % MODES.length]); },
    set, mode: () => mode, names: NAMES,
  };
})();
