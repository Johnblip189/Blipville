#!/usr/bin/env python3
"""Render The Night Shift, Part 1.  usage: python3 tools/nightshift/make.py OUT.mp4 [still-times...]   (needs playwright for node, ffmpeg)"""
import array, base64, json, math, os, random, subprocess, sys, wave

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.abspath(sys.argv[1]); work = os.path.dirname(out); FPS = 24
JS = r"""
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
(async()=>{const [page,mode,out,fps,...times]=process.argv.slice(1);const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:960,height:540}});
p.on('pageerror',e=>{console.error('ERR',e.message);process.exit(1)});await p.goto('file://'+page);
const info=await p.evaluate(()=>({LINES,SFX,END}));
if(mode==='info'){console.log(JSON.stringify(info));}
else if(mode==='stills'){for(const t of times){await p.evaluate(t=>draw(t),+t);await p.screenshot({path:out+'-'+t+'.png'});}}
else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','20',out],{stdio:['pipe','inherit','inherit']});
 const n=Math.round(info.END*fps);for(let i=0;i<n;i+=24){const batch=await p.evaluate(([i,n,fps])=>{const a=[];for(let k=i;k<Math.min(i+24,n);k++){draw(k/fps);a.push(c.toDataURL('image/png').slice(22));}return a;},[i,n,+fps]);
  for(const d of batch)if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));}
await b.close();})();
"""
node = lambda *a: subprocess.run(["node", "-e", JS, os.path.join(here, "part1.html")] + [str(x) for x in a], check=True, capture_output=a[0] == "info", text=True,
                                 env={**os.environ, "NODE_PATH": subprocess.check_output(["npm", "root", "-g"], text=True).strip()})
if len(sys.argv) > 2:
    node("stills", out, FPS, *sys.argv[2:]); sys.exit()
info = json.loads(node("info").stdout)

# ---------- sound: a little chiptune, a voice beep per letter, and effects ----------
SR = 22050; END = info["END"]; mixbuf = [0.0] * int(SR * END)
def tone(t, dur, f, vol, shape="square", f2=None):
    ph = 0.0; n = int(SR * dur); a = int(SR * t)
    for i in range(n):
        if a + i >= len(mixbuf): break
        k = i / n; fr = f + ((f2 or f) - f) * k; ph += fr / SR
        v = (1 if ph % 1 < 0.5 else -1) if shape == "square" else (4 * abs(ph % 1 - 0.5) - 1) if shape == "tri" else random.uniform(-1, 1) if shape == "noise" else math.sin(2 * math.pi * ph)
        env = min(1, i / 80) * (1 - k) ** 1.3
        mixbuf[a + i] += v * env * vol
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def song(start, stop, notes, bass, beat, vol):
    i = 0; t = start
    while t < stop - beat:
        if notes[i % len(notes)]: tone(t, beat * 0.9, hz(notes[i % len(notes)]), vol, "tri")
        if i % 2 == 0: tone(t, beat * 1.7, hz(bass[(i // 2) % len(bass)]), vol * 0.9, "tri")
        i += 1; t += beat
for m in (33, 33.15, 40): tone(0, END - 1, hz(m), 0.05, "sine")                        # a low hum under everything
box = [76, 0, 72, 69, 71, 0, 68, 0, 76, 0, 72, 69, 65, 64, 0, 0]                        # our own wind-up music box
def song(start, stop, beat, vol, up=0):
    i = 0; t = start
    while t < stop:
        if box[i % len(box)]: tone(t, 1.0, hz(box[i % len(box)] + up), vol, "sine"); tone(t + 0.26, 0.7, hz(box[i % len(box)] + up), vol * 0.35, "sine")
        i += 1; t += beat
song(0.5, 11.5, 0.42, 0.13); song(36, 40, 0.5, 0.06, -5); song(59, 64, 0.55, 0.09, -3); song(86, 91, 0.5, 0.07, -7); song(133.5, 138, 0.34, 0.13)
for a0, a1 in ((17, 28), (44, 57), (69, 84), (100, 116)):                                # creeping pulse during the scenes
    t = a0
    while t < a1: tone(t, 0.3, hz(33), 0.16, "tri"); tone(t + 0.34, 0.25, hz(33), 0.09, "tri"); t += 1.15
VOICE = {"Bear": 150, "Bunny": 620, "Hen": 430, "Fox": 340, "All": 150}
for start, _, who, text in info["LINES"]:
    for i, ch in enumerate(text):
        if ch.isalnum() and i % 2 == 0:
            f = VOICE[who] * (1 + (ord(ch) % 5) * 0.03)
            for m in ((1, 2.3, 4.1) if who == "All" else (1,)): tone(start + i * 0.045, 0.06, f * m, 0.11, "square")
for t, kind in info["SFX"]:
    if kind == "boom": tone(t, 1.8, 90, 0.5, "sine", 30); tone(t, 0.4, 1, 0.12, "noise")
    elif kind == "card": tone(t, 1.6, 130, 0.45, "sine", 40); tone(t, 1.4, hz(45), 0.07, "square"); tone(t, 1.4, hz(51), 0.07, "square")
    elif kind == "power": tone(t, 1.1, 700, 0.16, "square", 40)
    elif kind == "thud": tone(t, 0.6, 120, 0.55, "sine", 35); tone(t, 0.12, 1, 0.18, "noise")
    elif kind == "bell":
        for k in range(4):
            for m, v in ((52, 0.2), (59, 0.09), (64, 0.05)): tone(t + k * 0.42, 0.9, hz(m), v, "sine")
    elif kind == "static": tone(t, 0.5, 1, 0.14, "noise")
    elif kind == "scrape":
        for k in range(16): tone(t + k * 0.09, 0.08, 1, 0.07 + 0.05 * (k % 3), "noise"); tone(t + k * 0.09, 0.08, 1400 - k * 40, 0.03, "square")
    elif kind == "run":
        for k in range(9): tone(t + k * 0.13, 0.1, 180, 0.3, "sine", 70)
    elif kind == "creak": tone(t, 0.9, 190, 0.12, "square", 320)
    elif kind == "paper": tone(t, 0.35, 1, 0.09, "noise")
    elif kind == "hum": tone(t, 5.0, 110, 0.14, "tri", 118); tone(t, 5.0, 165, 0.08, "sine", 158)
    elif kind == "rip": tone(t, 0.3, 1, 0.2, "noise"); tone(t, 0.3, 500, 0.08, "square", 1500)
    elif kind == "stop": tone(t, 1.2, 320, 0.2, "tri", 40)
    elif kind == "wind":
        for k in range(12): tone(t + k * 0.07, 0.04, 2200 + k * 80, 0.1, "square")
    elif kind == "tick": tone(t, 0.07, 1700, 0.3, "square"); tone(t + 0.4, 0.07, 1200, 0.2, "square")
peak = max(abs(v) for v in mixbuf); wav = os.path.join(work, "part1.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(array.array("h", [int(v / peak * 29000) for v in mixbuf]).tobytes())
silent = os.path.join(work, "part1-silent.mp4"); node("video", silent, FPS)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", out], check=True)
print("done", out, os.path.getsize(out) // 1024, "KB")
