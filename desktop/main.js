// Blipville Frontiers: a small desktop shell around the web game.
// It opens the live site (always up to date). With no internet it opens the copy bundled inside the app (web/), served from blip://app/.
// Options:  --fullscreen   start in fullscreen (handy when launching from Steam)     F11 toggles fullscreen, Esc leaves it.
//           --smoke=DIR    CI test: open the bundled copy, take a screenshot into DIR and quit.
const { app, BrowserWindow, Menu, protocol, net, shell, session } = require("electron");
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");

const LIVE_FRONTIERS = "https://johnblip189.github.io/Blipville/go/frontiers/";
const LIVE_2D = "https://johnblip189.github.io/Blipville/go/index.html";
const WEB = path.join(__dirname, "web");
const THREE_CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav" };
const smokeArg = process.argv.find(a => a.startsWith("--smoke="));
const SMOKE = smokeArg ? smokeArg.slice(8) : null;

protocol.registerSchemesAsPrivileged([{ scheme: "blip", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

if (!app.requestSingleInstanceLock() && !SMOKE) app.quit();

let win = null;
const fileFor = (u) => {                                    // blip://app/frontiers/index.html -> web/frontiers/index.html (never outside web/)
  const rel = decodeURIComponent(new URL(u).pathname).replace(/^\/+/, "") || "frontiers/index.html";
  const full = path.normalize(path.join(WEB, rel));
  return full.startsWith(WEB + path.sep) && fs.existsSync(full) && fs.statSync(full).isFile() ? full : null;
};
const bundled = () => fs.existsSync(path.join(WEB, "frontiers", "index.html"));

function openFrontiers(offline) { win.loadURL(offline ? "blip://app/frontiers/index.html" : LIVE_FRONTIERS); }

function makeMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "Game", submenu: [
      { label: "Frontiers (3D)", click: () => openFrontiers(false) },
      { label: "Blipville (2D)", click: () => win.loadURL(LIVE_2D) },
      { label: "Offline copy of Frontiers", enabled: bundled(), click: () => openFrontiers(true) },
      { type: "separator" },
      { label: "Fullscreen", accelerator: "F11", click: () => win.setFullScreen(!win.isFullScreen()) },
      { label: "Reload", accelerator: "F5", click: () => win.reload() },
      { type: "separator" },
      { role: "quit" } ] }]));
}

function create() {
  win = new BrowserWindow({ width: 1280, height: 720, minWidth: 640, minHeight: 400, backgroundColor: "#140c26", title: "Blipville: New Frontiers", autoHideMenuBar: true,
    icon: path.join(__dirname, "build", "icon.png"), show: !SMOKE,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  makeMenu();
  win.setTitle("Blipville: New Frontiers");
  win.webContents.on("page-title-updated", e => e.preventDefault());
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!/^(blip:|https:\/\/johnblip189\.github\.io\/)/.test(url)) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  win.webContents.on("before-input-event", (e, i) => { if (i.type === "keyDown" && i.key === "Escape" && win.isFullScreen()) win.setFullScreen(false); });
  let failed = false;
  win.webContents.on("did-fail-load", (e, code, desc, url, isMain) => { if (isMain && !failed && bundled() && !url.startsWith("blip:") && code !== -3) { failed = true; openFrontiers(true); } });   // no internet: use the bundled copy
  if (process.argv.includes("--fullscreen")) win.setFullScreen(true);
  if (SMOKE) return smoke();
  openFrontiers(false);
}

async function smoke() {                                      // CI: prove the bundled game starts, draws and has its data
  fs.mkdirSync(SMOKE, { recursive: true });
  const errors = []; win.webContents.on("console-message", (e, level, msg) => { if (level >= 3) errors.push(msg.slice(0, 200)); });
  win.webContents.on("render-process-gone", (e, d) => errors.push("render process gone: " + d.reason));
  win.webContents.on("did-fail-load", (e, c, d, u) => errors.push(`load failed ${c} ${d} ${u}`));
  openFrontiers(true);
  await new Promise(r => setTimeout(r, 14000));
  let info = {};
  try { info = await win.webContents.executeJavaScript(`({ title: document.title, three: typeof THREE, nf: typeof window.__nf, kinds: Object.keys((window.BLIP_DATA||{}).kinds||{}).length, steel: !!((window.BLIP_DATA||{}).kinds||{})["Steel Wolf"], sparkling: Object.keys((window.BLIP_DATA||{}).sparklingOf||{}).length, canvases: document.querySelectorAll("canvas").length })`); } catch (e) { errors.push("eval: " + e.message); }
  try { const img = await win.webContents.capturePage(); fs.writeFileSync(path.join(SMOKE, "smoke.png"), img.toPNG()); } catch (e) { errors.push("capture: " + e.message); }
  const ok = info.three === "object" && info.nf === "object" && info.kinds > 500 && info.canvases > 0 && !errors.some(e => /load failed|render process/.test(e));
  fs.writeFileSync(path.join(SMOKE, "smoke.txt"), `${ok ? "SMOKE OK" : "SMOKE FAIL"}\n${JSON.stringify(info)}\nerrors: ${JSON.stringify(errors)}\n`);
  app.exit(ok ? 0 : 1);
}

app.whenReady().then(() => {
  protocol.handle("blip", async (req) => {
    const f = fileFor(req.url);
    if (!f) return new Response("not found", { status: 404 });
    if (path.basename(f) === "index.html" && f.includes(path.sep + "frontiers" + path.sep)) {   // offline: use the bundled three.js instead of the CDN
      const html = fs.readFileSync(f, "utf8").replace(THREE_CDN, "blip://app/vendor/three.min.js");
      return new Response(html, { headers: { "content-type": "text/html" } });
    }
    const res = await net.fetch(pathToFileURL(f).toString());
    return new Response(res.body, { status: 200, headers: { "content-type": MIME[path.extname(f).toLowerCase()] || "application/octet-stream" } });
  });
  create();
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) create(); });
});
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on("window-all-closed", () => app.quit());
