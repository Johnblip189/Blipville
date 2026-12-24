#!/usr/bin/env python3
"""Render The Night Shift movie, Part 1.  usage: python3 tools/nightmovie/make.py OUT.mp4 [still-times...]   (needs playwright for node, ffmpeg)"""
import array, base64, json, math, os, random, subprocess, sys, wave

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.abspath(sys.argv[1]); work = os.path.dirname(out); FPS = 24
JS = r"""
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
(async()=>{const [page,mode,out,fps,...times]=process.argv.slice(1);const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:960,height:640}});
p.on('pageerror',e=>{console.error('ERR',e.message);process.exit(1)});await p.goto('file://'+page);
const info=await p.evaluate(()=>({LINES,SFX,END,MOODS}));
if(mode==='info'){console.log(JSON.stringify(info));}
else if(mode==='stills'){for(const t of times){await p.evaluate(t=>draw(t),+t);await p.screenshot({path:out+'-'+t+'.png'});}}
else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','20',out],{stdio:['pipe','inherit','inherit']});
 const n=Math.round(info.END*fps);for(let i=0;i<n;i+=24){const batch=await p.evaluate(([i,n,fps])=>{const a=[];for(let k=i;k<Math.min(i+24,n);k++){draw(k/fps);a.push(c.toDataURL('image/png').slice(22));}return a;},[i,n,+fps]);
  for(const d of batch)if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));}
await b.close();})();
"""
node = lambda *a: subprocess.run(["node", "-e", JS, os.path.join(here, "movie.html")] + [str(x) for x in a], check=True, capture_output=a[0] == "info", text=True,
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
tune_box = [76, 0, 72, 69, 71, 0, 68, 0, 76, 0, 72, 69, 65, 64, 0, 0]                 # all our own tunes
tune_warm = [72, 76, 79, 76, 81, 79, 76, 0, 74, 77, 81, 77, 79, 76, 72, 0]
tune_sad = [69, 0, 72, 0, 76, 0, 74, 0, 65, 0, 69, 0, 71, 0, 68, 0]
tune_show = [72, 72, 76, 79, 81, 79, 76, 79, 77, 77, 81, 84, 83, 79, 74, 79]
for a0, a1, mood in info["MOODS"]:
    t, i = a0 + 0.2, 0
    while t < a1 - 0.6:
        if mood == "box":
            m = tune_box[i % 16]
            if m: tone(t, 1.0, hz(m), 0.09, "sine"); tone(t + 0.26, 0.6, hz(m), 0.03, "sine")
            t += 0.44
        elif mood == "warm":
            m = tune_warm[i % 16]
            if m: tone(t, 0.26, hz(m), 0.07, "tri")
            if i % 4 == 0: tone(t, 0.9, hz((48, 53, 55, 48)[(i // 4) % 4]), 0.08, "tri")
            t += 0.27
        elif mood == "sad":
            m = tune_sad[i % 16]
            if m: tone(t, 1.3, hz(m), 0.08, "sine")
            if i % 4 == 0: tone(t, 2.2, hz((45, 41, 43, 40)[(i // 4) % 4]), 0.07, "tri")
            t += 0.55
        elif mood == "creep":
            tone(t, 0.3, hz(33), 0.15, "tri"); tone(t + 0.34, 0.25, hz(33), 0.08, "tri")
            if i % 6 == 3: tone(t + 0.5, 1.4, hz(68 + (i // 6) % 3), 0.035, "sine")
            t += 1.15
        elif mood == "show":
            tone(t, 0.16, hz(tune_show[i % 16]), 0.055, "square")
            if i % 2 == 0: tone(t, 0.2, 130, 0.25, "sine", 45); tone(t, 0.3, hz((48, 48, 53, 55)[(i // 8) % 4]), 0.08, "tri")
            else: tone(t, 0.06, 1, 0.05, "noise")
            t += 0.2
        else: break
        i += 1
VOICE = {"Bear": 150, "Bunny": 620, "Hen": 430, "Fox": 340, "All": 150, "Bun": 700, "Blip": 480, "Slime": 260, "Yeti": 110, "Manager": 210}
for start, _, who, text in info["LINES"]:
    for i, ch in enumerate(text):
        if ch.isalnum() and i % 2 == 0:
            f = VOICE[who] * (1 + (ord(ch) % 5) * 0.03)
            for m in ((1, 2.3, 4.1) if who == "All" else (1,)): tone(start + i * 0.04, 0.06, f * m, 0.11, "square")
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
    elif kind == "ring":
        for k in range(16): tone(t + k * 0.05, 0.05, 1300 + (k % 2) * 300, 0.12, "square")
    elif kind == "click": tone(t, 0.08, 200, 0.3, "square", 80)
    elif kind == "door": tone(t, 0.3, 160, 0.4, "sine", 60); tone(t + 0.25, 0.1, 1, 0.2, "noise")
    elif kind == "step": tone(t, 0.2, 110, 0.4, "sine", 50); tone(t + 0.9, 0.2, 110, 0.4, "sine", 50)
    elif kind == "cheer":
        for k in range(30): tone(t + k * 0.05, 0.35, 1, 0.05 + 0.02 * (k % 3), "noise"); tone(t + k * 0.07, 0.12, 500 + (k * 137) % 700, 0.02, "tri")
    elif kind == "clap":
        for k in range(3): tone(t + k * 0.5, 0.09, 1, 0.3, "noise")
    elif kind == "truck": tone(t, 2.8, 60, 0.3, "square", 110)
    elif kind == "tick": tone(t, 0.07, 1700, 0.3, "square"); tone(t + 0.4, 0.07, 1200, 0.2, "square")
peak = max(abs(v) for v in mixbuf); wav = os.path.join(work, "movie.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(array.array("h", [int(v / peak * 29000) for v in mixbuf]).tobytes())
silent = os.path.join(work, "movie-silent.mp4"); node("video", silent, FPS)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "-shortest", out], check=True)
print("done", out, os.path.getsize(out) // 1024, "KB")
