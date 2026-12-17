---
name: app-store-launch
description: Ship a web game or web app (HTML5, WebGL, three.js, a single-file game or a PWA) to the Apple App Store and Google Play. Covers wrapping it as an iPhone app with Capacitor, Xcode signing and archiving, a pre-review audit for App Store guideline red flags, store assets at exact pixel sizes (icon, screenshots, header and search art), every App Store Connect answer (privacy labels, age rating, review notes, pricing), Google Play through PWABuilder, and a one-step update script. Use this whenever the user wants to put a game or web app "on the App Store", "on iPhone", "on the Play Store" or "on Android", hits an Xcode or App Store Connect error, asks what to fill in a store form, needs store screenshots or an icon, wants to submit for review, or got an App Review rejection, even if they don't say "skill" or name Capacitor.
---

# Launching a web game on the App Store and Google Play

This is the playbook from shipping **Wheelie Fun** (a single-file three.js kart racer) to the iPhone App Store and Google Play. It covers the whole path, from a working web game to "Submitted for review", including the traps that cost time.

## Who you're usually helping

Expect someone who has the Mac, the developer accounts and Xcode, but isn't an iOS developer, and who wants to ship *today*. That shapes everything:

- **Give exact steps, one screen at a time.** Name the button, the tab and the menu path, and give copy-paste commands and copy-paste store text. A vague hint means a round-trip.
- **When they paste an error or a screenshot, diagnose first.** Say what it means in one plain sentence, then give the fix. Most Xcode and App Store Connect blockers are on the list in `references/ios-capacitor.md`.
- **Do the work you can do yourself:** build files, write store copy with character limits checked, make assets at exact sizes, audit the build. Leave them only the clicks that need their Mac or accounts.
- **Never invent store facts.** Check counts (tracks, levels, characters), "no ads" and "offline" claims against the real build before writing them into metadata. Apple rejects inaccurate metadata under guideline 2.3.
- **Keep personal details private.** Don't publish the user's name, address or personal email on store pages or the support page without asking. Ask which public contact email to use.

## The phases

Work out where the user is, then pick up from there. Each phase has a reference file. Read it when you reach that phase, not before.

| # | Phase | Read |
|---|---|---|
| 1 | Make the web build app-ready: offline, landscape or portrait locked, no text-selection magnifier, safe areas, no external code downloads | `references/ios-capacitor.md` (sections 1–2) |
| 2 | Wrap it with Capacitor, open it in Xcode, sign it, run it on a device | `references/ios-capacitor.md` (sections 3–5) |
| 3 | **Pre-review audit**: find and fix what App Review rejects | `references/review-audit.md` |
| 4 | Store assets: icon, screenshots, header and search art, at exact sizes | `references/store-assets.md` |
| 5 | App Store Connect: every field and questionnaire, then Archive, upload and submit | `references/app-store-connect.md` |
| 6 | Google Play: PWABuilder TWA, assetlinks, the 12-tester closed test | `references/google-play.md` |
| 7 | Updates: one command to pull, copy and bump the build | `scripts/update.command` |

Always run phase 3 before the first submission, even if the user didn't ask. It's where the real rejections hide. For Wheelie Fun it found eight problems, three of them likely rejections:
- no privacy policy link inside the app
- an inaccurate privacy policy
- a support URL with no way to contact anyone

## Principles that saved the most time

- **Bundle everything in the app.** A Capacitor app should run fully offline. Inline the game engine, fonts and libraries. Anything the game fetches from a CDN at runtime (multiplayer libraries, QR generators) is both an offline failure and a guideline 2.5.2 risk (downloading executable code). Ship it inside the bundle instead.
- **One shipping HTML file, many wrappers.** Keep a single built game file. Small per-platform build steps inject what each platform needs, such as `window.__wfPlat='ios'` for stats, the bundled libraries, and an icon copy. Don't fork the game per store.
- **The iOS app reads `ios/App/App/public`, not `www/`.** `npx cap copy ios` copies `www` into the Xcode project. Forgetting it is the #1 "my change isn't showing on the phone" cause.
- **Xcode edits `project.pbxproj` locally** (team, deployment target, destinations). That makes every later `git pull` fail with "your local changes would be overwritten". Give the user `scripts/update.command`, which does `git pull --rebase --autostash`, `npx cap copy ios` and a timestamp build number in one go.
- **The App Store icon comes from the build.** A new icon needs a new upload with a higher build number. Changing it in App Store Connect isn't possible.
- **Verify, don't assume.** Use headless Chromium (Playwright) to walk every screen of the *iOS bundle* with the network blocked. Record visible text, links, permission APIs, network attempts and errors. Chromium isn't WebKit, so say so when a check needs a real device or TestFlight.

## Handy facts

- **Accounts:**
  - Apple: the Developer Program is £79 a year. An Individual account shows the person's legal name as the seller. A trading name such as "Studio X" needs an Organisation account: a registered company plus a D-U-N-S number, then a conversion request to Apple. Existing apps carry over.
  - Google: Play accounts made after November 2023 need a closed test with 12+ testers for 14 days before production. The developer name is free text there.
- **Xcode on a new Mac** offers a minimum iOS of 17 or later only. Set the deployment target to 17.0, and 17.x is fine.
- **Builds:** Archive needs **Any iOS Device (arm64)** selected, not a simulator. Every upload needs a higher `CURRENT_PROJECT_VERSION`.
- **Processing:** an uploaded build takes 10–30 minutes before it can be selected. First review usually takes 24–48 hours.
