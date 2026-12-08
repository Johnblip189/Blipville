"""New awakenings (Dec batch). Bodies are the LEFT 8 columns of 12 rows (mirrored like tools/redraw_cull.py).
Eyes are drawn over rows 5-6 cols 4-5 / 10-11: keep those plain face colour (dark sockets are fine, the eye colour glows on them).

    python3 tools/awaken_new.py --preview out.png      # contact sheet of every new form
    python3 tools/awaken_new.py --apply                # (re)write them into blip.pyw (before AWAKEN_FORM)
"""
import json, re, sys
sys.path.insert(0, "tools")
from redraw_cull import mirror

# base -> list of stages (stage 1 = AWAKENED[base], later ones = AWAKEN_STAGES[base])
FORMS = {
 "Dodoom": [
  {"name": "Dodoom Supreme", "noeyes": True, "move": "walk", "speed": 0.9, "feet": False, "mouth": False, "ghost": False,
   "lines": ["*stares. the stare has weight now*", "i was never harmless.", "peck. peck. (twice)", "the grudge list is long.", "*eyes glow a little*"],
   "half": ["........", ".....ooo", "...oobbb", "..ogggbb", ".obgGgbb", ".obgggbb", "aobbbbkk", "aabbbbbK", ".oblllll", ".oblllll", "..ooollo", "...ffoof"],
   "colors": [{"name": "Dusty", "o": "#2a2218", "b": "#c9b48c", "l": "#f0e4c8", "a": "#a8946c", "k": "#ffb02a", "K": "#c8741a", "f": "#e0802a", "g": "#ff4a3a", "G": "#ffffff", "e": "#ff4a3a"},
              {"name": "Sunny", "o": "#3a2a0a", "b": "#ffd84a", "l": "#fff4b0", "a": "#e0b030", "k": "#ff8a2a", "K": "#c85a14", "f": "#e0702a", "g": "#ff4a3a", "G": "#ffffff", "e": "#ff4a3a"},
              {"name": "Mud", "o": "#1a140e", "b": "#7a6248", "l": "#b8a07c", "a": "#5a4630", "k": "#e8a028", "K": "#a8741a", "f": "#a8581a", "g": "#ff4a3a", "G": "#ffffff", "e": "#ff4a3a"},
              {"name": "Berry", "o": "#2a1030", "b": "#b878d8", "l": "#ecd0f8", "a": "#8a50a8", "k": "#ffc02a", "K": "#d0881a", "f": "#e8802a", "g": "#ff4a3a", "G": "#ffffff", "e": "#ff4a3a"}]},
 ],
 "Anubis": [
  {"name": "Judge Anubis", "move": "walk", "speed": 1.0, "feet": False, "mouth": False, "ghost": False,
   "lines": ["*the scales tip. your heart is lighter than a feather*", "i weigh hearts. yours is very heavy. (with love)", "judgement is just a long hug", "the Duat has good snacks", "*the sun disc hums*"],
   "half": ["oa....yy", "oaA..yyy", "oaAooyyy", "oaAbbbyy", "obbbbbbb", "obbbbbbb", "oBbbbbbb", "obbbbbkk", "oYnyynyy", "oYnwynwy", ".oBBbbss", "..ooBBBB"],
   "colors": [{"name": "Sacred", "o": "#000000", "b": "#1a1a22", "a": "#ffd23a", "y": "#ffd23a", "n": "#2a4ab8", "Y": "#ffd23a", "k": "#3a3a4a", "s": "#ff5a2a", "w": "#ffffff", "e": "#ffd23a"},
              {"name": "Moonlit", "o": "#242a4a", "b": "#343a5e", "a": "#bda86c", "y": "#d8dce8", "n": "#3d57b8", "Y": "#bda86c", "k": "#474d76", "s": "#bd6063", "w": "#bdc3e3", "e": "#ffd23a"},
              {"name": "Sunset", "o": "#000000", "b": "#532e24", "a": "#ffb836", "y": "#ffb836", "n": "#5f5294", "Y": "#ffb836", "k": "#6b4642", "s": "#ff5e2a", "w": "#ffdaca", "e": "#ffd23a"},
              {"name": "Duat Gold", "unlock": "anubis", "o": "#0a0600", "b": "#d8b040", "a": "#2adac0", "y": "#fff0a0", "n": "#1a8a8a", "Y": "#2adac0", "k": "#8a6a20", "s": "#a8602a", "w": "#fff8e0", "e": "#2adac0"}]},
 ],
 "Wendigo": [
  {"name": "Famished Wendigo", "move": "walk", "speed": 0.8, "feet": False, "mouth": False, "ghost": False,
   "lines": ["so hungry… so cold…", "*the antlers keep growing*", "i can smell the snow coming", "winter wants a friend", "*scratches at the frost*"],
   "half": ["h.hh....", ".hhHh.h.", "..hhHhhH", "....oooo", "...olllL", "..olllll", "..olllll", "..oLlllk", "...okllL", "...owlwl", "..oBrbrb", ".ob.oBRB"],
   "colors": [{"name": "Frost", "o": "#0a0e1a", "h": "#d8d0c0", "l": "#e8e4dc", "k": "#0a0a14", "w": "#ffffff", "b": "#2a2a3a", "r": "#8a8a9a", "e": "#6ae0ff"},
              {"name": "Ashen", "o": "#12100e", "h": "#b8b0a0", "l": "#c8c0b4", "k": "#0a0806", "w": "#f0ece4", "b": "#3a3430", "r": "#7a746a", "e": "#ffe27a"},
              {"name": "Bloodmoon", "o": "#1a0a0e", "h": "#d8c0b8", "l": "#e0c8c4", "k": "#14060a", "w": "#fff0ec", "b": "#3a1a22", "r": "#8a4a54", "e": "#ff4a5a"}]},
  {"name": "Hollow Wendigo", "move": "walk", "speed": 0.9, "feet": False, "mouth": False, "ghost": False,
   "lines": ["there is nothing inside. it is very quiet.", "*the hollow opens its eyes*", "come closer. it's warmer in here.", "the woods are in my chest now", "i was someone, once"],
   "half": ["hh.hh.h.", "hHhhHhhH", ".hhHhhHh", "..hoHooo", "..okkklL", "..okkkll", "..okkkll", "..oLlllk", "...olllL", "...owwlw", ".oBrbrbr", "obB.oBRB"],
   "colors": [{"name": "Frost", "o": "#06080e", "h": "#c8c0b0", "l": "#d8d4cc", "k": "#05050a", "w": "#ffffff", "b": "#1a1a28", "r": "#6a6a7a", "e": "#6ae0ff"},
              {"name": "Soot", "o": "#0a0806", "h": "#a09888", "l": "#b4aca0", "k": "#040302", "w": "#e8e4dc", "b": "#2a2420", "r": "#5a544a", "e": "#ffa83a"},
              {"name": "Crimson", "o": "#12060a", "h": "#c8a8a4", "l": "#d4b4b0", "k": "#0a0206", "w": "#ffe8e4", "b": "#2a0e16", "r": "#7a3a44", "e": "#ff3a4a"}]},
  {"name": "Wendigo Eternal", "move": "walk", "speed": 1.0, "feet": False, "mouth": False, "ghost": False,
   "lines": ["THE WINTER NEVER ENDS", "*the antlers crown the sky*", "i am every cold night", "the frost remembers your name", "hungry. always hungry. (pets help)"],
   "half": ["h.h.h.hh", "hhhhhhHh", ".hHhhHhh", "..hHohhH", "..okkklL", "..okkkll", "..okkkll", "..oLlllk", "...olllL", "...owwlw", ".oBrbeer", "obB.oBRB"],
   "colors": [{"name": "Eternal Ice", "o": "#02040a", "h": "#e8e4f4", "l": "#dcd8e8", "k": "#02020a", "w": "#ffffff", "b": "#101428", "r": "#5a6a9a", "e": "#8af4ff"},
              {"name": "Pyre", "o": "#0a0402", "h": "#e8d0b0", "l": "#d8c4a8", "k": "#060201", "w": "#fff4e0", "b": "#241008", "r": "#8a4a22", "e": "#ff8a2a"},
              {"name": "Void", "o": "#04020a", "h": "#d0c4f0", "l": "#c4b8e4", "k": "#030108", "w": "#f4eeff", "b": "#140a2a", "r": "#5a3a9a", "e": "#c88aff"}]},
 ],
 "Sky Whale": [
  {"name": "Cloud Whale", "move": "float", "speed": 0.8, "feet": False, "mouth": True, "ghost": False,
   "lines": ["i brought my own weather", "*puffs out a cloud*", "the sky is my pool", "rain? that was me. sorry."],
   "half": ["cc.cc...", "cCccCooo", "ccooo*bb", ".cobb*bb", ".obbbbbb", "obbbbbbb", "obbbbbbb", "obpbbbbb", "oLlbbbbb", ".oLcllbb", "..oLcccc", "...ooooo"],
   "colors": [{"name": "Daydream", "o": "#2a3a6a", "b": "#8ab8ff", "l": "#f0f6ff", "c": "#ffffff", "C": "#dce8ff", "p": "#ffb0d0", "e": "#1a2a4a"},
              {"name": "Sunset", "o": "#4a2a4a", "b": "#ffa8a0", "l": "#fff0e0", "c": "#fff8f0", "C": "#ffd8c8", "p": "#ff7ab0", "e": "#3a1a2a"},
              {"name": "Mint", "o": "#1a4a4a", "b": "#8affd0", "l": "#f0fff8", "c": "#ffffff", "C": "#d0fff0", "p": "#ffd0e0", "e": "#0a3a3a"}]},
  {"name": "Storm Whale", "move": "float", "speed": 0.9, "feet": False, "mouth": True, "ghost": False,
   "lines": ["*rumbles, and the lightning agrees*", "the thunder is just me singing", "everyone hide, i'm in a mood", "static makes my fins tingle"],
   "half": ["gg.gg...", "gGggGooo", "ggooo*bb", ".gobb*yb", ".obbbyyb", "obbbbybb", "obbbyybb", "obpbbybb", "oLlbbbbb", ".oLlllbb", "..oLLLLL", "...ooooo"],
   "colors": [{"name": "Thunder", "o": "#10142a", "b": "#4a5a8a", "l": "#aab4e0", "g": "#5a6482", "G": "#3a4262", "y": "#ffe23a", "p": "#8a7ac0", "e": "#ffe23a"},
              {"name": "Dusk", "o": "#1a0e2a", "b": "#6a4a8a", "l": "#c8a8e0", "g": "#6a5a82", "G": "#4a3a62", "y": "#ffb83a", "p": "#c07ac0", "e": "#ffb83a"},
              {"name": "Tempest", "o": "#04141a", "b": "#2a6a7a", "l": "#8ae0e8", "g": "#3a5a6a", "G": "#243e4a", "y": "#aaffef", "p": "#6ac0c0", "e": "#aaffef"}]},
  {"name": "Cosmic Whale", "move": "float", "speed": 1.0, "feet": False, "mouth": True, "ghost": False,
   "lines": ["the night sky is my skin", "*a star drifts off my back*", "i swim between galaxies", "make a wish. i'll carry it.", "the whole universe hums"],
   "half": ["s.s...y.", ".s..ooyo", "s.ooo*bb", "..obsbbb", ".obbbbnb", "obbbbbbb", "obbbbbbb", "obpbbbsb", "oLlbbbbb", ".oLllnbb", "..oLLLLL", "...ooooo"],
   "colors": [{"name": "Cosmos", "o": "#06041a", "b": "#2a2a8a", "l": "#8a7ae8", "s": "#ffffff", "y": "#ffe66a", "n": "#c85ae8", "p": "#ff8ad8", "e": "#fff6c0"},
              {"name": "Aurora", "o": "#02121a", "b": "#1a6a6a", "l": "#6ae8c0", "s": "#e8fff8", "y": "#c8ff7a", "n": "#7a8aff", "p": "#ff9ad0", "e": "#e8fff0"},
              {"name": "Eclipse", "o": "#0a0204", "b": "#4a1a3a", "l": "#c8508a", "s": "#fff0e0", "y": "#ffb23a", "n": "#ff5a3a", "p": "#ffd0a0", "e": "#ffe0a0"}]},
 ],
 "Griffin": [
  {"name": "Aegis Griffin", "move": "flutter", "speed": 1.1, "feet": True, "mouth": False, "ghost": False,
   "lines": ["i guard the whole kingdom now", "*unfolds enormous wings*", "no one passes. (except friends)", "shield up!", "*steel glints*"],
   "half": ["w.oocc..", "wW*cco..", "wW*bBooo", "wWobbbbb", "wWobbbbb", "wWobbbbb", "wWobbbBb", "wwobpbBk", ".wobbbok", ".oBbccBo", "..oAcccc", "...oAAAA"],
   "colors": [{"name": "Aegis", "o": "#1a2230", "b": "#f4f8ff", "a": "#c8d0e0", "w": "#8a98b8", "W": "#6a7898", "k": "#ffc83a", "c": "#7a90c0", "p": "#ffb0a0", "e": "#0a1220", "f": "#c8d0e0"},
              {"name": "Bronze", "o": "#2a1606", "b": "#f4e8d0", "a": "#c8905a", "w": "#8a5a2a", "W": "#6a3e1a", "k": "#ffc83a", "c": "#b87a3a", "p": "#ffb0a0", "e": "#140a02", "f": "#c8903a"},
              {"name": "Onyx", "o": "#04040a", "b": "#3a3a4a", "a": "#1a1a26", "w": "#5a4a7a", "W": "#3a2e5a", "k": "#ffd23a", "c": "#7a6ab0", "p": "#a08aa0", "e": "#ffd23a", "f": "#3a3a4a"}]},
  {"name": "Gilded Griffin", "move": "flutter", "speed": 1.2, "feet": True, "mouth": False, "ghost": False,
   "lines": ["BEHOLD. GOLD.", "*wings blaze like the sun*", "the treasure guards itself now", "i was always this shiny", "kneel. or just pet me."],
   "half": ["fwooyyy.", "fWfyyyo.", "fWfobyb.", "fWobbbbb", "fWobbbbb", "fWobbbbb", "fwobbbBb", "wwobpbBk", "fwobbbok", ".oBbyyBo", "..oAyyyy", "...oAAAA"],
   "colors": [{"name": "Gilded", "o": "#3a1a00", "b": "#ffe27a", "a": "#d89a2a", "w": "#ff9a2a", "W": "#c8601a", "k": "#fff4c0", "y": "#ffffff", "p": "#ffb0a0", "e": "#3a1a00", "f": "#ff5a1a"},
              {"name": "Royal", "o": "#1a0a3a", "b": "#d8b8ff", "a": "#8a5ac8", "w": "#c85aff", "W": "#8a2ac8", "k": "#ffe27a", "y": "#ffe27a", "p": "#ffb0d0", "e": "#1a0a3a", "f": "#ff5ac8"},
              {"name": "Solar", "o": "#3a0e00", "b": "#fff0c8", "a": "#ff9a3a", "w": "#ff6a1a", "W": "#c8300a", "k": "#ffffff", "y": "#ffe23a", "p": "#ffb08a", "e": "#3a0e00", "f": "#ffe23a"}]},
 ],
 'Pegasus': [
  {'name': 'Starmane Pegasus', 'move': 'flutter', 'speed': 1.1, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['the stars are tangled in my mane', '*scatters a little stardust*', "i can reach the moon. i just don't.", 'wanna ride? gently.', '*wings glitter*'], 'half': ['s.s..yyy', '.s..oyyY', 'ww.oyyYb', 'wWwobbbb', 'wWobbbbb', 'wWobbbbb', 'wWobbbbb', 'wwobpbbb', '.wobbbbb', '.oBbbbBb', '..oBbbbb', '...ooooo'], 'colors': [{'name': 'Starlight', 'o': '#1a2250', 'b': '#f0f4ff', 'w': '#a8c0ff', 'y': '#ffe66a', 's': '#ffffff', 'p': '#ffb0d0', 'e': '#1a2250'}, {'name': 'Dawn', 'o': '#3a1a3a', 'b': '#fff0f4', 'w': '#ffb0c8', 'y': '#ffd23a', 's': '#ffffff', 'p': '#ff8ab4', 'e': '#3a1a3a'}, {'name': 'Midnight', 'o': '#06041a', 'b': '#4a4a8a', 'w': '#2a2a6a', 'y': '#c8b0ff', 's': '#e8e8ff', 'p': '#8a7ac0', 'e': '#fff6c0'}]},
 ],
 'Yeti': [
  {'name': 'Avalanche Yeti', 'move': 'walk', 'speed': 0.9, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['*the mountain shakes a little*', "i'm not scary. i'm snowy.", 'avalanche? that was a sneeze.', '*chest-thump, then immediately apologises*'], 'half': ['..f.ff.f', '.ffffffF', 'fffooooo', 'fFfobbbb', 'ffobbbbb', 'ffobbbbb', 'ffobbbbb', 'fFobpbbb', 'fFobkkkk', 'ffobkwkw', 'fFfoFfff', '.oFFo.oo'], 'colors': [{'name': 'Glacier', 'o': '#1a2a4a', 'b': '#c8e4ff', 'f': '#f4f8ff', 'k': '#2a3a5a', 'w': '#ffffff', 'p': '#ffb0c0', 'e': '#2a6aff'}, {'name': 'Blizzard', 'o': '#14142a', 'b': '#b8c0e8', 'f': '#e8ecff', 'k': '#242848', 'w': '#ffffff', 'p': '#ffa8c8', 'e': '#7ae8ff'}, {'name': 'Thaw', 'o': '#2a2018', 'b': '#e0d4c0', 'f': '#f4ece0', 'k': '#4a3a2a', 'w': '#ffffff', 'p': '#ffb0a0', 'e': '#4aa0ff'}]},
 ],
 'Qilin': [
  {'name': 'Auspicious Qilin', 'move': 'walk', 'speed': 1.0, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['good luck follows me around', '*a tiny flame blooms where it steps*', 'i only appear when something good is coming', '*bows its head, very politely*'], 'half': ['.h..h.hh', '.hh.hhho', 'rr.ohbbb', 'rRrobbbb', 'rRobbbbb', 'rrobbbbb', 'rrobbbbb', 'rRobpbbb', '.rsobsbb', '.oBbsbBb', '..oBbbbb', '...ooooo'], 'colors': [{'name': 'Jade', 'o': '#0a2a1a', 'b': '#5ad89a', 'h': '#ffd23a', 'r': '#ff7a2a', 's': '#2a9a6a', 'p': '#ffb0a0', 'e': '#ffe27a'}, {'name': 'Ember', 'o': '#2a0a06', 'b': '#ff9a5a', 'h': '#fff0a0', 'r': '#ff3a1a', 's': '#c85a2a', 'p': '#ffc0a0', 'e': '#fff0a0'}, {'name': 'Lotus', 'o': '#2a0a2a', 'b': '#ffa8e0', 'h': '#fff0c8', 'r': '#c85aff', 's': '#d880c0', 'p': '#ff8ad0', 'e': '#ffe27a'}]},
 ],
 'Wyvern': [
  {'name': 'Tempest Wyvern', 'move': 'flutter', 'speed': 1.1, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['*thunder rolls in from my wings*', 'i ride the storm, not the other way around', 'rain? i prefer lightning', '*crackles*'], 'half': ['w.wo..h.', 'wWwwo.hh', 'wWwWoooh', 'wWwobbbb', 'wWwobbbb', 'wWobbbbb', 'wWobbbbb', 'wwobpbbb', '.wobbbbb', '.oBbyybb', '..oBbyyb', '...ooooo'], 'colors': [{'name': 'Storm', 'o': '#0a1a2a', 'b': '#4a8a8a', 'w': '#2a5a7a', 'h': '#e8e0c0', 'y': '#ffe23a', 'p': '#a0d0d0', 'e': '#ffe23a'}, {'name': 'Ember', 'o': '#2a0a04', 'b': '#c85a3a', 'w': '#7a2a1a', 'h': '#f0d8a0', 'y': '#ffb83a', 'p': '#ffb090', 'e': '#ffe23a'}, {'name': 'Venom', 'o': '#0a1a0a', 'b': '#6ac84a', 'w': '#2a6a2a', 'h': '#e0f0b0', 'y': '#f0ff5a', 'p': '#c0ff90', 'e': '#f0ff5a'}]},
 ],
 'Mammoth': [
  {'name': 'Glacier Mammoth', 'move': 'walk', 'speed': 0.8, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['*the ground hums when i walk*', 'i remember the first winter', 'my tusks are older than your town', '*a tiny icicle falls off and tinkles*'], 'half': ['i.i.i.ii', 'iIiiIiiI', '.offffff', 'offfffff', 'offfffff', 'offfffff', 'offfffff', 'offfpfff', 'ofvvfffn', 'ovvfffnn', 'ovvoFnnn', '.oo.oFnn'], 'colors': [{'name': 'Glacier', 'o': '#2a1a14', 'b': '#9a6a4a', 'f': '#8a5a3a', 'i': '#bfe8ff', 'v': '#fff8e8', 'n': '#7a4a2a', 'p': '#ffb0a0', 'e': '#6ac8ff'}, {'name': 'Woolly', 'o': '#201410', 'b': '#6a4a3a', 'f': '#5a3a2a', 'i': '#a0d0e8', 'v': '#f0e4c8', 'n': '#4a2a1a', 'p': '#e0a090', 'e': '#ffd23a'}, {'name': 'Frostbite', 'o': '#10182a', 'b': '#8aa0c8', 'f': '#6a80a8', 'i': '#e0f4ff', 'v': '#ffffff', 'n': '#5a6a90', 'p': '#c0b0d0', 'e': '#aaffff'}]},
 ],
 'Jersey Devil': [
  {'name': 'Nightflight Devil', 'move': 'flutter', 'speed': 1.2, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['*screeches from the pine barrens*', "you didn't see me. i was never here.", 'thirteenth child. first in flight.', 'the pines whisper my name'], 'half': ['w.w.h.h.', 'wWwhohho', 'wWwWooho', 'wWwobbbb', 'wWwobbbb', 'wWobbbbb', 'wWobbbbb', 'wwobpbbb', '.wobbbbb', '.oBbrrbb', '..oBbrrb', '..oo.o.o'], 'colors': [{'name': 'Pinebarrens', 'o': '#1a1018', 'b': '#9a3a4a', 'w': '#5a3a5a', 'h': '#3a3a4a', 'r': '#ff6a1a', 'p': '#c06a7a', 'e': '#ff3a3a'}, {'name': 'Moonlit', 'o': '#14143a', 'b': '#7a7ab8', 'w': '#4a4a8a', 'h': '#2a2a5a', 'r': '#9ab0ff', 'p': '#8a8ac0', 'e': '#ffe27a'}, {'name': 'Hellfire', 'o': '#1a0404', 'b': '#a82a1a', 'w': '#4a0e0a', 'h': '#2a0604', 'r': '#ffb83a', 'p': '#e07a5a', 'e': '#ffe23a'}]},
 ],
 'Thunderbird': [
  {'name': 'Stormcaller Thunderbird', 'move': 'flutter', 'speed': 1.2, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['*calls the storm, politely*', 'the thunder is my wingbeat', "stand back. i'm about to be loud.", 'lightning goes where i point'], 'half': ['y.y.cc..', 'wyw.ccoo', 'wWyWoooo', 'wWwobbbb', 'wWyobbbb', 'wWobbbbb', 'wWobbbbb', 'wwobpbbb', '.wobbbkk', '.oBbbkkk', '..oBbbkb', '...ooooo'], 'colors': [{'name': 'Storm', 'o': '#10142a', 'b': '#5a6aa8', 'w': '#3a4a8a', 'c': '#ffe23a', 'y': '#fff27a', 'k': '#ffb83a', 'p': '#a0a8e0', 'e': '#ffe23a'}, {'name': 'Sunbolt', 'o': '#2a1a04', 'b': '#e8a83a', 'w': '#b8701a', 'c': '#ff5a1a', 'y': '#fff27a', 'k': '#ff7a2a', 'p': '#ffd0a0', 'e': '#fff0a0'}, {'name': 'Aurora', 'o': '#04141a', 'b': '#3ab8a8', 'w': '#1a7a8a', 'c': '#c88aff', 'y': '#e8ffd0', 'k': '#ffe27a', 'p': '#a0f0e0', 'e': '#c8ffef'}]},
 ],
 'Clockwork Rex': [
  {'name': 'Grand Clockwork Rex', 'move': 'walk', 'speed': 1.0, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['*ticks. tocks. roars.*', 'wound up and ready', "i've got gears for teeth", 'steam is just my breath', '*a cog spins off and lands in your bag*'], 'half': ['..gg.h..', '.gGgohh.', '..ooooo.', 'ooobbbbb', 'obbbbbbb', 'obbbbbbb', 'obbbbbbb', 'obpbbbbb', 'obwkwkwk', 'obbkkkkk', 'oBbobBbb', '.oo.ooBb'], 'colors': [{'name': 'Brass', 'o': '#2a1a08', 'b': '#d8a83a', 'g': '#a8782a', 'h': '#8a8a96', 'k': '#2a1a08', 'w': '#fff4d8', 'p': '#ffb090', 'e': '#ff6a3a'}, {'name': 'Silver', 'o': '#1a1c26', 'b': '#c8ccd8', 'g': '#8a90a8', 'h': '#6a707a', 'k': '#1a1c26', 'w': '#ffffff', 'p': '#ffc0d0', 'e': '#7ae8ff'}, {'name': 'Copper', 'o': '#2a1004', 'b': '#c8683a', 'g': '#8a3a1a', 'h': '#6a5a4a', 'k': '#2a1004', 'w': '#ffe8d0', 'p': '#ffb0a0', 'e': '#8aff7a'}]},
 ],
 'Golden Blip': [
  {'name': 'Midas Blip', 'move': 'walk', 'speed': 1.0, 'feet': True, 'mouth': False, 'ghost': False, 'lines': ['everything i touch turns shiny', '*clinks softly when it walks*', 'gold is just very dedicated yellow', '*sneezes a single coin*'], 'half': ['y.y.y.y.', '.y.yy.y.', '..yoooyy', 'y.obbbbb', 'yobbbbbb', 'yobbbbbb', 'yobbbbbb', 'yobpbbbb', 'yoBbbbbb', '.obbbyyb', '..oBbbbb', '...ooooo'], 'colors': [{'name': 'Pure Gold', 'o': '#5a3a00', 'b': '#ffd23a', 'y': '#fff6a0', 'p': '#ffb060', 'e': '#5a3a00'}, {'name': 'Rose Gold', 'o': '#5a2a2a', 'b': '#f0a08a', 'y': '#ffe0d0', 'p': '#ff8a8a', 'e': '#5a2a2a'}, {'name': 'Platinum', 'o': '#2a3040', 'b': '#e0e8f4', 'y': '#ffffff', 'p': '#c0d0ff', 'e': '#2a3040'}]},
 ],
 'Slime': [
  {'name': 'King Slime', 'move': 'walk', 'speed': 0.8, 'feet': False, 'mouth': False, 'ghost': False, 'lines': ['*wobbles regally*', 'bow before the jiggle', '*the crown is slightly sticky*', 'i rule this puddle'], 'half': ['...c.c.c', '...ccccc', '..oooooo', '...obbbb', '..obbbbb', '..obbbbb', '..obbbbb', '..obpbbb', '..obbbbb', '.obbbbbb', 'obbbbbbb', 'oBbBbBbB'], 'colors': [{'name': 'Lime', 'o': '#0a3a1a', 'b': '#5ae85a', 'c': '#ffd23a', 'p': '#ffb0d0', 'e': '#0a3a1a'}, {'name': 'Berry', 'o': '#2a0a3a', 'b': '#b85ae8', 'c': '#ffd23a', 'p': '#ffb0d0', 'e': '#2a0a3a'}, {'name': 'Sky', 'o': '#0a2a4a', 'b': '#5ac8f0', 'c': '#ffd23a', 'p': '#ffb0d0', 'e': '#0a2a4a'}]},
 ],
}


def body(half):
    r = mirror(half)
    assert len(r) == 12 and all(len(x) == 16 for x in r), [len(x) for x in r]
    return r


def entry(st):
    d = {"name": st["name"], "eyes": 5, "move": st["move"], "speed": st["speed"], "feet": st["feet"], "mouth": st["mouth"], "ghost": st["ghost"],
         "lines": st["lines"], "body": body(st["half"]), "colors": st["colors"]}
    if st.get("noeyes"): d["noeyes"] = True            # eyes are part of the drawing
    return repr(d)


def block():
    out = ["# >>> NEW AWAKENINGS (written by tools/awaken_new.py)"]
    for base, sts in FORMS.items():
        out.append(f"AWAKENED[{base!r}] = {entry(sts[0])}")
        if len(sts) > 1:
            out.append(f"AWAKEN_STAGES[{base!r}] = [" + ", ".join(entry(s) for s in sts[1:]) + "]")
    out.append("# <<< NEW AWAKENINGS")
    return "\n".join(out)


def apply(path="blip.pyw"):
    s = open(path, encoding="utf-8").read()
    s = re.sub(r"# >>> NEW AWAKENINGS.*?# <<< NEW AWAKENINGS\n?", "", s, flags=re.S)
    mark = "AWAKEN_FORM = {base: a[\"name\"] for base, a in AWAKENED.items()}"
    assert s.count(mark) == 1
    s = s.replace(mark, block() + "\n" + mark)
    open(path, "w", encoding="utf-8").write(s)


def preview(out):
    from PIL import Image, ImageDraw
    S = 8
    rows = [(b, st) for b, sts in FORMS.items() for st in sts]
    img = Image.new("RGB", (len(rows) * 4 * 0 + 3 * 150 * 3, 0 + len(rows) * 0 + 1), (36, 32, 46))
    W = 4 * 150; H = len(rows) * 130 + 10
    img = Image.new("RGB", (3 * 150, H), (36, 32, 46)); dr = ImageDraw.Draw(img)

    def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    for n, (base, st) in enumerate(rows):
        b = body(st["half"])
        for ci, pal in enumerate(st["colors"]):
            x0, y0 = ci * 150 + 11, n * 130 + 4
            for y, line in enumerate(b):
                for x, ch in enumerate(line):
                    if ch == ".": continue
                    if ch == "*": c = (255, 255, 255)
                    elif ch in pal: c = hexrgb(pal[ch])
                    elif ch.lower() in pal and ch.isupper(): c = tuple(int(v * .78) for v in hexrgb(pal[ch.lower()]))
                    else: c = (255, 0, 255)
                    dr.rectangle([x0 + x * S, y0 + y * S, x0 + x * S + S - 1, y0 + y * S + S - 1], fill=c)
            for ex in (4, 10):
                for dx in (0, 1):
                    for dy in (0, 1):
                        dr.rectangle([x0 + (ex + dx) * S, y0 + (5 + dy) * S, x0 + (ex + dx) * S + S - 1, y0 + (5 + dy) * S + S - 1], fill=hexrgb(pal["e"]))
            if ci == 0: dr.text((x0, y0 + 12 * S + 4), st["name"], fill="white")
    img.save(out)


if __name__ == "__main__":
    if "--apply" in sys.argv: apply()
    elif "--preview" in sys.argv: preview(sys.argv[sys.argv.index("--preview") + 1])
    else: print(block())
