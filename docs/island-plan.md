# Floating Island: design notes (dev only, branch `steel-dev`)

Status: planning. Nothing here is live. Update this file as decisions change.

## Crews (a crew = Blips that share ONE mechanic; replaces the old rarity tiers)
- **Steel Crew 🔩**: passive **Hardened**: the first hit each fight does 8 less damage. Members: Steel Wolf (built), Steel Hammerhead (built), Steel Alligator (built). Steel Crew is complete (3).
- **Ancient Crew 🏺**: passive **Relic Power**: hits 5% harder for each turn it has been in the fight, up to +25%. Members: 5 planned (owner has them; none built yet).
- Crew passives live in `blip.pyw` (STEEL CREW block) and `go/app.js` (PASSIVES / damage hook). Adding a Blip to a crew = add it to the crew list.

## Unlock (Steel Crew, probably Ancient too)
- Find a **soul orb** for each Blip, hidden on the island, and put it into that Blip's **statue / frozen form**. Then the Blip awakens and is unlocked.
- Orbs have **requirements** to work (details undecided; ideas: charge by battles, needs a Metal Blip, hearts, guardian fight, night only).
  Owner: all orbs can be collected in ONE visit.

## The island
- A **floating island** with both crews living on it. Reached by a **flying Blip** (undecided: a flying Blip you already own, or a new ride Blip made for the island).
- Also goes into **Frontiers** (3D) later; build the 2D version first.

## Open questions
1. Ancient Crew members (how many, which)?
2. Ride: owned flying Blip or a new one?
3. Orb requirements: which ones, one per orb?
4. Orbs fixed in place or moving?
5. Are the statues on the island only, or also seen in town?

## Prototype (built, dev only: `window.__BLIP_DEV`)
- Zoo > Steel Crew > "Fly to the Floating Island" (`openIsland` in `go/app.js`). Needs a Gust Blip in your town (the flying ride; placeholder).
- 12 search spots; 3 fixed orb spots; all found in one visit (`save.orbs`). Three statues, each with its own requirement:
  Wolf: a Metal Blip in town; Hammerhead: pay 50 hearts; Alligator: at least 5 Blips in town.
- Waking a statue unlocks the Blip (`merchKinds`) and adds it to the town. Tested with Playwright (all 3 unlock; failed requirement keeps the orb).
- The island is now the drawn picture (`go/island.png`) with tappable sparkles (search spots) and the statues standing in the temple.
- Placeholders to replace: the flying ride, the requirements, orb positions.
