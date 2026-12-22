# Blipville Frontiers: desktop app

A small Windows app (Electron) around "Blipville: New Frontiers". It opens the live game, so it is always up to date.
With no internet it opens the copy that is built into the app (the hub and chat need internet either way).

## Get it
GitHub > Releases > **Blipville Frontiers (desktop)** > download `Blipville-Frontiers.exe`. (Until the May 17, 2027 playtest the releases are DRAFTS: only the repo owner sees them. To make one public: open it and click **Publish release**.) It is portable: no installer, just run it.
Windows may say "Windows protected your PC" because the app is not code-signed: click **More info**, then **Run anyway**.

## Play it from Steam (for fun)
1. Put `Blipville-Frontiers.exe` somewhere permanent (for example `C:\Games\Blipville\`).
2. Steam > **Games** (menu) > **Add a Non-Steam Game to My Library...** > **Browse** > pick the exe > **Add Selected Programs**.
3. Right-click it in your library > **Properties** > **Launch Options**: `--fullscreen` (optional, starts fullscreen).
4. Controller: right-click > Manage > Controller Settings > choose the **Keyboard (WASD) and Mouse** layout. Frontiers uses WASD / arrows / Space.
You can rename it, give it Steam artwork (Properties, or right-click the cover), and it shows up as "playing" for your friends.
It is not a real Steam release (that would need a Steamworks account and a $100 fee); this is only a shortcut.

## Keys
F11 fullscreen (Esc leaves it), F5 reload, the **Game** menu (Alt) switches between Frontiers (3D), the 2D Blipville, and the offline copy.
Note: saves live inside the app (like a separate browser), so the app starts without your browser save; the 2D game inside the app shares the app's save with Frontiers.

## How it is built
`desktop/` = `main.js` (the window), `prepare.js` (copies `go/` and `frontiers/` into `web/` and adds three.js), `package.json` (electron-builder config).
GitHub Actions (`.github/workflows/build-desktop.yml`) builds the exe on a Windows machine, runs a smoke test (`--smoke=DIR`: opens the bundled game, saves a screenshot),
and a push to main that changes `desktop/` publishes the release `frontiers-v<version>`. Bump `version` in `desktop/package.json` for a new release name.
Run it yourself: `cd desktop && npm install && node prepare.js && npx electron .` (add `--no-sandbox` on Linux as root).
