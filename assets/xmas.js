/* 🎄 Christmas spirit for the Blipville website. It switches itself on from Dec 1 to Jan 6 (the visitor's own date) and is off the rest of the year.
   Add `?xmas=1` to a page's address to preview it out of season, `?xmas=0` to turn it off. Pages: index.html, updates/, go/wiki/. */
(() => {
  const d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate(), q = new URLSearchParams(location.search).get("xmas");
  const season = md >= 1201 || md <= 106;
  if (q === "0" || (!season && q !== "1")) return;
  const base = (document.currentScript && document.currentScript.src || "").replace(/assets\/xmas\.js.*$/, "");
  const css = document.createElement("style");
  css.textContent = `
    #xlights{position:fixed;left:0;right:0;top:0;height:14px;z-index:50;pointer-events:none;background:repeating-linear-gradient(90deg,#ff4646 0 8px,transparent 8px 40px,#ffd65a 40px 48px,transparent 48px 80px,#5adc78 80px 88px,transparent 88px 120px,#5aaaff 120px 128px,transparent 128px 160px);opacity:.95;box-shadow:0 2px 0 #26203a;animation:xl 1.6s steps(2) infinite}
    @keyframes xl{50%{opacity:.45}}
    #xsnow{position:fixed;inset:0;width:100%;height:100%;z-index:40;pointer-events:none}
    .xbar{display:block;margin:6px auto 10px;max-width:560px;padding:8px 16px;border-radius:14px;text-align:center;font-weight:800;text-decoration:none;color:#fff;background:linear-gradient(90deg,#b8283a,#1f8a4c);border:2px solid #ffd65a;box-shadow:0 0 18px rgba(255,214,90,.35)}
    .xbar small{display:block;font-weight:600;opacity:.9}
    .xfoot{text-align:center;margin:14px 0 0;color:#ffd65a;font-weight:700}`;
  document.head.appendChild(css);
  const lights = document.createElement("div"); lights.id = "xlights"; document.body.appendChild(lights);
  // the banner picture gets its Christmas version
  const hb = document.getElementById("heroBanner"); if (hb) hb.src = hb.getAttribute("src").replace("banner.png", "banner-christmas.png");
  // a little Christmas Pass bar under the title (main page only)
  const tag = document.querySelector(".hero h1");   // right under the title
  if (tag) { const a = document.createElement("a"); a.className = "xbar"; a.href = base + "go/"; a.innerHTML = "🎄 The Christmas Pass is on!<small>Six new Christmas Blips to earn · until Jan 14 · play free in your browser</small>"; tag.after(a); }
  const foot = document.querySelector("footer"); if (foot) { const f = document.createElement("p"); f.className = "xfoot"; f.textContent = "🎄 Merry Christmas from the Blipville team! 🎁"; foot.before(f); }
  // pixel snow (a few squares drifting down; paused when the tab is hidden; none if the visitor asked for less motion)
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas"); cv.id = "xsnow"; document.body.appendChild(cv);
  const g = cv.getContext("2d"); let W = 0, H = 0, flakes = [], raf = 0;
  const fit = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; const n = Math.min(90, Math.round(W / 14)); while (flakes.length < n) flakes.push({ x: Math.random() * W, y: Math.random() * H, s: [2, 2, 3, 4][Math.random() * 4 | 0], v: 0.4 + Math.random() * 0.9, p: Math.random() * 6.28 }); flakes.length = n; };
  fit(); addEventListener("resize", fit);
  const tick = () => { g.clearRect(0, 0, W, H); for (const f of flakes) { f.y += f.v; f.p += 0.02; f.x += Math.sin(f.p) * 0.4; if (f.y > H) { f.y = -4; f.x = Math.random() * W; } g.fillStyle = f.s > 2 ? "#ffffff" : "#d6e6ff"; g.fillRect(f.x | 0, f.y | 0, f.s, f.s); } raf = requestAnimationFrame(tick); };
  tick(); document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) tick(); });
})();
