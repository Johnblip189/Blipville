#!/usr/bin/env python3
"""Desktop: the five Nexus Blips (click a Core to get it + its Blip; no trials yet) and the Owner's Mirrorshade. Idempotent."""
import json, os
p = "blip.pyw"
s = open(p, encoding="utf-8").read()
ART = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "nexus_art.json")))
STAT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "statues.json")))[7]
LINES = {"obsidian": ["*wings click open*", "Nexus online… mostly", "i'm the first Core. i'm kind of a big deal", "*polishes talons*"],
         "crimson": ["*hood flares, vents glow*", "running warm. as usual", "ssss-ystems nominal", "don't poke the Core"],
         "cobalt": ["*glides silently*", "tide levels: nominal", "wing span: excellent", "bzzzt… hello"],
         "amber": ["*clamps open and shut*", "sandstorm protocol: standby", "my tail is a cannon. don't worry about it", "armor integrity 100%"],
         "emerald": ["*sniffs, steam from the nostrils*", "i'm a very serious dragon", "canopy scan: all clear", "*vents crackle*"]}
TYPES = {"obsidian": "cosmic", "crimson": "spark", "cobalt": "splash", "amber": "stone", "emerald": "sprout"}


def strip(block_start):
    global s
    a = s.find(block_start)
    if a >= 0:
        e = s.find("# <<<", a)
        e = s.find("\n", e) + 1
        s = s[:a] + s[e:].lstrip("\n")


for name in ("NEXUS", "NEXUS TYPE", "NEXUS STATS", "OWNER MIRRORSHADE", "NEXUS WINDOW"):
    strip(f"# >>> {name} ")

# --- data
ents = {}
for cid, a in ART.items():
    pal = {k: v for k, v in a["pal"].items() if k != "name"}
    ents[a["name"]] = {"eyes": 5, "move": "walk", "speed": 1.0, "mouth": False, "lines": LINES[cid], "body": a["body"], "colors": [{"name": "Core", **pal, "e": pal.get("e", "#ffd23a")}]}
nexus = "# >>> NEXUS (written by tools/nexus_apply.py: the five Nexus Blips; each wakes when you take its Core)\nNEXUS_ID = " + repr({a["name"]: cid for cid, a in ART.items()}) + \
    "\nNEXUS_NAME = {v: k for k, v in NEXUS_ID.items()}\nNEXUS_KINDS = list(NEXUS_ID)\nNEW_ANIMALS.update(" + repr(ents) + ")\nTAB_GROUPS.append(('Nexus ⚡', list(NEXUS_ID)))\n# <<< NEXUS\n"
mk = "PROWL_KINDS = list(PROWL)"
assert mk in s
s = s.replace(mk, nexus + mk, 1)

# types
tail = "# <<< ELEMENTALS TYPE\n"
assert tail in s
s = s.replace(tail, tail + "# >>> NEXUS TYPE (written by tools/nexus_apply.py)\n" + "".join(f"_NEW_TYPES.setdefault({TYPES[c]!r}, set()).add({a['name']!r})\n" for c, a in ART.items()) + "# <<< NEXUS TYPE\n", 1)

# stats
tail = "# <<< DODOOM STATS\n"
assert tail in s
st = ("# >>> NEXUS STATS (written by tools/nexus_apply.py)\nfor _nk, _nt in " + repr({a["name"]: TYPES[c] for c, a in ART.items()}) + ".items():\n"
      "    if _nk in ARENA_STATS:\n        ARENA_STATS[_nk].update({\"type\": _nt, \"hp\": 140, \"atk\": 24, \"spd\": 12, \"move\": \"Core Strike\"})\n"
      "        ARENA_STATS[_nk][\"moves\"] = [{\"name\": \"Core Strike\", \"type\": _nt, \"power\": 1.3, \"acc\": 1.0}, {\"name\": \"Nexus Dash\", \"type\": _nt, \"power\": 0.8, \"acc\": 1.0, \"fast\": True},\n"
      "                                    {\"name\": \"Core Burst\", \"type\": _nt, \"power\": 1.9, \"acc\": 0.75}, {\"name\": \"Snack\", \"type\": \"\", \"power\": 0, \"acc\": 1.0, \"heal\": SNACK_HEAL}]\n# <<< NEXUS STATS\n")
s = s.replace(tail, tail + st, 1)

# --- Owner's Mirrorshade (creator-only)
col = dict(STAT["col"]); col.update({"A": "#5a1020", "B": "#0a0510", "L": "#4a2038", "name": "Mirror"})
gold = {**col, "name": "Owner", "a": "#ffd23a", "w": "#c8901a", "v": "#fff0a0", "y": "#ffd23a", "A": "#8a6a10", "e": "#fff0a0"}
body = [r for r in STAT["body"]]
om = {"eyes": 8, "move": "walk", "speed": 1.0, "mouth": False, "body": body, "colors": [gold, col],
      "lines": ["…", "*one red eye blinks, slowly*", "the owner's reflection. don't stare.", "i see what the Blipmaker sees", "mirror, mirror. who owns the town?"]}
mk = "CREATOR_KINDS = list(CREATOR)"
assert mk in s
s = s.replace(mk, "# >>> OWNER MIRRORSHADE (written by tools/nexus_apply.py)\nCREATOR[\"Owner's Mirrorshade\"] = " + repr(om) + "\n# <<< OWNER MIRRORSHADE\n" + mk, 1)
s = s.replace('CREATOR_TIER = {"Blipmaker": 2.0,', 'CREATOR_TIER = {"Owner\'s Mirrorshade": 1.6, "Blipmaker": 2.0,', 1) if "Owner's Mirrorshade\": 1.6" not in s else s
s = s.replace('("Guardian", "Guardian", "🛡️ on duty!")):', '("Guardian", "Guardian", "🛡️ on duty!"), ("Owner\'s Mirrorshade", "Mirrorshade", "…")):', 1) if "Owner's Mirrorshade\", \"Mirrorshade\"" not in s else s

# --- unlock + save plumbing
if "NEXUS_ID" not in s[s.find("def is_unlocked"):s.find("def is_unlocked") + 400]:
    s = s.replace('    def is_unlocked(self, kind):\n', '    def is_unlocked(self, kind):\n        if kind in NEXUS_ID:                              # ⚡ wakes when its Core is taken\n            return NEXUS_ID[kind] in self.save.get("apex_cores", [])\n', 1)
if '"apex_cores"' not in s[s.find("SAVE_LISTS = ("):s.find("SAVE_LISTS = (") + 400]:
    s = s.replace('"worlds", "gizmos")', '"worlds", "gizmos", "apex_cores")', 1)
    s = s.replace('"water_day": "waterDay"}', '"water_day": "waterDay", "apex_cores": "apexNexusCores"}', 1)

# --- window
win = '''# >>> NEXUS WINDOW (written by tools/nexus_apply.py)
class NexusWindow:
    """⚡ The five Cores. Click one: it goes in your Bag and its Nexus Blip wakes up. (The trials come later.)"""
    ORDER = ["obsidian", "crimson", "cobalt", "amber", "emerald"]

    def __init__(self, app):
        self.app = app
        self.win = tk.Toplevel(app.root)
        self.win.title("Blipville: Nexus")
        self.win.configure(bg="#1d1a2e")
        self.win.resizable(False, False)
        self.win.attributes("-topmost", True)
        tk.Label(self.win, text="⚡ The Nexus", font=("Segoe UI", 15, "bold"), fg="#ffd23a", bg="#1d1a2e").pack(padx=12, pady=(10, 2))
        tk.Label(self.win, text="Five Cores sleep here. Click one to take it and wake its Blip.", fg="#c8c4e0", bg="#1d1a2e", font=("Segoe UI", 9)).pack()
        self.row = tk.Frame(self.win, bg="#1d1a2e")
        self.row.pack(padx=12, pady=8)
        self.msg = tk.Label(self.win, text="", fg="#ffffff", bg="#1d1a2e", font=("Segoe UI", 10), wraplength=380)
        self.msg.pack(pady=(0, 4))
        tk.Button(self.win, text="Close", command=self.win.destroy).pack(pady=(0, 10))
        self.draw()

    def draw(self):
        for w in self.row.winfo_children():
            w.destroy()
        have = self.app.save.get("apex_cores", [])
        for cid in self.ORDER:
            f = tk.Frame(self.row, bg="#2a2640", highlightthickness=2, highlightbackground="#ffd23a" if cid in have else "#3a3458")
            f.pack(side="left", padx=4)
            cv = tk.Canvas(f, width=64, height=64, bg="#2a2640", highlightthickness=0)
            cv.pack(padx=4, pady=(4, 0))
            BagWindow.paint(cv, cid + "Core", 4, 4, 4)
            if cid not in have:
                cv.create_rectangle(0, 0, 64, 64, fill="#1d1a2e", stipple="gray50", outline="")
            tk.Label(f, text=NEXUS_NAME[cid][6:] if cid in have else "???", fg="#ffffff" if cid in have else "#8a86a8", bg="#2a2640", font=("Segoe UI", 9, "bold")).pack(pady=(0, 4))
            for w in (f, cv):
                w.bind("<Button-1>", lambda e, c=cid: self.take(c))

    def take(self, cid):
        app = self.app
        have = app.save.setdefault("apex_cores", [])
        kind = NEXUS_NAME[cid]
        if cid not in have:
            have.append(cid)
            app.give_item(cid + "Core")
            app.sound.play("fanfare")
            self.msg.config(text=f"The {cid.title()} Core is yours. {kind} wakes up!")
        else:
            self.msg.config(text=f"{kind} is already awake.")
        write_save(app.save)
        if not any(p.kind == kind for p in app.pets):
            pet = app.add_pet(kind, kind, greet=False)
            if pet:
                pet.say("⚡ Nexus online!", 4)
                pet.burst("heart", 10)
        self.draw()
# <<< NEXUS WINDOW

'''
mk = "# <<< MANOR\n"
assert mk in s
s = s.replace(mk, mk + "\n" + win, 1)
if "NexusWindow(app)" not in s:
    s = s.replace('        self.menu.add_command(label="🏚️ The Manor…", command=lambda: ManorWindow(app))', '        self.menu.add_command(label="🏚️ The Manor…", command=lambda: ManorWindow(app))\n        self.menu.add_command(label="⚡ The Nexus…", command=lambda: NexusWindow(app))', 1)
open(p, "w", encoding="utf-8").write(s)
print("ok")
