"""(Run ONCE: it edits the Night Shift code in place; only the art block is re-runnable.) 🌙 Deep Night Shift (web, dev-only): five withered animatronics, nights 5-9, a vent and a Goldbear behind you. Idempotent: python3 tools/deepnights_apply.py"""
import json, re, sys
ART = json.load(open("tools/deepnights_art.json"))
s = open("go/app.js").read()
MARK0, MARK1 = "  // >>> DEEPNIGHTS\n", "  // <<< DEEPNIGHTS\n"
if MARK0 in s:
    i = s.index(MARK0); j = s.index(MARK1) + len(MARK1); s = s[:i] + s[j:]
anchor = "  const isNexusKind = (k) => !!NEXUS_ID[k];"
assert s.count(anchor) == 1
lines = {"Robo Lamb": ["*baa… clank*", "my wool is mostly rust now", "do you have a spare ear?", "*creaks softly*"],
         "Robo Duck": ["*qua… ack*", "my bill got stuck. again", "quack?? (static)", "*splashes in a puddle of oil*"],
         "Robo Wolf": ["*wires hum*", "i howl at the exit sign", "the jaw hangs. the bite doesn't", "*pads along the vent*"],
         "Robo Moth": ["*flutters, shedding dust*", "i like the one lightbulb", "my wings are mostly memory", "*bzzzt*"],
         "Robo Goldbear": ["…", "*the lights flicker*", "i was the first one built. i remember the dust.", "behind you."]}
blk = MARK0 + "  // 🌙 five withered animatronics for Night Shift nights 5 to 9 (art by tools/deepnights_art.json). Real kinds, but only the dev page's minigame hands them out.\n"
blk += "  const DEEP_ART = " + json.dumps(ART, separators=(",", ":")) + ", DEEP_LINES = " + json.dumps(lines, ensure_ascii=False) + ";\n"
blk += '''  const DEEP_KINDS = ["Robo Lamb", "Robo Duck", "Robo Wolf", "Robo Moth"], DEEP_BOSS = "Robo Goldbear", CREW = D.groups.nightShift.slice();
  {
    const tpl = D.kinds["Robo Bear"] || Object.values(D.kinds)[0];
    for (const [name, a] of Object.entries(DEEP_ART)) {
      const mk = (nm, f) => ({ name: nm, ...Object.fromEntries(Object.entries(a.pal).map(([k, v]) => [k, f && !["e", "o", "n"].includes(k) ? v : v])) });
      D.kinds[name] = { body: a.body, alt: null, eyes: a.eyes, mouth: false, feet: tpl.feet, dx: 0, move: "walk", speed: 0.9, shifty: false, extra: {}, ghost: false, soul: "", lines: DEEP_LINES[name], colors: ["Withered", "Faded", "Pale", "Midnight"].map((n) => mk(n)), default: 0, voice: tpl.voice };
    }
  }
''' + MARK1
s = s.replace(anchor, blk + anchor, 1)

def sub(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (old[:60], s.count(old))
    s = s.replace(old, new)

# NIGHTS 5-9 (dev only)
sub("    const FAST = { \"Robo Fox\": 0.7 }, LAST = 4;",
    """    if (window.__BLIP_DEV) {                                  // 🌙 the deep nights: unlimited power, a vent to close, and the Goldbear behind you
      const O = ["Robo Bear", "Robo Bunny", "Robo Hen", "Robo Fox"];
      NIGHTS[5] = { robots: O, interval: 3.5, chance: 0.8, grace: 1.7, deep: true, vent: ["Robo Lamb"], ventEvery: [9, 14], ventGrace: 4.2 };
      NIGHTS[6] = { robots: O, interval: 3.4, chance: 0.8, grace: 1.65, deep: true, vent: ["Robo Lamb", "Robo Duck"], ventEvery: [8, 13], ventGrace: 4.0 };
      NIGHTS[7] = { robots: O, interval: 3.3, chance: 0.82, grace: 1.6, deep: true, vent: ["Robo Lamb", "Robo Duck", "Robo Wolf"], ventEvery: [7, 12], ventGrace: 3.6 };
      NIGHTS[8] = { robots: O, interval: 3.2, chance: 0.84, grace: 1.55, deep: true, vent: DEEP_KINDS, ventEvery: [6, 11], ventGrace: 3.3 };
      NIGHTS[9] = { robots: O, interval: 3.1, chance: 0.86, grace: 1.5, deep: true, vent: DEEP_KINDS, ventEvery: [6, 10], ventGrace: 3.1, gold: true, goldEvery: [12, 19], goldGrace: 3.0 };
    }
    const DEEP_UNLOCK = { 5: "Robo Lamb", 6: "Robo Duck", 7: "Robo Wolf", 8: "Robo Moth" };
    const FAST = { "Robo Fox": 0.7 }, LAST = Math.max(...Object.keys(NIGHTS).map(Number));""")
# start(): vent + gold state
sub("robots: cfg.robots.map((k, i) => ({ kind: k, room: \"Stage\", next: rnd(4, 9) + i * 2.5, doorSince: null })) };\n      say(`Night ${n}, good luck! 🔦`, 3); buttons();",
    "robots: cfg.robots.map((k, i) => ({ kind: k, room: \"Stage\", next: rnd(4, 9) + i * 2.5, doorSince: null })),\n            vent: cfg.vent ? { crawl: null, next: rnd(...cfg.ventEvery), shutUntil: 0 } : null, gold: cfg.gold ? { since: null, next: rnd(...cfg.goldEvery) } : null, turnUntil: 0 };\n      say(cfg.deep ? `Night ${n}. Unlimited power… but watch the vent. 🌀` : `Night ${n}, good luck! 🔦`, 3); buttons();")
# flash: unlimited + blind while turned
sub("      if (g.state !== \"play\") return;\n      if (g.battery < FLASH_COST) { say(\"not enough battery to flash!\"); return; }\n      g.battery -= FLASH_COST;",
    "      if (g.state !== \"play\") return;\n      if (g.t < g.turnUntil) { say(\"you're turned around!\"); return; }\n      if (!g.cfg.deep && g.battery < FLASH_COST) { say(\"not enough battery to flash!\"); return; }\n      if (!g.cfg.deep) g.battery -= FLASH_COST;")
# battery drain unlimited
sub("      g.battery = Math.max(0, g.battery - (DRAIN + (g.cam ? CAM_DRAIN : 0)) * dt);\n      if (g.battery <= 0 && g.cam)",
    "      if (!g.cfg.deep) g.battery = Math.max(0, g.battery - (DRAIN + (g.cam ? CAM_DRAIN : 0)) * dt);\n      if (g.battery <= 0 && g.cam)")
# vent + gold update, before the robots loop
sub("      for (const r of g.robots) {\n        if (r.room.startsWith(\"door\")) {",
    """      if (g.vent) {                                             // 🌀 the vent: something crawls in. Close it in time!
        const v = g.vent;
        if (!v.crawl && g.t >= v.next && g.t >= v.shutUntil) { v.crawl = { kind: pick(g.cfg.vent), since: g.t }; say("*scrrrape…* something is in the vent! 🌀", 3); sfx("whoosh"); vibrate(20); }
        else if (v.crawl && g.t - v.crawl.since > g.cfg.ventGrace) { g.state = "caught"; g.caughtBy = v.crawl.kind; sfx("boing"); vibrate(200); buttons(); return; }
      }
      if (g.gold) {                                             // 🐻 the Goldbear appears behind you. Turn around!
        const o = g.gold;
        if (o.since === null && g.t >= o.next) { o.since = g.t; say("…it's behind you. 🐻", 3); sfx("whoosh"); vibrate([40, 30, 40]); }
        else if (o.since !== null && g.t - o.since > g.cfg.goldGrace) { g.state = "caught"; g.caughtBy = DEEP_BOSS; sfx("boing"); vibrate(200); buttons(); return; }
      }
      for (const r of g.robots) {
        if (r.room.startsWith("door")) {""")
# new functions after cam()
sub("    function won() {\n      const first = g.night > save.nightsWon;\n      const unlock = D.groups.nightShift.find((k) => D.unlocks[k] === g.night);",
    """    function closeVent() {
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
      const unlock = DEEP_UNLOCK[g.night] || (g.night === LAST && g.cfg.gold ? DEEP_BOSS : null) || CREW.find((k) => D.unlocks[k] === g.night);""")
# win: grant unlocks for deep kinds via merchKinds
sub("      g.newUnlock = unlock && !isUnlocked(unlock) ? unlock : null;",
    "      g.newUnlock = unlock && !isUnlocked(unlock) ? unlock : null;\n      if (g.newUnlock && (DEEP_UNLOCK[g.night] || g.newUnlock === DEEP_BOSS)) { save.merchKinds = save.merchKinds || []; if (!save.merchKinds.includes(g.newUnlock)) save.merchKinds.push(g.newUnlock); }")
# drawing: vent + gold in office
sub("      for (const side of [\"L\", \"R\"]) {\n        const [x0, x1] = DOORS[side], flashing",
    """      if (g.vent) {                                             // the vent grate above the desk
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
      }
      for (const side of ["L", "R"]) {
        const [x0, x1] = DOORS[side], flashing""")
# battery HUD infinity
sub("      text(`${Math.floor(b)}%`, CW - 8, 14, 11, \"#e8e4ff\", \"right\");",
    "      text(g.cfg.deep ? \"∞\" : `${Math.floor(b)}%`, CW - 8, 14, 11, \"#e8e4ff\", \"right\");")
sub("      const b = g.battery; c.strokeStyle", "      const b = g.cfg.deep ? 100 : g.battery; c.strokeStyle")
# buttons: night select + play row
sub("""        for (const n of Object.keys(NIGHTS).map(Number)) {
          const b = btn(`Night ${n}${n <= save.nightsWon ? " ✓" : ""}`, () => start(n), n === Math.min(save.nightsWon + 1, LAST) ? "primary" : "");
          b.disabled = n > save.nightsWon + 1; r.appendChild(b);
        }""",
    """        for (const n of Object.keys(NIGHTS).map(Number)) {
          if (n === 5) { const note = document.createElement("div"); note.className = "nsRow"; box.appendChild(note); r2n = note; }
          const b = btn(`Night ${n}${n <= save.nightsWon ? " ✓" : ""}`, () => start(n), n === Math.min(save.nightsWon + 1, LAST) ? "primary" : "");
          const ownCrew = CREW.every((k) => isUnlocked(k)), ownAll = ownCrew && DEEP_KINDS.every((k) => isUnlocked(k));
          b.disabled = n > save.nightsWon + 1 || (n >= 5 && !ownCrew) || (n === 9 && !ownAll);              // the new crew only after the old crew; the Goldbear only after everyone
          (n >= 5 ? r2n : r).appendChild(b);
        }""")
sub("      const box = $(\"nsButtons\"); box.innerHTML = \"\";", "      const box = $(\"nsButtons\"); box.innerHTML = \"\"; let r2n = null;")
sub("        r2.appendChild(btn(`📷${i + 1}",
    "        r2.appendChild(btn(`📷${i + 1}") if False else None
open("go/app.js", "w").write(s)
print("ok")
