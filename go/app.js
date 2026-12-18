/* Blipville Play, the phone version of Blipville.
   Pixel art, colors and lines come from data.js (exported from blip.pyw), so both versions match. */
(() => {
  "use strict";
  const D = window.BLIP_DATA;
  const KINDS = D.kinds;
  // 🅿️ PARKED (dev page for now): everything made after the Recode is hidden, except the Looks (shaders). Only the first critters and animals (plus the egg and Night
  // Shift Blips that go with those features) are left. Nothing is deleted: saves keep every Blip aside, and ?full=1 on the page turns it all back on.
  const PARK_ON = !/[?&]full=1/.test(location.search);
  const PARK_BASE = new Set([...(D.groups.critters || []), ...(D.groups.animals || []), ...(D.groups.rare || []), ...(D.groups.nightShift || []), ...(D.groups.tabs || []).flatMap((t) => t[1] || [])]);   // + the Blips of the Worlds
  for (const k of ["Firstlight", "Hourglint", "Spanglow", "Duskmirror", "Stonemantle", "Tidemantle", "Rimeveil", "Mirrorshade", "Deckhand", "Cannonball", "Parrotail", "Inkbeard", "Prismate"]) PARK_BASE.add(k);   // 👑 the Founders (+ Gilded Room Blips) and the 🏴‍☠️ Pirate Pass Blips are back
  for (const g of ["gizmos", "shopkeeper"]) for (const k of D.groups[g] || []) PARK_BASE.add(k);          // 🛠️ the Workshop and its Gizmo Blips are back
  for (const g of ["cryptids", "kaiju", "ghosts", "legends"]) for (const k of D.groups[g] || []) PARK_BASE.add(k);          // 👣 the wandering Blips are back: Cryptids, Kaiju, Ghosts and Legends
  for (const k of [...(D.secretKinds || []), "Glowspinner"]) PARK_BASE.delete(k);
  for (const k of ["Deckhand", "Cannonball", "Parrotail", "Inkbeard", "Prismate", "Pyrodan", "Vexblade", "Briarjaw", "Cosmora", "Glacimo", "Oxycrab", "Steel Wolf", "Steel Hammerhead", "Steel Alligator"]) PARK_BASE.add(k);   // 🎟️ battle pass Blips (the secret-kinds sweep above must not park them)
  PARK_BASE.add("Vengecko");                                          // 🦎 the creator's own code Blip is never parked
  const PARKED = new Set(PARK_ON ? Object.keys(KINDS).filter((k) => !PARK_BASE.has(k)) : []);
  if (PARK_ON) document.documentElement.classList.add("park");
  const NEXUS_ART = {"obsidian":{"name":"Nexus Griffin","body":["ww..oooooooo..ww","wkw.obbbbbbo.wkw","wwwobbbbbbbbowww","kwwobbbbbbbbowwk","kwwobllbbllbowwk",".kwovvvvvvvvowk.",".kwovvvvvvvvowk.","..wobbbnnbbbow..","..womnnnnnnmow..","...obmggggmbo...","...obkkllkkbo...",".aaooooooooooaa."],"pal":{"o":"#04040a","b":"#3a3e52","l":"#6a7090","k":"#20222e","v":"#10121c","w":"#4a5278","n":"#ffd23a","m":"#8a90a8","g":"#ffd23a","a":"#ffd23a","e":"#ffd23a","name":"Nexus Griffin"}},"cobalt":{"name":"Nexus Manta","body":["..oo........oo..",".okbo.oooo.obko.","owwbbbboobbbbwwo","owwbbbkkkkbbbwwo","wwwbbbbllbbbbwww","wwbvvvvvvvvvvbww","wwbvvvvvvvvvvbww",".wobbkkkkkkbbow.","..owbbggggbbwo..","...owbbggbbwo...","....owbkkbwo....",".....ooggoo....."],"pal":{"o":"#06101e","b":"#2a62c8","l":"#7ab0ff","k":"#14306a","v":"#0a1630","w":"#1c4a9a","g":"#38f0ff","m":"#8aa0c0","e":"#38f0ff","name":"Nexus Manta"}},"amber":{"name":"Nexus Scorpion","body":["......oggo......","oo....obbo....oo","okko..okko..okko","okbko.okko.okbko",".okbboobboobbko.","..obvvvvvvvvbo..","..obvvvvvvvvbo..","..obmbllllbmbo..","...obbgllgbbo...","...obbkkkkbbo...","....obbkkbbo....",".....oooooo....."],"pal":{"o":"#2a1604","b":"#c8801a","l":"#ffd88a","k":"#7a4a0a","v":"#1a0e02","g":"#ff6a1a","m":"#9a9aa8","e":"#ff6a1a","name":"Nexus Scorpion"}},"crimson":{"name":"Nexus Cobra","body":[".....oooooo.....","....obbbbbbo....","...obkbbbbkbo...",".oobkbbllbbkboo.","obbbbbbllbbbbbbo","obvvvvvvvvvvvvbo","obvvvvvvvvvvvvbo",".obbkgkkkkgkbbo.","..obbmggggmbbo..","...obbggggbbo...","....obmkkmbo....","..oooooooooooo.."],"pal":{"o":"#2a0606","b":"#c8342a","l":"#ff8a6a","k":"#6a1410","v":"#1a0404","g":"#ffb02a","m":"#9aa0a8","e":"#ffe23a","name":"Nexus Cobra"}},"emerald":{"name":"Nexus Dragon","body":[".oo..........oo.",".oko........oko.","..okooobboooko..","..obbbbbbbbbbo..",".owbbbbllbbbbwo.","wwobvvvvvvvvboww","wwobvvvvvvvvboww",".wobbnnkknnbbow.","..obbllllllbbo..","...obbggggbbo...","....obbggbbo....",".....oooooo....."],"pal":{"o":"#04140a","b":"#1f8a50","l":"#7affc0","k":"#0e4a2a","v":"#06180e","w":"#0e5a34","n":"#0a2a18","g":"#5affd8","m":"#8ab8a0","e":"#5affd8","name":"Nexus Dragon"}}};
  // ⚡ the five Nexus Blips are real kinds (mechs). Each wakes when its Core does (save.apexNexusCores). Only they can use the Cores in battle.
  const NEXUS_ID = {}, NEXUS_NAME = {};
  {
    const tpl = D.kinds.Lioness || Object.values(D.kinds)[0], types = { obsidian: "cosmic", crimson: "spark", cobalt: "splash", amber: "stone", emerald: "sprout" };
    const lines = { obsidian: ["*wings click open*", "Nexus online… mostly", "i'm the first Core. i'm kind of a big deal", "*polishes talons*"], crimson: ["*hood flares, vents glow*", "running warm. as usual", "ssss-ystems nominal", "don't poke the Core"],
      cobalt: ["*glides silently*", "tide levels: nominal", "wing span: excellent", "bzzzt… hello"], amber: ["*clamps open and shut*", "sandstorm protocol: standby", "my tail is a cannon. don't worry about it", "armor integrity 100%"],
      emerald: ["*sniffs, steam from the nostrils*", "i'm a very serious dragon", "canopy scan: all clear", "*vents crackle*"] };
    for (const [id, art] of Object.entries(NEXUS_ART)) {
      NEXUS_ID[art.name] = id; NEXUS_NAME[id] = art.name;
      D.kinds[art.name] = { body: art.body, alt: null, eyes: 5, mouth: false, feet: tpl.feet, dx: 0, move: "walk", speed: 1.0, shifty: false, extra: {}, ghost: false, soul: "", lines: lines[id], colors: [art.pal], default: 0, voice: tpl.voice };
      (D.arena.stats = D.arena.stats || {})[art.name] = { type: types[id], hp: 140, atk: 24, spd: 12, move: "Core Strike", moves: [{ name: "Core Strike", type: types[id], power: 1.3, acc: 1.0 }, { name: "Nexus Dash", type: types[id], power: 0.8, acc: 1.0, fast: true }, { name: "Core Burst", type: types[id], power: 1.9, acc: 0.75 }, { name: "Snack", type: "", power: 0, acc: 1.0, heal: 0.35 }] };
    }
    D.groups.nexus = Object.values(NEXUS_NAME);
  }
  // >>> DEEPNIGHTS
  // 🌙 five withered animatronics for Night Shift nights 5 to 9 (art by tools/deepnights_art.json). Real kinds, but only the dev page's minigame hands them out.
  const DEEP_ART = {"Robo Lamb":{"eyes":5,"body":["..oooo.ooo.oo...",".ollllolsllolo..","oaaolllllllllo..","oaaobllllllsbo..",".oobbsbbbbbboo..","obbssssbbbbbbbbo","obbbbbbbbbbbbbbo","obsbbllllllbbpbo","obbblllnnlllbbbo","osssskkskkkkssoo",".obbbllsllllbbo.","..obr.bbb.brbo.."],"pal":{"o":"#2a2420","b":"#aa9b81","l":"#c5baa3","a":"#7d6d55","r":"#9e8f75","s":"#5a4d3c","k":"#c9c1af","n":"#3a2c24","p":"#b58471","e":"#ffb62a"}},"Robo Duck":{"eyes":5,"body":[".....oo..ooo....","....obbsbbbo....","...obbbbbbbso...","..obbbsbbbbbbo..",".obbbbbbbbbbbbo.","obbssssbbbbbbbbo","obbbbbbbbbbbbbbo","obpbboooooobbpbo","obbboaaasaaobbbo","osssoaasaaaossso",".obbboooooobbbo.","..oob.bbbb.boo.."],"pal":{"o":"#3a2a06","b":"#ba992c","l":"#cab671","a":"#b56d20","r":"#9e8847","s":"#665624","k":"#d1c49d","n":"#3a2a06","p":"#c0844e","e":"#3a2aff"}},"Robo Wolf":{"eyes":5,"body":["o.o.............","oao.oooooo.o....","oaaoobbbbbo.....",".obbbsbbbbbbbbo.","obbbbbbbbbbsbbbo","obbbbbbbbssssbbo","obbbbbbbbssssbbo","obsbbllllllbbpbo","obbblllnnlllbbbo","osssskkkk..sssso",".obbbl.ssslsbbo.","..oob.bbbbbbo..."],"pal":{"o":"#0a0c12","b":"#66676a","l":"#94969b","a":"#434447","r":"#afb0b2","s":"#373636","k":"#c6c4c1","n":"#0a0c12","p":"#71565a","e":"#ff3030"}},"Robo Moth":{"eyes":5,"body":["a..a............",".a.a..oooo..a...","..oo.oaaaao.o...","oo.obbsbbbbbo.o.","oaaobbbbbbbbo.ao","oaaobsssbbbbo..o","o.aobbbbbbbboa.o","obsbbllllllbbpbo",".obblllnnllllbo.",".ossskk.kkksss..","..obbllllllbbo..","...oob.bbbboo..."],"pal":{"o":"#1a1026","b":"#88729d","l":"#bdb0bf","a":"#664a7c","r":"#ab99b9","s":"#4e3e5a","k":"#d1ccc5","n":"#1a1026","p":"#c0849d","e":"#5af0ff"}},"Robo Goldbear":{"eyes":5,"body":[".ooo............","oaaao.......oao.","oaaboooooooobaao",".obrbbssbbbbrbo.","obbbsssbbsssbbbo","obbssssbbssssbbo","obbssssbbssssbbo","obsbbllllllbbpbo","obbblllnnlllbbbo","ossskkkskkkkssso",".obbbllsslllbbo.","..obr.bbbb.rbo.."],"pal":{"o":"#2a1c04","b":"#c89a20","l":"#e6cf7a","a":"#7a5a14","r":"#b8a888","s":"#3a2a0c","k":"#f0e8c8","n":"#2a1c04","p":"#a07a2a","e":"#fff8d0"}}}, DEEP_LINES = {"Robo Lamb": ["*baa… clank*", "my wool is mostly rust now", "do you have a spare ear?", "*creaks softly*"], "Robo Duck": ["*qua… ack*", "my bill got stuck. again", "quack?? (static)", "*splashes in a puddle of oil*"], "Robo Wolf": ["*wires hum*", "i howl at the exit sign", "the jaw hangs. the bite doesn't", "*pads along the vent*"], "Robo Moth": ["*flutters, shedding dust*", "i like the one lightbulb", "my wings are mostly memory", "*bzzzt*"], "Robo Goldbear": ["…", "*the lights flicker*", "i was the first one built. i remember the dust.", "behind you."]};
  const DEEP_KINDS = ["Robo Lamb", "Robo Duck", "Robo Wolf", "Robo Moth"], DEEP_BOSS = "Robo Goldbear", CREW = D.groups.nightShift.slice();
  {
    const tpl = D.kinds["Robo Bear"] || Object.values(D.kinds)[0];
    for (const [name, a] of Object.entries(DEEP_ART)) {
      const mk = (nm, f) => ({ name: nm, ...Object.fromEntries(Object.entries(a.pal).map(([k, v]) => [k, f && !["e", "o", "n"].includes(k) ? v : v])) });
      D.kinds[name] = { body: a.body, alt: null, eyes: a.eyes, mouth: false, feet: tpl.feet, dx: 0, move: "walk", speed: 0.9, shifty: false, extra: {}, ghost: false, soul: "", lines: DEEP_LINES[name], colors: ["Withered", "Faded", "Pale", "Midnight"].map((n) => mk(n)), default: 0, voice: tpl.voice };
    }
  }
  // <<< DEEPNIGHTS
  const isNexusKind = (k) => !!NEXUS_ID[k];                       // only the five Nexus Blips can use the Cores
  const RARE = new Set(D.groups.rare);
  const NIGHT = new Set(D.groups.nightShift);
  const ROBO_BUILD = !!window.__BLIP_DEV;               // 🔩 dev only for now: the Night Shift crew is BUILT at the Bliplabs bench (parts + hearts) instead of won
  const CRYPT = new Set(D.groups.cryptids);
  const KAIJU = new Set([...(D.groups.kaiju || []), ...(D.parkedKinds || [])]), HITS = D.kaijuHits || 3;
  const GIFTS = new Set(D.groups.gifts || []);
  const GIZMOS = new Set(D.groups.gizmos || []), SHOPKEEPER = new Set(D.groups.shopkeeper || []);
  const LEG = new Set(D.groups.legends || []), LEGEND_WORLD = D.legendWorld || {};   // world legends
  const GHOST = new Set(D.groups.ghosts || []);
  const DREAMS = new Set(Object.keys(D.badDreams || {}));          // 🧸 Bad Dreams (plushies until midnight)
  const DREAM_ROBOS = [...DREAMS].filter((k) => D.badDreams[k].big);
  const badDreamHour = () => new Date().getHours() < 6;
  const plushNow = (kind) => !!(KINDS[kind] && KINDS[kind].plush) && !badDreamHour();
  const EGYPT = new Set(D.egyptGods || []), DIG = D.dig || { cols: 6, rows: 5, tries: 8, treasures: 4, hearts: 3 };
  const AWAKEN_FORM = D.awakenForm || {};
  const AWAKEN_CHAIN = D.awakenChain || Object.fromEntries(Object.entries(AWAKEN_FORM).map(([b, f]) => [b, [f]]));   // some Blips awaken up to 3 times
  const AWAKEN_BASE = Object.fromEntries(Object.entries(AWAKEN_CHAIN).flatMap(([b, fs]) => fs.map((f) => [f, b])));
  const STAGE_COSTS = D.stageCosts || [D.crystalCost || 75, 150, 250];
  const awStage = (k) => AWAKEN_BASE[k] ? AWAKEN_CHAIN[AWAKEN_BASE[k]].indexOf(k) + 1 : 0;                                        // ghosts: at night, tap while they glow
  const WORLD_LOOK = {
    "Plant World":  { sky: ["#8fd8a8", "#e8ffd8"], land: ["#4ab85a", "#3a9a4a", "#2f7a3a"], fx: [["leaf", 3], ["petal", 3]], sun: "#fff2a8" },
    "Sweets World": { sky: ["#ffb0d8", "#fff0c8"], land: ["#ff8ab8", "#c8885a", "#a86a3a"], fx: [["sprinkle", 7]], sun: "#fff0f8" },
    "Ocean World":  { sky: ["#0e4a8a", "#3ab0d8"], land: ["#2a7aa8", "#e8d8a0", "#c8b880"], fx: [["bubble", 6]], sun: null },
    "Dino World":   { sky: ["#c8582a", "#ffc87a"], land: ["#5a7a3a", "#6a4a2a", "#4a3418"], fx: [["ash", 5], ["leaf", 1]], sun: "#ffe08a", volcano: true },
    "Space World":  { sky: ["#06061a", "#2a1a5a"], land: ["#5a5a7a", "#8a8aa8", "#6a6a88"], fx: [["star", 5]], sun: null, planet: true },
    "Egypt World":  { sky: ["#e88a3a", "#ffe8b0"], land: ["#e8c878", "#d8b060", "#c89a48"], fx: [["ash", 3]], sun: "#fff4c0" },
    "Bliplabs":     { sky: ["#1d2b3a", "#33485f"], land: ["#3a5068", "#2a3e54", "#22344a"], fx: [["bubble", 3]], sun: null },     // 🧪 the lab (dev only for now)
    "Magma Ridge":  { sky: ["#1a0606", "#8a2a10"], land: ["#2a1818", "#3a2020", "#ff6a1a"], fx: [["ash", 9]], sun: null, magma: true },     // 🌋 a sub-world inside Dino World
  };
  const SUBWORLD = { "Magma Ridge": "Dino World" };
  const WORLDS = D.worlds || [], WORLD_OF = {};          // world Blips are locked until you unlock their world
  if (window.__BLIP_DEV) WORLDS.push({ name: "Bliplabs", icon: "🧪", tab: null, cost: -1, lab: true });      // 🧪 Bliplabs: dev only until it ships
  for (const w of WORLDS) for (const [t, ks] of D.groups.tabs || []) if (t === w.tab) for (const k of ks) WORLD_OF[k] = w.name;
  const EGG_COST = D.eggCost;
  let view = window;                                   // the window the town is in (main page or the pop-out)
  const doc = () => view.document;
  const maxPets = () => 15;                            // up to 15 Blips in town, on any screen
  const SAVE_KEY = "blipville-go-v1";
  const HEART = [".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x.."];
  const ZED = ["xxxx", "..x.", ".x..", "xxxx"];
  const COOKIE = [".cccc.", "cdcccc", "cccdcc", "ccccdc", "cdcccc", ".cccc."];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $ = (id) => doc().getElementById(id) || document.getElementById(id);

  // ------------------------------------------------------------------ save (per device)
  let save = { hearts: 0, hatched: [], pets: [], lastDay: null, lastSeen: null, hatsOwned: [], sound: false, peeked: [], nightsWon: 0, cryptids: [], kaiju: [], gifts: [], worlds: [], world: null, legends: [], ghosts: [], badDreams: [], eventKinds: [], merch: [], merchKinds: [], redeemed: [], trophies: [], stats: {}, awakened: [], awakenLevel: {}, rivalsBeaten: [], skins: [], eventPoints: {}, grudge: {}, transfer: null, skyEclipse: false, board: {}, custom: [] };
  // 💾 save safety: check every field when loading, keep the last good save as a backup, never throw away a damaged save,
  // and tell the player when saving fails instead of failing silently
  const SAVE_DEFAULTS = JSON.parse(JSON.stringify(save)), BAK_KEY = SAVE_KEY + "-backup", BROKEN_KEY = SAVE_KEY + "-broken";
  let saveNote = null, saveFailedAt = 0, saveWarnedAt = 0, lastBackup = 0;
  const numOr = (v, d, lo = 0, hi = Infinity) => (Number.isFinite(+v) && v !== null && v !== "" && typeof v !== "boolean" ? Math.min(hi, Math.max(lo, +v)) : d);
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const out = { ...raw };
    const RN = D.kindRenames || {}, ren = (n) => { if (typeof n !== "string") return n; const i = n.indexOf(":"); return i > 0 ? (RN[n.slice(0, i)] || n.slice(0, i)) + n.slice(i) : (RN[n] || n); };
    for (const [k, v] of Object.entries(out)) if (Array.isArray(v) && k !== "pets") out[k] = v.map(ren);     // renamed Blips keep their place in old saves
    if (Array.isArray(out.pets)) out.pets = out.pets.map((p) => (p && typeof p === "object" && typeof p.kind === "string" ? { ...p, kind: ren(p.kind) } : p));
    if (out.awakenLevel && typeof out.awakenLevel === "object") out.awakenLevel = Object.fromEntries(Object.entries(out.awakenLevel).map(([k, v]) => [ren(k), v]));
    for (const [k, def] of Object.entries(SAVE_DEFAULTS)) {
      if (!(k in raw)) continue;                                   // older saves: missing fields keep their defaults
      const v = out[k];
      if (Array.isArray(def)) out[k] = Array.isArray(v) ? v : typeof v === "string" ? [v] : [];
      else if (typeof def === "number") out[k] = numOr(v, def);
      else if (typeof def === "boolean") out[k] = typeof v === "boolean" ? v : def;
      else if (def && typeof def === "object") out[k] = v && typeof v === "object" && !Array.isArray(v) ? v : {};
      else out[k] = v === null || typeof v === "string" || typeof v === "number" ? v : null;
    }
    for (const [k, def] of Object.entries(SAVE_DEFAULTS)) if (Array.isArray(def) && k !== "pets") out[k] = [...new Set((out[k] || []).filter((x) => typeof x === "string"))];
    out.pets = (out.pets || []).filter((p) => p && typeof p === "object" && typeof p.kind === "string").map((p) => ({ ...p,
      name: String(p.name || p.kind).slice(0, 16), color: numOr(p.color, 0, 0, 999) | 0, hunger: numOr(p.hunger, 10, 0, 100),
      energy: numOr(p.energy, 100, 0, 100), bond: numOr(p.bond, 0), tints: p.tints && typeof p.tints === "object" ? p.tints : {} }));
    return out;
  }
  const readKey = (key) => { const text = localStorage.getItem(key); if (text == null) return { missing: true }; try { return { text, data: JSON.parse(text) }; } catch (e) { return { text }; } };
  try {
    const main = readKey(SAVE_KEY);
    let clean = main.missing ? null : sanitizeSave(main.data);
    if (!main.missing && !clean) {                                  // damaged: keep it, then fall back to the backup
      try { localStorage.setItem(BROKEN_KEY, main.text); } catch (e) { /* no room */ }
      const bak = readKey(BAK_KEY); clean = bak.missing ? null : sanitizeSave(bak.data);
      saveNote = clean ? "💾 Your save was damaged, so Blipville loaded your last backup." : "💾 Your save was damaged and there was no backup, so Blipville started a new town. The damaged save was kept.";
    }
    if (clean) Object.assign(save, clean);
  } catch (e) { /* storage blocked: fresh start, still playable */ }
  if (!save.worlds.includes("Egypt World")) save.worlds.push("Egypt World");     // 🏺 free for everyone; its gods are dug up
  save.gods = save.gods || [];
  save.custom = save.custom || [];
  for (const prefix of save.merch || []) {          // 🎟️ a code redeemed before its Blip arrived: hand out the Blip + skin now
    const m = ((D.merch || {}).items || {})[prefix] || {};
    if (m.kind && D.kinds[m.kind]) {
      const skin = `${m.kind}:${m.name}`; save.skins = save.skins || []; if (!save.skins.includes(skin)) save.skins.push(skin);
      save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(m.kind)) save.merchKinds.push(m.kind);
    }
  }

  // ------------------------------------------------------------------ 🎨 Blip Maker (draw your own Blip for 500 💖)
  const MAKER_COST = 500, MAKER_MAX = 12;
  const MK_TIERS = [["Critter", "🐾", 500], ["Animal", "🦊", 700], ["Rare", "✨", 1000], ["Cryptid", "👣", 1300], ["Kaiju", "🦖", 1600], ["Ghost", "👻", 1800], ["Legend", "👑", 2000]];
  const MK_DMG_CAP = 25, MK_FAST_CAP = 15, MK_MOVES_MAX = 4;
  const mkDefaultMoves = () => [{ name: "Wiggle Hit", type: "splash", dmg: 14, acc: 90, fast: false, heal: 0 }, { name: "Quick Poke", type: "splash", dmg: 9, acc: 100, fast: true, heal: 0 }, { name: "Big Bonk", type: "stone", dmg: 25, acc: 60, fast: false, heal: 0 }];
  function mkCleanMoves(list) {                                  // every block value is clamped here, so nothing can sneak past the 25 damage cap
    const types = Object.keys((D.arena && D.arena.types) || {}), out = [];
    for (const m of Array.isArray(list) ? list : []) {
      if (!m || typeof m.name !== "string" || out.length >= MK_MOVES_MAX) continue;
      const name = m.name.trim().slice(0, 14); if (!/^[A-Za-z0-9 ]{2,14}$/.test(name) || mkNameBad(name)) continue;
      const heal = Math.max(0, Math.min(35, Math.round(+m.heal || 0)));
      const fast = !!m.fast, dmg = Math.max(1, Math.min(fast ? MK_FAST_CAP : MK_DMG_CAP, Math.round(+m.dmg || 1)));
      out.push({ name, type: types.includes(m.type) ? m.type : "splash", dmg: heal ? 0 : dmg, acc: Math.max(50, Math.min(100, Math.round(+m.acc || 100))), fast: heal ? false : fast, heal });
    }
    return out.some((m) => !m.heal) ? out : mkDefaultMoves();
  }
  const mkTier = (t) => MK_TIERS.find((x) => x[0] === t) || MK_TIERS[0];
  const MK_SLOTS = [[".", null, "erase"], ["o", "#4a2a1a", "outline"], ["b", "#ff9a3a", "body"], ["B", "#d8701a", "shade"], ["l", "#ffd09a", "light"], ["p", "#ff7a6a", "cheek"], ["k", "#1a1420", "dark"], ["w", "#f0ecf8", "white"], ["r", "#d03a3a", "red"], ["*", "#2a1408", "eye"]];
  const MK_BAD = ["fuck", "shit", "bitch", "cunt", "pussy", "penis", "vagina", "nazi", "hitler", "rape", "slut", "whore", "nigg", "fagg", "retard", "porn", "suicide"];
  const MK_IP = ["pikachu", "pokemon", "charizard", "eevee", "mewtwo", "mario", "luigi", "yoshi", "bowser", "zelda", "sonic", "kirby", "pacman", "minecraft", "creeper", "mickey", "minnie", "disney", "goofy", "donaldduck", "elsa", "simba", "stitch", "shrek", "spongebob", "patrick", "snoopy", "garfield", "hellokitty", "sanrio", "kuromi", "cinnamoroll", "barbie", "peppapig", "bluey", "batman", "superman", "spiderman", "ironman", "hulk", "thanos", "deadpool", "wolverine", "harrypotter", "voldemort", "yoda", "vader", "mandalorian", "grogu", "naruto", "goku", "luffy", "totoro", "doraemon", "amongus", "sans", "lego", "nintendo", "marvel", "pixar"];
  const mkNorm = (n) => n.toLowerCase().replace(/[0134578@$!]/g, (c) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s", "!": "i" }[c])).replace(/[^a-z]/g, "");
  const mkBadKind = (n) => { const f = mkNorm(n); return MK_BAD.some((w) => f.includes(w)) ? "rude" : (MK_IP.some((w) => (w === "sans" ? f === w : f.includes(w))) ? "ip" : ""); };
  const mkNameBad = (n) => !!mkBadKind(n);
  const mkBadMsg = (n, what) => (mkBadKind(n) === "ip" ? `${what} looks like someone else's character or brand. Please invent your own! 💜` : `Please pick a friendlier ${what.toLowerCase()}. 💜`);
  // 💰 Sell a custom Blip: frees a slot (you can keep up to MAKER_MAX) and gives half the hearts back
  function openSell() {
    let sh = document.getElementById("sellSheet");
    if (!sh) { sh = document.createElement("div"); sh.className = "sheet"; sh.id = "sellSheet"; sh.hidden = true; document.body.appendChild(sh); }
    const list = [];
    for (const raw of save.custom || []) { let c; try { c = JSON.parse(raw); } catch (e) { continue; } if (c && (D.groups.custom || []).includes(c.name)) list.push({ raw, c }); }
    sh.innerHTML = `<div class="card tall"><div class="sheetTitle">💰 Sell a custom Blip</div>
      <div class="muted small">You have ${list.length}/${MAKER_MAX} custom Blips. Selling one gives back <b>half</b> of what its tier cost, and frees up a slot. It leaves your town, and you can only get it back by making it again (or importing its code).</div>
      <div id="slList" style="display:flex;flex-direction:column;gap:6px;margin:10px 0"></div><button class="close" id="slBack">Back</button></div>`;
    const box = sh.querySelector("#slList");
    if (!list.length) box.innerHTML = `<div class="muted small" style="text-align:center">You haven't made any custom Blips yet. 🎨</div>`;
    for (const { raw, c } of list) {
      const t = mkTier(c.tier), back = Math.floor(t[2] / 2), row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);border-radius:10px;padding:6px 8px";
      const th = thumb(c.name, 0, false, 3); row.appendChild(th);
      const nm = document.createElement("div"); nm.style.cssText = "flex:1;text-align:left;font-weight:800"; nm.innerHTML = `${c.name}<br><small style="font-weight:400;opacity:.8">${t[1]} ${t[0]}</small>`; row.appendChild(nm);
      const b = document.createElement("button"); b.className = "peekAll"; b.textContent = `Sell · ${back} 💖`; let armed = false;
      b.onclick = () => {
        if (!armed) { armed = true; b.textContent = "Tap again to sell"; b.classList.add("armed"); setTimeout(() => { armed = false; b.textContent = `Sell · ${back} 💖`; b.classList.remove("armed"); }, 3000); return; }
        sellCustom(c.name, back); openSell();
      };
      row.appendChild(b); box.appendChild(row);
    }
    sh.querySelector("#slBack").onclick = () => openZoo(); openSheet("sellSheet");
  }
  // 🏝️ Floating Island (DEV prototype): fly there with a Gust Blip, find the soul orbs (all in one visit), wake each Steel Crew statue (each needs something different)
  const STEEL_STATUES = [
    { kind: "Steel Wolf", need: "A Metal Blip in your town (not a statue)", ok: () => pets.some((p) => { const st = (D.arena.stats || {})[p.kind] || {}; return (st.type === "metal" || st.type2 === "metal") && !p.kind.startsWith("Steel "); }) },
    { kind: "Steel Hammerhead", need: "Pay 50 💖 to power the statue", cost: 50, ok: () => save.hearts >= 50 },
    { kind: "Steel Alligator", need: "At least 5 Blips in your town", ok: () => pets.length >= 5 },
  ];
  // search spots on the island picture (x, y in the 192 x 108 scene); three of them hide a soul orb
  const ISLAND_SPOTS = [[38, 63], [60, 66], [84, 64], [106, 65], [130, 64], [150, 63], [46, 78], [72, 84], [96, 90], [122, 84], [148, 78], [96, 30]];
  const ISLAND_ORBS = { 2: "Steel Wolf", 7: "Steel Hammerhead", 11: "Steel Alligator" }, ISLAND_STATUE_X = [48, 88, 128];
  const hasFlier = () => pets.some((p) => { const st = (D.arena.stats || {})[p.kind] || {}; return st.type === "gust" || st.type2 === "gust"; });
  let islandDug = {};
  function openIsland() {
    let sh = document.getElementById("islandSheet");
    if (!sh) { sh = document.createElement("div"); sh.className = "sheet"; sh.id = "islandSheet"; sh.hidden = true; document.body.appendChild(sh); }
    save.orbs = save.orbs || [];
    if (!hasFlier()) {
      sh.innerHTML = `<div class="card"><div class="sheetTitle">🏝️ The Floating Island</div><div class="muted small">A tiny island floats high above the clouds. You need a flying Blip (a 🌬️ Gust Blip) in your town to carry you there.</div><button class="close" id="isBack">Back</button></div>`;
      sh.querySelector("#isBack").onclick = () => openZoo(); openSheet("islandSheet"); return;
    }
    const left = STEEL_STATUES.filter((x) => !save.orbs.includes(x.kind) && !isUnlocked(x.kind)).length;
    sh.innerHTML = `<div class="card tall"><div class="sheetTitle">🏝️ The Floating Island</div>
      <div class="muted small">Your flying Blip carried you up! Three soul orbs are hidden here. Tap the spots to search (${left} orb${left === 1 ? "" : "s"} left to find).</div>
      <div id="isScene" style="position:relative;width:100%;aspect-ratio:16/9;background:url(island.png) center/100% 100%;image-rendering:pixelated;border-radius:10px;overflow:hidden;margin:10px 0;flex:none"></div>
      <div class="sheetTitle" style="font-size:15px">🗿 Steel Crew statues</div><div id="isStat" style="display:flex;flex-direction:column;gap:6px;margin:8px 0"></div><button class="close" id="isBack">Back</button></div>`;
    const scene = sh.querySelector("#isScene");
    STEEL_STATUES.forEach((st, i) => {      // the three statues stand inside the temple (grey until they wake)
      const own = isUnlocked(st.kind), th = thumb(st.kind, 0, false, 2);
      th.style.cssText = `position:absolute;left:${ISLAND_STATUE_X[i] / 1.92}%;top:${46 / 1.08}%;width:${16 / 1.92}%;height:auto;image-rendering:pixelated;pointer-events:none;${own ? "" : "filter:grayscale(1) brightness(.85)"}`;
      scene.appendChild(th);
      if (save.orbs.includes(st.kind) && !own) { const o = document.createElement("div"); o.textContent = "🔮"; o.style.cssText = `position:absolute;left:${(ISLAND_STATUE_X[i] + 4) / 1.92}%;top:${34 / 1.08}%;font-size:clamp(12px,4vw,20px);pointer-events:none`; scene.appendChild(o); }
    });
    ISLAND_SPOTS.forEach(([x, y], i) => {
      const orb = ISLAND_ORBS[i], got = orb && (save.orbs.includes(orb) || isUnlocked(orb)), b = document.createElement("button");
      b.style.cssText = `position:absolute;left:${x / 1.92}%;top:${y / 1.08}%;width:11%;height:19%;transform:translate(-50%,-50%);background:none;border:0;color:#fff;font-size:clamp(14px,4.4vw,22px);text-shadow:0 0 6px #c8a0ff;opacity:${islandDug[i] ? 0.5 : 0.9};cursor:pointer`;
      b.textContent = islandDug[i] ? (got ? "🔮" : "·") : "✦"; b.setAttribute("aria-label", "Search here");
      b.onclick = () => {
        if (islandDug[i]) return; islandDug[i] = true;
        if (orb && !got) { save.orbs.push(orb); sfx("fanfare"); vibrate([20, 30, 20]); toast(`🔮 You found a soul orb! It hums like ${orb}.`, 3.5); persist(true); }
        else toast("Nothing here. Keep looking!", 1.6);
        openIsland();
      };
      scene.appendChild(b);
    });
    const box = sh.querySelector("#isStat");
    for (const st of STEEL_STATUES) {
      const own = isUnlocked(st.kind), orb = save.orbs.includes(st.kind), row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);border-radius:10px;padding:6px 8px";
      row.appendChild(thumb(st.kind, 0, !own, 3));
      const nm = document.createElement("div"); nm.style.cssText = "flex:1;text-align:left;font-weight:800"; nm.innerHTML = `${own ? st.kind : "Frozen statue"}<br><small style="font-weight:400;opacity:.8">${own ? "Awake! 💜" : orb ? "🔮 Orb found. Needs: " + st.need : "No orb yet"}</small>`; row.appendChild(nm);
      if (!own) {
        const b = document.createElement("button"); b.className = "peekAll"; b.textContent = "Wake it"; b.disabled = !orb;
        b.onclick = () => {
          if (!st.ok()) { toast(`The orb stays dark. It needs: ${st.need}.`, 3.5); sfx("nope"); return; }
          if (st.cost) { save.hearts -= st.cost; passLast = save.hearts; updateHearts(true); }
          save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(st.kind)) save.merchKinds.push(st.kind);
          save.orbs = save.orbs.filter((k) => k !== st.kind);
          if (pets.length < maxPets()) addPet(st.kind, { quiet: true });
          sfx("fanfare"); vibrate([30, 40, 30]); toast(`✨ The statue cracks... ${st.kind} wakes up!`, 4); persist(true); openIsland();
        };
        row.appendChild(b);
      }
      box.appendChild(row);
    }
    sh.querySelector("#isBack").onclick = () => openZoo(); openSheet("islandSheet");
  }
  function sellCustom(name, back) {
    const mine = pets.filter((p) => p.kind === name);
    if (mine.length >= pets.length) { toast("Your town needs at least one Blip! Change one of your Blips into something else first. 🏡", 4); return; }
    save.custom = (save.custom || []).filter((raw) => { try { return JSON.parse(raw).name !== name; } catch (e) { return true; } });
    for (const p of mine) pets.splice(pets.indexOf(p), 1);
    tidyCookies();
    delete D.kinds[name]; if (D.arena && D.arena.stats) delete D.arena.stats[name]; D.groups.custom = (D.groups.custom || []).filter((n) => n !== name);
    save.hearts += back; passLast = save.hearts; persist(true); updateHearts(true); sfx("coin");      // (passLast: a refund is not hearts you earned, so it gives no pass XP)
    toast(`💰 Sold ${name} for ${back} 💖. ${save.custom.length}/${MAKER_MAX} custom Blips.`, 3.5);
  }
  function registerCustom() {
    const names = [];
    for (const raw of save.custom || []) {
      let c; try { c = JSON.parse(raw); } catch (e) { continue; }
      if (!c || typeof c.name !== "string" || !Array.isArray(c.rows) || c.rows.length !== 12 || !c.rows.every((r) => typeof r === "string" && /^[.obBlpkwr*]{16}$/.test(r))) continue;
      if (mkNameBad(c.name) || !/^[A-Za-z0-9 ]{2,12}$/.test(c.name)) continue;
      if (D.kinds[c.name] && !names.includes(c.name)) continue;                    // never overwrite a real Blip
      const tpl = D.kinds.Blip, pal = { e: "#2a1408" };
      for (const [k, def] of MK_SLOTS) if (def && k !== "*") pal[k] = def;           // missing colours fall back to defaults
      for (const [k] of MK_SLOTS) if (k !== "." && k !== "*" && c.pal && /^#[0-9a-f]{6}$/i.test(c.pal[k] || "")) pal[k] = c.pal[k];
      if (c.pal && /^#[0-9a-f]{6}$/i.test(c.pal["*"] || "")) pal.e = c.pal["*"];
      pal.name = "Original";
      const eyeRow = c.rows.findIndex((r) => r.includes("*"));                       // the game draws the eyes itself: put them where the eyes were painted
      D.kinds[c.name] = { body: c.rows.map((r) => r.replace(/\*/g, "b")), alt: null, eyes: eyeRow >= 1 ? Math.min(10, eyeRow) : 5, mouth: true, feet: tpl.feet, dx: 0, move: "walk", speed: 1.0, shifty: false, extra: {}, ghost: false, soul: "",
        lines: ["i'm one of a kind!", "somebody drew me. 💖", "*wiggles*", "hello! i'm " + c.name + "!", "made with love (and 500 hearts)", ...(c.maker ? ["drawn by " + c.maker + " 💜"] : [])], colors: [pal], default: 0, voice: tpl.voice };
      const mv = mkCleanMoves(c.moves), base = D.arena.stats.Blip;
      (D.arena.stats = D.arena.stats || {})[c.name] = { ...base, type: mv.find((m) => !m.heal).type, move: mv.find((m) => !m.heal).name,
        moves: mv.map((m) => m.heal ? { name: m.name, type: "", power: 0, acc: 1.0, heal: m.heal / 100 } : { name: m.name, type: m.type, power: m.dmg / base.atk, acc: m.acc / 100, fast: m.fast, cap: MK_DMG_CAP }) };
      D.kinds[c.name].customTier = mkTier(c.tier)[0];
      names.push(c.name);
    }
    D.groups.custom = names;
  }
  // 📮 Gallery submissions: the notepad lists every custom Blip as a name + code. Players copy it and send it to the mods.
  function mkSubmitCode(raw, maker) {
    const c = JSON.parse(raw), o = { v: 1, name: c.name, rows: c.rows, pal: c.pal, tier: c.tier, moves: mkCleanMoves(c.moves), maker: (maker || "").slice(0, 20) };
    return "BLIP1:" + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  }
  function openSubmit() {
    let sh = document.getElementById("submitSheet");
    if (!sh) { sh = document.createElement("div"); sh.className = "sheet"; sh.id = "submitSheet"; sh.hidden = true; document.body.appendChild(sh); }
    sh.innerHTML = `<div class="card tall"><div class="sheetTitle">📝 Gallery Notepad</div>
      <div class="muted small">Here's each of your custom Blips with its code. Copy it and send it to a Blipville mod. Every Blip is looked at by a person before anyone else can see it, and that can take a while. Only send Blips you drew yourself!</div>
      <input id="smMaker" maxlength="20" placeholder="Name to credit you (optional)" style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:0;margin:8px 0;text-align:center">
      <textarea id="smPad" readonly style="width:100%;height:220px;box-sizing:border-box;background:#fffbe6;color:#3a2a10;border:0;border-radius:8px;padding:8px;font:12px monospace"></textarea>
      <button class="peekAll lure" id="smCopy">📋 Copy the notepad</button><button class="close" id="smBack">Back</button></div>`;
    const pad = sh.querySelector("#smPad"), maker = sh.querySelector("#smMaker");
    const fill = () => {
      const m = maker.value.trim().replace(/[<>]/g, ""), parts = [];
      for (const raw of save.custom || []) {
        let c; try { c = JSON.parse(raw); } catch (e) { continue; } if (!(D.groups.custom || []).includes(c.name)) continue;
        parts.push(`Name: ${c.name}\nTier: ${mkTier(c.tier)[0]}${m ? `\nMaker: ${m}` : ""}\n${mkSubmitCode(raw, m)}`);
      }
      pad.value = parts.length ? parts.join("\n\n----------\n\n") : "You haven't made any custom Blips yet. 🎨";
    };
    maker.oninput = fill; fill();
    sh.querySelector("#smCopy").onclick = async () => { pad.select(); try { await navigator.clipboard.writeText(pad.value); toast("📋 Copied! Send it to a Blipville mod.", 3); } catch (e) { document.execCommand && document.execCommand("copy"); toast("📋 Copied (or press Ctrl+C)!", 3); } };
    sh.querySelector("#smBack").onclick = () => openZoo(); openSheet("submitSheet");
  }
  // 📥 Import a shared Blip: paste a BLIP1 code (from a friend's Gallery Notepad). Everything is re-checked here, and it costs the same hearts as making it.
  function mkCheck(c) {
    if (!c || c.v !== 1 || typeof c.name !== "string" || !Array.isArray(c.rows) || c.rows.length !== 12 || !c.rows.every((r) => typeof r === "string" && /^[.obBlpkwr*]{16}$/.test(r))) return "That code isn't a Blip.";
    if (!/^[A-Za-z0-9 ]{2,12}$/.test(c.name)) return "That Blip's name isn't allowed.";
    if (mkNameBad(c.name)) return "That Blip has a name that isn't allowed.";
    if (c.rows.join("").replace(/\./g, "").length < 20 || !c.rows.join("").includes("*")) return "That Blip isn't finished (it needs a body and eyes).";
    for (const m of Array.isArray(c.moves) ? c.moves : []) if (!m || typeof m.name !== "string" || mkNameBad(m.name)) return "One of that Blip's moves has a name that isn't allowed.";
    return "";
  }
  function importBlips(text) {
    const codes = String(text || "").match(/BLIP1:[A-Za-z0-9+\/=]+/g) || [], out = [];
    if (!codes.length) return ["❌ I can't see a Blip code in there. It starts with BLIP1:"];
    for (const code of codes.slice(0, 6)) {
      let c; try { c = JSON.parse(decodeURIComponent(escape(atob(code.slice(6))))); } catch (e) { out.push("❌ One code is broken (maybe it got cut off when copying)."); continue; }
      const bad = mkCheck(c); if (bad) { out.push("❌ " + bad); continue; }
      if (D.kinds[c.name]) { out.push(`❌ You already have a Blip called ${c.name}.`); continue; }
      if ((save.custom || []).length >= MAKER_MAX) { out.push(`❌ You can keep up to ${MAKER_MAX} custom Blips.`); break; }
      const tier = mkTier(c.tier), cost = tier[2];
      if (save.hearts < cost) { out.push(`❌ ${c.name} is a ${tier[0]}-tier Blip and costs ${cost} 💖 to add. You have ${save.hearts}.`); continue; }
      const maker = typeof c.maker === "string" ? c.maker.replace(/[^A-Za-z0-9 ]/g, "").trim().slice(0, 20) : "";
      save.hearts -= cost;
      (save.custom = save.custom || []).push(JSON.stringify({ name: c.name, rows: c.rows, pal: c.pal, tier: tier[0], moves: mkCleanMoves(c.moves), maker }));
      registerCustom(); out.push(`✅ ${c.name} (${tier[1]} ${tier[0]} tier)${maker ? " by " + maker : ""} was added! −${cost} 💖`);
    }
    persist(true); updateHearts(true); return out;
  }
  function openImport() {
    let sh = document.getElementById("importSheet");
    if (!sh) { sh = document.createElement("div"); sh.className = "sheet"; sh.id = "importSheet"; sh.hidden = true; document.body.appendChild(sh); }
    sh.innerHTML = `<div class="card tall"><div class="sheetTitle">📥 Add a friend's Blip</div>
      <div class="muted small">Paste a Blip code from a friend's Gallery Notepad (it starts with BLIP1:). It costs the same hearts as making that Blip yourself, and every code is checked again here. You can paste a few at once.</div>
      <textarea id="imText" placeholder="BLIP1:…" style="width:100%;height:160px;box-sizing:border-box;background:#fffbe6;color:#3a2a10;border:0;border-radius:8px;padding:8px;font:12px monospace;margin-top:8px"></textarea>
      <div id="imOut" class="small" style="margin:8px 0;min-height:20px;white-space:pre-line"></div>
      <button class="peekAll lure" id="imGo">📥 Add it</button><button class="close" id="imBack">Back</button></div>`;
    sh.querySelector("#imGo").onclick = () => { const r = importBlips(sh.querySelector("#imText").value); sh.querySelector("#imOut").textContent = r.join("\n"); if (r.some((x) => x.startsWith("✅"))) { sfx("fanfare"); sh.querySelector("#imText").value = ""; } };
    sh.querySelector("#imBack").onclick = () => openZoo(); openSheet("importSheet");
  }
  // 🛍️ Blipshop: mods approve a player's code (Actions → "Blipshop") and it shows up here for everyone to add
  const COMMUNITY_URLS = ["https://raw.githubusercontent.com/Johnblip189/Blipville/main/community.json", "../community.json"];
  async function loadCommunity() {
    for (const u of COMMUNITY_URLS) {
      try { const r = await fetch(u + (u.includes("?") ? "&" : "?") + "t=" + Math.floor(Date.now() / 120000), { cache: "no-store" }); if (!r.ok) continue; const j = await r.json(); return (Array.isArray(j.blips) ? j.blips : []).slice(0, 200); } catch (e) { /* try the next one */ }
    }
    return null;
  }
  function mkPreview(c) {
    const cv = document.createElement("canvas"); cv.width = 16; cv.height = 12; cv.style.cssText = "width:96px;height:72px;image-rendering:pixelated";
    const pal = {}; for (const [k, def] of MK_SLOTS) if (def) pal[k] = def;
    for (const [k] of MK_SLOTS) if (k !== "." && c.pal && /^#[0-9a-f]{6}$/i.test(c.pal[k] || "")) pal[k] = c.pal[k];
    const eye = c.pal && /^#[0-9a-f]{6}$/i.test(c.pal["*"] || "") ? c.pal["*"] : "#2a1408", x = cv.getContext("2d");
    c.rows.forEach((r, y) => [...r].forEach((ch, i) => { if (ch === ".") return; x.fillStyle = ch === "*" ? eye : (pal[ch] || pal.b); x.fillRect(i, y, 1, 1); }));
    return cv;
  }
  function openBlipPreview(c, it) {                                // 🔍 a close-up of a Blipshop Blip: big art, who made it, its moves and the price
    let sh = document.getElementById("blipPreview");
    if (!sh) { sh = document.createElement("div"); sh.className = "sheet"; sh.id = "blipPreview"; sh.hidden = true; document.body.appendChild(sh); }
    const tier = mkTier(c.tier), have = !!D.kinds[c.name], mv = mkCleanMoves(c.moves), types = (D.arena && D.arena.types) || {};
    const maker = it.maker ? String(it.maker).replace(/[^A-Za-z0-9 ]/g, "").slice(0, 20) : "";
    sh.innerHTML = `<div class="card tall"><div class="sheetTitle">🔍 ${c.name.replace(/[<>&]/g, "")}</div>
      <div style="text-align:center"><div id="bpArt" style="display:inline-block;animation:bpBob 1.6s ease-in-out infinite"></div></div>
      <div class="muted" style="text-align:center">${tier[1]} ${tier[0]} tier${maker ? " · drawn by " + maker : ""}</div>
      <div id="bpMoves" style="margin:10px 0"></div>
      <button class="peekAll lure" id="bpAdd"></button><button class="close" id="bpBack">Back to the Blipshop</button></div>
      <style>@keyframes bpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}</style>`;
    const cv = mkPreview(c); cv.style.width = "192px"; cv.style.height = "144px"; sh.querySelector("#bpArt").appendChild(cv);
    const box = sh.querySelector("#bpMoves");
    for (const m of mv) {
      const row = document.createElement("div"); row.className = "small"; row.style.cssText = "background:#ffffff14;border-radius:8px;padding:5px 8px;margin:3px 0";
      const ty = (types[m.type] || ["", ""])[0] || "";
      row.textContent = m.heal ? `💚 ${m.name}: heals ${m.heal}% (once per battle)` : `${ty} ${m.name}: ${m.dmg} damage · ${m.acc}% accuracy${m.fast ? " · fast" : ""}`;
      box.appendChild(row);
    }
    const add = sh.querySelector("#bpAdd"); add.textContent = have ? "✓ You have it" : `Add to my Blips · ${tier[2]} 💖`; add.disabled = have;
    add.onclick = () => { const r = importBlips(it.code); toast(r[0], 3.5); if (r[0].startsWith("✅")) { sfx("fanfare"); openCommunity(); } };
    sh.querySelector("#bpBack").onclick = () => openCommunity(); openSheet("blipPreview");
  }
  async function openCommunity() {
    let sh = document.getElementById("communitySheet");
    if (!sh) { sh = document.createElement("div"); sh.className = "sheet"; sh.id = "communitySheet"; sh.hidden = true; document.body.appendChild(sh); }
    sh.innerHTML = `<div class="card tall"><div class="sheetTitle">🛍️ Blipshop</div>
      <div class="muted small">Blips drawn by other players. A mod looked at every one before it was added. Tap a Blip to see it up close. Adding one costs the same hearts as making it yourself.</div>
      <div id="cmList" style="margin:8px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px"></div>
      <button class="close" id="cmBack">Back</button></div>`;
    sh.querySelector("#cmBack").onclick = () => openZoo(); openSheet("communitySheet");
    const list = sh.querySelector("#cmList"); list.textContent = "Loading…";
    const items = await loadCommunity();
    if (!items) { list.textContent = "Couldn't load the list. Try again in a bit."; return; }
    if (!items.length) { list.textContent = "Nothing here yet. Draw a Blip in the Maker and send it to a mod from the Gallery Notepad!"; return; }
    list.textContent = "";
    for (const it of items.slice().reverse()) {
      let c; try { c = JSON.parse(decodeURIComponent(escape(atob(String(it.code || "").slice(6))))); } catch (e) { continue; }
      if (mkCheck(c)) continue;
      const tier = mkTier(c.tier), have = !!D.kinds[c.name], d = document.createElement("div");
      d.style.cssText = "background:#ffffff14;border-radius:10px;padding:8px;text-align:center";
      const pv = mkPreview(c); pv.style.cursor = "pointer"; pv.title = "Tap to see it up close"; pv.onclick = () => openBlipPreview(c, it); d.appendChild(pv);
      const n = document.createElement("div"); n.style.fontWeight = "700"; n.textContent = c.name; d.appendChild(n);
      const m = document.createElement("div"); m.className = "muted small"; m.textContent = `${tier[1]} ${tier[0]}${it.maker ? " · by " + String(it.maker).replace(/[^A-Za-z0-9 ]/g, "").slice(0, 20) : ""}`; d.appendChild(m);
      const b = document.createElement("button"); b.className = "peekAll"; b.style.marginTop = "6px";
      b.textContent = have ? "✓ You have it" : `Add · ${tier[2]} 💖`; b.disabled = have;
      b.onclick = () => { const r = importBlips(it.code); toast(r[0], 3.5); if (r[0].startsWith("✅")) { b.textContent = "✓ You have it"; b.disabled = true; sfx("fanfare"); } };
      d.appendChild(b);
      const rp = document.createElement("button"); rp.className = "peekAll"; rp.style.cssText = "margin-top:4px;opacity:.7;font-size:11px"; rp.textContent = "🚩 Report";
      rp.onclick = async () => { const t = `Blipshop report: ${c.name} (${it.id})`; try { await navigator.clipboard.writeText(t); } catch (e) { /* ignore */ } toast("📋 Copied. Send it to a Blipville mod and they'll look.", 4); };
      d.appendChild(rp); list.appendChild(d);
    }
  }
  function openMaker() {
    let sh = document.getElementById("makerSheet");
    if (!sh) {
      sh = document.createElement("div"); sh.className = "sheet"; sh.id = "makerSheet"; sh.hidden = true;
      sh.innerHTML = `<div class="card tall"><div class="sheetTitle">🎨 Blip Maker</div>
        <div class="muted small">Draw your own Blip, pick its tier, and it joins your Zoo! Higher tiers cost more 💖.</div>
        <details style="margin:6px 0;font-size:13px"><summary>📜 Blip Maker guidelines</summary><ul style="margin:4px 0;padding-left:18px;line-height:1.4">
          <li>Keep it friendly: no hateful, sexual, gory or scary-on-purpose art, and no real people, logos or text that insults someone.</li>
          <li>Make it <b>your own</b>: no copyrighted or trademarked characters (cartoon, game, anime, movie or brand mascots) and no copies of other people's art.</li>
          <li>Give it eyes (the <b>eye</b> colour) and draw at least 20 pixels.</li>
          <li>Names are 2-12 letters, numbers or spaces, and can't be a rude word or an existing Blip.</li>
          <li>You can keep up to ${MAKER_MAX} custom Blips. They live on your device only.</li></ul></details>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin:8px 0">
          <canvas id="mkCv" width="16" height="12" style="width:256px;height:192px;image-rendering:pixelated;background:#2a2248;border-radius:8px;touch-action:none;cursor:crosshair"></canvas>
          <div id="mkSw" style="display:grid;grid-template-columns:repeat(2,auto);gap:4px;align-content:start"></div></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:6px"><button class="peekAll" id="mkMir">↔ Mirror</button><button class="peekAll" id="mkTpl">🐾 Start from a Blip</button><button class="peekAll" id="mkClr">🧽 Clear</button><button class="peekAll" id="mkAi">🤖 Build with AI</button></div>
        <div style="text-align:center"><canvas id="mkPrev" width="64" height="52" style="image-rendering:pixelated"></canvas></div>
        <details open style="margin-top:6px"><summary style="font-size:14px">⚙️ Moves (build with blocks · max ${MK_DMG_CAP} damage)</summary><div id="mkMoves"></div><button class="peekAll" id="mkAddMove">➕ Add a move</button></details>
        <select id="mkTier" style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:0;margin-top:6px">${MK_TIERS.map((t) => `<option value="${t[0]}">${t[1]} ${t[0]} tier · ${t[2]} 💖</option>`).join("")}</select>
        <input id="mkName" maxlength="12" placeholder="Name your Blip" style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:0;margin:6px 0;text-align:center">
        <label style="display:flex;gap:6px;align-items:center;font-size:13px;justify-content:center;margin:4px 0"><input type="checkbox" id="mkOk"> I drew this myself and followed the guidelines</label>
        <button class="peekAll lure" id="mkMake">✨ Make it</button>
        <button class="close" id="mkBack">Back</button></div>`;
      document.body.appendChild(sh);
      const cv = sh.querySelector("#mkCv"), g = cv.getContext("2d"), pv = sh.querySelector("#mkPrev");
      const col = Object.fromEntries(MK_SLOTS.map((m) => [m[0], m[1]])), grid_ = Array.from({ length: 12 }, () => Array(16).fill("."));
      let cur = "b", down = false;
      const swEl = sh.querySelector("#mkSw");
      for (const [k, c, label] of MK_SLOTS) {
        const r = document.createElement("div"); r.dataset.k = k; r.style.cssText = "display:flex;align-items:center;gap:4px;padding:2px 4px;border-radius:6px;border:2px solid transparent;cursor:pointer;font-size:13px";
        r.innerHTML = (c ? `<input type="color" value="${c}" style="width:26px;height:22px;border:0;padding:0;background:none">` : `<span style="width:26px;text-align:center">⌫</span>`) + `<span>${label}</span>`;
        r.onclick = () => { cur = k; draw(); };
        const inp = r.querySelector("input"); if (inp) inp.oninput = (e) => { col[k] = e.target.value; draw(); };
        swEl.appendChild(r);
      }
      const rowsOut = () => grid_.map((r) => r.join(""));
      function draw() {
        g.clearRect(0, 0, 16, 12);
        for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) { const k = grid_[y][x]; if (k !== ".") { g.fillStyle = col[k]; g.fillRect(x, y, 1, 1); } }
        const pc = pv.getContext("2d"); pc.clearRect(0, 0, 64, 52); pc.imageSmoothingEnabled = false; pc.drawImage(cv, 0, 0, 64, 48);
        [...swEl.children].forEach((r) => (r.style.borderColor = r.dataset.k === cur ? "#ffd23a" : "transparent"));
      }
      const paint = (e) => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 16), y = Math.floor((e.clientY - r.top) / r.height * 12); if (x >= 0 && y >= 0 && x < 16 && y < 12) { grid_[y][x] = cur; draw(); } };
      cv.onpointerdown = (e) => { down = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); paint(e); };
      cv.onpointermove = (e) => down && paint(e);
      cv.onpointerup = cv.onpointercancel = () => { down = false; };
      sh.querySelector("#mkMir").onclick = () => { for (const r of grid_) for (let x = 0; x < 8; x++) r[15 - x] = r[x]; draw(); };
      sh.querySelector("#mkClr").onclick = () => { grid_.forEach((r) => r.fill(".")); draw(); };
      sh.querySelector("#mkTpl").onclick = () => {
        const b = D.kinds.Blip, p0 = b.colors[0]; b.body.forEach((r, y) => [...r].forEach((ch, x) => { grid_[y][x] = /[.obBlpkwr*]/.test(ch) ? ch : "o"; }));
        for (const [k] of MK_SLOTS) if (k !== "." && k !== "*" && p0[k]) col[k] = p0[k]; if (p0.e) col["*"] = p0.e;
        swEl.querySelectorAll("input").forEach((i, n) => { const k = swEl.children[n + 1].dataset.k; if (col[k]) i.value = col[k]; }); draw();
      };
      const tierSel = sh.querySelector("#mkTier"), makeBtn = sh.querySelector("#mkMake");
      const priceTxt = () => { makeBtn.textContent = `✨ Make it · ${mkTier(tierSel.value)[2]} 💖`; };
      tierSel.onchange = priceTxt; priceTxt();
      let mv = mkDefaultMoves();
      const mvBox = sh.querySelector("#mkMoves"), types = Object.keys(D.arena.types);
      const chip = (bg, html) => `<span style="display:inline-flex;align-items:center;gap:4px;background:${bg};border-radius:6px;padding:3px 8px;margin:2px;font-size:12px;color:#fff">${html}</span>`;
      function renderMoves() {
        mvBox.innerHTML = "";
        mv.forEach((m, i) => {
          const d = document.createElement("div"); d.style.cssText = "border:2px solid #ffffff22;border-radius:8px;padding:6px;margin:6px 0";
          const capNow = m.fast ? MK_FAST_CAP : MK_DMG_CAP;
          d.innerHTML = `<div style="display:flex;gap:6px"><input data-f="name" value="${m.name}" maxlength="14" style="flex:1;padding:4px;border-radius:6px;border:0"><button data-f="del" class="peekAll">✕</button></div>
            ${m.heal ? chip("#3a9a5a", `🍪 Heal <input data-f="heal" type="number" min="10" max="35" value="${m.heal}" style="width:46px"> % (once per battle)`)
                     : chip("#c0402a", `⚔️ Hit <input data-f="dmg" type="number" min="1" max="${capNow}" value="${m.dmg}" style="width:46px"> dmg (max ${capNow})`) + chip("#3a6ac0", `🎯 Accuracy <input data-f="acc" type="number" min="50" max="100" value="${m.acc}" style="width:46px"> %`) + chip("#a07a1a", `⚡ Fast <input data-f="fast" type="checkbox" ${m.fast ? "checked" : ""}>`) + chip("#7a3ac0", `🏷️ Type <select data-f="type">${types.map((t) => `<option value="${t}" ${t === m.type ? "selected" : ""}>${D.arena.types[t][1]}</option>`).join("")}</select>`)}
            ${chip("#555", `<label>🔁 Heal instead <input data-f="isheal" type="checkbox" ${m.heal ? "checked" : ""}></label>`)}`;
          d.addEventListener("change", (e) => {
            const f = e.target.dataset.f; if (!f) return;
            if (f === "name") m.name = e.target.value; else if (f === "dmg") m.dmg = Math.max(1, Math.min(m.fast ? MK_FAST_CAP : MK_DMG_CAP, Math.round(+e.target.value || 1)));
            else if (f === "acc") m.acc = Math.max(50, Math.min(100, Math.round(+e.target.value || 100))); else if (f === "heal") m.heal = Math.max(10, Math.min(35, Math.round(+e.target.value || 20)));
            else if (f === "fast") { m.fast = e.target.checked; if (m.fast) m.dmg = Math.min(m.dmg, MK_FAST_CAP); } else if (f === "type") m.type = e.target.value;
            else if (f === "isheal") { m.heal = e.target.checked ? 20 : 0; if (!m.heal) m.dmg = Math.min(m.dmg || 10, MK_DMG_CAP); if (m.heal) m.fast = false; }
            renderMoves();
          });
          d.querySelector('[data-f="del"]').onclick = () => { mv.splice(i, 1); renderMoves(); };
          mvBox.appendChild(d);
        });
        sh.querySelector("#mkAddMove").hidden = mv.length >= MK_MOVES_MAX;
      }
      sh.querySelector("#mkAddMove").onclick = () => { mv.push({ name: "New Move", type: "splash", dmg: 10, acc: 90, fast: false, heal: 0 }); renderMoves(); };
      renderMoves();
      // 🤖 Build with AI: copy a ready-made prompt for any AI chat, then paste its answer back to fill the maker in
      const aiPrompt = () => `I'm making a custom pixel Blip for the game Blipville. Please invent an ORIGINAL character (no copyrighted or trademarked characters, no real people, keep it friendly) and reply with ONE JSON code block and nothing else.

Format:
{
  "name": "2-12 letters, numbers or spaces",
  "tier": "one of: ${MK_TIERS.map((t) => t[0]).join(", ")}",
  "rows": [ exactly 12 strings, each exactly 16 characters ],
  "pal": { "o": "#rrggbb", "b": "#rrggbb", "B": "#rrggbb", "l": "#rrggbb", "p": "#rrggbb", "k": "#rrggbb", "w": "#rrggbb", "r": "#rrggbb", "*": "#rrggbb" },
  "moves": [ up to 4 of { "name": "2-14 letters/numbers/spaces", "type": "one of: ${Object.keys(D.arena.types).join(", ")}", "dmg": 1-25, "acc": 50-100, "fast": false, "heal": 0 } ]
}

Rules for "rows" (a 16 wide by 12 tall pixel picture, drawn as text):
- "." = see-through   "o" = dark outline   "b" = main body colour   "B" = darker shade of the body (use it along the bottom and right edges)
- "l" = light colour (belly, muzzle, highlights)   "p" = cheeks   "k" = very dark detail   "w" = white   "r" = red
- "*" = the eye colour. Put a 2x2 block of "*" for each eye at rows 5-6 (counting from 0): columns 4-5 and columns 10-11. The game also draws the eyes on top.
- Fill at least 20 pixels, and make sure "pal" gives a hex colour for every letter you used.

How to make it GOOD (not a plain round blob):
1. Pick one clear animal or creature and give it a recognisable SILHOUETTE: ears, horns, a crest, spikes, wings, a tail or tentacles that stick out past the round body (rows 0-3 and the left and right edges are where these go). Do not just draw a smooth circle with a face.
2. Shade it: use "B" along the bottom and the right edge of every colour area, and "l" for a lighter belly, muzzle or chest. Add 2-3 small details that tell the character apart (stripes, spots, a scar, a belt, a leaf, a gem) using "k", "w", "r" or "p".
3. Use colours that suit the idea and look good together. Pick a darker outline colour than the body, never a plain black.
4. Keep the eye area (rows 5-6, around the eyes) plain body colour so the eyes read clearly.
5. Think of the picture as a small sticker: bold shapes, clear outline, nothing noisy.

Here is a well-drawn example to match in quality (a fox). Notice the pointed ears, the shaded edges, the light muzzle and the dark nose:
${JSON.stringify({ rows: ["o..............o", "oo............oo", "oro..........oro", "orBooooooooooBro", "obbbbbbbbbbbbbBo", "obbb**bbbb**bbBo", "obbb**bbbb**bbBo", "oBllbbbbbbbbllBo", ".oBlllllkkllBBo.", "..oBlllllllBBo..", "...oBBBBBBBBo...", "....oooooooo...."], pal: {"o": "#3a1606", "b": "#f07a2a", "B": "#c8561a", "l": "#fff4ea", "p": "#ff9a8a", "k": "#1a0a04", "r": "#8a3a1a", "w": "#ffffff", "*": "#1a0a04"} })}

Rules for "moves": at most 4, at least one attack. Attacks have dmg 1-25 (fast moves max 15). A heal move has "heal" 10-35 and "dmg" 0. Give the moves names that fit the character.

My idea for the Blip: ` + "(describe your Blip here, e.g. a sleepy storm cloud with a tiny umbrella)";
      sh.querySelector("#mkAi").onclick = () => {
        let box = sh.querySelector("#mkAiBox");
        if (box) { box.hidden = !box.hidden; return; }
        box = document.createElement("div"); box.id = "mkAiBox"; box.style.cssText = "border:2px solid #ffffff22;border-radius:8px;padding:8px;margin:6px 0;font-size:13px";
        box.innerHTML = `<div class="muted small" style="margin-bottom:6px">1) Copy the prompt, 2) paste it into any AI chat and add your idea at the end, 3) paste the AI's answer here. It fills the maker in so you can tweak it before making it. Anything the AI breaks (like damage over ${MK_DMG_CAP}) is fixed for you.</div>
          <button class="peekAll" id="mkAiCopy">📋 Copy the AI prompt</button>
          <textarea id="mkAiIn" rows="5" placeholder="Paste the AI's JSON answer here" style="width:100%;box-sizing:border-box;margin-top:6px;padding:6px;border-radius:8px;border:0;font-family:monospace;font-size:12px"></textarea>
          <button class="peekAll lure" id="mkAiGo">⬇️ Fill in the maker</button>`;
        sh.querySelector("#mkClr").parentNode.after(box);
        box.querySelector("#mkAiCopy").onclick = async () => { try { await navigator.clipboard.writeText(aiPrompt()); toast("Prompt copied! Paste it into an AI chat. 🤖", 3); } catch (e) { box.querySelector("#mkAiIn").value = aiPrompt(); toast("Couldn't copy. The prompt is in the box: select it and copy.", 4); } };
        box.querySelector("#mkAiGo").onclick = () => {
          let txt = box.querySelector("#mkAiIn").value.trim().replace(/^```(?:json)?/i, "").replace(/```\s*$/, "").trim(), c;
          const i = txt.indexOf("{"), j = txt.lastIndexOf("}"); if (i >= 0 && j > i) txt = txt.slice(i, j + 1);
          try { c = JSON.parse(txt); } catch (e) { toast("That doesn't look like the AI's JSON answer. Paste the whole code block.", 4); return; }
          if (!c || !Array.isArray(c.rows) || c.rows.length !== 12) { toast("The picture needs exactly 12 rows.", 4); return; }
          const rows = c.rows.map((r) => String(r)); if (!rows.every((r) => /^[.obBlpkwr*]{16}$/.test(r))) { toast("Every row must be exactly 16 characters using only . o b B l p k w r *", 5); return; }
          rows.forEach((r, y) => [...r].forEach((ch, x) => { grid_[y][x] = ch; }));
          for (const [k] of MK_SLOTS) if (k !== ".") { const v = c.pal && c.pal[k]; if (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v)) col[k] = v; }
          [...swEl.children].forEach((r) => { const inp = r.querySelector("input"); if (inp && col[r.dataset.k]) inp.value = col[r.dataset.k]; });
          if (typeof c.name === "string") sh.querySelector("#mkName").value = c.name.replace(/[^A-Za-z0-9 ]/g, "").slice(0, 12);
          if (MK_TIERS.some((t) => t[0] === c.tier)) { tierSel.value = c.tier; priceTxt(); }
          mv = mkCleanMoves(c.moves); renderMoves(); draw();
          toast("Filled in! Check it over, tick the box and make it. ✨", 3.5);
        };
      };
      sh.querySelector("#mkBack").onclick = () => openZoo();
      sh.querySelector("#mkMake").onclick = () => {
        const name = sh.querySelector("#mkName").value.trim().replace(/[:|]/g, "");
        if (!name) { toast("Give your Blip a name first!"); return; }
        if (!/^[A-Za-z0-9 ]{2,12}$/.test(name)) { toast("Names are 2-12 letters, numbers or spaces."); return; }
        if (mkNameBad(name)) { toast(mkBadMsg(name, "That name"), 4); return; }
        if (!sh.querySelector("#mkOk").checked) { toast("Tick the box to say you followed the guidelines."); return; }
        if (D.kinds[name] && !(D.groups.custom || []).includes(name)) { toast(`There's already a Blip called ${name}. Pick another name!`); return; }
        if ((D.groups.custom || []).includes(name)) { toast(`You already made a ${name}!`); return; }
        if ((save.custom || []).length >= MAKER_MAX) { toast(`You can keep up to ${MAKER_MAX} custom Blips.`); return; }
        const rows = rowsOut(); if (rows.join("").replace(/\./g, "").length < 20) { toast("Draw a few more pixels first (at least 20)!"); return; }
        if (!rows.join("").includes("*")) { toast("Your Blip needs eyes! Use the eye colour."); return; }
        for (const m of mv) { const n = (m.name || "").trim(); if (!/^[A-Za-z0-9 ]{2,14}$/.test(n)) { toast("Move names are 2-14 letters, numbers or spaces."); return; } if (mkNameBad(n)) { toast(mkBadMsg(n, "That move name"), 4); return; } }
        if (!mv.some((m) => !m.heal)) { toast("Your Blip needs at least one attack move!"); return; }
        const tier = mkTier(tierSel.value), cost = tier[2];
        if (save.hearts < cost) { toast(`A ${tier[0]}-tier Blip costs ${cost} 💖. You have ${save.hearts}. Care for your Blips to earn more!`, 3.5); return; }
        save.hearts -= cost; const pal = {}; for (const [k, c] of MK_SLOTS) if (c) pal[k] = col[k];
        (save.custom = save.custom || []).push(JSON.stringify({ name, rows, pal, tier: tier[0], moves: mkCleanMoves(mv) }));
        registerCustom(); persist(true); updateHearts(true); sfx("fanfare");
        toast(`🎨 ${name} (${tier[1]} ${tier[0]} tier) was made! Find it in your Zoo.`, 3.5); openZoo();
      };
      draw();
    }
    openSheet("makerSheet");
  }
  registerCustom();
  // 🧬 Chimerix: the Splice Blip (dev only for now). Made at the Bliplabs bench from Zillara + Cosmora. Its bite mutates it.
  const CHIMERIX = { rows: ["..oooo....oooo..", ".oBbbboooobbbBo.", "oBbbbbbllbbbbbBo", "oBbbBbbbbbbBbbBo", "oBbboobbbboobbBo", "oBbb**bbbb**bbBo", "oBbb**bbbb**bbBo", "oBblbooooooblbBo", ".oBowrroorrwoBo.", ".oBoorrrrrrooBo.", "..oBbworrowbBo..", "....oooooooo...."], pal: { o: "#121010", b: "#595552", B: "#383533", l: "#7d7772", r: "#6e2234", w: "#e6e2d5", e: "#ffb814", name: "Original" } };
  function registerLab() {
    if (!window.__BLIP_DEV || D.kinds.Chimerix) return;
    if (!save.robosMig) { save.robosBuilt = save.robosBuilt || []; for (const k of D.groups.nightShift) if (D.unlocks[k] <= save.nightsWon && !save.robosBuilt.includes(k)) save.robosBuilt.push(k); save.robosMig = true; }   // 🔩 crew you already won stays yours
    const tpl = D.kinds.Blip, base = D.arena.stats.Blip;
    D.kinds.Chimerix = { body: CHIMERIX.rows.map((r) => r.replace(/\*/g, "b")), alt: null, eyes: 5, mouth: false, feet: tpl.feet, dx: 0, move: "walk", speed: 1.0, shifty: false, extra: {}, ghost: false, soul: "",
      lines: ["i have a bit of everyone in me.", "*snk snk*", "is this my arm? it's my arm now.", "hello! i'm Chimerix!", "DNA is just a suggestion."], colors: [CHIMERIX.pal], default: 0, voice: tpl.voice };
    D.arena.stats.Chimerix = { ...base, lv: 2, type: "toxic", type2: "cosmic", hp: 110, atk: 22, spd: 10, move: "DNA Bite",
      moves: [{ name: "DNA Bite", type: "toxic", power: 0.68, acc: 0.95, fast: true, mutate: true }, { name: "Shoulder Canno", type: "cosmic", power: 1.09, acc: 0.85 },
              { name: "Grafted Strike", type: "cosmic", power: 0.82, acc: 0.9 }, { name: "Organizer G1", type: "", power: 0, acc: 1, heal: 0.25 }] };
  }
  registerLab();
  let saveTimer = null;
  const SIN_OK = ["wrath", "pride", "greed", "envy", "sloth", "gluttony", "lust"];
  let frozen = false;                                   // set while a loaded save code is taking over
  function persist(now = false) {
    if (frozen) return;
    const write = () => {
      save.pets = pets.map((p) => ({ kind: p.kind, color: p.color, name: p.name, hat: p.hat || null, hat2: p.hat2 || null, fx: p.fx || null, gen: p.gen, trait: p.trait, pc: p.pc || null, prism: !!p.prism, eyeLight: p.eyeLight | 0, pal: p.pal || null, tints: p.tints || {}, hunger: Math.round(p.hunger), energy: Math.round(p.energy), bond: Math.round(p.bond || 0), sin: p.sin || null, sin2: p.sin2 || null, od: p.od | 0 }));
      save.lastSeen = Date.now();
      try {
        const prev = localStorage.getItem(SAVE_KEY);
        if (prev && Date.now() - lastBackup > 60000) {                 // only a save that reads fine becomes the backup
          try { if (sanitizeSave(JSON.parse(prev))) { localStorage.setItem(BAK_KEY, prev); lastBackup = Date.now(); } } catch (e) { /* skip */ }
        }
        localStorage.setItem(SAVE_KEY, JSON.stringify(save)); saveFailedAt = 0;
      } catch (e) {                                                    // private mode or full storage: still playable, but say so
        saveFailedAt = saveFailedAt || Date.now();
        if (Date.now() - saveWarnedAt > 600000) { saveWarnedAt = Date.now(); setTimeout(() => toast("⚠️ Blipville can't save on this device right now (private mode or storage full). Your town still works.", 5), 0); }
      }
    };
    clearTimeout(saveTimer);
    if (now) write(); else saveTimer = setTimeout(write, 400);
  }
  // ------------------------------------------------------------------ sound effects (made with code, off by default)
  let actx = null, noiseBuf = null;
  const lastSfx = {};
  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      actx = new AC();
      noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
      const d = noiseBuf.getChannelData(0); let last = 0;
      for (let i = 0; i < d.length; i++) { last = last * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = last; }
    }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  let lastVoice = 0;
  function voiceBlip(kind) {                     // 🔊 one talking blip in this Blip's voice (same voices as the desktop app)
    if (!save.sound || save.voices === false) return;
    const a = audio(); if (!a) return;
    const t = performance.now() / 1000; if (t - lastVoice < 0.07) return; lastVoice = t;
    const [pitch, wave] = (KINDS[kind] && KINDS[kind].voice) || [440, "tri"];
    const f = pitch * pick([0.94, 1, 1.07]), at = a.currentTime + 0.005;
    const o = a.createOscillator(), g = a.createGain();
    o.type = wave === "tri" ? "triangle" : wave; o.frequency.setValueAtTime(f, at); o.frequency.linearRampToValueAtTime(f * 1.02, at + 0.045);
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(wave === "square" ? 0.06 : 0.12, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    o.connect(g).connect(a.destination); o.start(at); o.stop(at + 0.06);
  }
  function sfx(name) {
    if (!save.sound) return;
    const a = audio(); if (!a) return;
    const nowT = performance.now() / 1000;
    if (nowT - (lastSfx[name] || 0) < ({ thud: 0.8, munch: 0.5 }[name] || 0.08)) return;
    lastSfx[name] = nowT;
    const out = a.createGain(); out.gain.value = 0.5; out.connect(a.destination);
    let at = a.currentTime + 0.01;
    const tone = (f0, f1, dur, vol = 0.35, type = "sine", decay = true) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type === "tri" ? "triangle" : type; o.frequency.setValueAtTime(f0, at); o.frequency.linearRampToValueAtTime(f1, at + dur);
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(type === "square" ? vol * 0.5 : vol, at + 0.005);
      if (decay) g.gain.exponentialRampToValueAtTime(0.0001, at + dur); else g.gain.setValueAtTime(0.0001, at + dur);
      o.connect(g).connect(out); o.start(at); o.stop(at + dur + 0.02); at += dur;
    };
    const noise = (dur, vol = 0.3, swell = false) => {
      const n = a.createBufferSource(), g = a.createGain(); n.buffer = noiseBuf;
      if (swell) { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + dur / 2); g.gain.linearRampToValueAtTime(0.0001, at + dur); }
      else { g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); }
      n.connect(g).connect(out); n.start(at, Math.random() * 0.5); n.stop(at + dur + 0.02); at += dur;
    };
    const rest = (dur) => { at += dur; };
    switch (name) {
      case "boop": tone(520, 820, 0.12); break;
      case "pop": tone(900, 1400, 0.06, 0.3); break;
      case "munch": for (let i = 0; i < 3; i++) { noise(0.05, 0.45); rest(0.06); } break;
      case "whoosh": noise(0.28, 0.35, true); break;
      case "thud": tone(150, 60, 0.14, 0.5); break;
      case "coin": tone(988, 988, 0.07, 0.25, "square", false); tone(1319, 1319, 0.2, 0.25, "square"); break;
      case "crack": noise(0.03, 0.6); rest(0.05); noise(0.04, 0.6); break;
      case "fanfare": for (const f of [523, 659, 784]) tone(f, f, 0.09, 0.3, "tri", false); tone(1047, 1047, 0.3, 0.3, "tri"); break;
      case "zap": tone(1600, 400, 0.15, 0.25, "square"); break;
      case "boing": {
        const o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
        o.frequency.setValueAtTime(260, at); o.frequency.linearRampToValueAtTime(460, at + 0.4);
        lfo.frequency.value = 6.4; lg.gain.value = 60; lfo.connect(lg).connect(o.frequency);
        g.gain.setValueAtTime(0.4, at); g.gain.linearRampToValueAtTime(0.0001, at + 0.4);
        o.connect(g).connect(out); o.start(at); lfo.start(at); o.stop(at + 0.42); lfo.stop(at + 0.42); break;
      }
    }
  }
  function setSound(on, quiet = false) {
    save.sound = on; if (!quiet) persist(true);
    const b = $("soundBtn"); b.innerHTML = `<img class="px" src="icons/px/${on ? "sound" : "mute"}.png" alt="">`; b.setAttribute("aria-label", on ? "Sound on" : "Sound off");
    if (on && !quiet) sfx("boop");
  }

  const awakenLocked = (b) => b === "Anubis" && !isCreator() && !(save.skins || []).includes("Anubis:Duat Gold");      // 🏺 Judge Anubis is code-only for now
  const awLevel = (b) => Math.max(+((save.awakenLevel || {})[b]) || 0, save.awakened.includes(b) ? 1 : 0);
  // ⭐ creator perks: the secret creator code is remembered on this device (never in the save, so save codes don't pass it on)
  const CREATOR = new Set(D.groups.creator || []);
  const isCreator = () => { try { return localStorage.getItem("blipville-creator") === (D.creator || {}).hash; } catch (e) { return false; } };
  const isMod = () => { try { return (D.modHashes || []).includes(localStorage.getItem("blipville-mod")); } catch (e) { return false; } };
  const MODK = new Set(D.modKinds || []);
  const modCode = () => { try { return localStorage.getItem("blipville-mod"); } catch (e) { return null; } };
  const codeOwners = (k) => Object.keys(D.modCodeKinds || {}).filter((h) => D.modCodeKinds[h].includes(k));   // 💎 one moderator code's own Blips
  const SECRET = new Set(D.secretKinds || []);
  for (const k of Object.keys(DEEP_ART)) SECRET.add(k);                          // the deep crew only comes from winning their nights
  const isUnlocked = (k) => PARKED.has(k) ? false : SECRET.has(k) ? (save.merchKinds || []).includes(k) : NEXUS_ID[k] ? (save.apexNexusCores || []).includes(NEXUS_ID[k]) : (save.merchKinds || []).includes(k) || (save.eventKinds || []).includes(k) ? true : (D.groups.eventKinds || []).includes(k) ? false : DREAMS.has(k) ? save.badDreams.includes(k) : EGYPT.has(k) ? save.gods.includes(k) : codeOwners(k).length ? codeOwners(k).includes(modCode()) : MODK.has(k) ? isCreator() || isMod() : CREATOR.has(k) ? isCreator() : AWAKEN_BASE[k] ? awLevel(AWAKEN_BASE[k]) >= awStage(k) && isUnlocked(AWAKEN_BASE[k]) : GHOST.has(k) ? save.ghosts.includes(k) : LEG.has(k) ? save.legends.includes(k) : WORLD_OF[k] ? save.worlds.includes(WORLD_OF[k]) : GIZMOS.has(k) ? (save.gizmos || []).includes(k) : SHOPKEEPER.has(k) ? (save.gizmos || []).length > 0 : GIFTS.has(k) ? save.gifts.includes(k) : KAIJU.has(k) ? save.kaiju.includes(k) : CRYPT.has(k) ? save.cryptids.includes(k) : (RARE.has(k) ? save.hatched.includes(k) : NIGHT.has(k) ? (ROBO_BUILD ? (save.robosBuilt || []).includes(k) : D.unlocks[k] <= save.nightsWon) || (save.robosFound || []).includes(k) : true);

  // ------------------------------------------------------------------ canvas & layout
  const cv = $("world"), ctx = cv.getContext("2d");
  let W = 0, H = 0, S = 5, GROUND = 0, DPR = 1;
  function layout() {
    DPR = Math.min(window.devicePixelRatio || 1, 3);
    W = view.innerWidth; H = view.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    S = clamp(Math.round(Math.min(W / 78, H / 60)), 3, 8);   // phones ≈5, laptops ≈8, the pop-out window ≈5
    const bar = $("bar").getBoundingClientRect();
    GROUND = Math.round(H - (bar.height || 70) - 18);
    for (const p of pets) p.x = clamp(p.x, 8 * S, W - 8 * S);
  }
  window.addEventListener("resize", layout);

  // ------------------------------------------------------------------ pets
  const pets = [];
  let cookies = [];
  let pointer = { x: 0, y: 0 };
  let greeted = {};
  const now = () => performance.now() / 1000;
  const FONT = getComputedStyle(document.body).fontFamily;

  // 🎭 per-Blip personality + pronouns: both are rolled at random when a Blip joins (existing Blips get theirs once, then keep them)
  const GENDERS = { f: { icon: "♀", tag: "she/her" }, m: { icon: "♂", tag: "he/him" }, n: { icon: "✦", tag: "they/them" } };
  const rollGender = () => { const r = Math.random(); return r < 0.4 ? "f" : r < 0.8 ? "m" : "n"; };
  const TRAITS = {
    shy:      { icon: "🫣", name: "Shy", idle: ["...hi. (hi.)", "*hides half behind you*", "please don't look. ...okay look a little.", "i'm fine. just quiet."], pet: ["...oh. okay. nice.", "*pink*"], feed: ["thank you. quietly."], nap: ["*curls up very small*"], wake: ["...was i snoring?"] },
    sassy:    { icon: "💅", name: "Sassy", idle: ["i woke up like this.", "you're lucky i like you.", "*hair flip, no hair*", "obviously i'm the cutest here."], pet: ["finally. took you long enough."], feed: ["about time. i was STARVING. dramatically."], nap: ["do not disturb. iconic."], wake: ["beauty sleep: complete."] },
    lazy:     { icon: "😴", name: "Lazy", idle: ["...five more minutes.", "walking is just falling with extra steps.", "*yawns mid-sentence*", "i could nap. i could always nap."], pet: ["mmm. keep doing that. forever."], feed: ["...chew? ...okay chew."], nap: ["yes. YES."], wake: ["...no."] },
    dramatic: { icon: "🎭", name: "Dramatic", idle: ["WOE. woe is me. ...anyway.", "*gasps at nothing*", "my life is a tragedy. a very cute one.", "behold. i am here."], pet: ["THE PETTING. at last!"], feed: ["a feast! a FEAST!"], nap: ["i shall... perish... (nap)"], wake: ["i return. the world rejoices."] },
    hyper:    { icon: "⚡", name: "Hyper", idle: ["WHEEE!", "i can't stop moving!!", "*vibrates*", "what's that?! and that?! and THAT?!"], pet: ["again again again!!"], feed: ["nom nom NOM!! more!!"], nap: ["i'm not tired. ...zzz"], wake: ["I'M UP! WHAT DID I MISS?!"] },
    grumpy:   { icon: "😾", name: "Grumpy", idle: ["hmph.", "i'm not grumpy. i'm... efficient.", "go away. ...stay though.", "*sighs at the sky*"], pet: ["...fine. a little."], feed: ["it's okay. not great. okay."], nap: ["don't wake me."], wake: ["ugh. morning."] },
    dreamy:   { icon: "🌙", name: "Dreamy", idle: ["did you see that cloud? it was a dragon.", "*stares at nothing, smiling*", "i had a dream i was a star.", "everything is kind of sparkly today."], pet: ["floaty... nice."], feed: ["tastes like a cloud."], nap: ["see you in the dreams."], wake: ["wait, where was i? ...oh. here. nice."] },
    foodie:   { icon: "🍪", name: "Foodie", idle: ["is it snack time? it feels like snack time.", "*sniffs the air*", "i have a theory about cookies.", "i'm not hungry. i'm... prepared."], pet: ["are you holding a snack? no? okay still nice."], feed: ["10/10. would eat again."], nap: ["dreaming about snacks..."], wake: ["did someone say cookie?"] },
  };
  const TRAIT_IDS = Object.keys(TRAITS);
  function makePet(kind, color, name, x) {
    const k = KINDS[kind];
    const p = {
      kind, color: color ?? k.default ?? 0, name: name || pick(D.names), x: x ?? rnd(60, W - 60), y: rnd(140, 260), vx: 0, vy: 0,
      state: "fall", until: 0, target: null, facing: 1, energy: 100, hunger: 10, face: "normal", faceUntil: 0,
      bubble: null, blinkUntil: 0, nextBlink: now() + rnd(1, 4), lastPetReward: -99, nextShift: now() + rnd(6, 12),
      playing: false, napBuddy: false, lastPlay: -99, bond: 0, gen: rollGender(), trait: pick(TRAIT_IDS),
      squashUntil: 0, particles: [],
    };
    return p;
  }
  function addPet(kind, opts = {}) {
    if (pets.length >= maxPets()) { toast(`Town's full! (${maxPets()} Blips max) Send one away first.`); return null; }
    const used = new Set(pets.map((p) => p.name));
    const name = opts.name || pick(D.names.filter((n) => !used.has(n))) || pick(D.names);
    const p = makePet(kind, opts.color, name, opts.x);
    pets.push(p);
    if (!opts.quiet) say(p, `hi! i'm ${name}`, 2.5);
    persist();
    return p;
  }
  const TYPE_CPS = D.typeCps || 32;              // speech bubbles type themselves out, and the Blip "talks" (see voiceBlip)
  const say = (p, text, secs = 3) => { const t = now(); if (pets.length > 8 && secs < 4 && pets.reduce((n, q) => n + (q !== p && q.bubble && q.bubble.until > t ? 1 : 0), 0) >= 4) return;      // a crowded town only shows 4 chatty bubbles at once
    p.bubble = { text, t0: t, voiced: 0, until: Math.max(t + secs, t + text.length / TYPE_CPS + 1.2) }; };
  const typed = (b, t) => Math.min(b.text.length, 1 + Math.floor((t - b.t0) * TYPE_CPS));
  const setFace = (p, face, secs) => { p.face = face; p.faceUntil = now() + secs; };
  const setState = (p, st, secs = 0) => { p.state = st; p.until = now() + secs; };
  const voice = (p, key, fallback) => { const tr = TRAITS[p.trait], tk = tr && tr[key.replace("_lines", "")]; if (tk && Math.random() < 0.5) return pick(tk); const own = (KINDS[p.kind] || {})[key]; return own && own.length ? pick(own) : fallback; };   // 🗣️ a Blip's own line
  const guardHours = () => { const h = new Date().getHours(); return h >= 19 || h < 7; };
  // 🦖 a kaiju can need another Blip first (scene.requires), and some pairs talk to each other when both are in town (scene.pair)
  const kaijuLeft = () => (D.groups.kaiju || []).filter((k) => !isUnlocked(k) && !(((D.scenes || {})[k] || {}).requires && !isUnlocked(D.scenes[k].requires)));
  const pairLines = (p) => { for (const s of Object.values(D.scenes || {})) { const mine = s.pair && s.pair[p.kind]; if (mine && Object.keys(s.pair).filter((o) => o !== p.kind).every((o) => pets.some((q) => q.kind === o))) return mine; } return null; };
  const linesFor = (p) => { let b = linesFor0(p); const t = TRAITS[p.trait], pr = pairLines(p); if (pr) b = b.concat(pr, pr, pr); return t && !plushNow(p.kind) ? b.concat(t.idle, t.idle, t.idle) : b; };
  const linesFor0 = (p) => plushNow(p.kind) ? KINDS[p.kind].plush.lines : (KINDS[p.kind].night_lines && guardHours()) ? KINDS[p.kind].night_lines.concat(KINDS[p.kind].night_lines, KINDS[p.kind].lines) : KINDS[p.kind].pet_lines ? KINDS[p.kind].lines : D.lines.idle.concat(KINDS[p.kind].lines, KINDS[p.kind].lines, (D.seasonLines || {})[season()] || []);
  function burst(p, kind, n) {
    for (let i = 0; i < n; i++) p.particles.push({ kind, x: rnd(-26, 26) * S / 4, y: 13 * S + rnd(-6, 6), vx: rnd(-20, 20), vy: rnd(-70, -40), life: rnd(1, 1.6), born: now() });
  }
  const anubisPerk = (p) => p && (AWAKEN_BASE[p.kind] || p.kind) === "Anubis" && (KINDS[p.kind].colors[p.color % KINDS[p.kind].colors.length] || {}).name === "Duat Gold";      // 🏺 the code skin pays x4
  function reward(p, n) {
    if (anubisPerk(p)) n *= 4;
    save.hearts += n; persist(); updateHearts(true);
    if (p) p.particles.push({ kind: "plus", text: `+${n} 💖`, x: 30 * S / 4, y: 13 * S + 4, vx: 0, vy: -26, life: 1.6, born: now() });
  }

  // friendship 💞 (the same levels as the desktop app)
  const BOND = D.bond || { levels: [0, 10, 30, 70, 150], titles: ["New friend", "Pal", "Buddy", "Best friend", "Soulmate"], gain: {} };
  const bondLevel = (pts) => BOND.levels.filter((n) => pts >= n).length;
  function bondUp(p, how) {
    const before = bondLevel(p.bond || 0);
    p.bond = (p.bond || 0) + (BOND.gain[how] || 1);
    const lv = bondLevel(p.bond);
    if (lv > before) {
      reward(p, 5 * lv); sfx("fanfare"); vibrate([20, 30, 20]);
      say(p, lv < 5 ? `💞 we're ${BOND.titles[lv - 1]}s now!` : "💞 SOULMATES! i'll never leave your side!", 4);
      setFace(p, "happy", 2.5); burst(p, "heart", 10); bump("bond_ups");
    }
  }
  function petIt(p) {
    if (p.state === "sleep") { wake(p); return; }
    sfx("boop"); bump("pets");
    const t = now();
    if (p.od > 0 && p.sin && AWAKEN_BASE[p.kind]) { say(p, p.od >= 2 ? pick(SIN_RUDE[p.sin2 && Math.random() < 0.35 ? p.sin2 : p.sin] || GRUMBLE) : pick(GRUMBLE), 2.5); setFace(p, "surprised", 0.6); return; }   // a twisted Blip won't be petted
    if (t - p.lastPetReward > 6) {
      p.lastPetReward = t; reward(p, 1); bondUp(p, "pet"); eventPoint(p, 1); questTick("pet_any");
      if (EVENT.kinds.includes(p.kind)) questTick("pet_spiky");
    }
    if (p.kind === "Puppet Master" || p.kind === "Bad Dream Puppet Master") {     // 🎭 5 quick taps… if you dare
      p.pmTaps = (p.pmTaps || []).filter((x) => t - x < 2.5).concat(t);
      if (p.pmTaps.length >= 5) { p.pmTaps = []; badDreamRewrite(p); return; }
    }
    say(p, voice(p, "pet_lines", pick(D.lines.pet)), 2.5); setFace(p, "happy", 1.5); burst(p, "heart", 4);
    if (KINDS[p.kind].blush && Math.random() < 0.4) p.blushUntil = now() + 1.5;      // a head pat can be a little much
    if (p.state !== "fall" && p.state !== "held") { p.vy = 260; p.vx = 0; setState(p, "fall"); }
    vibrate(10);
  }
  function feed(p) {
    if (p.state === "sleep") wake(p);
    const cx = clamp(p.x + pick([-1, 1]) * rnd(50, 90), 20, W - 20);
    cookies = cookies.filter((c) => c.owner !== p || p.eating === c);   // 🍪 one waiting cookie per Blip: a new one replaces it
    cookies.push({ x: cx, y: 260, vy: 0, landed: false, owner: p, born: now() }); bump("cookies");
    tidyCookies();
    say(p, voice(p, "feed_lines", "ooh! a cookie!"), 2.5); setFace(p, "surprised", 1);
  }
  function nap(p) {
    if (p.state === "sleep") { wake(p); return; }
    if (p.state !== "held" && p.state !== "fall") { setState(p, "sleep", 20); say(p, voice(p, "nap_lines", "good night..."), 2); }
  }
  function wake(p) { setState(p, "idle", 1.5); say(p, voice(p, "wake_lines", pick(D.lines.wake)), 2.5); setFace(p, "surprised", 0.8); }

  function lift(p, t) {
    const move = KINDS[p.kind].move, moving = p.state === "walk", k = S / 4;
    if (move === "float") return p.state === "sleep" ? 2 * k : (9 + 4 * Math.sin(t * 2.5)) * k;
    if (move === "hop" && moving) return Math.abs(Math.sin(t * 7)) * 12 * k;
    if (move === "flutter" && moving) return (8 + 3 * Math.sin(t * 12)) * k;
    return 0;
  }

  function decide(p, t) {
    if (plushNow(p.kind)) { if (Math.random() < 0.1) say(p, pick(linesFor(p)), 2.5); setState(p, "idle", rnd(4, 9)); return; }   // 🧸 it just sits there… mostly
    const hour = new Date().getHours();
    if (p.energy < 25 || ((hour >= 23 || hour < 6) && Math.random() < 0.15)) { say(p, voice(p, "nap_lines", "*yawn* nap time..."), 2.5); setState(p, "sleep", 20); return; }
    if (p.hunger > 70 && Math.random() < 0.35) say(p, pick(D.lines.hungry), 3);
    const r = Math.random();
    if (r < 0.45) { p.target = rnd(30, W - 30); setState(p, "walk", 12); }
    else if (r < 0.62) { say(p, pick(linesFor(p)), 3); setState(p, "idle", rnd(2, 4)); }
    else setState(p, "idle", rnd(2, 5));
  }

  function dreamBurst(p, plush) {              // 🧸 midnight: the plushie bursts out as its Bad Dream (and flops back at 6 AM)
    if (plush) { say(p, "*flop* …just a plushie again", 2.5); return; }
    say(p, pick(["*RRRIIIP!* 🌙", "*stitches pop* it's midnight…", "*bursts out of the plush*"]), 3); setFace(p, "surprised", 1.2); sfx("boing");
    for (let i = 0; i < 14; i++) p.particles.push({ kind: "stuffing", x: rnd(-20, 20) * S / 4, y: rnd(4, 9) * S, vx: rnd(-90, 90), vy: rnd(-220, -80), life: rnd(0.8, 1.4), born: now() });
  }
  function sparkle(p, n = 1) {
    for (let i = 0; i < n; i++) p.particles.push({ kind: "spark", x: rnd(-34, 34) * S / 4, y: rnd(4, 14 * S), vx: 0, vy: -12, life: rnd(0.8, 1.5),
                                                  born: now(), color: pick(["#ffffff", "#fff27a", "#ffd23a", "#a8d8ff"]) });
  }
  function update(p, t, dt) {
    if (AWAKEN_BASE[p.kind] && Math.random() < 0.05) sparkle(p);        // awakened Blips sparkle
    sinRude(p, t);
    const k = KINDS[p.kind];
    if (t > p.nextBlink) { p.blinkUntil = t + 0.15; p.nextBlink = t + rnd(2, 6); }
    if (k.plush) { const m = plushNow(p.kind); if (p.plushMode !== undefined && p.plushMode !== m) dreamBurst(p, m); p.plushMode = m; }
    if (p.state !== "sleep") p.energy = Math.max(0, p.energy - dt * 0.12);
    p.hunger = Math.min(100, p.hunger + dt * 0.08);
    if (p.playing) return;                           // a game of catch / tag is moving it
    if (k.shifty && t > p.nextShift && p.state !== "sleep" && p.state !== "held") {
      p.nextShift = t + rnd(8, 15); if (k.fade) { p.fadeFrom = p.color; p.fadeT0 = t; } p.color = (p.color + 1) % k.colors.length;
      if (Math.random() < 0.4) say(p, "*changes color*", 1.8);
    }
    const speed = 64 * (S / 4) * (k.speed || 1);
    switch (p.state) {
      case "held": return;
      case "fall": {
        p.vy -= 1900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 8 * S) { p.x = 8 * S; p.vx = -p.vx * 0.6; }
        if (p.x > W - 8 * S) { p.x = W - 8 * S; p.vx = -p.vx * 0.6; }
        if (p.y <= 0) {
          p.y = 0;
          if (p.vy < -320) {
            if (p.vy < -900) { say(p, pick(D.lines.land), 2); sfx("thud"); }
            p.vy = -p.vy * 0.35; p.vx *= 0.7; p.squashUntil = t + 0.15;
          } else { p.vy = 0; p.vx = 0; p.squashUntil = t + 0.2; setState(p, "idle", rnd(0.6, 1.5)); }
        }
        return;
      }
      case "sleep":
        p.energy = Math.min(100, p.energy + dt * 2);
        if (Math.random() < dt * 0.8) p.particles.push({ kind: "z", x: 18 * S / 4, y: 13 * S, vx: 14, vy: -22, life: 2.5, born: t });
        if (p.energy >= 100 && t > p.until) { wake(p); reward(p, 2); bondUp(p, "nap"); questTick("naps"); }
        return;
      case "eat":
        if (t > p.until) {
          const hungry = p.hunger, gain = hungry > 60 ? 5 : hungry >= 25 ? 2 : 0;   // a full Blip still eats, but gives nothing
          if (gain) { reward(p, gain); bondUp(p, "feed"); eventPoint(p, hungry > 60 ? 3 : 1); questTick("feed_hungry"); }
          p.hunger = 0; p.energy = Math.min(100, p.energy + 15);
          cookies = cookies.filter((c) => c !== p.eating); p.eating = null;
          say(p, gain ? pick(D.lines.eat) : pick(["i'm stuffed!", "*too full to move*", "maybe later…"]), 2.5); setFace(p, "happy", 2); burst(p, "heart", 5); setState(p, "idle", 2);
        } else if (Math.random() < 0.3) {
          p.particles.push({ kind: "crumb", x: rnd(-6, 6), y: 6 * S, vx: rnd(-40, 40), vy: rnd(40, 90), life: 0.6, born: t });
        }
        return;
    }
    // a landed cookie for this pet? go get it
    const ck = cookies.find((c) => c.owner === p && c.landed);
    if (ck && (p.state === "idle" || p.state === "walk")) { p.target = ck.x; p.state = "walk"; p.until = t + 10; }
    if (p.state === "walk" && p.target != null) {
      const d = p.target - p.x;
      p.facing = d > 0 ? 1 : -1;
      if (Math.abs(d) <= speed * dt || t > p.until) {
        if (Math.abs(d) <= speed * dt) p.x = p.target;
        p.target = null;
        if (ck && Math.abs(ck.x - p.x) < 30) { p.eating = ck; setState(p, "eat", 1.8); setFace(p, "munch", 1.8); sfx("munch"); }
        else setState(p, "idle", rnd(1, 3));
      } else p.x += speed * dt * p.facing;
    } else if (p.state === "idle" && t > p.until) decide(p, t);
  }

  // ------------------------------------------------------------------ playing together: catch, tag, nap piles
  let plays = [];
  const BALL = [".ooo.", "owwro", "owrro", "orrwo", ".ooo."];
  const headPos = (p) => [p.x, GROUND - p.y - 13 * S + 6];
  function endPlay(play, t, happy = true) {
    if (happy) { questTick("plays"); play.pets.forEach((q) => pets.includes(q) && bondUp(q, "play")); }
    for (const p of play.pets) {
      p.playing = false; p.lastPlay = t;
      if (happy && !["held", "fall", "sleep"].includes(p.state)) { setState(p, "idle", rnd(1.5, 3)); setFace(p, "happy", 1.5); burst(p, "heart", 2); }
    }
    plays = plays.filter((x) => x !== play);
  }
  function playStep(t, dt) {
    const free = pets.filter((p) => !p.playing && p.state === "idle" && t - p.lastPlay > 40);
    outer: for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
      const a = free[i], b = free[j], d = Math.abs(a.x - b.x);
      if (d > 12 * S && d < 40 * S && Math.random() < dt * 0.04) {
        a.playing = b.playing = true;
        plays.push({ type: "ball", pets: [a, b], from: a, to: b, t0: t, throws: 0, n: 4 + Math.floor(Math.random() * 4) });
        say(a, pick(["catch!", `heads up, ${b.name}!`, "wanna play?"]), 2); break outer;
      }
      if (d < 64 * S && Math.random() < dt * 0.015) {
        a.playing = b.playing = true;
        plays.push({ type: "chase", pets: [a, b], runner: a, chaser: b, until: t + 7, swapped: false });
        say(a, pick(["can't catch me!", "tag, you're it!"]), 2); say(b, "hey! get back here!", 2); break outer;
      }
    }
    for (const sl of pets.filter((p) => p.state === "sleep")) for (const p of pets) {
      if (p !== sl && !p.playing && !p.napBuddy && p.state === "idle" && p.energy < 60 && Math.random() < dt * 0.15) {
        p.napBuddy = true; p.target = clamp(sl.x + pick([-1, 1]) * 14 * S, 8 * S, W - 8 * S); setState(p, "walk", 10); say(p, "*yawn* me too...", 2);
      }
    }
    for (const p of pets) if (p.napBuddy && p.state === "idle") { p.napBuddy = false; setState(p, "sleep", 20); say(p, "*snuggles*", 2); }
    for (const play of [...plays]) {
      const [a, b] = play.pets;
      if ([a, b].some((p) => !pets.includes(p) || ["held", "fall", "sleep"].includes(p.state) || !p.playing)) { endPlay(play, t, false); continue; }
      if (play.type === "ball") {
        for (const p of [a, b]) { p.state = "idle"; p.facing = (p === a ? b : a).x > p.x ? 1 : -1; }
        const u = Math.min(1, (t - play.t0) / 0.9), [x0, y0] = headPos(play.from), [x1, y1] = headPos(play.to);
        play.ball = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * 14 * S];
        if (u >= 1) {
          play.throws++; sfx("pop");
          if (Math.random() < 0.5) say(play.to, pick(["got it!", "nice!", "catch!", "woo!"]), 1.2);
          setFace(play.to, "happy", 0.6);
          [play.from, play.to, play.t0] = [play.to, play.from, t];
          if (play.throws >= play.n) { say(play.from, pick(["that was fun!", "good game!", "again later!"]), 2.5); endPlay(play, t); }
        }
      } else {
        const r = play.runner, c = play.chaser, sp = (p) => Math.sqrt(KINDS[p.kind].speed || 1);
        let away = r.x >= c.x ? 1 : -1;
        if ((away > 0 && r.x >= W - 9 * S) || (away < 0 && r.x <= 9 * S)) away = -away;   // cornered: dodge past
        r.x = clamp(r.x + 66 * (S / 4) * away * sp(r) * dt, 8 * S, W - 8 * S);
        const toward = r.x > c.x ? 1 : -1;
        c.x = clamp(c.x + 132 * (S / 4) * toward * sp(c) * dt, 8 * S, W - 8 * S);
        r.facing = away; c.facing = toward; r.state = c.state = "walk";
        if (Math.abs(r.x - c.x) < 6 * S) {
          say(c, "tag! you're it!", 1.8);
          if (!play.swapped) { [play.runner, play.chaser, play.swapped, play.until] = [c, r, true, t + 6]; c.x = clamp(c.x + (c.x > r.x ? 1 : -1) * 8 * S, 8 * S, W - 8 * S); }
          else endPlay(play, t);
        } else if (t > play.until) { say(r, "*pant pant* ok you win", 2); endPlay(play, t); }
      }
    }
  }
  function drawBalls() {
    const s = Math.max(2, Math.round(S * 0.7));
    for (const play of plays) {
      if (play.type !== "ball" || !play.ball) continue;
      const [bx, by] = play.ball;
      BALL.forEach((row, r) => [...row].forEach((ch, c) => {
        if (ch === ".") return; ctx.fillStyle = { w: "#ffffff", r: "#e8303a", o: "#3a2a3a" }[ch];
        ctx.fillRect(bx - 2.5 * s + c * s, by - 2.5 * s + r * s, s, s);
      }));
    }
  }

  function socialize(t) {
    const idle = pets.filter((p) => !p.playing);
    for (let i = 0; i < idle.length; i++) for (let j = i + 1; j < idle.length; j++) {
      const a = idle[i], b = idle[j];
      if (!["idle", "walk"].includes(a.state) || !["idle", "walk"].includes(b.state) || Math.abs(a.x - b.x) > 18 * S) continue;
      const key = a.name + "|" + b.name;
      if (t - (greeted[key] || -999) < 60) continue;
      greeted[key] = t;
      say(a, pick([`hi ${b.name}!`, `oh, ${b.name}!`, `hey ${b.name} :)`]), 2.5);
      say(b, pick([`hi ${a.name}!`, "oh hi!", `${a.name}!! :D`]), 2.5);
      setFace(a, "happy", 1.5); setFace(b, "happy", 1.5);
      a.facing = b.x > a.x ? 1 : -1; b.facing = -a.facing;
    }
  }

  // ------------------------------------------------------------------ pixel art (same rules as the desktop app)
  // sprite letter -> color: a capital letter is a darker shade of its small letter, * is a shine on the body color (1.0 redraws)
  const mixHex = (c1, c2, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(c1.slice(i, i + 2), 16) * (1 - f) + parseInt(c2.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
  const pxCache = new Map();
  // 🎨 Prismate (the Pirate Pass's customizable Blip): two colors you pick, any time. Primary = body + its shades, secondary = the bandana and cheeks.
  const PRISM_PRESETS = ["#ff4a4a", "#ff8a2a", "#ffd23a", "#6ae85a", "#2ad8b8", "#3ab0ff", "#4a5aff", "#9a6aff", "#ff6ac8", "#ffffff", "#8a8a98", "#1a1a26"];
  const prismPal = (pal, pc) => { const P = pc[0], Q = pc[1]; return { ...pal, b: P, B: mixHex(P, "#000000", 0.25), l: mixHex(P, "#ffffff", 0.4), o: mixHex(P, "#000000", 0.78), p: mixHex(Q, "#ffffff", 0.3), s: Q, S: mixHex(Q, "#000000", 0.25), e: mixHex(P, "#000000", 0.85) }; };
  // 🔥 Pirate Pass styles: a player-chosen "paint" that sets any Blip on fire (or ghostfire). Every lit pixel is re-coloured from its own brightness along
  // a flame ramp and flickers on its own beat; dark pixels (outline, eyes) stay as they are. Pick or clear it in the Blip's menu, any time.
  const FIRE_STYLES = { fire: { name: "Fire", icon: "🔥", ramp: ["#7a0a00", "#d8280a", "#ff7a1a", "#ffb02a", "#fff0a0"] }, ghost: { name: "Ghostfire", icon: "👻", ramp: ["#0a3a58", "#1a9ab0", "#3ad8c8", "#9affee", "#ffffff"] } };
  function fireTint(opt, col, x, y, t) {
    const st = opt && opt.live && opt.flame && FIRE_STYLES[opt.flame]; if (!st || typeof col !== "string" || !/^#[0-9a-f]{6}$/i.test(col)) return col;
    const L = (0.3 * parseInt(col.slice(1, 3), 16) + 0.59 * parseInt(col.slice(3, 5), 16) + 0.11 * parseInt(col.slice(5, 7), 16)) / 255; if (L < 0.2) return col;
    const w = 0.5 + 0.5 * Math.sin(t * 7 + x * 1.7 - y * 2.3 + Math.sin(t * 3 + x) * 1.5), v = Math.min(1, Math.max(0, L * 0.55 + w * 0.4 + (6 - y) * 0.03)) * (st.ramp.length - 1), i = Math.min(st.ramp.length - 2, Math.floor(v));
    return mixHex(st.ramp[i], st.ramp[i + 1], v - i);
  }
  function pxColor(pal, ch) {
    if (pal[ch]) return pal[ch];
    const lo = ch.toLowerCase(), key = ch + (pal[lo] || "") + (pal.b || "") + pal.o;
    let c = pxCache.get(key);
    if (!c) {
      c = ch === "*" ? mixHex(pal.b || pal.o, "#ffffff", 0.5) : ch !== lo && pal[lo] ? mixHex(pal[lo], "#000000", 0.25) : pal.o;
      pxCache.set(key, c);
    }
    return c;
  }
  const glitching = (t) => { const p = ((t % 5) + 5) % 5; return p < 0.12 || (p >= 0.24 && p < 0.34); };   // twice, briefly, every 5 s
  const isNight = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
  function grid(kind, colorIdx, opt = {}) {
    let k = KINDS[kind], cols = k.colors;
    if (k.plush && !badDreamHour()) { k = { ...k, body: k.plush.body, eyes: k.plush.eyes, xeye: false }; cols = k.plush.colors; }   // 🧸 plushie by day
    const t = opt.t ?? now(), st = opt.state || "idle";
    let pal = Object.assign({}, cols[colorIdx % cols.length], k.extra || {});
    if (opt.pal && typeof opt.pal === "object") pal = { ...pal, ...opt.pal };
    if (kind === "Prismate" && Array.isArray(opt.pc) && opt.pc.length === 2) pal = prismPal(pal, opt.pc);
    if (k.fade && opt.fade && t - opt.fade[1] < 2) {            // a smooth color change (not a snap)
      let f = (t - opt.fade[1]) / 2; f = f * f * (3 - 2 * f);
      const old = Object.assign({}, cols[opt.fade[0] % cols.length], k.extra || {}), hex = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c), m = {};
      for (const key of Object.keys(pal)) m[key] = hex(pal[key]) && hex(old[key]) ? mixHex(old[key], pal[key], f) : pal[key];
      pal = m;
    }
    if (opt.live && pal.glitch != null && glitching(t + (opt.phase || 0))) pal = Object.assign({}, cols[pal.glitch], k.extra || {});   // ⚡ flicker to an old look
    let body = pal.art || k.body;
    if (opt.live && pal.glitch_art && glitching(t)) body = pal.glitch_art;      // 📼 Classic: flicker back to the old drawing
    if (k.alt && ["walk", "fall", "held"].includes(st) && Math.floor(t * 10) % 2) body = k.alt;
    if (opt.od && window.BlipSin) { const r = window.BlipSin.twist(body, pal, opt.od, k.feet, opt.sin, opt.sin2); body = r.body; pal = r.pal; k = { ...k, feet: r.feet }; }   // 😈 Sintrigger form
    const g = Array.from({ length: 13 }, () => Array(16).fill(null));
    const lying = st === "sleep" || opt.squash, shift = lying ? 1 : 0;
    const bl = opt.blush && k.blush, bpal = bl ? Object.assign({}, pal, k.blush.pal) : pal;     // flustered: only the face flushes
    body.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== "." && y + shift < 13) g[y + shift][x] = fireTint(opt, pxColor(bl && y >= k.blush.rows[0] && y <= k.blush.rows[1] ? bpal : pal, ch), x, y, t); }));
    if (!lying && k.feet) {
      const f = k.feet;
      const feet = st === "fall" || st === "held" || (opt.lift || 0) > 3 ? f.air : st === "walk" ? (Math.floor(t * 6) % 2 ? f.walk1 : f.walk2) : f.stand;
      [...feet].forEach((ch, x) => { const X = x + (k.dx || 0); if (ch !== "." && X >= 0 && X < 16) g[12][X] = pal.f || pal.o; });
    }
    const fdy = k.eyes - 5, fdx = k.dx || 0;
    const px = (x, y, c) => { y += shift + fdy; x += fdx; if (x >= 0 && x < 16 && y >= 0 && y < 13) g[y][x] = c; };
    let face = opt.face || "normal";
    if (st === "sleep") face = "sleep";
    const e = pal.e;
    const lum = 0.299 * parseInt(e.slice(1, 3), 16) + 0.587 * parseInt(e.slice(3, 5), 16) + 0.114 * parseInt(e.slice(5, 7), 16);
    let shine = lum > 150 ? pal.o : "#ffffff";
    if (NIGHT.has(kind) && isNight()) shine = e;
    if (opt.silhouette) {
      for (const row of g) for (let x = 0; x < 16; x++) if (row[x]) row[x] = "#5c528c";
      return g;
    }
    if (k.noeyes) { /* the eyes are part of the drawing (Mimic, Warped Core, Knight of Destruction…) */ }
    else if (face === "sleep" || (opt.blink && face === "normal")) { for (const x of [4, 5, 10, 11]) px(x, 6, e); }
    else if (face === "happy") { for (const ex of [4, 9]) { px(ex, 6, e); px(ex + 1, 5, e); px(ex + 2, 6, e); } }
    else if (face === "munch") { for (const ex of [4, 10]) { px(ex, 6, e); px(ex + 1, 6, e); } }
    else {
      const [ox, oy] = face === "surprised" ? [0, 0] : (opt.look || [0, 0]);
      if (k.noeyes) { /* the Mimic's eyes are part of its drawing */ }
      else if (k.xeyes) { for (const ex of [4, 9]) for (const [xx, yy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) px(ex + ox + xx, 4 + oy + yy, e); }   // x_x
      else for (const ex of [4, 10]) { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) px(ex + ox + a, 5 + oy + b, e); px(ex + ox, 5 + oy, shine); }
      if (k.xeye) for (let i = 0; i < 4; i++) { px(3 + i, 4 + i, pal.x || pal.o); px(6 - i, 4 + i, pal.x || pal.o); }   // a stitched X where a button came off
    }
    if (k.mouth) {
      if (face === "surprised") { px(7, 8, e); px(8, 8, e); px(7, 9, e); px(8, 9, e); }
      else if (face === "happy") { px(6, 8, e); px(7, 9, e); px(8, 9, e); px(9, 8, e); }
      else if (face === "munch") { if (Math.floor(t * 8) % 2) { px(7, 8, e); px(8, 8, e); } px(7, 9, e); px(8, 9, e); }
      else if (face !== "sleep") { px(7, 9, e); px(8, 9, e); }
    }
    return g;
  }
  // ------------------------------------------------------------------ hats & outfits (same rules as blip.pyw)
  const HATS = D.hats;
  function currentSeason(d = new Date()) {
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    if (md >= 1015 && md <= 1102) return "spooky";
    if (md >= 1201 || md <= 229) return "winter";
    if (md >= 320 && md <= 531) return "spring";
    if (md >= 922 && md <= 1130) return "autumn";
    return "summer";
  }
  const hatInShop = (n) => HATS[n].gift ? save.hatsOwned.includes(n) : (HATS[n].at && Date.now() < Date.parse(HATS[n].at)) ? save.hatsOwned.includes(n) : (!HATS[n].season || HATS[n].season === currentSeason());
  // accessory colors: a tint swaps an item's main color (0 = original); a 2nd slot lets a Blip wear two things
  const TINTS = D.accessoryTints || [["Original", null]];
  function tintedColors(hat, tint) {
    const col = (TINTS[tint || 0] || TINTS[0])[1];
    if (!col) return hat.colors;
    const main = Object.keys(hat.colors)[0];
    return { ...hat.colors, [main]: col };
  }
  const worn = (p) => [p.hat, p.hat2].filter((n) => n && HATS[n]).map((n) => [n, (p.tints || {})[n] || 0]);
  function wearItem(p, name) {
    if (name === p.hat || name === p.hat2) return;
    const two = !!save.slot2, same = [p.hat, p.hat2].find((n) => n && HATS[n] && HATS[n].slot === HATS[name].slot);
    if (same) { if (p.hat === same) p.hat = name; else p.hat2 = name; }
    else if (!two || !p.hat) { p.hat = name; if (!two) p.hat2 = null; }
    else if (!p.hat2) p.hat2 = name;
    else { p.hat = p.hat2; p.hat2 = name; }
  }
  function takeOff(p, name) { if (p.hat === name) { p.hat = p.hat2 || null; p.hat2 = null; } else if (p.hat2 === name) p.hat2 = null; }
  function hatCells(kind, name, shift = 0, tint = 0) {
    const k = KINDS[kind], hat = HATS[name], fit = (hat.fit || {})[kind] || {}, rows = fit.rows || hat.rows, w = rows[0].length, colors = tintedColors(hat, tint);
    const half = 8 - w / 2, f = Math.floor(half);       // round half to even, exactly like Python's round()
    const left = (half - f !== 0.5 ? Math.round(half) : (f % 2 === 0 ? f : f + 1)) + (k.dx || 0) + (fit.x ?? hat.x ?? 0);
    let top;
    if (hat.slot === "head") {
      let headTop = k.body.findIndex((r) => r.length - r.split(".").length + 1 >= 8);
      if (headTop < 0) headTop = k.body.findIndex((r) => r.replace(/\./g, ""));
      top = headTop + shift + (hat.overlap ?? 1) - rows.length;
    } else if (hat.slot === "face") top = k.eyes + shift + (hat.y || 0);
    else top = Math.min(k.eyes + 5, 11) + shift + (hat.y || 0);
    const out = [];
    rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch !== ".") out.push([top + r, left + c, colors[ch]]); }));
    return out;
  }
  function drawHat(c, kind, name, x, y, s, shift = 0, tint = 0) {
    let topRow = 0;
    if (!name || !HATS[name]) return 0;
    for (const [r, col, color] of hatCells(kind, name, shift, tint)) { c.fillStyle = color; c.fillRect(x + col * s, y + r * s, s, s); topRow = Math.min(topRow, r); }
    return topRow * s;
  }
  function dressedThumb(kind, color, hat, scale = 3, tint = 0) {
    const pad = 8, c = document.createElement("canvas"); c.width = 16 * scale; c.height = (13 + pad) * scale;
    const cx = c.getContext("2d"); drawGrid(cx, grid(kind, color, { t: 0 }), 0, pad * scale, scale); drawHat(cx, kind, hat, 0, pad * scale, scale, 0, tint);
    return c;
  }

  function drawGrid(c, g, x, y, s, soul = null, soulA = 1) {   // soul: colors drawn see-through (the Puppet Master's soul)
    const base = c.globalAlpha;
    for (let r = 0; r < g.length; r++) {
      let col = 0;
      while (col < 16) {
        const color = g[r][col];
        if (!color) { col++; continue; }
        let end = col;
        while (end + 1 < 16 && g[r][end + 1] === color) end++;
        c.globalAlpha = soul && soul.has(color) ? base * soulA : base;
        c.fillStyle = color; c.fillRect(x + col * s, y + r * s, (end - col + 1) * s, s);
        col = end + 1;
      }
    }
  }
  function thumb(kind, color, silhouette = false, scale = 4) {
    const c = document.createElement("canvas"); c.width = 16 * scale; c.height = 13 * scale;
    drawGrid(c.getContext("2d"), grid(kind, color, { silhouette, t: 0 }), 0, 0, scale);
    return c;
  }

  // ------------------------------------------------------------------ drawing the town
  const stars = Array.from({ length: 60 }, () => [Math.random(), Math.random() * 0.6, Math.random()]);
  // ------------------------------------------------------------------ seasons & weather
  let seasonOverride = null;                       // for testing: blipvilleGo.setSeason("winter")
  const season = () => seasonOverride || currentSeason();
  let weather = [], lastWeather = 0;
  const BAT = ["x...x", "xx.xx", ".xxx."], BAT_FLAP = [".x.x.", "xxxxx", ".x.x."];
  const hereWorld = () => (save.world && save.worlds.includes(SUBWORLD[save.world] || save.world) ? save.world : null);
  function weatherStep(t, night) {
    const dt = Math.min(0.05, t - (lastWeather || t)); lastWeather = t;
    const sz = Math.max(2, Math.round(S * 0.6)), scaleW = W / 400;
    const rates = hereWorld() ? WORLD_LOOK[hereWorld()].fx : ({ winter: [["snow", 10]], spring: [["petal", 4]], autumn: [["leaf", 3.5]],
                    spooky: [["leaf", 2], ["bat", 0.25]], summer: night ? [["firefly", 2.5]] : [] }[season()] || []);
    for (const [kind, rate] of rates) {
      if (Math.random() > rate * scaleW * dt) continue;
      if (kind === "bat") { const d = Math.random() < 0.5 ? 1 : -1; weather.push({ kind, x: d > 0 ? -20 : W + 20, y: rnd(30, GROUND * 0.5), vx: 70 * d, vy: 0, born: t, life: (W + 40) / 70 }); }
      else if (kind === "bubble") weather.push({ kind, x: rnd(0, W), y: GROUND + 4, vx: 0, vy: -rnd(25, 50), born: t, life: GROUND / 25, ph: rnd(0, 6.3), size: pick([1, 1.5, 2.5]) });
      else if (kind === "star") weather.push({ kind, x: rnd(0, W), y: rnd(10, GROUND - 30), vx: 0, vy: 0, born: t, life: rnd(1.5, 3), ph: rnd(0, 6.3), color: pick(["#ffffff", "#fff27a", "#a8d8ff"]) });
      else if (kind === "sprinkle") weather.push({ kind, x: rnd(0, W), y: -6, vx: 0, vy: rnd(30, 60), born: t, life: (GROUND + 10) / 30, ph: rnd(0, 6.3), tall: Math.random() < 0.5,
                                                  color: pick(["#ff5a8a", "#5ad8ff", "#ffd23a", "#8af05a", "#b88aff", "#ffffff"]) });
      else if (kind === "ash") weather.push({ kind, x: rnd(0, W), y: -6, vx: rnd(-6, 14), vy: rnd(15, 35), born: t, life: (GROUND + 10) / 15, ph: rnd(0, 6.3), color: pick(["#8a8090", "#5a5060", "#ff8a3a"]) });
      else if (kind === "firefly") weather.push({ kind, x: rnd(0, W), y: rnd(GROUND * 0.35, GROUND - 10), vx: rnd(-12, 12), vy: rnd(-10, 4), born: t, life: 4 });
      else weather.push({ kind, x: rnd(0, W), y: -6, vx: rnd(-10, 10), vy: rnd(28, 60), born: t, life: (GROUND + 10) / 28, ph: rnd(0, 6.3),
                          color: pick(["#e8702a", "#c8402a", "#ffb83a"]) });
    }
    weather = weather.filter((w) => t - w.born < w.life && w.y < GROUND + 6);
    for (const w of weather) {
      w.x += w.vx * dt; w.y += w.vy * dt; const a = t - w.born;
      if (w.kind === "snow") { ctx.fillStyle = "#f4f8ff"; ctx.fillRect(w.x, w.y, sz, sz); }
      else if (w.kind === "bubble") { const x = w.x + Math.sin(a * 3 + w.ph) * 5, b = sz * w.size; ctx.strokeStyle = "#cdefff"; ctx.lineWidth = 1.5; ctx.strokeRect(x, w.y, b, b); ctx.fillStyle = "#ffffff"; ctx.fillRect(x + 1.5, w.y + 1.5, 1.5, 1.5); }
      else if (w.kind === "star") { if (Math.sin(a * 6 + w.ph) > -0.2) { ctx.fillStyle = w.color; ctx.fillRect(w.x, w.y - sz, sz, sz * 3); ctx.fillRect(w.x - sz, w.y, sz * 3, sz); } }
      else if (w.kind === "sprinkle") { ctx.fillStyle = w.color; const x = w.x + Math.sin(a * 2 + w.ph) * 3; ctx.fillRect(x, w.y, w.tall ? sz : sz * 2, w.tall ? sz * 2 : sz); }
      else if (w.kind === "ash") { ctx.fillStyle = w.color; ctx.fillRect(w.x + Math.sin(a * 2 + w.ph) * 5, w.y, sz, sz); }
      else if (w.kind === "leaf" || w.kind === "petal") {
        const x = w.x + Math.sin(a * 3 + w.ph) * 8;
        ctx.fillStyle = w.kind === "leaf" ? w.color : "#ffb0d8";
        ctx.fillRect(x, w.y, w.kind === "leaf" ? sz * 2 : sz * 1.5, w.kind === "leaf" ? sz * 1.4 : sz);
      } else if (w.kind === "firefly") {
        ctx.globalAlpha = 0.4 + 0.6 * Math.max(0, Math.sin(a * 5)); ctx.fillStyle = "#fff08a"; ctx.fillRect(w.x, w.y, sz, sz); ctx.globalAlpha = 1;
      } else if (w.kind === "bat") {
        const shape = Math.floor(a * 8) % 2 ? BAT : BAT_FLAP, bs = Math.max(3, Math.round(S * 0.7));
        ctx.fillStyle = night ? "#8a6ac8" : "#3a2a5a";
        shape.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "x") ctx.fillRect(w.x + c * bs, w.y + r * bs + Math.sin(a * 6) * 6, bs, bs); }));
      }
    }
  }

  function sky(t) {
    if (cave) { caveScene(t); return; }
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const night = h >= 20 || h < 6, dusk = (h >= 17 && h < 20) || (h >= 6 && h < 8);
    const wl = hereWorld() && WORLD_LOOK[hereWorld()];
    if (wl) { worldSky(t, wl); return; }
    const [top, bottom] = night ? ["#151233", "#3a2f63"] : dusk ? ["#5a3a8a", "#ffa98a"] : ["#6fb8ff", "#c8e8ff"];
    const gr = ctx.createLinearGradient(0, 0, 0, GROUND);
    gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    if (night) {
      for (const [sx, sy, tw] of stars) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + tw * 9); ctx.fillStyle = "#fff6d8"; ctx.fillRect(sx * W, sy * GROUND, 3, 3); }
      ctx.globalAlpha = 1; ctx.fillStyle = "#fff6d8"; ctx.beginPath(); ctx.arc(W * 0.8, GROUND * 0.18, 22, 0, 7); ctx.fill();
      ctx.fillStyle = top; ctx.beginPath(); ctx.arc(W * 0.8 + 10, GROUND * 0.18 - 6, 20, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = dusk ? "#ffd27a" : "#fff2a8"; ctx.beginPath(); ctx.arc(W * 0.8, GROUND * (dusk ? 0.55 : 0.18), 26, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 3; i++) { const cx = ((t * (8 + i * 4) + i * 260) % (W + 200)) - 100, cy = GROUND * (0.15 + i * 0.12); pixCloud(cx, cy); }
    }
    // little pixel hills + ground
    const sea = season();
    const LAND = {   // [hills, ground, ground edge] by day / by night
      summer: [["#7fcf7a", "#5aa85a", "#4a8a4a"], ["#23304a", "#1b2238", "#141a2c"]],
      spring: [["#8ae07a", "#62b85a", "#4f9a4a"], ["#23304a", "#1b2238", "#141a2c"]],
      autumn: [["#d8904a", "#a8703a", "#8a5a2a"], ["#3a2a2a", "#2a1e1e", "#1e1414"]],
      spooky: [["#6a4a8a", "#3a2a4a", "#2a1e36"], ["#2a1a3a", "#1a1028", "#120a1e"]],
      winter: [["#eef4ff", "#dfe8f8", "#c8d4ea"], ["#8a9ab8", "#6a7a98", "#5a6a88"]],
    }[sea][night ? 1 : 0];
    ctx.fillStyle = LAND[0];
    for (let x = 0; x < W; x += 6) { const hh = 26 + 14 * Math.sin(x / 70) + 8 * Math.sin(x / 23); ctx.fillRect(x, GROUND - hh, 6, hh); }
    ctx.fillStyle = LAND[1]; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = LAND[2]; ctx.fillRect(0, GROUND, W, 6);
    if (sea === "spring" && !night) {                // little flowers in the grass
      for (let x = 13; x < W; x += 47) { ctx.fillStyle = ["#ffb0d8", "#ffd23a", "#ffffff"][x % 3]; ctx.fillRect(x, GROUND + 14 + (x % 17), 4, 4); }
    }
    if (window.BlipWorlds) window.BlipWorlds.town(t, { night, dusk, sea });                // 🏘️ the remastered town (worlds2.js); the Manor, Gilded Room, Griffin and Peddler slots stay clear
    townManor(t); townRift(t); townGriffin(t); townPeddler(t);
    weatherStep(t, night);
  }
  function worldSky(t, wl) {
    const gr = ctx.createLinearGradient(0, 0, 0, GROUND);
    gr.addColorStop(0, wl.sky[0]); gr.addColorStop(1, wl.sky[1]);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    if (wl.planet) {                                         // space: a ringed planet and a little moon
      ctx.fillStyle = "#b88aff"; ctx.beginPath(); ctx.arc(W * 0.78, GROUND * 0.24, 30, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffd8f0"; ctx.fillRect(W * 0.78 - 48, GROUND * 0.24 - 3, 96, 6);
      ctx.fillStyle = "#e8e8f0"; ctx.beginPath(); ctx.arc(W * 0.2, GROUND * 0.16, 12, 0, 7); ctx.fill();
      for (const [sx, sy, tw] of stars) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + tw * 9); ctx.fillStyle = "#fff6d8"; ctx.fillRect(sx * W, sy * GROUND, 3, 3); }
      ctx.globalAlpha = 1;
    } else if (wl.sun) { ctx.fillStyle = wl.sun; ctx.beginPath(); ctx.arc(W * 0.8, GROUND * 0.18, 26, 0, 7); ctx.fill(); }
    if (!wl.sun && !wl.planet) {                             // ocean: light rays from the surface
      ctx.fillStyle = "rgba(255,255,255,.08)";
      for (let i = 0; i < 4; i++) { const x = ((i * 0.27 + t * 0.01) % 1) * W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 120, GROUND); ctx.lineTo(x + 60, GROUND); ctx.fill(); }
    }
    if (wl.volcano) {                                        // dino: a smoking volcano
      ctx.fillStyle = "#5a3a2a"; ctx.beginPath(); ctx.moveTo(W * 0.62, GROUND); ctx.lineTo(W * 0.74, GROUND * 0.45); ctx.lineTo(W * 0.8, GROUND * 0.45); ctx.lineTo(W * 0.94, GROUND); ctx.fill();
      ctx.fillStyle = "#ff6a2a"; ctx.fillRect(W * 0.74, GROUND * 0.45, W * 0.06, 6);
      ctx.fillStyle = "rgba(90,80,90,.6)"; for (let i = 0; i < 3; i++) { const yy = GROUND * 0.4 - ((t * 12 + i * 30) % 90); ctx.fillRect(W * 0.75 + Math.sin(t + i) * 10, yy, 24, 12); }
    }
    const wn = hereWorld();
    sceneBack(t, wn);
    ctx.fillStyle = wl.land[0];
    for (let x = 0; x < W; x += 6) { const hh = (wl.magma ? 18 : 26) + 14 * Math.sin(x / 70) + 8 * Math.sin(x / 23); ctx.fillRect(x, GROUND - hh, 6, hh); }
    ctx.fillStyle = wl.land[1]; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = wl.land[2]; ctx.fillRect(0, GROUND, W, 6);
    sceneFront(t, wn);
    weatherStep(t, false);
  }

  // ------------------------------------------------------------------ world scenery 🌍 (each world looks like itself)
  const _P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const _fill = (c) => { ctx.fillStyle = c; ctx.fill(); };
  function sceneBack(t, name) {
    if (window.BlipWorlds && window.BlipWorlds.has(name)) { window.BlipWorlds.back(t, name); return; }          // 🌱 remastered worlds draw themselves (worlds.js)
    const u = Math.max(3, Math.round(W / 130)), g = GROUND, P = _P;
    if (name === "Plant World") {
      for (let i = 0; i < 6; i++) {
        const x = W * (0.07 + i * 0.18);
        if (i % 2 === 0) {                                                              // giant mushrooms
          const h = u * 11; P(x - u, g - h, u * 2, h, "#f4e8d0");
          ctx.beginPath(); ctx.ellipse(x, g - h, u * 7, u * 5, 0, Math.PI, 0); _fill(i % 4 === 0 ? "#e8483a" : "#b86ae8");
          for (const [dx, dy] of [[-4, -2], [0, -4], [4, -2]]) P(x + dx * u - u / 2, g - h + dy * u, u, u, "#fff");
        } else {                                                                        // big round trees
          P(x - u, g - u * 12, u * 2, u * 12, "#7a5a3a");
          ctx.beginPath(); ctx.arc(x, g - u * 15, u * 7, 0, 7); ctx.arc(x - u * 5, g - u * 11, u * 4.5, 0, 7); ctx.arc(x + u * 5, g - u * 11, u * 4.5, 0, 7); _fill("#2f9a4a");
          P(x - u * 3, g - u * 17, u, u, "#ff8ab0"); P(x + u * 2, g - u * 14, u, u, "#ffd23a");
        }
      }
    } else if (name === "Sweets World") {
      for (let i = 0; i < 5; i++) {                                                     // gumdrop mounds
        const x = W * (0.05 + i * 0.24); ctx.beginPath(); ctx.arc(x, g, u * (7 + (i % 3) * 2), Math.PI, 0); _fill(["#ff9ac8", "#9ae8ff", "#ffe28a", "#b8ff9a", "#e8b8ff"][i]);
        P(x - u * 3, g - u * (7 + (i % 3) * 2) + u * 2, u, u, "rgba(255,255,255,.7)");
      }
      for (let i = 0; i < 4; i++) {                                                     // lollipop trees and candy canes
        const x = W * (0.13 + i * 0.25);
        if (i % 2 === 0) {
          P(x, g - u * 16, u, u * 16, "#fff0f8"); ctx.beginPath(); ctx.arc(x + u / 2, g - u * 18, u * 5, 0, 7); _fill(["#ff5a9a", "#5ad8ff"][i / 2]);
          ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(2, u / 2); ctx.beginPath(); ctx.arc(x + u / 2, g - u * 18, u * 3, 0, 4.5); ctx.arc(x + u / 2, g - u * 18, u * 1.2, 0, 4.5); ctx.stroke();
        } else {
          for (let k = 0; k < 12; k++) P(x, g - k * u * 1.2 - u, u * 1.6, u * 1.2, k % 2 ? "#fff" : "#ff4a6a");
          for (let k = 0; k < 3; k++) P(x + k * u, g - u * 15 - (k === 2 ? -u : 0), u * 1.6, u * 1.2, k % 2 ? "#fff" : "#ff4a6a");
        }
      }
    } else if (name === "Ocean World") {
      for (let i = 0; i < 3; i++) {                                                     // sunken ruins
        const x = W * (0.12 + i * 0.36), h = u * (11 - i * 2);
        P(x, g - h, u * 3, h, "#8aa8c0"); P(x - u / 2, g - h, u * 4, u, "#b8d0e0"); P(x + u, g - h + u * 3, u / 2, u * 2, "#6a88a0");
        if (i === 1) { P(x + u * 6, g - h + u * 2, u * 3, h - u * 2, "#8aa8c0"); P(x, g - h - u, u * 9, u * 1.5, "#b8d0e0"); }
      }
      for (let i = 0; i < 7; i++) {                                                     // kelp
        const x = W * (0.04 + i * 0.15);
        for (let k = 0; k < 11; k++) P(x + Math.sin(t * 1.4 + k * 0.55 + i) * u * 1.6, g - k * u * 1.8, u, u * 1.9, k % 3 ? "#2a9a5a" : "#3ab86a");
      }
      for (let j = 0; j < 5; j++) {                                                     // little fish
        const x = ((t * (18 + j * 8) + j * 170) % (W + 90)) - 45, y = g * (0.2 + j * 0.13) + Math.sin(t + j) * 6;
        ctx.beginPath(); ctx.ellipse(x, y, u * 2.4, u * 1.4, 0, 0, 7); _fill(["#ffb02a", "#ff7a9a", "#8aff9a", "#ffe23a", "#b8a0ff"][j]);
        ctx.beginPath(); ctx.moveTo(x - u * 2, y); ctx.lineTo(x - u * 4, y - u * 1.4); ctx.lineTo(x - u * 4, y + u * 1.4); _fill(["#ffb02a", "#ff7a9a", "#8aff9a", "#ffe23a", "#b8a0ff"][j]);
        P(x + u, y - u * 0.4, u * 0.6, u * 0.6, "#10202a");
      }
    } else if (name === "Dino World") {
      ctx.fillStyle = "rgba(110,70,60,.55)";
      for (const [fx, fw, fh] of [[0.05, 0.2, 0.4], [0.3, 0.25, 0.3], [0.95, 0.25, 0.42]]) { ctx.beginPath(); ctx.moveTo(W * (fx - fw / 2), g); ctx.lineTo(W * fx, g * (1 - fh)); ctx.lineTo(W * (fx + fw / 2), g); ctx.fill(); }
      for (let i = 0; i < 5; i++) {                                                     // tall cycads and conifers
        const x = W * (0.1 + i * 0.2);
        if (i % 2) { P(x - u / 2, g - u * 12, u, u * 12, "#5a3a1a"); for (let k = 0; k < 4; k++) { P(x - u * (6 - k), g - u * (12 - k), u * (12 - 2 * k), u, "#3a8a3a"); } }
        else for (let k = 0; k < 6; k++) P(x - u * (1 + k * 0.9), g - u * (14 - k * 2), u * (2 + k * 1.8), u * 2, k % 2 ? "#2f7a3a" : "#3a8a44");
      }
      const px = ((t * 26) % (W + 120)) - 60, py = g * 0.2 + Math.sin(t * 0.9) * 10, fl = Math.sin(t * 7) * u;   // a pterodactyl
      P(px, py, u * 2, u, "#4a2a1a"); P(px - u * 3, py - fl, u * 3, u, "#4a2a1a"); P(px + u * 2, py - fl, u * 3, u, "#4a2a1a"); P(px + u * 2, py + u, u * 3, u / 2, "#4a2a1a");
    } else if (name === "Space World") {
      for (const [cx, cy, r, c] of [[0.2, 0.3, 90, "rgba(160,80,255,.18)"], [0.65, 0.5, 120, "rgba(255,90,170,.14)"], [0.9, 0.2, 80, "rgba(80,200,255,.14)"]]) {
        const gr = ctx.createRadialGradient(W * cx, g * cy, 4, W * cx, g * cy, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, g);
      }
      ctx.beginPath(); ctx.arc(W * 0.42, g * 0.55, u * 3, 0, 7); _fill("#ff8a5a"); ctx.beginPath(); ctx.arc(W * 0.55, g * 0.3, u * 2, 0, 7); _fill("#5ad8ff");
      const sx = ((t * 90) % (W * 3)) - W, sy = g * 0.12 + (sx % 40);                   // shooting star
      if (sx > 0 && sx < W) { ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 40, sy - 14); ctx.stroke(); }
      P(W * 0.12, g - u * 9, u, u * 9, "#d8d8e8"); P(W * 0.12 + u, g - u * 9, u * 5, u * 3, "#ff5a8a");   // a flag
      ctx.beginPath(); ctx.ellipse(W * 0.7, g - u * 3, u * 6, u * 3, 0, Math.PI, 0); _fill("#c8d0e8"); P(W * 0.7 - u, g - u * 3, u * 2, u * 2, "#38d8ff");   // a lander
    } else if (name === "Egypt World") {
      for (const [fx, w, h, c] of [[0.26, 17, 14, "#e8b858"], [0.74, 12, 10, "#e0a848"]]) {
        const cx = W * fx; ctx.beginPath(); ctx.moveTo(cx - u * w, g); ctx.lineTo(cx, g - u * h * 1.4); ctx.lineTo(cx + u * w, g); _fill(c);
        ctx.beginPath(); ctx.moveTo(cx, g - u * h * 1.4); ctx.lineTo(cx + u * w, g); ctx.lineTo(cx, g); _fill("rgba(120,70,20,.35)");
      }
      for (const fx of [0.46, 0.9]) { P(W * fx - u, g - u * 16, u * 2, u * 16, "#d8b060"); ctx.beginPath(); ctx.moveTo(W * fx - u, g - u * 16); ctx.lineTo(W * fx, g - u * 19); ctx.lineTo(W * fx + u, g - u * 16); _fill("#ffd23a"); }   // obelisks
      for (const fx of [0.08, 0.6]) {                                                    // palm trees
        const x = W * fx; P(x - u / 2, g - u * 11, u, u * 11, "#8a5a2a");
        for (let k = -2; k <= 2; k++) P(x + k * u * 2 - u, g - u * 11 - Math.abs(k) * -u * 0.5 + u * Math.abs(k), u * 3, u, "#3a9a4a");
      }
    } else if (name === "Magma Ridge") {
      for (let i = 0; i < 7; i++) {                                                     // black basalt peaks with glowing seams
        const x = W * (0.03 + i * 0.16), h = u * (14 + (i * 7) % 12);
        ctx.beginPath(); ctx.moveTo(x - u * 7, g); ctx.lineTo(x, g - h); ctx.lineTo(x + u * 7, g); _fill("#1a1214");
        P(x - u / 2, g - h * 0.6, u, h * 0.4, `rgba(255,${100 + 60 * Math.sin(t * 2 + i)},30,.85)`);
      }
      ctx.beginPath(); ctx.arc(W * 0.7, g * 0.5, u * 14, 0, 7); _fill("rgba(255,90,30,.18)");
    }
  }
  function sceneFront(t, name) {
    if (window.BlipWorlds && window.BlipWorlds.has(name)) { window.BlipWorlds.front(t, name); return; }
    const u = Math.max(3, Math.round(W / 130)), g = GROUND, P = _P;
    const rs = (i) => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
    if (name === "Plant World") for (let i = 0; i < 26; i++) { const x = rs(i) * W, y = g + 12 + rs(i + 40) * (H - g - 20); P(x, y, u, u, ["#ffb0d8", "#ffd23a", "#fff", "#b88aff"][i % 4]); P(x + u / 3, y - u, u / 3, u, "#2f7a3a"); }
    else if (name === "Sweets World") for (let i = 0; i < 40; i++) P(rs(i) * W, g + 10 + rs(i + 50) * (H - g - 14), u, u / 2, ["#ff5a9a", "#5ad8ff", "#ffe23a", "#9aff7a", "#fff"][i % 5]);
    else if (name === "Ocean World") { for (let i = 0; i < 12; i++) { const x = rs(i) * W; P(x, g + 8 + rs(i + 9) * 12, u, u, "#fff0d0"); } for (let i = 0; i < 4; i++) { const x = W * (0.15 + i * 0.25); P(x, g - u * 2, u * 2, u * 2, "#ff9a6a"); P(x + u, g - u * 3, u, u, "#ff9a6a"); } }
    else if (name === "Dino World") { for (let i = 0; i < 6; i++) { const x = W * (0.08 + i * 0.17); for (let k = -2; k <= 2; k++) P(x + k * u * 1.5, g - u * (3 - Math.abs(k)), u, u * (3 - Math.abs(k)) + 1, "#2f7a3a"); } for (const fx of [0.33, 0.78]) { ctx.beginPath(); ctx.ellipse(W * fx, g + 6, u * 3, u * 2, 0, 0, 7); _fill("#e8e0c0"); P(W * fx - u, g + 1, u, u, "#b8b090"); } }
    else if (name === "Space World") for (const [fx, w] of [[0.15, 7], [0.4, 5], [0.62, 9], [0.88, 6]]) { ctx.beginPath(); ctx.ellipse(W * fx, g + 20 + (fx * 90) % 20, u * w, u * 1.6, 0, 0, 7); _fill("rgba(40,40,70,.45)"); }
    else if (name === "Egypt World") { for (let x = 0; x < W; x += u * 10) { P(x + 3, g + 12 + (x % 3) * 8, u * 4, u / 2, "rgba(120,80,30,.25)"); } for (let x = 0; x < W; x += u * 4) P(x, g + 1, u * 2, u * 2, x % (u * 8) ? "#3a7ae0" : "#ffd23a"); }   // a stripe of sand patterns and painted tiles
    else if (name === "Magma Ridge") {
      for (let x = 0; x < W; x += 5) { const w = Math.sin(x / 34 + t * 1.2) * 0.5 + 0.5; P(x, g + 10 + (x % 7) * 2 + Math.sin(x / 20) * 4, 5, 4, `rgba(255,${80 + 120 * w},20,${0.55 + 0.4 * w})`); }
    }
    if (name) caveFront(t, name);
  }
  // 🕳️ the hidden cave: a barely-there seam in the Magma Ridge rock. Tap it 3 times and it opens.
  let caveTaps = 0, caveLast = 0;
  // where each world hides its way into the cave: [x as a share of the width, width and height in pixel units]. Each sits on a scenery object.
  const CAVE_SPOT = { "Plant World": [0.61, 2.2, 6], "Ocean World": [0.48, 3, 9], "Egypt World": [0.26, 3.5, 5.5], "Magma Ridge": [0.9, 8, 15] };   // only four worlds hide a door; each one has its own Core cave
  const CAVE_CORE = { "Plant World": "emerald", "Ocean World": "cobalt", "Egypt World": "amber", "Magma Ridge": "crimson" };
  const caveBox = (name) => { const u = Math.max(3, Math.round(W / 130)), [fx, w, h] = CAVE_SPOT[name || hereWorld()] || CAVE_SPOT["Magma Ridge"]; return { x: W * fx - (w * u) / 2, y: GROUND - h * u, w: w * u, h: h * u }; };
  function caveFront(t, name) {
    if (!CAVE_SPOT[name]) return;
    const b = caveBox(name), pulse = 0.04 + 0.05 * Math.max(0, Math.sin(t * 0.7));
    if (name === "Magma Ridge") { ctx.fillStyle = "#241a1c"; ctx.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 3); }   // a flat patch of rock
    ctx.strokeStyle = `rgba(255,170,90,${pulse})`; ctx.lineWidth = 2;                             // the seam of a door, almost invisible
    ctx.beginPath(); ctx.moveTo(b.x, b.y + b.h); ctx.lineTo(b.x, b.y + b.h * 0.3); ctx.quadraticCurveTo(b.x + b.w / 2, b.y - 4, b.x + b.w, b.y + b.h * 0.3); ctx.lineTo(b.x + b.w, b.y + b.h); ctx.stroke();
    if (caveTaps > 0 && t - caveLast < 4) { ctx.fillStyle = `rgba(255,170,90,${0.12 * caveTaps})`; ctx.fillRect(b.x, b.y + 4, b.w, b.h - 4); }
  }
  function caveTap(px, py) {
    if (cave || !hereWorld() || !CAVE_SPOT[hereWorld()] || (window.BlipWorlds && window.BlipWorlds.has(hereWorld()))) return false;      // remastered worlds hide their own doors (worlds.js / worlds2.js)
    const b = caveBox();
    if (px < b.x - 10 || px > b.x + b.w + 10 || py < b.y - 6 || py > b.y + b.h + 6) return false;
    const t = now(); caveTaps = t - caveLast > 4 ? 1 : caveTaps + 1; caveLast = t;
    if (caveTaps >= 3) { caveTaps = 0; sfx("fanfare"); enterCave(CAVE_CORE[hereWorld()]); } else sfx("pop");
    return true;
  }
  // ⚡ the Nexus: five dormant Blips, one per Core. Four sleep in hidden caves (a door in Plant, Ocean, Egypt and Magma Ridge); the black one stands in the open in town.
  const NEXUS = {
    obsidian: { icon: "⬛", name: "Nexus Griffin", core: "Obsidian Core", color: "#8a8aa8", where: "the Town Workshop Vault", trial: "Not yet. Nobody can wake it for now." },
    crimson:  { icon: "🟥", name: "Nexus Cobra", core: "Crimson Core", color: "#ff5a3a", where: "Magma Ridge", trial: "Not yet. Nobody can wake it for now." },
    cobalt:   { icon: "🟦", name: "Nexus Manta", core: "Cobalt Core", color: "#4a90ff", where: "the Sunken Ruins", trial: "Not yet. Nobody can wake it for now." },
    amber:    { icon: "🟧", name: "Nexus Scorpion", core: "Amber Core", color: "#ffb02a", where: "the Sandstone Temple", trial: "Not yet. Nobody can wake it for now." },
    emerald:  { icon: "🟩", name: "Nexus Dragon", core: "Emerald Core", color: "#3ae88a", where: "the Prehistoric Canopy", trial: "Not yet. Nobody can wake it for now." },
  };
  function drawNexus(c, id, x, y, s, awake) {                      // a dormant Nexus Blip (greyed, eyes shut) or an awake one
    const art = NEXUS_ART[id], pal = art.pal, mixHex = (h, g, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - f) + parseInt(g.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
    const col = (ch) => { let h = pal[ch] || (ch !== ch.toLowerCase() && pal[ch.toLowerCase()] ? mixHex(pal[ch.toLowerCase()], "#000000", 0.25) : pal.o); return awake ? h : mixHex(h, "#3a3a4c", 0.5); };
    x = Math.round(x); y = Math.round(y);                                  // whole pixels, and each square overlaps its neighbour a little so no seams show
    art.body.forEach((row, r) => [...row].forEach((ch, k) => { if (ch !== ".") { c.fillStyle = col(ch); c.fillRect(Math.round(x + k * s), Math.round(y + r * s), s + 1, s + 1); } }));
    for (const ex of [4, 10]) { c.fillStyle = awake ? pal.e : "#10101a"; if (awake) c.fillRect(x + ex * s, y + 5 * s, 2 * s, 2 * s); else c.fillRect(x + ex * s, y + 6 * s, 2 * s + 1, Math.max(2, Math.round(s / 2))); }
  }
  // 🕳️ stepping inside: a real cave scene, coloured by its Core, with the dormant Nexus Blip asleep in the middle
  let cave = null;
  const CAVE_LOOK = {
    emerald: { bg: ["#03120a", "#0d3a22"], rock: "#08200f", floor: "#0b2a18", edge: "#165a34", glow: "#3ae88a" },
    crimson: { bg: ["#150303", "#4a1208"], rock: "#220808", floor: "#2e0e0a", edge: "#5a1c10", glow: "#ff5a3a" },
    cobalt:  { bg: ["#030818", "#10285a"], rock: "#08122a", floor: "#0c1a3a", edge: "#1a3a7a", glow: "#4a90ff" },
    amber:   { bg: ["#120a02", "#4a300a"], rock: "#201406", floor: "#2e1e08", edge: "#5a3c10", glow: "#ffb02a" },
  };
  const caveNexus = () => { const u = Math.max(3, Math.round(W / 130)), s = Math.max(4, Math.round(u * 1.25)); return { x: W / 2, s, top: GROUND - 12 * s - u * 3 }; };
  function enterCave(id) { cave = id; weather = []; $("caveLeave").hidden = false; const p = pets.find((q) => q.state !== "sleep"); if (p) say(p, "whoa… it's glowing in here ✨", 3); }
  function leaveCave() { cave = null; $("caveLeave").hidden = true; closeSheets(); }
  $("caveLeave").onclick = leaveCave;
  function caveScene(t) {
    const L = CAVE_LOOK[cave], u = Math.max(3, Math.round(W / 130)), g = GROUND, P = _P, nx = caveNexus();
    if (!(window.BlipWorlds && window.BlipWorlds.caveBack(cave, t))) caveOld(t, L, u, g);      // 🕳️ the remastered caves (worlds.js / worlds2.js) draw the whole backdrop; the sleeper and its slab are drawn below
    caveSleeper(t, L, u, g, P, nx);
  }
  function caveOld(t, L, u, g) {
    const gr = ctx.createLinearGradient(0, 0, 0, g); gr.addColorStop(0, L.bg[0]); gr.addColorStop(1, L.bg[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = L.glow + "14";                                                  // a shaft of light from a hole in the roof
    ctx.beginPath(); ctx.moveTo(W * 0.42, 0); ctx.lineTo(W * 0.58, 0); ctx.lineTo(W * 0.72, g); ctx.lineTo(W * 0.28, g); ctx.fill();
    ctx.fillStyle = L.rock;                                                         // walls and roof
    ctx.fillRect(0, 0, W, u * 3);
    for (let x = 0; x < W; x += u * 5) { const h = u * (4 + Math.abs(Math.sin(x * 0.37 + 2)) * 9); ctx.beginPath(); ctx.moveTo(x, u * 2); ctx.lineTo(x + u * 2.5, u * 2 + h); ctx.lineTo(x + u * 5, u * 2); ctx.fill(); }   // stalactites
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.1, 0); ctx.quadraticCurveTo(W * 0.02, g * 0.5, W * 0.08, g); ctx.lineTo(0, g); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.9, 0); ctx.quadraticCurveTo(W * 0.98, g * 0.5, W * 0.92, g); ctx.lineTo(W, g); ctx.fill();
    const crystal = (x, y, h, k) => { const w = h * 0.45, glow = 0.7 + 0.3 * Math.sin(t * 1.6 + k);
      ctx.fillStyle = L.glow; ctx.globalAlpha = 0.35 + 0.3 * glow; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.4, y - h); ctx.lineTo(x + w * 0.4, y - h * 0.8); ctx.lineTo(x + w, y); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.fillRect(x - w * 0.3, y - h * 0.85, Math.max(2, u / 2), h * 0.5); };
    for (const [fx, h, k] of [[0.1, 20, 1], [0.15, 30, 2], [0.2, 16, 3], [0.8, 18, 4], [0.86, 32, 5], [0.92, 22, 6], [0.32, 12, 7], [0.7, 14, 8]]) crystal(W * fx, g, h * (u / 3), k);   // crystals on the floor
    for (const [fx, h, k] of [[0.3, 14, 9], [0.62, 18, 10], [0.5, 10, 11]]) { ctx.save(); ctx.translate(W * fx, 0); ctx.scale(1, -1); crystal(0, u * 3, h * (u / 3), k); ctx.restore(); }   // and hanging from the roof
    ctx.fillStyle = L.floor; ctx.fillRect(0, g, W, H - g); ctx.fillStyle = L.edge; ctx.fillRect(0, g, W, 5);
  }
  function caveSleeper(t, L, u, g, P, nx) {
    const ringA = 0.35 + 0.25 * Math.sin(t * 1.3);                                  // a glowing rune ring under the sleeper
    ctx.strokeStyle = L.glow; ctx.globalAlpha = ringA; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(nx.x, g + 12, u * 18, u * 3.4, 0, 0, 7); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(nx.x, g + 12, u * 11, u * 2, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(nx.x, g - u * 6, 4, nx.x, g - u * 6, u * 22); glow.addColorStop(0, L.glow + "55"); glow.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = glow; ctx.fillRect(nx.x - u * 24, g - u * 30, u * 48, u * 36);
    P(nx.x - u * 8, g - u * 3, u * 16, u * 3, "#3a3a46"); P(nx.x - u * 6, g - u * 5, u * 12, u * 2, "#4a4a58"); P(nx.x - u * 8, g - u * 3, u * 16, 2, "#5a5a68");   // a stone slab
    drawNexus(ctx, cave, nx.x - 8 * nx.s, g - u * 5 - 12 * nx.s + 2, nx.s, false);
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "700 " + (11 + Math.round(2 * Math.sin(t))) + "px " + FONT; ctx.textAlign = "center";
    ctx.fillText("z", nx.x + 7 * nx.s, g - u * 5 - 12 * nx.s - 2 - 4 * Math.sin(t)); ctx.fillText("Z", nx.x + 9 * nx.s, g - u * 5 - 12 * nx.s - 10 - 4 * Math.sin(t + 1));
    ctx.fillStyle = L.glow;                                                         // drifting motes
    for (let i = 0; i < 22; i++) { const x = ((i * 53.7) % W), y = g - ((t * (8 + (i % 5) * 3) + i * 37) % (g - 10)); ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t + i)); ctx.fillRect(x + Math.sin(t * 0.6 + i) * 8, y, 3, 3); }
    ctx.globalAlpha = 1;
  }
  function nexusTap(px, py) {
    if (!cave) return false;
    const nx = caveNexus(), u = Math.max(3, Math.round(W / 130));
    if (Math.abs(px - nx.x) > 8 * nx.s + 8 || py < GROUND - u * 5 - 13 * nx.s || py > GROUND) return false;
    sfx("pop"); openCave(null, cave); return true;
  }
  function openCave(world, id) {
    id = id || CAVE_CORE[world]; const n = NEXUS[id], have = (save.apexNexusCores || []).includes(id);
    $("caveTitle").textContent = `${n.icon} ${n.core.replace(" Core", "")} Cave`; $("caveCard").style.borderColor = n.color;
    const cv2 = $("caveArt"), c = cv2.getContext("2d"); c.clearRect(0, 0, cv2.width, cv2.height);
    const gr = c.createRadialGradient(80, 60, 6, 80, 60, 80); gr.addColorStop(0, n.color + "55"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(0, 0, cv2.width, cv2.height);
    drawNexus(c, id, 80 - 8 * 6, 12, 6, have);
    $("caveText").innerHTML = `<b>${have ? n.name + " is awake!" : n.name + " sleeps here…"}</b><br>${have ? "Bring it to town from your Zoo." : `${n.name} is deactivated. Something will wake it one day…<br><small>${n.trial}</small>`}`;
    openSheet("caveSheet");
  }
  const GRIFFIN = () => { const u = Math.max(3, Math.round(W / 130)); return { x: W * 0.13, s: Math.max(3, Math.round(u * 0.9)) }; };   // the black one stands out in the open in town
  // 🏚️ the Manor: a tall dark house in the middle of town (opens manor.js). 
  const DROP_AT = Date.parse((D.questBoard && D.questBoard.at) || "2026-12-05T00:00:00Z");                   // the Dec 9 drop: Founder Stones and the Gilded Room wake up
  const manorOn = () => !!window.BlipManor && !cave && !hereWorld();
  const MANOR = () => { const u = Math.max(3, Math.round(W / 150)); return { x: W * 0.5, u, w: 30 * u, h: 22 * u }; };
  function townManor(t) {
    if (!manorOn()) return;
    const m = MANOR(), u = m.u, x0 = Math.round(m.x - m.w / 2), y0 = GROUND - m.h + 2, night = skyIsDay() ? false : true;
    if (window.BlipWorlds && window.BlipWorlds.manor) { window.BlipWorlds.manor(t, m, night); return; }                          // 🏚️ the remastered Manor (worlds2.js)
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x0 + x * u, y0 + y * u, w * u, h * u); };
    R(-1, 8, 32, 14, "#1a1224"); R(0, 9, 30, 13, "#3a2a50"); R(0, 9, 30, 1, "#4e3a6a");                       // walls
    R(2, 3, 6, 6, "#1a1224"); R(3, 4, 4, 5, "#4a3868"); R(1, 2, 8, 2, "#1a1224"); R(2, 0, 6, 3, "#241838"); R(4, -2, 2, 3, "#241838");     // left tower + roof
    R(22, 3, 6, 6, "#1a1224"); R(23, 4, 4, 5, "#4a3868"); R(21, 2, 8, 2, "#1a1224"); R(22, 0, 6, 3, "#241838"); R(24, -2, 2, 3, "#241838"); // right tower
    R(8, 6, 14, 4, "#1a1224"); R(9, 5, 12, 2, "#241838"); R(13, 3, 4, 3, "#241838"); R(14, 1, 2, 3, "#241838");           // gable
    const glow = night ? 0.85 + 0.15 * Math.sin(t * 3) : 0.35;
    for (const [wx, wy] of [[3, 5], [24, 5], [4, 12], [11, 12], [21, 12], [25, 12]]) { ctx.fillStyle = "#1a1224"; ctx.fillRect(x0 + wx * u - 1, y0 + wy * u - 1, 2 * u + 2, 3 * u + 2); ctx.globalAlpha = glow; ctx.fillStyle = "#ffb840"; ctx.fillRect(x0 + wx * u, y0 + wy * u, 2 * u, 3 * u); ctx.globalAlpha = 1; }
    R(13, 14, 4, 8, "#14101e"); R(14, 15, 2, 7, "#5a3a22"); R(15, 18, 1, 1, "#e8c030");                       // door
    R(12, 21, 6, 1, "#4e3a6a");
  }
  function manorAt(px, py) {
    if (!manorOn() || skyCutOpen || anySheetOpen()) return false;
    const m = MANOR(); return Math.abs(px - m.x) < m.w / 2 && py > GROUND - m.h && py < GROUND + 6;
  }
  // 🟡🔴 the Gilded Room: a shimmering crack that appears in town, 0.001% of the time (always in dev). Opens rift.js.
  const RIFT_ON = !PARKED.has("Firstlight") && !!window.BlipRift && (!!window.__BLIP_DEV || (Date.now() >= DROP_AT && Math.random() < 0.00001));
  const riftBox = () => { const u = Math.max(3, Math.round(W / 150)); return { x: W * 0.78, w: 6 * u, h: 16 * u, u }; };
  const riftOn = () => RIFT_ON && !cave && !hereWorld();
  function townRift(t) {
    if (!riftOn()) return;
    const b = riftBox(), u = b.u, x0 = Math.round(b.x - b.w / 2), y0 = GROUND - b.h, p = 0.55 + 0.35 * Math.sin(t * 2.2);
    ctx.globalAlpha = p * 0.35; ctx.fillStyle = "#ffd23a"; ctx.fillRect(x0 - 2 * u, y0 - u, b.w + 4 * u, b.h + 2 * u); ctx.globalAlpha = 1;
    ctx.fillStyle = "#14081e"; for (let i = 0; i < 16; i++) { const o = Math.round(Math.sin(i * 1.7 + t * 0.6) * u); ctx.fillRect(x0 + (2 + (i % 3)) * u + o, y0 + i * u, 2 * u, u); }
    ctx.globalAlpha = p; ctx.fillStyle = "#ffd23a"; for (let i = 0; i < 16; i += 2) ctx.fillRect(x0 + (2 + (i % 3)) * u - u, y0 + i * u, u, u); ctx.globalAlpha = 1;
  }
  function riftAt(px, py) { if (!riftOn() || skyCutOpen || anySheetOpen()) return false; const b = riftBox(); return Math.abs(px - b.x) < b.w && py > GROUND - b.h - 8 && py < GROUND + 6; }
  function townGriffin(t) {
    const gf = GRIFFIN(), id = "obsidian", have = (save.apexNexusCores || []).includes(id);
    if (have) return;
    drawNexus(ctx, id, gf.x - 8 * gf.s, GROUND - 12 * gf.s + 2, gf.s, false);
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = "700 " + (10 + Math.round(2 * Math.sin(t))) + "px " + FONT; ctx.textAlign = "center"; ctx.fillText("z", gf.x + 6 * gf.s, GROUND - 13 * gf.s - 4 - 4 * Math.sin(t)); ctx.fillText("Z", gf.x + 8 * gf.s, GROUND - 14 * gf.s - 10 - 4 * Math.sin(t + 1));
  }
  const gardenTap = (px, py) => !!window.BlipWorlds && !skyCutOpen && !anySheetOpen() && window.BlipWorlds.tap(px, py);
  function griffinTap(px, py) {
    if (cave || hereWorld()) return false;
    const gf = GRIFFIN(); if (Math.abs(px - gf.x) > 8 * gf.s || py < GROUND - 13 * gf.s || py > GROUND + 6) return false;
    sfx("pop"); openCave(null, "obsidian"); return true;
  }
  // 🧪 the Potion Peddler: a little cloaked stall in town. Once a day you can tap them for a chance (30%) at a free potion.
  const PEDDLER = () => { const u = Math.max(3, Math.round(W / 130)); return { x: W * 0.27, u }; };
  const peddlerOn = () => !cave && !hereWorld();
  function townPeddler(t) {
    if (!peddlerOn()) return;
    if (window.BlipWorlds && window.BlipWorlds.peddler) { window.BlipWorlds.peddler(t, PEDDLER(), !save.peddlerDay || save.peddlerDay !== todayStr()); return; }   // 🧪 the remastered stall (worlds2.js)
    const pd = PEDDLER(), u = pd.u, x0 = Math.round(pd.x - 7 * u), y0 = GROUND - 12 * u, bob = Math.round(Math.sin(t * 2) * u * 0.4), R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x0 + x * u, y0 + y * u + (y < 8 ? bob : 0), w * u, h * u); };
    R(2, 3, 10, 9, "#4a2a8a"); R(3, 2, 8, 2, "#3a1a6a"); R(5, 0, 4, 3, "#3a1a6a"); R(4, 6, 6, 3, "#f0d0b0"); R(5, 7, 1, 1, "#14101e"); R(8, 7, 1, 1, "#14101e");            // cloak, hat, face
    R(0, 9, 14, 2, "#8a5a2a"); R(0, 11, 14, 1, "#5a3a1a");                                                                                                                // the stall
    [["#ff6ac8", 1], ["#6ae8ff", 5], ["#ffd23a", 9]].forEach(([c, x]) => { R(x, 7, 2, 2, c); R(x, 6, 2, 1, "#dfe6f5"); });                                                  // bottles
    if (!save.peddlerDay || save.peddlerDay !== todayStr()) { ctx.fillStyle = "#ffd23a"; ctx.font = "800 " + (11 + u) + "px " + FONT; ctx.textAlign = "center"; ctx.fillText("!", pd.x, y0 - 6 + Math.round(Math.sin(t * 4) * 3)); }
  }
  function peddlerTap(px, py) {
    if (!peddlerOn() || skyCutOpen || anySheetOpen()) return false;
    const pd = PEDDLER(), u = pd.u; if (Math.abs(px - pd.x) > 8 * u || py < GROUND - 13 * u || py > GROUND + 6) return false;
    sfx("pop");
    if (save.peddlerDay === todayStr() && !window.__BLIP_DEV) { toast("🧪 \"Come back tomorrow. The cauldron needs to bubble.\"", 3.5); return true; }
    save.peddlerDay = todayStr();
    if (window.__BLIP_DEV || Math.random() < 0.3) { giveItem("prismPotion"); sfx("fanfare"); toast("🧪 \"On the house!\" You got a Prism Potion! Check your 🎒 bag.", 5); }
    else toast(pick(["🧪 \"No potion today. Sniff the air, though. Something's brewing.\"", "🧪 \"Not today, friend. Come back tomorrow!\"", "🧪 \"The pink one exploded. We don't talk about it.\""]), 4);
    persist(true); return true;
  }
  function pixCloud(x, y) { for (const [dx, dy, w] of [[0, 8, 70], [12, 0, 40], [20, 14, 60]]) ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, 12); }

  function bubble(text, cx, bottom) {
    ctx.font = "700 14px " + FONT;
    const maxW = Math.min(220, W - 24), words = text.split(" "), lines = [];
    let line = "";
    for (const w of words) { const test = line ? line + " " + w : w; if (ctx.measureText(test).width > maxW - 20 && line) { lines.push(line); line = w; } else line = test; }
    lines.push(line);
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 20, bh = lines.length * 18 + 12;
    const x = clamp(cx - bw / 2, 6, W - bw - 6), y = bottom - bh - 8;
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#222"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 10); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 6, y + bh - 1); ctx.lineTo(cx + 6, y + bh - 1); ctx.lineTo(cx, y + bh + 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(cx - 5, y + bh - 3, 10, 3);
    ctx.fillStyle = "#222"; ctx.textAlign = "center"; ctx.textBaseline = "top";
    lines.forEach((l, i) => ctx.fillText(l, x + bw / 2, y + 7 + i * 18));
  }
  function nameTag(text, cx, bottom) {
    ctx.font = "700 11px " + FONT;
    const w = ctx.measureText(text).width + 10;
    ctx.fillStyle = "rgba(20,16,36,.85)"; ctx.beginPath(); ctx.roundRect(cx - w / 2, bottom - 16, w, 16, 6); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, cx, bottom - 8);
    return 20;
  }

  // 🕳️ after Error 404 is found, every so often all eyes glow red and blue for a few seconds (the glitch is spreading)
  const EYEGLOW = { next: 0, until: 0 };
  function eyeGlow(t) {
    if (!(save.merchKinds || []).includes("Error 404")) return 0;
    if (!EYEGLOW.next) EYEGLOW.next = t + rnd(40, 70);
    if (t > EYEGLOW.next && t > EYEGLOW.until) { EYEGLOW.until = t + 7; EYEGLOW.next = t + 7 + rnd(60, 120); }
    if (t >= EYEGLOW.until) return 0;
    const u = (EYEGLOW.until - t) / 7; return Math.max(0, Math.min(1, (1 - u) * 5, u * 5));
  }
  // 💡 the robos' 🍬 Classic color can light its eyes up at night (a toggle on the pet sheet)
  const ROBO_KINDS = new Set(D.roboScenes || ["Robo Bear", "Robo Bunny", "Robo Hen", "Robo Fox"]);
  const roboClassic = (p) => ROBO_KINDS.has(p.kind) && ((KINDS[p.kind].colors[p.color % KINDS[p.kind].colors.length] || {}).name === "Classic");
  function drawRoboLight(p, t, left, top, shift, look, face, blink) {
    if (!p.eyeLight || !roboClassic(p) || !isNight() || p.state === "sleep" || blink || face === "happy" || face === "munch" || face === "sleep") return;
    const [lx, ly] = face === "surprised" ? [0, 0] : (look || [0, 0]);   // the light follows where the eyes look
    const K = KINDS[p.kind], pal = K.colors[p.color % K.colors.length], col = [1, 3, 5].map((i) => parseInt(pal.e.slice(i, i + 2), 16)).join(","), cy = top + (K.eyes + 1 + shift + ly) * S, pulse = 0.8 + 0.2 * Math.sin(t * 3 + p.x * 0.01);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const rgb = col.split(",").map(Number), lit = rgb.map((v) => Math.min(255, Math.round(v + (255 - v) * 0.35))).join(",");
    for (const ex of [5, 11]) { const cx = left + (ex + lx + (K.dx || 0)) * S, ey = cy - S * 0.5;
      if (p.eyeLight === 2) {                                                                                            // ✨ bright: the eyes themselves blaze
        const r = 3.4 * S, gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(${col},${0.8 * pulse})`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.75 * pulse})`; ctx.fillRect(Math.round(cx - S), Math.round(cy - S), S * 2, S * 2); continue; }
      const r = 3.6 * S, uy = cy + S * 1.6, gr = ctx.createRadialGradient(cx, uy, 0, cx, uy, r);               // 💡 underneath: the light sits under the eye and washes up and out over the face
      gr.addColorStop(0, `rgba(${col},${0.5 * pulse})`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.fillRect(cx - r, uy - r, r * 2, r * 2);
      ctx.fillStyle = `rgba(${lit},${0.85 * pulse})`; ctx.fillRect(Math.round(cx - S), Math.round(ey - S * 0.5), S * 2, S * 2); }
    ctx.restore();
  }
  function drawEyeGlow(p, t, left, top, shift) {
    const e = eyeGlow(t); if (!e || p.state === "sleep") return;
    const K = KINDS[p.kind], x = K.xeyes ? [5.5, 10.5] : [5, 11], cy = top + ((K.eyes + (K.xeyes ? 0.5 : 1)) + shift) * S;
    const swap = Math.floor(t * 0.8) % 2, pulse = 0.65 + 0.35 * Math.sin(t * 7);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    x.forEach((ex, i) => {
      const col = (i + swap) % 2 ? "42,106,255" : "255,42,58", cx = left + (ex + (K.dx || 0)) * S, r = 3.2 * S;
      const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(${col},${0.85 * e * pulse})`); gr.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = gr; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.fillStyle = `rgba(${col},${0.9 * e})`; ctx.fillRect(Math.round(cx - S * (K.xeyes ? 1.5 : 1)), Math.round(cy - S * (K.xeyes ? 1.5 : 1)), S * (K.xeyes ? 3 : 2), S * (K.xeyes ? 3 : 2));
    });
    ctx.restore();
  }
  // 😬 the Mimic's smile: a Blip in disguise looks normal, except for the too-wide grin of the Mimic
  function addGrin(g) {
    const K = "#0a0a14", N = "#e2e2e6";
    for (let x = 3; x <= 12; x++) { g[8][x] = K; g[9][x] = x % 2 === 0 ? N : K; }
    for (let x = 4; x <= 11; x++) g[10][x] = K;
    return g;
  }
  function slipGrid(slip, p, opt) {
    if (p.fx) opt = { ...opt, flame: p.fx };
    if (p.pc) opt = { ...opt, pc: p.pc };
    if (p.pal) opt = { ...opt, pal: p.pal };
    if (p.od > 0 && AWAKEN_BASE[p.kind]) opt = { ...opt, od: p.od, sin: p.sin, sin2: p.sin2 };
    if (!slip) return grid(p.kind, p.color, opt);
    const full = Math.floor(opt.t * 9) % 7 === 0;               // a glitch frame: the full Mimic shows for a moment
    const g = grid(full ? "Mimic" : p.kind, full ? 0 : p.color, opt);
    return full ? g : addGrin(g);
  }
  const AFTERIMAGE = new Set(["Knight of Destruction"]);                      // 👁️ Blips that leave afterimages
  function drawPet(p, t) {
    const l = lift(p, t);
    const slip = t < (p.mimicUntil || 0);      // 🕳️ the disguise: a Blip wearing the Mimic's smile (it flickers into the Mimic now and then)
    const left = Math.round(p.x - 8 * S) + (slip ? Math.round((Math.random() - 0.5) * 5) : 0), top = Math.round(GROUND - 13 * S - p.y - l);
    const dx = pointer.x - p.x, dy = pointer.y - (top + 6 * S);
    const look = Math.hypot(dx, dy) < 30 ? [0, 0] : [dx < -40 ? -1 : dx > 40 ? 1 : 0, dy < -80 ? -1 : dy > 40 ? 1 : 0];
    const face = t < p.faceUntil ? p.face : "normal";
    if (KINDS[p.kind].ghost && !KINDS[p.kind].colors[p.color % KINDS[p.kind].colors.length].solid) ctx.globalAlpha = 0.8;   // ghosts stay a little see-through (unless the color is solid)
    const K = KINDS[p.kind], soul = K.soul ? new Set([...K.soul].map((ch) => K.colors[p.color % K.colors.length][ch]).filter(Boolean)) : null;
    const gridNow = () => slipGrid(slip, p, { t, live: true, fade: p.fadeFrom != null ? [p.fadeFrom, p.fadeT0] : null, blush: t < (p.blushUntil || 0), state: p.state, face, blink: t < p.blinkUntil, look, lift: l / (S / 4), squash: t < p.squashUntil });
    const trail = p.trail = p.trail || [];
    if (AFTERIMAGE.has(p.kind)) {                                                  // 👁️ afterimages: faint copies lag behind where he just was
      if (!trail.length || t - trail[trail.length - 1].t > 0.06) { trail.push({ x: p.x, y: p.y, t }); if (trail.length > 12) trail.shift(); }
      const g0 = gridNow(), dir = p.vx < 0 ? 1 : -1; ctx.save();
      for (let i = 1; i <= 3; i++) { const q = trail[Math.max(0, trail.length - 1 - i * 3)] || { x: p.x, y: p.y }; const off = (q.x - p.x) + dir * i * 7 + Math.sin(t * 2.4 - i) * 3; ctx.globalAlpha = 0.2 * (4 - i) / 3; drawGrid(ctx, g0, left + Math.round(off), top - Math.round((q.y - p.y) * 0), S); }
      ctx.restore();
    } else trail.length = 0;
    drawGrid(ctx, gridNow(), left, top, S,
             soul, soul ? ghostAlpha(t, p.x * 0.01) * 0.75 : 1);
    ctx.globalAlpha = 1;
    const shiftH = (p.state === "sleep" || t < p.squashUntil) ? 1 : 0;
    drawEyeGlow(p, t, left, top, shiftH); drawRoboLight(p, t, left, top, shiftH, look, face, t < p.blinkUntil);
    const hatTop = Math.min(0, ...worn(p).map(([n, tint]) => drawHat(ctx, p.kind, n, left, top, S, shiftH, tint)));
    // particles
    p.particles = p.particles.filter((q) => t - q.born < q.life);
    for (const q of p.particles) {
      const a = t - q.born, qx = p.x + q.x + q.vx * a, qy = GROUND - p.y - q.y + q.vy * a + (q.kind === "crumb" || q.kind === "stuffing" ? 300 * a * a : 0);
      if (q.kind === "heart") drawMask(HEART, qx, qy, 3, "#ff4f7b");
      else if (q.kind === "z") drawMask(ZED, qx, qy, 2 + Math.floor(a), "#bcd2ff");
      else if (q.kind === "crumb") { ctx.fillStyle = "#c98a4b"; ctx.fillRect(qx, qy, 3, 3); }
      else if (q.kind === "stuffing") { ctx.fillStyle = "#f4ece4"; ctx.fillRect(qx, qy, 4, 4); }
      else if (q.kind === "spark") { ctx.fillStyle = q.color; ctx.fillRect(qx, qy - 2, 2, 6); ctx.fillRect(qx - 2, qy, 6, 2); }
      else if (q.kind === "plus") {
        ctx.font = "800 12px " + FONT;
        const w = ctx.measureText(q.text).width + 10;
        ctx.fillStyle = "#e8457a"; ctx.beginPath(); ctx.roundRect(qx - w / 2, qy - 9, w, 18, 8); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(q.text, qx, qy);
      }
    }
    let above = top + hatTop - 4;
    const lv = bondLevel(p.bond || 0);
    above -= nameTag((lv >= 5 ? "💛 " : lv >= 4 ? "♥ " : "") + p.name, p.x, above);
    if (p.bubble && t < p.bubble.until) {
      const n = typed(p.bubble, t);
      if (n > p.bubble.voiced) { const fresh = p.bubble.text.slice(p.bubble.voiced, n); p.bubble.voiced = n; if (/[a-z0-9]/i.test(fresh)) voiceBlip(p.kind); }
      bubble(p.bubble.text.slice(0, n), p.x, above);
    }
  }
  function drawMask(mask, x, y, s, color) {
    ctx.fillStyle = color;
    mask.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "x") ctx.fillRect(x + c * s, y + r * s, s, s); }));
  }
  // 🍪 cookies never pile up: they go away with their Blip, uneaten ones vanish after a minute, and there are never
  // more than COOKIE_MAX (oldest go first). Runs every frame, separately from drawing.
  const COOKIE_MAX = 24, COOKIE_LIFE = 60;
  function tidyCookies() {
    const t = now();
    cookies = cookies.filter((c) => pets.includes(c.owner) && (c.owner.eating === c || t - (c.born || t) < COOKIE_LIFE));
    if (cookies.length > COOKIE_MAX) cookies = cookies.filter((c) => c.owner.eating === c).concat(cookies.filter((c) => c.owner.eating !== c).slice(-COOKIE_MAX));
  }
  function drawCookies(t) {
    for (const c of cookies) {
      if (!c.landed) { c.vy += 1500 * (1 / 60); c.y = Math.max(0, c.y - c.vy * (1 / 60)); if (c.y <= 0) c.landed = true; }
      if (c.owner && c.owner.eating === c) continue;
      COOKIE.forEach((row, r) => [...row].forEach((ch, x) => {
        if (ch === ".") return; ctx.fillStyle = ch === "c" ? "#c98a4b" : "#5a3418";
        ctx.fillRect(c.x - 9 + x * 3, GROUND - c.y - 18 + r * 3, 3, 3);
      }));
    }
  }

  // ------------------------------------------------------------------ main loop
  let last = now(), loopId = 0;
  function startLoop() { const id = ++loopId; view.requestAnimationFrame(() => frame(id)); }
  // ------------------------------------------------------------------ cryptid sightings
  // Every few minutes a cryptid shows up in town, each its own way (Mothman lands on a lamp post, Nessie
  // pops out of the water…). Tap it before it gets away to befriend it! Scenes come from blip.pyw.
  // ✨ Weekend 2x: from Friday 00:00 until Monday 00:00 (your local time) wandering visitors show up twice as often.
  // 🛠️ The creator menu can start 2x Encounters by hand (for 3 hours) so an event can run any day.
  const WK_FORCE = "blipville-2x-until";
  const wkForced = () => { try { return +localStorage.getItem(WK_FORCE) || 0; } catch (e) { return 0; } };
  function weekendWindow(d = new Date()) {                                         // → { on, start, end } as Date objects
    const fu = wkForced();
    if (fu > Date.now()) return { on: true, start: new Date(fu - 3 * 3600e3), end: new Date(fu) };
    const day = d.getDay(), sod = new Date(d.getFullYear(), d.getMonth(), d.getDate());   // 0 Sun … 6 Sat
    const on = day === 5 || day === 6 || day === 0;
    const back = day === 0 ? 2 : day === 6 ? 1 : day === 5 ? 0 : 0;                 // days since Friday
    if (on) { const s = new Date(sod); s.setDate(s.getDate() - back); const e = new Date(s); e.setDate(e.getDate() + 3); return { on, start: s, end: e }; }
    const s = new Date(sod); s.setDate(s.getDate() + ((5 - day + 7) % 7)); const e = new Date(s); e.setDate(e.getDate() + 3);
    return { on, start: s, end: e };
  }
  const encounterRate = () => (weekendWindow().on ? 2 : 1);
  function wkTick() {
    const el = $("wkBar"); if (!el) return;
    const w = weekendWindow(), ms = Math.max(0, (w.on ? w.end : w.start) - new Date()), s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400), hh = String(Math.floor(s / 3600) % 24).padStart(2, "0"), mm = String(Math.floor(s / 60) % 60).padStart(2, "0"), ss = String(s % 60).padStart(2, "0");
    el.classList.toggle("on", w.on);
    el.innerHTML = (w.on ? "✨ <b>2x Encounters</b> · ends in " : "🌙 2x Encounters weekend · starts in ") + `<b class="wkT">${d ? d + "d " : ""}${hh}:${mm}:${ss}</b>`;
    el.title = w.on ? "Weekend event: wandering visitors show up twice as often until Monday" : "Every Friday to Sunday, wandering visitors show up twice as often";
  }
  let sighting = null, nextSighting = now() + rnd(2, 5) * 60;
  let nextKaiju = now() + rnd(15, 30) * 60;
  let nextLegend = now() + rnd(1, 2) * 60;
  let nextGhost = now() + rnd(1, 3) * 60, candleUntil = 0, nextRobo = 0;     // ghosts: 7 PM to 7 AM, or after a Spirit Candle
  const ghostHours = () => { const h = new Date().getHours(); return h >= 19 || h < 7; };
  const ghostAlpha = (t, phase) => 0.12 + 0.88 * Math.min(1, Math.max(0, Math.sin(t * 1.7 + phase) + 0.35));
  const solid = () => !sighting || !GHOST.has(sighting.kind) || ghostAlpha(now() - sighting.t0, sighting.phase) >= 0.6;              // legends: only while you're visiting their world            // kaiju: much rarer, bigger, and they take 3 taps
  const QMARK = [".xxx.", "x...x", "...x.", "..x..", ".....", "..x.."];
  const [SW, SH] = D.sceneSize, SHADOW = "#16121f", GLOW = "#ffe66a";
  function scenePos(keys, t) {
    if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
    for (let i = 0; i + 1 < keys.length; i++) {
      const [t0, x0, y0] = keys[i], [t1, x1, y1] = keys[i + 1];
      if (t <= t1) { const f = t1 > t0 ? (t - t0) / (t1 - t0) : 1; return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; }
    }
    const k = keys[keys.length - 1]; return [k[1], k[2]];
  }
  const sceneU = () => Math.min(S, W / SW);
  const sceneLeft = () => (W - SW * sceneU()) / 2;
  function sceneMask(rows, colors, cx, by, t, mirror) {
    const u = sceneU(), L = sceneLeft(), w = rows[0].length, h = rows.length, x0 = Math.round(cx - w / 2);
    rows.forEach((row, r) => {
      if (mirror) row = [...row].reverse().join("");
      const y = GROUND - (by + h - r) * u;
      for (let x = 0; x < w; x++) {
        const ch = row[x]; if (ch === ".") continue;
        let x2 = x; while (x2 + 1 < w && row[x2 + 1] === ch) x2++;
        let col = colors[ch]; if (Array.isArray(col)) col = Math.floor(t * 7) % 5 === 0 ? col[1] : col[0];
        ctx.fillStyle = col; ctx.fillRect(L + (x0 + x) * u, y, (x2 - x + 1) * u + 0.5, u + 0.5);
        x = x2;
      }
    });
  }
  function startSighting(kind) {
    const sc = D.scenes[kind], flip = Math.random() < 0.5;
    sighting = { kind, sc, t0: now(), flip, facing: flip ? -1 : 1, clip: sc.clip ?? -99, s: sc.scale || 1, hits: 0, flash: 0, phase: rnd(0, 6.28),
                 keys: sc.keys.map(([t, x, y]) => [t, flip ? SW - x : x, y]),
                 props: sc.props.map(([n, x, y, layer]) => [n, flip ? SW - x : x, y, layer]) };
    sighting.pos = sighting.keys[0].slice(1);
    const witness = pets.find((p) => !["sleep", "held"].includes(p.state));
    if (witness) say(witness, sc.hint, 4);
    sfx(KAIJU.has(kind) ? "thud" : "whoosh"); if (KAIJU.has(kind)) vibrate([60, 60, 60]);
  }
  const sightingVisible = () => sighting && sighting.pos[1] + 12 * sighting.s >= sighting.clip;
  function sightingStep(t) {
    if (!sighting) {
      if (hereWorld() && t >= nextLegend) {
        nextLegend = t + rnd(2, 5) * 60;
        const leftL = (D.groups.legends || []).filter((k) => LEGEND_WORLD[k] === (SUBWORLD[hereWorld()] || hereWorld()) && !isUnlocked(k));
        if (leftL.length && $("nsSheet").hidden) { startSighting(pick(leftL)); return; }
      }
      if (t >= nextKaiju) {
        nextKaiju = t + rnd(30, 60) * 60 / encounterRate();
        const leftK = kaijuLeft();
        if (leftK.length && $("nsSheet").hidden) { startSighting(pick(leftK)); return; }
      }
      if (pets.some((p) => p.kind === D.roboPuppet) && t >= nextRobo) {   // 🎭 the Puppet Master lures robos into town
        nextRobo = t + rnd(8, 16) * 60;
        const leftR = (D.roboScenes || []).filter((k) => !isUnlocked(k));
        if (leftR.length && Math.random() < 0.6 && $("nsSheet").hidden) { startSighting(pick(leftR)); return; }
      }
      if ((ghostHours() || t < candleUntil) && t >= nextGhost) {
        nextGhost = t + (t < candleUntil ? rnd(1, 2) : rnd(4, 9)) * 60;
        const leftG = (D.groups.ghosts || []).filter((k) => !isUnlocked(k) && save.nightsWon >= ((D.ghostNights || {})[k] || 0));   // 🐇 some only after a Night Shift night
        if (leftG.length && $("nsSheet").hidden) { startSighting(pick(leftG)); return; }
      }
      if (t < nextSighting) return;
      const wait = rnd(4, 9) * 60 / encounterRate(); nextSighting = t + (isNight() ? wait / 2 : wait);
      const left = D.groups.cryptids.filter((k) => !isUnlocked(k));
      if (left.length && $("nsSheet").hidden) startSighting(pick(left));
      return;
    }
    const sg = sighting, st = t - sg.t0, k = KINDS[sg.kind];
    if (st > sg.keys[sg.keys.length - 1][0]) {
      const witness = pets.find((p) => !["sleep", "held"].includes(p.state));
      if (witness && GHOST.has(sg.kind)) say(witness, pick(["it faded away… 👻", "was that a ghost?!", "brrr, it got chilly", "boo… it's gone"]), 3);
      else if (witness && LEG.has(sg.kind)) say(witness, pick(["aww, it sparkled away…", "it went back into the world!", "so pretty! next time!"]), 3);
      else if (witness && KAIJU.has(sg.kind)) say(witness, pick(["it stomped away!!", "THAT WAS HUGE", "the whole town shook!", "next time we'll get it!"]), 3);
      else if (witness) say(witness, pick(["did you see that?!", "w-what was THAT?", "i think i saw something…", "*rubs eyes* huh?", "it got away!"]), 3);
      sighting = null; return;
    }
    let [x, y] = scenePos(sg.keys, st);
    const [nx] = scenePos(sg.keys, st + 0.1), moving = Math.abs(nx - x) > 0.05;
    if (moving) sg.facing = nx > x ? 1 : -1;
    if (k.move === "float") y += Math.sin(st * 2.5) * 1.2;
    else if ((k.move === "hop" || k.move === "flutter") && moving) y += Math.abs(Math.sin(st * 8)) * 2;
    sg.pos = [x, y];
    const u = sceneU(), L = sceneLeft();
    const props = (layer) => sg.props.forEach(([n, px, py, lay]) => {
      if (lay === layer) { const P = D.sceneProps[n]; sceneMask(P.rows, P.colors, px, py, st, sg.flip && n !== "rec"); }
    });
    props("back");
    if (sg.sc.mound && y < sg.clip - 10) { const P = D.sceneProps.mound; sceneMask(P.rows, P.colors, x + Math.sin(st * 9) * 0.6, 0, st, false); }
    const ghost = GHOST.has(sg.kind), legend = LEG.has(sg.kind) || ghost;    // legends and ghosts show up in full color
    const g = grid(sg.kind, 0, { t: legend ? t : 0, silhouette: !legend, state: "walk" });
    if (ghost) ctx.globalAlpha = ghostAlpha(st, sg.phase);             // ghosts fade in and out
    const glow = Math.floor(t * 2.5) % 10 !== 0;
    const s = sg.s, flash = t < sg.flash;
    g.forEach((row, r) => {
      if (y + (12 - r) * s < sg.clip) return;
      const cells = row.map((c, i) => (c ? (flash ? "#ffffff" : legend ? c : glow && r === k.eyes && [4, 5, 10, 11].includes(i) ? GLOW : SHADOW) : null));
      if (sg.facing === -1) cells.reverse();
      const top = GROUND - (y + (13 - r) * s) * u;
      cells.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(L + (x + (i - 8) * s) * u, top, s * u + 0.5, s * u + 0.5); } });
    });
    ctx.globalAlpha = 1;
    if (sg.sc.sparkle && (!moving || legend)) {
      ctx.fillStyle = "#fff27a";
      for (let i = 0; i < 3; i++) if (Math.floor(st * 6 + i * 2) % 3) {
        const sx = x + sg.facing * (8 + i * 2), sy = y + 5 + ((i * 3 + Math.floor(st * 4)) % 6);
        ctx.fillRect(L + sx * u, GROUND - sy * u, u, u);
      }
    }
    props("front");
    if (sightingVisible() && KAIJU.has(sg.kind)) {             // little bars: how many taps it still needs
      for (let i = 0; i < HITS; i++) {
        const bx = L + (x - 5 + i * 4) * u, by = GROUND - (y + 13 * s + 4) * u;
        ctx.fillStyle = "#16121f"; ctx.fillRect(bx - 1, by - 1, 3 * u + 2, 2 * u + 2);
        ctx.fillStyle = i < sg.hits ? "#ff5a7a" : "#ffffff"; ctx.fillRect(bx, by, 3 * u, 2 * u);
      }
    } else if (sightingVisible() && (!legend || (ghost && solid()))) drawMask(QMARK, L + x * u - 7, GROUND - (y + 22) * u, 3, "#ffffff");
  }
  function sightingAt(px, py) {
    if (!sightingVisible()) return false;
    const u = sceneU(), ux = (px - sceneLeft()) / u, uy = (GROUND - py) / u, [x, y] = sighting.pos;
    const s = sighting.s;
    return Math.abs(ux - x) <= 10 * s + 1 && uy >= Math.max(y, sighting.clip) - 3 && uy <= y + 16 * s + 1;
  }
  // ------------------------------------------------------------------ 🕳️ the Mimic: a chase through a bad future
  // Once Error 404 has been found, now and then one of your Blips' disguise slips (it glitches into the Mimic). Tap it and you're dragged
  // into a ruined future and chased. Nothing is random: the obstacles come in the same order every time. The first run is easy.
  const CHASE = { open: false };
  const found404 = () => (save.merchKinds || []).includes("Error 404"), mimicFound = () => (save.merchKinds || []).includes("Mimic");
  let nextMimic = 0;
  setInterval(() => {
    const t = now(); if (!found404() || mimicFound() || CHASE.open || !D.kinds.Mimic) return;
    if (!nextMimic) { nextMimic = t + rnd(90, 180); return; }
    if (t < nextMimic || held || [...doc().querySelectorAll(".sheet")].some((s) => !s.hidden)) return;
    const cand = pets.filter((p) => !["sleep", "held"].includes(p.state) && !p.playing && p.kind !== "Mimic");
    if (!cand.length) return;
    const p = pick(cand); nextMimic = t + rnd(240, 420);
    startMimicCut(p, () => { p.mimicUntil = now() + 10; });      // a short cutscene, then the Blip starts to slip
  }, 4000);
  // ☀️🌙 The sky gods. Daybeam and Nightpearl wake a few days apart (SKY_GODS in blip.pyw: an exact drop time, 3 PM Eastern). Once a god has
  // dropped, the sun (by day) or the moon (at night) starts to glow now and then: tap it to call them. A cutscene plays, they join your town,
  // and when you have both there's an eclipse. They're found on the website and travel to the Windows app with the save code.
  const SKYG = D.skyGods || {}, SKY_KINDS = PARK_ON ? [] : Object.keys(SKYG).filter((k) => SKYG[k] && SKYG[k].at);
  let skyCall = null, nextSkyCall = now() + rnd(40, 100), skyCutOpen = false;
  const SKY_HINT = { Daybeam: ["the sun is... waving at us?", "the sun looks extra friendly today", "is the sun winking?!"],
                     Nightpearl: ["the moon just yawned. i swear", "the moon is humming a lullaby", "the moon keeps looking at us..."] };
  const skyIsDay = () => { const h = new Date().getHours(); return !(h >= 20 || h < 6); };
  const skyDropped = (k) => Date.now() >= Date.parse(SKYG[k].at);
  const anySheetOpen = () => [...doc().querySelectorAll(".sheet")].some((s) => !s.hidden);
  function sunMoonPos() {                                     // the same spot sky() draws them
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, night = h >= 20 || h < 6, dusk = (h >= 17 && h < 20) || (h >= 6 && h < 8);
    return night ? [W * 0.8, GROUND * 0.18, 22] : [W * 0.8, GROUND * (dusk ? 0.55 : 0.18), 26];
  }
  function skyGodStep(t) {
    if (cave || hereWorld() || skyCutOpen || MCUT.open || CHASE.open) return;
    if (!skyCall) {
      if (t < nextSkyCall || anySheetOpen()) return;
      const cand = SKY_KINDS.filter((k) => !isUnlocked(k) && skyDropped(k) && (SKYG[k].when === "day") === skyIsDay());
      nextSkyCall = t + (cand.length ? rnd(240, 480) : 120);
      if (!cand.length) return;
      skyCall = { kind: pick(cand), t0: t, until: t + 50 };
      const w = pets.find((p) => !["sleep", "held"].includes(p.state)); if (w) say(w, pick(SKY_HINT[skyCall.kind]), 4);
      sfx("coin"); return;
    }
    if (t > skyCall.until) { skyCall = null; return; }
    const [x, y, r] = sunMoonPos(), k = t - skyCall.t0, pulse = 0.5 + 0.5 * Math.sin(k * 4), c = skyCall.kind === "Daybeam" ? "#ffd23a" : "#bcd0ff";
    ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = (0.55 - i * 0.14) * (0.45 + 0.55 * pulse); ctx.beginPath(); ctx.arc(x, y, r + 8 + i * 9 + pulse * 5, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 0.9; ctx.fillStyle = c;
    for (let i = 0; i < 6; i++) { const a = k * 1.2 + i * 1.047, sx = x + Math.cos(a) * (r + 26), sy = y + Math.sin(a) * (r + 26); ctx.fillRect(Math.round(sx) - 2, Math.round(sy) - 2, 4, 4); }
    ctx.restore();
  }
  function skyGodAt(px, py) {
    if (!skyCall || skyCutOpen) return false;
    const [x, y, r] = sunMoonPos(); return Math.hypot(px - x, py - y) < r + 32;
  }
  function skyFound(kind) {
    save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(kind)) save.merchKinds.push(kind);
    const p = addPet(kind, { quiet: true }); sfx("fanfare"); vibrate([20, 30, 20, 30, 40]); persist(true);
    toast(`${kind === "Daybeam" ? "☀️" : "🌙"} ${kind} joined your town!`, 4);
    if (p) say(p, pick(KINDS[kind].lines), 4);
    if (SKYG.eclipse_after_both && SKY_KINDS.every((k) => isUnlocked(k)) && !save.skyEclipse) {
      save.skyEclipse = true; persist(true); setTimeout(() => startSkyCut("Eclipse", () => {}), 700);
    }
  }
  function callSkyGod() { const kind = skyCall.kind; skyCall = null; startSkyCut(kind, () => skyFound(kind)); }
  // 🌙 The Moon: tap the moon at night (after the drop) to fly up. The Lake (milk sub, Strawbeel) and the Containment Facility live in moon.js.
  const MOON_AT = Date.parse((D.questBoard && D.questBoard.at) || "2026-12-05T00:00:00Z");
  const moonReady = () => Date.now() >= MOON_AT && !skyIsDay() && !!window.BlipMoon;
  function moonAt(px, py) {
    if (!moonReady() || skyCutOpen || cave || hereWorld() || anySheetOpen()) return false;
    const [x, y, r] = sunMoonPos(); return Math.hypot(px - x, py - y) < r + 14;
  }
  function moonFound(kind) {
    save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(kind)) save.merchKinds.push(kind);
    const p = addPet(kind, { quiet: true }); sfx("fanfare"); vibrate([20, 30, 20, 30, 40]); persist(true); toast(`🍓 ${kind} joined your town!`, 4); if (p) say(p, pick(KINDS[kind].lines), 4);
  }
  if (window.BlipMoon) window.BlipMoon.init({ has: (k) => isUnlocked(k), found: moonFound, setOpen: (v) => { skyCutOpen = v; },
    sprite: (c, k, cx, cy, sc) => drawGrid(c, grid(k, 0, { state: "idle", t: 0 }), Math.round(cx - 8 * sc), Math.round(cy - 6.5 * sc), sc), muted: () => false });
  if (window.BlipTime) window.BlipTime.init({ setOpen: (v) => { skyCutOpen = v; }, pet: () => (pets[0] && pets[0].kind) || "Blip", muted: () => false,
    sprite: (c, k, cx, cy, sc) => drawGrid(c, grid(k, 0, { state: "idle", t: 0 }), Math.round(cx - 8 * sc), Math.round(cy - 6.5 * sc), sc),
    has: (k) => isUnlocked(k), found: (k) => { save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(k)) save.merchKinds.push(k); const p = addPet(k, { quiet: true }); sfx("fanfare"); vibrate([20, 30, 20, 30, 40]); persist(true); toast(`⏳ ${k} joined your town!`, 4); if (p) say(p, pick(KINDS[k].lines), 4); },
    egg: () => { if (save.timeEgg) return false; save.timeEgg = true; save.hearts += 10; persist(true); updateHearts(true); return true; } });
  const arcadeOK = () => { try { return !!window.__BLIP_DEV || isCreator() || isMod() || !!localStorage.getItem("blipville-early-code"); } catch (e) { return false; } };   // 🕹️ creators, mods and testers only
  const arcadeInit = () => { if (window.BlipArcade && arcadeOK()) window.BlipArcade.init({ data: D, MIRROR: "Owner's Mirrorshade", muted: () => false, setOpen: (v) => { skyCutOpen = v; }, closeSheets, persist, toast: (t) => toast(t, 4),
    ok: (k) => !!KINDS[k] && !PARKED.has(k), owned: (k) => !window.__BLIP_DEV && isUnlocked(k), today: () => localDay(), hearts: () => save.hearts, state: () => (save.arcade = save.arcade || {}),
    hasSkin: (k, n) => !window.__BLIP_DEV && (save.skins || []).includes(`${k}:${n}`), colorOf: (k, n) => KINDS[k] ? KINDS[k].colors.findIndex((c) => c.name === n) : -1,
    spend: (n) => { if (save.hearts < n) return false; save.hearts -= n; updateHearts(true); persist(true); return true; },
    draw: (c, kind, color, x, y, sc) => drawGrid(c, grid(kind, color, { t: 0, state: "idle" }), x - 8 * sc, y - 6 * sc, sc),
    awardKind: (k) => { save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(k)) save.merchKinds.push(k); if (!pets.some((p) => p.kind === k)) { const g = addPet(k, { quiet: true }); if (g) say(g, pick(KINDS[k].lines), 4); } persist(true); },
    awardSkin: (k, n, withKind) => { save.skins = save.skins || []; const key = `${k}:${n}`; if (!save.skins.includes(key)) save.skins.push(key); if (withKind) { save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(k)) save.merchKinds.push(k); if (!pets.some((p) => p.kind === k)) addPet(k, { quiet: true }); } persist(true); } }); };
  arcadeInit();
  if ($("devTime")) $("devTime").onclick = () => { closeSheets(); if (window.BlipTime) window.BlipTime.open(); };
  const dayStamp = () => new Date().toISOString().slice(0, 10);
  const founderPlaced = () => (save.founderPlaced = save.founderPlaced || {});
  function founderSummon(i) {
    const kind = FOUNDERS[i]; if (!KINDS[kind]) return;
    save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(kind)) save.merchKinds.push(kind);
    if (i === 0) save.riftFree = true;
    if (pets.some((q) => q.kind === kind)) { toast(`✨ ${kind} is already in your town.`, 3); return; }
    const p = addPet(kind, { quiet: true }); persist(true); sfx("fanfare"); vibrate([20, 30, 20, 30, 40]);
    if (p) { toast(`✨ ${kind} joined your town!`, 4); say(p, pick(KINDS[kind].lines), 4); }
  }
  // 🪨 The Founder Stones: each Founder's stone is earned by a milestone (checked whenever you enter the gallery). Firstlight's is hidden elsewhere.
  const FOUNDER_TRIALS = [null,
    { text: (n) => `Visit Blipville on 14 different days (${Math.min(n, 14)}/14).`, n: () => stat("days"), ok: () => stat("days") >= 14 },
    { text: () => "Unlock Space World.", ok: () => save.worlds.includes("Space World") },
    { text: (n) => `Befriend 5 ghosts (${Math.min(n, 5)}/5).`, n: () => (save.ghosts || []).length, ok: () => (save.ghosts || []).length >= 5 },
    { text: () => "Unlock Plant World and Dino World.", ok: () => save.worlds.includes("Plant World") && save.worlds.includes("Dino World") },
    { text: () => "Unlock Ocean World.", ok: () => save.worlds.includes("Ocean World") },
    { text: (n) => `Win 10 Arena battles (${Math.min(n, 10)}/10).`, n: () => stat("arena_wins"), ok: () => stat("arena_wins") >= 10 }];
  function founderCheck() {
    if (PARKED.has("Firstlight")) return [];
    const got = []; if (Date.now() < DROP_AT && !window.__BLIP_DEV) return got;
    FOUNDER_TRIALS.forEach((t, i) => { if (t && t.ok() && !founderPlaced()[i] && !hasItem("founderStone" + i) && !(save.founderGot || {})[i]) {
      (save.founderGot = save.founderGot || {})[i] = true; giveItem("founderStone" + i); got.push(FOUNDERS[i]); sfx("fanfare"); } });
    return got;
  }
  function founderHint(i) {
    if (i === 0) return "Its stone is hidden somewhere dark… and rare.";
    const t = FOUNDER_TRIALS[i]; if (!t) return "";
    if (Date.now() < DROP_AT && !window.__BLIP_DEV) return "The socket is waiting. Come back on Dec 9.";
    return "Trial: " + t.text(t.n ? t.n() : 0);
  }
  function grantFounderStones() { if (PARKED.has("Firstlight")) return; FOUNDERS.forEach((n, i) => { if (!founderPlaced()[i] && !hasItem("founderStone" + i)) giveItem("founderStone" + i); }); }
  if (window.BlipManor) window.BlipManor.init({ clock: () => warpedFromClock(), musicBoxReady: () => {
      if ((save.ghosts || []).includes("Puppet Box") || pets.some((p) => p.kind === "Puppet Box")) return "The box is quiet now. Its puppet has already stepped out.";
      const bad = ["Robo Bear", "Robo Bunny", "Robo Hen", "Robo Fox"].filter((k) => !pets.some((p) => p.kind === k && ((KINDS[k].colors[p.color] || {}).name === "Classic")));
      return bad.length ? "Its tune only wakes for the Night Shift crew in their Classic colors. Missing in town: " + bad.map((k) => k.replace("Robo ", "")).join(", ") + "." : "";
    }, musicBoxWin: () => {
      save.ghosts = save.ghosts || []; if (!save.ghosts.includes("Puppet Box")) save.ghosts.push("Puppet Box");
      const p = pets.some((q) => q.kind === "Puppet Box") ? null : addPet("Puppet Box", { quiet: true }); sfx("fanfare"); vibrate([20, 30, 20, 30, 40]);
      if (p) { burst(p, "heart", 12); setFace(p, "happy", 4); say(p, pick(KINDS["Puppet Box"].lines), 5); } toast("🎭 The music box opened… a Puppet Box hops out.", 7, true); persist(true); }, noGallery: PARKED.has("Firstlight"), check: founderCheck, hint: founderHint, stoneHave: (i) => hasItem("founderStone" + i) && !founderPlaced()[i], placed: (i) => !!founderPlaced()[i], place: (i) => { if (!hasItem("founderStone" + i)) return false; takeItem("founderStone" + i); founderPlaced()[i] = true; persist(true); return true; }, summon: founderSummon, grantStones: () => { if (window.__BLIP_DEV) grantFounderStones(); }, setOpen: (v) => { skyCutOpen = v; }, muted: () => false,
    canTake: () => save.waterDay !== dayStamp() || !!window.__BLIP_DEV,
    take: () => { if (save.waterDay === dayStamp() && !window.__BLIP_DEV) return false; save.waterDay = dayStamp(); giveItem("waterOfSins"); toast("🧪 Got a vial of Water of Sins!", 3); return true; } });
  function firstlightJoin(announce) {
    if (PARKED.has("Firstlight")) return;
    if (!KINDS.Firstlight) return;
    save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes("Firstlight")) save.merchKinds.push("Firstlight");
    if (pets.some((q) => q.kind === "Firstlight")) return;
    const p = addPet("Firstlight", { quiet: true }); persist(true);
    if (p) { sfx("fanfare"); vibrate([20, 30, 20, 30, 40]); toast("✨ Firstlight joined your town!", 4); say(p, pick(KINDS.Firstlight.lines), 4); }
  }
  if (window.BlipRift) window.BlipRift.init({ setOpen: (v) => { skyCutOpen = v; }, toast: (m) => toast(m, 3),
    free: () => !!save.riftFree, markFree: (v) => { save.riftFree = !!v; persist(); if (v) firstlightJoin(); }, seen: () => !!save.riftSeen, markSeen: (v) => { save.riftSeen = !!v; persist(); },
    reward: () => { if (save.riftDone && !window.__BLIP_DEV) return false; save.riftDone = true; save.hearts += 77; persist(); updateHearts(true); toast("🪞 The statue lit up! +77 💖", 4); return true; } });
  // 🎬 the cutscenes: a 320 x 180 pixel picture scaled up, with letterbox bars and subtitles. Each scene is a pure function of time.
  const SC_W = 320, SC_H = 180, SC_GROUND = 142;
  const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixA = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f), rgb = (a) => `rgb(${a.map((v) => Math.round(v)).join(",")})`;
  const smoothS = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  const lerpS = (a, b, t) => a + (b - a) * t;
  const SKYSTOPS = [[0, "#0a0a24", "#1a1744"], [0.3, "#3a2a60", "#7a4a7a"], [0.55, "#f0905a", "#ffd08a"], [0.8, "#6fb8ff", "#c8e8ff"], [1, "#6fb8ff", "#c8e8ff"]];
  function skyGrad(p) {
    let a = SKYSTOPS[0], b = SKYSTOPS[SKYSTOPS.length - 1];
    for (let i = 0; i < SKYSTOPS.length - 1; i++) if (p <= SKYSTOPS[i + 1][0]) { a = SKYSTOPS[i]; b = SKYSTOPS[i + 1]; break; }
    const f = a === b ? 1 : (p - a[0]) / (b[0] - a[0]);
    return [mixA(hx(a[1]), hx(b[1]), f), mixA(hx(a[2]), hx(b[2]), f)];
  }
  const SKYHOUSES = (() => { let s = 77; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return [[0.25, 118, 26, 11], [0.5, 128, 34, 8], [1, 142, 46, 6]].map(([f, base, w, n]) => ({ f, base, w, hs: Array.from({ length: n }, (_, i) => ({ x: i * (SC_W + 120) / n + r() * 10, w: w * (0.8 + r() * 0.5), h: w * (0.55 + r() * 0.35), c: Math.floor(r() * 4) })) })); })();
  const HOUSEC = [["#c8a080", "#8a4a3a"], ["#a0b8d0", "#5a3a6a"], ["#d0a0a8", "#7a3a3a"], ["#b0c8a0", "#8a5a3a"]];
  function skyTown(g, cam, light) {
    const k = 0.3 + 0.7 * light;
    for (const L of SKYHOUSES) for (const h of L.hs) {
      const span = SC_W + 120, x = ((h.x - cam * L.f) % span + span) % span - 60, [bc, rc] = HOUSEC[h.c];
      const dark = (c) => rgb(mixA(hx(c), [20, 18, 48], 1 - k)), top = L.base - h.h;
      g.fillStyle = dark(bc); g.fillRect(Math.round(x), Math.round(top), Math.round(h.w), Math.round(h.h));
      g.fillStyle = dark(rc); for (let i = 0; i < h.w / 2; i += 2) g.fillRect(Math.round(x + i), Math.round(top - i - 2), Math.round(h.w - 2 * i), 2);
      if (L.f > 0.4) { g.fillStyle = light < 0.5 ? "#ffe08a" : dark("#ffe08a"); g.fillRect(Math.round(x + h.w * 0.2), Math.round(top + h.h * 0.3), 4, 4); g.fillRect(Math.round(x + h.w * 0.65), Math.round(top + h.h * 0.3), 4, 4); }
    }
    g.fillStyle = rgb(mixA([60, 106, 74], [14, 24, 40], 1 - k)); g.fillRect(0, SC_GROUND, SC_W, SC_H - SC_GROUND);
  }
  const SKYSTARS = Array.from({ length: 60 }, (_, i) => [(i * 53) % SC_W, (i * 29) % 100 + 4, i % 3]);
  function skySprite(g, kind, cx, cy, s, rot, tt) {          // the Blip's own pixel art, drawn centred on (cx, cy)
    const gr = grid(kind, 0, { t: tt, state: "idle" }); g.save(); g.translate(Math.round(cx), Math.round(cy)); if (rot) g.rotate(rot);
    gr.forEach((row, r) => row.forEach((c, i) => { if (c) { g.fillStyle = c; g.fillRect((i - 8) * s, (r - 6.5) * s, s + 0.5, s + 0.5); } })); g.restore();
  }
  function skyCloud(g, cx, cy) { g.fillStyle = "#ffffff"; [[0, 0, 11], [-14, 3, 8], [14, 3, 8], [4, -4, 8], [-6, -3, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(cx + x, cy + y, r, 0, 7); g.fill(); }); g.fillStyle = "#b8c8e8"; g.fillRect(cx - 24, cy + 10, 48, 3); }
  const SKYSCENES = {
    Daybeam: { dur: 21, title: ["DAYBEAM", "joined your town ☀️"], titleAt: 18,
      subs: [[0.6, 3.4, "", "Every morning, someone has to turn the sun on."], [4.8, 8, "Daybeam", "Rise and shine. You're welcome."], [8.6, 11.4, "Daybeam", "One somersault. Whole sky."], [12, 14.8, "Daybeam", "...i may have missed a spot."], [16, 18, "Daybeam", "Catch me if you can."]],
      draw(g, t) {
        const p = smoothS(2, 9, t) * 0.9 + 0.1 * smoothS(9, 14, t), [top, bot] = skyGrad(p), light = smoothS(2, 9, t);
        const gr = g.createLinearGradient(0, 0, 0, SC_GROUND); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot)); g.fillStyle = gr; g.fillRect(0, 0, SC_W, SC_H);
        g.fillStyle = "#fff6d8"; SKYSTARS.forEach(([x, y, k]) => { g.globalAlpha = (1 - smoothS(3, 8, t)) * (0.4 + 0.15 * k); g.fillRect(x, y, 1 + (k === 2 ? 1 : 0), 1 + (k === 2 ? 1 : 0)); }); g.globalAlpha = 1;
        const cam = t > 8.5 && t < 16 ? lerpS(-30, 30, (t - 8.5) / 7.5) : 0;
        let x = 160, y = 230, rot = 0, cloud = true, sx, sy;
        if (t < 8.5) { y = lerpS(215, 82, smoothS(3, 7.5, t)); sx = x; sy = y - 6; }
        else if (t < 16) { const u = (t - 8.5) / 7.5; x = lerpS(-40, 360, u); y = 66 - Math.sin(u * Math.PI) * 26; rot = -u * Math.PI * 4; sx = x - 32; sy = y + 6; }
        else { const u = smoothS(16, 18.4, t); x = lerpS(300, 150, u); y = lerpS(70, SC_GROUND - 20, u); rot = 0; cloud = u < 0.98; sx = lerpS(268, 262, u); sy = lerpS(76, 34, smoothS(16, 21, t)); }
        const pulse = 1 + Math.sin(t * 5) * 0.04 + (t > 4.5 && t < 6.5 ? 0.35 * Math.sin((t - 4.5) * Math.PI / 2) : 0);
        if (t > 2.6) { g.fillStyle = "rgba(255,226,138,.35)"; g.beginPath(); g.arc(sx, sy, 27 * pulse, 0, 7); g.fill(); g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(sx, sy, 20 * pulse, 0, 7); g.fill(); }
        skyTown(g, cam, light);
        if (t >= 8.5 && t < 16) for (let i = 0; i < 14; i++) { const age = (t * 1.6 + i * 0.37) % 2.2, u = (t - 8.5) / 7.5 - age * 0.04; g.globalAlpha = Math.max(0, 1 - age / 2.2); g.fillStyle = i % 2 ? "#ffd23a" : "#fff0a0"; g.fillRect(Math.round(lerpS(-40, 360, u)) + Math.round(Math.sin(i * 5) * 4), Math.round(66 - Math.sin(Math.max(0, u) * Math.PI) * 26 + 4 + age * 6), 3, 3); } g.globalAlpha = 1;
        if (cloud) skyCloud(g, x, y + 26);
        if (t > 3) skySprite(g, "Daybeam", x, t >= 18.4 ? y + Math.abs(Math.sin((t - 18.4) * 3)) * -3 : y, 3, rot, t);
      } },
    Nightpearl: { dur: 21, title: ["NIGHTPEARL", "joined your town 🌙"], titleAt: 18,
      subs: [[0.6, 3.6, "", "Someone has to turn the sun off, too."], [4.6, 7.6, "Nightpearl", "...five more minutes."], [9.4, 11.8, "Nightpearl", "*thud*   one."], [12, 14.6, "Nightpearl", "*thud*   two.   *thud*   three."], [14.8, 17.2, "Nightpearl", "*thud*   ...that's plenty."], [17.4, 20, "Nightpearl", "Sleep well. I'll be up. ...mostly."]],
      draw(g, t) {
        const p = 0.45 - smoothS(0, 5, t) * 0.2 - smoothS(3, 9, t) * 0.25, [top, bot] = skyGrad(Math.max(0, p)), light = Math.max(0.05, 0.6 - smoothS(0, 8, t) * 0.55);
        const gr = g.createLinearGradient(0, 0, 0, SC_GROUND); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot)); g.fillStyle = gr; g.fillRect(0, 0, SC_W, SC_H);
        g.fillStyle = "#fff6d8"; SKYSTARS.forEach(([x, y, k]) => { g.globalAlpha = smoothS(4, 10, t) * (0.4 + 0.15 * k); g.fillRect(x, y, 1 + (k === 2 ? 1 : 0), 1 + (k === 2 ? 1 : 0)); }); g.globalAlpha = 1;
        const rise = smoothS(3, 8, t), mx = 150, my = lerpS(210, 78, rise);
        g.fillStyle = "#e8eeff"; g.beginPath(); g.arc(mx + 72, my - 30, 22, 0, 7); g.fill();
        skyTown(g, 0, light);
        g.fillStyle = "#f4f0c8"; g.beginPath(); g.arc(mx, my, 24, Math.PI * 0.5, Math.PI * 1.5, false); g.arc(mx + 8, my, 20, Math.PI * 1.5, Math.PI * 0.5, true); g.fill();
        const awake = smoothS(8.6, 10, t), pk = [10, 12.2, 13.1, 15.4], pu = pk.reduce((m, q) => { const d = t - q; return d >= 0 && d < 0.35 ? Math.sin(d / 0.35 * Math.PI) : m; }, 0);
        if (t > 8.5) { g.fillStyle = "#caa66a"; g.fillRect(mx + 20, my + 2, 16, 8); g.fillStyle = "#e8e0c0"; g.fillRect(mx + 27, my - 14 + pu * 6, 3, 15); }
        if (t > 2.8) skySprite(g, "Nightpearl", mx - 6, my - 24 + Math.sin(t * 1.4) * 0.8, 3, lerpS(0.5, 0, awake), t);
        [[10, 60, 30], [12.2, 110, 22], [13.1, 250, 34], [15.4, 290, 20], [15.9, 30, 20], [16.4, 205, 14], [16.9, 80, 50]].forEach(([at, sx, sy]) => { if (t >= at) { const u = smoothS(at, at + 0.9, t), s = 2 + u * 5; g.fillStyle = "#fff0a0"; g.save(); g.translate(lerpS(mx + 30, sx, u), lerpS(my, sy, u)); g.rotate(Math.PI / 4); g.fillRect(-s / 2, -s / 2, s, s); g.restore(); } });
      } },
    Eclipse: { dur: 20, title: ["ECLIPSE", "the sun and the moon met 🌗"], titleAt: 17,
      subs: [[0.8, 3.2, "Daybeam", "Move over."], [3.4, 5.4, "Nightpearl", "...no."], [5.8, 8.2, "Daybeam", "I was here first. Literally. Every day."], [8.4, 10.6, "Nightpearl", "...and i'm here after. Every night."], [11.6, 13.8, "Daybeam", "Ha. Okay. That's... actually pretty."], [14, 15.8, "Nightpearl", "Same time tomorrow?"], [15.9, 17, "Daybeam", "Wouldn't miss it."]],
      draw(g, t) {
        const meet = smoothS(6, 11, t), ecl = Math.sin(Math.min(1, Math.max(0, (t - 9) / 4)) * Math.PI), sep = lerpS(86, 5, meet) + (t > 12.5 ? smoothS(13, 18, t) * 81 : 0);
        const day = [[111, 184, 255], [200, 232, 255]], dark = [[4, 4, 14], [10, 10, 30]];
        const top = mixA(day[0], dark[0], ecl), bot = mixA(day[1], dark[1], ecl);
        const gr = g.createLinearGradient(0, 0, 0, SC_GROUND); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot)); g.fillStyle = gr; g.fillRect(0, 0, SC_W, SC_H);
        g.fillStyle = "#fff6d8"; SKYSTARS.forEach(([x, y, k]) => { g.globalAlpha = ecl * 0.9; g.fillRect(x, y, 1 + (k === 2 ? 1 : 0), 1 + (k === 2 ? 1 : 0)); }); g.globalAlpha = 1;
        const cy = 60, sunX = 160 + sep, moonX = 160 - sep;
        g.strokeStyle = `rgba(255,224,138,${0.3 + ecl * 0.7})`; g.lineWidth = 3 + ecl * 3; g.beginPath(); g.arc(sunX, cy, 24 + ecl * 2, 0, 7); g.stroke();
        g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(sunX, cy, 20, 0, 7); g.fill();
        g.fillStyle = rgb(mixA([232, 238, 255], [5, 5, 16], ecl)); g.beginPath(); g.arc(moonX, cy, 20, 0, 7); g.fill();
        skyTown(g, 0, 1 - ecl * 0.85);
        skyCloud(g, sunX + 46, cy + 28 + Math.sin(t * 1.7) * 2); skySprite(g, "Daybeam", sunX + 46, cy + Math.sin(t * 1.7) * 2, 3, 0, t);
        skySprite(g, "Nightpearl", moonX - 46, cy + 4 + Math.sin(t * 1.3 + 1) * 2, 3, 0, t);
      } },
  };
  function startSkyCut(which, done) {
    const S = SKYSCENES[which]; if (!S || skyCutOpen) { if (done) done(); return; }
    const ov = $("skyCut"), cv = $("skyCv"), g = cv.getContext("2d"), off = doc().createElement("canvas"); off.width = SC_W; off.height = SC_H; const og = off.getContext("2d");
    ov.hidden = false; skyCutOpen = true; cv.width = view.innerWidth; cv.height = view.innerHeight;
    let tt = 0, alive = true, last = performance.now(), raf = 0; sfx("whoosh");
    const finish = () => { if (!alive) return; alive = false; cancelAnimationFrame(raf); ov.hidden = true; skyCutOpen = false; ov.onpointerdown = null; done && done(); };
    ov.onpointerdown = () => { if (tt > 1.5) finish(); };
    function frame(nowT) {
      if (!alive) return; const dt = Math.min(0.05, (nowT - last) / 1000); last = nowT; tt += dt;
      const t = Math.min(tt, S.dur); og.imageSmoothingEnabled = false; S.draw(og, t);
      const W2 = cv.width, H2 = cv.height, sc = Math.min(W2 / SC_W, H2 / SC_H), w = SC_W * sc, h = SC_H * sc, x0 = (W2 - w) / 2, y0 = (H2 - h) / 2;
      g.fillStyle = "#000"; g.fillRect(0, 0, W2, H2); g.imageSmoothingEnabled = false; g.drawImage(off, x0, y0, w, h);
      const sub = S.subs.find((q) => t >= q[0] && t <= q[1]); let fs = Math.max(14, Math.round(h / 12));
      if (sub) { g.font = `800 ${fs}px system-ui,sans-serif`; const mw = g.measureText(sub[3]).width, lim = W2 * 0.92; if (mw > lim) fs = Math.max(11, Math.floor(fs * lim / mw)); }
      if (sub) { g.textAlign = "center"; if (sub[2]) { g.font = `800 ${Math.round(fs * 0.55)}px system-ui,sans-serif`; g.fillStyle = sub[2] === "Daybeam" ? "#ffd23a" : "#bcd0ff"; g.fillText(sub[2].toUpperCase(), W2 / 2, y0 + h - fs * 1.9); }
        g.font = `800 ${fs}px system-ui,sans-serif`; g.lineWidth = 4; g.strokeStyle = "#000"; g.strokeText(sub[3], W2 / 2, y0 + h - fs * 0.7); g.fillStyle = "#fff"; g.fillText(sub[3], W2 / 2, y0 + h - fs * 0.7); }
      const ta = Math.min(1, Math.max(0, (t - S.titleAt) / 1)), tb = t > S.dur - 0.7 ? Math.max(0, (S.dur - t) / 0.7) : 1, a = Math.min(ta, tb);
      if (a > 0) { g.globalAlpha = a * 0.75; g.fillStyle = "#000"; g.fillRect(x0, y0, w, h); g.globalAlpha = a; g.textAlign = "center"; g.fillStyle = "#ffd23a"; g.font = `800 ${Math.round(h / 6)}px system-ui,sans-serif`; g.fillText(S.title[0], W2 / 2, y0 + h * 0.5);
        g.fillStyle = "#fff"; g.font = `700 ${Math.round(h / 14)}px system-ui,sans-serif`; g.fillText(S.title[1], W2 / 2, y0 + h * 0.62); g.globalAlpha = 1; }
      if (tt >= S.dur + 0.4) { finish(); return; }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }

  // 🎬 the cutscene when the Mimic shows up: the screen goes dark and glitchy, the chosen Blip turns into the Mimic and tells you what to do.
  // The first one is longer; later ones are short. Tap to skip (after a second).
  const MCUT = { open: false };
  function startMimicCut(p, done) {
    if (MCUT.open) return;
    const ov = $("mimicCut"), cv = $("mimicCv"), g = cv.getContext("2d"); ov.hidden = false; MCUT.open = true;
    cv.width = view.innerWidth; cv.height = view.innerHeight;
    const first = !save.mimicCutSeen; save.mimicCutSeen = true; persist(true);
    const dur = first ? 5.4 : 2.8, name = p.name || p.kind, kind = p.kind, color = p.color;
    const lines = first ? [[0.9, `${name}?`], [2.1, `...that isn't ${name}.`], [3.6, "it knows you saw it."], [4.5, "tap it. if you dare."]] : [[0.5, `${name}?`], [1.5, "...not again."]];
    const SC = Math.floor(Math.min(cv.width, cv.height) / 22);
    let tt = 0, alive = true, last = performance.now(), raf = 0, rev = false, flash = 0;
    sfx("zap");
    const finish = () => { if (!alive) return; alive = false; cancelAnimationFrame(raf); ov.hidden = true; MCUT.open = false; ov.onpointerdown = null; done(); };
    ov.onpointerdown = () => { if (tt > 0.9) finish(); };
    function frame(nowT) {
      if (!alive) return; const dt = Math.min(0.05, (nowT - last) / 1000); last = nowT; tt += dt; const ph = tt / dur;
      const W2 = cv.width, H2 = cv.height; g.fillStyle = "#000"; g.fillRect(0, 0, W2, H2);
      const glitch = Math.max(0, Math.min(1, (ph - 0.18) / 0.4)), full = ph > 0.58;       // the glitch builds, then it is the Mimic for good
      if (full && !rev) { rev = true; sfx("thud"); vibrate([40, 30, 60]); }
      const showM = full || (Math.random() < glitch * 0.55);
      const gr = grid(showM ? "Mimic" : kind, showM ? 0 : color, { t: tt, state: "idle" }); if (!showM) addGrin(gr);
      const sx = Math.round(W2 / 2 - 8 * SC), sy = Math.round(H2 * 0.42 - 6 * SC), shake = glitch * SC * 0.12;
      gr.forEach((row, r) => { const off = Math.random() < glitch * 0.25 ? Math.round((Math.random() - 0.5) * SC * 3) : 0;
        row.forEach((c, i) => { if (c) { g.fillStyle = c; g.fillRect(sx + i * SC + off + Math.round((Math.random() - 0.5) * shake), sy + r * SC, SC + 1, SC + 1); } }); });
      if (full) { const pulse = 0.5 + 0.5 * Math.sin(tt * 9); g.fillStyle = `rgba(255,30,60,${0.05 + 0.07 * pulse})`; g.fillRect(0, 0, W2, H2); }
      for (let i = 0; i < 160 * (0.3 + glitch); i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.18)" : "rgba(255,40,90,.22)"; g.fillRect(Math.random() * W2, Math.random() * H2, 2 + Math.random() * 6, 1); }
      for (let i = 0; i < 4 * glitch; i++) { g.fillStyle = "rgba(90,200,255,.25)"; g.fillRect(0, Math.random() * H2, W2, 2 + Math.random() * 8); }
      const vg = g.createRadialGradient(W2 / 2, H2 * 0.42, H2 * 0.15, W2 / 2, H2 * 0.42, H2 * 0.8); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.9)"); g.fillStyle = vg; g.fillRect(0, 0, W2, H2);
      const L = lines.filter(([at]) => tt >= at).pop();
      if (L) { const shown = Math.min(L[1].length, Math.floor((tt - L[0]) * 28)); g.font = `700 ${Math.round(SC * 1.1)}px ui-monospace, monospace`; g.textAlign = "center"; g.fillStyle = full ? "#ff9aa8" : "#e8e8f0";
        g.fillText(L[1].slice(0, shown), W2 / 2, H2 * 0.82); }
      g.font = `${Math.round(SC * 0.5)}px ui-monospace, monospace`; g.fillStyle = "rgba(255,255,255,.25)"; if (tt > 0.9) g.fillText("tap to skip", W2 / 2, H2 - 18);
      if (tt >= dur) { flash = flash || tt; g.fillStyle = `rgba(255,70,90,${Math.max(0, 0.6 - (tt - flash) * 4)})`; g.fillRect(0, 0, W2, H2); if (tt - flash > 0.18) { finish(); return; } }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  function startChase(fromPet) {
    if (CHASE.open) return;
    const ov = $("chase"), cv = $("chaseCv"), g = cv.getContext("2d"), GW = 320, GH = 180, GY = 140;
    cv.width = GW; cv.height = GH; ov.hidden = false; CHASE.open = true; if (fromPet) fromPet.mimicUntil = 0;
    const runs = save.mimicRuns = (save.mimicRuns || 0) + 1; persist(true);
    const easy = runs === 1;                                      // the very first run is easy
    const SPEED = easy ? 62 : 84, GOAL = easy ? 1250 : 1900, GAP0 = easy ? 120 : 84, HIT = easy ? 16 : 30, DRIFT = easy ? 0 : 1.4;
    // the obstacles: same order every time. g = a girder (jump), c = a crate stack (jump), w = a hanging wire (slide)
    const seq = easy ? "g g g w g g w g c g w g" : "g c w g g w c g w c g w w g c g w c g g w";
    const obs = seq.split(" ").map((c, i) => ({ type: c, x: 280 + i * (easy ? 98 : 80), hit: false }));
    const who = fromPet ? fromPet.kind : "Blip", whoColor = fromPet ? fromPet.color : 0;
    const P = { y: 0, vy: 0, slide: 0 }; let dist = 0, gap = GAP0, state = "run", endAt = 0, tt = 0, alive = true, raf = 0, hint = easy ? 7 : 0, shake = 0, win = false;
    const jump = () => { if (state === "run" && P.y === 0) { P.vy = 285; P.slide = 0; sfx("pop"); } };
    const slide = () => { if (state === "run" && P.y === 0) { P.slide = 0.55; sfx("whoosh"); } };
    const key = (e) => { if (["ArrowUp", " ", "w", "W"].includes(e.key)) { e.preventDefault(); jump(); } if (["ArrowDown", "s", "S"].includes(e.key)) { e.preventDefault(); slide(); } };
    ov.onpointerdown = (e) => { if (e.target.closest("button")) return; const r = cv.getBoundingClientRect(); (e.clientY - r.top < r.height / 2 ? jump : slide)(); };
    doc().addEventListener("keydown", key);
    const close = () => { alive = false; cancelAnimationFrame(raf); ov.hidden = true; CHASE.open = false; ov.onpointerdown = null; doc().removeEventListener("keydown", key);
      if (win && !mimicFound()) { save.merchKinds = save.merchKinds || []; save.merchKinds.push("Mimic"); const m = addPet("Mimic", { quiet: true }); sfx("fanfare"); vibrate([30, 40, 30]);
        if (m) { say(m, "you ran. nobody ever runs", 6); setFace(m, "happy", 3); burst(m, "heart", 10); } }
      persist(true); };
    $("chaseLeave").onclick = close;
    CHASE.debug = { obs, jump, slide, get dist() { return dist; }, get gap() { return gap; }, get state() { return state; }, P, SPEED, get win() { return win; } };
    // the bad future: a ruined skyline in two layers, drawn once
    const sky = (seed, base, hmin, hmax, col) => { const c = document.createElement("canvas"); c.width = 640; c.height = GH; const x = c.getContext("2d"); let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      let px = 0; while (px < 640) { const w = 22 + Math.floor(r() * 36), h = hmin + Math.floor(r() * (hmax - hmin)); x.fillStyle = col; x.fillRect(px, base - h, w, h);
        if (r() < 0.5) { x.beginPath(); x.moveTo(px, base - h); x.lineTo(px + w / 2, base - h - 8 - r() * 18); x.lineTo(px + w, base - h); x.fill(); }
        for (let wy = base - h + 8; wy < base - 6; wy += 11) for (let wx = px + 4; wx < px + w - 4; wx += 9) if (r() < 0.2) { x.fillStyle = "#ffaa46"; x.fillRect(wx, wy, 3, 4); x.fillStyle = col; }
        px += w + Math.floor(r() * 6); } return c; };
    const far = sky(11, 150, 50, 110, "#46163c"), near = sky(23, 156, 30, 80, "#240c28");
    const sprite = (kind, color, x, y, sc, flip) => { const gr = grid(kind, color, { t: tt, state: "walk" }); gr.forEach((row, r) => row.forEach((c, i) => { if (c) { g.fillStyle = c; g.fillRect(Math.round(x + i * sc), Math.round(y + r * sc), sc, sc); } })); };
    const msg = (t1, t2) => { g.fillStyle = "rgba(8,2,12,.78)"; g.fillRect(0, 56, GW, 62); g.fillStyle = "#fff"; g.font = "bold 14px monospace"; g.textAlign = "center"; g.fillText(t1, GW / 2, 82); g.font = "10px monospace"; g.fillStyle = "#ffb0a0"; g.fillText(t2, GW / 2, 102); g.textAlign = "left"; };
    let last = performance.now();
    function frame(nowT) {
      if (!alive) return; const dt = Math.min(0.05, (nowT - last) / 1000); last = nowT; tt += dt; hint = Math.max(0, hint - dt); shake = Math.max(0, shake - dt * 30);
      if (state === "run") {
        dist += SPEED * dt * (1 + dist / 4000); gap = Math.min(GAP0, gap + 3 * dt) - DRIFT * dt;
        P.vy -= 700 * dt; P.y = Math.max(0, P.y + P.vy * dt); if (P.y === 0) P.vy = 0; P.slide = Math.max(0, P.slide - dt);
        const px0 = 68, pw = 10, ph = P.slide > 0 ? 12 : 26, top = GY - P.y - ph;       // (a forgiving hitbox)
        for (const o of obs) {
          const ox = 66 + (o.x - dist) + 8; if (o.hit || ox < 40 || ox > 130) continue;
          const [ow, y0, y1] = o.type === "g" ? [18, GY - 12, GY] : o.type === "c" ? [14, GY - 24, GY] : [16, GY - 46, GY - 21];
          if (px0 + pw > ox && px0 < ox + ow && top < y1 && top + ph > y0) { o.hit = true; gap -= HIT; shake = 6; sfx("thud"); vibrate(30); }
        }
        if (gap <= 0) { state = "caught"; endAt = tt + 2.6; sfx("crack"); }
        else if (dist >= GOAL) { state = "won"; win = true; endAt = tt + 3; sfx("fanfare"); }
      } else if (tt > endAt) { close(); return; }
      // draw
      const sx = state === "caught" || shake > 0 ? Math.round((Math.random() - 0.5) * 3) : 0;
      const sg = g.createLinearGradient(0, 0, 0, GH); sg.addColorStop(0, "#28082e"); sg.addColorStop(0.75, "#c0403a"); sg.addColorStop(1, "#3a1030"); g.fillStyle = sg; g.fillRect(0, 0, GW, GH);
      g.fillStyle = "#ff9650"; g.beginPath(); g.arc(240, 54, 24, 0, 6.3); g.fill(); g.fillStyle = "#ffd08c"; g.beginPath(); g.arc(240, 54, 16, 0, 6.3); g.fill();
      for (let i = 0; i < 5; i++) { const by = Math.floor((tt * 40 + i * 37) % GH); g.fillStyle = `rgba(255,60,120,${0.1 + 0.1 * ((i + Math.floor(tt * 3)) % 2)})`; g.fillRect(0, by, GW, 1 + (i % 2)); }
      const o1 = Math.floor(dist * 0.2) % 640, o2 = Math.floor(dist * 0.5) % 640;
      g.drawImage(far, -o1 + sx, 0); g.drawImage(far, 640 - o1 + sx, 0); g.drawImage(near, -o2 + sx, 0); g.drawImage(near, 640 - o2 + sx, 0);
      g.fillStyle = "#180820"; g.fillRect(0, GY, GW, GH - GY); g.fillStyle = "#783a4a"; g.fillRect(0, GY, GW, 3);
      for (let x = -((dist | 0) % 40); x < GW; x += 40) { g.fillStyle = "#46183a"; g.fillRect(x, GY + 16, 20, 2); }
      for (const o of obs) {
        const ox = 66 + (o.x - dist) + 8; if (ox < -30 || ox > GW + 10) continue;
        if (o.type === "g") { g.fillStyle = "#5a3246"; g.fillRect(ox, GY - 12, 18, 12); g.fillStyle = "#96606a"; g.fillRect(ox, GY - 12, 18, 3); }
        else if (o.type === "c") { g.fillStyle = "#5a3246"; g.fillRect(ox, GY - 24, 14, 24); g.fillStyle = "#96606a"; g.fillRect(ox, GY - 24, 14, 3); g.fillRect(ox, GY - 12, 14, 2); }
        else { g.fillStyle = "#2a1030"; g.fillRect(ox + 7, 0, 2, GY - 46); g.fillStyle = "#c8506a"; g.fillRect(ox, GY - 46, 16, 25); g.fillStyle = "#2a1030"; g.font = "bold 7px monospace"; g.fillText("BLIP", ox + 1, GY - 32); g.fillText("VILLE", ox, GY - 24); }
      }
      if (GOAL - dist < 260) { const tx = 66 + (GOAL - dist) + 8; g.fillStyle = "#3a1840"; g.fillRect(tx, 20, 34, GY - 20); g.fillStyle = "#ffcc70"; for (let y = 28; y < GY - 8; y += 12) { g.fillRect(tx + 6, y, 5, 6); g.fillRect(tx + 22, y, 5, 6); } g.fillStyle = "#fff"; g.font = "bold 6px monospace"; g.fillText("BLIP TOWER", tx - 4, 14); }
      const sl = P.slide > 0, py = GY - P.y - (sl ? 14 : 26);
      sprite(who, whoColor, 62 + sx, sl ? py - 4 : py, 2);
      const mx = 64 - gap - 60; sprite("Mimic", 0, mx + sx * 2, GY - 78 + Math.sin(tt * 8) * 2, 6);
      g.fillStyle = "rgba(10,2,14,.78)"; g.fillRect(8, 8, 204, 22); g.fillStyle = "#ffe8cc"; g.font = "bold 10px monospace";
      g.fillText(`RUN!  ${Math.min(100, Math.round(dist / GOAL * 100))}%   ·   2031: nobody updated Blipville`, 14, 23);
      if (gap < 60 && state === "run") { g.fillStyle = "#ff7a9a"; g.fillText("it's getting closer...", 12, 44); }
      if (hint > 0 && state === "run") { g.fillStyle = "rgba(10,2,14,.8)"; g.fillRect(40, 104, 240, 26); g.fillStyle = "#fff"; g.font = "9px monospace"; g.fillText("tap the TOP to jump · the BOTTOM to slide", 48, 121); }
      if (state === "caught") msg("It caught you...", "you wake up back in town. nothing was lost.");
      if (state === "won") msg("You reached the Blip Tower.", "the Mimic drops its mask...");
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  function befriend() {
    const kind = sighting.kind, x = sceneLeft() + sighting.pos[0] * sceneU();
    if (!solid()) {                                           // a faded ghost: your tap goes right through
      const w = pets.find((p) => !["sleep", "held"].includes(p.state));
      if (w && now() - (sighting.fadeHint || 0) > 3) { sighting.fadeHint = now(); say(w, pick(["it faded out! wait till it glows…", "your hand went right through!", "now you see it, now you don't…"]), 2.5); }
      return;
    }
    if (KAIJU.has(kind) && ++sighting.hits < HITS) {          // not yet! it flinches and keeps going
      sighting.flash = now() + 0.15; sfx("thud"); vibrate(25);
      const w = pets.find((p) => !["sleep", "held"].includes(p.state));
      if (w) say(w, pick(["again! tap it again!", "it's working!", "keep going!!", "almost!"]), 2);
      return;
    }
    sighting = null;
    if ((D.roboScenes || []).includes(kind)) (save.robosFound = save.robosFound || []).push(kind);   // 🎭 a wandering Night Shift robo
    else (KAIJU.has(kind) ? save.kaiju : LEG.has(kind) ? save.legends : GHOST.has(kind) ? save.ghosts : save.cryptids).push(kind); persist(true); sfx("fanfare"); vibrate([30, 40, 30]);
    const p = addPet(kind, { x: clamp(x, 10 * S, W - 10 * S), quiet: true });
    if (p) { say(p, `you spotted me! 📸 i'm a ${kind}!`, 5); setFace(p, "happy", 2); burst(p, "heart", 6); }
    else toast(`You befriended a ${kind}! 📸 It's waiting in your 📖 Zoo.`, 4);
  }

  function frame(id) {
    if (id !== loopId) return;
    const t = now(), dt = Math.min(0.05, t - last); last = t;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = false;
    sky(t); skyGodStep(t);
    for (const p of pets) update(p, t, dt);
    tidyCookies();
    socialize(t);
    playStep(t, dt);
    drawCookies(t);
    for (const p of [...pets].sort((a, b) => (a === held ? 1 : 0) - (b === held ? 1 : 0))) drawPet(p, t);
    playerStep(t, dt); plRefreshPad();
    drawBalls();
    sightingStep(t); dodoStep(t);
    view.requestAnimationFrame(() => frame(id));
  }

  // 🐦 A wild Dodoom wanders through town now and then (rare). It looks harmless. It picks a Blip and BONKS it: knocks it over, or steals 1 💖.
  // Tap it and it waddles away, staring at you the whole time. (Cameo only: it can't be caught. Dodoom itself comes from Dino World.)
  let dodo = null, nextDodo = now() + rnd(8, 20) * 60;
  function dodoStep(t) {
    if (!dodo) {
      if (t < nextDodo || cave || !pets.length) return;
      const forced = nextDodo < 0; nextDodo = t + rnd(10, 25) * 60 / encounterRate();
      if ((!forced && Math.random() > 0.4) || sighting || !$("nsSheet").hidden || [...doc().querySelectorAll(".sheet")].some((q) => !q.hidden)) return;
      const left = Math.random() < 0.5, tgt = pick(pets.filter((p) => !["held", "sleep"].includes(p.state)));
      if (!tgt) return;
      dodo = { x: left ? -10 * S : W + 10 * S, dir: left ? 1 : -1, t0: t, color: Math.floor(Math.random() * 4), mode: "in", tgt, bonkAt: 0, stare: 0 };
      say(tgt, "...is that a bird?", 3);
      return;
    }
    const d = dodo, u = 50 * (S / 4);
    if (d.mode === "in") {
      if (!pets.includes(d.tgt) || d.tgt.state === "held") d.mode = "out";
      else {
        const dx = d.tgt.x - d.x; d.dir = dx > 0 ? 1 : -1; d.x += d.dir * u * 1.6 * Math.min(0.05, t - (d.last || t)) * 1;
        if (Math.abs(dx) < 11 * S) {                                     // BONK
          const p = d.tgt; d.mode = "bonked"; d.bonkAt = t;
          if (save.hearts > 0 && Math.random() < 0.5) { save.hearts -= 1; updateHearts(true); persist(); say(p, "my heart!!", 2.5); toast(`🐦 A wild Dodoom bonked ${p.name} and stole 1 💖!`, 3.5); }
          else { p.state = "fall"; p.vy = 520; p.vx = d.dir * 220; p.y = 1; toast(`🐦 A wild Dodoom bonked ${p.name} right over!`, 3.5); say(p, "bonk!", 2); }
          sfx("thud"); vibrate(30);
        }
      }
    } else if (d.mode === "bonked") { if (t - d.bonkAt > 1.1) { d.mode = "out"; d.dir = -d.dir; } }
    else if (d.mode === "out") d.x += d.dir * u * (d.stare ? 1 : 1.9) * Math.min(0.05, t - (d.last || t));
    d.last = t;
    if (d.x < -14 * S || d.x > W + 14 * S) { dodo = null; return; }
    const bob = Math.abs(Math.sin((t - d.t0) * (d.mode === "out" && d.stare ? 5 : 8))) * 1.2 * (S / 4), left = Math.round(d.x - 8 * S), top = Math.round(GROUND - 13 * S - bob);
    const g = grid("Dodoom", d.color, { t, live: true, state: "walk", look: [0, 0], blink: false });
    drawGrid(ctx, g, left, top, S);
  }
  const dodoAt = (x, y) => !!dodo && dodo.mode !== "bonked" && Math.abs(x - dodo.x) < 9 * S && y > GROUND - 15 * S && y < GROUND + 4;
  function dodoTap() {
    if (!dodo) return; sfx("pop");
    if (!dodo.stare) { dodo.stare = 1; dodo.mode = "out"; dodo.dir = dodo.x < W / 2 ? -1 : 1; toast("🐦 …it waddles away. It does not stop staring at you.", 3.5); }
  }
  // ------------------------------------------------------------------ touch: tap = pet, drag = toss, hold = menu
  let held = null, press = null, holdTimer = null, trail = [];
  function petAt(x, y) {
    for (let i = pets.length - 1; i >= 0; i--) {
      const p = pets[i], top = GROUND - 13 * S - p.y - lift(p, now());
      if (x > p.x - 8 * S - 6 && x < p.x + 8 * S + 6 && y > top - 6 && y < top + 13 * S + 6) return p;
    }
    return null;
  }
  cv.addEventListener("pointerdown", (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    if (skyGodAt(e.clientX, e.clientY)) { callSkyGod(); return; }
    if (moonAt(e.clientX, e.clientY)) { window.BlipMoon.open(); return; }
    if (!petAt(e.clientX, e.clientY) && manorAt(e.clientX, e.clientY)) { sfx("pop"); window.BlipManor.open(); return; }
    if (!petAt(e.clientX, e.clientY) && riftAt(e.clientX, e.clientY)) { sfx("pop"); window.BlipRift.open(); return; }
    if (sightingAt(e.clientX, e.clientY)) { befriend(); return; }
    if (dodoAt(e.clientX, e.clientY)) { dodoTap(); return; }
    if (!petAt(e.clientX, e.clientY) && (nexusTap(e.clientX, e.clientY) || caveTap(e.clientX, e.clientY) || griffinTap(e.clientX, e.clientY) || peddlerTap(e.clientX, e.clientY) || gardenTap(e.clientX, e.clientY))) return;
    const p = petAt(e.clientX, e.clientY);
    if (!p) return;
    cv.setPointerCapture(e.pointerId);
    press = { p, x: e.clientX, y: e.clientY, moved: false, opened: false };
    trail = [[now(), e.clientX, e.clientY]];
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => { if (press && !press.moved) { press.opened = true; vibrate(15); openPetSheet(p); } }, 480);
  });
  cv.addEventListener("pointermove", (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    if (!press) return;
    if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) {
      press.moved = true; clearTimeout(holdTimer);
      held = press.p; held.playing = false; held.napBuddy = false; setState(held, "held"); say(held, pick(D.lines.held), 2.5); setFace(held, "surprised", 999);
    }
    if (held) {
      held.x = clamp(e.clientX, 8 * S, W - 8 * S);
      held.y = Math.max(0, GROUND - e.clientY - 6 * S);
      trail.push([now(), e.clientX, e.clientY]); trail = trail.slice(-6);
    }
  });
  const endPress = (e) => {
    clearTimeout(holdTimer);
    if (!press) return;
    if (held) {
      const [t0, x0, y0] = trail[0], dt = Math.max(now() - t0, 1 / 60);
      held.vx = clamp((e.clientX - x0) / dt, -1600, 1600) * 0.6;
      held.vy = clamp(-(e.clientY - y0) / dt, -1600, 1600) * 0.6;
      setFace(held, "surprised", 0.6); setState(held, "fall");
      if (Math.abs(held.vx) + Math.abs(held.vy) > 700) sfx("whoosh");
      held = null;
    } else if (!press.opened) { if (now() < (press.p.mimicUntil || 0)) startChase(press.p); else petIt(press.p); }
    press = null;
  };
  cv.addEventListener("pointerup", endPress);
  cv.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const p = petAt(e.clientX, e.clientY);
    clearTimeout(holdTimer); press = null;
    if (p) openPetSheet(p);
  });
  cv.addEventListener("pointermove", (e) => { if (!press) cv.style.cursor = petAt(e.clientX, e.clientY) ? "pointer" : "default"; });
  cv.addEventListener("pointercancel", endPress);

  // ------------------------------------------------------------------ UI: hearts, toast, sheets
  var passReady = false;
  function updateHearts(bump) {
    $("heartCount").textContent = save.hearts;
    if (passReady) passWatch();
    if (bump) { const h = $("hearts"); h.classList.remove("bump"); void h.offsetWidth; h.classList.add("bump"); }
  }
  let toastTimer = null;
  // 🕳️ once Error 404 has been found, every pop-up is glitched morse code (it spells out when the next update is coming)
  const MORSE_MSG = "UPDATE JAN 1";
  const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", 0: "-----" };
  const morseText = [...MORSE_MSG].map((c) => (c === " " ? "/" : MORSE[c])).join(" ");
  let glitchTimer = 0;
  function toast(text, secs = 3, plain = false) {
    const el = $("toast"); clearInterval(glitchTimer);
    if (!plain && (save.merchKinds || []).includes("Error 404") && Math.random() < 0.06) {     // only now and then: readable pop-ups the rest of the time
      el.classList.add("morse"); secs = Math.max(secs, 4.5);
      const junk = "▒░▓█/\\|#", paint = () => { el.textContent = [...morseText].map((c) => (c !== " " && Math.random() < 0.09 ? junk[Math.floor(Math.random() * junk.length)] : c)).join(""); };
      paint(); glitchTimer = setInterval(paint, 90);
    } else { el.classList.remove("morse"); el.textContent = text; }
    el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.classList.remove("show"); clearInterval(glitchTimer); }, secs * 1000);
  }
  const vibrate = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* not supported */ } };
  // ------------------------------------------------------------------ trophies 🏆 (the list comes from blip.pyw)
  const stat = (n) => +(save.stats[n] || 0);
  function bump(n, by = 1) { save.stats[n] = stat(n) + by; try { boardCheck(); } catch (e) {} }          // the Quest Board moves on the moment a counter changes
  const anyU = (g) => () => (g || []).some(isUnlocked), allU = (g) => () => (g || []).every(isUnlocked);
  const TCHECK = {
    "warped-core": () => stat("warped_wins") >= 1, "first-pet": () => stat("pets") >= 1, "pets-100": () => stat("pets") >= 100, "cookies-25": () => stat("cookies") >= 25,
    "days-7": () => stat("days") >= 7, "full-town": () => pets.length >= maxPets(), "hats-5": () => save.hatsOwned.length >= 5,
    "egg-1": anyU(D.groups.rare), "egg-all": allU(D.groups.rare), "cryptid-1": anyU(D.groups.cryptids), "cryptid-all": allU(D.groups.cryptids),
    "kaiju-1": anyU(D.groups.kaiju), "kaiju-all": allU(D.groups.kaiju), "ghost-1": anyU(D.groups.ghosts), "ghost-all": allU(D.groups.ghosts), "dreams-all": allU([...DREAMS]),
    "world-1": () => WORLDS.some((w) => w.cost > 0 && save.worlds.includes(w.name)), "world-all": () => WORLDS.every((w) => !w.cost || save.worlds.includes(w.name)),
    "awaken-1": () => save.awakened.length >= 1, "arena-1": () => stat("arena_wins") >= 1,
    "arena-champ": () => save.rivalsBeaten.includes("Champion Coco"), "awaken-5": () => save.awakened.length >= 5, "lurker-3": () => awLevel("Lurker") >= 3, "knight-3": () => awLevel("Phantom Knight") >= 3, "boss-1": () => !!save.beatCreator, "month-1": () => !!save.month1, "bond-5": () => pets.some((q) => bondLevel(q.bond || 0) >= 5), "catch-40": () => stat("catch_best") >= 40, "arena-kaiju": () => save.rivalsBeaten.includes("Kaiju King Kai"), "legend-1": anyU(D.groups.legends), "legend-all": allU(D.groups.legends), "night-1": () => save.nightsWon >= 1, "night-3": () => save.nightsWon >= 3,
  };
  function checkTrophies() {
    for (const tr of D.trophies || []) {
      if (save.trophies.includes(tr.id) || !(TCHECK[tr.id] || (() => false))()) continue;
      save.trophies.push(tr.id);
      const p = pets.find((q) => !["sleep", "held"].includes(q.state)) || pets[0];
      reward(p, tr.bonus); sfx("fanfare"); vibrate([20, 30, 20]);
      if (p) { say(p, `🏆 trophy: ${tr.name}! +${tr.bonus} 💖`, 5); setFace(p, "happy", 2); burst(p, "heart", 6); }
      toast(`🏆 Trophy: ${tr.icon} ${tr.name}! +${tr.bonus} 💖`, 4);
      persist(true);
      return;                                   // one at a time
    }
  }
  setInterval(() => { try { checkTrophies(); } catch (e) { /* never stop the game */ } }, 3000);
  function cupCanvas(earned) {
    const c = doc().createElement("canvas"), s = 4, rows = D.trophyCup || [];
    c.width = 12 * s; c.height = rows.length * s;
    const g = c.getContext("2d"), col = earned ? { c: "#ffd23a", h: "#e8a81a", b: "#8a5a2a" } : { c: "#433b68", h: "#433b68", b: "#433b68" };
    rows.forEach((row, r) => [...row].forEach((ch, i) => { if (ch !== ".") { g.fillStyle = col[ch]; g.fillRect(i * s, r * s, s, s); } }));
    if (earned) { g.fillStyle = "#fff6c0"; g.fillRect(3 * s, s, s, 3 * s); }
    return c;
  }
  function openTrophies() {
    const list = $("trophyGrid"); list.innerHTML = "";
    let n = 0;
    for (const tr of D.trophies || []) {
      const have = save.trophies.includes(tr.id); if (have) n++;
      const cell = doc().createElement("div"); cell.className = "trophy" + (have ? " earned" : "");
      cell.appendChild(cupCanvas(have));
      const name = doc().createElement("b"); name.textContent = `${tr.icon} ${tr.name}`; cell.appendChild(name);
      const how = doc().createElement("small"); how.textContent = have ? tr.how : `${tr.how} (+${tr.bonus} 💖)`; cell.appendChild(how);
      list.appendChild(cell);
    }
    $("trophyCount").textContent = `${n}/${(D.trophies || []).length}`;
    openSheet("trophySheet");
  }

  function openSheet(id) { doc().querySelectorAll(".sheet").forEach((s) => (s.hidden = s.id !== id)); }
  function closeSheets() { doc().querySelectorAll(".sheet").forEach((s) => (s.hidden = true)); persist(); }
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeSheets));
  document.querySelectorAll(".sheet").forEach((s) => s.addEventListener("pointerdown", (e) => { if (e.target === s) closeSheets(); }));

  // 🍬🧪 changing colors: a Color Candy for everyday colors, a Color Potion for rare and special ones (same as the Windows app)
  const COLOR_COST = D.colorCost || { candy: 10, potion: 40, special: [] };
  const colorCost = (col) => (col.event || col.unlock || COLOR_COST.special.includes(col.name) ? { icon: "potion", cost: COLOR_COST.potion } : { icon: "candy", cost: COLOR_COST.candy });
  let sheetPet = null;
  function openPetSheet(p) {
    sheetPet = p;
    $("sheetChat").hidden = !chatTree(p);
    $("petName").value = p.name;
    $("petKind").textContent = p.kind + (RARE.has(p.kind) ? " · rare ✨" : "");
    const blv = bondLevel(p.bond || 0);
    { const g = GENDERS[p.gen] || GENDERS.n, tr = TRAITS[p.trait]; $("petBond").title = ""; $("petTrait").textContent = `${g.icon} ${g.tag}` + (tr ? ` · ${tr.icon} ${tr.name}` : ""); }
    $("petBond").textContent = `💞 ${BOND.titles[blv - 1]}` + (blv < 5 ? ` · ${Math.floor(p.bond || 0)}/${BOND.levels[blv]} to ${BOND.titles[blv]}` : " · max friendship!");
    const pc = $("petPortrait").getContext("2d"); pc.clearRect(0, 0, 96, 100);
    drawGrid(pc, grid(p.kind, p.color, { t: 0, pc: p.pc, pal: p.pal, face: "happy", od: AWAKEN_BASE[p.kind] ? p.od : 0, sin: p.sin, sin2: p.sin2 }), 8, 31, 5);
    for (const [n, tint] of worn(p)) drawHat(pc, p.kind, n, 8, 31, 5, 0, tint);
    const prBox = $("prismBox"); prBox.innerHTML = ""; $("prismLabel").hidden = prBox.hidden = !p.prism;
    if (p.prism) {
      const basePal = KINDS[p.kind].colors[p.color % KINDS[p.kind].colors.length], keys = Object.keys(basePal).filter((k) => k.length === 1 && /^#[0-9a-f]{6}$/i.test(basePal[k])).slice(0, 10);
      const cur = (k) => (p.pal && p.pal[k]) || basePal[k], redraw = () => { pc.clearRect(0, 0, 96, 100); drawGrid(pc, grid(p.kind, p.color, { t: 0, pc: p.pc, pal: p.pal, face: "happy" }), 8, 31, 5); };
      const grp = document.createElement("div"); grp.className = "pcRow";
      keys.forEach((k) => { const w = document.createElement("label"); w.className = "prLab"; w.append((PRISM_LABEL[k] || `Part ${k}`) + " "); const inp = document.createElement("input"); inp.type = "color"; inp.value = cur(k); inp.className = "pcPick"; inp.oninput = () => { p.pal = { ...(p.pal || {}), [k]: inp.value }; persist(true); redraw(); }; w.appendChild(inp); grp.appendChild(w); });
      prBox.appendChild(grp);
      const hr = document.createElement("div"); hr.className = "pcRow"; const hl = document.createElement("span"); hl.textContent = "Shift all"; hr.appendChild(hl);
      const rg = document.createElement("input"); rg.type = "range"; rg.min = 0; rg.max = 360; rg.value = 0; rg.className = "prRange";
      rg.oninput = () => { const n = {}; for (const k of keys) { const [h, sa, l] = hexToHsl(basePal[k]); n[k] = hslToHex(h + +rg.value, sa, l); } p.pal = n; persist(true); redraw(); };
      rg.onchange = () => openPetSheet(p); hr.appendChild(rg);
      const rs = document.createElement("button"); rs.textContent = "↺ Reset"; rs.onclick = () => { p.pal = null; persist(true); openPetSheet(p); }; hr.appendChild(rs); prBox.appendChild(hr);
    }
    const pcBox = $("pcBox"); pcBox.innerHTML = ""; $("pcLabel").hidden = pcBox.hidden = p.kind !== "Prismate";
    if (p.kind === "Prismate") {
      const cur = p.pc || ["#9a6aff", "#ff6a8a"], setPc = (i, hex) => { const n = cur.slice(); n[i] = hex; p.pc = n; persist(true); };
      ["Primary", "Secondary"].forEach((nm, i) => {
        const row = document.createElement("div"); row.className = "pcRow"; const lb = document.createElement("span"); lb.textContent = nm; row.appendChild(lb);
        for (const hex of PRISM_PRESETS) { const sw = document.createElement("button"); sw.className = "pcSw" + (cur[i].toLowerCase() === hex ? " on" : ""); sw.style.background = hex; sw.setAttribute("aria-label", hex); sw.onclick = () => { setPc(i, hex); sfx("pop"); openPetSheet(p); }; row.appendChild(sw); }
        const inp = document.createElement("input"); inp.type = "color"; inp.value = cur[i]; inp.className = "pcPick"; inp.title = "any colour (RGB)"; inp.oninput = () => { setPc(i, inp.value); pc.clearRect(0, 0, 96, 100); drawGrid(pc, grid(p.kind, p.color, { t: 0, pc: p.pc, face: "happy" }), 8, 31, 5); }; inp.onchange = () => openPetSheet(p); row.appendChild(inp);
        pcBox.appendChild(row);
      });
    }
    const fxRow = $("fxChips"); fxRow.innerHTML = "";
    const myFx = ((save.pass && save.pass.id === PASS.id && save.pass.styles) || []).filter((k) => FIRE_STYLES[k]);
    $("fxLabel").hidden = fxRow.hidden = !myFx.length;
    for (const k of [null, ...myFx]) { const b = document.createElement("button"); b.className = (p.fx || null) === k ? "on" : ""; b.textContent = k ? `${FIRE_STYLES[k].icon} ${FIRE_STYLES[k].name}` : "None"; b.onclick = () => { p.fx = k; sfx("pop"); persist(true); openPetSheet(p); }; fxRow.appendChild(b); }
    const chips = $("colorChips"); chips.innerHTML = "";
    KINDS[p.kind].colors.forEach((col, i) => {
      if (PARK_ON && (col.event || col.unlock || col.flame) && i !== p.color && !(col.unlock === "code" && (save.skins || []).includes(`${p.kind}:${col.name}`))) return;          // 🅿️ parked skin
      const b = document.createElement("button"), locked = skinLocked(p.kind, i);
      b.className = i === p.color ? "on" : locked ? "locked" : "";
      const cc = colorCost(col);
      b.appendChild(thumb(p.kind, i, false, 3)); b.append((locked ? "🔒 " : "") + col.name + (col.event && !locked ? " ✨" : ""));
      if (!locked && i !== p.color) { const pr = doc().createElement("small"); pr.className = "price"; pr.append(pxImg(cc.icon), ` ${cc.cost}`); b.appendChild(pr); }
      b.onclick = () => {
        if (locked) { toast(col.unlock === "anubis" ? `🔒 ${col.name}: a secret code unlocks this skin. It makes his hearts count x4! 🏺` : col.unlock === "puppet" ? `🔒 ${col.name}: fend off this robo's Bad Dream to unlock it! (tap a Puppet Master 5 times)` : col.unlock === "sketch" ? `🔒 ${col.name}: spot this cryptid in the wild to unlock its sketch! 🗞️` : col.unlock === "merch" ? `🔒 ${col.name} comes with Blipville merch: type its 🎟️ code in ? → 🔑 Secret code.` : `🔒 ${col.name} is a ${(EVENTS.find((e) => e.id === col.event) || EVENT).icon} ${(EVENTS.find((e) => e.id === col.event) || EVENT).name} skin.${col.event === EVENT.id ? ` Earn it in the event! (tap ${EVENT.icon} at the top)` : " That event is over."}`, 4); return; }
        if (i === p.color) return;
        if (!isCreator()) {                                   // 🍬🧪 a treat changes the color
          if (save.hearts < cc.cost) { toast(`${cc.icon === "potion" ? "🧪 A Color Potion" : "🍬 A Color Candy"} costs ${cc.cost} 💖. You have ${save.hearts}. Care for your Blips to earn more!`, 3.5); return; }
          save.hearts -= cc.cost; updateHearts(true);
        }
        p.color = i; say(p, `*${cc.icon === "potion" ? "sip" : "munch"}* ${col.name.toLowerCase()}!`, 2); burst(p, "heart", 3);
        sfx(cc.icon === "potion" ? "zap" : "munch"); persist(true); openPetSheet(p);
      };
      chips.appendChild(b);
    });
    $("sheetNap").textContent = p.state === "sleep" ? "☀️ Wake" : "💤 Nap";
    const awBase = AWAKEN_BASE[p.kind] || p.kind, aw = $("sheetAwaken"), chain = AWAKEN_CHAIN[awBase], stg = awStage(p.kind);
    aw.hidden = !chain || awakenLocked(awBase);
    aw.textContent = !chain ? "" : stg >= chain.length ? "💤 Normal form" :
      `✨ Awaken${stg ? " again" : ""}${awLevel(awBase) > stg ? "!" : ` · ${STAGE_COSTS[stg]} 💖`}`;
    $("sheetAwakenBack").hidden = !(chain && stg > 0 && stg < chain.length) || p.od >= 3;
    sinSheet(p);
    const hc = $("hatChips"); hc.innerHTML = "";
    for (const name of Object.keys(HATS).filter(hatInShop)) {
      const owned = save.hatsOwned.includes(name), wearing = p.hat === name || p.hat2 === name;
      const b = document.createElement("button"); b.className = wearing ? "on" : "";
      b.appendChild(dressedThumb(p.kind, p.color, name, 3, (p.tints || {})[name] || 0));
      b.append(name);
      const tag = document.createElement("small");
      tag.textContent = wearing ? "✓ on" : owned ? "owned" : `💖 ${HATS[name].price}`;
      tag.className = owned || wearing ? "owned" : "price"; b.appendChild(tag);
      b.onclick = () => {
        if (wearing) { takeOff(p, name); say(p, "back to basics!", 2); }
        else if (owned) { wearItem(p, name); say(p, pick(["how do i look?", "so stylish!", "*strikes a pose*"]), 2.5); setFace(p, "happy", 1.5); }
        else {
          const price = HATS[name].price;
          if (save.hearts < price) { toast(`${name} costs ${price} 💖. You have ${save.hearts}. Care for your Blips to earn more!`, 3.5); return; }
          save.hearts -= price; save.hatsOwned.push(name); updateHearts(true); sfx("coin");
          wearItem(p, name); say(p, `a new ${name.toLowerCase()}! thank you!!`, 3); setFace(p, "happy", 2); burst(p, "heart", 5);
        }
        persist(true); openPetSheet(p);
      };
      hc.appendChild(b);
    }
    const tintBox = $("hatTints"); tintBox.innerHTML = "";          // color swatches for what it's wearing (free)
    for (const [n, cur] of worn(p)) {
      const row = document.createElement("div"); row.className = "tintRow";
      const lab = document.createElement("span"); lab.textContent = `🎨 ${n}`; row.appendChild(lab);
      TINTS.forEach(([tname, col], i) => {
        const sw = document.createElement("button"); sw.className = i === cur ? "on" : ""; sw.title = tname;
        sw.style.background = col || Object.values(HATS[n].colors)[0];
        sw.onclick = () => { p.tints = p.tints || {}; if (i) p.tints[n] = i; else delete p.tints[n];
          say(p, i ? `ooh, ${tname.toLowerCase()}!` : "back to the classic look!", 2); setFace(p, "happy", 1.2); sfx("pop"); persist(true); openPetSheet(p); };
        row.appendChild(sw);
      });
      tintBox.appendChild(row);
    }
    const el = $("eyeLightBtn"); el.hidden = !roboClassic(p); el.textContent = `💡 Eyes light up at night: ${["off", "light underneath", "bright glow"][p.eyeLight | 0]}`;
    el.onclick = () => { p.eyeLight = ((p.eyeLight | 0) + 1) % 3; sfx("pop"); say(p, ["lights out.", "my eyes are glowing 💡", "BRIGHT EYES ✨"][p.eyeLight], 2.5); persist(true); openPetSheet(p); };
    const s2 = $("slot2Btn");
    s2.hidden = !!save.slot2; s2.textContent = `🔓 Unlock a 2nd accessory slot · ${D.slot2Cost || 50} 💖 (wear a hat + glasses or a scarf)`;
    s2.onclick = () => {
      const cost = D.slot2Cost || 50;
      if (save.hearts < cost) { toast(`The 2nd accessory slot costs ${cost} 💖. You have ${save.hearts}.`, 3); return; }
      save.hearts -= cost; save.slot2 = true; persist(true); updateHearts(true); sfx("fanfare");
      say(p, "two accessories?! fancy!", 3); setFace(p, "happy", 2); openPetSheet(p);
    };
    $("hatSeason").textContent = Object.values(HATS).some((h) => h.season === currentSeason()) ? `✨ ${currentSeason()} items are in!` : "";
    openSheet("petSheet");
  }
  $("petName").addEventListener("input", (e) => { if (sheetPet) { sheetPet.name = e.target.value.trim().slice(0, 16) || sheetPet.name; persist(); } });
  $("sheetFeed").onclick = () => { feed(sheetPet); closeSheets(); };
  $("sheetNap").onclick = () => { nap(sheetPet); closeSheets(); };
  $("sheetPet").onclick = () => { petIt(sheetPet); closeSheets(); };
  $("sheetBye").onclick = () => {
    if (pets.length <= 1) { toast("Your town needs at least one Blip! 🏡"); return; }
    pets.splice(pets.indexOf(sheetPet), 1); tidyCookies(); toast(`👋 ${sheetPet.name} waved goodbye.`); closeSheets();
  };
  $("sheetKind").onclick = () => openZoo(sheetPet);
  // 😈 Sintrigger forms: a Blip that drank the Water of Sins can fall into Surge (1), Rampage (2, the sin shows) and Unbound (3, forever)
  const PHASES = ["", "Surge", "Rampage", "Unbound"], CALM_COST = 10;
  const sinReady = (p) => !!(p && p.sin && AWAKEN_BASE[p.kind]);
  function sinSheet(p) {
    const go = $("sheetSin"), calm = $("sheetCalm"), ready = sinReady(p);
    go.hidden = !ready || p.od >= 3; calm.hidden = !ready || p.od < 1 || p.od >= 3;
    if (ready) { go.textContent = `😈 Sintrigger · ${PHASES[(p.od | 0) + 1]}`; calm.textContent = `🕊️ Calm down · ${CALM_COST} 💖`; }
  }
  $("sheetSin").onclick = () => {
    const p = sheetPet; if (!sinReady(p) || p.od >= 3) return; const nx = (p.od | 0) + 1;
    const msg = nx === 3 ? `⚠️ UNBOUND: ${p.name} will be twisted FOREVER. This can never be undone, even by awakening back.\n\nGo through with it?`
      : nx === 2 ? `${p.name} will enter RAMPAGE. Something dark will show. You can still calm it down.\n\nGo on?` : `${p.name} will enter SURGE: stronger, twisted… and it won't listen to you.\n\nGo on?`;
    if (!confirm(msg)) return;
    p.od = nx; sfx("fanfare"); vibrate([40, 40, 80]); sparkle(p, 14); say(p, nx === 3 ? "NO MORE LEASH." : nx === 2 ? (SIN_RUDE[p.sin] || ["…"])[0] : "grrrr…", 3.5);
    if (nx === 2 && p.sin2) toast(`🧬 ${window.BlipSin.hybridName(p.sin, p.sin2) || "A hybrid"}: ${p.sin} + ${p.sin2}`, 4);
    persist(true); openPetSheet(p);
  };
  $("sheetCalm").onclick = () => {
    const p = sheetPet; if (!sinReady(p) || p.od < 1 || p.od >= 3) return;
    if (save.hearts < CALM_COST) { toast(`Calming ${p.name} takes ${CALM_COST} 💖. You have ${save.hearts}.`, 3); return; }
    save.hearts -= CALM_COST; updateHearts(true); p.od -= 1; sfx("pop"); say(p, "…sorry. i'm okay.", 3); persist(true); openPetSheet(p);
  };
  const SIN_RUDE = {      // what a twisted Blip says, by sin: [first line, ...random lines]
    wrath: ["I'LL BREAK YOU.", "WHAT ARE YOU LOOKING AT?!", "*kicks the ground*", "everything is STUPID."],
    pride: ["Bow.", "I'm too good for pats.", "Do you know who I am?", "*flips an invisible cape*"],
    greed: ["Mine.", "More cookies. ALL of them.", "*counts coins, glaring*", "Pay up."],
    envy: ["why do THEY get hearts?", "*stares at the other Blips*", "I want what they have.", "it's not fair."],
    sloth: ["…no.", "*yawns in your face*", "later.", "zzz… go away."],
    gluttony: ["FOOD.", "*chews on the screen*", "is that a cookie? give.", "more. MORE."],
    lust: ["you looking at me?", "*bats its lashes, way too long*", "mmm, come closer.", "admire me."],
  };
  const GRUMBLE = ["grrr…", "don't touch me.", "*glares*", "leave me alone."];
  function sinRude(p, t) {                                        // 😒 in town it is just rude: grumbles, and refuses pats
    if (!(p.od > 0) || !p.sin || !AWAKEN_BASE[p.kind] || p.state === "sleep") return;
    if (t < (p.nextRude || 0)) return; p.nextRude = t + rnd(14, 30);
    if (!p.bubble) say(p, p.od >= 2 ? pick(SIN_RUDE[p.sin2 && Math.random() < 0.35 ? p.sin2 : p.sin] || GRUMBLE) : pick(GRUMBLE), 3);
  }
  const toNormal = (p) => { const base = AWAKEN_BASE[p.kind]; if (!base) return; if (p.od >= 3) { toast(`${p.name} is Unbound. It can't go back.`, 3); return; } p.od = 0; p.kind = base; p.color %= KINDS[base].colors.length; say(p, "phew, back to normal", 2); persist(true); openPetSheet(p); };
  $("sheetAwakenBack").onclick = () => sheetPet && toNormal(sheetPet);
  $("sheetAwaken").onclick = () => {
    const p = sheetPet; if (!p) return;
    const base = AWAKEN_BASE[p.kind] || p.kind, chain = AWAKEN_CHAIN[base]; if (!chain || awakenLocked(base)) return;
    const stg = awStage(p.kind);
    if (stg >= chain.length) { toNormal(p); return; }
    const form = chain[stg];
    if (awLevel(base) <= stg) {
      const cost = STAGE_COSTS[stg], again = ["", "again ", "a third time "][stg];
      if (save.hearts < cost) { toast(`Awakening ${p.kind} ${again}into ${form} takes an Awakening Crystal (${cost} 💖). You have ${save.hearts}.`, 4); return; }
      if (!confirm(`Use an Awakening Crystal (${cost} 💖) to awaken ${p.kind} ${again}into ${form}?\n\nIt works for every ${base} you have, forever, and you can switch back any time.${(D.features || {}).arena ? " In the Arena, Awakened Blips hit harder!" : ""}`)) return;
      save.hearts -= cost; updateHearts(true);
      if (stg === 0) save.awakened.push(base); else (save.awakenLevel = save.awakenLevel || {})[base] = stg + 1;
    }
    p.kind = form; p.color %= KINDS[form].colors.length; sfx("fanfare"); vibrate([30, 40, 30]);
    say(p, pick(KINDS[form].lines), 3.5); setFace(p, "happy", 2); sparkle(p, 12); persist(true); openPetSheet(p);
  };

  // ------------------------------------------------------------------ the Arena ⚔️ (same rules and battle codes as the desktop app)
  const AR = D.arena || { stats: {}, types: {}, beats: {}, rivals: [] };
  if (arcadeOK() && AR.stats.Vengecko) {       // 🦎 Vengecko's big buff: much tougher, a new Implode move, and the Second Chance passive (creators, mods and testers for now)
    const v = AR.stats.Vengecko; v.hp = 150; v.atk = 27; v.spd = 13; v.passive = "secondChance";
    if (!v.moves.some((m) => m.name === "Implode")) v.moves.splice(3, 0, { name: "Implode", type: "volt", power: 2.1, acc: 0.85, recoil: 0.3 });
  }
  const PXI = {};                                         // pixel icons for drawing on canvases
  const pxIcon = (n) => { if (!PXI[n]) { PXI[n] = new Image(); PXI[n].src = `icons/px/${n}.png`; } return PXI[n]; };
  const pxImg = (n) => { const i = doc().createElement("img"); i.className = "px"; i.src = `icons/px/${n}.png`; i.alt = ""; return i; };
  Object.keys(AR.types).concat("awaken").forEach(pxIcon);
  const beats = (a, d) => [].concat(AR.beats[a] || []).includes(d);   // a type is strong against a list of others
  const typesOf = (st) => [st.type].concat(st.type2 ? [st.type2] : []);   // some Blips have 2 types
  const typeMult = (a, ds) => ds.reduce((m, d) => m * (beats(a, d) ? 1.5 : beats(d, a) ? 0.7 : 1), 1);
  const effectText = (m) => (m > 2 ? " · double super effective!!" : m > 1.1 ? " · super effective!" : m < 0.5 ? " · barely does anything…" : m < 0.9 ? " · not very effective…" : "");
  let arenaTeam = [], arenaBattle = null, arenaTimer = null;
  const arenaEntry = (p) => { const b = AWAKEN_BASE[p.kind] || p.kind; return [b, p.color % KINDS[b].colors.length, Math.min(awLevel(b), (AWAKEN_CHAIN[b] || []).length)]; };
  function battleCodeFor(name, team) {
    const raw = JSON.stringify({ n: name.slice(0, 20), t: team.slice(0, 3) });
    const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(raw)));
    return "BLIP1-" + b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function readBattleCode(code) {
    code = String(code).replace(/\s+/g, "");
    if (!/^BLIP1-/i.test(code)) throw new Error("That's not a Blipville battle code (they start with BLIP1-).");
    let data;
    try {
      let b = code.slice(6).replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
      data = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0))));
    } catch (e) { throw new Error("That battle code looks broken. Copy it again, all of it."); }
    const team = (data.t || []).slice(0, 3).map(([k, c, a]) => [String(k), +c || 0, +a || 0]).filter(([k]) => KINDS[AWAKEN_BASE[k] || k]);
    if (!team.length) throw new Error("That battle code has no Blips in it.");
    return [String(data.n || "A friend").slice(0, 20), team];
  }
  function fighter([kind, color, canAw, sin, od, sin2]) {
    const base = AWAKEN_BASE[kind] || kind, st = AR.stats[base];
    const lvl = Math.min(+canAw || 0, (AWAKEN_CHAIN[base] || []).length);
    return { base, kind: base, color: +color, lvl, stage: 0, canAw: lvl > 0, hp: st.hp, max: st.hp, aw: false, snacked: false, atkMult: 1, sin: sin || null, sin2: sin2 || null, od: od | 0, sinOn: false, spare: 0 };
  }
  const fst = (f) => f.so || AR.stats[f.kind];
  // 🧬 Passives: every Blip has one. Named ones (Zillara, Silvertear-03…) are in the stats; everyone else gets the passive of their type.
  const PASSIVES = {
    tidewater: { icon: "🌊", name: "Tidewater", text: "heals 3% of its HP at the start of each of its turns" },
    deeproots: { icon: "🌿", name: "Deep Roots", text: "takes 8% less damage from every hit" },
    sugarrush: { icon: "🍬", name: "Sugar Rush", text: "its first attack in a fight hits 25% harder" },
    staticcharge: { icon: "⚡", name: "Static Charge", text: "each attack in a row hits 5% harder (up to +20%)" },
    rockhide: { icon: "🪨", name: "Rockhide", text: "every hit it takes does 2 less damage" },
    frostbite: { icon: "❄️", name: "Frostbite", text: "whoever hits it takes 4% of the damage back" },
    updraft: { icon: "🌬️", name: "Updraft", text: "every 3rd attack hits 30% harder" },
    beacon: { icon: "💡", name: "Beacon", text: "below 30% HP it hits 20% harder" },
    venom: { icon: "☠️", name: "Venom", text: "its hits poison: the target loses 2% of its HP extra (never a KO)" },
    overcharge: { icon: "🔋", name: "Overcharge", text: "12% chance for an attack to hit 50% harder" },
    plating: { icon: "🔩", name: "Plating", text: "critical hits against it do normal damage" },
    sandstorm: { icon: "🏜️", name: "Sandstorm", text: "enemy attacks miss 10% more often" },
    lingering: { icon: "👻", name: "Lingering", text: "takes 5% less damage (on top of passing hits right through)" },
    stardust: { icon: "✨", name: "Stardust", text: "once per fight, heals 10% when it drops below 35% HP" },
    nightmare: { icon: "😨", name: "Nightmare", text: "whoever hits it takes 8% of the damage back" },
    regrowth: { icon: "🦎", name: "Regrowth", text: "heals 6% of its HP at the start of each of its turns" },
    aegis: { icon: "🛡️", name: "Aegis", text: "the first hit it takes each fight is halved" },
    hardened: { icon: "🔩", name: "Hardened", text: "Steel Crew: the first hit it takes each fight does 8 less damage" },
    secondChance: { icon: "🔁", name: "Second Chance", text: "once per fight, survives a knockout blow with 1 HP" },
  };
  const TYPE_PASSIVE = { splash: "tidewater", sprout: "deeproots", sweet: "sugarrush", spark: "staticcharge", stone: "rockhide", frost: "frostbite", gust: "updraft", light: "beacon",
                         toxic: "venom", volt: "overcharge", metal: "plating", sand: "sandstorm", phantom: "lingering", cosmic: "stardust", dread: "nightmare" };
  const NAMED_PASSIVE = new Set(["regrowth", "aegis", "secondChance", "hardened"]);
  const pasId = (f) => { const st = fst(f); if (!st) return null; if (st.passive) return st.passive; return TYPE_PASSIVE[st.type] || TYPE_PASSIVE[st.type2] || null; };
  const pasInfo = (f) => PASSIVES[pasId(f)] || null;
  const DOD = D.dodoom || { def: 0.15, under: 0.12, under_cap: 0.4, stack: 0.25, stack_max: 8, grudge: 0.02, grudge_cap: 0.5 };
  const lvOf = (f) => ((AR.stats[f.base] || {}).lv | 0) + (f.stage | 0);          // a power level: common 0, rare and friends 1, legends 2, +1 per Awakening
  // backgrounds: little scenes 120 x 40 units, the same as the desktop app's (from blip.pyw)
  const fnv = (t) => { let h = 2166136261; for (const b of new TextEncoder().encode(t)) h = Math.imul(h ^ b, 16777619) >>> 0; return h; };
  const arenaBgFor = (foe) => (D.rivalBgs || {})[foe] || (D.friendBgs || ["meadow"])[fnv(foe) % (D.friendBgs || ["meadow"]).length];
  function drawArenaBg(c, name, w, h) {
    const bg = (D.arenaBgs || {})[name]; if (!bg) return;
    const s = 4, x0 = (w - 120 * s) / 2, y0 = h - 40 * s;
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg.sky[0]); gr.addColorStop(1, bg.sky[1]);
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const Y = (v) => (v ? y0 + v * s : 0);                 // shapes touching the top reach the top of the canvas
    for (const sh of bg.shapes) {
      const [kind, ...r] = sh;
      if (kind === "rect") { c.fillStyle = r[0]; const ya = Y(r[2]); c.fillRect(x0 + r[1] * s, ya, r[3] * s, y0 + (r[2] + r[4]) * s - ya); }
      else if (kind === "poly") { c.fillStyle = r[0]; c.beginPath(); for (let i = 0; i < r[1].length; i += 2) c.lineTo(x0 + r[1][i] * s, Y(r[1][i + 1])); c.closePath(); c.fill(); }
      else if (kind === "circ") { c.fillStyle = r[0]; c.beginPath(); c.arc(x0 + r[1] * s, y0 + r[2] * s, r[3] * s, 0, Math.PI * 2); c.fill(); }
      else if (kind === "pix") {
        const px = D.arenaPix[r[0]], pal = px[r[4] || "pal"], u = r[3];
        px.rows.forEach((row, ry) => [...row].forEach((ch, rx) => {
          if (ch !== ".") { c.fillStyle = pal[ch]; c.fillRect(x0 + (r[1] + rx * u) * s, y0 + (r[2] + ry * u) * s, Math.ceil(u * s), Math.ceil(u * s)); }
        }));
      }
    }
  }
  function newBattle(mine, theirs, foe, reward) {
    return { sides: [mine.map(fighter), theirs.map(fighter)], idx: [0, 0], awLeft: [1, 1], summoned: [false, false], turn: 0, winner: null, last: null, foe, reward,
             bg: arenaBgFor(foe), queue: [], log: [`⚔️ ${foe} wants to battle! Pick a move.`], st: { ranged: 0, slams: 0, counters: 0, lunges: 0 }, takenSum: 0, maxSum0: mine.reduce((s, e) => s + AR.stats[AWAKEN_BASE[e[0]] || e[0]].hp, 0), trial: null, stage: null, drone: false, loan: null };
  }
  const active = (b, s) => b.sides[s][b.idx[s]] || null;
  // one Awaken per battle, but a Blip that can awaken more than once may keep going (the Lurker!)
  const canAwaken = (b, s) => { const f = active(b, s); if (f && isNexusKind(f.base)) return s === 0 && hasItem("nexusStar") && !f.form && !!b.awLeft[s]; return !!(f && f.stage < f.lvl && (b.awLeft[s] || f.stage > 0)); };
  function awakenF(b, s) {
    if (!canAwaken(b, s)) return null;
    if (isNexusKind(active(b, s).base)) {                                           // 🌟 with the Star, a Nexus Blip joins the Cores into the Nexus form
      b.awLeft[s] = 0; const f = active(b, s); f.form = centerOf(f, b) || NEXUS_ID[f.base]; f.aw = true;
      f.max = Math.round(f.max * 1.25); f.hp = Math.min(f.max, f.hp + Math.round(f.max * 0.25)); f.atkMult = 1.3;
      return `✨ ${f.kind} joins the Cores into the Nexus form!`;
    }
    b.awLeft[s] = 0; const f = active(b, s), frac = f.hp / f.max, was = f.kind;
    f.stage += 1; f.kind = AWAKEN_CHAIN[f.base][f.stage - 1]; f.aw = true; f.color %= KINDS[f.kind].colors.length;
    if (f.od > 0 && f.sin && !f.sinOn) { f.sinOn = true; f.atkMult *= 1.3; }                  // 😈 a Sintrigger Blip: +30% attack, but it fights on its own
    f.max = Math.round(fst(f).hp * (f.atkMult < 1 ? (D.summon || {}).hp || 0.6 : 1)); f.hp = Math.min(f.max, Math.round(f.max * frac + f.max * 0.25));
    const fin = (D.finalFormBgs || {})[f.kind];
    if (fin && b.bg !== fin[0]) { b.bg = fin[0]; return `${f.sinOn ? "😈" : "✨"} ${was} awakens into ${f.kind}! ${fin[1]}`; }
    return f.sinOn ? `😈 ${was} awakens into ${f.kind}… and something is WRONG. It won't listen!` : `✨ ${was} awakens into ${f.kind}!`;
  }
  // ---- turns: each round you pick a move, the other side picks one, and the faster one goes first (same rules as blip.pyw)
  const movesOf = (b, s) => { const f = active(b, s); return f ? movesOfF(f, b) : []; };
  const usable = (b, s, i) => { const f = active(b, s), m = movesOf(b, s)[i]; return !!(f && m && !(m.heal && (f.snacked || f.hp >= f.max)) && !(m.summon && b.summoned[s])); };
  function aiMove(b, s) {
    const f = active(b, s), foe = active(b, 1 - s), ms = movesOf(b, s);
    if (f.hp < f.max * 0.35 && usable(b, s, 3) && Math.random() < 0.6) return 3;
    const pull = ms.findIndex((m) => m.summon);
    if (pull >= 0 && usable(b, s, pull) && Math.random() < 0.7) return pull;
    let best = 0, top = -1;
    ms.forEach((m, i) => { if (m.heal || m.summon) return; const v = m.power * m.acc * typeMult(m.type, typesOf(fst(foe))) * rnd(0.8, 1.2); if (v > top) { top = v; best = i; } });
    return best;
  }
  const sinSpd = (f) => (f.spdMult || 1) * (f.sinOn ? (f.sin === "gluttony" ? 0.95 : 1.2) : 1);
  function planRound(b, mine) {
    const pre = [], B = active(b, 1);
    if (canAwaken(b, 1) && B.hp < B.max * 0.5) pre.push([1, "awaken", null]);
    const theirs = aiMove(b, 1);
    const A = active(b, 0);
    if (A && A.sinOn) { const ok = movesOf(b, 0).map((m, i) => i).filter((i) => usable(b, 0, i)); if (ok.length) mine = pick(ok); }   // 😈 it ignores your choice
    const key = (s, i) => [movesOf(b, s)[i].fast ? 1 : 0, fst(active(b, s)).spd * sinSpd(active(b, s)), Math.random()];
    const order = [[0, mine], [1, theirs]].sort((x, y) => { const p = key(...x), q = key(...y); return q[0] - p[0] || q[1] - p[1] || q[2] - p[2]; });
    return pre.concat(order.map(([s, i]) => [s, i, active(b, s)]));
  }
  function actMove(b, side, i, who) {
    if (b.winner !== null) return null;
    if (i === "awaken") { const l = awakenF(b, side); if (l) battleFx(b, { kind: "awaken", side }); return l; }
    const att = active(b, side), dfn = active(b, 1 - side);
    if (!att || !dfn || (who && att !== who)) return null;   // knocked out before its turn
    let m = movesOfF(att, b)[i];
    const ph = att.od | 0, sinS = (n) => att.sinOn && ph >= 2 ? (att.sin === n ? 1 : att.sin2 === n ? 0.5 : 0) : 0;   // 😈 a sin works from Rampage on: the main one at full strength, a hybrid's second at half
    const sk = (txt) => { b.last = [side, 0, 1]; battleFx(b, { kind: "miss", side }); return txt; };
    if (sinS("lust") && Math.random() < 0.3 * sinS("lust")) return sk(`😘 ${att.kind} gets distracted admiring itself. Nothing happens.`);
    if (sinS("sloth")) {
      if (sinS("sloth") === 1) { att.spare = att.spare ? 0 : 1; if (att.spare) return sk(`💤 ${att.kind} can't be bothered… it's saving up for a BIG one.`); }
      else if (!att.spare && Math.random() < 0.25) { att.spare = 1; return sk(`💤 ${att.kind} dozes off for a second…`); }
    }
    let purrNote = "";
    if (fst(att).passive === "regrowth" && att.hp < att.max) { const g = Math.max(1, Math.round(att.max * 0.06)); att.hp = Math.min(att.max, att.hp + g); purrNote = ` · 🦎 ${att.kind} regrows (+${g} HP)`; }   // 🦎 Regrowth: heals 6% max HP at the start of each of its turns
    const pid = pasId(att), did = pasId(dfn);
    if (pid === "tidewater" && att.hp < att.max) { const g = Math.max(1, Math.round(att.max * 0.03)); att.hp = Math.min(att.max, att.hp + g); purrNote += ` · 🌊 ${att.kind} heals ${g}`; }
    if (sinS("gluttony") && att.hp < att.max) { const g = Math.max(1, Math.round(att.max * 0.06 * sinS("gluttony"))); att.hp = Math.min(att.max, att.hp + g); }
    if (sinS("envy") && Math.random() < sinS("envy") && b.lastM && b.lastM[1 - side] && !m.heal && !m.summon && !m.counter) m = b.lastM[1 - side];
    if (!m.heal && !m.summon && !m.counter) (b.lastM = b.lastM || [null, null])[side] = m;
    if (m.counter) { att.braced = true; b.last = [side, 0, 1]; battleFx(b, { kind: "brace", side }); return `🛡️ ${att.kind} braces with Shield Counter!`; }
    if (m.heal) {
      if (att.snacked) return null;
      att.snacked = true; const gain = Math.min(att.max - att.hp, Math.round(att.max * m.heal)); att.hp += gain;
      b.last = [side, -gain, 1]; battleFx(b, { kind: "heal", side, gain, hpFrom: att.hp - gain }); return `🍪 ${att.kind} had a snack and got ${gain} HP back!`;
    }
    if (m.summon) {                                         // 🎭 Pull the Strings: 2 Shadow Night Shift Blips join the team
      if (b.summoned[side]) return null;
      b.summoned[side] = true;
      const picks = m.summon.slice().sort(() => Math.random() - 0.5).slice(0, 2), S = D.summon || { hp: 0.6, atk: 0.75 };
      for (const k of picks) {
        const shadow = Math.max(0, KINDS[k].colors.findIndex((c) => c.name === "Shadow"));
        const pup = fighter([k, shadow, 0]); pup.atkMult = S.atk; pup.max = pup.hp = Math.round(pup.max * S.hp);
        b.sides[side].push(pup);
      }
      b.last = [side, 0, 1]; battleFx(b, { kind: "summon", side }); return `🎭 ${att.kind} pulls the strings… Shadow ${picks[0]} and Shadow ${picks[1]} join the team!`;
    }
    if (Math.random() > Math.min(1, m.acc + (att.accBonus || 0)) * (did === "sandstorm" ? 0.9 : 1)) { b.last = [side, 0, 1]; battleFx(b, { kind: "miss", side }); return `${att.kind} used ${m.name}… but it missed!`; }
    if (typesOf(fst(dfn)).includes("phantom") && Math.random() < (D.phantomDodge || 0.2)) {   // 👻 hits can pass right through a Phantom
      b.last = [side, 0, 1]; battleFx(b, { kind: "miss", side }); return `${att.kind} used ${m.name}… but it passed right through ${dfn.kind}! 👻`;
    }
    let mult = typeMult(m.type, typesOf(fst(dfn)));
    if (sinS("pride") && mult < 1 && Math.random() < sinS("pride")) mult = 1;               // pride ignores a bad matchup
    const crit = Math.random() < (sinS("pride") ? 0.1 + 0.25 * sinS("pride") : typesOf(fst(att)).includes("cosmic") ? D.cosmicCrit || 0.25 : 0.1);
    const bigHit = sinS("sloth") === 1 ? 2.2 : sinS("sloth") && att.spare ? 1.6 : 1; if (sinS("sloth") === 0.5) att.spare = 0;
    // 🐦 Dodoom: Peck of Doom stacks, Grudge grows against a species, "def" and Underestimated soften hits aimed at it
    const pk = m.stack ? 1 + m.stack * Math.min(att.pecks | 0, DOD.stack_max) : 1;
    const gr = side === 0 && fst(att).dodoom ? 1 + Math.min(DOD.grudge_cap, DOD.grudge * ((save.grudge || {})[dfn.base] | 0)) : 1;
    let dm = pk * gr * (1 - (fst(dfn).def || 0)), dodNote = "";
    if (pid === "sugarrush" && !att.sugared) { att.sugared = true; dm *= 1.25; dodNote += " · 🍬 Sugar Rush!"; }
    if (pid === "staticcharge") { att.chargeN = Math.min(5, (att.chargeN | 0) + 1); if (att.chargeN > 1) { dm *= 1 + 0.05 * (att.chargeN - 1); dodNote += ` · ⚡ charge x${att.chargeN - 1}`; } }
    if (pid === "updraft") { att.gustN = (att.gustN | 0) + 1; if (att.gustN % 3 === 0) { dm *= 1.3; dodNote += " · 🌬️ Updraft!"; } }
    if (pid === "beacon" && att.hp / att.max < 0.3) { dm *= 1.2; dodNote += " · 💡 Beacon!"; }
    if (pid === "overcharge" && Math.random() < 0.12) { dm *= 1.5; dodNote += " · 🔋 Overcharge!"; }
    if (did === "deeproots") dm *= 0.92;
    if (dfn.mutHide) dm *= 1 - 0.06 * dfn.mutHide;
    if (did === "lingering") dm *= 0.95;
    if (fst(dfn).dodoom) { const gap = lvOf(att) - lvOf(dfn); if (gap > 0) { const cut = Math.min(DOD.under_cap, DOD.under * gap); dm *= 1 - cut; dodNote = ` · underestimated! (-${Math.round(cut * 100)}%)`; } }
    const hitOnce = () => Math.max(1, Math.round(fst(att).atk * (att.atkMult || 1) * m.power * mult * rnd(0.85, 1.15) * (crit && did !== "plating" ? 1.5 : 1) * (1 + 0.25 * sinS("wrath")) * bigHit * dm));
    let dmg = hitOnce(); for (let h = 1; h < (m.hits || 1); h++) dmg += hitOnce();
    if (m.stack) { att.pecks = (att.pecks | 0) + 1; if (att.pecks > 1) dodNote += ` · stack x${att.pecks}`; }
    if (gr > 1) dodNote += ` · grudge +${Math.round((gr - 1) * 100)}%`;
    if (did === "rockhide") dmg = Math.max(1, dmg - 2 * (m.hits || 1));
    if (m.cap) dmg = Math.min(m.cap, dmg);                                                  // 🎨 custom Blip moves can never go past 25 damage
    let back = 0;
    if (dfn.braced) { back = Math.round(dmg * 0.8); dmg = Math.max(1, Math.round(dmg * 0.4)); dfn.braced = false; if (1 - side === 0) b.st.counters++; att.hp = Math.max(1, att.hp - back); }   // 🛡️ Shield Counter: take less, give some back
    if (m.ohko) { dmg = Math.max(dmg, dfn.hp); dodNote += " · ONE SHOT!"; }                // ⚔️ Slash EX one-shots
    let passNote = "";
    if (fst(dfn).passive === "aegis" && !dfn.aegisUsed && dmg > 1 && !m.ohko) { dfn.aegisUsed = true; dmg = Math.max(1, Math.round(dmg * 0.5)); passNote += ` · 🛡️ Aegis! ${dfn.kind} takes only ${dmg}`; }   // 🛡️ Aegis: the first hit it takes each fight is halved
    if (fst(dfn).passive === "hardened" && !dfn.hardUsed && dmg > 1 && !m.ohko) { dfn.hardUsed = true; dmg = Math.max(1, dmg - 8); passNote += ` · 🔩 Hardened! ${dfn.kind} takes only ${dmg}`; }   // 🔩 Steel Crew: the first hit each fight does 8 less
    if (fst(dfn).passive === "secondChance" && !dfn.chanceUsed && dfn.hp - dmg <= 0 && dfn.hp > 1) { dmg = dfn.hp - 1; dfn.chanceUsed = true; passNote = ` · 🦎 Second Chance! ${dfn.kind} hangs on with 1 HP`; }   // 🔁 passive: survive the first would-be KO each fight
    dfn.hp = Math.max(0, dfn.hp - dmg); b.last = [side, dmg, mult];
    if (m.recoil) { const rb = Math.max(1, Math.round(dmg * m.recoil)); att.hp = Math.max(1, att.hp - rb); passNote += ` · it hurt itself for ${rb}`; }
    if (dmg > 0 && (did === "frostbite" || did === "nightmare") && dfn.hp > 0) { const r = Math.max(1, Math.round(dmg * (did === "frostbite" ? 0.04 : 0.08))); att.hp = Math.max(1, att.hp - r); passNote += ` · ${PASSIVES[did].icon} ${att.kind} takes ${r} back`; }
    if (pid === "venom" && dfn.hp > 1) { const x = Math.max(1, Math.round(dfn.max * 0.02)); dfn.hp = Math.max(1, dfn.hp - x); passNote += ` · ☠️ poison -${x}`; }
    if (did === "stardust" && !dfn.dustUsed && dfn.hp > 0 && dfn.hp / dfn.max < 0.35) { dfn.dustUsed = true; const h = Math.round(dfn.max * 0.1); dfn.hp = Math.min(dfn.max, dfn.hp + h); passNote += ` · ✨ Stardust heals ${dfn.kind} ${h}`; }
    if (m.mutate && att.hp > 0) {                                  // 🧬 DNA Bite: every bite that lands mutates the biter (each mutation once before any repeats)
      if (!att.mutBag || !att.mutBag.length) att.mutBag = ["regen", "twitchy", "overgrowth", "hide", "blood", "eye"].sort(() => Math.random() - 0.5);
      const mu = att.mutBag.pop();
      if (mu === "regen") { const g = Math.max(1, Math.round(att.max * 0.08)); att.hp = Math.min(att.max, att.hp + g); passNote += ` · 🧬 Mutation! Regen +${g} HP`; }
      else if (mu === "twitchy") { att.spdMult = (att.spdMult || 1) * 1.1; passNote += " · 🧬 Mutation! +10% speed"; }
      else if (mu === "overgrowth") { att.atkMult *= 1.08; passNote += " · 🧬 Mutation! +8% attack"; }
      else if (mu === "hide") { att.mutHide = (att.mutHide | 0) + 1; passNote += " · 🧬 Mutation! Thick Hide (-6% damage taken)"; }
      else if (mu === "blood") { att.mutBlood = (att.mutBlood | 0) + 1; passNote += " · 🧬 Mutation! Toxic Blood"; }
      else { att.accBonus = (att.accBonus || 0) + 0.1; passNote += " · 🧬 Mutation! Third Eye (+10% accuracy)"; }
    }
    if (dfn.mutBlood && dmg > 0 && dfn.hp > 0) { const r = Math.max(1, Math.round(dmg * 0.03 * dfn.mutBlood)); att.hp = Math.max(1, att.hp - r); passNote += ` · ☠️ Toxic Blood: ${att.kind} takes ${r}`; }
    let sinNote = passNote;
    if (att.sinOn) {                                                                         // 😈 it can hurt itself, and some sins steal
      if (sinS("greed")) { const st = Math.max(1, Math.round(dmg * 0.25 * sinS("greed"))); att.hp = Math.min(att.max, att.hp + st); sinNote += ` · stole ${st} HP!`; }
      if (Math.random() < [0, 0.12, 0.2, 0.28][ph] + 0.15 * sinS("wrath")) { const hurt = Math.max(1, Math.round(dmg * 0.35)); att.hp = Math.max(1, att.hp - hurt); sinNote += ` · it hurt ITSELF for ${hurt}!`; }
    }
    battleFx(b, { kind: "hit", side, type: m.type, dmg, mult, crit, ranged: !!m.ranged, ray: !!m.ray, dur: m.ray ? 2.6 : 0, out: dfn.hp === 0, dfn, hpFrom: dfn.hp + dmg });
    if (side === 0) { if (m.ranged) b.st.ranged++; if (m.slam) b.st.slams++; if (m.core === "cobalt") b.st.lunges++; } else b.takenSum += dmg;
    let line = `${att.kind} used ${m.name}! ${dmg} damage` + effectText(mult) + (crit ? " · critical!" : "") + (back ? ` · countered for ${back}!` : "") + ((m.hits || 1) > 1 ? ` · hit ${m.hits} times!` : "") + dodNote + sinNote + purrNote;
    if (dfn.hp === 0) {
      b.idx[1 - side]++; line += ` · ${dfn.kind} is out!`;
      if (side === 0 && fst(att).dodoom) { const G = (save.grudge = save.grudge || {}); G[dfn.base] = (G[dfn.base] | 0) + 1; line += ` · 😠 ${att.kind} will remember ${dfn.base}! (grudge +${Math.round(Math.min(DOD.grudge_cap, DOD.grudge * G[dfn.base]) * 100)}%)`; persist(); }
      if (!active(b, 1 - side)) b.winner = side; else line += ` ${active(b, 1 - side).kind} jumps in!`;
    }
    return line;
  }
  function arenaPick(i) {
    const b = arenaBattle; if (!b || b.winner !== null || b.queue.length || !usable(b, 0, i)) return;
    b.sides.forEach((s) => s.forEach((q) => { q.braced = false; }));
    b.queue = planRound(b, i); arenaTick();
  }
  function openArena() {
    warped = null; clearTimeout(warpedTimer); $("arenaStage").classList.remove("warped"); const wl = warpedLobby; warpedLobby = false; $("arenaLobby").classList.toggle("warpedOnly", wl);
    clearTimeout(arenaTimer); arenaBattle = null;
    arenaTeam = arenaTeam.filter((p) => pets.includes(p)); if (!arenaTeam.length) arenaTeam = pets.slice(0, 3);
    $("arenaLobby").hidden = false; $("arenaFight").hidden = true;
    const wins = stat("arena_wins"); $("arenaWins").textContent = `🏆 ${wins} win${wins === 1 ? "" : "s"}`;
    const box = $("arenaTeam"); box.innerHTML = "";
    for (const p of pets) {
      const e = arenaEntry(p), st = AR.stats[e[0]];
      const b = doc().createElement("button"); b.className = arenaTeam.includes(p) ? "on" : "";
      b.appendChild(thumb(e[0], e[1], false, 3));
      const nm = doc().createElement("span"); nm.className = "typed"; nm.append(...typesOf(st).map(pxImg), ` ${e[0]}`); b.appendChild(nm);
      const sm = doc().createElement("small"); sm.textContent = `❤${st.hp} ⚔${st.atk} 💨${st.spd}${e[2] ? " ✨" : ""}`; b.appendChild(sm);
      { const pi = pasInfo({ kind: e[0], base: e[0] }); if (pi) { const ps = doc().createElement("small"); ps.className = "passive"; ps.textContent = `${pi.icon} ${pi.name}`; b.title = `${pi.name}: ${pi.text}`; b.appendChild(ps); } }
      b.onclick = () => { if (arenaTeam.includes(p)) arenaTeam = arenaTeam.filter((q) => q !== p); else { arenaTeam.push(p); if (arenaTeam.length > 3) arenaTeam.shift(); } openArena(); };
      box.appendChild(b);
    }
    const tc = $("typeChart"); tc.innerHTML = "";                      // 📖 the type chart
    const tname = (t) => { const s = doc().createElement("span"); s.className = "typed"; s.append(pxImg(t), ` ${AR.types[t][1]}`); return s; };
    for (const t of Object.keys(AR.types)) {
      const row = doc().createElement("div"); row.className = "typeRow"; row.appendChild(tname(t));
      const list = [].concat(AR.beats[t] || []), r = doc().createElement("span");
      const perk = t === "phantom" ? "1 in 5 hits pass through it" : t === "cosmic" ? "1 in 4 hits are critical" : "";
      if (list.length) { r.append("beats "); list.forEach((x, i) => { if (i) r.append(" & "); r.appendChild(tname(x)); }); }
      if (perk) { const weak = Object.keys(AR.types).filter((x) => beats(x, t)), w = doc().createElement("div"); w.className = "muted";
                  w.append(perk + (weak.length ? " · weak to " : "")); weak.forEach((x, i) => { if (i) w.append(" & "); w.appendChild(tname(x)); }); r.appendChild(w); }
      row.appendChild(r); tc.appendChild(row);
    }
    const dual = doc().createElement("div"); dual.className = "typeRow";
    dual.textContent = "Some Blips have 2 types: they get both types' strengths and weaknesses (a hit can be super effective twice!) and attack with whichever type works best.";
    tc.appendChild(dual);
    $("warpedBtn").hidden = $("warpedNote").hidden = !(D.warpedOrder || []).length || !wl; $("warpedBtn").onclick = startWarped;
    const rv = $("arenaRivals"); rv.innerHTML = "";
    for (const r of AR.rivals) {
      const b = doc().createElement("button");
      b.textContent = `🥊 ${r.name} · +${r.reward} 💖${save.rivalsBeaten.includes(r.name) ? " ✓" : ""}`;
      b.onclick = () => startBattle(r.team, r.name, r.reward); rv.appendChild(b);
    }
    $("arenaCopy").onclick = async () => {
      if (!arenaTeam.length) { toast("Pick at least one Blip for your team!", 2.5); return; }
      const code = battleCodeFor(arenaTeam[0].name, arenaTeam.map(arenaEntry));
      try { await navigator.clipboard.writeText(code); toast("📋 Battle code copied! Send it to a friend (or post it on the Blipville Discord).", 4); }
      catch (e) { prompt("Your battle code (copy it):", code); }
    };
    $("arenaPaste").onclick = async () => {
      let text = ""; try { text = await navigator.clipboard.readText(); } catch (e) { /* not allowed: ask */ }
      if (!/^\s*BLIP1-/i.test(text)) text = prompt("Paste their battle code (it starts with BLIP1-):") || "";
      if (!text.trim()) return;
      try { const [name, team] = readBattleCode(text); startBattle(team, name, 10); } catch (e) { toast(e.message, 3.5); }
    };
    openSheet("arenaSheet");
  }
  function startBattle(theirs, foe, reward) {
    if (!arenaTeam.length) { toast("Pick at least one Blip for your team!", 2.5); return; }
    arenaBattle = newBattle(arenaTeam.map((p) => [...arenaEntry(p), p.sin || null, p.od | 0, p.sin2 || null]), theirs, foe, reward);
    $("arenaLobby").hidden = true; $("arenaFight").hidden = false; sfx("whoosh");
    battleFx(arenaBattle, { kind: "enter" }); drawBattle();
  }
  function arenaTick() {
    const b = arenaBattle; if (!b) return;
    while (b.queue.length) {                                // one move at a time, so you can see what happened
      const [s, i, who] = b.queue.shift(), line = actMove(b, s, i, who);
      if (line) { b.log.push(line); sfx(i === "awaken" ? "fanfare" : line.startsWith("🍪") ? "munch" : b.last && b.last[1] > 30 ? "thud" : "boop"); break; }
    }
    if (b.winner !== null) { b.queue = []; finishBattle(b); }
    drawBattle();
    if (b.queue.length) arenaTimer = setTimeout(arenaTick, 1150);
  }
  function finishBattle(b) {
    if (b.warped) { warpedDone(b); return; }
    if (b.winner === 0) {
      bump("arena_wins"); questTick("arena_win");
      if (b.sides[1].some((f) => f.base === "Blipmaker")) { b.reward = (b.reward || 0) + ((D.creator || {}).bossReward || 50); save.beatCreator = true; b.log.push("You beat the Blipmaker! 👑"); } arenaTeam.forEach((q) => pets.includes(q) && bondUp(q, "arena"));
      if (AR.rivals.some((r) => r.name === b.foe) && !save.rivalsBeaten.includes(b.foe)) save.rivalsBeaten.push(b.foe);
      if (b.foe === D.puppetRival) {                          // 🎭 Shadow colors for the Night Shift crew
        save.skins = save.skins || []; const fresh = (D.shadowSkins || []).filter((sk) => !save.skins.includes(sk));
        if (fresh.length) { save.skins.push(...fresh); b.log.push("🎭 The strings are cut! Shadow colors unlocked for the Night Shift crew and the Wind-Up Hare."); }
      }
      reward(pets[0], b.reward); b.log.push(`🏆 You win! +${b.reward} 💖`); sfx("fanfare"); vibrate([30, 40, 30]);
      const w = stat("arena_wins"); $("arenaWins").textContent = `🏆 ${w} win${w === 1 ? "" : "s"}`;
    } else b.log.push("💤 Your team needs a nap… try again!");
    if (b.trial) { const got = apexCheck(b); for (const g of got) b.log.push(`⚡ ${NEXUS[g].core} unlocked!`); }
    persist(true);
  }
  // ------------------------------------------------------------------ 🌑 The Warped Core: four twisted Elementals, then the Core itself. Every win drains it,
  // and while you fight, shades creep in from the dark: shine your light on them (move your finger / mouse) or they drain your team.
  let warped = null, warpedTimer = 0, lightRaf = 0, warpedLobby = false;
  function warpedFromClock() { if (!(D.warpedOrder || []).length || !pets.length) return false; warpedLobby = true; closeSheets(); toast("⏰ The clock strikes thirteen…", 3); setTimeout(openArena, 1200); return true; }
  const W_STEP = 20, W_ORDER = () => D.warpedOrder || [];
  function startWarped() {
    if (!arenaTeam.length) { toast("Pick at least one Blip for your team!", 2.5); return; }
    warped = { stage: 0, hp: 100, fracs: null, minis: [], light: { x: 180, y: 70 }, last: 0, spawnAt: 0, fended: 0, bits: [], flash: 0, tipUntil: 0 };
    warpedFight();
  }
  function warpedFoe() { return warped.stage < W_ORDER().length ? W_ORDER()[warped.stage] : "The Warped Core"; }
  function warpedFight() {
    clearTimeout(warpedTimer);
    const foe = warpedFoe();
    startBattle([[foe, 0, 0]], foe, 0);
    const b = arenaBattle; b.warped = true;
    b.sides[0].forEach((f, i) => { const fr = warped.fracs ? warped.fracs[i] ?? 1 : 1; f.hp = Math.max(Math.round(f.max * 0.3), Math.min(f.max, Math.round(f.max * fr))); });
    b.log = [`🌑 ${foe} blocks the way! (${warped.stage < W_ORDER().length ? `${warped.stage + 1}/${W_ORDER().length + 1}` : "the Core itself"}) Shades are closing in: shine your light on them!`];
    warped.minis = []; warped.bits = []; warped.last = 0; warped.spawnAt = 2.5; warped.tipUntil = 6;
    $("arenaStage").classList.add("warped"); drawBattle(); startLight();
  }
  function warpedDone(b) {
    if (b.warpedEnded) return; b.warpedEnded = true;
    $("arenaStage").classList.remove("warped");
    if (b.winner !== 0) { b.log.push("🌑 The darkness holds… (your team needs a nap, try again!)"); warped = null; persist(true); return; }
    const w = warped; if (!w) return;
    w.hp = Math.max(0, w.hp - W_STEP); w.fracs = b.sides[0].map((f) => f.hp / f.max + 0.25);
    if (w.stage >= W_ORDER().length) {                                                  // the Core is gone
      bump("warped_wins"); const first = !(save.merchKinds || []).includes("Gloamcore"); reward(pets[0], first ? 150 : 60);
      b.log.push(`🌑 The Warped Core fades. The light holds! +${first ? 150 : 60} 💖`);
      if (first) { save.merchKinds = save.merchKinds || []; save.merchKinds.push("Gloamcore"); const g = pets.length < maxPets() ? addPet("Gloamcore", { name: "Gloamcore", quiet: true }) : null; b.log.push("✨ A tiny Gloamcore blinks at you. It's a nightlight now."); if (g) { say(g, "boop?", 4); burst(g, "heart", 10); } }
      sfx("fanfare"); vibrate([30, 40, 30]); checkTrophies(); warped = null; persist(true); return;
    }
    b.log.push(`🌑 The Core shudders… (${w.hp}% left). The next twisted Elemental steps out…`);
    w.stage += 1; sfx("fanfare"); persist(true);
    warpedTimer = setTimeout(() => { if (warped === w && !$("arenaSheet").hidden) warpedFight(); }, 3200);
  }
  const lightCv = () => $("lightCanvas");
  function lightPos(e) { const r = lightCv().getBoundingClientRect(); if (warped) { warped.light.x = (e.clientX - r.left) / r.width * 360; warped.light.y = (e.clientY - r.top) / r.height * 200; } }
  { const c = lightCv(); for (const ev of ["pointermove", "pointerdown"]) c.addEventListener(ev, (e) => { lightPos(e); e.preventDefault(); }); }
  function startLight() {
    cancelAnimationFrame(lightRaf);
    const loop = (ms) => {
      const b = arenaBattle;
      if (!warped || !b || !b.warped || $("arenaSheet").hidden) { const c = lightCv().getContext("2d"); c.clearRect(0, 0, 360, 200); return; }
      lightStep(ms / 1000, b); lightRaf = requestAnimationFrame(loop);
    };
    lightRaf = requestAnimationFrame(loop);
  }
  let miniSprite = null;
  function lightStep(T, b) {
    const w = warped, c = lightCv().getContext("2d"), dt = Math.min(0.05, w.last ? T - w.last : 0.016); w.last = T; w.t = (w.t || 0) + dt;
    const R = 42, L = w.light, live = b.winner === null, core = w.stage >= W_ORDER().length;
    if (live) {
      if (w.t >= w.spawnAt && w.minis.length < (core ? 4 : 3)) {
        w.spawnAt = w.t + (core ? 2.8 : 4.2) + Math.random() * 1.5; const edge = Math.floor(Math.random() * 3);     // from the top, left or right
        w.minis.push({ x: edge === 1 ? -8 : edge === 2 ? 368 : 20 + Math.random() * 320, y: edge === 0 ? -8 : 20 + Math.random() * 100, melt: 0, ph: Math.random() * 6 });
      }
      const f = active(b, 0), tx = 95, ty = 128;
      for (const m of w.minis) {
        const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1, sp = (core ? 40 : 30) * (1 - m.melt * 0.5);
        m.x += dx / d * sp * dt; m.y += dy / d * sp * dt + Math.sin(w.t * 3 + m.ph) * 0.3;
        const lit = Math.hypot(m.x - L.x, m.y - L.y) < R; m.lit = lit; m.melt = Math.max(0, Math.min(1.05, m.melt + (lit ? dt / 0.85 : -dt * 0.4)));
        if (m.melt >= 1) { m.dead = 1; w.fended++; for (let i = 0; i < 8; i++) w.bits.push({ x: m.x, y: m.y, vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.7) * 60, life: 0.7 }); sfx("coin"); }
        else if (d < 16 && f) {
          m.dead = 1; const dmg = Math.max(2, Math.round(f.max * (core ? 0.09 : 0.07))); f.hp = Math.max(1, f.hp - dmg); w.flash = 0.5; sfx("thud");
          b.log.push(`🌑 A shade drains ${f.kind}! −${dmg} HP`); drawBattle();
        }
      }
      w.minis = w.minis.filter((m) => !m.dead);
    }
    w.bits = w.bits.filter((p) => (p.life -= dt) > 0); for (const p of w.bits) { p.x += p.vx * dt; p.y += p.vy * dt; }
    c.clearRect(0, 0, 360, 200);
    c.globalCompositeOperation = "source-over"; c.fillStyle = `rgba(6,2,18,${live ? 0.6 : 0.35})`; c.fillRect(0, 0, 360, 200);       // the dark…
    const g = c.createRadialGradient(L.x, L.y, 4, L.x, L.y, R * 1.2); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.75, "rgba(0,0,0,0.9)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.globalCompositeOperation = "destination-out"; c.fillStyle = g; c.beginPath(); c.arc(L.x, L.y, R * 1.2, 0, 6.3); c.fill(); c.globalCompositeOperation = "source-over";   // …and your light
    c.strokeStyle = "rgba(255,240,170,0.5)"; c.lineWidth = 1; c.beginPath(); c.arc(L.x, L.y, R, 0, 6.3); c.stroke();
    if (!miniSprite) miniSprite = thumb("The Warped Core", 0, false, 2);
    for (const m of w.minis) { c.globalAlpha = (m.lit ? 1 : 0.7) * (1 - m.melt * 0.7); const s = 1 - m.melt * 0.35; c.drawImage(miniSprite, m.x - 16 * s, m.y - 13 * s, 32 * s, 26 * s); }
    c.globalAlpha = 1; c.fillStyle = "#fff6b0"; for (const p of w.bits) { c.globalAlpha = Math.max(0, p.life / 0.7); c.fillRect(p.x, p.y, 2, 2); } c.globalAlpha = 1;
    if (w.flash > 0) { c.fillStyle = `rgba(255,40,60,${w.flash * 0.5})`; c.fillRect(0, 0, 360, 200); w.flash -= dt; }
    c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(118, 6, 124, 14); c.fillStyle = "#6a2a9a"; c.fillRect(120, 8, 120 * w.hp / 100, 10); c.fillStyle = "#fff"; c.font = "bold 9px sans-serif"; c.fillText(`🌑 Warped Core ${w.hp}%`, 124, 16);
    if (w.t < w.tipUntil && live) { c.fillStyle = "#fff6b0"; c.font = "bold 10px sans-serif"; c.fillText("✨ Shine your light on the shades!", 100, 192); }
  }
  // 🎵 music for the special stages (same tunes as the Windows app): a little note scheduler on the sound-effects audio
  const music = { name: null, timer: null, next: 0, pos: [0, 0], at: [0, 0] };

  // ------------------------------------------------------------------ 🎒 the bag: quest items (Cores, the Nexus Star, and whatever future quests ask for)
  const CORE_PAL = { obsidian: ["#2a2e44", "#6a7090", "#ffd23a"], crimson: ["#c8342a", "#ff8a6a", "#ffe08a"], cobalt: ["#2a62c8", "#7ab0ff", "#aaffff"], amber: ["#c8801a", "#ffd88a", "#fff4c0"], emerald: ["#1f8a50", "#7affc0", "#d8fff0"] };
  const CORE_ORB = ["....oooo....", "..oobbbboo..", ".obbllbbbbo.", ".oblllbbbbo.", "obbllbggbbBo", "obbbbgggbbBo", "obbbbgggbbBo", "obbbbbggbBBo", ".obbbbbbbBo.", ".oBbbbbbBBo.", "..ooBBBBoo..", "....oooo...."];
  const STAR_ART = [".....ee.....", ".....ee.....", "....eeee....", "kkkkeeeeaaaa", ".kkkkeeaaaa.", "..kkkwwaaa..", "...kkwwaa...", "..ccwwwwrr..", "..ccc..rrr..", ".cccc..rrrr.", ".ccc....rrr.", ".cc......rr."];
  const VIAL_ART = ["...cc...", "...gg...", "..gllg..", "..gwwg..", ".gwWWwg.", ".gwWWwg.", ".gwwwwg.", "..gggg.."];
  const ITEMS = {
    obsidianCore: { name: "Obsidian Core", art: CORE_ORB, pal: { o: "#0a0a14", b: "#2a2e44", B: "#1a1c2c", l: "#6a7090", g: "#ffd23a" }, text: "The black Core. It woke the griffin." },
    crimsonCore:  { name: "Crimson Core", art: CORE_ORB, pal: { o: "#2a0606", b: "#c8342a", B: "#8a1c14", l: "#ff8a6a", g: "#ffe08a" }, text: "Warm as magma. It woke the cobra." },
    cobaltCore:   { name: "Cobalt Core", art: CORE_ORB, pal: { o: "#06101e", b: "#2a62c8", B: "#1a3a80", l: "#7ab0ff", g: "#aaffff" }, text: "Cold and bright. It woke the manta." },
    amberCore:    { name: "Amber Core", art: CORE_ORB, pal: { o: "#2a1604", b: "#c8801a", B: "#8a5410", l: "#ffd88a", g: "#fff4c0" }, text: "Heavy as sandstone. It woke the scorpion." },
    emeraldCore:  { name: "Emerald Core", art: CORE_ORB, pal: { o: "#04140a", b: "#1f8a50", B: "#0e5a30", l: "#7affc0", g: "#d8fff0" }, text: "Green as the canopy. It woke the dragon." },
    waterOfSins:  { name: "Water of Sins", art: VIAL_ART, pal: { g: "#c8d0e8", w: "#7a3ae0", W: "#b07aff", c: "#6a5a40", l: "#ffffff" }, use: "sin", text: "From the fountain under the Manor. Use it on a Blip… it may change it forever." },
    prismPotion:  { name: "Prism Potion", art: VIAL_ART, pal: { g: "#dfe6f5", w: "#ff6ac8", W: "#6ae8ff", c: "#8a6a40", l: "#ffffff" }, use: "prism", text: "Pour it on one Blip: every colour on it becomes yours to change, any time, for free." },
    nexusStar:    { name: "Nexus Star", art: STAR_ART, pal: { e: "#3ae88a", a: "#ffb02a", r: "#ff5a3a", c: "#4a90ff", k: "#8a90b8", w: "#ffffff" }, text: "The five Cores, joined into one. It points somewhere…" },
  };
  const FOUNDERS = ["Firstlight", "Hourglint", "Spanglow", "Duskmirror", "Stonemantle", "Tidemantle", "Rimeveil"], FSTONE = [["#8a6a00", "#ffd23a", "#b88a10", "#fff4b0", "#ffffff"], ["#0a1a3a", "#4aa0ff", "#2a68c0", "#a8d4ff", "#ffe0a0"], ["#1a0e3a", "#8a6aff", "#5a3ac0", "#c8b8ff", "#ffffff"], ["#2a0610", "#d03a4a", "#8a1c2c", "#ff8a98", "#ffd23a"], ["#2a2018", "#b09a88", "#7a6a5c", "#e0d0c0", "#ffffff"], ["#04162e", "#2a90ff", "#1a5aa8", "#8ac8ff", "#d8fff8"], ["#102838", "#b8f0ff", "#7ab8d8", "#f0ffff", "#ffffff"]];
  FOUNDERS.forEach((n, i) => { const c = FSTONE[i]; ITEMS["founderStone" + i] = { name: n + " Stone", art: CORE_ORB, pal: { o: c[0], b: c[1], B: c[2], l: c[3], g: c[4] }, text: "A stone cut for one of the Founders' statues. It fits a socket in the Manor's gallery." }; });
  const inv = () => (save.inventory = save.inventory || {});
  const hasItem = (id, n = 1) => (inv()[id] || 0) >= n;
  function giveItem(id, n = 1) { inv()[id] = (inv()[id] || 0) + n; persist(true); bagBtnShow(); }
  function takeItem(id, n = 1) { if (!hasItem(id, n)) return false; inv()[id] -= n; if (inv()[id] <= 0) delete inv()[id]; persist(true); bagBtnShow(); return true; }
  function drawItem(c, id, x, y, s) {                                       // an item sprite with an automatic dark outline
    const it = ITEMS[id], rows = it.art, filled = (r, k) => rows[r] && rows[r][k] && rows[r][k] !== ".";
    c.fillStyle = "#14101e";
    rows.forEach((row, r) => [...row].forEach((ch, k) => { if (ch === ".") return; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!filled(r + dy, k + dx) && it.art !== CORE_ORB) c.fillRect(x + (k + dx) * s, y + (r + dy) * s, s, s); }));
    rows.forEach((row, r) => [...row].forEach((ch, k) => { if (ch !== ".") { c.fillStyle = it.pal[ch] || "#ff00ff"; c.fillRect(x + k * s, y + r * s, s, s); } }));
  }
  const bagBtnShow = () => { $("bagBtn").hidden = false; };                       // 🎒 the bag is always there, even when it is empty
  let bagSel = null;
  function openBag() {
    const list = $("bagList"); list.innerHTML = "";
    const rank = (id) => (ITEMS[id].use ? 0 : /Core$/.test(ITEMS[id].name) ? 1 : /Stone$/.test(ITEMS[id].name) ? 2 : 3);
    const ids = Object.keys(inv()).filter((k) => ITEMS[k]).sort((a, b) => rank(a) - rank(b) || ITEMS[a].name.localeCompare(ITEMS[b].name));
    $("bagEmpty").hidden = true;
    const det = document.createElement("div"), grid = document.createElement("div"); det.className = "bagDetail"; grid.className = "bagGrid"; list.append(det, grid);
    const cells = {};
    const show = (id) => {
      bagSel = id; for (const [k, el] of Object.entries(cells)) el.classList.toggle("on", k === id); det.innerHTML = "";
      if (!id) { det.innerHTML = "<div class='muted small'>Nothing here yet. Potions, Cores and stones you find show up in your bag. Try the Potion Peddler in town, or the caves…</div>"; return; }
      const cv3 = document.createElement("canvas"); cv3.width = cv3.height = 84; drawItem(cv3.getContext("2d"), id, 6, 6, 6);
      const t = document.createElement("div"); t.className = "bagInfo"; t.innerHTML = `<b>${ITEMS[id].name}${inv()[id] > 1 ? ` ×${inv()[id]}` : ""}</b><small>${ITEMS[id].text}</small>`;
      det.append(cv3, t);
      for (const [use, pick] of [["prism", pickPrismTarget], ["sin", pickSinTarget]]) if (ITEMS[id].use === use) { const ub = document.createElement("button"); ub.className = "bagUse"; ub.textContent = "Use"; ub.onclick = () => pick(id); t.appendChild(ub); }
    };
    ids.forEach((id) => {
      const b = document.createElement("button"); b.className = "bagCell"; b.title = ITEMS[id].name;
      const cv2 = document.createElement("canvas"); cv2.width = cv2.height = 48; drawItem(cv2.getContext("2d"), id, 6, 6, 3); b.appendChild(cv2);
      if (inv()[id] > 1) { const q = document.createElement("em"); q.textContent = "×" + inv()[id]; b.appendChild(q); }
      b.onclick = () => { sfx("pop"); show(id); }; cells[id] = b; grid.appendChild(b);
    });
    for (let k = ids.length; k < Math.max(12, Math.ceil(ids.length / 4) * 4); k++) { const b = document.createElement("div"); b.className = "bagCell empty"; grid.appendChild(b); }
    show(ids.includes(bagSel) ? bagSel : ids[0] || null);
    openSheet("bagSheet");
  }
  // 🧪 Prism Potion: pour it on a Blip and every colour on it becomes editable (any Blip, any time, free). Prismate keeps its own simpler two-colour picker.
  function pickPrismTarget(id) {
    const list = $("bagList"); list.innerHTML = "<div class='muted small'>Which Blip gets the Prism Potion? It keeps it forever.</div>";
    pets.forEach((p) => {
      const b = document.createElement("button"); b.textContent = `${p.name} (${p.kind})${p.prism ? " ✓ already" : ""}`; b.disabled = !!p.prism;
      b.onclick = () => { if (!hasItem(id) || p.prism) return; inv()[id]--; if (!inv()[id]) delete inv()[id]; p.prism = true; sfx("fanfare"); burst(p, "heart", 8); say(p, "*glimmers* ...i can be ANYTHING!", 4); toast(`🧪 ${p.name} can now change every colour! Open its menu.`, 4); persist(true); bagBtnShow(); closeSheets(); };
      list.appendChild(b);
    });
    const back = document.createElement("button"); back.textContent = "Back"; back.onclick = openBag; list.appendChild(back);
  }
  const PRISM_LABEL = { o: "Outline", b: "Body", B: "Shade", l: "Light", p: "Cheeks", e: "Eyes", s: "Stripes", h: "Hair", k: "Dark parts", w: "White parts", g: "Glow", y: "Highlight", r: "Accent", a: "Accent 2", d: "Detail", n: "Detail 2", m: "Detail 3", c: "Detail 4" };
  const hexToHsl = (hx) => { const r = parseInt(hx.slice(1, 3), 16) / 255, g = parseInt(hx.slice(3, 5), 16) / 255, b = parseInt(hx.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, sat = 0; if (mx !== mn) { const d = mx - mn; sat = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, sat, l]; };
  const hslToHex = (h, sat, l) => { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join(""); };
  const SIP_LINES = { wrath: "…that burned a little.", pride: "Hm. Acceptable.", greed: "Is there… more of it?", envy: "Did the others get some too?", sloth: "*yawns* …I'll feel it later.", gluttony: "*lick* …another?", lust: "Mmm. Warm." };
  const SIN_NAMES = ["wrath", "pride", "greed", "envy", "sloth", "gluttony", "lust"];
  function pickSinTarget(id) {                                               // choose which Blip drinks the Water
    const list = $("bagList"); list.innerHTML = "<div class='muted small'>Which Blip should drink it? It may change it forever.</div>";
    pets.forEach((p) => {
      const b = document.createElement("button"); const second = !!p.sin && !p.sin2 && p.od >= 2 && sinReady(p);                       // 🧬 a 2nd Water only works on a Blip already in Rampage
      b.textContent = `${p.name} (${p.kind})${p.sin2 ? " · already a hybrid" : p.sin ? (second ? " · a 2nd drink?" : " · already marked") : ""}`; b.disabled = !!p.sin && !second;
      b.onclick = () => {
        if (!confirm(second ? `Give ${p.name} a SECOND drink?\n\nA second sin will mix with the first. This can't be taken back.` : `Give the Water of Sins to ${p.name}?\n\nSomething will be planted in it. You won't see what, not yet. This can't be taken back.`)) return;
        if (!takeItem(id)) return;
        if (second) { const h = pick(window.BlipSin.HYBRIDS[p.sin]); p.sin2 = h[0]; sfx("fanfare"); persist(true); toast(`💧 ${p.name} drank again. Something ELSE stirs…`, 4); say(p, "…there's two of them now.", 4); openBag(); return; }
        p.sin = pick(SIN_NAMES); p.od = 0; sfx("fanfare"); persist(true);
        toast(`💧 ${p.name} drank the water. Nothing seems to happen… yet.`, 4); say(p, SIP_LINES[p.sin] || "…hm. That tasted strange.", 4); openBag();
      };
      list.appendChild(b);
    });
    const back = document.createElement("button"); back.textContent = "← Back"; back.onclick = openBag; list.appendChild(back);
  }
  $("bagBtn").onclick = openBag; bagBtnShow();

  // ⚔️ weapon sprites (one per Nexus weapon), built from little rectangles: [x, y, w, h, colour letter]
  const WEAPON_ART = {
    greatsword: { w: 16, h: 7, pal: { h: "#5a3a22", m: "#c8cfe0", l: "#ffffff", g: "#ff9a2a", k: "#8a6a3a" },
      r: [[0, 1, 1, 5, "h"], [1, 2, 3, 3, "h"], [3, 0, 1, 7, "k"], [4, 1, 11, 5, "m"], [4, 0, 11, 1, "g"], [4, 6, 11, 1, "g"], [5, 3, 9, 1, "l"], [15, 2, 1, 3, "m"], [15, 3, 1, 1, "l"]] },
    pistols: { w: 14, h: 8, pal: { m: "#8a8f9c", l: "#c8ccd8", g: "#ff6a1a", h: "#4a3326" },
      r: [[3, 1, 10, 3, "m"], [3, 0, 10, 1, "l"], [5, 2, 2, 1, "g"], [9, 2, 2, 1, "g"], [13, 1, 1, 3, "g"], [3, 4, 3, 4, "h"], [6, 4, 2, 1, "m"]] },
    trident: { w: 18, h: 7, pal: { m: "#aee0ff", l: "#ffffff", h: "#4a6ab8" },
      r: [[2, 3, 14, 1, "h"], [15, 1, 1, 5, "m"], [16, 1, 2, 1, "m"], [16, 3, 2, 1, "l"], [16, 5, 2, 1, "m"], [2, 1, 1, 5, "m"], [0, 1, 2, 1, "m"], [0, 3, 2, 1, "l"], [0, 5, 2, 1, "m"]] },
    maces: { w: 13, h: 11, pal: { h: "#6a4a22", m: "#9a8a78", l: "#d8c8a8", c: "#8a8a98" },
      r: [[0, 5, 2, 1, "c"], [2, 5, 7, 2, "h"], [9, 2, 3, 7, "m"], [8, 2, 1, 1, "l"], [8, 8, 1, 1, "l"], [12, 3, 1, 1, "l"], [12, 7, 1, 1, "l"], [10, 1, 1, 1, "l"], [10, 9, 1, 1, "l"], [10, 4, 1, 3, "l"]] },
    shielddaggers: { w: 16, h: 9, pal: { s: "#2a8a5a", g: "#7affc0", m: "#d8e8e0", l: "#ffffff", h: "#5a3a22" },
      r: [[0, 1, 7, 8, "s"], [1, 0, 5, 1, "s"], [2, 3, 3, 4, "g"], [7, 3, 1, 4, "h"], [8, 4, 7, 2, "m"], [8, 4, 6, 1, "l"], [15, 4, 1, 2, "m"]] },
  };
  const WEAPON_TEXT = { greatsword: "A blade with a glowing solar edge.", pistols: "Two pistols that spit magma. Quick shots from far away.", trident: "Long reach, ice-cold, sharp at both ends.", maces: "Heavy and slow. Great at cracking guards.", shielddaggers: "A shield and a pair of fast daggers." };
  function drawWeaponSprite(c, id, x, y, s) {
    const wa = WEAPON_ART[id], g = Array.from({ length: wa.h }, () => Array(wa.w).fill(null));
    for (const [rx, ry, rw, rh, ch] of wa.r) for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) if (g[ry + j] && ry + j < wa.h && rx + i < wa.w) g[ry + j][rx + i] = wa.pal[ch];
    const at = (r, k) => g[r] && g[r][k];
    c.fillStyle = "#14101e";
    for (let r = 0; r < wa.h; r++) for (let k = 0; k < wa.w; k++) if (g[r][k]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!at(r + dy, k + dx)) c.fillRect(Math.round(x + (k + dx) * s), Math.round(y + (r + dy) * s), s, s);
    for (let r = 0; r < wa.h; r++) for (let k = 0; k < wa.w; k++) if (g[r][k]) { c.fillStyle = g[r][k]; c.fillRect(Math.round(x + k * s), Math.round(y + r * s), s, s); }
  }

  // 🌟 the Nexus form: a mech with the torso Core's body and wings, two Cores as arms and two as legs (the Star wheel decides which Core is the torso)
  const FORM_RECTS = [   // [x, y, w, h, part + shade]  parts: t torso, p left arm, q right arm, u left leg, v right leg, w wings. shades: m main, d dark, l light, g glow
    [0, 5, 4, 2, "wd"], [0, 7, 5, 2, "wm"], [1, 9, 5, 2, "wd"], [2, 11, 5, 2, "wm"], [3, 13, 4, 2, "wd"],
    [9, 1, 6, 5, "tm"], [10, 3, 4, 2, "td"], [10, 3, 1, 1, "tg"], [13, 3, 1, 1, "tg"], [11, 0, 2, 1, "tl"],
    [8, 6, 8, 9, "tm"], [9, 7, 6, 3, "tl"], [11, 10, 2, 2, "tg"], [8, 15, 8, 1, "td"],
    [5, 6, 3, 3, "pl"], [5, 9, 2, 4, "pm"], [4, 13, 3, 4, "pd"], [3, 17, 4, 2, "pm"], [3, 19, 1, 1, "pg"],
    [16, 6, 3, 3, "ql"], [17, 9, 2, 4, "qm"], [17, 13, 3, 4, "qd"], [17, 17, 1, 2, "qg"], [19, 17, 1, 2, "qg"],
    [8, 16, 3, 2, "ud"], [8, 18, 3, 4, "um"], [8, 22, 3, 4, "ud"], [6, 26, 5, 2, "ul"],
    [13, 16, 3, 2, "vd"], [13, 18, 3, 4, "vm"], [13, 22, 3, 4, "vd"], [13, 26, 6, 2, "vl"], [18, 25, 2, 1, "vg"],
  ];
  const FORM_PRIORITY = ["crimson", "emerald", "obsidian", "amber", "cobalt"];
  function formRoles(torso) { const rest = FORM_PRIORITY.filter((id) => id !== torso); return { t: torso, p: rest[0], q: rest[1], u: rest[2], v: rest[3] }; }
  function drawNexusForm(c, torso, x, y, s, t = 0, flap = true) {
    const roles = formRoles(torso), col = (part, sh) => {
      const id = part === "w" ? torso : roles[part], [main, light, glow] = CORE_PAL[id];
      return sh === "m" ? main : sh === "l" ? light : sh === "g" ? glow : plShade(main, 0.6);
    };
    const wob = flap ? Math.round(Math.sin(t * 6)) : 0, cells = [];
    for (const [rx, ry, rw, rh, pc] of FORM_RECTS) {
      const wing = pc[0] === "w";
      for (const side of wing ? [0, 1] : [0]) {                                         // wings are drawn on both sides
        const gx = side ? 24 - rx - rw : rx, gy = ry + (wing ? -wob : 0);
        for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) cells.push([gx + i, gy + j, col(pc[0], pc[1])]);
      }
    }
    const map = new Map(cells.map(([cx, cy, cc]) => [cx + "," + cy, cc]));
    c.fillStyle = "#14101e";
    for (const [cx, cy] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!map.has((cx + dx) + "," + (cy + dy))) c.fillRect(Math.round(x + (cx + dx) * s), Math.round(y + (cy + dy) * s), s, s);
    for (const [cx, cy, cc] of cells) { c.fillStyle = cc; c.fillRect(Math.round(x + cx * s), Math.round(y + cy * s), s, s); }
  }
  // ⚡ Apex Nexus (turn-based): five Cores, each unlocked by a trial in the Arena. Saved in save.apexNexusCores / save.apexProgress.
  // Each Core gives its Nexus Blip a signature move; the Star wheel picks which Core is in the torso, and that Core's move takes the first slot. (All numbers are untuned first guesses.)
  const CORE_MOVE = {
    obsidian: { name: "Greatsword Slash", type: "cosmic", power: 1.6, acc: 0.9, core: "obsidian" },
    crimson:  { name: "Magma Barrage", type: "spark", power: 1.1, acc: 1.0, core: "crimson", ranged: true },
    cobalt:   { name: "Glacial Lunge", type: "splash", power: 1.2, acc: 1.0, fast: true, core: "cobalt" },
    amber:    { name: "Wrecking Slam", type: "stone", power: 1.7, acc: 0.8, core: "amber", slam: true },
    emerald:  { name: "Shield Counter", type: "sprout", power: 0, acc: 1.0, fast: true, counter: true, core: "emerald" },
  };
  const CORE_WEAPON = { obsidian: "greatsword", crimson: "pistols", cobalt: "trident", amber: "maces", emerald: "shielddaggers" };   // each Core move is shown with its weapon
  const STAGE_BG = { town: null, ocean: "beach", ice: "cave", desert: "city", dino: "meadow", magma: "volcano" };
  const TRIALS = {
    obsidian: { stage: "town", foeType: "volt", foeName: "Workshop Bots", text: (p) => `Win 3 Arena battles with a tech Blip (a Robo, or a volt / spark / cosmic type). ${Math.min(3, p.obsidianWins || 0)}/3`, tip: "A tech Blip must be in your town." },
    crimson:  { stage: "magma", drone: true, foeType: "spark", foeName: "Crimson Drone", loan: "crimson", text: (p) => `Land 5 Magma Barrages in total, over any number of tries (${Math.min(5, p.rangedHits || 0)}/5) ${p.rangedDone ? "✅" : "⬜"} and defeat the rogue Crimson Drone ${p.droneDown ? "✅" : "⬜"}`, tip: "Your Nexus Blip borrows the Crimson move for this trial." },
    cobalt:   { stage: "ocean", foeType: "splash", foeName: "Ocean Patrol", loan: "cobalt", text: (p) => `Land 4 Glacial Lunges in the Ocean, over any number of tries (${Math.min(4, p.lungeHits || 0)}/4)`, tip: "Your Nexus Blip borrows Glacial Lunge. It always goes first!" },
    amber:    { stage: "desert", foeType: "stone", foeName: "Temple Guardians", loan: "amber", text: () => "Land 4 Wrecking Slams in one battle", tip: "Your Nexus Blip borrows Wrecking Slam. It can miss!" },
    emerald:  { stage: "dino", foeType: "sprout", foeName: "Canopy Beasts", loan: "emerald", text: () => "Counter 4 attacks with Shield Counter in one battle", tip: "Brace, and the attacker takes some of it back." },
  };
  const apexHave = () => (save.apexNexusCores = save.apexNexusCores || []);
  const apexProg = () => (save.apexProgress = save.apexProgress || {});
  const isTech = (kind) => { const base = AWAKEN_BASE[kind] || kind, st = AR.stats[base] || {}; return /^Robo /.test(base) || typesOf(st).some((t) => t === "volt" || t === "metal" || t === "spark" || t === "cosmic"); };
  const STAR_ORDER = ["emerald", "amber", "crimson", "cobalt", "obsidian"];                  // clockwise from the top, like the star's points
  const centersAvail = (b) => STAR_ORDER.filter((id) => apexHave().includes(id) || (b && b.loan === id));
  function centerOf(f, b) {                                                                 // which Core is in this Nexus Blip's torso
    if (!isNexusKind(f.base)) return null;
    const av = centersAvail(b);
    if (f.center !== undefined && (f.center === null || av.includes(f.center))) return f.center;
    if (b && b.loan) return b.loan;                                                      // a trial lends you its Core's move
    return av.includes(NEXUS_ID[f.base]) ? NEXUS_ID[f.base] : av[0] || null;
  }
  const movesOfF = (f, b) => {
    const base = fst(f).moves, c = isNexusKind(f.base) ? centerOf(f, b) : null;
    if (f.base === "Protoblip" && b && b.sides) {                                          // ⏳ Protoblip borrows a move from up to two team-mates (still capped at 25 damage)
      const side = b.sides.find((s) => s.includes(f)) || [], loan = side.filter((q) => q !== f).map((q) => (fst(q).moves || []).find((m) => !m.heal && !m.summon && !m.counter && m.power)).filter(Boolean).slice(0, 2).map((m) => ({ ...m, name: "Copy: " + m.name, cap: 25 }));
      if (loan.length && base.length >= 4) return [base[0], loan[0] || base[1], loan[1] || base[2], base[base.length - 1]];
    }
    return c ? [CORE_MOVE[c], ...base.slice(1)] : base;
  };
  function apexAward(id) {
    const list = apexHave(); if (list.includes(id)) return false;
    list.push(id); giveItem(id + "Core"); sfx("fanfare");
    if (pets.length < maxPets() && !pets.some((q) => q.kind === NEXUS_NAME[id])) { const q = addPet(NEXUS_NAME[id], { quiet: true }); if (q) say(q, `${NEXUS_NAME[id]} online! ⚡`, 4); }     // the Blip wakes and joins your town
    toast(`⚡ The ${id[0].toUpperCase() + id.slice(1)} Core is yours! ${NEXUS_NAME[id]} wakes, and you learned ${CORE_MOVE[id].name}.`, 6);
    return true;
  }
  function apexCheck(b) {                                                                  // after a trial battle: did it count?
    const won = b.winner === 0, p = apexProg(), have = apexHave(), got = [], st = b.st, lead = b.sides[0][0];
    if (!have.includes("obsidian") && won && isTech(lead.base)) { p.obsidianWins = (p.obsidianWins || 0) + 1; if (p.obsidianWins >= 3 && apexAward("obsidian")) got.push("obsidian"); }
    if (!have.includes("obsidian") && !got.includes("obsidian")) { persist(); return got; }       // nothing else counts until the black Core is awake
    if (!have.includes("crimson")) {
      p.rangedHits = (p.rangedHits || 0) + st.ranged;                                   // Barrages add up across tries
      if (p.rangedHits >= 5) p.rangedDone = true;
      if (won && b.drone) p.droneDown = true;
      if (p.rangedDone && p.droneDown && apexAward("crimson")) got.push("crimson");
    }
    if (!have.includes("cobalt") && (b.stage === "ocean" || b.stage === "ice")) {
      p.lungeHits = (p.lungeHits || 0) + st.lunges;                                       // Glacial Lunges add up across tries
      if (p.lungeHits >= 4 && apexAward("cobalt")) got.push("cobalt");
    }
    if (!have.includes("amber") && st.slams >= 4 && apexAward("amber")) got.push("amber");
    if (!have.includes("emerald") && st.counters >= 4 && apexAward("emerald")) got.push("emerald");
    persist(); return got;
  }
  function startTrial(id) {
    const t = TRIALS[id];
    const me = id === "obsidian" ? pets.find((q) => isTech(q.kind) && !isNexusKind(q.kind)) : pets.find((q) => isNexusKind(q.kind));
    if (!me) { toast(id === "obsidian" ? "⚡ Bring a tech Blip to town first (a Robo, or a volt / spark / cosmic type)." : "⚡ Bring a Nexus Blip to town first (Zoo → Nexus ⚡).", 4); return; }
    const pool = [...(D.groups.critters || []), ...(D.groups.animals || []), ...(D.groups.tabs || []).flatMap(([, ks]) => ks)].filter((k) => { const s = AR.stats[k]; return s && !NEXUS_ID[k] && typesOf(s).includes(t.foeType) && s.hp <= 130; });
    const picks = pool.sort(() => Math.random() - 0.5).slice(0, 1);
    const foe = [t.foeName, t.drone ? [["Robo Fox", 1, 0]] : picks.map((k) => [k, 0, 0])];     // the drone is sturdy (2.5x HP) and hits a bit softer, so the fight lasts long enough for 5 Barrages
    closeSheets();
    const mates = (arenaTeam.length ? arenaTeam : pets).filter((q) => pets.includes(q) && q !== me), team = [me, ...mates].slice(0, 3);     // the same team size as a normal battle (up to 3), with the required Blip in front
    if (!t.drone && foe[1].length < team.length) { const more = pool.filter((k) => !foe[1].some(([x]) => x === k)).sort(() => Math.random() - 0.5).slice(0, team.length - foe[1].length); foe[1].push(...more.map((k) => [k, 0, 0])); }   // as many foes as you bring
    arenaBattle = newBattle(team.map(arenaEntry), foe[1], foe[0], 0);
    const b = arenaBattle; b.trial = id; b.stage = t.stage; b.drone = !!t.drone; b.loan = t.loan || null; if (STAGE_BG[t.stage]) b.bg = STAGE_BG[t.stage];
    if (t.drone) for (const d of b.sides[1]) { d.max = d.hp = Math.round(d.max * 2.5); d.atkMult = 0.7; d.so = { ...AR.stats[d.kind], type: "spark", type2: "volt" }; }     // the Crimson Drone runs hot: spark + volt
    b.maxSum0 = b.sides[0].reduce((s, f) => s + f.max, 0);
    b.log = [`⚡ ${id[0].toUpperCase() + id.slice(1)} trial vs ${t.foeName} (${t.drone ? "spark + volt" : t.foeType} types): ${t.text(apexProg()).replace(/ [0-9]\/3$/, "")}`];
    openSheet("arenaSheet"); $("arenaLobby").hidden = true; $("arenaFight").hidden = false; sfx("whoosh"); battleFx(arenaBattle, { kind: "enter" }); drawBattle();
  }
  function openNexus() {
    const list = $("nexusList"); list.innerHTML = ""; const have = apexHave(), p = apexProg();
    for (const id of ["obsidian", "crimson", "cobalt", "amber", "emerald"]) {
      const n = NEXUS[id], t = TRIALS[id], done = have.includes(id), d = document.createElement("div"); d.className = "worldRow";
      const info = document.createElement("div"); info.innerHTML = `<b>${n.icon} ${n.core}${done ? " ✅" : ""}</b><small>${done ? `${n.name} sleeps no more. Move: ${CORE_MOVE[id].name}` : t.text(p)}<br>${done ? "" : t.tip}</small>`;
      const locked = id !== "obsidian" && !have.includes("obsidian");                // the black Core comes first
      if (locked) info.innerHTML = `<b>${n.icon} ${n.core} 🔒</b><small>Wake the Obsidian Core (the black griffin) first.</small>`;
      const b = document.createElement("button"); b.textContent = done ? "Done" : locked ? "🔒" : "⚔️ Start"; b.disabled = done || locked;
      b.onclick = () => startTrial(id);
      d.append(info, b); list.appendChild(d);
    }
    if (have.length === 5 && !hasItem("nexusStar")) {                                      // the five Cores join into the Nexus Star
      const d = document.createElement("div"); d.className = "worldRow"; const info = document.createElement("div");
      info.innerHTML = "<b>⭐ The five Cores hum together…</b><small>Join them into the Nexus Star.</small>";
      const b = document.createElement("button"); b.textContent = "✨ Join"; b.onclick = () => { for (const id of ["obsidian", "crimson", "cobalt", "amber", "emerald"]) takeItem(id + "Core"); giveItem("nexusStar"); sfx("fanfare"); toast("⭐ The Cores join into the Nexus Star!", 5); openNexus(); };
      d.append(info, b); list.appendChild(d);
    }
    const fr = $("nexusForms"); fr.innerHTML = "";
    if (have.length) for (const id of STAR_ORDER) {                                         // the five forms the Star can take
      const d = document.createElement("div"); d.className = "formCell" + (have.includes(id) ? "" : " dim"); const cv2 = document.createElement("canvas"); cv2.width = 52; cv2.height = 60;
      drawNexusForm(cv2.getContext("2d"), id, 2, 2, 2, 0, false); const l = document.createElement("small"); l.textContent = id; d.append(cv2, l); fr.appendChild(d);
    }
    $("nexusWeapons").textContent = have.length ? `Core moves: ${have.map((id) => CORE_MOVE[id].name).join(" · ")}. In a battle, tap the Star wheel to choose which Core sits in your Nexus Blip's torso.` : "Finish a trial to earn a Core move!";
    openSheet("nexusSheet");
  }
  function drawWheel(c, cx, cy, r, b) {                                                     // the Star wheel: five slices, the chosen Core pops out
    const av = centersAvail(b), cur = centerOf(active(b, 0), b), star = hasItem("nexusStar");
    c.save(); c.fillStyle = "rgba(10,8,24,.75)"; c.beginPath(); c.arc(cx, cy, r + 3, 0, 7); c.fill();
    STAR_ORDER.forEach((id, i) => {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / 5 - Math.PI / 5, a1 = a0 + 2 * Math.PI / 5, on = av.includes(id), sel = id === cur;
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, sel ? r + 2 : r, a0 + 0.04, a1 - 0.04); c.closePath();
      c.fillStyle = on ? NEXUS[id].color : "#2a2840"; c.globalAlpha = on ? (sel ? 1 : 0.55) : 0.8; c.fill(); c.globalAlpha = 1;
      if (sel) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); }
    });
    c.fillStyle = "#14101e"; c.beginPath(); c.arc(cx, cy, r * 0.42, 0, 7); c.fill();
    c.fillStyle = star ? "#ffe66a" : "#4a4660"; c.beginPath();
    for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.17 : r * 0.36, an = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); }
    c.closePath(); c.fill(); c.restore();
  }
  const wheelSpot = () => ({ cx: 180, cy: 100, r: 15 });
  const wheelShown = (b) => !!(b && b.winner === null && active(b, 0) && isNexusKind(active(b, 0).base) && centersAvail(b).length);
  $("arenaCanvas").addEventListener("pointerdown", (e) => {                                  // tap a slice to pick that Core (free, between turns)
    const b = arenaBattle; if (!wheelShown(b) || b.queue.length) return; const cv = $("arenaCanvas"), rc = cv.getBoundingClientRect();
    const x = (e.clientX - rc.left) * cv.width / rc.width, y = (e.clientY - rc.top) * cv.height / rc.height, w = wheelSpot(), dx = x - w.cx, dy = y - w.cy;
    if (Math.hypot(dx, dy) > w.r + 8) return;
    const f = active(b, 0);
    if (Math.hypot(dx, dy) < w.r * 0.4) f.center = null;
    else { const ang = (Math.atan2(dy, dx) + Math.PI / 2 + Math.PI / 5 + 4 * Math.PI) % (2 * Math.PI), id = STAR_ORDER[Math.floor(ang / (2 * Math.PI / 5))]; if (!centersAvail(b).includes(id)) return; f.center = id; }
    sfx("pop"); drawBattle();
  });

  const NOTE = (n) => { if (n === "-") return 0; const i = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(n.slice(0, -1)); return 440 * 2 ** ((i + 12 * (+n.slice(-1) + 1) - 69) / 12); };
  function musicNote(a, out, f, t, dur, shape, vol) {
    if (!f) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = shape === "square" ? "square" : shape === "bell" ? "sine" : "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * (shape === "square" ? 0.5 : 1), t + 0.01);
    if (shape === "bell") g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 1.2));
    else { g.gain.setValueAtTime(vol * (shape === "square" ? 0.4 : 1), t + Math.max(0.02, dur - 0.04)); g.gain.linearRampToValueAtTime(0.0001, t + dur); }
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
  }
  function stopMusic() { clearInterval(music.timer); music.timer = null; if (music.out) { try { music.out.disconnect(); } catch (e) { /* gone */ } } music.name = null; }
  function playMusic(name) {
    if (name === music.name) return;
    stopMusic();
    const song = (D.arenaMusic || {})[name]; if (!song || !save.sound) return;
    const a = audio(); if (!a) return;
    music.name = name; music.out = a.createGain(); music.out.gain.value = 0.35; music.out.connect(a.destination);
    const beat = 60 / song.bpm, parts = [[song.melody, song.lead, 0.22], [song.bass, song.low, 0.18]];
    music.pos = [0, 0]; music.at = [a.currentTime + 0.1, a.currentTime + 0.1];
    music.timer = setInterval(() => {
      if (!save.sound || $("arenaSheet").hidden || !arenaBattle || arenaBattle.winner !== null || (D.arenaMusic || {})[arenaBattle.bg] !== song) { stopMusic(); return; }
      parts.forEach(([part, shape, vol], v) => {
        while (music.at[v] < a.currentTime + 0.6) {
          const [n, beats] = part[music.pos[v] % part.length];
          musicNote(a, music.out, NOTE(n), music.at[v], beats * beat, shape, vol);
          music.at[v] += beats * beat; music.pos[v]++;
        }
      });
    }, 150);
  }
  // ⚔️ Battle animations: the rules in actMove() only record WHAT happened (b.fx); this layer plays it (lunge, flash, type effects,
  // faint, entrance, aura, confetti). drawArena() redraws the canvas every frame while the Arena is on screen.
  const FXD = 1.0;                                   // seconds one move's animation plays
  const FXCOL = { spark: ["#ff6a2a", "#ffd23a", "#fff2a0"], splash: ["#3a98ff", "#9ad8ff", "#e8f8ff"], sprout: ["#3ab84a", "#9ae86a", "#d8ffb0"],
    volt: ["#ffe23a", "#fff7a0", "#ffffff"], stone: ["#7a6a5a", "#b8a898", "#4a3a2a"], gust: ["#c8f0ff", "#ffffff", "#8ad0e8"],
    frost: ["#8ad0ff", "#e8faff", "#ffffff"], sweet: ["#ff7ab8", "#ffc8e0", "#fff0a0"], phantom: ["#9868ff", "#d8b8ff", "#4a2a8a"],
    cosmic: ["#ffd23a", "#ffffff", "#7a8aff"], metal: ["#aab4c8", "#e8eef8", "#6a7488"], toxic: ["#8ad02a", "#c8f06a", "#5a2a8a"],
    light: ["#fff2a0", "#ffffff", "#ffd23a"], sand: ["#e8c070", "#f6dca0", "#b08040"], dread: ["#6a2a8a", "#b86adf", "#2a0a3a"], plain: ["#ffffff", "#ffe8a0", "#ffb04a"] };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutBack = (q) => { const k = 1.7; return 1 + (k + 1) * Math.pow(q - 1, 3) + k * Math.pow(q - 1, 2); };
  const srand = (i, j = 0) => { let x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
  let arenaRaf = 0, fxTmp = null;
  function battleFx(b, o) { b.fx = Object.assign({ t0: now() }, o); startArenaAnim(); }
  function startArenaAnim() {
    if (arenaRaf) return;
    const step = () => { arenaRaf = 0; const b = arenaBattle, cv = $("arenaCanvas"); if (!b || !cv || !cv.offsetParent) return; drawArena(b); arenaRaf = requestAnimationFrame(step); };
    arenaRaf = requestAnimationFrame(step);
  }
  function blitFighter(c, f, x0, T, o) {                           // draw one fighter with a transform, a white flash and an alpha
    const tmp = fxTmp || (fxTmp = document.createElement("canvas")); tmp.width = 160; tmp.height = 130;
    const tc = tmp.getContext("2d"); tc.imageSmoothingEnabled = false; tc.clearRect(0, 0, 160, 130);
    if (f.form) drawNexusForm(tc, f.form, 28, 12, 4, T); else drawGrid(tc, grid(f.kind, f.color, { t: T, face: o.face, od: f.sinOn ? f.od : 0, sin: f.sin, sin2: f.sin2 }), 20, 20, 7);
    if (o.flash > 0) { tc.globalCompositeOperation = "source-atop"; tc.fillStyle = `rgba(255,255,255,${o.flash})`; tc.fillRect(0, 0, 160, 130); tc.globalCompositeOperation = "source-over"; }
    c.save(); c.globalAlpha = o.alpha; c.translate(x0 + 12 + 56 + o.ox, 52 + 45 + o.oy); c.rotate(o.rot); c.scale(o.sx, o.sy);
    if (AFTERIMAGE.has(f.base)) { const dir = x0 < 100 ? -1 : 1; for (let i = 3; i >= 1; i--) { c.globalAlpha = o.alpha * 0.2 * (4 - i) / 3; c.drawImage(tmp, -76 + dir * i * 13 + Math.sin(T * 2.4 - i) * 3, -65 + Math.sin(T * 1.7 + i) * 2); } c.globalAlpha = o.alpha; }   // 👁️ afterimages trail behind him
    c.drawImage(tmp, -76, -65); c.restore();
  }
  function fxBurst(c, type, cx, cy, s, big) {                      // s: seconds since impact (0 to 0.6)
    const cols = FXCOL[type] || FXCOL.plain, q = clamp01(s / 0.6), n = big ? 16 : 10, e = 1 - Math.pow(1 - q, 2), fade = 1 - q;
    c.save(); c.globalAlpha = fade;
    if (type === "volt") {                                          // jagged bolts, flickering
      if (Math.floor(s * 30) % 2) { c.strokeStyle = cols[0]; c.lineWidth = 3;
        for (let k = 0; k < 3; k++) { c.beginPath(); let x = cx + (k - 1) * 18, y = cy - 50; c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (srand(k, j) - 0.5) * 26; y += 20; c.lineTo(x, y); } c.stroke(); }
        c.strokeStyle = cols[2]; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 24, cy); c.lineTo(cx + 24, cy); c.stroke(); }
      c.restore(); return;
    }
    if (type === "gust") {                                          // a swirl of air
      c.strokeStyle = cols[0]; c.lineWidth = 3;
      for (let k = 0; k < 3; k++) { c.beginPath(); for (let a = 0; a < 5; a += 0.4) { const r = 6 + a * 7 * e + k * 4, an = a + s * 14 + k * 2.1; const px = cx + Math.cos(an) * r, py = cy + Math.sin(an) * r * 0.6; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
      c.restore(); return;
    }
    for (let i = 0; i < n; i++) {
      const an = (i / n) * Math.PI * 2 + srand(i) * 0.8, sp = 0.5 + srand(i, 1) * 0.9, d = 50 * e * sp;
      let x = cx + Math.cos(an) * d, y = cy + Math.sin(an) * d, w = 3 + srand(i, 2) * 3 * (big ? 1.4 : 1);
      const col = cols[i % 3]; c.fillStyle = col;
      if (type === "spark") { y -= s * 36; w *= 1 - q * 0.5; c.fillRect(Math.round(x), Math.round(y), w, w); }
      else if (type === "splash") { y += s * s * 150 - 18 * e; c.beginPath(); c.arc(x, y, w * 0.8, 0, 6.3); c.fill(); }
      else if (type === "sprout") { y += s * 46; x += Math.sin(s * 9 + i) * 8; c.save(); c.translate(x, y); c.rotate(s * 6 + i); c.fillRect(-4, -2, 8, 4); c.restore(); }
      else if (type === "stone") { y += s * s * 170; c.fillRect(Math.round(x), Math.round(y), w + 2, w + 2); }
      else if (type === "frost") { y += s * 22; c.save(); c.translate(x, y); c.rotate(Math.PI / 4 + i); c.fillRect(-w / 2, -w, w, w * 2); c.restore(); }
      else if (type === "sweet") { y += s * 40; c.save(); c.translate(x, y); c.rotate(i * 1.3 + s * 5); c.fillRect(-4, -1.5, 8, 3); c.restore(); }
      else if (type === "phantom") { y -= s * 50; c.globalAlpha = fade * 0.7; c.beginPath(); c.arc(x, y, w + 2 - q * 2, 0, 6.3); c.fill(); }
      else if (type === "metal") { y += s * s * 160; c.save(); c.translate(x, y); c.rotate(i + s * 8); c.fillRect(-w / 2, -w / 2, w + 1, w + 1); c.restore(); }
      else if (type === "toxic") { y -= s * 38; c.globalAlpha = fade * 0.85; c.beginPath(); c.arc(x, y, w * 0.9, 0, 6.3); c.fill(); c.strokeStyle = cols[2]; c.lineWidth = 1; c.stroke(); }
      else if (type === "light") { const rr = 4 + 22 * e; c.fillRect(Math.round(cx - 1), Math.round(cy - rr), 2, rr * 2); c.fillRect(Math.round(cx - rr), Math.round(cy - 1), rr * 2, 2); c.fillRect(Math.round(x), Math.round(y), 2, 2); }
      else if (type === "sand") { x += s * 60; y += Math.sin(s * 14 + i) * 4 + s * 12; c.fillRect(Math.round(x - 20), Math.round(y), w * 0.7, w * 0.7); }
      else if (type === "cosmic") { const tw = Math.floor(s * 20 + i) % 2 ? 1 : 0.5; c.fillRect(Math.round(x) - 1, Math.round(y) - 5 * tw, 2, 10 * tw); c.fillRect(Math.round(x) - 5 * tw, Math.round(y) - 1, 10 * tw, 2); }
      else c.fillRect(Math.round(x), Math.round(y), w, w);
    }
    c.restore();
  }
  function drawArena(b) {
    const cv = $("arenaCanvas"), c = cv.getContext("2d"), T = now(), fx = b.fx;
    const p = fx ? (T - fx.t0) / (fx.dur || FXD) : 9, live = !!fx && p < 1, hit = live && fx.kind === "hit";
    if (b.winner !== null && b.endT == null) b.endT = T;
    c.save(); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
    if (hit && fx.ray && p > 0.4 && p < 0.78) c.translate(Math.round(Math.sin(p * 120) * 3), Math.round(Math.cos(p * 95) * 2));
    if (hit && (fx.crit || fx.mult > 1) && !fx.ray && p > 0.33 && p < 0.6) c.translate(Math.round(Math.sin(p * 90) * 4 * (1 - (p - 0.33) / 0.27)), Math.round(Math.cos(p * 70) * 2));   // big hits shake the whole screen
    drawArenaBg(c, b.bg, cv.width, cv.height);
    if (hit && fx.ray) { const dk = p < 0.12 ? p / 0.12 : p > 0.82 ? Math.max(0, (1 - p) / 0.18) : 1; c.fillStyle = `rgba(14,6,4,${0.62 * dk})`; c.fillRect(0, 0, cv.width, cv.height); }   // 🔥 the screen darkens for the heat ray
    const info = [];                                                // where each fighter is on screen (for the effects)
    [0, 1].forEach((side) => {
      const f = active(b, side), x0 = side === 0 ? 20 : 200, dir = side === 0 ? 1 : -1, adir = fx ? (fx.side === 0 ? 1 : -1) : 1;
      b.sides[side].forEach((g, j) => drawGrid(c, grid(g.kind, g.color, { t: 0, silhouette: g.hp === 0 }), (side === 0 ? 8 : 268) + j * 30, 8, 2));
      const isA = live && fx.side === side, isT = live && fx.side !== side && (fx.kind === "hit" || fx.kind === "miss");
      const old = hit && isT && fx.out && p < 0.9 ? fx.dfn : null, fig = old || f;
      if (!fig) return;
      const o = { ox: 0, oy: 0, sx: 1, sy: 1, rot: 0, alpha: 1, flash: 0, face: fig.hp > fig.max / 2 ? "happy" : "normal" };
      if (!live && !fx) o.oy = Math.round(Math.sin(T * 2.4 + side) * 1.5);
      else if (!live) o.oy = Math.round(Math.sin(T * 2.4 + side) * 1.5);
      if (live && fx.kind === "enter") { const q = clamp01(p / 0.55), s = Math.max(0.02, easeOutBack(q)); o.sx = o.sy = s; o.alpha = clamp01(q * 2.5); o.oy = (1 - q) * -16; }
      if (isA) {
        if (fx.kind === "hit" && !fx.ranged && !fx.ray) { const q = clamp01(p / 0.5); o.ox = dir * Math.sin(Math.PI * q) * 40; o.sx = 1 + 0.08 * Math.sin(Math.PI * q); o.sy = 1 - 0.06 * Math.sin(Math.PI * q); }
        else if (fx.kind === "hit") o.ox = -dir * Math.sin(Math.PI * clamp01(p / 0.3)) * 7;
        else if (fx.kind === "brace") { o.sy = 1 - 0.1 * Math.sin(Math.PI * clamp01(p / 0.4)); o.oy = 4 * Math.sin(Math.PI * clamp01(p / 0.4)); }
        else if (fx.kind === "awaken") { const z = 1 + 0.14 * Math.sin(p * Math.PI * 3) * (1 - p); o.sx = o.sy = z; o.flash = 0.55 * Math.pow(Math.sin(p * Math.PI * 4), 2) * (1 - p); }
        else if (fx.kind === "heal" || fx.kind === "summon") o.oy -= Math.abs(Math.sin(p * Math.PI * 2)) * 7;
      }
      if (isT && fx.kind === "miss") { const q = clamp01(p / 0.55); o.ox = -adir * Math.sin(Math.PI * q) * 18; o.oy = -Math.sin(Math.PI * q) * 14; }
      if (hit && isT && p >= 0.35) {
        const q = (p - 0.35) / 0.65, k = fx.crit || fx.mult > 1 ? 1.6 : 1;
        o.ox += Math.sin(q * 55) * 5 * k * (1 - q) + adir * 9 * Math.sin(Math.PI * clamp01(q * 2.2)); o.flash = Math.max(0, 1 - q * 4.5) * 0.9;
        if (fx.out && p >= 0.55) { const z = clamp01((p - 0.55) / 0.35); o.rot = adir * z * 1.25; o.oy += z * z * 34; o.alpha = 1 - z; }
      }
      if (fig.aw || fig.form) {                                     // ✨ awakened: a pulsing glow
        const g = 0.5 + 0.5 * Math.sin(T * 3), cx = x0 + 68, cy = 97, rg = c.createRadialGradient(cx, cy, 8, cx, cy, 62 + g * 6);
        rg.addColorStop(0, `rgba(255,236,150,${0.38 + 0.18 * g})`); rg.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = rg; c.fillRect(cx - 80, cy - 80, 160, 160);
      }
      blitFighter(c, fig, x0, T, o);
      info[side] = { cx: x0 + 68 + o.ox, cy: 97 + o.oy };
      c.fillStyle = "#fff"; c.font = "700 11px " + FONT; c.textAlign = "center";
      const label = `${fig.kind}${fig.aw ? " ✨" : ""}`, lw = c.measureText(label).width, tys = typesOf(fst(fig)), lx = x0 + 68 + 9 + (tys.length - 1) * 7;
      c.strokeStyle = "rgba(10, 8, 20, .85)"; c.lineWidth = 3; c.lineJoin = "round"; c.strokeText(label, lx, 48);
      c.fillText(label, lx, 48);
      tys.forEach((t, i) => { const ic = pxIcon(t); if (ic.complete) c.drawImage(ic, lx - lw / 2 - 19 - (tys.length - 1 - i) * 14, 37, 14, 14); });   // 1 or 2 type icons
      let hpShow = fig.hp;                                          // the bar drains (or fills) instead of jumping
      if (live && fx.hpFrom != null && ((isT && hit) || (isA && fx.kind === "heal"))) hpShow = fx.hpFrom + (fig.hp - fx.hpFrom) * clamp01((p - 0.4) / 0.35);
      c.fillStyle = "#2b2547"; c.fillRect(x0, 150, 136, 12);
      const fr = hpShow / fig.max; c.fillStyle = fr > 0.5 ? "#9ad8a8" : fr > 0.2 ? "#ffd23a" : "#ff5a7a"; c.fillRect(x0, 150, 136 * fr, 12);
      c.fillStyle = "#ffffff"; c.font = "800 10px " + FONT; c.fillText(`${Math.round(hpShow)} / ${fig.max}`, x0 + 68, 160);
    });
    if (wheelShown(b)) { const ws = wheelSpot(); drawWheel(c, ws.cx, ws.cy, ws.r, b); }
    if (live && info[fx.side] && info[1 - fx.side]) {               // effects on top of the fighters
      const A = info[fx.side], D_ = info[1 - fx.side], col = (FXCOL[fx.type] || FXCOL.plain);
      if (hit) {
        if (fx.ray) {                                                // 🔥 SEARING HEATRAY: charge → beam → blast
          const ay = A.cy - 6, dx = D_.cx - A.cx, sd = Math.sign(dx) || 1;
          if (p < 0.4) { const q = p / 0.4; c.globalAlpha = 0.5 + 0.5 * q; const gr = c.createRadialGradient(A.cx, ay, 2, A.cx, ay, 14 + q * 46); gr.addColorStop(0, "#fff6c0"); gr.addColorStop(0.35, "#ffb02a"); gr.addColorStop(1, "rgba(255,90,20,0)"); c.fillStyle = gr; c.beginPath(); c.arc(A.cx, ay, 14 + q * 46, 0, 6.3); c.fill(); c.globalAlpha = 1;
            for (let i = 0; i < 10; i++) { const an = srand(i) * 6.28 + p * 4, r = (1 - ((q * 2 + srand(i, 1)) % 1)) * 60 + 8; c.fillStyle = i % 2 ? "#ffd23a" : "#ff7a2a"; c.fillRect(Math.round(A.cx + Math.cos(an) * r) - 1, Math.round(ay + Math.sin(an) * r) - 1, 3, 3); } }
          if (p >= 0.4 && p < 0.8) { const q = clamp01((p - 0.4) / 0.08), out = clamp01((p - 0.72) / 0.08), th = (14 + Math.sin(p * 90) * 3) * q * (1 - out), len = Math.abs(dx) * q + 12;
            const x1 = sd > 0 ? A.cx : A.cx - len, g2 = c.createLinearGradient(0, ay - th, 0, ay + th); g2.addColorStop(0, "rgba(255,70,10,0)"); g2.addColorStop(0.3, "#ff7a1a"); g2.addColorStop(0.5, "#fffbe0"); g2.addColorStop(0.7, "#ff7a1a"); g2.addColorStop(1, "rgba(255,70,10,0)");
            c.fillStyle = g2; c.fillRect(Math.round(x1), Math.round(ay - th), Math.round(len), Math.round(th * 2));
            c.fillStyle = "#fff"; c.fillRect(Math.round(x1), Math.round(ay - th * 0.18), Math.round(len), Math.max(1, Math.round(th * 0.36)));
            for (let i = 0; i < 8; i++) { const sx = A.cx + sd * ((srand(i, 3) * len + p * 260) % len), sy = ay + (srand(i, 4) - 0.5) * th * 2.4; c.fillStyle = "#ffe27a"; c.fillRect(Math.round(sx), Math.round(sy), 2, 2); } }
          if (p >= 0.46) { const q = clamp01((p - 0.46) / 0.4); c.globalAlpha = 1 - q; c.fillStyle = "#fff0b0"; c.beginPath(); c.arc(D_.cx, ay, 12 + q * 52, 0, 6.3); c.fill(); c.strokeStyle = "#ff6a1a"; c.lineWidth = 4 * (1 - q) + 1; c.beginPath(); c.arc(D_.cx, ay, 18 + q * 70, 0, 6.3); c.stroke(); c.globalAlpha = 1; }
          if (p > 0.4 && p < 0.55) { c.fillStyle = `rgba(255,240,200,${0.5 * (1 - (p - 0.4) / 0.15)})`; c.fillRect(0, 0, cv.width, cv.height); }
          if (p < 0.42) { c.font = "800 15px " + FONT; c.textAlign = "center"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(10,4,2,.9)"; c.strokeText("🔥 SEARING HEATRAY 🔥", cv.width / 2, 34); c.fillStyle = "#ffd23a"; c.fillText("🔥 SEARING HEATRAY 🔥", cv.width / 2, 34); }
        }
        if (fx.ranged && p > 0.08 && p < 0.38) { const q = (p - 0.08) / 0.3, x = A.cx + (D_.cx - A.cx) * q, y = A.cy + (D_.cy - A.cy) * q - Math.sin(Math.PI * q) * 12;
          c.fillStyle = col[1]; c.beginPath(); c.arc(x, y, 8, 0, 6.3); c.fill(); c.fillStyle = col[0]; c.beginPath(); c.arc(x, y, 5, 0, 6.3); c.fill();
          c.globalAlpha = 0.4; c.fillStyle = col[0]; c.beginPath(); c.arc(x - (D_.cx - A.cx) * 0.06, y, 6, 0, 6.3); c.fill(); c.globalAlpha = 1; }
        if (p >= 0.33) { fxBurst(c, fx.type, D_.cx, D_.cy, (p - 0.33) * (fx.dur || FXD), fx.crit || fx.mult > 1);
          const q = clamp01((p - 0.33) / 0.2); if (q < 1) { c.strokeStyle = "#fff"; c.lineWidth = 3 * (1 - q) + 1; c.beginPath(); c.arc(D_.cx, D_.cy, 10 + q * 34, 0, 6.3); c.stroke(); } }
        if (p >= 0.38) {                                            // the damage number pops up and floats away
          const q = clamp01((p - 0.38) / 0.62), big = fx.crit || fx.mult > 1, sz = Math.round((big ? 26 : 18) * (q < 0.15 ? 0.6 + q * 2.7 : 1));
          c.save(); c.globalAlpha = q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3; c.textAlign = "center"; c.font = `800 ${sz}px ${FONT}`; c.lineWidth = 4; c.lineJoin = "round";
          const ty = D_.cy - 36 - q * 28, txt = `-${fx.dmg}`; c.strokeStyle = "rgba(10,8,20,.9)"; c.strokeText(txt, D_.cx, ty); c.fillStyle = fx.crit ? "#ffd23a" : big ? "#ff8a5a" : "#ff5a7a"; c.fillText(txt, D_.cx, ty);
          if (fx.crit || fx.mult !== 1) { c.font = "800 10px " + FONT; const t2 = fx.crit ? "CRITICAL!" : fx.mult > 1 ? "super effective!" : "not very effective…"; c.lineWidth = 3; c.strokeText(t2, D_.cx, ty + 13); c.fillStyle = "#fff"; c.fillText(t2, D_.cx, ty + 13); }
          c.restore(); }
      } else if (fx.kind === "heal") {                              // green sparkles rise
        for (let i = 0; i < 9; i++) { const y = A.cy + 30 - (p * 70 + i * 9) % 80, x = A.cx + Math.sin(i * 2.3 + p * 6) * 36; c.globalAlpha = 1 - p; c.fillStyle = i % 2 ? "#9ad8a8" : "#e8ffe8"; c.fillRect(Math.round(x) - 1, Math.round(y) - 4, 2, 8); c.fillRect(Math.round(x) - 4, Math.round(y) - 1, 8, 2); } c.globalAlpha = 1;
        c.font = "800 18px " + FONT; c.textAlign = "center"; c.fillStyle = "#9ad8a8"; c.strokeStyle = "rgba(10,8,20,.9)"; c.lineWidth = 4; c.strokeText(`+${fx.gain}`, A.cx, A.cy - 40 - p * 20); c.fillText(`+${fx.gain}`, A.cx, A.cy - 40 - p * 20);
      } else if (fx.kind === "brace") {                             // a blue shield blinks on
        c.globalAlpha = Math.sin(Math.PI * clamp01(p / 0.8)); c.strokeStyle = "#8ad0ff"; c.lineWidth = 4; c.beginPath(); c.arc(A.cx, A.cy, 54, 0, 6.3); c.stroke(); c.fillStyle = "rgba(138,208,255,.18)"; c.fill(); c.globalAlpha = 1;
      } else if (fx.kind === "awaken") {                            // a golden ring bursts out
        const q = clamp01(p / 0.7); c.globalAlpha = 1 - q; c.strokeStyle = "#ffe066"; c.lineWidth = 5 * (1 - q) + 1; c.beginPath(); c.arc(A.cx, A.cy, 20 + q * 80, 0, 6.3); c.stroke();
        for (let i = 0; i < 10; i++) { const an = (i / 10) * 6.28, r = 20 + q * 70; c.fillStyle = "#fff4b0"; c.fillRect(Math.round(A.cx + Math.cos(an) * r) - 2, Math.round(A.cy + Math.sin(an) * r) - 2, 4, 4); } c.globalAlpha = 1;
      } else if (fx.kind === "miss") {                              // a little "swish"
        c.globalAlpha = 1 - p; c.strokeStyle = "#fff"; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(D_.cx - 30, D_.cy - 14 + k * 12); c.lineTo(D_.cx + 30, D_.cy - 14 + k * 12 - (fx.side === 0 ? 0 : 0)); c.stroke(); } c.globalAlpha = 1;
      } else if (fx.kind === "enter") {                             // dust puffs as they land
        for (const s of [0, 1]) { const q = clamp01((p - 0.3) / 0.5); if (q > 0 && q < 1 && info[s]) { c.globalAlpha = 0.6 * (1 - q); c.fillStyle = "#fff"; for (const dx of [-1, 1]) c.fillRect(Math.round(info[s].cx + dx * (30 + q * 24)), 140 - q * 8, 6 - q * 3, 6 - q * 3); c.globalAlpha = 1; } }
      }
    }
    if (b.last && b.winner === null && !fx) {                       // (older fallback: no animation recorded)
      const [ls, d] = b.last; c.font = "800 18px " + FONT; c.textAlign = "center";
      if (d < 0) { c.fillStyle = "#9ad8a8"; c.fillText(`+${-d}`, ls === 0 ? 90 : 280, 70); }
      else { c.fillStyle = "#ff5a7a"; c.fillText(d ? `-${d}` : "miss!", ls === 0 ? 280 : 90, 70); }
    }
    if (b.winner === 0 && b.endT != null && T - b.endT < 3.2) {      // 🎉 confetti
      const cols = ["#ff5a7a", "#ffd23a", "#9ad8a8", "#6fb7ff", "#c87aff"];
      for (let i = 0; i < 46; i++) { const t = T - b.endT, x = (srand(i) * 360 + Math.sin(t * 3 + i) * 12 + 360) % 360, y = -10 + t * (60 + srand(i, 1) * 90); c.globalAlpha = 1 - clamp01((t - 2.4) / 0.8); c.fillStyle = cols[i % 5]; c.fillRect(Math.round(x), Math.round(y), 5, 3); } c.globalAlpha = 1;
    } else if (b.winner === 1 && b.endT != null) { c.fillStyle = `rgba(20,10,40,${0.3 * clamp01((T - b.endT) / 0.8)})`; c.fillRect(0, 0, cv.width, cv.height); }
    c.restore();
  }
  function drawBattle() {
    const b = arenaBattle;
    playMusic(b.winner === null ? b.bg : null);
    drawArena(b); startArenaAnim();
    const mv = $("arenaMoves"); mv.innerHTML = ""; mv.hidden = b.winner !== null;
    if (b.winner === null) {
      const me = active(b, 0), foe = active(b, 1), busy = b.queue.length > 0;
      movesOf(b, 0).forEach((m, i) => {
        const bt = doc().createElement("button"); bt.className = "move m" + i; bt.disabled = busy || !usable(b, 0, i);
        const top = doc().createElement("b"), info = doc().createElement("small");
        if (m.heal) { top.textContent = "🍪 Snack"; info.textContent = me.snacked ? "used" : `heal ${Math.round(m.heal * 100)}% · once`; }
        else if (m.summon) { top.append(pxImg("phantom"), " Pull the Strings"); info.textContent = b.summoned[0] ? "used" : "2 Shadow puppets join · once"; }
        else {
          if (m.core) { const wc = doc().createElement("canvas"), wa = WEAPON_ART[CORE_WEAPON[m.core]], ws = Math.max(1, Math.floor(30 / Math.max(wa.w, wa.h))); wc.width = wa.w * ws; wc.height = wa.h * ws; wc.style.cssText = "vertical-align:middle;margin-right:4px;image-rendering:pixelated"; drawWeaponSprite(wc.getContext("2d"), CORE_WEAPON[m.core], 0, 0, ws); top.append(wc); }
          top.append(pxImg(m.type), ` ${m.name}`);
          const mult = typeMult(m.type, typesOf(fst(foe)));
          if (m.counter) info.textContent = "goes first · take 60% less, hit back"; else
          info.textContent = [m.fast ? "goes first" : "", m.acc < 1 ? `${Math.round(m.acc * 100)}% hit` : "", mult > 1.1 ? "strong!" : mult < 0.9 ? "weak" : ""].filter(Boolean).join(" · ") || "normal";
        }
        bt.append(top, info); bt.onclick = () => arenaPick(i); mv.appendChild(bt);
      });
    }
    $("arenaLog").innerHTML = ""; for (const l of b.log.slice(-4)) { const d = doc().createElement("div"); d.textContent = l; $("arenaLog").appendChild(d); }
    const aw = $("arenaAwaken"); aw.hidden = !(b.winner === null && canAwaken(b, 0) && !b.queue.length);
    if (!aw.hidden) aw.textContent = `✨ Awaken ${active(b, 0).base}!`;
    aw.onclick = () => { const l = awakenF(b, 0); if (l) { b.log.push(l); battleFx(arenaBattle, { kind: "awaken", side: 0 }); sfx("fanfare"); drawBattle(); } };
    const back = $("arenaBack");
    back.textContent = b.winner === null ? "🏳️ Give up" : b.warped ? "↩ Leave" : "↩ Back to the Arena";
    back.onclick = () => { if (b.winner === null) { if (b.warped) { warped = null; } b.queue = []; b.winner = 1; b.log.push("🏳️ You gave up. Next time!"); clearTimeout(arenaTimer); drawBattle(); } else if (b.warped) closeSheets(); else openArena(); };
  }
  $("arenaBtn").onclick = openArena;
  if (!(D.features || {}).arena) $("arenaBtn").hidden = true;      // 🚧 parked for after 1.0 (blip.pyw FEATURES)

  // ghosts 👻
  function lightCandle() {
    if (!(D.groups.ghosts || []).some((k) => !isUnlocked(k))) { toast("You've met every ghost! 👻🏆", 3); return; }
    if (save.hearts < D.candleCost) { toast(`A Spirit Candle costs ${D.candleCost} 💖. You have ${save.hearts}. Ghosts also drift by on their own at night (7 PM to 7 AM).`, 4); return; }
    save.hearts -= D.candleCost; persist(true); updateHearts(true); sfx("coin");
    candleUntil = now() + 10 * 60; nextGhost = Math.min(nextGhost, now() + rnd(8, 20)); closeSheets();
    toast("🕯️ Candle lit! For 10 minutes ghosts will drift by. They fade in and out: tap one while it glows!", 4.5);
  }
  function openGhosts() {
    const ghosts = D.groups.ghosts || [], grid_ = $("ghostGrid"); grid_.innerHTML = "";
    let met = 0;
    for (const k of ghosts) {
      const open = isUnlocked(k); if (open) met++;
      const b = doc().createElement("button"); b.className = open ? "" : "locked";
      b.appendChild(thumb(k, KINDS[k].default || 0, !open, 4));
      const label = doc().createElement("span"); label.textContent = open ? k : "???"; b.appendChild(label);
      b.onclick = () => { if (open) { if (addPet(k)) closeSheets(); } else toast("Meet it at night, then tap it while it glows! 👻", 3); };
      grid_.appendChild(b);
    }
    $("ghostCount").textContent = `${met}/${ghosts.length}`;
    const left = Math.ceil((candleUntil - now()) / 60);
    $("ghostStatus").textContent = met === ghosts.length ? "🏆 You've met every ghost!"
      : candleUntil > now() ? `🕯️ Your Spirit Candle is burning (${left} min left). Ghosts are on their way!`
      : ghostHours() ? "🌙 Ghosts are out right now! Watch your town and tap one while it glows."
      : "☀️ It's daytime, so the ghosts are hiding until 7 PM. Light a Spirit Candle to call them now!";
    const c = $("ghostCandle");
    c.hidden = met === ghosts.length;
    c.textContent = `🕯️ Light a Spirit Candle · ${D.candleCost} 💖`;
    c.onclick = lightCandle;
    openSheet("ghostSheet");
  }
  $("ghostBtn").onclick = openGhosts;

  // collection
  const zooCollapsed = new Set(), zooF = { f: "all" };       // 📖 which Zoo sections are folded, and the Have/Missing filter
  const dexNo = (k) => (D.dex || {})[k] || 0, dexTxt = (k) => (dexNo(k) ? "#" + String(dexNo(k)).padStart(3, "0") : "");
  function zooApply() {                                       // search by name or number, plus the All / Have / Missing chips
    const raw = $("zooSearch").value.trim().toLowerCase(), q = raw.replace(/^#/, ""), num = /^\d+$/.test(q), f = zooF.f, active = !!q || f !== "all";
    let shown = 0;
    for (const sec of $("zooGrid").querySelectorAll(".zooSec")) {
      let n = 0, tot = 0;
      for (const b of sec.querySelectorAll(".zooCells button")) {
        tot++;
        const okQ = !q || (num ? String(b.dataset.no).startsWith(q) : !!b.dataset.name && b.dataset.name.includes(q)), own = b.dataset.own === "1", okF = f === "all" || (f === "own" ? own : !own);
        b.hidden = !(okQ && okF); b.classList.toggle("zHit", !!q && okQ && okF); if (!b.hidden) n++;
      }
      sec.hidden = active && !n; sec.classList.toggle("collapsed", !active && zooCollapsed.has(sec.dataset.t)); shown += n;
      const c = sec.querySelector(".zCount"); if (c) c.textContent = active ? `${n}` : `${sec.dataset.have}/${tot}`;
      for (const x of sec.querySelectorAll(".zooExtra")) x.hidden = active;
    }
    const r = $("zooResult"); r.hidden = !active;
    r.textContent = shown ? `${shown} Blip${shown === 1 ? "" : "s"} found.${/^\d+$/.test(q) ? " (Locked ones show as ??? until you find them.)" : ""}` : "No Blip with that name or number. Locked Blips can only be found by their number.";
  }
  $("zooSearch").addEventListener("input", zooApply);
  $("zooTabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-f]"); if (!b) return; zooF.f = b.dataset.f; for (const x of $("zooTabs").children) x.classList.toggle("on", x === b); zooApply(); });
  function openZoo(swapPet = null) {
    if ($("zooSheet").hidden) { $("zooSearch").value = ""; zooF.f = "all"; for (const x of $("zooTabs").children) x.classList.toggle("on", x.dataset.f === "all"); }
    const grid_ = $("zooGrid"); grid_.innerHTML = "";
    const groups = [["Critters", D.groups.critters], ["Animals", D.groups.animals], ...(D.groups.tabs || []), ["Custom 🎨 (draw your own in the Blip Maker)", D.groups.custom || []], ["Rare ✨ (hatch from eggs)", D.groups.rare],
                    ["Night Shift 🌙 (survive the nights)", D.groups.nightShift], ["Cryptids 👣 (spot them in town)", D.groups.cryptids],
                    [`Kaiju 🦖 (super rare! tap one ${HITS} times)`, D.groups.kaiju || []],
                    ["Legends ✨ (visit a world, tap them when they stroll by)", D.groups.legends || []],
                    ["Ghosts 👻 (they drift by at night: tap one while it glows!)", D.groups.ghosts || []],
                    ["Gifts 🎁 (limited-time thank-you Blips)", D.groups.gifts || []],
                    ["Gizmos ⚙️ (buy a quest in the Workshop)", D.groups.gizmos || []],
                    ["Workshop 🛠️ (finish your first Gizmo quest)", D.groups.shopkeeper || []],
                    [`Event 🎖️ (earn them in ${EVENT.name})`, D.groups.eventKinds || []],
                    ...(isCreator() || isMod() || (save.apexNexusCores || []).length ? [["Nexus ⚡ (wake the Cores)", D.groups.nexus || []]] : []),
                    ["Bad Dreams 🧸 (tap a Puppet Master 5 times… then fend them off)", [...DREAMS]]];
    let found = 0, total = 0, armed = null;     // armed = the locked Blip waiting for a second tap (spoiler check)
    const how = (k) => (FOUNDERS.includes(k) ? (k === "Firstlight" ? "🟡 a secret… somewhere dark" : "🏚️ earn its stone, then find its hidden statue in the Manor") : SECRET.has(k) ? (PASSK.has(k) ? passInfo(k) : k === "Protoblip" ? "⏳ a shy something in the Time Hub" : k === "Strawbeel" ? "🌙 tap the moon at night... then dive" : SKYG[k] ? "🌌 a secret... try looking up" : (QB.quests || []).some((q) => q.kind === k) ? "📋 check the Quest Board" : "🕳️ a secret... keep looking") : NEXUS_ID[k] ? "⚡ wake its Core" : EGYPT.has(k) ? "🏺 dig it up in Egypt World" : GHOST.has(k) ? "👻 meet it at night" : LEG.has(k) ? `✨ find it in ${LEGEND_WORLD[k]}` : WORLD_OF[k] ? `🌍 unlock ${WORLD_OF[k]}` : GIFTS.has(k) ? "🎁 a limited-time gift" : EVENTK.has(k) ? `🎖️ earn it in ${EVENT.name} (free when it ends)` : RARE.has(k) ? "🥚 hatch from an egg" : KAIJU.has(k) ? "🦖 catch it in the city" : CRYPT.has(k) ? "👣 spot it in town" : `🌙 survive Night ${D.unlocks[k]}`);
    const dropAt = (k) => (SKYG[k] && SKYG[k].at) || ((QB.quests || []).some((q) => q.kind === k) ? QB.at : "");
    const skyLocked = (k) => { const at = dropAt(k); return !!at && Date.now() < Date.parse(at) && !isUnlocked(k); };        // not dropped yet: a shadow only, and it can't be peeked
    for (const [title, kinds] of groups) {
      if (PARK_ON && !title.startsWith("Custom") && kinds.every((k) => PARKED.has(k))) continue;       // 🅿️ nothing left in this tab
      const sec = document.createElement("div"); sec.className = "zooSec"; sec.dataset.t = title; grid_.appendChild(sec);
      const h = document.createElement("div"); h.className = "zooGroup"; h.innerHTML = '<span class="zArrow">▼</span><span class="zTitle"></span><span class="zCount"></span>'; h.querySelector(".zTitle").textContent = title; sec.appendChild(h);
      h.onclick = () => { if (zooCollapsed.has(title)) zooCollapsed.delete(title); else zooCollapsed.add(title); sec.classList.toggle("collapsed", zooCollapsed.has(title)); };
      const world = WORLDS.find((w) => w.tab === title);
      if (world && !save.worlds.includes(world.name)) {           // a locked world: one button to unlock its whole tab
        const u = document.createElement("button"); u.className = "peekAll lure worldBtn";
        u.textContent = `🔓 Unlock ${world.name} ${world.icon} · ${world.cost} 💖`;
        u.onclick = () => unlockWorld(world, u); u.classList.add("zooExtra");
        sec.appendChild(u);
      }
      if (title.startsWith("Steel Crew") && window.__BLIP_DEV) { const ib = document.createElement("button"); ib.className = "peekAll lure worldBtn"; ib.textContent = "🏝️ Fly to the Floating Island"; ib.onclick = () => openIsland(); ib.classList.add("zooExtra"); sec.appendChild(ib); }
      if (title.startsWith("Custom")) {
        const mb = document.createElement("button"); mb.className = "peekAll lure worldBtn"; mb.textContent = `🎨 Make a Blip · from ${MAKER_COST} 💖`; mb.onclick = () => openMaker(); mb.classList.add("zooExtra"); sec.appendChild(mb);
        { const cb = document.createElement("button"); cb.className = "peekAll lure worldBtn"; cb.textContent = "🛍️ Blipshop"; cb.onclick = () => openCommunity(); cb.classList.add("zooExtra"); sec.appendChild(cb); }
        if ((D.groups.custom || []).length) { const xb = document.createElement("button"); xb.className = "peekAll"; xb.textContent = "💰 Sell a custom Blip"; xb.onclick = () => openSell(); xb.classList.add("zooExtra"); sec.appendChild(xb); }
        { const ib = document.createElement("button"); ib.className = "peekAll"; ib.textContent = "📥 Add a friend's Blip (code)"; ib.onclick = () => openImport(); ib.classList.add("zooExtra"); sec.appendChild(ib); }
        if ((D.groups.custom || []).length) { const sb = document.createElement("button"); sb.className = "peekAll"; sb.textContent = "📮 Submit a Blip (notepad)"; sb.onclick = () => openSubmit(); sb.classList.add("zooExtra"); sec.appendChild(sb); }
      }
      const cells = document.createElement("div"); cells.className = "zooCells";
      for (const k of kinds) {
        if (PARKED.has(k)) continue;
        if (FOUNDERS.includes(k) && !isUnlocked(k) && !isCreator() && !isMod()) continue;         // 🗿 the Founders stay hidden (like the Nexus) until you've found them
        total++;
        const open = isUnlocked(k), peek = !open && (save.peeked.includes(k) || !!WORLD_OF[k]); if (open) found++;
        const b = document.createElement("button");
        b.className = open ? "" : peek ? "locked peeked" : "locked";
        b.dataset.no = String(dexNo(k)); b.dataset.own = open ? "1" : "0"; b.dataset.name = open || peek ? k.toLowerCase() : "";
        if (dexNo(k)) { const no = document.createElement("em"); no.className = "zNo"; no.textContent = dexTxt(k); b.appendChild(no); }
        b.appendChild(thumb(k, KINDS[k].default || 0, !open && !peek, 4));
        const label = document.createElement("span"); label.textContent = open || peek ? k : "???"; b.appendChild(label);
        if (open && KINDS[k].customTier) { const tag = document.createElement("small"); const t = mkTier(KINDS[k].customTier); tag.textContent = `${t[1]} ${t[0]} · 🎨 made by you`; b.appendChild(tag); }
        if (!open) { const tag = document.createElement("small"); tag.textContent = skyLocked(k) ? "…" : peek ? `🔒 ${how(k)}` : "tap to peek 👀"; b.appendChild(tag); }
        b.onclick = () => {
          if (skyLocked(k)) return;
          if (!open && peek) { toast(`${k}: ${how(k)} to unlock it!`); return; }
          if (!open) {
            if (armed !== b) {                       // first tap: spoiler warning
              if (armed) armed.reset();
              armed = b; b.classList.add("armed"); label.textContent = "spoiler!"; b.lastChild.textContent = "tap again to peek";
              b.reset = () => { b.classList.remove("armed"); label.textContent = "???"; b.lastChild.textContent = "tap to peek 👀"; };
              return;
            }
            save.peeked.push(k); persist(true); sfx("pop"); openZoo(swapPet); return;
          }
          if (swapPet) {
            swapPet.kind = k; swapPet.color = KINDS[k].default || 0; say(swapPet, `i'm a ${k} now!`, 2); setFace(swapPet, "happy", 1.2);
            burst(swapPet, "heart", 3); closeSheets();
          } else if (addPet(k)) closeSheets();
        };
        cells.appendChild(b);
      }
      sec.dataset.have = String(kinds.filter((k) => !PARKED.has(k) && isUnlocked(k)).length); sec.appendChild(cells);
    }
    $("zooCount").textContent = `${found}/${total}`;
    const lure = $("lureBtn"), crLeft = D.groups.cryptids.filter((k) => !isUnlocked(k)).length;
    lure.hidden = !crLeft; lure.textContent = `🔦 Set out a Cryptid Lure · ${D.lureCost} 💖`;
    lure.onclick = () => {
      if (save.hearts < D.lureCost) { toast(`A Cryptid Lure costs ${D.lureCost} 💖. You have ${save.hearts}. Cryptids also wander by on their own, so keep watching!`, 4); return; }
      save.hearts -= D.lureCost; persist(true); updateHearts(true); sfx("coin");
      nextSighting = Math.min(nextSighting, now() + rnd(8, 20)); closeSheets();
      toast("🔦 Lure set! Watch your town: when a shadow with glowing eyes sneaks by, tap it!", 4.5);
    };
    const beacon = $("beaconBtn"), kLeft = kaijuLeft().length;
    beacon.hidden = !kLeft; beacon.textContent = `📡 Switch on a Kaiju Beacon · ${D.beaconCost} 💖`;
    beacon.onclick = () => {
      if (save.hearts < D.beaconCost) { toast(`A Kaiju Beacon costs ${D.beaconCost} 💖. You have ${save.hearts}. Kaiju also stomp by on their own… once in a long while.`, 4); return; }
      save.hearts -= D.beaconCost; persist(true); updateHearts(true); sfx("coin");
      nextKaiju = Math.min(nextKaiju, now() + rnd(10, 25)); closeSheets();
      toast(`📡 Beacon on! Something HUGE is coming. Tap it ${HITS} times before it leaves!`, 4.5);
    };
    const candle = $("candleBtn"), gLeft = (D.groups.ghosts || []).filter((k) => !isUnlocked(k)).length;
    candle.hidden = !gLeft; candle.textContent = `🕯️ Light a Spirit Candle · ${D.candleCost} 💖`;
    candle.onclick = lightCandle;
    const all = $("peekAll"), hidden = groups.flatMap(([, ks]) => ks).filter((k) => !isUnlocked(k) && !save.peeked.includes(k) && !skyLocked(k));
    all.hidden = !hidden.length; all.textContent = "👀 Peek at all locked Blips"; all.classList.remove("armed");
    all.onclick = () => {
      if (!all.classList.contains("armed")) { all.classList.add("armed"); all.textContent = "Spoilers! Tap again to show them all"; return; }
      save.peeked.push(...hidden); persist(true); sfx("pop"); openZoo(swapPet);
    };
    zooApply();
    $("zooHint").textContent = swapPet ? `Pick a new kind for ${swapPet.name}.` : "Tap a Blip to bring it to town.";
    openSheet("zooSheet");
  }

  // save codes: back up your town, or move it to another phone / browser
  const CODE_PREFIX = "BLIPVILLE1:";
  function saveCode() {
    persist(true);
    return CODE_PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(save))));
  }
  function readCode(text) {
    text = (text || "").trim().replace(/\s+/g, "");
    if (!text.startsWith(CODE_PREFIX)) return null;
    try { const d = JSON.parse(decodeURIComponent(escape(atob(text.slice(CODE_PREFIX.length))))); return d && typeof d === "object" && Array.isArray(d.pets) ? d : null; }
    catch (e) { return null; }
  }
  $("copySave").onclick = async () => {
    const code = saveCode();
    $("saveCode").value = code;
    try { await navigator.clipboard.writeText(code); toast("💾 Save code copied! Paste it somewhere safe (like a note or a message to yourself).", 4.5); markBacked(); }
    catch (e) { $("saveCode").select(); toast("💾 Here's your save code. Copy it and keep it somewhere safe.", 4); }
    sfx("coin");
  };
  $("loadSave").onclick = () => {
    const d = readCode($("saveCode").value);
    if (!d) { toast("That doesn't look like a Blipville save code. Paste the whole thing, starting with BLIPVILLE1:", 4.5); return; }
    const sure = $("loadSave");
    if (!sure.classList.contains("armed")) { sure.classList.add("armed"); sure.textContent = "This replaces your town here. Tap again to load"; return; }
    frozen = true;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { frozen = false; toast("Couldn't save on this browser (private mode?)."); return; }
    location.reload();
  };
  // 🛟 Never lose a town: ask the browser to keep our storage, offer a save FILE (safer than the clipboard), and nudge now and then to back up.
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* not supported */ }
  const markBacked = () => { save.codeAt = Date.now(); persist(); const n = $("saveNag"); if (n) n.hidden = true; };
  $("fileSave").onclick = () => {
    const code = saveCode(), a = document.createElement("a"), d = new Date();
    a.href = URL.createObjectURL(new Blob([code], { type: "text/plain" })); a.download = `blipville-save-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.txt`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    markBacked(); toast("💾 Save file downloaded. Keep it somewhere safe (Files, Drive, email it to yourself).", 4.5); sfx("coin");
  };
  $("fileLoad").onclick = () => $("saveFile").click();
  $("saveFile").onchange = (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { $("saveCode").value = String(r.result || "").trim(); toast("📂 Loaded the file into the box. Tap 'Load this code' to use it.", 4.5); }; r.readAsText(f); e.target.value = "";
  };
  const nagDue = () => !anySheetOpen() && pets.length >= 3 && stat("days") >= 2 && Date.now() - (save.nagAt || 0) > 864e5 && (!save.codeAt || Date.now() - save.codeAt > 5 * 864e5);
  const nagCheck = () => { const n = $("saveNag"); if (!n || !n.hidden || !nagDue()) return; n.hidden = false; save.nagAt = Date.now(); persist(); };
  $("nagCopy").onclick = () => { $("copySave").onclick(); markBacked(); };
  $("nagFile").onclick = () => $("fileSave").onclick();
  $("nagLater").onclick = () => { $("saveNag").hidden = true; };
  setTimeout(nagCheck, 25000); setInterval(nagCheck, 300000);
  window.blipvilleSaveCode = { saveCode, readCode };

  // 🚀 Blipville 2 transfer: choose 3 Blips from your town, lock them in, and copy a code to import into Blipville 2.
  // The code is a copy (your town here is untouched). The checksum catches broken copies; it is not meant to stop determined cheating.
  const XFER_PREFIX = "BLIPXFER1-", XFER_MAX = 3;
  const xferSum = (t) => fnvQ("blipville2:" + t).toString(16).padStart(8, "0");
  function transferCodeFor(list) {
    const p = list.slice(0, XFER_MAX).map((q) => [String(q.kind), q.color | 0, String(q.name || q.kind).slice(0, 16), q.hat || null, q.hat2 || null,
      Object.fromEntries(Object.entries(q.tints || {}).filter(([, v]) => v)), Math.round(+q.bond || 0)]);
    const raw = JSON.stringify({ v: 1, p });
    const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(raw))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return XFER_PREFIX + b64 + "." + xferSum(raw);
  }
  function readTransferCode(text) {
    text = String(text || "").replace(/\s+/g, "");
    if (!text.startsWith(XFER_PREFIX)) return null;
    try {
      const [body, sum] = text.slice(XFER_PREFIX.length).split(".");
      let b = body.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
      const raw = new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));
      if (xferSum(raw) !== sum) return null;
      const d = JSON.parse(raw);
      if (d.v !== 1 || !Array.isArray(d.p)) return null;
      const out = d.p.slice(0, XFER_MAX).map(([kind, color, name, hat, hat2, tints, bond]) => ({ kind: String(kind), color: color | 0, name: String(name || kind).slice(0, 16), hat: hat || null, hat2: hat2 || null, tints: tints || {}, bond: +bond || 0 }));
      return out.length && out.every((q) => KINDS[q.kind]) ? out : null;
    } catch (e) { return null; }
  }
  let xferPick = [];
  function openTransfer() {
    persist(true);
    const done = readTransferCode(save.transfer), grid_ = $("transferGrid"), lock = $("transferLock"), box = $("transferCode");
    grid_.innerHTML = ""; lock.classList.remove("armed"); xferPick = [];
    $("transferDone").hidden = !done; $("transferPick").hidden = !!done;
    if (done) {
      box.value = save.transfer;
      const row = $("transferChosen"); row.innerHTML = "";
      for (const q of done) {
        const b = doc().createElement("div"); b.className = "xferCard"; b.appendChild(thumb(q.kind, q.color, false, 4));
        const n = doc().createElement("span"); n.textContent = q.name; b.appendChild(n); row.appendChild(b);
      }
    } else {
      const refresh = () => {
        $("transferCount").textContent = `${xferPick.length} / ${XFER_MAX} picked`;
        lock.disabled = xferPick.length !== XFER_MAX; lock.classList.remove("armed");
        lock.textContent = xferPick.length === XFER_MAX ? "🔒 Lock in these 3" : `Pick ${XFER_MAX - xferPick.length} more`;
        [...grid_.children].forEach((c, i) => c.classList.toggle("picked", xferPick.includes(i)));
      };
      save.pets.forEach((q, i) => {
        const b = doc().createElement("button"); b.appendChild(thumb(q.kind, q.color, false, 4));
        const n = doc().createElement("span"); n.textContent = q.name; b.appendChild(n);
        b.onclick = () => { const at = xferPick.indexOf(i); if (at >= 0) xferPick.splice(at, 1); else if (xferPick.length < XFER_MAX) xferPick.push(i); else toast("You can only take 3. Tap one to put it back first."); sfx("pop"); refresh(); };
        grid_.appendChild(b);
      });
      if (!save.pets.length) grid_.textContent = "Your town is empty. Adopt some Blips first!";
      refresh();
    }
    openSheet("transferSheet");
  }
  function lockTransfer() {
    if (xferPick.length !== XFER_MAX) return;
    const lock = $("transferLock");
    if (!lock.classList.contains("armed")) { lock.classList.add("armed"); lock.textContent = "You can't change this later. Tap again to lock in"; return; }
    save.transfer = transferCodeFor(xferPick.map((i) => save.pets[i]));
    persist(true); sfx("coin"); openTransfer();
  }
  $("transferBtn").onclick = openTransfer;
  $("transferLock").onclick = lockTransfer;
  $("transferCopy").onclick = async () => {
    try { await navigator.clipboard.writeText(save.transfer); toast("🚀 Transfer code copied! Keep it safe. You'll paste it into Blipville 2.", 4.5); }
    catch (e) { $("transferCode").select(); toast("🚀 Here's your transfer code. Copy it and keep it safe.", 4); }
    sfx("coin");
  };

  // worlds: unlock with hearts, then visit any time
  function unlockWorld(w, btn) {
    if (save.hearts < w.cost) { toast(`${w.name} costs ${w.cost} 💖. You have ${save.hearts}. Care for your Blips to earn more!`, 4); return false; }
    if (!btn.classList.contains("armed")) { btn.classList.add("armed"); btn.textContent = `Unlock for ${w.cost} 💖? Tap again`; return false; }
    save.hearts -= w.cost; save.worlds.push(w.name); updateHearts(true); sfx("fanfare");
    visitWorld(w.name);
    const kinds = Object.keys(WORLD_OF).filter((k) => WORLD_OF[k] === w.name);
    const p = addPet(pick(kinds), { quiet: true });
    if (p) { say(p, `hi! i'm from ${w.name} ${w.icon}`, 4); burst(p, "heart", 6); }
    toast(`${w.icon} ${w.name} unlocked! Every Blip in ${w.tab} is yours to pick.`, 4.5);
    return true;
  }
  function visitWorld(name) {
    if (cave) { cave = null; $("caveLeave").hidden = true; }
    save.world = name; weather = []; persist(true); closeSheets();
    if (name) nextLegend = Math.min(nextLegend, now() + rnd(45, 90));
    const w = WORLDS.find((x) => x.name === name) || (name === "Magma Ridge" ? { name, icon: "🌋" } : null), p = pets.find((q) => q.state !== "sleep");
    if (p) say(p, w ? `welcome to ${w.name}! ${w.icon}` : "home sweet home!", 3);
  }
  function openWorlds() {
    const list = $("worldList"); list.innerHTML = "";
    const row = (icon, name, sub, label, cls, onclick) => {
      const d = document.createElement("div"); d.className = "worldRow";
      const t = document.createElement("div"); t.innerHTML = `<b>${icon} ${name}</b><small>${sub}</small>`;
      const b = document.createElement("button"); b.textContent = label; b.className = cls; b.onclick = () => onclick(b);
      d.append(t, b); list.appendChild(d);
    };
    const here = hereWorld();
    row("🏠", "Home", "your town, with the seasons", here ? "Go home" : "You're here", here ? "" : "here", () => here && visitWorld(null));
    for (const w of WORLDS) {
      const n = Object.keys(WORLD_OF).filter((k) => WORLD_OF[k] === w.name).length;
      if (w.lab) row(w.icon, w.name, "a pixel laboratory with an Experiment Bench", here === w.name ? "You're here" : "Visit", here === w.name ? "here" : "", () => { if (!save.worlds.includes(w.name)) save.worlds.push(w.name); here !== w.name && visitWorld(w.name); });
      else if (!w.cost) row(w.icon, w.name, `free! dig up its ${n} gods (${n - Object.keys(WORLD_OF).filter((k) => WORLD_OF[k] === w.name && !isUnlocked(k)).length} found)`, "🏺 Dig", "", () => openDig());
      else if (save.worlds.includes(w.name)) row(w.icon, w.name, `${n} Blips unlocked`, here === w.name ? "You're here" : "Visit", here === w.name ? "here" : "", () => here !== w.name && visitWorld(w.name));
      else row(w.icon, w.name, `unlocks ${n} Blips in ${w.tab}`, `🔒 ${w.cost} 💖`, "locked", (b) => unlockWorld(w, b));
      if (w.name === "Dino World" && save.worlds.includes(w.name)) row("🌋", "Magma Ridge", "a lava ridge inside Dino World. Something is hidden here…", here === "Magma Ridge" ? "You're here" : "Visit", here === "Magma Ridge" ? "here" : "", () => here !== "Magma Ridge" && visitWorld("Magma Ridge"));
    }
    openSheet("worldSheet");
  }
  $("worldBtn").onclick = openWorlds;

  // 🧪 Bliplabs Experiment Bench: pick a Blip, run an experiment
  const LAB_RECOLOR = 20, LAB_SERUM = 40;
  function openBench() {
    const list = $("labList"); list.innerHTML = ""; $("labMsg").textContent = pets.length ? `You have ${save.hearts} 💖` : "Bring a Blip to the lab first!";
    for (const p of pets) {
      const d = document.createElement("div"); d.className = "worldRow";
      const c = document.createElement("canvas"); c.width = 40; c.height = 40; c.style.imageRendering = "pixelated";
      try { drawGrid(c.getContext("2d"), grid(p.kind, p.color, { t: 0, pc: p.pc, pal: p.pal, face: "happy" }), 2, 4, 2); } catch (e) { /* art never blocks the bench */ }
      const t = document.createElement("div"); t.innerHTML = `<b></b><small>${p.kind}</small>`; t.firstChild.textContent = p.name || p.kind; t.style.flex = "1";
      const mk = (label, fn) => { const b = document.createElement("button"); b.textContent = label; b.onclick = () => { fn(); openBench(); }; return b; };
      d.append(c, t, mk(`🎨 Recolor ${LAB_RECOLOR}💖`, () => labRecolor(p)), mk(`💉 Serum ${LAB_SERUM}💖`, () => labSerum(p)));
      if (p.pal) d.append(mk("↺", () => { p.pal = null; persist(true); toast("↺ Back to normal colours", 2); }));
      list.appendChild(d);
    }
    { const costs = [50, 75, 100, 125];                          // 🔩 build the Night Shift crew: play the Assembly Line
      D.groups.nightShift.forEach((k, i) => {
        const built = isUnlocked(k), prevOk = i === 0 || isUnlocked(D.groups.nightShift[i - 1]), d = document.createElement("div"); d.className = "worldRow";
        const t = document.createElement("div"); t.style.flex = "1"; t.innerHTML = `<b>🔩 ${k}</b><small>${built ? "built ✓" : prevOk ? `play the Assembly Line · ${costs[i]} 💖 when it's done` : "build the one before it first"}</small>`;
        const b = document.createElement("button"); b.textContent = built ? "✓" : "🛠️ Build"; b.disabled = built || !prevOk;
        b.onclick = () => { if (save.hearts < costs[i]) { toast(`Building ${k} costs ${costs[i]} 💖`, 2.5); return; } startAssembly(k, i, costs[i]); };
        d.append(t, b); list.append(d); }); }
    if (D.kinds.Chimerix) {                                         // 🧬 Splice: Zillara + Cosmora -> Chimerix (dev cost for now)
      const zi = pets.find((q) => q.kind === "Zillara"), co = pets.find((q) => q.kind === "Cosmora"), d = document.createElement("div"); d.className = "worldRow";
      const t = document.createElement("div"); t.style.flex = "1"; t.innerHTML = `<b>🧬 Splice</b><small>Zillara + Cosmora → Chimerix. Uses up both. ${zi ? "✓" : "✗"} Zillara ${co ? "✓" : "✗"} Cosmora</small>`;
      const b = document.createElement("button"); b.textContent = `🧬 Splice ${LAB_SPLICE}💖`; b.onclick = () => { labSplice(zi, co); openBench(); };
      d.append(t, b); list.prepend(d);
    }
    openSheet("labSheet");
  }
  // 🛠️ Assembly Line: a conveyor belt brings parts. Tap the part the blueprint needs next; a wrong part short-circuits (3 lives).
  const ASM_PARTS = ["core", "leg", "arm", "head", "ears", "tail"];
  const ASM_PLANS = [["core", "leg", "leg", "head"], ["core", "leg", "leg", "head", "ears"], ["core", "leg", "leg", "arm", "arm", "head"], ["core", "leg", "leg", "arm", "arm", "head", "tail"]];
  const ASM_NAME = { core: "power core", leg: "leg", arm: "arm", head: "head", ears: "ears", tail: "tail" };
  // where each part snaps onto the endoskeleton (the 2nd leg / arm goes on the other side)
  const ASM_SOCKET = { core: [[180, 158]], leg: [[160, 214], [200, 214]], arm: [[128, 164], [232, 164]], head: [[180, 108]], ears: [[180, 84]], tail: [[222, 196]] };
  function asmPart(c, id, cx, cy, k, pal, glow) {                  // one robo part, drawn from rectangles (the same art on the belt and on the skeleton)
    const R_ = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(cx + x * k), Math.round(cy + y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); };
    const o = pal.o, b = pal.b, l = pal.l || pal.b, B = pal.B || pal.b, e = pal.e || "#ff5a5a";
    if (id === "core") { R_(-24, -22, 48, 44, o); R_(-21, -19, 42, 38, b); R_(-21, -19, 42, 5, l); R_(-21, 14, 42, 5, B); R_(-9, -8, 18, 18, o); R_(-6, -5, 12, 12, glow ? "#ffe05a" : "#ffb814"); }
    else if (id === "leg") { R_(-10, -22, 20, 36, o); R_(-8, -20, 16, 32, b); R_(-8, -20, 5, 32, l); R_(-15, 12, 30, 10, o); R_(-13, 13, 26, 7, B); }
    else if (id === "arm") { R_(-9, -26, 18, 40, o); R_(-7, -24, 14, 36, b); R_(-7, -24, 4, 36, l); R_(-9, 12, 6, 14, o); R_(3, 12, 6, 14, o); R_(-7, 13, 3, 11, B); R_(4, 13, 3, 11, B); }
    else if (id === "head") { R_(-23, -19, 46, 38, o); R_(-20, -16, 40, 32, b); R_(-20, -16, 40, 5, l); R_(-14, -8, 10, 10, "#121010"); R_(4, -8, 10, 10, "#121010"); R_(-12, -6, 6, 6, e); R_(6, -6, 6, 6, e); R_(-10, 8, 20, 4, o); }
    else if (id === "ears") { R_(-26, -9, 14, 18, o); R_(-24, -7, 10, 14, b); R_(12, -9, 14, 18, o); R_(14, -7, 10, 14, b); }
    else if (id === "tail") { R_(-12, 0, 24, 10, o); R_(-10, 2, 20, 6, b); R_(8, -18, 10, 24, o); R_(10, -16, 6, 20, b); R_(10, -22, 6, 6, l); }
  }
  function asmEndo(c) {                                              // the bare endoskeleton the parts get added onto
    const m = "#8a97a8", d = "#5a6878", j = "#c8d4e4";
    const R_ = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    R_(177, 126, 6, 70, m); for (let i = 0; i < 4; i++) R_(160, 144 + i * 10, 40, 3, d);                                   // spine + ribs
    R_(130, 140, 100, 6, m); R_(126, 138, 8, 10, j); R_(226, 138, 8, 10, j);                                              // shoulders
    R_(128, 146, 5, 46, d); R_(227, 146, 5, 46, d);                                                                          // arm rods
    R_(150, 192, 60, 6, m); R_(158, 198, 5, 36, d); R_(197, 198, 5, 36, d); R_(156, 232, 10, 4, j); R_(194, 232, 10, 4, j);   // pelvis + leg rods + feet
    R_(168, 98, 24, 20, d); R_(172, 102, 6, 6, "#10202e"); R_(182, 102, 6, 6, "#10202e"); R_(176, 118, 8, 10, m);               // bare skull + neck
    R_(214, 198, 18, 4, d);                                                                                                 // tail mount
  }
  const ASM_SKIN = (kind) => { const col = KINDS[kind].colors[0]; return { o: col.o || "#121010", b: col.b || "#888", l: col.l || col.b, B: col.B || col.b, e: col.e }; };
  let asm = null;
  function startAssembly(kind, idx, cost) {
    const plan = ASM_PLANS[Math.min(idx, ASM_PLANS.length - 1)].slice(), n = plan.length;
    asm = { kind, idx, cost, plan, done: 0, lives: 3, t: 0, belt: [], nextSpawn: 0.3, speed: 70 + idx * 22, time: 70 - idx * 5, state: "play", fx: [], last: performance.now() };
    $("asmTitle").textContent = `🛠️ Building ${kind}`; $("asmMsg").textContent = "Tap the part the glowing slot needs and it snaps onto the endoskeleton. Wrong parts short-circuit!";
    if (window.__BLIP_DEV) window.__asm = () => asm;
    openSheet("asmSheet"); requestAnimationFrame(asmLoop);
  }
  function asmLoop(now) {
    const sh = $("asmSheet"); if (!asm || sh.hidden) return;
    const dt = Math.min(0.05, (now - asm.last) / 1000); asm.last = now;
    const cv = $("asmCanvas"), c = cv.getContext("2d"), W = 360, H = 300;
    if (asm.state === "play") {
      asm.t += dt; if (asm.t > asm.time) asm.state = "lost";
      asm.nextSpawn -= dt;
      if (asm.nextSpawn <= 0) {
        asm.nextSpawn = 0.75 - asm.idx * 0.05 + Math.random() * 0.3;
        const need = asm.plan[asm.done], real = Math.random() < 0.5 || !asm.belt.some((q) => q.ch === need);
        asm.belt.push({ ch: real ? need : ASM_PARTS[Math.floor(Math.random() * ASM_PARTS.length)], x: W + 20, y: 232 + (Math.random() - 0.5) * 16, spin: Math.random() * 6 });
      }
      for (const q of asm.belt) q.x -= asm.speed * dt; asm.belt = asm.belt.filter((q) => q.x > -30);
      if (asm.done >= asm.plan.length) { asm.state = "won"; }
    }
    asm.fx = asm.fx.filter((f) => (f.life -= dt) > 0);
    // draw
    c.fillStyle = "#1d2b3a"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#27394d"; for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 1, H);
    c.font = "16px system-ui"; c.fillStyle = "#e8e4ff"; c.textAlign = "left"; c.fillText("❤".repeat(asm.lives) + "🖤".repeat(3 - asm.lives), 10, 22);
    c.fillStyle = "#33485f"; c.fillRect(110, 12, 240, 8); c.fillStyle = asm.t > asm.time * 0.8 ? "#ff6a6a" : "#5affb0"; c.fillRect(110, 12, 240 * Math.max(0, 1 - asm.t / asm.time), 8);
    // blueprint slots
    const skin = ASM_SKIN(asm.kind);
    const sw = Math.min(46, (W - 20) / asm.plan.length);
    asm.plan.forEach((ch, i) => { const x = 10 + i * sw, y = 28, on = i < asm.done, nxt = i === asm.done && asm.state === "play";
      c.fillStyle = on ? "#2a6a4a" : "#10202e"; c.fillRect(x, y, sw - 4, 36); c.strokeStyle = nxt ? `rgba(255,224,90,${0.6 + 0.4 * Math.sin(asm.t * 8)})` : "#46607a"; c.lineWidth = nxt ? 3 : 1; c.strokeRect(x, y, sw - 4, 36);
      c.globalAlpha = on || nxt ? 1 : 0.4; asmPart(c, ch, x + (sw - 4) / 2, y + 18, 0.34, skin); c.globalAlpha = 1; });
    c.font = "11px system-ui"; c.textAlign = "center"; c.fillStyle = "#9ab8c8"; if (asm.state === "play" && asm.done < asm.plan.length) c.fillText(`next: ${ASM_NAME[asm.plan[asm.done]]}`, W / 2, 78);
    // the endoskeleton, with every part added so far snapped on
    asmEndo(c);
    const used = {}; asm.plan.slice(0, asm.done).forEach((id) => { const n = used[id] = (used[id] | 0) + 1, sock = ASM_SOCKET[id][n - 1] || ASM_SOCKET[id][0]; asmPart(c, id, sock[0], sock[1], 1, skin, asm.state === "won"); });
    // conveyor
    c.fillStyle = "#3a4656"; c.fillRect(0, 254, W, 26); c.fillStyle = "#2a3441"; for (let x = -((asm.t * asm.speed) % 24); x < W; x += 24) c.fillRect(x, 254, 12, 26);
    c.fillStyle = "#6a7a8a"; c.fillRect(0, 252, W, 3);
    c.textAlign = "center";
    for (const q of asm.belt) { c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(q.x - 18, q.y + 2, 36, 36); asmPart(c, q.ch, q.x, q.y + 20, 0.55, skin); }
    for (const f of asm.fx) { c.globalAlpha = Math.max(0, f.life * 2); c.font = "22px system-ui"; c.fillText(f.t, f.x, f.y - (0.6 - f.life) * 30); c.globalAlpha = 1; }
    if (asm.state !== "play") {
      const won = asm.state === "won", y0 = won ? 244 : 100;
      c.fillStyle = "rgba(10,14,22,0.82)"; c.fillRect(0, y0, W, won ? 50 : 110); c.fillStyle = "#fff"; c.font = "bold 20px system-ui";
      c.fillText(won ? `${asm.kind} is online! 🤖` : asm.lives <= 0 ? "Short circuit! ⚡" : "Out of time! ⏰", W / 2, y0 + (won ? 22 : 40));
      c.font = "13px system-ui"; c.fillStyle = "#c8d8e8"; c.fillText(won ? "tap to take it to town" : "tap to try again", W / 2, y0 + (won ? 38 : 70));
    }
    requestAnimationFrame(asmLoop);
  }
  $("asmCanvas").addEventListener("pointerdown", (e) => {
    if (!asm) return; const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) * 360 / r.width, y = (e.clientY - r.top) * 300 / r.height;
    if (asm.state === "won") { finishAssembly(); return; }
    if (asm.state === "lost") { startAssembly(asm.kind, asm.idx, asm.cost); return; }
    const hit = asm.belt.find((q) => Math.abs(q.x - x) < 24 && Math.abs(q.y + 14 - y) < 30); if (!hit) return;
    asm.belt = asm.belt.filter((q) => q !== hit);
    if (hit.ch === asm.plan[asm.done]) { asm.fx.push({ t: "✔️", x: hit.x, y: 230, life: 0.6 }); asm.done++; sfx("coin"); }
    else { asm.lives--; asm.fx.push({ t: "⚡", x: hit.x, y: 230, life: 0.6 }); sfx("pop"); if (asm.lives <= 0) asm.state = "lost"; }
  });
  function finishAssembly() {
    const k = asm.kind, cost = asm.cost; asm = null;
    if (isUnlocked(k)) { openBench(); return; }
    if (save.hearts < cost) { toast(`It's done, but the parts cost ${cost} 💖. Come back with more hearts!`, 4); openBench(); return; }
    save.hearts -= cost; updateHearts(true); (save.robosBuilt = save.robosBuilt || []).push(k); const p = addPet(k, { quiet: true }); persist(true); sfx("fanfare");
    if (p) { say(p, "*whirr* ...i'm online! hi!!", 4); burst(p, "heart", 8); } toast(`🔩 ${k} built!`, 3); openBench();
  }
  const LAB_SPLICE = 500;
  function labSplice(zi, co) {
    if (!zi || !co) { toast("You need a Zillara and a Cosmora in town for the Splice.", 3); return; }
    if (save.hearts < LAB_SPLICE) { toast(`The Splice costs ${LAB_SPLICE} 💖`, 2.5); return; }
    save.hearts -= LAB_SPLICE; updateHearts(true);
    pets.splice(pets.indexOf(zi), 1); pets.splice(pets.indexOf(co), 1); tidyCookies();
    const p = addPet("Chimerix", { quiet: true }); persist(true); sfx("fanfare");
    if (p) { say(p, "we are... one. 🧬", 4); burst(p, "heart", 10); }
    toast("🧬 Splice complete! Say hello to Chimerix!", 4); closeSheets();
  }
  function labRecolor(p) {                                         // a one-off colour: every colour on the Blip shifts to a new hue
    if (save.hearts < LAB_RECOLOR) { toast(`Recolouring costs ${LAB_RECOLOR} 💖`, 2.5); return; }
    const base = KINDS[p.kind].colors[p.color % KINDS[p.kind].colors.length], keys = Object.keys(base).filter((k) => k.length === 1 && /^#[0-9a-f]{6}$/i.test(base[k]));
    const shift = 40 + Math.floor(Math.random() * 280), n = {};
    for (const k of keys) { const [h, sa, l] = hexToHsl(base[k]); n[k] = hslToHex(h + shift, sa, l); }
    save.hearts -= LAB_RECOLOR; updateHearts(true); p.pal = n; persist(true); sfx("fanfare"); burst(p, "heart", 6); say(p, "whoa, do I look different?!", 3); toast("🎨 Recolor complete!", 2);
  }
  function labSerum(p) {                                          // friendship serum: +25 bond, once per Blip per day
    const day = todayStr(); if (p.labDay === day) { toast("This Blip already had its serum today 💉", 2.5); return; }
    if (save.hearts < LAB_SERUM) { toast(`The serum costs ${LAB_SERUM} 💖`, 2.5); return; }
    save.hearts -= LAB_SERUM; updateHearts(true); p.labDay = day; p.bond = (p.bond || 0) + 25; persist(true); sfx("fanfare"); burst(p, "heart", 8); say(p, "i feel closer to you already! 💞", 3); toast("💉 +25 friendship", 2);
  }
  window.addEventListener("bliplabs-bench", openBench);

  // 🏺 Dig Site: one hidden god per board, hot/cold hints, a few heart treasures, free new boards
  let dig = null;
  const digHint = (d) => (d === 1 ? ["🔥", "HOT!"] : d === 2 ? ["☀️", "warm"] : d === 3 ? ["🌤️", "lukewarm"] : ["❄️", "cold"]);
  function newDig() {
    const left = [...EGYPT].filter((k) => !isUnlocked(k));
    const cells = []; for (let y = 0; y < DIG.rows; y++) for (let x = 0; x < DIG.cols; x++) cells.push([x, y]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    dig = { god: left.length ? pick(left) : null, at: cells[0], treasure: new Set(cells.slice(1, 1 + DIG.treasures).map((c) => c.join())), dug: {}, tries: DIG.tries, over: false };
    $("digMsg").textContent = dig.god ? `A god is hiding in the sand! ${DIG.tries} digs. Every dig tells you how close you are.` : "You've found every god! 🏆 Dig for treasure anyway.";
    drawDig();
  }
  function drawDig() {
    const g = $("digGrid"); g.innerHTML = ""; g.style.gridTemplateColumns = `repeat(${DIG.cols}, 1fr)`;
    for (let y = 0; y < DIG.rows; y++) for (let x = 0; x < DIG.cols; x++) {
      const b = document.createElement("button"), got = dig.dug[x + "," + y];
      if (got) b.classList.add("dug");
      if (got === "god") { const c = document.createElement("canvas"); c.width = 64; c.height = 52; drawGrid(c.getContext("2d"), grid(dig.god, 0, { t: 0, face: "happy" }), 0, 0, 4); b.appendChild(c); }
      else if (got) b.textContent = got;
      b.onclick = () => digAt(x, y);
      g.appendChild(b);
    }
    $("digNew").textContent = `New dig site · ⛏️ ${dig.tries} digs left`;
  }
  function digAt(x, y) {
    const key = x + "," + y;
    if (dig.over || dig.dug[key]) return;
    dig.tries--;
    if (dig.god && x === dig.at[0] && y === dig.at[1]) {
      dig.dug[key] = "god"; dig.over = true; save.gods.push(dig.god); persist(true); sfx("fanfare"); vibrate([30, 40, 30]);
      $("digMsg").textContent = `You dug up ${dig.god}! 🏺✨ They're joining your town.`;
      const p = addPet(dig.god, { quiet: true }); if (p) say(p, "i'm free! thank you! 🏺", 4);
      checkTrophies();
    } else if (dig.treasure.has(key)) {
      dig.dug[key] = "💖"; save.hearts += DIG.hearts; updateHearts(true); $("digMsg").textContent = `Treasure! +${DIG.hearts} 💖`;
    } else {
      const d = dig.god ? Math.abs(x - dig.at[0]) + Math.abs(y - dig.at[1]) : 9, [icon, word] = digHint(d);
      dig.dug[key] = icon; $("digMsg").textContent = dig.god ? `${word}…` : "just sand…";
    }
    if (!dig.over && dig.tries <= 0) {
      dig.over = true;
      if (dig.god) { dig.dug[dig.at.join()] = "👣"; $("digMsg").textContent = "Out of digs! The god slipped away (they were where the 👣 are). Try a new dig site!"; }
    }
    drawDig();
  }
  function openDig() {
    if (hereWorld() !== "Egypt World") visitWorld("Egypt World");
    if (!dig || dig.over) newDig(); else drawDig();
    openSheet("digSheet");
  }
  $("digNew").onclick = newDig;

  // eggs
  const EGG = ["....oooo....", "...oeeeeo...", "..oeesseeo..", ".oeeeeeeseo.", ".oeseeeeeeo.", "oeeeeeeeeseo",
               "oeeesseeeeeo", "oeeeeeeeeeeo", "oeseeeeeesso", ".oeeeeeeeeo.", "..oeeeeeeo..", "...oooooo..."];
  function openEgg() {
    const left = D.groups.rare.filter((k) => !save.hatched.includes(k));
    if (!left.length) { toast("You've hatched every rare Blip! 🏆"); return; }
    if (save.hearts < EGG_COST) {
      toast(`A Mystery Egg costs ${EGG_COST} 💖. You have ${save.hearts}. Pet, feed and nap your Blips to earn more!`, 4.5);
      return;
    }
    const weights = left.map((k) => (k === "Golden Blip" ? 0.25 : 1));
    let r = Math.random() * weights.reduce((a, b) => a + b, 0), kind = left[0];
    for (let i = 0; i < left.length; i++) { r -= weights[i]; if (r <= 0) { kind = left[i]; break; } }
    save.hearts -= EGG_COST; save.hatched.push(kind); persist(true); updateHearts(true);
    const ec = $("eggCanvas"), c = ec.getContext("2d"), t0 = now(); let cracked = false;
    $("eggText").textContent = "✨ something is hatching… ✨"; $("eggSub").textContent = "";
    const done = $("eggDone"); done.disabled = true; done.textContent = "Hatching…";
    openSheet("eggSheet");
    (function anim() {
      if ($("eggSheet").hidden) return;
      const t = now() - t0;
      c.clearRect(0, 0, 280, 220); c.imageSmoothingEnabled = false;
      if (t < 2.6) {
        const wob = Math.sin(t * (6 + t * 6)) * Math.min(10, 2 + t * 4);
        EGG.forEach((row, y) => [...row].forEach((ch, x) => {
          if (ch === ".") return; c.fillStyle = { o: "#3a2a4a", e: "#fff4dc", s: "#ff9fd0" }[ch];
          c.fillRect(140 - 48 + wob + x * 8, 110 - 56 + y * 8, 8, 8);
        }));
        if (t > 1.2 && !cracked) { cracked = true; sfx("crack"); }
        if (t > 1.2) {
          const pts = [[-30, -8], [-14, -18], [0, -6], [16, -20], [30, -8]].slice(0, Math.min(5, 2 + Math.floor((t - 1.2) * 3)));
          c.strokeStyle = "#3a2a4a"; c.lineWidth = 3; c.beginPath();
          pts.forEach(([x, y], i) => (i ? c.lineTo : c.moveTo).call(c, 140 + x + wob, 110 + y)); c.stroke();
        }
        if (t > 0.3 && Math.floor(t * 8) % 4 === 0) vibrate(8);
      } else {
        if (t < 2.85) { c.fillStyle = "#fff"; c.fillRect(0, 0, 280, 220); }
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI / 6 + t, rr = 86 + 8 * Math.sin(t * 4 + i);
          c.fillStyle = ["#ffd23a", "#ff9fd0", "#9ad8ff"][i % 3]; c.fillRect(140 + Math.cos(a) * rr - 3, 104 + Math.sin(a) * rr * 0.7 - 3, 6, 6);
        }
        drawGrid(c, grid(kind, 0, { t: 0, face: "happy" }), 140 - 48, 104 - 39, 6);
        if (done.disabled) {
          done.disabled = false; done.textContent = "Yay! Bring it to town 🐾"; vibrate([30, 40, 30]); sfx("fanfare");
          $("eggText").textContent = `You hatched a ${kind}!`;
          $("eggSub").textContent = `Rare Blips found: ${save.hatched.length}/${D.groups.rare.length}`;
          done.onclick = () => {
            closeSheets();
            if (pets.length >= maxPets()) { toast(`${kind} is waiting in your 📖 Zoo (town is full).`); return; }
            const p = addPet(kind, { quiet: true }); if (p) say(p, "i'm new here! hi!! ✨", 4);
          };
        }
      }
      view.requestAnimationFrame(anim);
    })();
  }

  // share a picture of the town
  async function share() {
    const shot = document.createElement("canvas"); shot.width = cv.width; shot.height = cv.height;
    const c = shot.getContext("2d"); c.drawImage(cv, 0, 0);
    c.font = `800 ${Math.round(16 * DPR)}px sans-serif`; c.fillStyle = "rgba(255,255,255,.9)"; c.textAlign = "left";
    c.fillText("🏘️ Blipville", 14 * DPR, (GROUND + 30) * DPR);
    const blob = await new Promise((r) => shot.toBlob(r, "image/png"));
    const file = new File([blob], "my-blipville.png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "My Blipville" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = doc().createElement("a"); a.href = URL.createObjectURL(blob); a.download = "my-blipville.png";
    doc().body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("📸 Saved a picture of your town!");
  }

  let nextFeed = 0;
  $("feedBtn").onclick = () => {
    const awake = pets.filter((p) => p.state !== "held");
    if (!awake.length) return;
    const t = now();
    if (t < nextFeed) { toast(`🍪 The cookie jar needs a moment… (${Math.ceil(nextFeed - t)} s)`, 1.5); return; }
    const p = awake.reduce((a, b) => (b.hunger > a.hunger ? b : a));
    if (p.hunger < 25) { toast("Everyone's full! 🍪 Try again in a few minutes. (Full Blips don't give hearts.)", 3); return; }
    nextFeed = t + 8;
    feed(p); toast(`🍪 Fed ${p.name}!`, 1.8);
  };
  $("friendBtn").onclick = () => {
    const pool = D.groups.critters.concat(D.groups.animals, ...(D.groups.tabs || []).map(([, ks]) => ks)).filter(isUnlocked);
    const evPool = eventOn() ? EVENT.kinds.filter(isUnlocked) : [];            // while an event is on, half of the new friends are its Blips
    addPet(pick(evPool.length && Math.random() < 0.5 ? evPool : pool), { x: rnd(40, W - 40) });
  };
  $("eggBtn").onclick = openEgg;
  $("collectionBtn").onclick = () => openZoo(null);
  $("trophyBtn").onclick = () => openTrophies();
  // ------------------------------------------------------------------ Cookie Catch 🍪 (the same rules as the desktop app)
  const CC = D.cookieCatch || { seconds: 45, lives: 3, maxHearts: 25, cookie: [], kinds: {} };
  let catchGame = null;
  function ccCookie(c, x, y, kind, s = 3) {
    const pal = CC.kinds[kind];
    CC.cookie.forEach((row, r) => [...row].forEach((ch, i) => { if (ch !== ".") { c.fillStyle = pal[ch]; c.fillRect(x + (i - 4) * s, y + (r - 3) * s, s, s); } }));
  }
  function openCatch(p) {
    closeSheets(); openSheet("catchSheet");
    catchGame = { pet: p, kind: p.kind, color: p.color, running: false, x: 180, aim: null };
    ccTitle();
  }
  function ccTitle(result) {
    const g = catchGame, cv = $("catchCanvas"), c = cv.getContext("2d"), W = cv.width, H = cv.height;
    c.fillStyle = "#1d1a2e"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a3360"; c.fillRect(0, H - 24, W, 24);
    c.textAlign = "center"; c.fillStyle = "#ffd23a"; c.font = "800 22px " + FONT; c.fillText("🍪 Cookie Catch", W / 2, 50);
    ccCookie(c, W / 2 - 60, 100, "cookie", 4); ccCookie(c, W / 2, 100, "golden", 4); ccCookie(c, W / 2 + 60, 100, "burnt", 4);
    c.font = "800 11px " + FONT; c.fillStyle = "#fff"; c.fillText("+1", W / 2 - 60, 134); c.fillStyle = "#ffd23a"; c.fillText("+5", W / 2, 134);
    c.fillStyle = "#ff5a7a"; c.fillText("ouch!", W / 2 + 60, 134);
    c.fillStyle = "#e8e4ff"; c.font = "600 12px " + FONT;
    c.fillText(`Drag ${g.pet.name} (or use ← →) to catch cookies.`, W / 2, 158); c.fillText(`Burnt ones cost a heart. ${CC.seconds} seconds!`, W / 2, 175);
    if (result) { c.fillStyle = "#9ad8a8"; c.font = "800 13px " + FONT; c.fillText(result, W / 2, 202); }
    const best = stat("catch_best"); if (best) { c.fillStyle = "#c8c0e8"; c.font = "600 11px " + FONT; c.fillText(`Best: ${best}`, W / 2, 220); }
    c.fillStyle = "#fff"; c.font = "800 14px " + FONT; c.fillText(`Tap to play${result ? " again" : ""}`, W / 2, 239);
    drawGrid(c, grid(g.kind, g.color, { t: 0, face: "happy" }), W / 2 - 32, H - 24 - 52, 4);
  }
  function ccStart() {
    const g = catchGame, t = now();
    Object.assign(g, { running: true, score: 0, lives: CC.lives, items: [], t0: t, last: t, nextDrop: t + 0.6, pops: [] });
    sfx("boop"); requestAnimationFrame(ccStep);
  }
  function ccStep() {
    const g = catchGame; if (!g || !g.running) return;
    if ($("catchSheet").hidden) { g.running = false; return; }
    const cv = $("catchCanvas"), c = cv.getContext("2d"), W = cv.width, H = cv.height, t = now();
    const dt = Math.min(0.05, t - g.last); g.last = t;
    const left = CC.seconds - (t - g.t0);
    if (left <= 0 || g.lives <= 0) { ccFinish(); return; }
    if (g.aim !== null) g.x += (clamp(g.aim, 24, W - 24) - g.x) * Math.min(1, dt * 14);
    const speed = 110 + (t - g.t0) * 4;
    if (t >= g.nextDrop) {
      const r = Math.random(), kind = r < 0.06 ? "golden" : r < 0.30 ? "burnt" : "cookie";
      g.items.push({ kind, x: rnd(18, W - 18), y: 30, v: speed * rnd(0.85, 1.2) });
      g.nextDrop = t + Math.max(0.3, 0.75 - (t - g.t0) * 0.01);
    }
    const top = H - 24 - 52;
    for (const it of [...g.items]) {
      it.y += it.v * dt;
      if (it.y >= top - 8 && it.y <= top + 20 && Math.abs(it.x - g.x) < 28) {
        g.items.splice(g.items.indexOf(it), 1);
        if (it.kind === "burnt") { g.lives--; sfx("thud"); vibrate(30); g.pops.push([it.x, top, "ouch!", "#ff5a7a", t]); }
        else { const pts = CC.kinds[it.kind].points; g.score += pts; sfx(it.kind === "golden" ? "coin" : "pop"); g.pops.push([it.x, top, `+${pts}`, pts > 1 ? "#ffd23a" : "#fff", t]); }
      } else if (it.y > H + 10) g.items.splice(g.items.indexOf(it), 1);
    }
    c.fillStyle = "#1d1a2e"; c.fillRect(0, 0, W, H); c.fillStyle = "#3a3360"; c.fillRect(0, H - 24, W, 24);
    c.font = "800 15px " + FONT; c.textAlign = "left"; c.fillStyle = "#ffd23a"; c.fillText(`🍪 ${g.score}`, 10, 22);
    c.textAlign = "center"; c.fillText("💖".repeat(g.lives) + "🖤".repeat(CC.lives - g.lives), W / 2, 22);
    c.textAlign = "right"; c.fillStyle = "#fff"; c.fillText(`⏱ ${Math.ceil(left)}`, W - 10, 22);
    for (const it of g.items) ccCookie(c, it.x, it.y, it.kind);
    drawGrid(c, grid(g.kind, g.color, { t, face: "happy" }), g.x - 32, top, 4);
    c.textAlign = "center"; c.font = "800 13px " + FONT;
    g.pops = g.pops.filter((q) => t - q[4] < 0.7);
    for (const q of g.pops) { c.fillStyle = q[3]; c.fillText(q[2], q[0], q[1] - 16 - (t - q[4]) * 40); }
    requestAnimationFrame(ccStep);
  }
  function ccFinish() {
    const g = catchGame; g.running = false;
    const p = pets.includes(g.pet) ? g.pet : null, hearts = Math.min(CC.maxHearts, Math.floor(g.score / 3));
    if (hearts) reward(p, hearts);
    const spiky = EVENT.kinds.includes(AWAKEN_BASE[g.kind] || g.kind), pts = spiky ? Math.min(10, Math.floor(g.score / 5)) : 0;
    if (pts && p) eventPoint(p, pts);
    if (p) bondUp(p, "catch");
    questTick("catch", g.score);
    const best = g.score > stat("catch_best"); if (best) save.stats.catch_best = g.score;
    persist(true); sfx(best ? "fanfare" : "pop");
    ccTitle(`You caught ${g.score}! +${hearts} 💖${pts ? ` +${pts} ${EVENT.icon}` : ""}${best ? "  🏆 New best!" : ""}`);
  }
  {
    const cv = $("catchCanvas");
    const aimAt = (e) => { if (!catchGame) return; const r = cv.getBoundingClientRect(); catchGame.aim = (e.clientX - r.left) * (cv.width / r.width); };
    cv.addEventListener("pointerdown", (e) => { if (catchGame && !catchGame.running) ccStart(); aimAt(e); });
    cv.addEventListener("pointermove", aimAt);
    document.addEventListener("keydown", (e) => {
      if (!catchGame || $("catchSheet").hidden) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { catchGame.aim = null; catchGame.x = clamp(catchGame.x + (e.key === "ArrowLeft" ? -24 : 24), 24, cv.width - 24); e.preventDefault(); }
      if (e.key === " " && !catchGame.running) { ccStart(); e.preventDefault(); }
    });
  }
  $("sheetCatch").onclick = () => sheetPet && openCatch(sheetPet);
  // ------------------------------------------------------------------ 💬 chats: pick ready-made lines, the Blip answers (blip.pyw CHATS)
  const CHATS = D.chats || {};
  const chatTree = (p) => CHATS[AWAKEN_BASE[p.kind] || p.kind] || D.chatDefault;       // everyone can chat; some have their own
  function chatText(p, text) {                    // fill in the {blanks} for this Blip, right now (same as blip.pyw)
    const k = KINDS[p.kind];
    if (text.includes("{mood}")) text = text.replace("{mood}", p.hunger > 70 ? "honestly? kinda hungry… *tummy rumbles*" : p.energy < 30 ? "sleepy… *yawn*"
      : bondLevel(p.bond || 0) >= 3 ? "the best! hanging out with you is my favorite" : "pretty good! thanks for asking :)");
    if (text.includes("{cute}")) text = text.replace("{cute}", pick(k.pet_lines || ["*happy wiggle* you think so?!", "aww, stop it! (don't stop)", "*blushes* hehe"]));
    if (text.includes("{snack}")) text = text.replace("{snack}", p.hunger > 40 ? "ooh, yes please! *hungry eyes*" : "i'm pretty full… but i'd never say no to a cookie");
    if (text.includes("{line}")) text = text.replace("{line}", pick(linesFor(p)));
    return text.replaceAll("{name}", p.name).replaceAll("{kind}", p.kind);
  }
  let chatPet = null;
  function openChat(p) {
    if (!chatTree(p)) return;
    chatPet = p; closeSheets(); openSheet("chatSheet");
    $("chatWho").textContent = `💬 ${p.name} (${p.kind})`;
    chatShow("start");
  }
  function chatShow(node) {
    const p = chatPet, tree = p && chatTree(p);
    if (!tree || node === "end" || !tree[node]) { chatEnd(); return; }
    const n = tree[node], text = chatText(p, n.say);
    if (n.blush) p.blushUntil = now() + 2.5;
    $("chatLine").textContent = text; say(p, text, 4); setFace(p, "happy", 1.2); sfx("boop"); drawChatFace(p);
    if (n.action === "feed") feed(p);              // a real cookie
    const box = $("chatOpts"); box.innerHTML = "";
    for (const [text, nxt] of n.options) { const b = document.createElement("button"); b.textContent = `➜ ${text}`; b.onclick = () => chatShow(nxt); box.appendChild(b); }
  }
  function scale2x(g) {                          // smooth pixel-art upscale (EPX), same as blip.pyw
    const h = g.length, w = g[0].length, out = Array.from({ length: h * 2 }, () => Array(w * 2).fill(null));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const P = g[y][x], A = y ? g[y - 1][x] : P, B = x < w - 1 ? g[y][x + 1] : P, C = x ? g[y][x - 1] : P, Dn = y < h - 1 ? g[y + 1][x] : P;
      out[2 * y][2 * x] = C === A && C !== Dn && A !== B ? C : P; out[2 * y][2 * x + 1] = A === B && A !== C && B !== Dn ? A : P;
      out[2 * y + 1][2 * x] = Dn === C && Dn !== B && C !== A ? C : P; out[2 * y + 1][2 * x + 1] = B === Dn && B !== A && Dn !== C ? B : P;
    }
    return out;
  }
  function drawChatFace(p) {                     // 💬 a hand-drawn half-torso portrait if the Blip has one, else its sprite upscaled
    const cv = $("chatPortrait"), c = cv.getContext("2d"), k = KINDS[p.kind], t = now(), blushing = t < (p.blushUntil || 0);
    const pal = Object.assign({}, k.colors[p.color % k.colors.length], k.extra || {});
    let g;
    if (k.portrait && !pal.art && !plushNow(p.kind)) {
      if (!pal.b) pal.b = pal.s || pal.o;            // "*" shines are a light version of the plating
      if (!pal.h) pal.h = pal.s || pal.o;            // "h" helmet pieces match the plating (and don't blush)
      const bpal = blushing && k.blush ? Object.assign({}, pal, k.blush.pal) : pal, [r0, r1] = k.portrait.rows;
      g = k.portrait.art.map((row, y) => [...row].map((ch) => (ch === "." ? null : pxColor(blushing && y >= r0 && y <= r1 ? bpal : pal, ch))));
    } else g = scale2x(grid(p.kind, p.color, { t, face: "happy", blush: blushing, od: AWAKEN_BASE[p.kind] ? p.od : 0, sin: p.sin, sin2: p.sin2 }));
    c.clearRect(0, 0, cv.width, cv.height);
    const s = Math.min(Math.floor(cv.width / g[0].length), Math.floor(cv.height / g.length)), x0 = (cv.width - g[0].length * s) / 2, y0 = cv.height - g.length * s;
    g.forEach((row, y) => row.forEach((col, x) => { if (col) { c.fillStyle = col; c.fillRect(x0 + x * s, y0 + y * s, s, s); } }));
    if (blushing) setTimeout(() => { if (chatPet === p) drawChatFace(p); }, 2600);     // cool back down
  }
  function chatEnd() {
    const p = chatPet; chatPet = null; closeSheets();
    if (p && pets.includes(p) && now() - (p.lastChat || -999) > 120) { p.lastChat = now(); bondUp(p, "chat"); persist(); }
  }
  $("sheetChat").onclick = () => sheetPet && openChat(sheetPet);
  // ------------------------------------------------------------------ 🧸 Bad Dreams: fend one off for 5 seconds (same rules as blip.pyw)
  let dreamGame = null, dreamRest = 0;
  const DREAM_HOW = { "Bad Dream Bear": "It's slow… but it never stops.", "Bad Dream Bunny": "It hops! Don't lose it.",
                      "Bad Dream Hen": "It zigzags side to side.", "Bad Dream Fox": "It's FAST. Stay on it!", "Bad Dream Hare": "It winds up… then dashes!" };
  const BEAM = 40;
  const dreamArt = {};
  function dreamCanvas(kind, eyesOnly) {          // the big 32 x 30 art, drawn once into a little canvas
    const key = kind + (eyesOnly ? "!" : "");
    if (dreamArt[key]) return dreamArt[key];
    const a = D.badDreams[kind], k = KINDS[kind], pal = { n: "#1a1024", u: "#1a1024", z: "#c8ccd8", g: "#ffd23a", l: "#f4ece0", ...k.colors[0] };
    const mix = (x, y, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(x.slice(i, i + 2), 16) * (1 - f) + parseInt(y.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
    Object.assign(pal, { c: pal.t || "#f0e4c8", h: "#ffffff", "%": mix(pal.b, pal.e, 0.45) });
    const cv = document.createElement("canvas"); cv.width = 32; cv.height = 30; const c = cv.getContext("2d");
    a.big.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== "." && (!eyesOnly || "eh%".includes(ch))) { c.fillStyle = pxColor(pal, ch); c.fillRect(x, y, 1, 1); } }));
    return (dreamArt[key] = cv);
  }
  function badDreamRewrite(pm) {
    const t = now();
    if (dreamGame && (dreamGame.pending || !$("dreamSheet").hidden)) return;
    if (t < dreamRest) { say(pm, `*the strings are tangled…* (try again in ${Math.ceil(dreamRest - t)}s)`, 2.5); return; }
    if (!save.badDreams.includes("Bad Dream Puppet Master")) {
      save.badDreams.push("Bad Dream Puppet Master"); pm.kind = "Bad Dream Puppet Master"; pm.color = 0; pm.plushMode = plushNow(pm.kind);
      dreamBurst(pm, false); say(pm, "*snip* …the strings go both ways now 🎭", 3); persist(true);
    }
    const left = DREAM_ROBOS.filter((k) => !save.badDreams.includes(k));
    if (!left.length) { say(pm, "all my Bad Dreams are yours… sweet dreams 🧸", 3); return; }
    const inTown = left.filter((k) => pets.some((p) => p.kind === D.badDreams[k].robo)), kind = pick(inTown.length ? inTown : left);
    for (const p of pets) if (p.kind === D.badDreams[kind].robo) say(p, "*whirr… rrrip… stitches?*", 2.5);
    dreamRest = t + 30; dreamGame = { pending: true };
    setTimeout(() => openDream(kind), 1400);
  }
  function openDream(kind) {
    closeSheets(); openSheet("dreamSheet");
    const cv = $("dreamCanvas");
    dreamGame = { kind, robo: D.badDreams[kind].robo, state: "intro", t0: now(), last: now(), z: 0.25, lit: false, x: cv.width / 2, y: cv.height / 2 + 14,
                  mx: cv.width / 2, my: cv.height / 2, goal: [cv.width / 2, cv.height / 2 + 14], nextMove: 0, wind: 0 };
    sfx("boing"); vibrate(60); requestAnimationFrame(dreamStep);
  }
  const dreamScale = (g) => 2 + g.z * 4;
  function dreamStep() {
    const g = dreamGame; if (!g || g.pending) return;
    const cv = $("dreamCanvas");
    if ($("dreamSheet").hidden) { dreamGame = null; return; }
    const t = now(), dt = Math.min(0.05, t - g.last); g.last = t;
    if (g.state === "intro" && t - g.t0 > 2.2) { g.state = "play"; g.t0 = t; }
    if (g.state === "play") dreamUpdate(g, cv, t - g.t0, dt);
    dreamDraw(g, cv, t);
    if (g.state === "intro" || g.state === "play") requestAnimationFrame(dreamStep);
  }
  function dreamUpdate(g, cv, t, dt) {          // 🔦 keep it in the beam: lit it backs off, in the dark it creeps closer
    const W = cv.width, H = cv.height, spot = () => [rnd(50, W - 50), rnd(70, H - 56)];
    let speed = 0;
    if (g.kind === "Bad Dream Bear") { if (t >= g.nextMove) { g.goal = spot(); g.nextMove = t + 1.6; } speed = 50; }
    else if (g.kind === "Bad Dream Bunny") { if (t >= g.nextMove) { g.goal = spot(); g.nextMove = t + rnd(0.75, 1.05); sfx("boop"); } speed = 650; }
    else if (g.kind === "Bad Dream Hen") { g.goal = [W / 2 + Math.sin(t * 2.4) * (W / 2 - 70), H / 2 + 14 + Math.sin(t * 4.8) * 50]; speed = 290; }
    else if (g.kind === "Bad Dream Fox") { if (t >= g.nextMove) { g.goal = spot(); g.nextMove = t + rnd(0.45, 0.65); } speed = 275; }
    else { g.wind += dt / 1.1; if (g.wind >= 1) { g.wind = 0; g.goal = spot(); sfx("whoosh"); } if (Math.hypot(g.goal[0] - g.x, g.goal[1] - g.y) > 2) speed = 470; }
    const d = Math.hypot(g.goal[0] - g.x, g.goal[1] - g.y);
    if (d > 0.5) { const f = Math.min(1, speed * dt / d); g.x += (g.goal[0] - g.x) * f; g.y += (g.goal[1] - g.y) * f; }
    g.lit = Math.hypot(g.mx - g.x, g.my - g.y) < BEAM + 3 * dreamScale(g);
    g.z = g.lit ? Math.max(0.1, g.z - 0.25 * dt) : g.z + 0.38 * dt;
    if (g.z >= 1) { g.state = "lost"; sfx("boing"); vibrate(200); }
    else if (t >= 5) {
      g.state = "won";
      if (!save.badDreams.includes(g.kind)) save.badDreams.push(g.kind);
      const shadow = `${g.robo}:Shadow`; save.skins = save.skins || [];
      if (KINDS[g.robo].colors.some((c) => c.name === "Shadow") && !save.skins.includes(shadow)) save.skins.push(shadow);
      reward(null, 15); sfx("fanfare"); vibrate([30, 40, 30]);
      const np = addPet(g.kind, { quiet: true }); if (np) say(np, "…okay. you can keep me. 🧸", 4);
      persist(true); checkTrophies();
    }
  }
  function dreamDraw(g, cv, now_) {
    const c = cv.getContext("2d"), W = cv.width, H = cv.height, name = g.kind.replace("Bad Dream ", "");
    c.imageSmoothingEnabled = false;
    const sprite = (cx, cy, s, eyesOnly) => c.drawImage(dreamCanvas(g.kind, eyesOnly), Math.round(cx - 16 * s), Math.round(cy - 15 * s), 32 * s, 30 * s);
    const text = (str, x, y, size, color, align = "center") => { c.font = `800 ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle"; c.fillText(str, x, y); };
    const beam = () => { c.fillStyle = "#1e1a24"; c.beginPath(); c.arc(g.mx, g.my, BEAM + 10, 0, Math.PI * 2); c.fill(); c.fillStyle = "#3a3424"; c.beginPath(); c.arc(g.mx, g.my, BEAM, 0, Math.PI * 2); c.fill(); };
    c.fillStyle = "#0c0b14"; c.fillRect(0, 0, W, H);
    if (g.state === "intro") {
      beam(); text("🎭 The strings go taut…", W / 2, 30, 15, "#c8a0d8"); text(`The Puppet Master rewrote ${g.robo}!`, W / 2, 54, 11.5, "#e8e4ff");
      sprite(g.x, g.y, dreamScale(g), Math.floor(now_ * 4) % 2 === 0);
      text("🔦 Keep it in your light for 5 seconds!", W / 2, H - 30, 12, "#ffd23a"); text(DREAM_HOW[g.kind] + " (drag your finger or mouse)", W / 2, H - 11, 9.5, "#9a94c0"); return;
    }
    if (g.state === "won" || g.state === "lost") {
      const won = g.state === "won"; c.fillStyle = won ? "#1a1630" : "#14081a"; c.fillRect(0, 0, W, H);
      sprite(W / 2, won ? H - 80 : H / 2 + 40, won ? 3 : 5);
      c.fillStyle = won ? "#1a1630" : "#14081a"; c.fillRect(0, 0, W, 96);
      if (won) { text(`You kept the Bad Dream ${name}! 🧸`, W / 2, 26, 15, "#ffd23a"); text(`+15 💖 · ${g.robo}'s Shadow color unlocked`, W / 2, 52, 10.5, "#e8e4ff"); text("(it's a plushie until midnight)", W / 2, 74, 10, "#9a94c0"); }
      else { text("GOTCHA! 🧸", W / 2, 28, 20, "#ff4a6a"); text(`The Bad Dream ${name} gave you a big stuffed hug.`, W / 2, 56, 10.5, "#e8e4ff"); text("Tap a Puppet Master 5 times to try again (after a little rest).", W / 2, 78, 9.5, "#9a94c0"); }
      return;
    }
    const t = now_ - g.t0;
    beam(); sprite(g.x, g.y, dreamScale(g), !g.lit);
    if (g.kind === "Bad Dream Hare" && g.wind > 0.6) text("*tick tick tick*", g.x, g.y - 18 * dreamScale(g), 10, "#d8b04a");
    c.fillStyle = "#08070e"; c.fillRect(0, 0, W, 26);
    text(`🔦 KEEP IT IN THE LIGHT  ${Math.max(0, 5 - t).toFixed(1)}s`, 8, 13, 11, "#e8e4ff", "left");
    c.fillStyle = "#3a3360"; c.fillRect(W - 94, 6, 86, 14); c.fillStyle = "#101018"; c.fillRect(W - 92, 8, 82, 10);
    c.fillStyle = "#ff4a6a"; c.fillRect(W - 92, 8, 82 * Math.min(1, g.z), 10);
  }
  {
    const cv = $("dreamCanvas");
    const aim = (e) => { const g = dreamGame; if (!g || g.pending) return; const r = cv.getBoundingClientRect(); g.mx = (e.clientX - r.left) * (cv.width / r.width); g.my = (e.clientY - r.top) * (cv.height / r.height); };
    cv.addEventListener("pointermove", aim); cv.addEventListener("pointerdown", aim);
  }
  // ⭐ secret codes (creator code; early access codes work here too) and the creator's dev sheet
  const RIVAL_CODES = {"ff1c6169190dda01abb759379fb70c81b007083542dfdc3f86861b900fdb8b3c": ["Fox", "Rae's Fox"], "5cc059d75501ecba15a5d32f1deb4e714ea79bdd80d190405fcedf21da7deb0c": ["Phoenix", "Rex's Phoenix"], "bf3c2595c25dc17001bd9a3a4f95f49dd52bd14cadc64b9abff704d5df47126b": ["Dragon", "Coco's Dragon"], "e21c88f07c8a2cdbb97d05a051482fa730edc81bc0da4d068fcc799126c45948": ["Ghost Captain", "Nyx's Captain"], "f80527df85bdbdd4e990884f50b48a198aef93567c79ccb79fbdd0c50a471ea7": ["Tidal Titan", "Kai's Titan"], "d366434aa75a0135bb1ecca0d156285fe3b28f62f906a199b608cf081af917ce": ["Puppet Box", "Master's Box"]};
  const MIDNIGHT_I = 3, OLD_ROBO_CODE = "a4829adf71f8ce4f86375ce9ba108c74697013de704e46ae26dfc16b097c31c6";
  const ANUBIS_HASHES = ["25083715e0e3d9aa1f195ff4e84ca852274905fc11384fabee679d44c2044b9d", "aa5dffe2bd6b03cf200b24a7012078aedd0069a1a4473797b090a8527682d7ea", "81d63773ef59403a470718f2be856e7e0ceeaec07b82f0007c1d54f6b684f33d"];
  $("secretGo").onclick = async () => {
    const code = normCode($("secretCode").value);
    if (!code) return;
    const h = await sha256(code);
    if (D.creator && h === D.creator.hash) {
      try { localStorage.setItem("blipville-creator", h); } catch (e) { /* private mode */ }
      sfx("fanfare"); $("secretMsg").textContent = "⭐ Welcome back, creator! Blipmaker and Byte are yours. Tap 🛠️ at the top.";
      $("devBtn").hidden = false; devAddCreators(); persist(true);
      if (EVENTS.some((e) => _today < e.start)) { $("secretMsg").textContent += " 🐆 Reloading for your early event…"; setTimeout(() => location.reload(), 1400); }
    } else if ((D.modHashes || []).includes(h)) {
      try { localStorage.setItem("blipville-mod", h); } catch (e) { /* private mode */ }
      sfx("fanfare"); $("secretMsg").textContent = "🛡️ Welcome to the mod squad! Guardian is yours. Tap 🛠️ at the top.";
      $("devBtn").hidden = false; modMode();
      if (!pets.some((p) => p.kind === "Guardian")) { const p = addPet("Guardian", { name: "Guardian", quiet: true }); if (p) say(p, "🛡️ mod squad, reporting in!", 4); }
      giveCodeKinds();
      persist(true);
      if (EVENTS.some((e) => _today < e.start)) { $("secretMsg").textContent += " 🐆 Reloading for your early event…"; setTimeout(() => location.reload(), 1400); }
    } else if (EARLY_HASHES.includes(h)) {
      try { localStorage.setItem(EARLY_KEY, code); } catch (e) { /* private mode */ }
      $("secretMsg").textContent = "🎟️ Early access code saved on this device!";
    } else if (h === "25646b407606e388d8cac9f6333ff374ee4a8f19207521a5c2d7f715e6b456ff") {                                // 🦎 Vengecko's personal code (only the hash lives here)
      save.merchKinds = save.merchKinds || []; const had = save.merchKinds.includes("Vengecko"); if (!had) save.merchKinds.push("Vengecko");
      const own = pets.some((p) => p.kind === "Vengecko"), g = own ? null : addPet("Vengecko", { name: "Vengecko", quiet: true });
      sfx("fanfare"); $("secretMsg").textContent = g ? "🦎 Vengecko has risen. It remembers who did it." : "🦎 Vengecko is already with you.";
      if (g) { say(g, "i'm back. who set off my implode?", 5); setFace(g, "happy", 2); burst(g, "heart", 8); } persist(true);
    } else if (ANUBIS_HASHES.includes(h)) {                                                                                  // 🏺 Anubis codes (only the hashes live here)
      save.skins = save.skins || []; if (!save.skins.includes("Anubis:Duat Gold")) save.skins.push("Anubis:Duat Gold");
      save.gods = save.gods || []; if (!save.gods.includes("Anubis")) save.gods.push("Anubis");
      const si = KINDS.Anubis.colors.findIndex((c) => c.name === "Duat Gold"); let a = pets.find((p) => p.kind === "Anubis" || AWAKEN_BASE[p.kind] === "Anubis"), fresh = false;
      if (!a) { a = addPet("Anubis", { name: "Anubis", quiet: true }); fresh = !!a; }
      if (a && si >= 0) a.color = si % KINDS[a.kind].colors.length;
      sfx("fanfare"); $("secretMsg").textContent = fresh ? "🏺 Anubis joins your town in his Duat Gold skin. His hearts count x4!" : "🏺 Your Anubis wears Duat Gold now. His hearts count x4!";
      if (a) { say(a, "*the scales tip* …you may pass.", 5); setFace(a, "happy", 2); burst(a, "heart", 10); } persist(true);
    } else if (h === "e930a774821192921427e2a437fd31b9fc3db8989cd3f24fe5f7c24d85f8d007") {                                                                                  // 👑 Owner's Mirrorshade
      save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes("Owner's Mirrorshade")) save.merchKinds.push("Owner's Mirrorshade");
      const own = pets.some((p) => p.kind === "Owner's Mirrorshade"), g = own ? null : addPet("Owner's Mirrorshade", { name: "Mirrorshade", quiet: true });
      sfx("fanfare"); $("secretMsg").textContent = g ? "👑 Owner's Mirrorshade is yours." : own ? "👑 Owner's Mirrorshade is already with you." : "Your town is full. Make room first!";
      if (g) { say(g, "…", 4); burst(g, "heart", 10); } persist(true);
    } else if (RIVAL_CODES[h]) {                                                                                             // 🥊 each Arena rival's ace Blip, tagged with its owner
      const [kind, tag] = RIVAL_CODES[h]; const own = pets.some((p) => p.name === tag);
      if (!own) { if (SECRET.has(kind)) { save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(kind)) save.merchKinds.push(kind); } }
      const g = own ? null : addPet(kind, { name: tag, quiet: true });
      sfx("fanfare"); $("secretMsg").textContent = g ? `🥊 ${tag} joins your town!` : own ? `🥊 ${tag} is already with you.` : "Your town is full. Make room first!";
      if (g) { say(g, "*wears a little owner's tag*", 4); setFace(g, "happy", 2); burst(g, "heart", 8); } persist(true);
    } else if (window.__BLIP_DEV && h === OLD_ROBO_CODE) {                                                                      // 🐻 one code: all five old animatronics (only the hash lives here)
      const mk = save.merchKinds = save.merchKinds || [], all = [...DEEP_KINDS, DEEP_BOSS], fresh = [];
      for (const k of all) { if (!mk.includes(k)) mk.push(k); if (!pets.some((p) => p.kind === k)) { const g = addPet(k, { color: MIDNIGHT_I, quiet: true }); if (g) { fresh.push(g); say(g, "*whirr* ...i'm free.", 4); burst(g, "heart", 8); } } }
      sfx("fanfare"); $("secretMsg").textContent = fresh.length ? `🐻 The old crew is back: ${fresh.length} of 5 joined your town.${fresh.length < all.length && pets.length >= maxPets() ? " Make room and enter the code again for the rest." : ""}` : "🐻 The old crew is already with you."; persist(true);
    } else if (merchPrefix(code)) await redeemMerch(code);
    else $("secretMsg").textContent = "Hmm, that code doesn't do anything.";
    arcadeInit();
  };
  // 🎟️ merch codes (same rules as blip.pyw): only a slow fingerprint of each code is known, never the code itself
  const MERCH = D.merch || { items: {}, hashes: [] };
  const merchPrefix = (code) => Object.keys(MERCH.items).find((p) => code.startsWith(p.replace(/-/g, "")) && code.length === p.replace(/-/g, "").length + 8);
  async function merchFingerprint(code) {
    const enc = new TextEncoder(), key = await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(MERCH.salt), iterations: MERCH.rounds, hash: "SHA-256" }, key, 256);
    return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  async function redeemMerch(code) {
    const msg = $("secretMsg"), prefix = merchPrefix(code), m = MERCH.items[prefix];
    msg.textContent = "🎟️ Checking your code…";
    const fp = await merchFingerprint(code), known = new Set(MERCH.hashes || []);
    try { const r = await fetch(`${MERCH.url}?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" }); if (r.ok) for (const h of (await r.json()).hashes || []) known.add(h); }
    catch (e) { /* offline: only the codes shipped with the game work */ }
    if (!known.has(fp)) { msg.textContent = "Hmm, that merch code doesn't work. Check the letters and try again!"; return; }
    let device = []; try { device = JSON.parse(localStorage.getItem("blipville-redeemed") || "[]"); } catch (e) { /* private mode */ }
    if (save.redeemed.includes(fp) || device.includes(fp)) { msg.textContent = "That code has already been used on this device. 🎟️"; return; }
    save.redeemed.push(fp); if (!save.merch.includes(prefix)) save.merch.push(prefix);
    try { localStorage.setItem("blipville-redeemed", JSON.stringify(device.concat(fp))); } catch (e) { /* private mode */ }
    sfx("fanfare"); vibrate([30, 40, 30]);
    if (m.kind) {
      const skin = `${m.kind}:${m.name}`; if (!save.skins.includes(skin)) save.skins.push(skin);
      save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(m.kind)) save.merchKinds.push(m.kind);   // the Blip itself is yours too
      const p = addPet(m.kind, { quiet: true });
      if (p) { p.color = KINDS[m.kind].colors.findIndex((c) => c.name === m.name); say(p, "✨ merch link established. hello, keeper. ✨", 4); burst(p, "heart", 10); sparkle(p, 12); }
      msg.textContent = `✨ ${m.kind}: ${m.name} unlocked! Thanks for supporting Blipville. 💜`;
    } else msg.textContent = `✨ ${m.for}: ${m.name} is yours! The ${m.for} arrives in an update soon, and this skin will be waiting for you. 💜`;
    persist(true); checkTrophies();
  }
  function devAddCreators() {
    for (const [k, line] of [["Blipmaker", "the creator has arrived! 👑"], ["Byte", "*beep* ready to ship!"], ["Guardian", "🛡️ on duty!"], ["Knight of Destruction", "*the axe hums*"]]) {
      if (!pets.some((p) => p.kind === k)) { const p = addPet(k, { name: k, quiet: true }); if (p) { say(p, line, 4); burst(p, "heart", 8); } }
    }
  }
  function devSpawn(group) {
    let pool = (D.groups[group] || []).slice();
    if (group === "legends") pool = pool.filter((k) => save.world && LEGEND_WORLD[k] === (SUBWORLD[save.world] || save.world));
    if (!pool.length) { toast("Legends only show up while you're visiting a world! 🌍", 3); return; }
    const locked = pool.filter((k) => !isUnlocked(k)); closeSheets();
    startSighting(pick(locked.length ? locked : pool));
  }
  function modMode() {                                    // moderators get a smaller menu
    if (isCreator()) return;
    ["devHearts", "devEvent", "devUnlock", "devCreators", "dev2x"].forEach((id) => { $(id).hidden = true; });
    $("devTitle").textContent = "🛡️ Mod menu"; $("devNote").textContent = "For checking reports and running events. Thanks for modding! 🛡️";
  }
  $("devBtn").hidden = !(isCreator() || isMod());
  if (isMod()) modMode();
  $("devBtn").onclick = () => openSheet("devSheet");
  $("devNexus").onclick = () => openNexus();
  const dev2xLabel = () => { $("dev2x").textContent = wkForced() > Date.now() ? "⏹️ Stop 2x Encounters" : "✨ Start 2x Encounters (3h)"; };
  $("dev2x").onclick = () => {
    const on = wkForced() > Date.now();
    try { if (on) localStorage.removeItem(WK_FORCE); else localStorage.setItem(WK_FORCE, String(Date.now() + 3 * 3600e3)); } catch (e) { /* private mode */ }
    if (!on) { const n = now() + rnd(1, 2) * 60; nextSighting = Math.min(nextSighting, n); }   // first visitor soon
    wkTick(); dev2xLabel(); toast(on ? "2x Encounters stopped" : "✨ 2x Encounters on for 3 hours!", 2.5);
  };
  dev2xLabel();
  $("devHearts").onclick = () => { reward(pets[0], 100); toast("💖 +100 hearts", 1.5); };
  $("devCryptid").onclick = () => devSpawn("cryptids");
  $("devKaiju").onclick = () => devSpawn("kaiju");
  $("devGhost").onclick = () => devSpawn("ghosts");
  $("devLegend").onclick = () => devSpawn("legends");
  $("devEvent").onclick = () => { eventPoint(pets[0], 10, true); toast(`${EVENT.icon} +10 event points`, 1.5); };
  $("devQuests").onclick = () => { save.quests = null; persist(true); toast("📅 Fresh quests: " + todaysQuests(todayStr()).map((q) => q.text).join(" · "), 5); };
  $("devUnlock").onclick = () => {
    save.hatched = [...D.groups.rare]; save.cryptids = [...D.groups.cryptids]; save.kaiju = [...D.groups.kaiju];
    save.ghosts = [...D.groups.ghosts]; save.legends = [...D.groups.legends]; save.worlds = WORLDS.map((w) => w.name);
    save.nightsWon = Math.max(4, save.nightsWon); save.awakened = Object.keys(AWAKEN_CHAIN);
    save.awakenLevel = Object.fromEntries(Object.entries(AWAKEN_CHAIN).map(([b, ch]) => [b, ch.length]));
    const addAll = (key, list) => { save[key] = Array.from(new Set([...(save[key] || []), ...list])); };      // everything else that has its own list
    addAll("gods", [...EGYPT]); addAll("badDreams", [...DREAMS]); addAll("eventKinds", D.groups.eventKinds || []); addAll("gifts", [...GIFTS]);
    addAll("gizmos", [...GIZMOS]); addAll("merchKinds", [...SECRET]); addAll("apexNexusCores", Object.values(NEXUS_ID));
    for (const q of QB.quests || []) { save.board = save.board || {}; save.board[q.id] = { step: q.steps.length, base: 0, done: true }; addAll("merchKinds", [q.kind]); }
    addAll("skins", Object.keys(KINDS).flatMap((k) => (D.kinds[k].colors || []).filter((c) => c.unlock || c.event).map((c) => `${k}:${c.name}`)));
    persist(true); sfx("fanfare"); toast("🔓 Everything's unlocked!", 2.5);
  };
  $("devCreators").onclick = () => { devAddCreators(); closeSheets(); };
  $("devBoss").onclick = async () => {
    const code = battleCodeFor(D.creator.boss[0], D.creator.boss[1]);
    try { await navigator.clipboard.writeText(code); toast("🥊 Boss battle code copied! Share it on the Discord.", 4); }
    catch (e) { prompt("Your boss battle code:", code); }
  };


  // ------------------------------------------------------------------ events 🎉 (the same event as the desktop app)
  const EVENTS = D.events || (D.event ? [D.event] : []);        // the one that is on, or the next one coming (the last stays up after it ends)
  const _today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
  const EARLY_EV = (isCreator() || isMod()) ? EVENTS.find((e) => _today < e.start) : null;   // creators and mods get the next event early
  const EVENT = EARLY_EV || EVENTS.find((e) => _today <= e.until) || EVENTS[EVENTS.length - 1] || { id: "", name: "", icon: "🎉", kinds: [], rewards: [], per_skin: 10, start: "9999", until: "0000" };
  const EVENTK = new Set(D.groups.eventKinds || []);
  save.eventKinds = save.eventKinds || [];
  for (const ev of EVENTS) if (ev.free_after && _today > ev.until) for (const t of ev.tiers || []) if (t.type === "blip" && !save.eventKinds.includes(t.kind)) save.eventKinds.push(t.kind);   // free for everyone once the event is over
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const eventPaused = () => !!(EVENT.paused && EVENT.paused[0] <= todayStr() && todayStr() < EVENT.paused[1]);   // closed for maintenance
  const eventOn = () => (EVENT.start <= todayStr() || !!EARLY_EV) && todayStr() <= EVENT.until && !eventPaused();
  function skinLocked(kind, i) {
    const cols = KINDS[kind].colors, col = cols[i % cols.length];
    if (isCreator()) return false;                         // the owner has every skin
    if (col.unlock === "sketch") return !(save.cryptids || []).includes(kind);   // 🗞️ Field Sketch: yours once you've spotted the cryptid
    if (col.unlock === "anubis") return !(save.skins || []).includes("Anubis:Duat Gold");          // 🏺 code-only
    if (col.unlock === "merch" && col.name !== ((D.cakeDay || {}).skin_name || "Cursed Figure")) return false;   // 🎟️ merch skins are free for everyone now (Cake Day's Cursed Figure still has to be earned)
    return !!(col.event || col.unlock) && !(save.skins || []).includes(`${kind}:${col.name}`);
  }
  const eventPts = () => +((save.eventPoints || {})[EVENT.id] || 0);
  // the reward track: [{ type: "skin" | "blip", kind, skin?, at }]. An event can list its own `tiers`; the older ones (skins only,
  // every per_skin points) are turned into tiers here.
  const eventTiers = () => EVENT.tiers || EVENT.rewards.map(([kind, skin], i) => ({ type: "skin", kind, skin, at: (i + 1) * EVENT.per_skin }));
  const tierKey = (t) => (t.type === "blip" ? `blip:${t.kind}` : `${t.kind}:${t.skin}`);
  const tierGot = (t) => (t.type === "blip" ? (save.eventKinds || []).includes(t.kind) : (save.skins || []).includes(tierKey(t)));
  function eventPoint(p, n, anyKind = false) {
    if (n <= 0 || !eventOn() || !p || (!anyKind && !EVENT.kinds.includes(AWAKEN_BASE[p.kind] || p.kind))) return;
    save.eventPoints = save.eventPoints || {}; save.skins = save.skins || []; save.eventKinds = save.eventKinds || [];
    const before = eventPts(); save.eventPoints[EVENT.id] = before + n;
    for (const t of eventTiers()) {
      if (before + n < t.at || tierGot(t)) continue;
      sfx("fanfare"); vibrate([20, 30, 20]); setFace(p, "happy", 2); burst(p, "heart", 6);
      if (t.type === "blip") { save.eventKinds.push(t.kind); say(p, `🎁 a new friend: ${t.kind}! ✨`, 4); toast(`${EVENT.icon} New Blip unlocked: ${t.kind}! Find it in your 📖 Zoo. ✨`, 5); }
      else { save.skins.push(tierKey(t)); say(p, `🎁 new skin unlocked: ${t.skin} ${t.kind}! ✨`, 4); toast(`${EVENT.icon} New skin: ${t.skin} ${t.kind}! Pick it in its color list. ✨`, 4); }
    }
    persist(true);
    if (!$("eventSheet").hidden) openEvent();
  }

  // daily quests 📅 (the same 3 for everyone each day, like the desktop app)
  const QUESTS = (D.quests || []).map((q) => (q.id === "pet_spiky" && EVENT.kinds.length ? { ...q, text: `Pet a ${EVENT.kinds.slice(0, -1).join(", ")} or ${EVENT.kinds[EVENT.kinds.length - 1]} 8 times` } : q)), QR = D.questRewards || { hearts: 10, points: 5, bonus: 5 };
  const todaysQuests = (day) => [...QUESTS].sort((a, b) => fnvQ(day + a.id) - fnvQ(day + b.id)).slice(0, 3);
  function fnvQ(t) { let h = 2166136261; for (const b of new TextEncoder().encode(t)) h = Math.imul(h ^ b, 16777619) >>> 0; return h; }
  function questState() {
    const day = todayStr();
    if (!save.quests || save.quests.day !== day) save.quests = { day, progress: {}, done: [] };
    return save.quests;
  }
  function questTick(what, n = 1) {
    if (eventPaused()) return;                              // daily quests pause with the event
    const q = questState();
    for (const quest of todaysQuests(q.day)) {
      if (quest.id !== what || q.done.includes(what)) continue;
      q.progress[what] = (q.progress[what] || 0) + n;
      if (q.progress[what] >= quest.goal) {
        q.done.push(what);
        const p = pets[0], pts = QR.points + (q.done.length === 3 ? QR.bonus : 0);
        reward(p, QR.hearts); if (eventOn()) eventPoint(p, pts, true);
        sfx("fanfare");
        toast(`📅 Quest done: ${quest.text}! +${QR.hearts} 💖${eventOn() ? ` +${pts} ${EVENT.icon}` : ""}`, 4); passXp(40, true);
      }
      persist();
      if (!$("eventSheet").hidden) openEvent();
    }
  }
  function drawQuests() {
    const q = questState(), box = $("questList"); box.innerHTML = "";
    $("questNote").textContent = `each: +${QR.hearts} 💖` + (eventOn() ? ` +${QR.points} ${EVENT.icon} (all 3: +${QR.bonus} more)` : "") + " · new ones every day";
    for (const quest of todaysQuests(q.day)) {
      const done = q.done.includes(quest.id), row = doc().createElement("div"); row.className = "quest" + (done ? " done" : "");
      const t = doc().createElement("span"); t.textContent = (done ? "✅ " : "⬜ ") + quest.text;
      const n = doc().createElement("b"); n.textContent = `${Math.min(q.progress[quest.id] || 0, quest.goal)}/${quest.goal}`;
      row.append(t, n); box.appendChild(row);
    }
  }
  let evSetIdx = null;
  function openEvent() {
    drawQuests();
    const tiers = eventTiers(), total = tiers[tiers.length - 1].at, pts = Math.min(eventPts(), total);
    $("eventTitle").textContent = `${EVENT.icon} ${EVENT.name}`; if (EVENT.blurb) $("eventBlurb").textContent = EVENT.blurb;
    if (eventPaused() && window.CountdownStars && CountdownStars.live()) CountdownStars.mount($("cdHost"));   // while Spiky Week is paused
    $("eventWhen").textContent = eventOn() ? `until ${EVENT.until_text}` : eventPaused() ? `paused until ${EVENT.paused_text}` : todayStr() < EVENT.start ? "starts soon!" : "this event is over";
    const next = tiers.find((t) => pts < t.at), prev = tiers.filter((t) => t.at <= pts).pop(), from = prev ? prev.at : 0;
    $("eventPtsBig").textContent = pts;
    $("eventFill").style.width = `${next ? (100 * (pts - from)) / (next.at - from) : 100}%`;
    $("eventPts").textContent = next ? `${pts - from} / ${next.at - from}` : "all rewards unlocked!";
    $("evNextLabel").textContent = next ? `Next: ${next.type === "blip" ? next.kind : `${next.skin} ${next.kind}`} · ${next.at - pts} to go` : "🎉 You earned everything!";
    const tr = $("evTrack"), keepScroll = $("eventSheet").hidden ? null : tr.scrollLeft;
    const mkCell = (t, i) => {
      const have = tierGot(t), reached = pts >= t.at, cell = doc().createElement("div");
      cell.className = "evTier" + (have ? " got" : "") + (t.type === "blip" ? " blip" : "") + (t === next ? " next" : "");
      const badge = doc().createElement("div"); badge.className = "evNum"; badge.textContent = i + 1; cell.appendChild(badge);
      const cost = doc().createElement("div"); cost.className = "evCost"; cost.textContent = `${t.at} pts`; cell.appendChild(cost);
      const card = doc().createElement("div"); card.className = "evCard";
      const idx = t.type === "blip" ? (KINDS[t.kind].default ?? 0) : Math.max(0, KINDS[t.kind].colors.findIndex((c) => c.name === t.skin));
      card.appendChild(thumb(t.kind, idx, false, t.type === "blip" ? 6 : 4));
      const nm = doc().createElement("b"); nm.textContent = t.type === "blip" ? t.kind : t.skin; card.appendChild(nm);
      const sub = doc().createElement("small"); sub.textContent = t.type === "blip" ? "NEW BLIP" : `${t.kind} skin`; card.appendChild(sub);
      const tag = doc().createElement("div"); tag.className = "evTag"; tag.textContent = have ? "✓ UNLOCKED" : reached ? "READY" : "🔒 LOCKED"; card.appendChild(tag);
      cell.appendChild(card); return cell;
    };
    const dots = $("evDots"); dots.innerHTML = "";
    const sets = []; let cur = []; tiers.forEach((t) => { cur.push(t); if (t.type === "blip") { sets.push(cur); cur = []; } }); if (cur.length) sets.push(cur);
    if (tiers.some((t) => t.type === "blip")) {
      // 5-slot pages: 4 skins and the new Blip they lead to, all on one screen
      tr.className = "evSets"; tr.innerHTML = ""; tr.onscroll = null;
      const ofNext = Math.max(0, sets.findIndex((s) => s.includes(next || tiers[tiers.length - 1])));
      if ($("eventSheet").hidden || evSetIdx == null) evSetIdx = ofNext;
      evSetIdx = Math.max(0, Math.min(sets.length - 1, evSetIdx));
      const set = sets[evSetIdx], blipT = set.find((t) => t.type === "blip"), skinsT = set.filter((t) => t.type !== "blip");
      const head = doc().createElement("div"); head.className = "evSetHead";
      head.textContent = blipT ? `Set ${evSetIdx + 1} of ${sets.length} · 4 skins, then ${blipT.kind}` : `Set ${evSetIdx + 1} of ${sets.length}`; tr.appendChild(head);
      const row = doc().createElement("div"); row.className = "evSetRow";
      const grid = doc().createElement("div"); grid.className = "evSkins";
      skinsT.forEach((t) => grid.appendChild(mkCell(t, tiers.indexOf(t)))); row.appendChild(grid);
      if (blipT) row.appendChild(mkCell(blipT, tiers.indexOf(blipT)));
      tr.appendChild(row);
      sets.forEach((s, k) => { const d = doc().createElement("i"); if (k === evSetIdx) d.className = "on"; if (s.every(tierGot)) d.classList.add("done"); d.onclick = () => { evSetIdx = k; openEvent(); }; dots.appendChild(d); });
      $("evPrev").onclick = () => { evSetIdx = Math.max(0, evSetIdx - 1); openEvent(); };
      $("evNext").onclick = () => { evSetIdx = Math.min(sets.length - 1, evSetIdx + 1); openEvent(); };
    } else {
      tr.className = ""; tr.innerHTML = "";
      tiers.forEach((t, i) => tr.appendChild(mkCell(t, i)));
      const step = 2, pages = Math.max(1, Math.ceil(tiers.length / step));
      for (let i = 0; i < pages; i++) { const d = doc().createElement("i"); d.dataset.p = i; dots.appendChild(d); }
      const wOf = () => (tr.firstElementChild ? tr.firstElementChild.getBoundingClientRect().width + 10 : 120);
      const go = (dir) => tr.scrollBy({ left: dir * wOf() * step, behavior: "smooth" });
      $("evPrev").onclick = () => go(-1); $("evNext").onclick = () => go(1);
      const mark = () => dots.querySelectorAll("i").forEach((d, i) => d.classList.toggle("on", i === Math.round(tr.scrollLeft / (wOf() * step))));
      tr.onscroll = mark; mark();
      if (keepScroll != null) tr.scrollLeft = keepScroll;
      else view.requestAnimationFrame(() => view.requestAnimationFrame(() => { tr.scrollLeft = Math.max(0, ((next ? tiers.indexOf(next) : tiers.length - 1) - 1) * wOf()); mark(); }));
    }
    const add = $("eventAdd"); add.innerHTML = "";
    const has = new Set(pets.map((q) => AWAKEN_BASE[q.kind] || q.kind));
    EVENT.kinds.filter((k) => !has.has(k)).forEach((k) => {
      const b = doc().createElement("button");
      if (!isUnlocked(k)) { b.textContent = `🔒 ${k}`; b.disabled = true; b.title = "Unlock it first"; add.appendChild(b); return; }   // locked Blips can't be added from here
      b.textContent = `➕ Add ${/^[AEIOU]/.test(k) ? "an" : "a"} ${k}`;
      b.onclick = () => { const q = addPet(k); if (q) say(q, `${EVENT.name.toLowerCase()}, let's go!`, 3); openEvent(); };
      add.appendChild(b);
    });
    openSheet("eventSheet");
  }
  $("eventBtn").hidden = false;           // events and daily quests
  $("eventBtn").textContent = EVENT.icon; $("eventBtn").title = `${EVENT.name} event`; $("eventBtn").setAttribute("aria-label", EVENT.name);
  $("eventBtn").onclick = openEvent;
  if (window.BlipWorlds) window.BlipWorlds.init({ ctx, W: () => W, H: () => H, ground: () => GROUND, world: () => hereWorld(), save: () => save, persist, toast, sfx, sound: () => !!save.sound, audio,
    hearts: (n) => { save.hearts += n; updateHearts(true); persist(true); }, enterCave: (id) => enterCave(id), inCave: () => cave });                  // 🌱 remastered worlds (worlds.js)
  // ✨ Looks (shaders): see shade.js. Cozy night by default; the ✨ button cycles Cozy → Soft → CRT → Off.
  if (window.BlipShade && window.BlipShade.init(cv, { world: () => hereWorld(), onChange: (m, name, auto) => { if ($("lookBtn").hidden === false) toast(auto ? "✨ Look turned off (this device is a bit slow)" : `✨ Look: ${name}`, 2); } })) { $("lookBtn").hidden = false; $("lookBtn").onclick = () => window.BlipShade.cycle(); }
  // 🏴‍☠️ the Pirate Pass (a season pass): XP comes from hearts you earn + daily quests. Free track and a premium track (bought with hearts).
  // Every tier gives hearts; tiers 50 and 100 give a new Blip on each track. Rewards never count as XP (that would loop).
  const PASSES = [
    { id: "pirates", px: "pass", name: "Pirate Pass", icon: "🏴‍☠️", start: "2026-12-05", until: "2026-12-15", untilText: "Dec 15", tiers: 100, xpPer: 20, price: 1500,
      styles: { f5: "fire", p1: "ghost" },
      blips: { f1: "Prismate", f50: "Deckhand", f100: "Cannonball", p50: "Parrotail", p100: "Inkbeard" } },
    { id: "reload", px: "pass_reload", name: "RELOAD Pass", icon: "🔥", start: "2026-12-16", until: "2027-01-14", untilText: "Jan 14", tiers: 100, xpPer: 20, price: 1500,
      styles: {},
      blips: { f1: "Pyrodan", p1: "Vexblade", f50: "Briarjaw", p50: "Cosmora", f100: "Glacimo", p100: "Oxycrab" } },
  ];
  // the pass that is on today; between seasons, the last one that ran. (The dev page always shows the newest.)
  const PASS = (() => { const t = todayStr(); return (window.__BLIP_DEV || isCreator()) ? PASSES[PASSES.length - 1] : (PASSES.find((p) => p.start <= t && t <= p.until) || PASSES.filter((p) => p.until < t).pop() || PASSES[0]); })();
  const PASSK = new Set(PASSES.flatMap((p) => Object.values(p.blips)));
  const passInfo = (k) => { for (const p of PASSES) { const key = Object.keys(p.blips).find((q) => p.blips[q] === k); if (key) return `${p.icon} ${p.name}, tier ${key.slice(1)} (${key[0] === "f" ? "free" : "premium"} track)`; } return ""; };
  const passOn = () => !!window.__BLIP_DEV || ((PASS.start <= todayStr() || isCreator()) && todayStr() <= PASS.until);
  const passSave = () => { if (!save.pass || save.pass.id !== PASS.id) save.pass = { id: PASS.id, xp: 0, prem: false, got: {}, styles: (save.pass && save.pass.styles) || [] }; return save.pass; };   // paints you earned carry over to the next pass
  const passTier = () => Math.min(PASS.tiers, Math.floor(passSave().xp / PASS.xpPer));
  const passHearts = (t, prem) => (t % 10 === 0 ? (prem ? 50 : 25) : (prem ? 10 : 5));
  let passLast = save.hearts, passAnim = 0;
  function passClaim(quiet) {                                           // grants every reward you have reached on tracks you own
    const ps = passSave(), tier = passTier(); let gain = 0; const newBlips = [];
    for (let t = 1; t <= tier; t++) for (const prem of [false, true]) {
      if (prem && !ps.prem) continue; const key = (prem ? "p" : "f") + t; if (ps.got[key]) continue; ps.got[key] = 1;
      const sty = PASS.styles[key]; if (sty) { ps.styles = ps.styles || []; if (!ps.styles.includes(sty)) { ps.styles.push(sty); newBlips.push(FIRE_STYLES[sty].name + " paint"); } }
      const blip = PASS.blips[key]; if (blip) { save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(blip)) save.merchKinds.push(blip); newBlips.push(blip); }
      gain += passHearts(t, prem);
    }
    if (gain) { save.hearts += gain; passLast = save.hearts; updateHearts(true); }
    if (gain || newBlips.length) { persist(true); if (!quiet || newBlips.length) { sfx("fanfare"); toast(`${PASS.icon} Pass rewards: +${gain} 💖${newBlips.length ? ` · NEW: ${newBlips.join(", ")}!` : ""}`, 5); } }
    if (!$("passSheet").hidden) openPass();
  }
  function passXp(n, quiet) {
    if (!passOn() || n <= 0) return;
    const ps = passSave(), before = passTier(); ps.xp = Math.min(PASS.tiers * PASS.xpPer, ps.xp + Math.round(n));
    if (passTier() > before) passClaim(quiet === "silent"); else if (!$("passSheet").hidden) openPass();
    persist();
  }
  function passWatch() {
    const d = save.hearts - passLast; passLast = save.hearts;
    if (d > 0 && d < 5000) passXp(d, "silent");
  }
  function passBuy() {
    const ps = passSave();
    if (ps.prem) return;
    if (save.hearts < PASS.price) { toast(`Not enough hearts yet (${PASS.price} 💖 needed)`, 3); return; }
    save.hearts -= PASS.price; passLast = save.hearts; ps.prem = true; updateHearts(true); persist(true); sfx("fanfare");
    toast(`${PASS.icon} Premium unlocked! Claiming everything you've reached…`, 3); passClaim(false); openPass();
  }
  function openPass() {
    const ps = passSave(), tier = passTier(), over = !window.__BLIP_DEV && todayStr() > PASS.until;
    $("passWhen").textContent = over ? "season over" : `until ${PASS.untilText}`;
    $("passLevel").textContent = tier; const into = ps.xp % PASS.xpPer;
    $("passFill").style.width = tier >= PASS.tiers ? "100%" : `${(100 * into) / PASS.xpPer}%`;
    $("passXp").textContent = tier >= PASS.tiers ? "max tier!" : `${into} / ${PASS.xpPer} XP to tier ${tier + 1}`;
    const buy = $("passBuy"); buy.className = "peekAll lure worldBtn"; buy.hidden = ps.prem || over; buy.textContent = `⭐ Unlock Premium · ${PASS.price} 💖`; buy.onclick = passBuy;
    $("passPrem").hidden = !ps.prem;
    const tr = $("passTrack"), keep = tr.scrollLeft; tr.innerHTML = "";
    for (let t = 1; t <= PASS.tiers; t++) {
      const col = doc().createElement("div"); col.className = "psTier" + (t <= tier ? " reached" : "");
      const n = doc().createElement("div"); n.className = "psNum"; n.textContent = t; col.appendChild(n);
      for (const prem of [false, true]) {
        const key = (prem ? "p" : "f") + t, blip = PASS.blips[key], got = !!ps.got[key], cell = doc().createElement("div");
        cell.className = "psCell" + (prem ? " prem" : "") + (got ? " got" : t <= tier && (!prem || ps.prem) ? " ready" : "") + (blip ? " blip" : "");
        const sk = PASS.styles[key];
        if (sk) { cell.className += " blip"; const cv = thumb(pets[0] ? pets[0].kind : "Blip", pets[0] ? pets[0].color : 0, false, 4); cv.dataset.s = sk; cv.className = "psAnim"; cell.appendChild(cv); const b = doc().createElement("b"); b.textContent = FIRE_STYLES[sk].name; cell.appendChild(b); const sm = doc().createElement("small"); sm.textContent = FIRE_STYLES[sk].icon + " PAINT: any Blip"; cell.appendChild(sm); }
        else if (blip) { cell.appendChild(thumb(blip, KINDS[blip].default || 0, !got, 4)); const b = doc().createElement("b"); b.textContent = got ? blip : "NEW BLIP"; cell.appendChild(b); }
        else { const h = doc().createElement("span"); h.textContent = `+${passHearts(t, prem)} 💖`; cell.appendChild(h); }
        if (prem && !ps.prem) { const lk = doc().createElement("i"); lk.textContent = "🔒"; cell.appendChild(lk); }
        col.appendChild(cell);
      }
      tr.appendChild(col);
    }
    openSheet("passSheet");
    clearInterval(passAnim); passAnim = setInterval(() => { if ($("passSheet").hidden) return clearInterval(passAnim); tr.querySelectorAll("canvas.psAnim").forEach((cv) => { const c2 = cv.getContext("2d"); c2.clearRect(0, 0, cv.width, cv.height); drawGrid(c2, grid(pets[0] ? pets[0].kind : "Blip", pets[0] ? pets[0].color : 0, { live: true, t: now(), flame: cv.dataset.s }), 0, 0, 4); }); }, 110);
    tr.scrollLeft = keep || Math.max(0, (tier - 1) * 86);
  }
  if (passOn()) {
    $("passBtn").hidden = false; $("passBtn").onclick = openPass; $("passBtn").title = PASS.name; { const im = $("passBtn").querySelector("img"); if (im) im.src = `icons/px/${PASS.px || "pass"}.png`; } $("passBtn").setAttribute("aria-label", PASS.name); $("passName").textContent = `${PASS.icon} ${PASS.name}`; passSave(); passClaim(true);
    if ($("devPotion")) $("devPotion").onclick = () => { giveItem("prismPotion"); toast("🧪 +1 Prism Potion", 1.5); };
    if ($("devPass")) $("devPass").onclick = () => { passXp(PASS.xpPer * 10); toast("🏴‍☠️ +10 tiers", 1.5); };
  }
  passReady = true;
  // 🎂 "months since launch" mini event: a one-time gift for anyone who plays inside the window (no points, nothing to grind)
  const M1 = D.month1 || null;
  const m1Day = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const m1Open = () => !!M1 && !save.month1 && m1Day() >= M1.start && m1Day() <= M1.until;
  function m1Refresh() { $("monthBtn").hidden = !m1Open(); }
  function m1Claim() {
    if (!m1Open()) return;
    save.month1 = true;
    if (!save.hatsOwned.includes(M1.hat)) save.hatsOwned.push(M1.hat);
    const p = pets.find((q) => !["sleep", "held"].includes(q.state)) || pets[0];
    reward(p, M1.hearts); sfx("fanfare"); vibrate([20, 30, 20]);
    if (p) { say(p, `🎂 ${M1.text}`, 6); setFace(p, "happy", 3); burst(p, "heart", 8); wearItem(p, M1.hat); }
    toast(`🎂 ${M1.text} +${M1.hearts} 💖 and a ${M1.hat}!`, 6);
    m1Refresh(); persist(true);
  }
  $("monthBtn").onclick = m1Claim;
  wkTick(); setInterval(wkTick, 1000);
  m1Refresh(); setInterval(m1Refresh, 60000);
  if (m1Open()) setTimeout(() => toast("🎂 It's been a month! Tap the cake to get a gift.", 6), 3000);
  // 🎄 Advent calendar: a door a day from Dec 1 to Dec 24. Every door you missed is still yours for free, so nobody falls behind.
  const ADV = { month: 11, last: 24, until: 31, hat: "Santa Hat", big: { 6: "prismPotion", 12: "prismPotion", 18: "prismPotion" } };
  const advHearts = (d) => (d === 24 ? 300 : 10 + d * 5);
  const advNow = () => { const n = new Date(); return n.getMonth() === ADV.month ? Math.min(n.getDate(), ADV.last) : -1; };
  const advOpenWin = () => { const n = new Date(); return n.getMonth() === ADV.month && n.getDate() <= ADV.until; };
  const advDoors = () => (save.advent = save.advent || []);
  function advReady() { const t = advNow(); let n = 0; for (let d = 1; d <= t; d++) if (!advDoors().includes(d)) n++; return n; }
  function advRefresh() { const on = advOpenWin() || !!window.__BLIP_DEV; $("adventBtn").hidden = !on; $("adventBtn").classList.toggle("ping", on && advReady() > 0); }
  function advOpen(d) {
    if (d > advNow() || advDoors().includes(d)) return;
    advDoors().push(d);
    const p = pets.find((q) => !["sleep", "held"].includes(q.state)) || pets[0], hr = advHearts(d), bits = [`+${hr} 💖`];
    reward(p, hr);
    if (ADV.big[d]) { giveItem(ADV.big[d]); bits.push(`a ${ITEMS[ADV.big[d]].name}`); }
    if (d === ADV.last) { if (!save.hatsOwned.includes(ADV.hat)) save.hatsOwned.push(ADV.hat); bits.push(`a ${ADV.hat}`); if (p) wearItem(p, ADV.hat); }
    sfx("fanfare"); vibrate([20, 30, 20]);
    if (p) { say(p, d === ADV.last ? "merry blipmas! 🎄" : "ooh, a present!", 4); setFace(p, "happy", 3); burst(p, "heart", 8); }
    toast(`🎄 Door ${d}: ${bits.join(" and ")}!`, 4.5);
    persist(true); advRefresh(); advDraw();
  }
  function advDraw() {
    const t = advNow(), g = $("advGrid"); g.innerHTML = "";
    const missed = []; for (let d = 1; d < t; d++) if (!advDoors().includes(d)) missed.push(d);
    $("advIntro").textContent = t < 1 ? "The doors open on Dec 1." : missed.length ? `You missed ${missed.length} door${missed.length > 1 ? "s" : ""}, so they're all free. Tap any glowing door!` : "One new door every day until Dec 24. Come back tomorrow!";
    for (let d = 1; d <= ADV.last; d++) {
      const b = doc().createElement("button"), got = advDoors().includes(d);
      b.className = got ? "open" : d <= t ? "ready" : "later"; if (ADV.big[d] || d === ADV.last) b.classList.add("big");
      b.innerHTML = got ? `✓<small>+${advHearts(d)}</small>` : String(d);
      b.setAttribute("aria-label", `Door ${d}${got ? ", opened" : d <= t ? ", ready" : ", not yet"}`);
      b.onclick = () => (d <= t ? advOpen(d) : toast(`🎄 Door ${d} opens on Dec ${d}.`, 2));
      g.appendChild(b);
    }
  }
  $("adventBtn").onclick = () => { advDraw(); openSheet("adventSheet"); };
  advRefresh(); setInterval(advRefresh, 60000);
  if (advOpenWin() && advReady() > 0) setTimeout(() => toast(`🎄 Advent calendar: ${advReady()} door${advReady() > 1 ? "s" : ""} to open!`, 5), 3500);
  // event Blips wander in on their own, so there's always someone to pet: if none are in town, one arrives
  setInterval(() => {
    if (!eventOn() || pets.length >= maxPets()) return;
    const open = EVENT.kinds.filter(isUnlocked);
    if (!open.length || pets.some((q) => open.includes(AWAKEN_BASE[q.kind] || q.kind))) return;
    const q = addPet(pick(open), { quiet: true }); if (q) say(q, `${EVENT.name.toLowerCase()}, let's go!`, 3);
  }, 45000);
  if (eventOn() && save.eventSeen !== EVENT.id) {
    setTimeout(() => { save.eventSeen = EVENT.id; persist(true);
      toast(`${EVENT.icon} ${EVENT.name} is on! ${EVENT.hello || ""} Tap ${EVENT.icon} at the top!`, 7); }, 5000);
  }

  $("shareBtn").onclick = share;
  $("helpBtn").onclick = () => openSheet("helpSheet");
  $("wikiBtn").onclick = () => { window.open("wiki/", "_blank", "noopener"); };   // 📖 the Blip wiki
  $("soundBtn").onclick = () => setSound(!save.sound);
  setSound(!!save.sound, true);
  $("helpEggCost").textContent = EGG_COST;


  // ------------------------------------------------------------------ 🧍 your character (customisable; arrow keys or the on-screen pad to move)
  const PL = {
    skins: ["#ffe3cf", "#f6cba6", "#e1a877", "#c68a5c", "#9a6a42", "#6b4429", "#ffd1dc", "#cfe9ff", "#c8f0c8"],
    hairColors: ["#2a1c14", "#5a3a22", "#a8642a", "#e8c060", "#d8d8e0", "#e8483a", "#4a6ae8", "#a84ae8", "#ff8ab8", "#3ae8a0"],
    topColors: ["#e8483a", "#ff9a3a", "#ffd23a", "#5ac85a", "#38c8e8", "#4a6ae8", "#a84ae8", "#ff8ab8", "#f4f4f4", "#3a3a4a"],
    bottomColors: ["#3a4a8a", "#2a2a3a", "#6a4a2a", "#8a8a98", "#e8e0c8", "#5a2a4a", "#2a6a4a", "#a83a3a"],
    shoeColors: ["#2a2a2a", "#f4f4f4", "#e8483a", "#4a6ae8", "#ffd23a", "#5a3a22"],
    hairs: [["short", "Short"], ["long", "Long"], ["spiky", "Spiky"], ["bun", "Bun"], ["bob", "Bob"], ["none", "None"]],
    tops: [["tee", "T-shirt"], ["hoodie", "Hoodie"], ["stripes", "Stripes"], ["overalls", "Overalls"]],
    bottoms: [["pants", "Pants"], ["shorts", "Shorts"], ["skirt", "Skirt"]],
    extras: [["none", "None"], ["glasses", "Glasses"], ["cap", "Cap"], ["scarf", "Scarf"], ["band", "Headband"]],
  };
  const plDefault = () => ({ skin: 1, hair: "short", hairColor: 1, top: "tee", topColor: 4, bottom: "pants", bottomColor: 0, shoes: 0, extra: "none" });
  const plRandom = () => ({ skin: Math.floor(rnd(0, 6)), hair: pick(PL.hairs)[0], hairColor: Math.floor(rnd(0, PL.hairColors.length)), top: pick(PL.tops)[0], topColor: Math.floor(rnd(0, PL.topColors.length)), bottom: pick(PL.bottoms)[0], bottomColor: Math.floor(rnd(0, PL.bottomColors.length)), shoes: Math.floor(rnd(0, PL.shoeColors.length)), extra: pick(PL.extras)[0] });
  const plLook = () => ({ ...plDefault(), ...((save.player || {}).look || {}) });
  const plShade = (h, f) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f))).toString(16).padStart(2, "0")).join("");
  // draws a 12 x 18 character with its top-left at (ox, oy), one pixel = u. o = { face: 1 | -1, step: 0 | 1 | 2, air: bool }
  function drawAvatar(c, ox, oy, u, look, o = {}) {
    const f = o.face === -1 ? -1 : 1, st = o.step || 0, air = !!o.air, bob = st && !air ? 1 : 0;
    const skin = PL.skins[look.skin % PL.skins.length], hair = PL.hairColors[look.hairColor % PL.hairColors.length], topC = PL.topColors[look.topColor % PL.topColors.length];
    const botC = PL.bottomColors[look.bottomColor % PL.bottomColors.length], shoe = PL.shoeColors[look.shoes % PL.shoeColors.length], dark = "#1a1226";
    const parts = [];
    const R = (x, y, w, h, col) => parts.push([x, y + 0, w, h, col]);
    const RB = (x, y, w, h, col) => parts.push([x, y + bob, w, h, col]);            // bobs with the body
    // hair behind the head
    if (look.hair === "long") RB(2, 2, 8, 9, hair); else if (look.hair === "bob") RB(2, 2, 8, 6, hair); else if (look.hair === "bun") RB(5, 0, 2, 2, hair);
    // arms (swing when walking) and legs
    const swing = st === 1 ? 1 : st === 2 ? -1 : 0, long = look.top === "hoodie" || look.top === "stripes";
    R(1, 9 + bob + (air ? -2 : -swing), 2, 4, long ? topC : skin); R(9, 9 + bob + (air ? -2 : swing), 2, 4, long ? topC : skin);
    if (long) { R(1, 12 + bob + (air ? -2 : -swing), 2, 1, skin); R(9, 12 + bob + (air ? -2 : swing), 2, 1, skin); }
    const legH = air ? 3 : 4, lL = st === 1 ? legH - 1 : legH, lR = st === 2 ? legH - 1 : legH;
    const legCol = look.bottom === "shorts" || look.bottom === "skirt" ? skin : botC, short = look.bottom === "shorts" ? 2 : look.bottom === "skirt" ? 0 : 99;
    for (const [lx, lh] of [[3, lL], [6, lR]]) {
      const top = 14 + (4 - lh) - 0 + (air ? -1 : 0);
      R(lx, top, 3, lh - 1, legCol);
      if (short < 99 && short > 0) R(lx, top, 3, short, botC);
      R(lx, top + lh - 1, 3, 1, shoe);
    }
    // body
    RB(3, 8, 6, 6, topC);
    if (look.top === "hoodie") { RB(3, 7, 6, 2, plShade(topC, 0.8)); RB(5, 11, 2, 2, plShade(topC, 0.85)); }
    else if (look.top === "stripes") { RB(3, 9, 6, 1, "#ffffff"); RB(3, 11, 6, 1, "#ffffff"); }
    else if (look.top === "overalls") { RB(3, 8, 6, 3, topC); RB(3, 11, 6, 3, botC); RB(4, 9, 1, 2, botC); RB(7, 9, 1, 2, botC); RB(5, 11, 2, 1, plShade(botC, 1.25)); }
    if (look.bottom === "skirt") { R(2, 13 + bob, 8, 2, botC); }
    else if (look.top !== "overalls") R(3, 13 + bob, 6, 1, botC);
    // head
    RB(3, 2, 6, 6, skin); RB(2, 4, 1, 2, skin); RB(9, 4, 1, 2, skin);
    // hair in front
    if (look.hair !== "none") { RB(3, 1, 6, 2, hair); if (look.hair !== "bun") { RB(3, 3, 1, 2, hair); RB(8, 3, 1, 2, hair); } }
    if (look.hair === "spiky") { RB(3, 0, 1, 1, hair); RB(5, 0, 1, 1, hair); RB(7, 0, 1, 1, hair); RB(8, 0, 1, 1, hair); }
    if (look.hair === "bob" || look.hair === "long") RB(3, 3, 6, 1, hair);
    // face
    const ex = f > 0 ? 5 : 4;
    RB(ex - 1, 5, 1, 1, dark); RB(ex + 2, 5, 1, 1, dark); RB(ex, 7, 2, 1, plShade(skin, 0.72)); RB(ex - 1, 6, 1, 1, "#ff9ab0"); RB(ex + 2, 6, 1, 1, "#ff9ab0");
    // extras
    if (look.extra === "glasses") { RB(3, 4, 3, 1, "#2a2438"); RB(3, 6, 3, 1, "#2a2438"); RB(6, 4, 3, 1, "#2a2438"); RB(6, 6, 3, 1, "#2a2438"); RB(5, 5, 1, 1, "#2a2438"); }
    else if (look.extra === "cap") { RB(2, 1, 8, 2, "#e8483a"); RB(f > 0 ? 8 : 0, 2, 3, 1, plShade("#e8483a", 0.8)); }
    else if (look.extra === "scarf") { RB(3, 8, 6, 1, "#ff9a3a"); RB(f > 0 ? 3 : 8, 9, 1, 3, "#ff9a3a"); }
    else if (look.extra === "band") RB(3, 2, 6, 1, "#ff5a8a");
    const fx = (p) => f > 0 ? p[0] : 12 - p[0] - p[2];
    c.fillStyle = dark; for (const p of parts) c.fillRect(Math.round(ox + (fx(p) - 0.5) * u), Math.round(oy + (p[1] - 0.5) * u), Math.round((p[2] + 1) * u), Math.round((p[3] + 1) * u));
    for (const p of parts) { c.fillStyle = p[4]; c.fillRect(Math.round(ox + fx(p) * u), Math.round(oy + p[1] * u), Math.round(p[2] * u), Math.round(p[3] * u)); }
  }
  const plKeys = { left: false, right: false, up: false };
  let plLast = 0;
  const plOn = () => !!(save.player && save.player.on);
  const plU = () => Math.max(3, Math.round(S * 0.8));
  function playerStep(t, dt) {
    const pp = save.player; if (!plOn()) return;
    const st = (window.__pl = window.__pl || { x: clamp(pp.x ?? W * 0.5, 20, W - 20), y: 0, vy: 0, face: 1, walk: 0 });
    const dir = (plKeys.right ? 1 : 0) - (plKeys.left ? 1 : 0);
    if (dir) { st.face = dir; st.x = clamp(st.x + dir * plU() * 38 * dt, 20, W - 20); st.walk += dt * 9; } else st.walk = 0;
    if (plKeys.up && st.y <= 0) { st.vy = plU() * 95; sfx("pop"); }
    if (st.y > 0 || st.vy > 0) { st.vy -= plU() * 260 * dt; st.y = Math.max(0, st.y + st.vy * dt); if (st.y === 0) st.vy = 0; }
    pp.x = st.x;
    const u = plU(), step = dir && st.y <= 0 ? (Math.floor(st.walk) % 2 ? 1 : 2) : 0;
    drawAvatar(ctx, st.x - 6 * u, GROUND - 18 * u - st.y + 3, u, plLook(), { face: st.face, step, air: st.y > 2 });
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(st.x, GROUND + 4, 6 * u * (1 - Math.min(0.4, st.y / 300)), u * 1.2, 0, 0, 7); ctx.fill();
  }
  const plSheetOpen = () => [...doc().querySelectorAll(".sheet")].some((s) => !s.hidden);
  function plKeyEvent(e, down) {
    if (!plOn() || (e.target && (e.target.tagName === "INPUT" || e.target.isContentEditable)) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (down && plSheetOpen()) return;
    const k = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up" }[e.key]; if (!k) return;
    e.preventDefault(); plKeys[k] = down;
  }
  document.addEventListener("keydown", (e) => plKeyEvent(e, true)); document.addEventListener("keyup", (e) => plKeyEvent(e, false));
  window.addEventListener("blur", () => { plKeys.left = plKeys.right = plKeys.up = false; });
  for (const b of document.querySelectorAll("#plPad button")) {
    const k = b.dataset.k, on = (v) => (e) => { e.preventDefault(); plKeys[k] = v; };
    b.addEventListener("pointerdown", on(true)); b.addEventListener("pointerup", on(false)); b.addEventListener("pointerleave", on(false)); b.addEventListener("pointercancel", on(false));
  }
  const plRefreshPad = () => { const show = plOn() && !plSheetOpen(); if ($("plPad").hidden === show) $("plPad").hidden = !show; };
  function openPlayer() {
    if (!save.player) save.player = { on: false, look: plRandom() };
    const pp = save.player, body = $("plBody"); body.innerHTML = "";
    const look = () => (pp.look = { ...plDefault(), ...pp.look });
    const redraw = () => { const c = $("plPreview").getContext("2d"); c.clearRect(0, 0, 180, 190); c.fillStyle = "rgba(255,255,255,.06)"; c.fillRect(0, 160, 180, 30); drawAvatar(c, 90 - 6 * 8, 8, 8, look(), { face: 1 }); persist(); };
    const row = (label) => { const d = doc().createElement("div"); d.className = "plRow"; const l = doc().createElement("b"); l.textContent = label; const w = doc().createElement("div"); w.className = "plChips"; d.append(l, w); body.appendChild(d); return w; };
    const chips = (label, key, opts) => { const w = row(label); for (const [v, n] of opts) { const b = doc().createElement("button"); b.textContent = n; b.className = look()[key] === v ? "on" : ""; b.onclick = () => { look()[key] = v; w.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); redraw(); }; w.appendChild(b); } };
    const swatches = (label, key, cols) => { const w = row(label); cols.forEach((col, i) => { const b = doc().createElement("button"); b.className = "plSw" + (look()[key] === i ? " on" : ""); b.style.background = col; b.setAttribute("aria-label", col); b.onclick = () => { look()[key] = i; w.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); redraw(); }; w.appendChild(b); }); };
    swatches("Skin", "skin", PL.skins); chips("Hair", "hair", PL.hairs); swatches("Hair color", "hairColor", PL.hairColors);
    chips("Top", "top", PL.tops); swatches("Top color", "topColor", PL.topColors);
    chips("Bottoms", "bottom", PL.bottoms); swatches("Bottoms color", "bottomColor", PL.bottomColors);
    swatches("Shoes", "shoes", PL.shoeColors); chips("Extra", "extra", PL.extras);
    $("plRandom").onclick = () => { pp.look = plRandom(); openPlayer(); };
    $("plShow").textContent = pp.on ? "Hide my character" : "Show my character in town";
    $("plShow").onclick = () => { pp.on = !pp.on; if (pp.on) { window.__pl = null; pp.x = W * 0.5; toast("🧍 Arrow keys ◀ ▶ walk, ▲ jumps (or use the pad on a phone)", 4); } persist(true); closeSheets(); };
    redraw(); openSheet("playerSheet");
  }
  $("meBtn").onclick = openPlayer; $("meBtn").hidden = false;
  function onKey(e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey) return;
    const open = [...doc().querySelectorAll(".sheet")].some((s) => !s.hidden);
    if (e.key === "Escape") { closeSheets(); return; }
    if (open) return;
    const k = e.key.toLowerCase();
    const act = { f: "feedBtn", n: "friendBtn", e: "eggBtn", z: "collectionBtn", g: "ghostBtn", s: "shareBtn", "?": "helpBtn", p: "popBtn" }[k];
    if (act && $(act) && !$(act).hidden) { e.preventDefault(); $(act).click(); }
    else if (k === " ") {                                   // space pets the Blip under the mouse
      const p = petAt(pointer.x, pointer.y); if (p) { e.preventDefault(); petIt(p); }
    }
  }
  document.addEventListener("keydown", onKey);

  // 📌 Pop out: put the town in a small always-on-top window (Chrome / Chromebook "Document Picture-in-Picture")
  const canPop = "documentPictureInPicture" in window && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canPop) $("popBtn").hidden = false;
  $("popBtn").onclick = async () => {
    if (view !== window) { view.close(); return; }
    let pip;
    try { pip = await window.documentPictureInPicture.requestWindow({ width: 560, height: 300 }); }
    catch (e) { toast("Couldn't pop out here. Try Chrome on a laptop or Chromebook."); return; }
    for (const sheet of document.styleSheets) {
      try {
        const st = pip.document.createElement("style");
        st.textContent = [...sheet.cssRules].map((r) => r.cssText).join("\n"); pip.document.head.appendChild(st);
      } catch (e) {
        const l = pip.document.createElement("link"); l.rel = "stylesheet"; l.href = sheet.href; pip.document.head.appendChild(l);
      }
    }
    pip.document.title = "Blipville";
    pip.document.body.classList.add("mini");
    const moved = [...document.body.children].filter((el) => el.tagName !== "SCRIPT" && el.id !== "popped");
    moved.forEach((el) => pip.document.body.appendChild(el));
    view = pip;                                        // switch first, so lookups find the moved elements
    $("popped").hidden = false;
    $("popBtn").innerHTML = "<span>⤢</span>Back";
    pip.addEventListener("resize", layout);
    pip.document.addEventListener("keydown", onKey);
    pip.addEventListener("pagehide", () => {
      const home = document.getElementById("popped");
      moved.forEach((el) => document.body.insertBefore(el, home));
      view = window;
      home.hidden = true;
      $("popBtn").innerHTML = "<span>📌</span>Pop out";
      layout(); startLoop(); persist(true);
    }, { once: true });
    layout(); startLoop();
  };
  $("popBack").onclick = () => { if (view !== window) view.close(); };

  // ⬇ Install app: Edge and Chrome (Windows laptops, Chromebooks, Android) can install Blipville as an app with its
  // own icon and window. The button only appears when the browser says it can, and never inside the installed app.
  const installed = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const wantsInstall = /[?&#]install\b/.test(location.search + location.hash);   // the website's "Get the app" link
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); installPrompt = e;
    if (installed()) return;
    $("installBtn").hidden = false;
    if (wantsInstall) { $("installBtn").classList.add("nudge"); toast("Press ⬇ Install app at the top to add Blipville to this computer!", 6); }
  });
  $("installBtn").onclick = async () => {
    if (!installPrompt) { openSheet("helpSheet"); return; }
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice.catch(() => ({}));
    if (outcome === "accepted") { installPrompt = null; $("installBtn").hidden = true; }
  };
  window.addEventListener("appinstalled", () => {
    installPrompt = null; $("installBtn").hidden = true;
    toast("Blipville is installed! Open it from the Start menu or your apps. 💜", 6);
  });
  if (wantsInstall && !installed()) setTimeout(() => {             // a browser that can't install from a button
    if (!installPrompt) toast("To install: use the install icon in the address bar, or ⋮ menu → Install. See ? for help.", 7);
  }, 4000);

  // ------------------------------------------------------------------ start
  layout();
  { // 🅿️ keep parked Blips aside (never lost), and bring back any whose name is no longer parked
    const back = (save.parkedPets || []).filter((s) => !PARKED.has(s.kind)), aside = (save.pets || []).filter((s) => PARKED.has(s.kind));
    if (back.length || aside.length) { save.parkedPets = [...(save.parkedPets || []).filter((s) => PARKED.has(s.kind)), ...aside]; save.pets = [...(save.pets || []).filter((s) => !PARKED.has(s.kind)), ...back]; }
  }
  if (save.pets && save.pets.length) {
    const away = save.lastSeen ? (Date.now() - save.lastSeen) / 3.6e6 : 0;   // hours away
    for (const s of save.pets) {
      if (!KINDS[s.kind] || !(isUnlocked(s.kind) || WORLD_OF[s.kind])) continue;   // world Blips you had stay yours
      const p = makePet(s.kind, s.color, s.name);
      p.hunger = Math.min(100, (s.hunger ?? 10) + away * 8); p.energy = s.energy ?? 100; p.hat = s.hat || null; p.hat2 = save.slot2 ? (s.hat2 || null) : null; p.tints = s.tints || {}; p.fx = s.fx || null; p.gen = GENDERS[s.gen] ? s.gen : rollGender(); p.trait = TRAITS[s.trait] ? s.trait : pick(TRAIT_IDS); p.pc = Array.isArray(s.pc) && s.pc.length === 2 && s.pc.every((c) => /^#[0-9a-f]{6}$/i.test(c)) ? s.pc : null; p.prism = !!s.prism; p.eyeLight = s.eyeLight === true ? 1 : (s.eyeLight | 0); p.pal = s.pal && typeof s.pal === "object" ? Object.fromEntries(Object.entries(s.pal).filter(([k, v]) => k.length === 1 && /^#[0-9a-f]{6}$/i.test(v))) : null; p.bond = +s.bond || 0; p.sin = SIN_OK.includes(s.sin) ? s.sin : null; p.sin2 = p.sin && SIN_OK.includes(s.sin2) && s.sin2 !== p.sin ? s.sin2 : null; p.od = Math.max(0, Math.min(3, s.od | 0));
      pets.push(p);
    }
  }
  if (!pets.length) { addPet("Blip", { name: "Blip", quiet: true }); setTimeout(() => openSheet("helpSheet"), 900); }
  if (save.noticeSeen !== "rc1-0.4") {                // one-time thank-you for beta players
    const fresh = !save.hatched.length && !save.cryptids.length && save.hearts < 20;
    save.noticeSeen = "rc1-0.4";
    if (!fresh) setTimeout(() => { toast("💜 Thanks for playing the Blipville beta! This is Release Candidate 2, the last step before 1.0, with 100 new Blips and 5 new tabs.", 7); say(pets[0], "thank you for playing!! <3", 4); }, 1200);
  }
  const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  // Limited-time thank-you Blips. A gift only counts as delivered once it has actually walked into town (or, with a full
  // town, once the player was told it's in the Zoo), so reloading or closing the page early can't lose it.
  if (!save.giftsDelivered) save.giftsDelivered = save.gifts.filter((k) => k !== "Patch");   // older saves: those already arrived
  const cdDone = () => !!(window.CountdownStars && CountdownStars.done());   // ⭐ Countdown Stars (the maintenance event)
  const isTester = (() => { try { return !!localStorage.getItem("blipville-early-code") || isMod() || isCreator(); } catch (e) { return false; } })();   // used an early access code
  const drops = (D.giftDrops || (D.giftNow ? [{ kind: D.giftNow, until: D.giftUntil, why: "" }] : []))
    .filter((d) => !save.giftsDelivered.includes(d.kind) && (!d.until || localDay() <= d.until || save.gifts.includes(d.kind) || (d.countdown && cdDone()))
                   && (!d.start || localDay() >= d.start || save.gifts.includes(d.kind))
                   && (!d.testers || isTester || save.gifts.includes(d.kind))
                   && (!d.countdown || cdDone() || save.gifts.includes(d.kind)));
  const deliverGift = (d) => {
      if (save.giftsDelivered.includes(d.kind)) return;
      if (!save.gifts.includes(d.kind)) save.gifts.push(d.kind);
      save.giftsDelivered.push(d.kind);
      const here = pets.some((p) => p.kind === d.kind);
      const g = here ? null : addPet(d.kind, { quiet: true });
      if (g) { say(g, `surprise!! i'm ${d.kind}, a gift for you 🎁`, 5); setFace(g, "happy", 2); burst(g, "heart", 8); }
      toast(`🎁 ${d.why ? d.why + " " : ""}Here's ${d.kind}, a limited-edition Blip! ` +
            (g || here ? "It's in your 📖 Zoo under Gifts too." : "Your town is full, so it's waiting in your 📖 Zoo under Gifts."), 7);
      persist(true);
  };
  drops.forEach((d, i) => setTimeout(() => deliverGift(d), 2600 + i * 7500));
  // ⚙️ The Workshop: every Gizmo has a quest. Pay its price in hearts to start it, finish it, and the Gizmo joins your town.
  // No luck involved: the price and the goal are the same for everyone.
  const GQ = D.gizmoQuests || {};
  const gizmoState = () => { save.gizmos = save.gizmos || []; save.gizmoQuests = save.gizmoQuests || {}; return save; };
  const gizmoProgress = (k) => { const q = GQ[k], s = gizmoState().gizmoQuests[k]; return !s ? 0 : Math.min(q.goal, stat(q.stat) - s.base); };
  function checkGizmos() {
    gizmoState();
    for (const k of Object.keys(save.gizmoQuests)) {
      if (save.gizmos.includes(k) || !GQ[k] || gizmoProgress(k) < GQ[k].goal) continue;
      const first = !save.gizmos.length; save.gizmos.push(k);
      if (first) for (const sk of D.groups.shopkeeper || []) if (!pets.some((q) => q.kind === sk)) { const t = addPet(sk, { quiet: true }); if (t) { say(t, "first one done! i'm moving in!", 5); burst(t, "heart", 8); } }
      const p = addPet(k, { quiet: true }); sfx("fanfare"); vibrate([20, 30, 20]);
      if (p) { say(p, "quest complete! i'm built!", 4); setFace(p, "happy", 2); burst(p, "heart", 8); }
      toast(`⚙️ Quest complete! ${k} joined your town.${p ? "" : " (Your town is full: find it in the 📖 Zoo.)"}`, 5);
      persist(true);
    }
  }
  setInterval(() => { try { checkGizmos(); } catch (e) { /* never stop the game */ } }, 2500);
  function openWorkshop() {
    gizmoState(); const list = $("workshopList"); list.innerHTML = "";
    const own = (D.groups.gizmos || []).filter((k) => save.gizmos.includes(k)).length;
    $("workshopCount").textContent = `${own}/${(D.groups.gizmos || []).length}`;
    const keeper = (D.groups.shopkeeper || [])[0], hello = $("workshopHello"); hello.innerHTML = "";
    if (keeper) { hello.appendChild(thumb(keeper, 0, false, 4)); const t = doc().createElement("div"); t.className = "gzSay";
      const ls = KINDS[keeper].lines; t.textContent = `"${ls[Math.floor(Math.random() * ls.length)]}"`; hello.appendChild(t); }
    for (const k of D.groups.gizmos || []) {
      const q = GQ[k], done = save.gizmos.includes(k), started = !!save.gizmoQuests[k], prog = gizmoProgress(k);
      const row = doc().createElement("div"); row.className = "gzRow" + (done ? " done" : started ? " going" : "");
      row.appendChild(thumb(k, 0, !done && !started, 4));
      const info = doc().createElement("div"); info.className = "gzInfo";
      info.innerHTML = `<b></b><small></small>`; info.querySelector("b").textContent = done || started ? k : "???";
      info.querySelector("small").textContent = done ? "✓ in your town" : started ? `${q.text}: ${prog}/${q.goal}` : q.text;
      row.appendChild(info);
      if (!done) {
        const b = doc().createElement("button"); b.className = "gzBuy";
        if (started) { b.textContent = "in progress"; b.disabled = true; }
        else {
          b.textContent = `Start · ${q.cost} 💖`;
          b.onclick = () => {
            if (save.hearts < q.cost) { toast(`That quest costs ${q.cost} 💖. You have ${save.hearts}.`, 3.5); return; }
            save.hearts -= q.cost; save.gizmoQuests[k] = { base: stat(q.stat) }; updateHearts(true); sfx("coin"); persist(true);
            toast(`⚙️ Quest started: ${q.text}`, 4); openWorkshop();
          };
        }
        row.appendChild(b);
      }
      list.appendChild(row);
    }
    openSheet("workshopSheet");
  }
  $("workshopBtn").hidden = false; $("workshopBtn").onclick = openWorkshop;
  // 📋 The Quest Board (appears at the drop, same day as the sky gods). Story quests: do each step in order; each step counts from when it
  // starts. The last step brings a new Blip to town. Progress is kept in save.board. Steps use the game's own counters (stat()).
  const QB = D.questBoard ? { ...D.questBoard, quests: (D.questBoard.quests || []).filter((q) => !PARKED.has(q.kind)) } : { quests: [] };
  const boardOn = () => !!QB.at && Date.now() >= Date.parse(QB.at);
  function boardStepProgress(q, st) { const s = q.steps[st.step]; return Math.max(0, stat(s.stat) - st.base); }
  function boardFound(q) {
    save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(q.kind)) save.merchKinds.push(q.kind);
    const p = addPet(q.kind, { quiet: true }); sfx("fanfare"); vibrate([20, 30, 20, 30, 40]); persist(true);
    toast(`📋 ${q.done}`, 5); if (p) say(p, pick(KINDS[q.kind].lines), 4);
  }
  function boardAdvance(q, st) {
    st.step++;
    if (st.step >= q.steps.length) { st.done = true; boardFound(q); }
    else { st.base = stat(q.steps[st.step].stat); sfx("coin"); toast(`📋 ${q.name}: step ${st.step} of ${q.steps.length} done!`, 3.5); }
    persist(true); if (!$("boardSheet").hidden) openBoard();
  }
  let boardBusy = false;
  function boardCheck() {
    if (!boardOn() || boardBusy) return;
    boardBusy = true; try { boardCheckInner(); } finally { boardBusy = false; }
  }
  function boardCheckInner() {
    for (const q of QB.quests) {
      const st = (save.board || {})[q.id]; if (!st || st.done) continue;
      while (!st.done && boardStepProgress(q, st) >= q.steps[st.step].goal) boardAdvance(q, st);
    }
  }
  function openBoard() {
    save.board = save.board || {}; boardCheck(); /* move any finished step along first */ const list = $("boardList"); list.innerHTML = "";
    for (const q of QB.quests) {
      const st = save.board[q.id], done = !!(st && st.done) || isUnlocked(q.kind);
      const card = doc().createElement("div"); card.className = "bqCard" + (done ? " done" : "");
      const head = doc().createElement("div"); head.className = "bqHead"; head.appendChild(thumb(q.kind, 0, !done && !st, 3));
      const t = doc().createElement("div"); t.innerHTML = "<b></b><small></small>"; t.querySelector("b").textContent = q.name; t.querySelector("small").textContent = q.intro; head.appendChild(t); card.appendChild(head);
      const steps = doc().createElement("ol"); steps.className = "bqSteps";
      q.steps.forEach((s, i) => {
        const li = doc().createElement("li"); const isDone = done || (st && st.step > i), isNow = st && !st.done && st.step === i;
        li.className = isDone ? "ok" : isNow ? "now" : "";
        li.textContent = isNow ? `${s.text}: ${Math.min(s.goal, boardStepProgress(q, st))}/${s.goal}` : s.text; steps.appendChild(li);
        if (isNow && boardStepProgress(q, st) >= s.goal) { const cb = doc().createElement("button"); cb.className = "gzBuy"; cb.textContent = "✅ Done! Continue"; cb.onclick = () => { boardAdvance(q, st); }; li.appendChild(cb); }
        if (isNow) { const bar = doc().createElement("div"); bar.className = "bqBar"; const f = doc().createElement("div"); f.style.width = Math.min(100, boardStepProgress(q, st) / s.goal * 100) + "%"; bar.appendChild(f); li.appendChild(bar); }
      });
      card.appendChild(steps);
      if (done) { const d = doc().createElement("div"); d.className = "bqDone"; d.textContent = `✓ ${q.kind} is in your town`; card.appendChild(d); }
      else if (!st) { const b = doc().createElement("button"); b.className = "gzBuy"; b.textContent = "Accept quest"; b.onclick = () => { save.board[q.id] = { step: 0, base: stat(q.steps[0].stat), done: false }; persist(true); sfx("coin"); toast(`📋 Quest accepted: ${q.name}`, 3.5); openBoard(); }; card.appendChild(b); }
      list.appendChild(card);
    }
    openSheet("boardSheet");
  }
  const boardRefresh = () => { const on = boardOn(); $("boardBtn").hidden = !on; if (on) boardCheck(); };
  $("boardBtn").onclick = openBoard; boardRefresh(); setInterval(boardRefresh, 3000);
  // 🕳️ a hidden Blip: tap the bottom-right corner of the screen. Every time it's a black screen with some text and his eyes, and the
  // background slowly turns into an ice-covered cavern. The 3rd time he's found. (Nothing random: every tap counts.)
  const FIND404 = { kind: "Error 404", taps: 3, lines: ["page not found.", "it's getting cold in here...", "found."], ice: [0, 0.34, 0.67, 1] };
  function drawIce(g, w, h, level, t) {                        // pixel-art ice cavern; `level` 0 = black ... 1 = fully iced over
    let seed = 404; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const grow = (th) => Math.max(0, Math.min(1, (level - th) / 0.35));
    const grad = g.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, `rgb(${2 + 6 * level},${6 + 18 * level},${15 + 34 * level})`); grad.addColorStop(1, `rgb(${3 + 10 * level},${10 + 34 * level},${24 + 58 * level})`);
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    const spike = (x, base, dir, wd, ht) => {                   // a stalactite (dir 1, from the top) or stalagmite (dir -1)
      for (let r = 0; r < ht; r++) { const f = 1 - r / ht, half = Math.max(0, Math.round(wd * f)), y = dir > 0 ? base + r : base - r;
        g.fillStyle = r > ht * 0.8 ? "#d8f4ff" : r > ht * 0.45 ? "#8cc8f0" : "#4a86b8"; g.fillRect(x - half, y, half * 2 + 1, 1);
        g.fillStyle = "#1e4a78"; g.fillRect(x - half, y, 1, 1); g.fillRect(x + half, y, 1, 1); }
    };
    for (let i = 0; i < 26; i++) { const x = Math.floor(rnd() * w), wd = 2 + Math.floor(rnd() * 4), ht = 8 + Math.floor(rnd() * h * 0.26), th = rnd() * 0.75, top = rnd() < 0.55, gr = grow(th);
      if (gr > 0) spike(x, top ? 0 : h, top ? 1 : -1, Math.max(1, Math.round(wd * gr)), Math.round(ht * gr)); }
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : 0, x = side ? w - 2 - Math.floor(rnd() * w * 0.16) : 2 + Math.floor(rnd() * w * 0.16), th = 0.35 + rnd() * 0.4, gr = grow(th);
      const ht = Math.round((14 + rnd() * h * 0.22) * gr), wd = 2 + Math.floor(rnd() * 3); if (gr > 0) { spike(x, h, -1, wd, ht); spike(x + (side ? -4 : 4), h, -1, Math.max(1, wd - 1), Math.round(ht * 0.7)); } }
    for (let i = 0; i < 70; i++) { const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h), th = rnd(), tw = (Math.sin(t * 2 + i) + 1) / 2;
      if (level > th * 0.8 && tw > 0.5) { g.fillStyle = tw > 0.9 ? "#ffffff" : "#9fdcff"; g.fillRect(x, y, 1, 1); } }
    const v = g.createRadialGradient(w / 2, h / 2, h * 0.12, w / 2, h / 2, h * 0.75); v.addColorStop(0, "rgba(0,0,0,0.7)"); v.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = v; g.fillRect(0, 0, w, h);                  // keeps the middle dark so the eyes and text stay readable
  }
  function show404() {
    if (doc().getElementById("glitch404")) return;
    save.find404 = (save.find404 || 0) + 1;
    const n = save.find404, have = (save.merchKinds || []).includes(FIND404.kind), last = n >= FIND404.taps;
    const text = have ? "404: friend found. you already have him." : FIND404.lines[Math.min(n, FIND404.taps) - 1];
    const from = have ? 1 : FIND404.ice[Math.min(n, FIND404.taps) - 1], to = have ? 1 : FIND404.ice[Math.min(n, FIND404.taps)];
    const ov = doc().createElement("div"); ov.id = "glitch404";
    ov.innerHTML = `<canvas class="g4bg"></canvas><canvas class="g4eyes" width="160" height="40"></canvas><div class="g4t">ERROR 404</div><div class="g4s"></div><div class="g4h">tap anywhere to close</div>`;
    ov.querySelector(".g4s").textContent = text; doc().body.appendChild(ov);
    const bg = ov.querySelector(".g4bg"), PX = 6; bg.width = Math.ceil(view.innerWidth / PX); bg.height = Math.ceil(view.innerHeight / PX);
    const bgc = bg.getContext("2d"), cv = ov.querySelector(".g4eyes"), g = cv.getContext("2d"); let tt = 0, alive = true; const t0 = Date.now();
    const eye = (cx, col) => { g.fillStyle = col; for (const [x, y] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) g.fillRect(cx + x * 6, 12 + y * 6, 6, 6); };
    (function frame() { if (!alive) return; tt += 0.02;
      const k = Math.min(1, (Date.now() - t0) / 3500), e = 1 - Math.pow(1 - k, 3);          // the ice grows in slowly
      drawIce(bgc, bg.width, bg.height, from + (to - from) * e, tt);
      g.clearRect(0, 0, 160, 40); const col = Math.sin(tt * 2) > 0 ? "#ff2a3a" : "#2a6aff"; g.shadowColor = col; g.shadowBlur = 12; eye(40, col); eye(102, col);
      if (Math.floor(tt * 1.7) % 9 === 0) g.clearRect(0, 18, 160, 5); requestAnimationFrame(frame); })();
    sfx("zap"); const closeAt = Date.now() + 1400;
    ov.onclick = () => {
      if (Date.now() < closeAt) return; alive = false; ov.remove();
      if (last && !have) {
        save.merchKinds = save.merchKinds || []; save.merchKinds.push(FIND404.kind);
        const p = addPet(FIND404.kind, { quiet: true }); sfx("fanfare"); vibrate([20, 30, 20, 30, 40]);
        if (p) { burst(p, "heart", 12); setFace(p, "happy", 4); }
        toast("finally after being frozen in the lines of code im free", 7, true);
      }
      persist(true);
    };
    persist(true);
  }
  doc().addEventListener("pointerdown", (ev) => {
    const W = view.innerWidth, H = view.innerHeight;
    if (ev.clientX < W - 44 || ev.clientY < H - 44 || ev.target.closest && ev.target.closest(".sheet")) return;
    if ([...doc().querySelectorAll(".sheet")].some((s) => !s.hidden)) return;
    show404();
  });
  // 🎂 Cake Day: on one day, gift boxes pop up in town. No chance involved (our motto: no gambling): every box gives hearts, and some
  // boxes are a guaranteed prize (box number -> the figure whose "Cursed Figure" color you get). The numbers come from blip.pyw.
  const CAKE = D.cakeDay || null;
  function cakeState() { if (!save.cakeDay || save.cakeDay.day !== CAKE.day) save.cakeDay = { day: CAKE.day, opened: 0, got: [] }; return save.cakeDay; }
  if (CAKE && localDay() === CAKE.day) {
    let lastBox = 0, boxEl = null, boxTimer = 0;
    const leave = () => { if (boxEl) { boxEl.remove(); boxEl = null; } clearTimeout(boxTimer); };
    function openBox() {
      const st = cakeState(); leave();
      if (st.opened >= CAKE.max) return;
      st.opened++;
      const p = pets.find((q) => !["sleep", "held"].includes(q.state)) || pets[0];
      const kind = CAKE.prizes[String(st.opened)], skin = kind ? `${kind}:${CAKE.skin_name}` : null;
      if (kind && !save.skins.includes(skin)) {
        save.skins.push(skin); st.got.push(skin);
        save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(kind)) save.merchKinds.push(kind);
        const g = pets.find((q) => q.kind === kind) || addPet(kind, { quiet: true });
        if (g) { g.color = KINDS[kind].colors.findIndex((c) => c.name === CAKE.skin_name); say(g, "...i feel strange. cursed, even.", 5); setFace(g, "happy", 2); burst(g, "heart", 10); sparkle(g, 12); }
        sfx("fanfare"); vibrate([20, 30, 20, 30, 40]);
        toast(`🎁💀 A cursed figure! ${kind}: ${CAKE.skin_name} is yours, forever. (${CAKE.max - st.opened} boxes left today)`, 8);
      } else {
        reward(p, CAKE.hearts); sfx("coin");
        toast(`🎁 Treats! +${CAKE.hearts} 💖 (${CAKE.max - st.opened} boxes left today)`, 3.5);
      }
      persist(true);
    }
    function dropBox() {
      const st = cakeState();
      if (boxEl || st.opened >= CAKE.max || document.hidden || [...doc().querySelectorAll(".sheet")].some((s) => !s.hidden)) return;
      lastBox = Date.now();
      boxEl = doc().createElement("button"); boxEl.className = "cakeBox"; boxEl.textContent = "🎁"; boxEl.setAttribute("aria-label", "Open the gift box");
      boxEl.style.left = (8 + Math.random() * 78) + "vw"; boxEl.style.top = (22 + Math.random() * 38) + "vh";
      boxEl.onclick = openBox; doc().body.appendChild(boxEl); sfx("pop");
      boxTimer = setTimeout(leave, 25000);
    }
    setTimeout(() => toast("🎂 Cake Day! Gift boxes pop up all day. Open them for treats and cursed figure colors!", 7), 5000);
    setTimeout(dropBox, 9000);
    setInterval(() => { if (!boxEl && Date.now() - lastBox > CAKE.every * 1000) dropBox(); }, 4000);
  }
  if (window.CountdownStars) CountdownStars.onDone = () => {         // ⭐ finished Countdown Stars right here: Liftoff now
    const d = (D.giftDrops || []).find((x) => x.countdown);
    if (d) setTimeout(() => deliverGift(d), 600);
  };
  function giveCodeKinds() {                              // 💎 a moderator code's very own Blip arrives once
    save.codeGifts = save.codeGifts || [];
    for (const k of (D.modCodeKinds || {})[modCode()] || []) {
      if (save.codeGifts.includes(k)) continue;
      save.codeGifts.push(k);
      const g = pets.some((p) => p.kind === k) ? null : addPet(k, { quiet: true });
      if (g) { say(g, "✨ just for you! 💎", 5); setFace(g, "happy", 2); burst(g, "heart", 8); }
      toast(`💎 ${k} is yours, and only yours! A thank-you for helping run Blipville.`, 6); persist(true);
    }
  }
  setTimeout(giveCodeKinds, 2000);
  const today = localDay();          // 📅 the player's own calendar day, the same day quests and events use
  if (saveNote) setTimeout(() => toast(saveNote, 8), 6000);                  // 💾 tell the player what happened to a damaged save
  if (save.lastDay !== today) {
    // older saves stored the UTC date, which can be "tomorrow" in local time: that day's treat was already claimed
    const claimed = typeof save.lastDay === "string" && /^\d{4}-\d\d-\d\d$/.test(save.lastDay) && save.lastDay > today;
    save.lastDay = today;
    if (!claimed) {
      bump("days");
      setTimeout(() => { reward(pets[0], 10); say(pets[0], "daily treat! +10 💖", 4); }, 1600);
    }
  }
  {                                                                                    // ✨ visit on 10 different days and the Starborn come out
    const Z = D.zodiac || [], zk = Z.map((z) => z[0]), dt = new Date(), md = (dt.getMonth() + 1) * 100 + dt.getDate();
    let sign = Z.length ? [...Z].sort((a, b) => b[1] * 100 + b[2] - (a[1] * 100 + a[2]))[0][0] : null; for (const [n, m, d] of [...Z].sort((a, b) => a[1] * 100 + a[2] - (b[1] * 100 + b[2]))) if (md >= m * 100 + d) sign = n;     // ♈ whose season is it?
    const ks = [...(D.groups.starborn || []).filter((k) => !zk.includes(k) && stat("days") >= 10), ...(sign ? [sign] : [])], need = ks.filter((k) => !(save.merchKinds || []).includes(k));
    if (need.length) {
      save.merchKinds = save.merchKinds || []; need.forEach((k) => save.merchKinds.push(k));
      setTimeout(() => { const g = pets.length < maxPets() ? addPet(need[0], { name: need[0], quiet: true }) : null; sfx("fanfare"); toast("✨ The Starborn are out tonight!", 3); if (g) { say(g, "✨ the Starborn are out tonight!", 4); burst(g, "heart", 10); } persist(true); }, 2200);
    }
  }
  updateHearts(false);
  persist();
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(true); });
  window.addEventListener("pagehide", () => persist(true));
  startLoop();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))) navigator.serviceWorker.register("sw.js").catch(() => {});
  // ------------------------------------------------------------------ Night Shift minigame
  // Survive 12 AM → 6 AM. Tap a doorway with glowing eyes to FLASH it and send that robo back to the stage.
  // A robo you're watching on camera can't move, but cameras and flashes use battery, and a camera left on one room
  // overheats after a few seconds (it switches off until it cools down). Each night won unlocks a robo.
  const NS = (() => {
    const HOUR = 20, CW = 360, CH = 300, MIDNIGHT = 3;
    const ROOMS = ["Stage", "Arcade", "Kitchen", "West Hall", "East Hall"];
    const NEXT = { Stage: ["Arcade", "Kitchen"], Arcade: ["West Hall"], Kitchen: ["East Hall"], "West Hall": ["door_L"], "East Hall": ["door_R"] };
    const NIGHTS = {
      1: { robots: ["Robo Bear"], interval: 6.0, chance: 0.55, grace: 3.4 },
      2: { robots: ["Robo Bear", "Robo Bunny"], interval: 4.4, chance: 0.66, grace: 2.2 },
      3: { robots: ["Robo Bear", "Robo Bunny", "Robo Hen"], interval: 3.9, chance: 0.75, grace: 1.9 },
      4: { robots: ["Robo Bear", "Robo Bunny", "Robo Hen", "Robo Fox"], interval: 3.7, chance: 0.78, grace: 1.7 },
    };
    if (window.__BLIP_DEV) {                                  // 🌙 the deep nights: the OLD animatronics (slower, but much more aggressive), a vent to close, and the Goldbear behind you
      const L = DEEP_KINDS;
      for (const n of [1, 2, 3, 4]) NIGHTS[n].doorCd = 3;     // ⏱️ a door has a cooldown: nobody else steps up for a few seconds after the last one
    }
    const LORE = ["I was the first one they built. Before the stage had a name.", "Lamb sang the lullaby every night. Her ear came off the day they moved the stage.", "Duck never learned to quack. They said it was cute. Then they said it was broken.",
      "Wolf kept the beat. They called his howl a malfunction.", "Moth only ever wanted one light. They gave her the vent.", "When the new crew arrived, we were boxed up in the back. Nobody turned us off.",
      "They don't crawl to hurt you. They crawl toward the light. Toward the stage.", "I stand behind you because that is where the stage is. Turn around. Look."];
    const LORE_NEW = {     // 🤖 the newer models: the Night Shift crew that replaced the old one
      1: ["Robo Bear", "Built to take over the stage. He was told to smile, so he smiles at everything, even the dark. He chases because he can't tell an audience from a doorway."],
      2: ["Robo Bunny", "Her job is the quiet one: the east hall. She hates the scraping in the vent and runs toward any light that's on."],
      3: ["Robo Hen", "Hen counts. Every night she counts the doors, and every night there is one more than before."],
      4: ["Robo Fox", "Built last, and the fastest. He found the boxes in the back room and has been trying to open them ever since."],
    };
    const loreCount = () => Math.max(save.deepLore | 0, DEEP_KINDS.filter((k) => (save.merchKinds || []).includes(k)).length * 1 + ((save.merchKinds || []).includes(DEEP_BOSS) ? 4 : 0));   // 🐻 the old crew's lore opens as you get them
    const GB = "Robo Goldbear";   // 🎙️ the lore is SPOKEN through the night: [fraction of the night, speaker, line]
    const SPEECH = {
      1: [[0.06, "Robo Bear", "Welcome to the stage. I was built to take it over."], [0.32, "Robo Bear", "I was told to smile. So I smile at everything. Even the dark."], [0.58, "All four", "Our order since the day we were switched on: nobody may be on the stage after midnight."], [0.82, "Robo Bear", "Is that an audience in the doorway? ...or just a door?"]],
      2: [[0.06, "Robo Bunny", "The east hall is mine. It's the quiet job."], [0.36, "Robo Bunny", "Something scrapes in the vent. I run toward any light that's on."], [0.72, "Robo Bunny", "Is it wrong to want to be seen?"]],
      3: [[0.06, "Robo Hen", "One door. Two doors. Three. ...four."], [0.4, "Robo Hen", "Every night I count the doors. Every night there is one more than before."], [0.76, "Robo Hen", "Don't count the vent."]],
      4: [[0.06, "Robo Fox", "I was built last, so I was built fast."], [0.4, "Robo Fox", "There are boxes in the back room. Old ones. I've been trying to open them."], [0.76, "Robo Fox", "They hum when I get close."]],
      5: [[0.04, GB, "I was the first one they built. Before the stage had a name."], [0.16, GB, "Lamb sang the lullaby every night. Her ear came off the day they moved the stage."], [0.28, GB, "Duck never learned to quack. They said it was cute. Then they said it was broken."], [0.4, GB, "Wolf kept the beat. They called his howl a malfunction."], [0.52, GB, "Moth only ever wanted one light. They gave her the vent."], [0.64, GB, "When the new crew arrived, we were boxed up in the back. Nobody turned us off."], [0.78, GB, "We were not broken. We were replaced. Tonight we come out."], [0.9, GB, "Hold the doors. Win, and they are yours."]],
      6: [[0.05, GB, "I stand behind you because that is where the stage is."], [0.28, GB, "The new crew only follow the rule. Nobody on the stage after midnight. Nobody told them we were already there."], [0.55, GB, "Turn around. Look at me. They are not lost. They are only looking."], [0.85, GB, "Almost morning."]],
    };
    const CUT = [[3, "Wind-Up Hare", "…tick… tick… tick. I have been wound up for a very long time, old friend."], [8, GB, "You kept the beat when I could not."], [12, "Wind-Up Hare", "Shall we give them the show?"], [28, GB, "Thank you for turning around. They were never lost. They were looking for the stage."], [33.5, "", "THE END 🎭"]], CUT_END = 39;
    const LORE_RULE = "All four of the newer models share one order from the day they were switched on: “Nobody may be on the stage after midnight.” Nobody told them who was already there.";
    const DEEP_UNLOCK = { 5: DEEP_KINDS };   // 🌀 Night 5 is how you get ALL the old ones
    const FAST = { "Robo Fox": 0.7 }, LAST = Math.max(...Object.keys(NIGHTS).map(Number));   // 🦊 the fox moves sooner than the others
    const REROLL = 5.7;   // 🎲 a failed roll (or a blocked door) tries again after 5.7 s
    const FLASH_COST = 3, DRAIN = 0.18, CAM_DRAIN = 0.3;
    const CAM_HOT = 8, CAM_COOL = 0.8;            // a camera overheats after 8 s on one room; cools 0.8 s per second off
    const DOORS = { L: [10, 110], R: [250, 350] };
    const cv = $("nsCanvas"), c = cv.getContext("2d");
    let g = { state: "menu" }, last = 0, raf = null, speed = 1, FONT = "sans-serif";

    const sprite = (kind, x, y, sc, face) => drawGrid(c, grid(kind, kind === "Blip" ? 0 : MIDNIGHT, { t: 0, face: face || "normal" }), x, y, sc);
    function text(str, x, y, size, color, align = "center", weight = 800) {
      c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle";
      c.fillText(str, x, y);
    }
    function wrap(str, x, y, maxW, size, color, lh) {
      c.font = `600 ${size}px ${FONT}`;
      let line = "", yy = y;
      for (const w of str.split(" ")) {
        if (c.measureText(line + w).width > maxW && line) { text(line.trim(), x, yy, size, color, "center", 600); line = ""; yy += lh; }
        line += w + " ";
      }
      text(line.trim(), x, yy, size, color, "center", 600);
    }
    function say(str, secs = 2.5) { g.msg = str; g.msgUntil = g.t + secs; }

    function start(n) {
      const cfg = NIGHTS[n];
      g = { state: "play", night: n, cfg, t: 0, battery: 100, cam: null, heat: Object.fromEntries(ROOMS.map((r) => [r, 0])), hot: new Set(), flashUntil: -1, flashSide: null, flashed: null, msg: "", msgUntil: 0,
            robots: cfg.robots.map((k, i) => ({ kind: k, room: "Stage", next: rnd(4, 9) + i * 2.5, doorSince: null })),
            vent: cfg.vent ? { crawl: null, next: rnd(...cfg.ventEvery), shutUntil: 0 } : null, gold: cfg.gold ? { since: null, next: rnd(...cfg.goldEvery) } : null, turnUntil: 0, doorCd: { L: 0, R: 0 }, script: window.__BLIP_DEV ? (SPEECH[n] || []) : [], si: 0, line: null, lineUntil: 0 };
      say(cfg.deep ? `Night ${n}. Unlimited power… but watch the vent. 🌀` : `Night ${n}, good luck! 🔦`, 3); buttons();
    }
    function flash(side) {
      if (g.state !== "play") return;
      if (g.t < g.turnUntil) { say("you're turned around!"); return; }
      if (!g.cfg.deep && g.battery < FLASH_COST) { say("not enough battery to flash!"); return; }
      if (!g.cfg.deep) g.battery -= FLASH_COST; g.cam = null; g.flashUntil = g.t + 0.4; g.flashSide = side;
      const hit = g.robots.filter((r) => r.room === "door_" + side);
      g.flashed = hit.length ? hit[0].kind : null;
      for (const r of hit) { r.room = "Stage"; r.doorSince = null; r.next = g.t + g.cfg.interval * 1.3; g.doorCd[side] = g.t + (g.cfg.doorCd || 0); }
      say(hit.length ? `*clank clank* ${hit[0].kind} ran back to the stage!` : "nothing there… this time.");
      sfx("zap"); vibrate(12); buttons();
    }
    function cam(room) {
      if (g.state !== "play" || g.battery <= 0) return;
      if (g.hot.has(room)) { say(`📷 the ${room} camera is still cooling down…`); return; }
      g.cam = room; buttons();
    }
    function closeVent() {
      if (g.state !== "play" || !g.vent) return;
      if (g.t < g.turnUntil) { say("you're turned around!"); return; }
      const v = g.vent;
      if (v.crawl) { say(`*CLANG* the vent is shut. ${v.crawl.kind} slinked away.`); v.crawl = null; v.next = g.t + rnd(...g.cfg.ventEvery); v.shutUntil = g.t + 2.5; sfx("zap"); vibrate(15); }
      else say("the vent is quiet…");
    }
    function turnAround() {
      if (g.state !== "play" || !g.gold) return;
      const o = g.gold;
      if (o.since !== null) { o.since = null; o.next = g.t + rnd(...g.cfg.goldEvery); g.turnUntil = g.t + 1.2; say("you turned. He's gone… for now.", 2.5); sfx("pop"); }
      else { g.turnUntil = g.t + 0.8; say("nothing behind you…"); }
    }
    function won() {
      const first = g.night > save.nightsWon;
      const crewNight = ROBO_BUILD && g.night <= 4 && !DEEP_UNLOCK[g.night];
      const list = crewNight ? [] : DEEP_UNLOCK[g.night] || [(g.night === LAST && g.cfg.gold ? DEEP_BOSS : null) || CREW.find((k) => D.unlocks[k] === g.night)];
      g.parts = 0;
      g.newUnlocks = list.filter((k) => k && !isUnlocked(k)); g.newUnlock = g.newUnlocks[0] || null;
      if (g.newUnlock && (DEEP_UNLOCK[g.night] || g.newUnlock === DEEP_BOSS)) { save.merchKinds = save.merchKinds || []; for (const k of g.newUnlocks) if (!save.merchKinds.includes(k)) save.merchKinds.push(k); }
      save.nightsWon = Math.max(save.nightsWon, g.night);
      g.state = "won"; reward(null, first ? 25 : 10); persist(true); sfx("fanfare"); vibrate([30, 40, 30]);
      if (window.__BLIP_DEV && g.night === LAST && g.cfg.gold) { const keep = g; g = { state: "cutscene", ct: 0, back: keep }; }
      buttons();
    }
    function endCut() { if (g.back) { g = g.back; g.state = "won"; } else g = { state: "menu" }; buttons(); }
    function drawCut() {
      const t = g.ct, open = Math.min(1, t / 2.5), close = Math.min(1, Math.max(0, (t - 35.5) / 2.5)), perf = t > 14 && t < 28;
      const spr = (kind, col, x, y, sc) => drawGrid(c, grid(kind, col, { t: 0, face: perf ? "happy" : "normal" }), x, y, sc);
      c.fillStyle = "#0a0712"; c.fillRect(0, 0, CW, CH);
      c.fillStyle = "#2a1020"; c.fillRect(0, 24, CW, 168);
      for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#341428" : "#2a1020"; c.fillRect(i * 52, 24, 26, 168); }
      if (t > 2) for (const [sx, col] of [[90, "rgba(255,230,150,"], [270, "rgba(255,200,120,"]]) {     // two spotlights, sweeping while they perform
        const sw = perf ? Math.sin(t * 1.6 + sx) * 30 : 0; c.fillStyle = col + (perf ? ".22)" : ".14)");
        c.beginPath(); c.moveTo(sx, 24); c.lineTo(sx - 50 + sw, 200); c.lineTo(sx + 50 + sw, 200); c.fill();
      }
      c.fillStyle = "#3a2a14"; c.fillRect(0, 192, CW, 20); c.fillStyle = "#2a1c0c"; c.fillRect(0, 212, CW, 10);
      if (t > 16) { c.save(); c.globalAlpha = Math.min(0.7, (t - 16) / 3 * 0.7);
        DEEP_KINDS.forEach((k, i) => spr(k, MIDNIGHT, 14 + i * 88, 118 + Math.sin(t * 4 + i) * 2 * (perf ? 1 : 0), 4)); c.restore(); }
      const bob = perf ? Math.sin(t * 6) * 4 : 0, hx = -100 + (60 + 100) * Math.min(1, Math.max(0, (t - 0.5) / 2.5)), gx = 360 - (360 - 204) * Math.min(1, Math.max(0, (t - 1) / 3));
      spr("Wind-Up Hare", 5, hx, 120 + bob, 6); spr(DEEP_BOSS, MIDNIGHT, gx, 120 - bob, 6);
      if (t < 14) { c.save(); c.translate(hx - 4, 156); c.rotate(t * 3); c.fillStyle = "#ffd23a"; c.fillRect(-9, -2, 18, 4); c.fillRect(-2, -9, 4, 18); c.restore(); }
      if (perf) for (let i = 0; i < 9; i++) { c.globalAlpha = 0.85; text(i % 2 ? "♪" : "♫", 30 + (i * 41) % 300, 190 - ((t * 34 + i * 23) % 130), 16, i % 3 ? "#ffd23a" : "#ff9fc8"); c.globalAlpha = 1; }
      if (t > 14) { c.save(); c.globalAlpha = 0.85; ["Robo Bear", "Robo Bunny", "Robo Hen", "Robo Fox"].forEach((k, i) => spr(k, MIDNIGHT, 28 + i * 80, 236 + Math.sin(t * 4 + i * 2) * 3, 3)); c.restore(); }
      const cw = Math.max(1 - open, close) * CW / 2 + 4; c.fillStyle = "#7a1424"; c.fillRect(0, 0, cw, 224); c.fillRect(CW - cw, 0, cw, 224); c.fillRect(0, 0, CW, 24);
      const L = CUT.filter((l) => t >= l[0]).pop();
      if (L && (t - L[0] < 5.5 || L === CUT[CUT.length - 1])) {
        c.fillStyle = "rgba(8,6,14,.88)"; c.fillRect(8, 30, CW - 16, 48);
        if (L[1]) text(L[1], CW / 2, 41, 10, L[1] === GB ? "#ffd23a" : "#9ad8ff", "center", 800);
        wrap(L[2], CW / 2, L[1] ? 58 : 54, CW - 36, L[1] ? 10 : 18, "#f4e8d0", 13);
      }
    }
    function _unused() {}
    function update(dt) {
      g.t += dt;
      while (g.si < g.script.length && g.t >= g.script[g.si][0] * 6 * HOUR) { g.line = g.script[g.si++]; g.lineUntil = g.t + 7; sfx("pop"); }
      if (!g.cfg.deep) g.battery = Math.max(0, g.battery - (DRAIN + (g.cam ? CAM_DRAIN : 0)) * dt);
      if (g.battery <= 0 && g.cam) { g.cam = null; say("the battery died… 🔋 lights out!", 4); buttons(); }
      for (const room of ROOMS) {                               // cameras heat up while watched and cool down while off
        if (room === g.cam) {
          g.heat[room] += dt;
          if (g.heat[room] >= CAM_HOT) { g.hot.add(room); g.cam = null; say(`📷 the ${room} camera overheated! check another room`, 3); buttons(); }
        } else {
          g.heat[room] = Math.max(0, g.heat[room] - CAM_COOL * dt);
          if (g.heat[room] === 0 && g.hot.delete(room)) buttons();
        }
      }
      if (g.vent) {                                             // 🌀 the vent: something crawls in. Close it in time!
        const v = g.vent;
        if (!v.crawl && g.t >= v.next && g.t >= v.shutUntil) { v.crawl = { kind: pick(g.cfg.vent), since: g.t }; say("*scrrrape…* something is in the vent! 🌀", 3); sfx("whoosh"); vibrate(20); }
        else if (v.crawl && g.t - v.crawl.since > g.cfg.ventGrace) { g.state = "caught"; g.caughtBy = v.crawl.kind; sfx("boing"); vibrate(200); buttons(); return; }
      }
      if (g.gold) {                                             // 🐻 the Goldbear appears behind you. Turn around!
        const o = g.gold;
        if (o.since === null && g.t >= o.next) { o.since = g.t; const n = Math.min(LORE.length - 1, save.deepLore | 0); g.lore = LORE[n]; save.deepLore = Math.max(save.deepLore | 0, n + 1); persist(true); say("🐻 " + LORE[n], 5); sfx("whoosh"); vibrate([40, 30, 40]); }
        else if (o.since !== null && g.t - o.since > g.cfg.goldGrace) { g.state = "caught"; g.caughtBy = DEEP_BOSS; sfx("boing"); vibrate(200); buttons(); return; }
      }
      for (const r of g.robots) {
        if (r.room.startsWith("door")) {
          if (g.t - r.doorSince > g.cfg.grace) { g.state = "caught"; g.caughtBy = r.kind; sfx("boing"); vibrate(200); buttons(); return; }
          continue;
        }
        if (g.t < r.next) continue;
        r.next = g.t + g.cfg.interval * rnd(0.7, 1.3) * (FAST[r.kind] || 1);
        if (g.cam === r.room) continue;                         // being watched: frozen
        if (g.cfg.roll) { g.lastRoll = 1 + Math.floor(Math.random() * 10); if (g.lastRoll < g.cfg.roll) { r.next = g.t + REROLL; continue; } }   // 🎲 the new system: roll a d10, a 5 or above to move
        else if (Math.random() >= g.cfg.chance) continue;
        {
          const to = pick(NEXT[r.room]);
          if (to.startsWith("door") && g.cfg.doorCd) {
            const side = to.slice(5);
            if (g.t < g.doorCd[side] || g.robots.some((o) => o.room === to)) { if (g.cfg.roll) r.next = g.t + REROLL; continue; }     // that door is on cooldown / taken: wait in the hall
            g.doorCd[side] = g.t + (g.cfg.doorCd || 0) + g.cfg.grace;
          }
          r.room = to;
          if (r.room.startsWith("door")) r.doorSince = g.t;
          else if (r.room.endsWith("Hall")) say("you hear clanking on the " + (r.room === "West Hall" ? "left…" : "right…"));
        }
      }
      if (g.t >= 6 * HOUR) won();
    }

    // ---- drawing
    function drawMenu() {
      c.fillStyle = "#0c0b14"; c.fillRect(0, 0, CW, CH);
      text("NIGHT SHIFT 🌙", CW / 2, 30, 24, "#e8e4ff");
      wrap("Survive from 12 AM to 6 AM. Glowing eyes in a doorway? Tap that door to FLASH it. A robo you watch on camera can't move, but a cam left on one room overheats, and everything uses battery!",
           CW / 2, 64, CW - 30, 12.5, "#b8b2d8", 17);
      D.groups.nightShift.forEach((k, i) => {
        const x = CW / 2 - 42 * (D.groups.nightShift.length - 1) + i * 84, open = isUnlocked(k);
        if (open || save.peeked.includes(k)) sprite(k, x - 24, 156, 3); else drawGrid(c, grid(k, 0, { t: 0, silhouette: true }), x - 24, 156, 3);
        text(open ? k : "🔒 " + (save.peeked.includes(k) ? k : "???"), x, 208, 11, open ? "#e8e4ff" : "#7a7598");
        text(`Night ${D.unlocks[k]}`, x, 224, 10, "#7a7598", "center", 600);
      });
      text("Your progress is saved.", CW / 2, 276, 11, "#7a7598", "center", 600);
    }
    function drawOffice() {
      const dark = g.battery <= 0;
      c.fillStyle = dark ? "#0e0c18" : "#1b1830"; c.fillRect(0, 0, CW, CH);
      c.fillStyle = dark ? "#0a0912" : "#14121f"; c.fillRect(0, 230, CW, CH - 230);
      if (!dark) {
        c.fillStyle = "#2a3a5a"; c.fillRect(150, 60, 60, 46); c.fillStyle = "#fff"; c.fillRect(160, 70, 3, 3); c.fillRect(192, 86, 3, 3);
        c.fillStyle = "#3a2e4a"; c.fillRect(120, 196, 120, 12); c.fillStyle = "#2a2238"; c.fillRect(128, 208, 8, 40); c.fillRect(224, 208, 8, 40);
        sprite("Blip", 150, 157, 3, "happy");
        c.fillStyle = "#ffd27a"; c.beginPath(); c.moveTo(206, 156); c.lineTo(226, 156); c.lineTo(232, 170); c.lineTo(200, 170); c.fill();
        c.fillStyle = "#8a7a9a"; c.fillRect(214, 170, 3, 26);
      }
      if (g.vent) {                                             // the vent grate above the desk
        const cr = g.vent.crawl, shake = cr ? Math.sin(g.t * 40) * 1.5 : 0;
        c.fillStyle = "#0a0912"; c.fillRect(218 + shake, 48, 36, 26); c.strokeStyle = cr ? "#ff4a5a" : "#3a3360"; c.lineWidth = 2; c.strokeRect(218 + shake, 48, 36, 26);
        c.fillStyle = cr ? "#3a1a22" : "#1a1830"; for (let i = 0; i < 4; i++) c.fillRect(221 + shake, 52 + i * 6, 30, 3);
        if (cr && Math.floor(g.t * 4) % 3 !== 0) { c.fillStyle = KINDS[cr.kind].colors[MIDNIGHT].e; c.fillRect(226 + shake, 58, 5, 5); c.fillRect(240 + shake, 58, 5, 5); }
        text("VENT", 236, 82, 9, cr ? "#ff4a5a" : "#5a5380", "center", 700);
      }
      if (g.gold && g.gold.since !== null) {                    // 🐻 big, dark and golden, right behind the chair
        const k = (g.t - g.gold.since) / g.cfg.goldGrace; c.save(); c.globalAlpha = 0.55 + 0.4 * Math.min(1, k);
        sprite(DEEP_BOSS, CW / 2 - 60, 60 + Math.sin(g.t * 3) * 2, 7.5); c.restore();
        text("BEHIND YOU", CW / 2, 150, 16, "#ffd23a");
        if (g.lore) wrap(g.lore, CW / 2, 172, CW - 60, 9.5, "#f4e8b8", 12);
      }
      for (const side of ["L", "R"]) {
        const [x0, x1] = DOORS[side], flashing = g.t < g.flashUntil && g.flashSide === side;
        c.fillStyle = flashing ? "#f6eec0" : "#040308"; c.fillRect(x0, 40, x1 - x0, 200);
        c.strokeStyle = "#3a3360"; c.lineWidth = 3; c.strokeRect(x0, 40, x1 - x0, 200);
        if (flashing && g.flashed) sprite(g.flashed, x0 + 2, 100, 6);
        const robot = g.robots.find((r) => r.room === "door_" + side);
        if (robot && !flashing && Math.floor(g.t * 3 + (side === "R" ? 1 : 0)) % 7 !== 0) {
          c.fillStyle = KINDS[robot.kind].colors[MIDNIGHT].e;
          c.fillRect(x0 + 28, 128, 12, 12); c.fillRect(x0 + 60, 128, 12, 12);
        }
        text(side === "L" ? "◀ tap to flash" : "tap to flash ▶", (x0 + x1) / 2, 254, 10, "#7a7598", "center", 700);
      }
    }
    function drawCamera() {
      const room = g.cam;
      c.fillStyle = "#101a14"; c.fillRect(0, 0, CW, CH); c.fillStyle = "#0b130e"; c.fillRect(0, 210, CW, CH - 210);
      if (room === "Stage") { c.fillStyle = "#3a1420"; for (let i = 0; i < 9; i++) c.fillRect(14 + i * 38, 40, 16, 170); c.fillStyle = "#2a2010"; c.fillRect(10, 202, CW - 20, 14); }
      else if (room === "Arcade") for (let i = 0; i < 4; i++) { const x = 24 + i * 84; c.fillStyle = "#1a1a3a"; c.fillRect(x, 100, 46, 110); c.fillStyle = "#2a6a5a"; c.fillRect(x + 8, 112, 30, 26); }
      else if (room === "Kitchen") { c.fillStyle = "#2a2a2a"; c.fillRect(14, 160, CW - 28, 50); c.fillStyle = "#3a3a3a"; for (let i = 0; i < 6; i++) c.fillRect(22 + i * 56, 96, 38, 30); }
      else { c.fillStyle = "#162016"; c.beginPath(); c.moveTo(0, 40); c.lineTo(CW / 2 - 40, 110); c.lineTo(CW / 2 - 40, 200); c.lineTo(0, 280); c.fill();
             c.beginPath(); c.moveTo(CW, 40); c.lineTo(CW / 2 + 40, 110); c.lineTo(CW / 2 + 40, 200); c.lineTo(CW, 280); c.fill(); }
      const here = g.robots.filter((r) => r.room === room), sc = here.length > 2 ? 4 : 6;
      here.forEach((r, i) => sprite(r.kind, CW / 2 - here.length * 8 * sc - (here.length - 1) * 4 + i * (16 * sc + 8), 120, sc));
      for (let i = 0; i < 22; i++) { c.fillStyle = pick(["#1e2a22", "#26332a", "#18221b"]); c.fillRect(0, Math.random() * CH, CW, 1); }
      text(`● CAM ${ROOMS.indexOf(room) + 1} · ${room.toUpperCase()}`, 10, 44, 12, "#ff4a5a", "left");
      text(here.length ? "watching: it can't move" : "empty", CW - 10, 44, 10, "#9ad8a8", "right", 700);
      const heat = Math.min(1, g.heat[room] / CAM_HOT);         // 🌡️ how close this camera is to overheating
      text("🌡️ HEAT", 10, CH - 52, 10, "#9ad8a8", "left", 700);
      c.fillStyle = "#3a3360"; c.fillRect(70, CH - 59, 104, 14); c.fillStyle = "#101a14"; c.fillRect(72, CH - 57, 100, 10);
      c.fillStyle = heat < 0.5 ? "#5ad87a" : heat < 0.8 ? "#ffd23a" : "#ff4a5a"; c.fillRect(72, CH - 57, 100 * heat, 10);
    }
    function drawPlay() {
      if (g.cam) drawCamera(); else drawOffice();
      c.fillStyle = "#08070e"; c.fillRect(0, 0, CW, 28);
      const hour = Math.floor(g.t / HOUR);
      text(`NIGHT ${g.night}`, 10, 14, 12, "#e8e4ff", "left");
      text(hour === 0 ? "12 AM" : `${hour} AM`, CW / 2, 14, 14, "#ffd23a");
      const b = g.cfg.deep ? 100 : g.battery; c.strokeStyle = "#3a3360"; c.lineWidth = 2; c.strokeRect(CW - 104, 7, 60, 14);
      c.fillStyle = b > 50 ? "#5ad87a" : b > 20 ? "#ffd23a" : "#ff4a5a"; c.fillRect(CW - 102, 9, 56 * b / 100, 10);
      text(g.cfg.deep ? "∞" : `${Math.floor(b)}%`, CW - 8, 14, 11, "#e8e4ff", "right");
      if (g.line && g.t < g.lineUntil) {
        c.fillStyle = "rgba(8,6,14,.86)"; c.fillRect(8, 32, CW - 16, 44);
        text(g.line[1] + ":", CW / 2, 42, 9.5, g.line[1] === GB ? "#ffd23a" : "#9ad8ff", "center", 800);
        wrap(g.line[2], CW / 2, 58, CW - 36, 10, "#f4e8d0", 12);
      }
      if (g.t < g.msgUntil) {
        c.fillStyle = "rgba(8,7,14,.9)"; c.fillRect(8, CH - 30, CW - 16, 24);
        text(g.msg, CW / 2, CH - 18, 11.5, "#e8e4ff", "center", 700);
      }
    }
    function drawLore() {
      c.fillStyle = "#16100a"; c.fillRect(0, 0, CW, CH);
      let y;
      if ((g.page | 0) === 0) {
        text("🤖 THE NEWER MODELS", CW / 2, 24, 17, "#8ad8ff"); y = 50;
        for (const n of [1, 2, 3, 4]) { if (save.nightsWon >= n) { const [k, t] = LORE_NEW[n]; text(k, CW / 2, y, 11, "#8ad8ff"); wrap(t, CW / 2, y + 14, CW - 36, 9.5, "#d8ecf6", 12); y += 52; } else { text("· · ·", CW / 2, y + 8, 12, "#3a4a5a"); y += 28; } }
        if (save.nightsWon >= 4) wrap(LORE_RULE, CW / 2, y + 2, CW - 36, 9, "#9ab8c8", 11.5);
      } else {
        text("🐻 THE OLD CREW", CW / 2, 24, 17, "#ffd23a");
        const n = Math.min(LORE.length, loreCount()); y = 54;
        for (let i = 0; i < LORE.length; i++) { if (i < n) { wrap(LORE[i], CW / 2, y, CW - 40, 10, "#f4e8b8", 13); y += 30; } else { text("· · ·", CW / 2, y, 12, "#5a4a2a"); y += 22; } }
      }
    }
    function drawCaught() {
      c.fillStyle = "#14081a"; c.fillRect(0, 0, CW, CH);
      sprite(g.caughtBy, CW / 2 - 56, 30, 7);
      text("GOTCHA! 🤖", CW / 2, 200, 26, "#ff4a6a");
      wrap(`${g.caughtBy} got into the office. (it just wanted a hug)`, CW / 2, 238, CW - 40, 13, "#d8c8f0", 18);
    }
    function drawWon() {
      c.fillStyle = "#2a1a3a"; c.fillRect(0, 0, CW, CH); c.fillStyle = "#ffb86a"; c.fillRect(0, CH - 70, CW, 70);
      text("6 AM 🌅", CW / 2, 34, 26, "#ffd23a");
      text(`You survived Night ${g.night}!`, CW / 2, 66, 15, "#e8e4ff");
      sprite(g.newUnlock || "Blip", CW / 2 - 40, 88, 5, "happy");
      if (window.__BLIP_DEV && LORE_NEW[g.night]) { c.fillStyle = "rgba(20,12,30,.9)"; c.fillRect(14, 196, CW - 28, 62); wrap(LORE_NEW[g.night][1], CW / 2, 210, CW - 44, 9.5, "#d8ecf6", 12); }
      if (g.night === LAST && g.cfg.gold) { c.fillStyle = "rgba(20,12,30,.9)"; c.fillRect(14, 206, CW - 28, 50); wrap("“Thank you for turning around. They were never lost. They were looking for the stage.” 🐻", CW / 2, 225, CW - 50, 10, "#f4e8b8", 13); }
      wrap(g.newUnlock ? (g.newUnlocks.length > 1 ? `UNLOCKED: ${g.newUnlocks.map((k) => k.replace("Robo ", "")).join(", ")}! Bring them to town from here or the 📖 Zoo.` : `UNLOCKED: ${g.newUnlock}! Bring it to town from here or the 📖 Zoo.`) : g.night === LAST ? "You beat every night. The whole crew is yours! 🏆" : "Blip is proud of you.",
           CW / 2, 175, CW - 40, 13, "#ffffff", 18);
    }
    function frame(ts) {
      if ($("nsSheet").hidden) { raf = null; return; }
      const t = ts / 1000, dt = Math.min(0.25, t - (last || t)) * speed; last = t;
      if (g.state === "play") update(dt);
      if (g.state === "cutscene") { g.ct += dt; if (g.ct >= CUT_END) endCut(); }
      c.setTransform(cv.width / CW, 0, 0, cv.height / CH, 0, 0); c.imageSmoothingEnabled = false;
      ({ menu: drawMenu, play: drawPlay, caught: drawCaught, won: drawWon, lore: drawLore, cutscene: drawCut })[g.state]();
      raf = requestAnimationFrame(frame);
    }

    // ---- buttons under the screen
    function btn(label, fn, cls = "") { const b = document.createElement("button"); b.textContent = label; b.className = cls; b.onclick = fn; return b; }
    function buttons() {
      const box = $("nsButtons"); box.innerHTML = ""; let r2n = null;
      const row = () => { const r = document.createElement("div"); r.className = "nsRow"; box.appendChild(r); return r; };
      if (g.state === "menu") {
        const r = row();
        for (const n of Object.keys(NIGHTS).map(Number)) {
          if (n === 5) { const note = document.createElement("div"); note.className = "nsRow"; box.appendChild(note); r2n = note; }
          const b = btn(`Night ${n}${n <= save.nightsWon ? " ✓" : ""}`, () => start(n), n === Math.min(save.nightsWon + 1, LAST) ? "primary" : "");
          const ownCrew = CREW.every((k) => isUnlocked(k)), ownAll = ownCrew && DEEP_KINDS.every((k) => isUnlocked(k));
          b.disabled = n > save.nightsWon + 1 || (n >= 5 && !ownCrew) || (n === 6 && !ownAll);              // the new crew only after the old crew; the Goldbear only after everyone
          (n >= 5 ? r2n : r).appendChild(b);
        }
        if (window.__BLIP_DEV && (save.nightsWon > 0 || loreCount() > 0)) { const rl = row(); rl.appendChild(btn("📖 Robo lore", () => { g = { state: "lore", page: 0 }; buttons(); })); }
      } else if (g.state === "cutscene") {
        const rl = row(); rl.appendChild(btn("Skip ⏭", endCut));
      } else if (g.state === "lore") {
        const rl = row(); rl.appendChild(btn("◀ Back", menu, "primary"));
        if (save.nightsWon >= LAST && (save.merchKinds || []).includes(DEEP_BOSS)) rl.appendChild(btn("🎭 Finale", () => { g = { state: "cutscene", ct: 0, back: null }; buttons(); }));
        rl.appendChild(btn(g.page ? "🤖 Newer models" : "🐻 The old crew", () => { g.page = g.page ? 0 : 1; buttons(); }));
      } else if (g.state === "play") {
        const r = row();
        r.appendChild(btn("◀ FLASH", () => flash("L"), "flash"));
        r.appendChild(btn("🪑 Office", () => { g.cam = null; buttons(); }, g.cam ? "" : "on"));
        r.appendChild(btn("FLASH ▶", () => flash("R"), "flash"));
        if (g.cfg.deep) {
          const rd = row(); rd.appendChild(btn("🌀 CLOSE VENT", closeVent, "flash"));
          if (g.cfg.gold) rd.appendChild(btn("↩ TURN AROUND", turnAround, "flash"));
        }
        const r2 = row(); r2.classList.add("cams");
        ROOMS.forEach((room, i) => r2.appendChild(btn(`📷${i + 1}\n${room.replace(" Hall", "")}`, () => cam(room), g.cam === room ? "on" : g.hot.has(room) ? "hot" : "")));
      } else if (g.state === "caught") {
        const r = row(); r.appendChild(btn(`Try Night ${g.night} again`, () => start(g.night), "primary")); r.appendChild(btn("Menu", menu));
      } else {
        const r = row();
        if (g.newUnlock) {
          const ks = g.newUnlocks;
          r.appendChild(btn(ks.length > 1 ? "Bring them to town 🐾" : "Bring it to town 🐾", () => {
            closeSheets(); for (const k of ks) { const p = addPet(k, { color: MIDNIGHT, quiet: true }); if (p) say_(p, "*whirr* ...i'm free! hi!!", 4); }
          }, "primary"));
        } else if (g.night < LAST) r.appendChild(btn(`Night ${g.night + 1} ▶`, () => start(g.night + 1), "primary"));
        r.appendChild(btn("Menu", menu));
      }
    }
    function menu() { g = { state: "menu" }; buttons(); }
    function open() {
      FONT = getComputedStyle(document.body).fontFamily;
      const dpr = Math.min(window.devicePixelRatio || 1, 3); cv.width = CW * dpr; cv.height = CH * dpr;
      menu(); openSheet("nsSheet"); last = 0; if (!raf) raf = requestAnimationFrame(frame);
    }
    cv.addEventListener("pointerdown", (e) => {
      if (g.state !== "play" || g.cam) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * CW / r.width;
      if (x < DOORS.L[1] + 10) flash("L"); else if (x > DOORS.R[0] - 10) flash("R");
    });
    return { open, start, flash, cam, closeVent, turnAround, state: () => g, setSpeed: (v) => { speed = v; } };
  })();
  const say_ = say;
  $("nightBtn").onclick = () => NS.open();

  // ------------------------------------------------------------------ maintenance mode
  // One switch for every version of Blipville: status.json in the repo ("web" is this one). Turned on/off with the
  // "Maintenance mode" button on GitHub. We read it straight from GitHub (fresh within a few minutes), then from this site.
  const STATUS_URLS = ["https://raw.githubusercontent.com/Johnblip189/Blipville/main/status.json", "../status.json"];
  // 🎟️ early access codes: a valid code is remembered on this device and opens the 1.0 early access (in /early/) during
  // maintenance. Only the codes' fingerprints (SHA-256) are stored here, never the codes themselves.
  const EARLY_HASHES = ["9912092ed34702febd9e54f7035b19ab72bf054cebbe38de1161286b863ac6c7", "6d90cbf3483607a667d8a787fcba2ffedbe5959b003a79797e882cf695880c07", "43a83ddfe51fc724ddab9b06adebdd9c1d67c5933546285eced02e943690b024", "25193bec0c0f2d4f89a05f82d4f5e170dd002fb410d6410c5da96c594447885a", "a1c3b063d196e3b16f60441189c069cecaa7500e6f66c75d76c3f61130708849", "804c9e2f83dbf465de9142c1d2f39705c47857c0c3db644f01242254e0172be8"   /* alpha tester */];
  const EARLY_KEY = "blipville-early-code", IN_EARLY = /\/early\//.test(location.pathname);
  const normCode = (t) => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  async function sha256(t) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  async function earlyOk() {
    if (isCreator() || isMod()) return true;               // creators and moderators can always play
    try { const c = localStorage.getItem(EARLY_KEY); return !!c && EARLY_HASHES.includes(await sha256(normCode(c))); } catch (e) { return false; }
  }
  function earlyGate() {
    $("maint").hidden = false;
    $("maintTitle").textContent = "🎟️ Blipville 1.0 early access";
    $("maintMsg").textContent = "Enter your early access code to play Blipville 1.0 before everyone else!";
  }
  $("earlyGo").onclick = async () => {
    const code = normCode($("earlyCode").value), h = code ? await sha256(code) : "";
    const role = (D.creator && h === D.creator.hash) ? "blipville-creator" : (D.modHashes || []).includes(h) ? "blipville-mod" : null;
    if (role) { try { localStorage.setItem(role, h); } catch (e) { /* private mode */ } }      // creators and mods can always play
    if (code && (role || EARLY_HASHES.includes(h))) {
      if (!role) { try { localStorage.setItem(EARLY_KEY, code); } catch (e) { /* private mode: it just won't be remembered */ } }
      $("earlyMsg").textContent = "🎉 Unlocked! Opening Blipville 1.0…"; sfx("fanfare");
      setTimeout(() => { if (IN_EARLY) location.reload(); else location.href = "../early/"; }, 900);
    } else $("earlyMsg").textContent = "That code doesn't work. Check it for typos!";
  };
  if (IN_EARLY) earlyOk().then((ok) => { if (!ok) earlyGate(); });
  // 📣 Announcements: the team adds them to status.json ("Announcement" button on GitHub) and every player sees them
  // within a couple of minutes: a toast, then the 📣 button keeps the list. Which ones you've read is remembered here.
  const NEWS_READ = "blipville-news-read";
  let newsItems = [], newsToasted = new Set();
  const newsReadSet = () => { try { return new Set(JSON.parse(localStorage.getItem(NEWS_READ) || "[]")); } catch (e) { return new Set(); } };
  function newsLive(a) {
    if (!a || !a.id || !(a.title || a.text)) return false;
    const t = Date.now(), f = a.from ? Date.parse(a.from) : 0, u = a.until ? Date.parse(a.until) : Infinity;
    return !(t < f) && !(t > u);
  }
  function news(list) {
    newsItems = (Array.isArray(list) ? list : []).filter(newsLive).slice(-20).reverse();      // newest first
    const btn = $("newsBtn"); btn.hidden = !newsItems.length;
    const seen = newsReadSet(), unread = newsItems.filter((a) => !seen.has(a.id));
    btn.classList.toggle("dot", unread.length > 0);
    const fresh = unread.filter((a) => !newsToasted.has(a.id));
    if (fresh.length && $("newsSheet").hidden) { fresh.forEach((a) => newsToasted.add(a.id)); const m = "📣 " + (fresh[0].title || fresh[0].text); setTimeout(() => toast(m, 6), 1500); }
    if (!$("newsSheet").hidden) newsDraw();
  }
  function newsDraw() {
    const box = $("newsList"); box.textContent = "";
    for (const a of newsItems) {
      const d = document.createElement("div"); d.className = "newsItem " + (["event", "update", "news"].includes(a.type) ? a.type : "news");
      const h = document.createElement("b"); h.textContent = ({ event: "🎉 ", update: "🆕 ", news: "📰 " }[a.type] || "📰 ") + (a.title || "");
      const p = document.createElement("div"); p.textContent = a.text || "";
      d.append(h, p);
      if (a.link && /^https:\/\//.test(a.link)) { const l = document.createElement("a"); l.href = a.link; l.target = "_blank"; l.rel = "noopener"; l.textContent = a.link_text || "More info"; d.append(l); }
      box.append(d);
    }
    if (!newsItems.length) box.textContent = "Nothing new right now.";
  }
  // GitHub keeps each copy of status.json for a few minutes, so ask both places and use whichever has more news
  async function newsPull() {
    const got = await Promise.all(STATUS_URLS.map((u) => fetch(`${u}?t=${Date.now()}`, { cache: "no-store" }).then((r) => r.ok ? r.json() : null).catch(() => null)));
    const all = new Map();
    for (const st of got) for (const a of (st && Array.isArray(st.announcements) ? st.announcements : [])) if (a && a.id && !all.has(a.id)) all.set(a.id, a);
    if (got.some(Boolean)) news([...all.values()].sort((x, y) => String(x.id).localeCompare(String(y.id), "en", { numeric: true })));
  }
  $("newsBtn").onclick = () => {
    newsPull();
    newsDraw(); openSheet("newsSheet");
    try { localStorage.setItem(NEWS_READ, JSON.stringify([...new Set([...newsReadSet(), ...newsItems.map((a) => a.id)])].slice(-200))); } catch (e) { /* private mode */ }
    $("newsBtn").classList.remove("dot");
  };
  async function checkStatus() {
    for (const url of STATUS_URLS) {
      try {
        const res = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) continue;
        const st = await res.json();
        newsPull().catch(() => {});                  // announcements never stop the game
        let closed = typeof st.maintenance === "object" ? !!(st.maintenance && st.maintenance.web) : !!st.maintenance;
        if (IN_EARLY) {                              // early access ignores maintenance, but needs a code
          if (!(await earlyOk())) { earlyGate(); return st; }
          closed = !!(st.maintenance && st.maintenance.early);
        }
        $("maint").hidden = !closed;
        if (closed && !IN_EARLY && await earlyOk()) { location.href = "../early/"; return st; }   // this device has a code
        if (closed) {
          $("maintMsg").textContent = st.message || "We're fixing things up. Back soon!";
          $("maintLink").hidden = !st.link;
          if (st.link) { $("maintLink").href = st.link; $("maintLink").textContent = st.link_text || "More info"; }
        }
        return st;
      } catch (e) { /* offline or blocked: try the next one */ }
    }
    return null;                                    // can't tell: let them keep playing
  }
  $("maintRetry").onclick = () => { $("maintRetry").textContent = "Checking…"; checkStatus().finally(() => { $("maintRetry").textContent = "Check again"; }); };
  checkStatus(); setInterval(checkStatus, 60 * 1000);

  if (window.__BLIP_DEV) window.__arenaTest = (mine, theirs) => { closeSheets(); arenaBattle = newBattle(mine, theirs, "Test", 0); openSheet("arenaSheet"); $("arenaLobby").hidden = true; $("arenaFight").hidden = false; battleFx(arenaBattle, { kind: "enter" }); drawBattle(); return arenaBattle; };
  window.blipvilleGo = { kaijuLeft, sheet: () => pets[0] && openPetSheet(pets[0]), dodo: { force: () => { nextDodo = -1; }, state: () => dodo, tap: dodoTap }, fight: { newBattle, actMove, active, fighter }, warped: { clock: warpedFromClock, start: startWarped, state: () => warped, step: (t) => warped && arenaBattle && lightStep(t, arenaBattle) },  time: { open: () => window.BlipTime && window.BlipTime.open() }, moon: { open: () => window.BlipMoon.open(), ready: moonReady, at: moonAt, pos: sunMoonPos, api: () => window.BlipMoon }, board: { open: openBoard, check: boardCheck, on: boardOn, state: () => save.board }, sky: { eligible: () => SKY_KINDS.filter((k) => !isUnlocked(k) && skyDropped(k) && (SKYG[k].when === "day") === skyIsDay()), call: () => skyCall, force: (k) => { skyCall = { kind: k, t0: now(), until: now() + 50 }; }, cut: startSkyCut, found: skyFound, open: () => skyCutOpen, pos: sunMoonPos, scenes: SKYSCENES }, transfer: { code: transferCodeFor, read: readTransferCode, open: openTransfer, pick: (a) => { xferPick = a.slice(); }, lock: lockTransfer }, chase: { cut: () => startMimicCut(pets[0], () => { pets[0].mimicUntil = now() + 10; }), cutOpen: () => MCUT.open, start: () => startChase(null), debug: () => CHASE.debug, slip: () => { if (pets[0]) pets[0].mimicUntil = now() + 8; } }, bag: { form: drawNexusForm, weapon: drawWeaponSprite, give: giveItem, take: takeItem, has: hasItem, open: openBag, items: ITEMS }, apex: { open: openNexus, check: apexCheck, award: apexAward, trials: TRIALS, start: startTrial, battle: () => arenaBattle, draw: () => drawBattle() }, cookies: () => cookies, chat: { open: openChat, show: chatShow }, dream: { open: openDream, game: () => dreamGame, rewrite: badDreamRewrite, rest: (v) => { dreamRest = v; } }, pets, save, addPet, grid, glitching, petIt, feed, nap, openEgg, openZoo, openPetSheet, hatCells, currentSeason,
                         nightShift: NS, checkStatus, sighting: () => sighting, tapSighting: () => sighting && befriend(), checkTrophies, openTrophies, ghostAlpha, openArena, battleCodeFor, readBattleCode, arena: () => arenaBattle, arenaTick, arenaPick, aiMove, musicNow: () => music.name, spawnSighting: () => { nextSighting = 0; }, startSighting: (k, ago = 0) => { startSighting(k); sighting.t0 -= ago; },
                         setSeason: (s) => { seasonOverride = s; weather = []; }, plays: () => plays,
                         startPlay: (type, a, b) => { const t = now(); a.playing = b.playing = true;
                           plays.push(type === "ball" ? { type, pets: [a, b], from: a, to: b, t0: t, throws: 0, n: 4 }
                                                      : { type, pets: [a, b], runner: a, chaser: b, until: t + 7, swapped: false }); } };   // handy for testing
})();
