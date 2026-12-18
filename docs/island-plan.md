# Floating Island: design notes (dev only, branch `steel-dev`)

Status: planning. Nothing here is live. Update this file as decisions change.

## Crews (a crew = Blips that share ONE mechanic; replaces the old rarity tiers)
- **Steel Crew 🔩**: passive **Hardened**: the first hit each fight does 8 less damage. Members: Steel Wolf (built), Steel Hammerhead (built), +1 more (reference coming).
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
6. The two other steel Blips (references coming).
