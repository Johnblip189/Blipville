#!/usr/bin/env python3
"""Render the pilot to a video.  usage: python3 tools/pilot/make.py OUT.mp4 [still-times...]   (needs playwright for node, ffmpeg)"""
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
node = lambda *a: subprocess.run(["node", "-e", JS, os.path.join(here, "pilot.html")] + [str(x) for x in a], check=True, capture_output=a[0] == "info", text=True,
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
day = [72, 76, 79, 76, 81, 79, 76, 0, 74, 77, 81, 77, 79, 76, 72, 0]; night = [69, 0, 72, 76, 74, 0, 72, 0, 65, 0, 69, 72, 71, 0, 67, 0]
song(0, 34.3, day, [48, 48, 53, 55], 0.25, 0.09); song(34.7, 48.8, [60, 0, 64, 0, 67, 0, 64, 0], [36, 43], 0.5, 0.11)
song(49.2, 68.2, night, [45, 41, 43, 45], 0.42, 0.09); song(73, 83, day, [48, 53, 55, 48], 0.23, 0.09)
VOICE = {"Bun": 660, "Blip": 440, "Slime": 290, "Yeti": 150}
for start, _, who, text in info["LINES"]:
    for i, ch in enumerate(text):
        if ch.isalnum() and i % 2 == 0: tone(start + i * 0.045, 0.06, VOICE[who] * (1 + (ord(ch) % 5) * 0.045), 0.13, "square")
for t, kind in info["SFX"]:
    if kind == "hop": tone(t, 0.18, 260, 0.2, "sine", 620)
    elif kind == "slide": tone(t, 0.9, 500, 0.16, "sine", 200)
    elif kind == "gulp": tone(t, 0.14, 330, 0.3, "sine", 110); tone(t + 0.17, 0.2, 90, 0.3, "sine", 220)
    elif kind == "shake":
        for i in range(14): tone(t + i * 0.19, 0.08, 800, 0.1, "noise")
    elif kind in ("drop", "thud"): tone(t, 0.5, 900, 0.1, "sine", 250); tone(t + 0.55, 0.18, 120, 0.4 if kind == "thud" else 0.28, "sine", 50)
    elif kind == "step": tone(t, 0.25, 90, 0.35, "sine", 45)
    elif kind == "whoosh": tone(t, 1.2, 1, 0.07, "noise")
    elif kind == "plink": tone(t, 0.5, 1320, 0.22, "sine"); tone(t + 0.08, 0.7, 1760, 0.14, "sine")
    elif kind == "sad":
        for i, m in enumerate((67, 66, 65, 64)): tone(t + i * 0.34, 0.5 if i == 3 else 0.32, hz(m), 0.16, "tri")
    elif kind == "fall": tone(t, 1.15, 1500, 0.14, "sine", 300)
    elif kind == "bonk": tone(t, 0.22, 420, 0.35, "square", 130); tone(t, 0.06, 1, 0.25, "noise")
    elif kind == "sparkle":
        for i, m in enumerate((84, 88, 91, 96, 100)): tone(t + i * 0.09, 0.35, hz(m), 0.13, "sine")
    elif kind == "tada":
        for i, m in enumerate((72, 76, 79, 84)): tone(t + i * 0.14, 0.6, hz(m), 0.16, "square")
peak = max(abs(v) for v in mixbuf); wav = os.path.join(work, "pilot.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(array.array("h", [int(v / peak * 29000) for v in mixbuf]).tobytes())
silent = os.path.join(work, "pilot-silent.mp4"); node("video", silent, FPS)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", out], check=True)
print("done", out, os.path.getsize(out) // 1024, "KB")
