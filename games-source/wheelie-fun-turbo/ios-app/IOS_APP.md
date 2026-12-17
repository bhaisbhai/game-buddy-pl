# Wheelie Fun: iPhone app (App Store)

The iPhone app is a **Capacitor** app: the whole game is bundled inside it, so it plays offline. Online play, leaderboards and stats still use the live site when there's signal. It's landscape-only and iPhone-only, with no status bar, a home bar that fades out, and edge swipes that need a second swipe so steering doesn't throw you out of the game.

- **Bundle ID:** `uk.co.gamebuddy.wheeliefunturbo` (same as Android)
- **Version / build:** 1.0 / 1
- **Minimum iOS:** 17 (current Xcode builds for iOS 17 and later; every iPhone from the XS/XR onwards)
- **App Store screenshots** (iPhone 6.9", 2868×1320 landscape): `appstore-screenshots/`

---

## One-time setup on your Mac (about 30 minutes, mostly downloads)

1. **Install Xcode** from the Mac App Store, about 10 GB. Open it once, accept the licence, and let it install the iOS components.
2. **Install Node.js** (the "LTS" button) from https://nodejs.org.
3. **Get the code:** open **Terminal** and run:
   ```bash
   cd ~/Documents
   git clone https://github.com/bhaisbhai/game-buddy-pl.git
   cd game-buddy-pl/games-source/wheelie-fun-turbo/ios-app
   npm install
   npx cap sync ios
   npx cap open ios
   ```
   Xcode opens the project. The first time, it downloads the Capacitor package, which takes a minute; wait for the progress bar at the top to finish.

## Run it on your iPhone (free, no developer account needed yet)

1. In Xcode's left sidebar, click **App** (the blue icon at the top), then the **App** target, then the **Signing & Capabilities** tab.
2. Tick **Automatically manage signing**, then under **Team** choose **Add an Account…** and sign in with your Apple ID. Pick your name as the team.
3. Plug your iPhone in with a cable. On the phone, tap **Trust**. If asked, turn on **Settings → Privacy & Security → Developer Mode** and restart the phone.
4. At the top of Xcode, choose your iPhone as the device, then press **▶ Run**.
5. The first time, the phone says "Untrusted Developer". Go to **Settings → General → VPN & Device Management**, tap your Apple ID, then **Trust**. Run again.

**Check:** the game opens full-screen and sideways, steering and items work, and it plays in Airplane Mode.

## Put it on the App Store

1. **Join the Apple Developer Program** at https://developer.apple.com/programs/ (£79 a year). Verification takes up to a couple of days.
2. In Xcode's **Signing & Capabilities**, switch **Team** to your paid developer team.
3. **App Store Connect** (https://appstoreconnect.apple.com): go to **Apps → + → New App**:
   - Platform: iOS
   - Name: Wheelie Fun
   - Primary language: English (UK)
   - Bundle ID: `uk.co.gamebuddy.wheeliefunturbo` (it appears once Xcode has signed with your team)
   - SKU: `wheeliefun`
4. **Upload a build:** in Xcode, set the device to **Any iOS Device (arm64)**, then **Product → Archive**. When the Organizer opens, choose **Distribute App → App Store Connect → Upload**.
5. **TestFlight** (optional but recommended): the build appears in App Store Connect after about 10–30 minutes. Add yourself and friends as testers and install with the TestFlight app.
6. **Fill in the listing**, then click **Submit for Review**. Apple usually reviews in **1–3 days**.

### Listing answers

| Field | Answer |
|---|---|
| Subtitle (30 chars) | Bouncy kart racing chaos |
| Category | Games → Racing (secondary: Casual) |
| Description | use the full description in `../play-store/PLAY_STORE.md` |
| Keywords (100 chars) | kart,racing,race,cars,arcade,party,multiplayer,jet ski,glider,drift,family,fun |
| Screenshots | the 7 files in `appstore-screenshots/` (6.9" iPhone display) |
| Support URL | `https://www.game-buddy.co.uk/wheelie-fun/` |
| Privacy policy URL | `https://game-buddy-pl.vercel.app/games/wheelie-fun-turbo/privacy.html` |
| Price | Free |
| Age rating | Infrequent/Mild Cartoon or Fantasy Violence: **Yes**. Everything else: None/No. It includes online play with friends (room codes) but no chat. Expect **4+** or **9+**. |
| Copyright | 2026 your name |

### App Privacy (the "nutrition label")

- **Data collection:** Yes.
- **Usage Data → Product Interaction:** used for **Analytics**, **not linked** to the user, **not used for tracking**. These are anonymous counts of races played, tracks and so on.
- **User Content → Other User Content:** **App Functionality**, **not linked**, **not tracking**. This is the leaderboard nickname, and only if the player submits one.
- Nothing else is collected: no identifiers, location, contacts or advertising ID.

### Review notes (paste into "Notes" for the reviewer)

> Wheelie Fun is a 3D kart racing game. No account or login is needed: tap START to race. Steer with the on-screen arrows; tap the item box to use specials. The game is fully bundled and plays offline; online multiplayer (room codes, no chat) and leaderboards are optional.

## Updating the iPhone app

The iPhone app carries its own copy of the game, so website updates **don't** reach it automatically. To ship a new version:

1. **On the build side:** run the usual build scripts, then `python3 build_ios.py`. This copies the latest game into `ios-app/www`. Commit and push.
2. **On the Mac:**
   ```bash
   cd ~/Documents/game-buddy-pl && git pull
   cd games-source/wheelie-fun-turbo/ios-app && npx cap sync ios && npx cap open ios
   ```
3. **In Xcode:** bump **Build** (e.g. 2, 3…) under the App target's **General** tab, and **Version** when it's a bigger release. Then **Product → Archive → Distribute → Upload**, and submit the new build in App Store Connect.

## Troubleshooting

- **"No such module 'Capacitor'" or the build fails on the first open:** wait for the package download to finish, then **File → Packages → Reset Package Caches** and build again.
- **Signing errors:** check that **Team** is set and the bundle ID is exactly `uk.co.gamebuddy.wheeliefunturbo`.
- **Debugging the game on the phone:** on the Mac, open Safari, then **Develop → [your iPhone] → Wheelie Fun**, to see the game's console. In Safari settings, turn on **Advanced → Show features for web developers** first.

## App Store listing (copy and paste)

| Field | Value |
|---|---|
| Name (30 max) | Wheelie Fun |
| Subtitle (30 max) | Bash, boost & wheelie to win |
| Category | Games → Racing (secondary: Games → Arcade) |
| Promotional text (170 max) | Race 53 crazy tracks: jet skis, gliders, giant tubes and a crumbling cliff. Race friends online, pop balloons in Battle, then deck out your kart. |
| Keywords (100 max, no spaces after commas) | kart,racing,race,cars,arcade,multiplayer,party,battle,drift,karting,driving,family,go kart,offline |
| Support URL | https://game-buddy-pl.vercel.app/games/wheelie-fun-turbo/support.html |
| Privacy policy URL | https://game-buddy-pl.vercel.app/games/wheelie-fun-turbo/privacy.html |
| Copyright | 2026 Ganda Games |
| Screenshots (6.9" iPhone) | `appstore-screenshots/` (8 landscape shots each: `iphone-6.9/` 2868×1320, `iphone-6.3/` 2622×1206, `ipad-13/` 2752×2064) |

**Description:**

> Race, bash and wheelie your way to the trophy!
>
> 🏁 14 cups and 53 tracks – sunny beaches, Himalayan ice, the moon, haunted temples, skyscraper rooftops and even a bathroom.
> 🌊 Your kart transforms – jet skis on the rapids, sleds down the mountain, gliders off the top of giant towers.
> 🤯 Crazy tracks – barrel-roll round glass tubes, shrink tiny or turn giant, race the last lap backwards, and knock rivals off a crumbling cliff.
> 🐝 Bonkers items – bees, chillies, goo, bouncy balls, duck floods, teleports and more.
> 🏎️ 10 racers, each with their own feel.
> 🎨 My Kart – earn coins every race and spend them on paint, helmets, under-glow and monster wheels.
> 🎁 Daily bonus – your first race each day pays double, and streaks earn extra.
> 👥 Play with friends – online cups with room codes and QR invites, plus Battle and Death Race modes.
> 🎮 Game controllers supported.
>
> Easy to pick up: tap the arrows to steer and tap to fire your special. Races play offline; online play needs a connection. No account needed.

**Age rating:** cartoon or fantasy violence "Infrequent/Mild", everything else "None". Unrestricted web access: No. Expect 4+ or 9+.

**App Privacy** (App Store Connect → App Privacy), checked against what the iPhone build actually sends:
- Data used to track you: **None**. The CrazyGames SDK (ads) only loads on crazygames.com, never in the app.
- **Identifiers → User ID**: the leaderboard nickname ("Racer 42" or one the player picks). Not linked, not tracking, purpose **App Functionality**.
- **User Content → Gameplay Content**: lap times and cup points sent to the leaderboards with that nickname. Not linked, not tracking, purpose **App Functionality**.
- **Usage Data → Product Interaction**: anonymous play counters (races, menus, where players stop), with no IDs. Not linked, not tracking, purpose **Analytics**.
- Online multiplayer names and race positions are only relayed live between players and not stored, so they don't count as collected.

**Export compliance:** the app already declares no non-exempt encryption (`ITSAppUsesNonExemptEncryption` = NO), so no questions.

## Product page header and search results art

In `appstore-promo/`, both PNG with no transparency, as Apple requires. Blaze sits inside Apple's art safe area.

- `header_3840x1646.png`: product page header, 21:9. Safe area 1646×661 at x 1097, y 493.
- `search_3840x2560.png`: search results, 3:2. Safe area 2168×1030 at x 836, y 765.

These show on iOS 27 and later. Without them Apple falls back to screenshots.

## App Review Information (paste into "Notes")

```
Wheelie Fun is a kart racing game. No account or sign-in is needed, and races play fully offline.

Controls: hold the ◀ ▶ buttons to steer (karts accelerate on their own) and tap the round button to fire an item.

To see all content quickly: open Settings (the gear icon) and tap the Sound button 10 times. This unlocks every cup and track.

Online play (Multiplayer → Create Room) connects two or more devices. A second device joins by scanning the QR code or typing the room code. Each device uses its own phone and needs an internet connection.

Leaderboard nicknames are random by default ("Racer 42"). Offensive names are blocked, and players can report a name from the Leaderboards screen (it opens an email to ganda-games@googlegroups.com).

The app has no ads, no in-app purchases and no tracking.
```

Sign-in required: **No**. Contact details: your name, phone and **ganda-games@googlegroups.com**.

## Before you submit: checklist

- [ ] Build number raised and the new build selected (the icon changed, and the review fixes are in builds after 17 Dec).
- [ ] Support URL: `https://game-buddy-pl.vercel.app/games/wheelie-fun-turbo/support.html`.
- [ ] Description and promotional text say **53** tracks.
- [ ] iPhone screenshots only. The app is iPhone-only, so leave the iPad slots empty (iPad screenshots of an iPhone app can be flagged as not showing the real app).
- [ ] Pricing and Availability: untick "Make this app available on Apple Silicon Macs" and Apple Vision Pro (touch controls, not tested there).
- [ ] Age rating questionnaire: Cartoon or Fantasy Violence **Infrequent/Mild**; User-Generated Content **Yes** (public nicknames); Messaging/Chat **No**; Advertising **No**; everything else **None/No**.
- [ ] App Privacy: User ID + Gameplay Content (App Functionality) and Product Interaction (Analytics), all **not linked**, **no tracking**.

## Updating the iPhone app (one step)

Double-click **`update.command`** in this folder, or run `./update.command` in Terminal. It pulls the newest game while keeping your own Xcode settings, copies the game into the Xcode project, and sets a fresh build number. Then in Xcode choose **Any iOS Device (arm64) → Product → Archive**.

If macOS says it can't open the file the first time: right-click it, choose **Open**, then **Open** again.
