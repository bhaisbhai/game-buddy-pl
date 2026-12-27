# Adding a new game to Game Buddy

This is a checklist for any AI assistant or developer adding a game to this repo. It's written from how **Wheelie Fun**, **Crossbar Challenge** and **Pinning Ballz** were added.

## How the site works (read first)

- **Hosting:** this repo deploys to Vercel as **game-buddy-pl.vercel.app** on every push to `main`. A deploy takes about 20–60 seconds. There's no build step: files are served as they are.
- **Games:** each game is served from `games/<slug>/index.html`. Games with a build pipeline keep their sources in `games-source/<slug>/` and copy the finished file into `games/<slug>/`.
- **`vercel.json` has an explicit `builds` list.** Only files matched by a `builds` glob get published.
  - `games/**/*.html` is already covered, so a **single self-contained HTML file just works**.
  - Anything else (`.png`, `.js`, `.json`, `.webmanifest`, `.mp3`) **silently 404s in production** until you add a `builds` entry for it. Wheelie Fun needed separate entries for its icons, manifest and service worker.
- **Short links** come from `routes` in `vercel.json`, e.g. `{ "src": "/crossbar-challenge/?", "dest": "/games/crossbar-challenge/index.html" }`. Routes run top to bottom, and the last one (`"/(.*)"`) is the catch-all, so new routes go **above** it.
- **The game menu** is `launcher.html`: one `<div class="card ready">` per game.
- **www.game-buddy.co.uk is the separate `bhaisbhai/worldcup2026` repo** (the football site), not this one. A game appears there only when that repo's `vercel.json` routes it, above its `{ "handle": "filesystem" }` line. Anything unrouted falls back to the football site's home page. Two patterns exist there:
  - **Game hosted in this repo:** proxy it, like Wheelie Fun and Crossbar Challenge: `{ "src": "/<slug>/?", "dest": "https://game-buddy-pl.vercel.app/games/<slug>/index.html" }`. Add a `"/<slug>/(.+)"` line too if the game has extra files.
  - **Game hosted elsewhere (Railway):** redirect it, like Arms House and Football Madness: `{ "src": "/<slug>(?:/(.*))?", "status": 308, "headers": { "Location": "https://<app>.up.railway.app/$1" } }`.

  So adding a game usually means **two commits**: one here, and one in worldcup2026.
- **The games launcher is the home page of www.game-buddy.co.uk** (also at `/games`). It is `games.html` in worldcup2026. The old football site now lives at `/football`. To add a tile:
  - Add one entry to the `GAMES` list at the bottom of that file (`id`, `name`, `href`, `blurb` and `chips`).
  - Save a 640×360 JPG screenshot of the game's opening screen as `public/assets/games/<id>.jpg`.
  - Keep the blurb to one line, with no other companies' brand names.

## Steps

1. **Pick a slug:** lowercase with hyphens, e.g. `space-slingers`. Use it for the folder and the URL.
2. **Make the game one self-contained HTML file** at `games/<slug>/index.html`. Inline the CSS, JS and small assets (data-URI images, base64 audio), or load libraries from a pinned-version CDN. A single file means no `vercel.json` `builds` edits and works offline more easily.
   - If the game really needs separate files, add a `builds` entry for each type under `games/<slug>/`, for example `{ "src": "games/<slug>/assets/*.png", "use": "@vercel/static" }`.
   - If it has a build pipeline, put the sources in `games-source/<slug>/` with a build script, and have the build write `games/<slug>/index.html`.
3. **Add the short link** in `vercel.json` `routes`, above the catch-all:
   ```json
   { "src": "/<slug>/?", "dest": "/games/<slug>/index.html" },
   ```
4. **Add a card to `launcher.html`.** Copy an existing `card ready` block and change the title, the one-line description and the `href` (`/<slug>`).
5. **Phone-ready basics.** Most players are on phones:
   - `<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">`
   - touch controls (big buttons, at least 44px), not only the keyboard
   - safe areas: pad edge-pinned UI with `env(safe-area-inset-*)`
   - no text selection or magnifier on long-press: `-webkit-user-select:none; user-select:none; -webkit-touch-callout:none` on everything except inputs
   - `touch-action:none` on the game canvas
   - if the game is landscape-only, show a friendly "turn your phone sideways" prompt in portrait
   - pause when the tab is hidden (`visibilitychange`), and mute audio until the first tap
6. **Test before pushing:**
   - Serve locally with `python3 -m http.server 8000` and open `http://localhost:8000/games/<slug>/`.
   - Check a phone-sized viewport, both landscape (844×390) and portrait (390×844). There should be no console errors, everything should fit on screen, and the controls should work.
   - Headless check (Playwright and Chromium are available in Claude's cloud sessions): load the page, collect `pageerror` events, and take a screenshot.
7. **Commit and push to `main`:**
   - Other automated jobs push to `main` too, so use `git pull --rebase origin main` before `git push origin main` if the push is rejected. **Never force-push.**
   - Keep the commit message short and descriptive, e.g. "Add Space Slingers game".
8. **Check it's live:** about a minute after pushing, open `https://game-buddy-pl.vercel.app/<slug>`, confirm the launcher card links to it, and confirm `curl -s -o /dev/null -w "%{http_code}" https://game-buddy-pl.vercel.app/<slug>` returns `200`.
9. **Optional extras:**
   - **Stats:** `api/wf-track.js` and `api/wf-stats.js` are Wheelie Fun's anonymous play counters, so don't reuse their event names for another game without extending them.
   - **App Store / Google Play:** follow the playbook in `.claude/skills/app-store-launch/`. Start with `SKILL.md`, then the files in `references/`.

## Raj's rules for games (please follow)

- **Original games only.** Don't recreate an existing game, and don't use other companies' names, characters or trademarks (no "Mario Kart", console brands or TV-show titles), even in code comments.
- **No text on screen during gameplay.** Keep menu text minimal and use icons and symbols where possible.
- **The fun comes from playing:** bashing, handling and tricks, not background events.
- **Show a mock-up before any big UI redesign.**
- **Privacy:** don't put Raj's name, address or personal email in the game or on public pages. Credit **Ganda Games**, and use **ganda-games@googlegroups.com** as the public contact.
- **Phones first:** every screen must fit without scrolling on a phone held sideways.

## Linking to a game hosted elsewhere (e.g. on Railway)

If the game runs on its own server, add a redirect instead of copying files. Put it in `vercel.json` `routes`, above the catch-all, like Arms House and Football Madness:
```json
{
  "src": "/<slug>(?:/(.*))?",
  "status": 308,
  "headers": { "Location": "https://<app>.up.railway.app/$1" }
},
```
Then add a launcher card whose `href` is `/<slug>`.
