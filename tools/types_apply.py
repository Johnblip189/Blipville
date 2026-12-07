"""Adds 4 battle types to blip.pyw (Metal, Toxic, Light, Sand): the chart, moves, effect colours and who has them. Safe to re-run."""
import re, sys
P = "blip.pyw"; s = open(P, encoding="utf-8").read()
def sub(old, new, count=1):
    global s
    assert old in s, old[:70]
    s = s.replace(old, new, count)
if "# >>> NEW ELEMENTS" in s: sys.exit("already applied")

sub('"phantom": ("👻", "Phantom"), "cosmic": ("🪐", "Cosmic")}',
    '"phantom": ("👻", "Phantom"), "cosmic": ("🪐", "Cosmic"),\n               "metal": ("⚙️", "Metal"), "toxic": ("☣️", "Toxic"), "light": ("✨", "Light"), "sand": ("🏜️", "Sand")}')
a = s.index('ARENA_BEATS = {'); b = s.index('# 🪐 Cosmic: only strong against Phantom')
s = s[:a] + '''ARENA_BEATS = {"spark": ["sprout", "frost", "phantom", "metal"],   # burns leaves, melts ice and steel, lights up the dark ghosts hide in
               "splash": ["spark", "stone"],    # puts out fires, wears down rock
               "sprout": ["splash", "stone", "sand"],   # drinks water, roots crack rock and hold the dunes
               "volt": ["splash", "gust", "metal"],      # zaps water, charges up storms, runs through wires
               "stone": ["spark", "sweet", "cosmic", "toxic"],     # smothers fire, crunches candy, asteroids knock planets about, buries goo
               "gust": ["sprout", "sweet", "cosmic", "sand"],     # blows away leaves and sprinkles; solar wind scatters stardust; clears the dust
               "frost": ["gust", "volt"],       # freezes the wind, jams the circuits
               "sweet": ["frost", "volt"],      # warm cocoa melts frost, sticky syrup gums up gadgets
               "phantom": [], "cosmic": ["phantom", "light"],    # starlight banishes ghosts and out-shines the sun
               "metal": ["frost", "stone", "toxic"],      # cracks ice, drills rock, seals goo in a drum
               "toxic": ["sprout", "sweet", "splash"],    # wilts leaves, spoils candy, pollutes the pond
               "light": ["phantom", "toxic"],             # dawn chases ghosts and burns away the muck
               "sand": ["volt", "splash", "light"]}       # grit shorts out circuits, soaks up puddles and dims the sun
''' + s[b:]
sub('"gust": ["Breeze Slap", "Twister Twirl", "Gale Puff"], "frost": ["Snowball", "Icicle Poke", "Frost Nip"],',
    '"gust": ["Breeze Slap", "Twister Twirl", "Gale Puff"], "frost": ["Snowball", "Icicle Poke", "Frost Nip"],\n               "metal": ["Gear Grind", "Bolt Bash", "Steel Slam"], "toxic": ["Sludge Splat", "Venom Nip", "Spore Puff"],\n               "light": ["Glow Beam", "Sunny Flash", "Halo Tap"], "sand": ["Dust Devil", "Grit Toss", "Sandstorm Swat"],')
sub('"phantom": "Nightmare", "cosmic": "Supernova"}', '"phantom": "Nightmare", "cosmic": "Supernova",\n             "metal": "Iron Crash", "toxic": "Toxic Flood", "light": "Solar Flare", "sand": "Dune Collapse"}')
sub('"phantom": "Shadow Blink", "cosmic": "Star Dart"}', '"phantom": "Shadow Blink", "cosmic": "Star Dart",\n               "metal": "Rivet Dart", "toxic": "Spit Up", "light": "Glint", "sand": "Grain Flick"}')
sub('"cosmic": ("#ffd23a", "#ffffff", "#7a8aff"), "plain"', '"cosmic": ("#ffd23a", "#ffffff", "#7a8aff"), "metal": ("#aab4c8", "#e8eef8", "#6a7488"), "toxic": ("#8ad02a", "#c8f06a", "#5a2a8a"),\n                "light": ("#fff2a0", "#ffffff", "#ffd23a"), "sand": ("#e8c070", "#f6dca0", "#b08040"), "plain"')
sub('TYPE_OF = {"Phantom Knight": "phantom", "Mythkeeper": "cosmic", **{k: "volt" for k in list(GIZMOS) + list(SHOPKEEPERS)}}      # machines are Volt',
    'TYPE_OF = {"Phantom Knight": "phantom", "Mythkeeper": "cosmic", **{k: "metal" for k in list(GIZMOS) + list(SHOPKEEPERS)}}      # machines are Metal')
block = '''# >>> NEW ELEMENTS (written by tools/types_apply.py): ⚙️ Metal, ☣️ Toxic, ✨ Light and 🏜️ Sand. Who has them is decided here, on top of everything above.
def _retype(kinds, t1, t2=None):
    for k in kinds:
        TYPE_OF.pop(k, None); DUAL_TYPES.pop(k, None); _NEW_TYPE_OF.pop(k, None)
        if t2: DUAL_TYPES[k] = (t1, t2)
        else: TYPE_OF[k] = t1
_retype(["Robo Bear", "Robo Bunny", "Robo Hen", "Robo Fox", "Mecha Bear", "Toaster", "Kettle", "Radio", "Desk Fan", "Microwave", "Washing Machine", "Camera",
         "Typewriter", "Gramophone", "Walkie-Talkie", "Cassette", "Floppy Disk", "CRT Monitor", "Handheld", "Calculator", "Alarm Clock", "Vacuum", "Drone", "Rover",
         "Satellite", "Printer", "Robot Arm", "Compass", "Metronome", "Joystick", "Telephone", "Cuckoo Clock", "Tinker"], "metal")
_retype(["Gigabot", "Silvertear-03"], "metal", "volt"); _retype(["Clockwork Rex"], "metal", "stone"); _retype(["Wind-Up Hare"], "metal", "phantom")
_retype(["Snake", "Slime", "King Slime", "Ecto Slime", "Globster", "Pufferfish", "Stingray", "Sea Urchin", "Skunk", "Shroomy", "Fungus Sage", "Flytrap"], "toxic")
_retype(["Death Worm"], "toxic", "stone"); _retype(["Apep"], "toxic", "phantom"); _retype(["Serket"], "toxic", "stone")
_retype(["Firstlight", "Light Bulb", "Desk Lamp", "Unicorn", "Mirror Spirit", "Golden Blip", "Glowspinner", "Pixie"], "light")
_retype(["Daybeam", "Ra"], "light", "spark"); _retype(["Ma'at"], "light", "cosmic"); _retype(["Hathor"], "light", "sweet")
_retype(["Camel", "Fennec", "Meerkat", "Frilled Lizard", "Mongoose"], "sand")
_retype(["Sandsnapper"], "sand", "stone"); _retype(["Khepri"], "sand", "spark"); _retype(["Sekhmet"], "sand", "spark"); _retype(["Set"], "sand", "volt")
# <<< NEW ELEMENTS
'''
sub('\n\ndef arena_types(st):', '\n' + block + '\n\ndef arena_types(st):')
open(P, "w", encoding="utf-8").write(s); print("applied")
