// Aurorafox: a Frontiers-only Blip that lives in Frostwood Hollow (the 2D game does not have it yet), so it is added to the data here.
(function () {
  const D = window.BLIP_DATA;
  const body = ["..oo........oo..", ".obgo......ogbo.", ".obbboooooobbbo.", "obbbbbbbbbbbbbbo", "obbbllllllllbbbo", "obbllllllllllbbo", "obpllllllllllpbo", "oBbbllllkkllbbBo", "oBBbbllllllbbBBo", ".oBBbbbbbbbbBBo.", "..ooBBBBBBBBoo..", "....oooooooo...."];
  const kind = { body, alt: null, eyes: 5, mouth: false, feet: { stand: "...oo......oo...", walk1: "..oo........oo..", walk2: "....oo....oo....", air: "....o......o...." }, dx: 0, move: "walk", speed: 1.1, shifty: false, extra: {}, ghost: false, soul: "",
    lines: ["*the northern lights ripple across my ears*", "i only come out when the sky is glowing.", "psst. the aurora is just me, showing off.", "*sneezes a tiny snowstorm*", "frostwood is quiet. i like it that way."],
    colors: [{ o: "#1d2a4a", B: "#7fb6d8", b: "#d9eefc", l: "#ffffff", p: "#ffb3d0", g: "#5affc0", k: "#1b2440", e: "#7a4bff", name: "Aurora" }], default: 0, voice: [720, "tri"] };
  const stats = { lv: 0, type: "frost", hp: 100, atk: 22, spd: 13, move: "Aurora Flash", moves: [{ name: "Aurora Flash", type: "frost", power: 1.2, acc: 1.0 }, { name: "Snow Dash", type: "frost", power: 0.8, acc: 1.0, fast: true }, { name: "Northern Lights", type: "frost", power: 1.9, acc: 0.75 }, { name: "Snack", type: "", power: 0, acc: 1.0, heal: 0.35 }] };
  D.kinds["Aurorafox"] = kind; D.arena.stats["Aurorafox"] = stats;
})();
