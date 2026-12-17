# Pre-review audit: find what App Review would reject

Run this on the **iOS bundle itself** (e.g. `ios-app/www/index.html`), not on the web version. Fix what you can, and tell the user plainly what's left for them. Report as a table: risk, Apple rule, what was wrong, fix.

## How to check (automate it)
1. **Static scan of the built HTML.** Search for:
   - remote loads: `<script src`, `s.src=`, `import(`, `fetch(`, `new WebSocket(`
   - permission APIs: `getUserMedia`, `geolocation`, `DeviceMotionEvent.requestPermission`, `Notification.requestPermission`
   - visible-text red flags: `Android`, `Google Play`, `Play Store`, `Chrome`, other storefronts and portals (e.g. CrazyGames, itch), `Watch an ad`, `rewarded`, `donate`, `rate us`, `beta`, `coming soon`, `lorem`, `TODO`
   - trademarks: other companies' game, character and console names, including in code comments, since they ship inside the app's files
2. **Offline walkthrough with headless Chromium (Playwright):**
   1. Block every request except `file:`, `data:` and `blob:`.
   2. Open every screen: home, settings, help, leaderboards, multiplayer (and press Create Room), every mode menu, the shop or customiser, a race, results.
   3. For each screen, record: visible text (leaf elements that are actually visible), visible `<a href>`, inputs, ad elements, console errors and attempted network URLs.
   4. Screenshot each screen and look at them.
3. **Count claims.** Read the real counts from the game (`LEVELS`, `CUPS`, characters and so on), then compare them with the description, promotional text and screenshots.

## The checklist (Apple guideline → what to look for → usual fix)
| Rule | Red flag | Fix |
|---|---|---|
| **5.1.1 Privacy policy in the app** | No privacy link anywhere in the app | Add small **Privacy · Support** links in Settings, opening in Safari. |
| **5.1.1 Policy accurate** | The policy says "optional" but scores post automatically. It omits the third parties used (e.g. a PeerJS cloud or TURN relay, the hosting provider). It has no contact or no way to delete data. It points to another store for contact details. | Rewrite it: what's on-device, the anonymous analytics, the leaderboard (auto-posting, nickname, deletion by email), online play (the services named, IP used only to connect), children, sharing, deletion, contact email, date. |
| **1.5 Support URL** | The support URL is the game itself, with no contact | A support page with the contact email, short FAQs and a privacy link. |
| **1.2 User-generated content** | Players can type nicknames that others see (leaderboards, lobbies) | A blocklist filter on input *and* on display (fold leetspeak, substring-match long words, whole-word-match short ones, so "Cucumber" passes), a "Report a name" mailto link and a published contact. Better: generated names only (🎲), so there's no UGC, which also lowers the age rating. |
| **2.5.2 No downloaded code** | Libraries fetched from a CDN at runtime | Bundle them in the iOS build. |
| **2.1 Completeness** | Raw errors ("Could not load PeerJS from CDN"), dead buttons offline, crashes (memory leaks), placeholder text | Plain-English offline messages. Cache 3D objects. Remove debug UI. |
| **2.3.1 / 2.3.7 Accurate metadata** | Wrong counts, "no ads" or "offline" untrue, a competitor's name in keywords | Fix the copy to the real numbers. Keep keywords generic. |
| **2.3.10 Other platforms** | "Android", "Google Play" or other storefronts visible in the app or metadata | Remove from visible UI. Comments are fine but better gone. |
| **Trademarks (5.2)** | Track or item names that echo existing brands or shows ("Transformer…", "Supermarket Sweep"), other companies' character names | Rename the display names, keeping internal IDs so saves and leaderboards survive. |
| **3.1.1 Payments** | Donation links, external purchase links, coin packs bought outside Apple's in-app purchase | Remove them. Earned-only currency is fine. |
| **Ads** | Portal ad SDK active inside the app, a "watch an ad" button with no provider | Make sure the SDK only switches on on the portal's host. |
| **Permissions** | Camera, mic or location used without an Info.plist string (instant crash) | Don't use them, or add the string. |
| **Release hygiene** | `isInspectable = true` in release, debug hooks visible | `#if DEBUG`. |
| **Hidden features (2.3.1)** | Cheat codes | Fine for games, and useful: tell the reviewer about one in the notes so they can see all content quickly. |
| **Devices** | iPad screenshots for an iPhone-only app. Mac or Vision availability never tested. | iPhone screenshots only. Untick Mac and Vision under Pricing and Availability. Suggest a TestFlight run on an iPad, because reviewers sometimes use one. |
| **Online reliability** | Multiplayer on free public relays (PeerJS cloud, open TURN) | Can't fully fix: mention it to the user. Review notes explain that a second device is needed. |

## Report to the user
Group the report into three parts:
1. **Fixed by me**, with the evidence (test output, screenshots).
2. **You must do in App Store Connect** (URLs, the copy fixes, screenshots, availability, age rating, notes).
3. **Risks I can't remove from here**, each with a suggestion.

Keep each item to one or two lines.
