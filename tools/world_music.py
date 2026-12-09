"""🎵 Music for the six Worlds, in the same format as ARENA_MUSIC (blip.pyw). `python3 tools/world_music.py OUTDIR` renders WAVs to listen to."""
import sys, os, wave, array, math, struct

def fit(part, beats):
    """Repeat/trim a part so it lasts exactly `beats` beats."""
    out, t = [], 0.0
    while t < beats - 1e-9:
        for n, b in part:
            if t + b > beats + 1e-9:
                b = beats - t
            if b > 1e-9:
                out.append([n, b]); t += b
            if t >= beats - 1e-9:
                break
    return out

def arp(chords, pattern, beats_per=4):
    """Bass: for each chord (a list of notes) play the pattern of (index, beats) over its bar."""
    return [[c[i % len(c)], b] for c in chords for i, b in pattern]

def song(name, bpm, lead, low, mel, bass):
    total = sum(b for _, b in mel)
    return {"name": name, "bpm": bpm, "lead": lead, "low": low, "melody": mel, "bass": fit(bass, total)}

M = lambda s: [[n, float(b)] for n, b in (x.split(":") for x in s.split())]   # "E5:1 G5:.5 -:1"

WORLD_MUSIC = {
 # 🌱 slow, warm and leafy: G major, music-box lead
 "world-plant": song("Leafy Lullaby", 92, "bell", "tri",
   M("D5:1 G5:1 B5:1 A5:1  G5:2 E5:1 D5:1  E5:1 G5:1 A5:2  G5:3 -:1  "
     "D5:1 G5:1 B5:1 D6:1  C6:2 A5:1 F#5:1  G5:1 A5:1 B5:1 A5:1  G5:3 -:1  "
     "B5:1 B5:1 A5:1 G5:1  E5:2 G5:2  A5:1 A5:1 G5:1 F#5:1  D5:4  "
     "E5:1 G5:1 B5:1 D6:1  C6:1 B5:1 A5:2  G5:1 A5:1 F#5:1 D5:1  G5:4"),
   arp([["G2", "D3", "G3", "B3"], ["E2", "B2", "E3", "G3"], ["C3", "G3", "C4", "E3"], ["D3", "A3", "D4", "F#3"]] * 4, [(0, 1), (1, 1), (2, 1), (3, 1)])),
 # 🍩 bouncy sugar-rush polka: C major
 "world-sweets": song("Sugar Rush Polka", 138, "square", "tri",
   M("C6:.5 E6:.5 G6:1 E6:.5 C6:.5 G5:1  A5:.5 C6:.5 F6:1 E6:.5 D6:.5 C6:1  "
     "D6:.5 F6:.5 A6:1 G6:.5 F6:.5 E6:1  D6:1 G5:1 C6:2  "
     "C6:.5 E6:.5 G6:1 E6:.5 C6:.5 G5:1  A5:.5 C6:.5 F6:1 A6:.5 G6:.5 F6:1  "
     "E6:.5 D6:.5 C6:.5 D6:.5 E6:1 G6:1  C6:3 -:1  "
     "G6:1 G6:.5 A6:.5 G6:1 E6:1  F6:1 F6:.5 G6:.5 F6:1 D6:1  E6:.5 F6:.5 G6:.5 A6:.5 B6:1 G6:1  C7:3 -:1"),
   [[n, .5] for c in [("C3", "G3"), ("F2", "C3"), ("G2", "D3"), ("C3", "G3")] * 6 for n in c * 2]),
 # 🌊 slow, floaty tide: A minor-ish, triangle lead
 "world-ocean": song("Tidepool Drift", 70, "tri", "tri",
   M("E5:2 A5:2 G5:2 E5:2  D5:3 E5:1 C5:4  "
     "E5:2 B5:2 A5:2 G5:2  F5:3 G5:1 E5:4  "
     "A5:2 C6:2 B5:2 A5:2  G5:3 A5:1 F5:4  "
     "E5:2 G5:2 A5:2 B5:2  A5:8"),
   [[n, 4] for n in ["A2", "F2", "C3", "G2", "A2", "F2", "D3", "E2"] * 2]),
 # 🦕 a heavy stomping march: D minor, square lead
 "world-dino": song("Stomp in the Canopy", 108, "square", "tri",
   M("D5:1 -:.5 D5:.5 F5:1 A5:1  G5:1 F5:.5 E5:.5 D5:2  "
     "D5:1 -:.5 D5:.5 F5:1 A5:1  C6:1 A#5:.5 A5:.5 G5:2  "
     "A5:1 A5:.5 A5:.5 C6:1 D6:1  C6:1 A#5:.5 A5:.5 G5:2  "
     "F5:1 E5:.5 F5:.5 G5:1 A5:1  D5:3 -:1  "
     "D6:1 C6:1 A#5:1 A5:1  G5:1 A5:1 F5:2  E5:1 F5:1 G5:1 E5:1  D5:3 -:1"),
   [[n, b] for r in ["D2", "D2", "A#1", "C2", "D2", "D2", "F2", "C2"] * 2 for n, b in [(r, 1), (r, 1), ("-", 1), (r, 1)]]),
 # 🚀 a floating orbit: E lydian, music-box lead over a slow arpeggio
 "world-space": song("Orbit Lullaby", 80, "bell", "tri",
   M("B5:2 E6:1 F#6:1  G#6:2 F#6:2  E6:2 B5:1 C#6:1  D#6:4  "
     "B5:2 E6:1 F#6:1  G#6:2 A#5:2  B5:2 C#6:2  E6:4  "
     "F#6:2 G#6:1 A#6:1  B6:2 G#6:2  F#6:2 E6:1 D#6:1  E6:2 B5:2  "
     "G#5:2 B5:1 E6:1  D#6:2 C#6:2  B5:2 A#5:2  B5:4"),
   arp([["E3", "B3", "E4", "G#3"], ["C#3", "G#3", "C#4", "E3"], ["A2", "E3", "A3", "C#4"], ["B2", "F#3", "B3", "D#4"]] * 4, [(0, 1), (1, 1), (2, 1), (3, 1)])),
 # 🏺 mysterious desert: D phrygian-dominant, square lead over a drone
 "world-egypt": song("Sands of the Duat", 94, "square", "tri",
   M("D5:1 D#5:.5 F#5:.5 G5:1 A5:1  A#5:1 A5:1 G5:1 F#5:1  D#5:3 D5:1  -:2 D5:1 D#5:1  "
     "F#5:1 G5:.5 A5:.5 A#5:1 A5:1  G5:1 F#5:1 D#5:1 D5:1  D#5:1.5 F#5:.5 D5:2  -:4  "
     "A5:1 A#5:.5 C6:.5 D6:1 C6:1  A#5:1 A5:1 G5:1 F#5:1  G5:1 A5:1 A#5:1 A5:1  G5:2 F#5:2  "
     "D#5:1 F#5:1 G5:1 A5:1  A#5:1 A5:1 G5:1 F#5:1  D#5:2 D5:2  D5:4"),
   [[n, b] for r, f in [("D2", "A2")] * 12 + [("A#1", "F2"), ("C2", "G2"), ("D2", "A2"), ("D2", "A2")] for n, b in [(r, 1), (f, 1), (r, 1), (f, 1)]]),
}

def _hz(name):
    if name == "-": return 0.0
    names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    return 440.0 * 2 ** ((names.index(name[:-1]) + 12 * (int(name[-1]) + 1) - 69) / 12)

def render(s, rate=22050):
    """Same synth as blip.pyw's _music_wav, returned as a float list."""
    beat = 60 / s["bpm"]; total = int(rate * beat * sum(b for _, b in s["melody"])); mix = [0.0] * total
    def voice(part, shape, vol):
        pos = 0
        for note, beats in part:
            n, f = int(rate * beat * beats), _hz(note)
            if f:
                phase, step = 0.0, f / rate
                for i in range(min(n, total - pos)):
                    phase = (phase + step) % 1.0
                    if shape == "square": v = 1.0 if phase < 0.5 else -1.0; env = max(0.0, 1 - i / n * 0.6) * 0.5
                    elif shape == "bell": v = math.sin(2 * math.pi * phase) + 0.3 * math.sin(4 * math.pi * phase); env = math.exp(-5 * i / rate)
                    else: v = 4 * abs(phase - 0.5) - 1; env = 1.0
                    env *= min(1.0, i / 80, (n - i) / 300); mix[pos + i] += v * env * vol
            pos += n
    voice(s["melody"], s["lead"], 0.22); voice(s["bass"], s["low"], 0.18)
    return mix

def write_wav(path, mix, rate=22050):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(b"".join(struct.pack("<h", max(-32767, min(32767, int(x * 32767)))) for x in mix))

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); allmix = []
    for k, s in WORLD_MUSIC.items():
        m = render(s); write_wav(os.path.join(out, k + ".wav"), m)
        m2 = m + m                                   # two loops in the combined file
        allmix += m2 + [0.0] * 22050 * 2
        print(k, s["name"], round(len(m) / 22050, 1), "s", "bass beats ok" if abs(sum(b for _, b in s["bass"]) - sum(b for _, b in s["melody"])) < 1e-6 else "BASS LEN MISMATCH")
    write_wav(os.path.join(out, "all_worlds.wav"), allmix)
