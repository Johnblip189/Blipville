#!/usr/bin/env python3
"""Animated Night Shift poster with its own music.  usage: python3 tools/poster/video.py OUT.mp4  (needs playwright for node, ffmpeg)"""
import array, math, os, random, subprocess, sys, wave

here = os.path.dirname(os.path.abspath(__file__)); out = os.path.abspath(sys.argv[1]); FPS, END, SR = 24, 24, 22050
random.seed(5); buf = [0.0] * (SR * END)
def tone(t, dur, f, vol, shape="sine", f2=None, power=1.4):
    ph = 0.0; n = int(SR * dur); a = int(SR * t)
    for i in range(min(n, len(buf) - a)):
        k = i / n; ph += (f + ((f2 or f) - f) * k) / SR
        v = (1 if ph % 1 < 0.5 else -1) if shape == "square" else (4 * abs(ph % 1 - 0.5) - 1) if shape == "tri" else random.uniform(-1, 1) if shape == "noise" else math.sin(2 * math.pi * ph)
        buf[a + i] += v * vol * min(1, i / 200) * (1 - k) ** power
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
for m in (33, 33.15, 40): tone(0, END, hz(m), 0.07, power=0.3)                      # low drone
tune = [76, 0, 72, 69, 71, 0, 68, 0, 76, 0, 72, 69, 65, 64, 0, 0]                    # our own wind-up music box
t, i = 1.0, 0
while t < 15.0:
    m = tune[i % len(tune)]
    if m:
        for d, v in ((0, 0.12), (0.27, 0.045)): tone(t + d, 1.1, hz(m) * (1 + random.uniform(-0.006, 0.006)), v, "sine", power=2.5); tone(t + d, 0.4, hz(m + 19), v * 0.3, power=3)
    t += 0.42; i += 1
for at in (3, 6, 8.5, 11):                                                           # eyes on: thud + zap
    tone(at, 0.7, 110, 0.5, f2=35); tone(at, 0.35, 1, 0.12, "noise"); tone(at, 0.3, 300, 0.08, "square", 1200)
for k in range(8): tone(13 + k * 0.33, 0.05, 1800 - k % 2 * 500, 0.12, "square")     # tick tock while they look around
tone(14.0, 1.6, 200, 0.16, "tri", 900, 0.2)
for at, root in ((15.6, 45), (16.8, 41)):                                            # the sign slams on
    tone(at, 1.6, 150, 0.6, f2=30); tone(at, 0.5, 1, 0.22, "noise")
    for m in (root, root + 7, root + 12, root + 15): tone(at, 1.8, hz(m), 0.09, "square")
beat = 18.4
while beat < 22.8:
    tone(beat, 0.25, 130, 0.45, f2=40); tone(beat + 0.25, 0.08, 1, 0.1, "noise")
    for j, m in enumerate((57, 64, 60, 64)): tone(beat + j * 0.125, 0.14, hz(m), 0.09, "square")
    beat += 0.5
peak = max(map(abs, buf)); wav = out + ".wav"
with wave.open(wav, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(array.array("h", [int(v / peak * 29000 * min(1, (len(buf) - i) / SR)) for i, v in enumerate(buf)]).tobytes())
JS = r"""
const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [page,wav,out,fps,end]=process.argv.slice(1);const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1600,height:900}});
p.on('pageerror',e=>{console.error('ERR',e.message);process.exit(1)});await p.goto('file://'+page);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-i','-','-i',wav,'-vf','scale=1280:720','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',out],{stdio:['pipe','inherit','inherit']});
const n=end*fps;for(let i=0;i<n;i+=12){const batch=await p.evaluate(([i,n,fps])=>{const a=[];for(let k=i;k<Math.min(i+12,n);k++){draw(k/fps);a.push(c.toDataURL('image/jpeg',0.93).slice(23));}return a;},[i,n,+fps]);
 for(const d of batch)if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();})();
"""
subprocess.run(["node", "-e", JS, os.path.join(here, "night.html"), wav, out, str(FPS), str(END)], check=True, env={**os.environ, "NODE_PATH": subprocess.check_output(["npm", "root", "-g"], text=True).strip()})
os.remove(wav); print("done", os.path.getsize(out) // 1024, "KB")
