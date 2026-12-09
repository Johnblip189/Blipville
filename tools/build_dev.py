#!/usr/bin/env python3
"""Build go/dev/index.html: the CURRENT go/ app, encrypted, behind a passphrase lock screen.

Why: the website is public static hosting, so an unreleased feature can't just be hidden. Here the unreleased game is AES-256-GCM
encrypted (key = PBKDF2-SHA256 of your passphrase) and only decrypts in your browser. Nothing readable is on the site.
The dev build keeps its own save (prefixed storage, no service worker) and time-shifts the clock to after the Dec 9 drop.

   python3 tools/build_dev.py "your passphrase"      (or set BLIP_DEV_PASS)
"""
import base64, os, re, sys, json
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GO = os.path.join(ROOT, "go")
ARC = os.path.join(ROOT, "arcade", "arcade.js")      # optional dev-only module (kept out of git, like vr/)
ITER = 250_000

def rd(n): return open(os.path.join(GO, n), encoding="utf-8").read()
def js(n):
    t = open(os.path.join(ROOT, "tools", "dev_data.js"), encoding="utf-8").read() if n == "data.js" and os.path.exists(os.path.join(ROOT, "tools", "dev_data.js")) else rd(n)
    if n == "app.js":                                   # the dev build has EVERYTHING unlocked: every Blip, skin and secret
        assert "const isUnlocked = (k) => PARKED.has(k) ? false : SECRET.has(k)" in t
        t = t.replace("const isUnlocked = (k) => PARKED.has(k) ? false : SECRET.has(k)", "const isUnlocked = (k) => PARKED.has(k) ? false : true || SECRET.has(k)", 1)       # parked Blips stay parked (open the dev page with ?full=1 to see everything)
        seed = """{ const U = (f, v) => { save[f] = Array.from(new Set([...(save[f] || []), ...v])); }, G = D.groups || {};      // DEV: give the save everything
          U("worlds", (D.worlds || []).map((w) => w.name)); U("hatsOwned", Object.keys(D.hats || {})); U("ghosts", G.ghosts || []); U("legends", G.legends || []); U("kaiju", G.kaiju || []);
          U("cryptids", G.cryptids || []); U("gifts", G.gifts || []); U("gizmos", G.gizmos || []); U("hatched", G.rare || []); U("gods", D.egyptGods || []); U("badDreams", Object.keys(D.badDreams || {}));
          U("eventKinds", G.eventKinds || []); U("merchKinds", Object.keys(D.kinds)); if (typeof NEXUS !== "undefined") U("apexNexusCores", Object.keys(NEXUS));
          U("skins", Object.entries(D.kinds).flatMap(([k, v]) => (v.colors || []).map((c) => k + ":" + c.name))); save.nightsWon = Math.max(save.nightsWon || 0, 99); save.hearts = Math.max(save.hearts || 0, 99999); }
        """
        arena_off = 'if (!(D.features || {}).arena) $("arenaBtn").hidden = true;'
        assert arena_off in t
        t = t.replace(arena_off, "/* DEV: the parked Arena is on */", 1)
        anchor = "  const EVENTK = new Set(D.groups.eventKinds || []);"
        assert anchor in t
        t = t.replace(anchor, "  " + seed + anchor.lstrip(), 1)
    return t.replace("</script", "<\\/script").replace("localStorage", "__ls").replace('"serviceWorker" in navigator', "false")

def assemble():
    h = rd("index.html")
    h = re.sub(r'<link rel="manifest"[^>]*>', "", h)
    h = re.sub(r'<link rel="stylesheet" href="style.css[^"]*">', lambda m: "<style>" + rd("style.css") + "</style>", h)
    shim = """<script>
(function(){var P='blipvilleDEV:',s=window.localStorage;window.__ls={getItem:function(k){return s.getItem(P+k)},setItem:function(k,v){s.setItem(P+k,v)},removeItem:function(k){s.removeItem(P+k)},key:function(i){return null},get length(){return 0}};
var T=Date.parse('2026-12-09T20:00:00Z'),R=Date,now=R.now(),days=T>now?Math.ceil((T-now)/864e5):0,off=days*864e5;      // whole days, so the clock hour stays the same
window.__devShift=days;window.__BLIP_DEV=true;if(off){window.Date=class extends R{constructor(){if(arguments.length)super(...arguments);else super(R.now()+off)}static now(){return R.now()+off}}}
})();</script>
<div style="position:fixed;left:0;right:0;top:0;z-index:99999;background:#7a2aa8;color:#fff;font:800 11px system-ui;text-align:center;padding:2px;pointer-events:none">DEV BUILD · own save · clock +<span id="devd"></span> days</div>
<button onclick="blipvilleGo.moon.open()" style="position:fixed;right:6px;top:22px;z-index:99999;border:0;border-radius:10px;padding:6px 10px;background:#ffd23a;font:800 14px system-ui">🌙</button>
<script>document.addEventListener('DOMContentLoaded',function(){var e=document.getElementById('devd');if(e)e.textContent=window.__devShift})</script>"""
    h = h.replace("<head>", '<head><base href="../">', 1)
    h = re.sub(r'<script src="([^"?]+)[^"]*"></script>', lambda m: (shim if m.group(1) == "data.js" else "") + (("<script>" + open(ARC, encoding="utf-8").read().replace("</script", "<\\/script").replace("localStorage", "__ls") + "</script>") if m.group(1) == "app.js" and os.path.exists(ARC) else "") + "<script>" + js(m.group(1)) + "</script>" + ('<script>try{__ls.setItem("blipville-creator",BLIP_DATA.creator.hash)}catch(e){}</script>' if m.group(1) == "data.js" else ""), h)
    return h

LOCK = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Blipville dev</title>
<style>html,body{margin:0;height:100%;background:#14091f;color:#f4e8ff;font-family:system-ui,sans-serif}
body{display:flex;align-items:center;justify-content:center}form{background:#2a1740;border-radius:16px;padding:22px;width:min(320px,86vw);text-align:center}
input{width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:0;margin:12px 0;font-size:16px}button{border:0;border-radius:10px;padding:11px 18px;background:#ff8ac0;color:#3a0a28;font:800 15px system-ui}#m{min-height:1.3em;font-size:13px;color:#ffb0c8}</style></head>
<body><form id="f"><div style="font-size:34px">🔒</div><b>Blipville dev</b><input id="p" type="password" placeholder="passphrase" autocomplete="off" autofocus><label style="display:block;font-size:13px;margin-bottom:10px"><input id="r" type="checkbox" checked style="width:auto;margin:0 6px 0 0;vertical-align:middle">stay unlocked on this device</label><button>Unlock</button><div id="m"></div></form>
<script>
const B=__PAYLOAD__;
const d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(pass){const km=await crypto.subtle.importKey("raw",new TextEncoder().encode(pass),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:d(B.s),iterations:B.i,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"]);
 const buf=await crypto.subtle.decrypt({name:"AES-GCM",iv:d(B.v)},key,d(B.c));return new TextDecoder().decode(buf)}
async function go(pass){try{const html=await unlock(pass);try{if(document.getElementById("r").checked)localStorage.setItem("devpass",pass)}catch(e){}document.open();document.write(html);document.close()}catch(e){document.getElementById("m").textContent="nope. try again.";try{localStorage.removeItem("devpass")}catch(e){}}}
document.getElementById("f").onsubmit=e=>{e.preventDefault();document.getElementById("m").textContent="...";go(document.getElementById("p").value)};
try{const s=localStorage.getItem("devpass");if(s)go(s)}catch(e){}
</script></body></html>"""

LOCK_VR = LOCK.split("<script>")[0] + """<script>
const B=__PAYLOAD__;
const d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function unlock(pass){const km=await crypto.subtle.importKey("raw",new TextEncoder().encode(pass),"PBKDF2",false,["deriveKey"]);
 const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:d(B.s),iterations:B.i,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"]);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:d(B.v)},key,d(B.c))))}
async function go(pass){try{const P=await unlock(pass);try{if(document.getElementById("r").checked)localStorage.setItem("devpass",pass)}catch(e){}
 const url=t=>URL.createObjectURL(new Blob([t],{type:"text/javascript"}));
 const map={imports:{three:url(P.three),vrbutton:url(P.vrbutton)}};
 const html=P.html.replace("<head>",'<head><script type="importmap">'+JSON.stringify(map)+'<\\/script>');
 document.open();document.write(html);document.close()}catch(e){document.getElementById("m").textContent="nope. try again.";try{localStorage.removeItem("devpass")}catch(e){}}}
document.getElementById("f").onsubmit=e=>{e.preventDefault();document.getElementById("m").textContent="...";go(document.getElementById("p").value)};
try{const s=localStorage.getItem("devpass");if(s)go(s)}catch(e){}
</script></body></html>"""

def build_vr(pw):
    V = os.path.join(ROOT, "vr")
    r = lambda n: open(os.path.join(V, n), encoding="utf-8").read()
    html = r("index.html").replace("from './three.module.js'", "from 'three'").replace("from './jsm/VRButton.js'", "from 'vrbutton'")
    html = html.replace('await (await fetch("blips.json")).json()', "JSON.parse(" + json.dumps(r("blips.json")) + ")")
    payload = json.dumps({"html": html, "three": r("three.module.js"), "vrbutton": r("VRButton.js")}).encode()
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(pw.encode())
    ct = AESGCM(key).encrypt(iv, payload, None)
    b64 = lambda b: base64.b64encode(b).decode()
    out = os.path.join(GO, "dev", "vr"); os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "index.html"), "w").write(LOCK_VR.replace("__PAYLOAD__", json.dumps({"s": b64(salt), "v": b64(iv), "i": ITER, "c": b64(ct)})))
    print(f"go/dev/vr/index.html written ({len(ct)//1024} KB encrypted)")

def main():
    pw = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("BLIP_DEV_PASS")
    if not pw: sys.exit("usage: build_dev.py PASSPHRASE")
    html = assemble().encode("utf-8")
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITER).derive(pw.encode())
    ct = AESGCM(key).encrypt(iv, html, None)
    b64 = lambda b: base64.b64encode(b).decode()
    out = os.path.join(GO, "dev"); os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "index.html"), "w").write(LOCK.replace("__PAYLOAD__", json.dumps({"s": b64(salt), "v": b64(iv), "i": ITER, "c": b64(ct)})))
    print(f"go/dev/index.html written ({len(ct)//1024} KB encrypted)")
    if os.path.isdir(os.path.join(ROOT, "vr")): build_vr(pw)

if __name__ == "__main__": main()
