# Blipville: notes for Claude (and for the owner)

This file is the project's memory. Sessions run in throw-away cloud containers, so anything that is not in the repo is
lost when a session moves. If you learn a rule or a workaround, add it here. Never put passwords or secrets in this file.

## What this is
- `blip.pyw`: the desktop app (tkinter), one big file. Windows `.exe` builds come from `.github/workflows/build-exe.yml`.
- `frontiers/`: Blipville: New Frontiers (3D). Own URL `/Blipville/frontiers/`; it uses the shared `go/data.js`. `pages.yml` lists the folders it publishes: add new top-level folders there.
- `go/`: the web version ("Blipville Go"): `index.html`, `app.js`, `data.js`, `arcade.js`, `bliplabs.js`, `worlds*.js`, ...
- `go/data.js` is GENERATED from `blip.pyw` by `tools/export_go_data.py`. Never hand-edit it. (546 normal Blip kinds + 344 Sparkling subspecies; colours and skins are extra.)
- `VERSION` is the app version (v2.0.2, 2026-12-22; the Windows app installs new versions by itself, switch in right-click > Updates; changing it publishes a Windows release). The web version is versioned by its cache number.
- Live branches: `main` and `release-1.0`. GitHub Pages deploys the site from them. The repo moved to `Johnblip189/Blipville`
  (pushes through the old `connormroczka-prog/blipville` name still work).

## How we ship (the "quiet ship" pattern)
1. Work in a git worktree with an ABSOLUTE path. Start from `git fetch origin main && git reset --hard origin/main`.
2. Real game changes: bump the cache in BOTH places together: `go/sw.js` (`CACHE = "blipville-go-vNNN"`) and every `?v=NNN` in
   `go/index.html` (currently v198; next is v199).
2b. UPDATE LOG: every player-facing change gets a line at the top of `RELEASE_NOTES.md` (use `**Dec 22 (web):**`), then `python3 tools/build_updates.py` rebuilds `updates/index.html`. Do not mention Frontiers details until the May 17 playtest. This was forgotten for a week once.
3. Check: `node --check go/app.js` and `python3 -m py_compile blip.pyw` (plus `node --check` on any other `go/*.js` you touched).
4. Regenerate data if `blip.pyw` changed: `python3 tools/export_go_data.py` (needs tkinter; where it is missing, stub tkinter/PIL with
   `unittest.mock.MagicMock` first, then `runpy.run_path`).
5. Commit, `git push origin HEAD:main`. Then put it on `release-1.0`: fetch it, `reset --hard origin/release-1.0`,
   `git merge -X theirs --no-edit origin/main`, push `HEAD:release-1.0`.
6. Check the Pages deploy. The GitHub API is not reachable from the cloud container; read `origin/ci-logs` (`site-deploy-*/log.txt`:
   line 1 has the commit, line 2 `deploy job result: success|failure`). One deploy has failed once at random and passed on re-run.
7. Commit trailers: `Co-Authored-By: Claude ... <noreply@anthropic.com>` and the `Claude-Session:` link. No model names in commits.
   Do not open pull requests unless the owner asks.

## Discord
- Server invite is in README. `.github/workflows/discord.yml` posts new `RELEASE_NOTES.md` lines to a Discord webhook when they land on main (`tools/discord_post.py`; `DRY_RUN=1` to test; lines mentioning Frontiers / Steel Crew / Floating Island are never posted). The webhook URL is the GitHub repo secret `DISCORD_WEBHOOK_URL` (never in the repo; without it the job skips). Hand-written posts: Actions tab > Post to Discord > Run workflow.

## Main page (`index.html`) upkeep
- On every version bump update: `docs/banner.png` (pixel text: pet count and version; edit the gold glyphs, unit = 3px, 6x8 units per digit), the `Download for Windows` badge, the `What's new in X?` link, the meta/og descriptions and the `#new` section. README headline too. This was missed for the 2.0.0 release.
- Seasonal decorations: `assets/xmas.js` (snow, lights, Christmas Pass bar, `docs/banner-christmas.png` made by `tools/make_xmas_banner.py`) switches itself on Dec 1 to Jan 6 on index.html, updates/ and go/wiki/. `?xmas=1` previews it any time, `?xmas=0` hides it. Re-run the banner tool whenever `docs/banner.png` changes.
- The old "Redraw sneaks in" script (swapped Blips in the page pictures on every visit) was removed on 2026-12-22 and the pictures keep their ORIGINAL sprites (the owner does not want them replaced; do not bake the redraws in). `docs/banner.png` has the original sprites with the 2.0 text.
- The download button uses `releases/latest/download/Blipville.exe`: when the Frontiers desktop release is published on May 17, tick "Set as a pre-release" (not "latest"), or that button breaks.

## Dev-only features ("ship it" rule)
- New or risky features go on a dev branch and stay OFF `main` until the owner says **"ship it"**. Dev-gated code can still sit on
  `main` behind `window.__BLIP_DEV` (for example Bliplabs), which only the dev page sets.
- The dev page is an ENCRYPTED page, `go/dev/index.html` (+ `go/dev/vr/index.html`). Rebuild it with `python3 tools/build_dev_data.py`
  then `python3 tools/build_dev.py "<password>"` after merging the dev branches. Commit only the two built HTML files
  ("Update dev pages"); never commit the plaintext `tools/dev_data.js`.
  **The dev password is NOT stored anywhere in the repo, and it was lost once already. The owner must keep it somewhere safe.**
- Waiting on "ship it": Bliplabs, Chimerix (Splice Blip), Night Shift Assembly Line, Apex Zillara + Searing Heatray, Chrome Blip tube,
  crystal Blip (`crystal-dev`), capsule shop + Cosmic Zillara (`capsule-dev`, parked: "nvm").

## Rules for custom Blips (Blip Maker)
- Picture: 16 wide x 12 tall. Letters: `.` clear, `o` outline, `b` body, `B` shade, `l` light, `p` cheeks, `k` dark, `w` white, `r` red,
  `*` eye colour. At least 20 pixels. Give it eyes.
- Up to 4 moves, at least one an attack. Attack damage 1-25 (fast moves max 15). Heals 10-35 with 0 damage. Move names 2-14 letters/numbers/spaces.
- Names 2-12 letters/numbers/spaces; not rude, not an existing Blip, not someone else's character or brand.
- Guidelines players agree to: friendly (nothing hateful, sexual, gory), your own work (no copyrighted characters or copied art).
  Every Blip is looked at by a person before anyone else sees it. Max 12 custom Blips (`MAKER_MAX`); the Zoo can sell one back for half its tier cost.
- Written down in `docs/custom-blips-ai.md` and in the game (`go/app.js`, "Blip Maker guidelines").

## Art rules
- **Eyes:** follow the rare-Blips sheet (`docs/rare-blips.png`) everywhere (2D game, Frontiers, trailers, my own redraws): each eye is a 2x2 block of the
  Blip's eye colour at columns 4-5 and 10-11 on row `eyes`, with ONE shine pixel in the top-left corner (white, or the outline colour if the eye
  colour is light). A blink or sleep is a single line; happy is little arches. Never draw eyes as a single dot.

## Testing without a phone
- Playwright is installed. Serve with `python3 -m http.server PORT` from `go/` and kill it afterwards. Run node with `NODE_PATH=$(npm root -g)`.
- Dev features: add `window.__BLIP_DEV = true` in `addInitScript`. Seed a save in `localStorage["blipville-go-v1"]`
  (`{hearts, pets:[{kind,color,name}], merchKinds:[...], custom:[...], ...}`). Putting a kind in `merchKinds` unlocks it.
- WebGL needs `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`.
- Hearts gains feed season-pass XP (`passLast`). Anything that gives hearts back (refunds) must set `passLast = save.hearts`.
- Tested on real devices: the Frontiers Hub (owner + mom, two devices, Dec 2026: worked). Not yet tested on a phone: the arcade capsule shop, the island prototype.

## Blipville: Defense (3D tower defense, PUBLIC since 2026-12-24: `/Blipville/defense/`; it has its own section on the main page (`#defense`, picture `docs/defense.png`))
- `defense/index.html` (+ `defense/voxel.js`, a copy of Frontiers' voxel Blip builder; uses `../go/data.js`). TDS-style: walk around, place 5 chosen Blips out of 9 (Unicorn is a support booster), upgrade to level 5, 20 waves, 3 maps (`MAPS`), Easy/Normal/Hard, hidden "Shadow" enemies, bosses with a health bar, "Hug Burst" ability on Space. Balance check: a greedy bot should win Normal and lose Hard at the final boss. Not connected to the save (no hearts).
- It starts in a walk-around **lobby** (the owner asked for it): portals start a map after 3 s, difficulty pads, a camp that opens the team picker, scoreboard. Setup saved in localStorage `blipville-defense-setup`.
- **Medals and shop**: matches pay medals (`PAY`), the lobby shop unlocks Owl, Jellyfish, Robo Bear, Unicorn (`PRICE`); starters are `STARTERS`. Saved in localStorage `blipville-defense-meta`, separate from the 2D save.
- **Season 1 + Christmas towers** (2026-12-23): `SEASON1` = the five Pirate Pass Blips, unlocked by season XP (XP = medals earned); `XMAS` = the six Christmas Blips, sold Dec 1 to Jan 14, kept for good.
- **Season yard** (south end of the lobby, owner asked): each season Blip waits in its own gift; walking up opens it (Season 1 once you have the XP, Christmas by paying medals). Nothing is owned until the gift is opened; the shop sells only the four everyday Blips.
- The owner asked for it as a separate Blipville project. A first 2D try (`go/td.html`, branch `towers`) was not what they meant.

## Frontiers Hub (live players)
- `frontiers/index.html`: "🌐 Hub" button -> a plaza. Other players come from a Firebase Realtime Database over plain HTTPS
  (`HUB_DB` in that file; database `blipvilleservers`, path `hub/rooms/<1-5>/players/<id>`, 10 players per room, first room with space; the old `hub/players` path is still allowed for old pages; entries: n name, k kind, c colour, x/z, r, t, e emote). Emotes are our own pixel art (`emoGrid`), a random one plays when you arrive.
  Names are shown as "Bun 42" (no free text). If the database can't be reached it shows pretend players.
- The database rules are set in the Firebase console (Rules tab), not in this repo: only `hub/players` is readable/writable, strict fields. Keep them tight.
  The database address is public by design; never put the owner's login in the repo.

## Wishing well (Frontiers, 2026-12-22; the owner's mom suggested it)
- Stand by the village well (the `well` item) and a "🪙 Make a wish" button shows: one coin toss a day for 5 to 100 hearts (into the real save), plus one typed wish a day (3 to 120 characters) POSTed to Firebase `hub/wishes`. State in localStorage `blipville-frontiers-well`.
- The database rule for `hub/wishes` must be published in the Firebase console first: see `docs/firebase-rules-wishes.md`. The owner reads wishes in the console (Data > hub > wishes). Unsent wishes are kept and retried.

## Frostwood Hollow + Christmas in Frontiers (LIVE since 2026-12-23, including the cabin and its music)
- 4th wild area behind a new West-wall tunnel at z=22 (`TUNNELS[3]`, `AREAS[3]`, id `frost`, ox 4000): snowy pines, frozen pond, snowmen, aurora ribbons, falling snow. Wild list ends with **Aurorafox** (rare spawn, last in the list). Aurorafox is Frontiers-only: defined in `frontiers/aurora.js` (like steel.js), beating it saves it to localStorage `blipville-frontiers-own` (`OWN`, `ownGrant`).
- **Abandoned cabin** in the Hollow (`a.cabin`, the door is the trigger): walk into the door to enter the interior (`CABIN`, ox 4500, `enterCabin`/`leaveCabin`; not part of `AREAS`). Inside live **PumpkinHare** and **WitchSheep** (owner-designed, Epic; `frontiers/cabin.js` adds them plus two new Frontiers-only types, Malice and Hex, with a small type chart; `BEATS.light` beats both). Beating one adds it to `OWN` (`OWNABLE`). The owner's data had a `def` stat and a damage+heal move (Lullaby Tape): Frontiers has no def, and heal moves are heal-only, so the heal was dropped.
- **Cabin music**: `frontiers/music.js` (`BlipMusic.play("ambient"|"battle")`, `.stop()`, `.renderWav()`), a tiny WebAudio synth that plays the owner's "Daisy Bell (Uncanny Major)" track sheet (48 steps, 6 a bar; wobble 44, echo 43; fm-bell music box, sub-saw bass, ps1-organ lead, synth-kit drums, tape-drone vhs). Phase 1 (108 bpm, no lead, soft drums) plays inside the cabin, phase 2 (142 bpm, lead + full drums) in fights with PumpkinHare/WitchSheep. A 🎵/🔇 button (localStorage `blipville-frontiers-music`) mutes it. Frontiers had no audio before this.
- Christmas (`XMAS`, Dec 1 to Jan 6 by date; `?xmas=1` / `?xmas=0` override): falling snow in the village, blinking lights on houses, Santa hats on your Blip and the friends. Never mention in public notes (Frontiers is unlinked).

## Hub updates (2026-12-21 playtest prep)
- The hub now POLLS its room once a second (no live stream), with a 6 s limit on the room list (falls back to room 1). Banner says why it is in demo mode.
- Chat is ON (`CHAT_ON` in `frontiers/index.html`; rules for `hub/rooms/$room/chat` are published). "Change Blip" button cycles your town's Blips in the plaza. Hidden tabs drop their connections and rejoin when shown.
- `frontiers/nettest.html` is a connection test page (OK/FAIL lines). One device could not reach firebaseio.com from the page (plain reads hung) while a private window worked: tell testers to use a private window / another browser.
- The Firebase rules MUST include the chat path (`hub/rooms/$room/chat/$msg`: n 1-12, m 1-80, t number, no other fields), or chat silently fails with "Permission denied". The guest script (Claude joining as "Byte" for playtests) is `tools/hub_guest.js` (needs Playwright).

## Gotchas we hit
- A folder named `go/3d/` broke the Pages deploy ("No artifacts named github-pages were found"). Frontiers lives in `frontiers/` (top level, its own part of the site; `go/frontiers/` is only redirect stubs for old links).
- Remote branches cannot be deleted from the cloud container (HTTP 403): `amir-dev` is still there, harmless.
- Containers are ephemeral: worktrees, scratch files and anything gitignored (`tools/private/`) vanish. The MetalBlip villain art and its
  import code were lost this way and the old Frontiers source too. Commit things worth keeping.

## Where we are (2026-12-21)
- Site is open (maintenance off). **Christmas Pass** (id `xmas`, Dec 22 to Jan 14) REPLACED the RELOAD Pass (ended Dec 21; earned Blips are kept). Six Christmas Blips built by `tools/xmas_apply.py` (art in `tools/xmas_art.py`): Snowpuff, Gingerbit, Rednose, Jingleo, Yulefir, Kringlet. Version 2.0.0. Cache v198. New pass Blips MUST be added to the PARK_BASE pass list near the top of `go/app.js` (line ~17), or the Zoo hides them (that bug hit the Christmas six). Prowl Week is over (button shows Daily quests).
- Live: sell-a-custom-Blip button, the Steel Crew pre-launch code (secret code box; saves the three "Dark" skins for Steel Wolf,
  Steel Hammerhead and Steel Alligator; they unlock when those Blips exist; only the hash is in `go/app.js`), the Frontiers Hub (live players).
- **Steel Crew** (dev, branch `steel-dev`, NOT live): crew = Blips that share ONE mechanic (replaces rarity tiers). Steel Crew passive "Hardened"
  (first hit each fight does 8 less). Steel Wolf, Steel Hammerhead, Steel Alligator built, plus code-only "Dark" skins. Unlock = find soul orbs on the
  **Floating Island** (drawn scene `go/island.png`, tappable search spots) and wake the statues (each statue has its own requirement; flying Blip needed to get
  there; requirements and the ride are placeholders). Plan and open questions: `docs/island-plan.md`.
- **Sparkling** (LIVE since 2026-12-22, cache v193/v194): a subspecies of a Blip, its own kind ("Sparkling Bun"), made in `blip.pyw` (`SPARKLING_BASES`: all 344 normal Blips; pass/event/secret/gift/Gizmo/god Blips have none; `SPARKLING_PRICE` 800 / 1200 / 1600 / 2400 by rarity,
  then re-run the export). Same type as its base, ~8% stronger, flipped colours; the sparkle is an animated effect (2D `sparkleFx`, Frontiers stars), not sprite pixels. Zoo tab "Sparkling ✨": each card shows its price, tap twice to buy; they are not counted in the Zoo total.
  In Frontiers a wild Blip is Sparkling about 1 in 20 (`SPARKLING_CHANCE`); beating it adds it to `save.merchKinds` (so the Zoo shows it).
- **Steel Crew in Frontiers** (LIVE since 2026-12-22, Frontiers only; the 2D game does not have them): `frontiers/steel.js` adds the 3 Steel Blips to the data, Hardened works in Frontiers battles,
  and a "Floating Island" button in the village opens a sky island: 12 sparkle spots (3 hold soul orbs), 3 stone statues in a temple; each statue has a placeholder requirement
  (Wolf: 2+ Blips, Hammerhead: 50 hearts, Alligator: 5+ Blips). Woken Blips are saved in localStorage `blipville-frontiers-steel`, NOT in the 2D save. Island has no wild Blips.
- **Desktop app for Frontiers** (`desktop/`, workflow `build-desktop.yml`, 2026-12-22): Electron shell, portable `Blipville-Frontiers.exe` saved as a DRAFT release `frontiers-v<version>` (hidden until the May 17, 2027 playtest: click "Publish release" then; bump `desktop/package.json` for a new one).
  Opens the live site, falls back to a bundled offline copy (`blip://app/`). `--fullscreen` for Steam (add the exe as a Non-Steam Game); `--smoke=DIR` is the CI test. Not code-signed (SmartScreen warning). See `desktop/README.md`.
- **Ancient Crew** (not built): passive "Relic Power" (+5% damage per turn in the fight, up to +25%); the owner has 5 Blips for it.
- Frontiers ("Blipville: New Frontiers", `frontiers/index.html`, live but unlinked): playtest planned May 17, 2027. Announcement + teaser are up.
- Scrapped: Amir, Roblox edition, capsule shop for now (`capsule-dev`).
- Later / Chapter 2: the MetalBlip rival and army ("leave it till we get there").
- Open items: dev page cannot be rebuilt until the owner supplies the dev password, Steel Crew release plan, Apex unlock method, Splice cost/ingredients,
  Chimerix passive, robo build costs, lab unlock, Oxycrab forms 2-3 art, "The big b" test announcement still live, desktop catch-up.

## How the owner likes to work
- Short, plain answers. Ask only when it really changes the result; otherwise pick a sensible default and say so.
- Show a picture/preview before shipping anything visual. The owner changes their mind quickly: build on a branch first.
- "Ship it" = go live. A request like "can we add X" for a normal player feature has been shipped after testing; risky or dev-only things wait.

## Blipville: Hangout (3D social square, `hangout/`; LIVE but HIDDEN since 2026-12-24: `/Blipville/hangout/`; do not link it or put it in public notes until the owner asks)
- `hangout/index.html` (uses `../go/data.js` and `../defense/voxel.js`; added to `pages.yml`). Walk, hop, sit, kick a shared ball, four emotes, filtered chat, pick a Blip.
- Uses the Hub's Firebase with no rule changes: `hub/rooms/6-9` (Frontiers uses 1-5). Ball kicks travel as chat messages `!b x z vx vz`.
- Test with a faked database (route `*firebaseio.com` in Playwright), not the live one.
- **New Year party**: on by itself Dec 31 to Jan 2 (device clock): night sky, fireworks, countdown, party hats, a Firework button (shared as chat `!f x z hue`). `?party=1` / `?party=0` forces it, `?left=10` rehearses midnight.
