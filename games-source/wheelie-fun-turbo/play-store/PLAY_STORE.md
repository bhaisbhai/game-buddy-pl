# Wheelie Fun: Google Play launch kit

## The quickest route

**The app:** a Trusted Web Activity (TWA), meaning your live game in a full-screen Chrome wrapper. Updates to the website reach app players instantly, with no new app upload.

**App address:** `https://game-buddy-pl.vercel.app/games/wheelie-fun-turbo/?src=app`

- This project already serves the game, its manifest, its icons and the `/.well-known/assetlinks.json` ownership file.
- `www.game-buddy.co.uk` can't host the app yet. Its `/.well-known/assetlinks.json` returns the home page instead of the file, so Android would show a browser address bar over the game.
- `?src=app` makes app players show up as "Android app" on the stats page.

## Timeline: the 12-tester rule

Google requires **personal** developer accounts created after 13 November 2023 to run a **closed test with at least 12 testers, opted in continuously for 14 days**, before they can apply for production (public) release. ([Google's help page](https://support.google.com/googleplay/android-developer/answer/14151465))

- **Personal account:** about 2–3 weeks to go public:
  - a few days for identity checks
  - 14 days of testing
  - a few days for Google to review the production application
- **Organisation account:** exempt from the 12-tester rule, but needs a D-U-N-S number for your company, which can itself take days to weeks.
- **Start finding 12 testers now:** friends and family with Android phones and Gmail addresses. They must stay opted in for all 14 days, and should actually play.

## Step 1 – Build the app package (about 10 minutes, no installs)

1. Go to **https://www.pwabuilder.com** and enter `https://game-buddy-pl.vercel.app/games/wheelie-fun-turbo/`.
2. Click **Package for stores → Android → Generate package**. Open **Options** and set:

   | Field | Value |
   |---|---|
   | Package ID | `uk.co.gamebuddy.wheeliefunturbo` |
   | App name | `Wheelie Fun` |
   | Launcher name | `Wheelie Fun` |
   | App version / version code | `1.0.0` / `1` |
   | Host | `game-buddy-pl.vercel.app` |
   | Start URL | `/games/wheelie-fun-turbo/?src=app` |
   | Display mode | `Fullscreen` |
   | Orientation | `Landscape` (races are played sideways) |
   | Status bar / nav bar colour | `#1A0F2B` |
   | Splash background | `#1A0F2B` |
   | Signing key | **Create new** |

3. Download the zip. It contains:
   - `*.aab`: the file you upload to Play.
   - `signing.keystore` and `signing-key-info.txt`: **keep both safe forever** (a password manager plus a backup). You need them for every future update.
   - `assetlinks.json`: **send this to me**. It only holds a public fingerprint, not a secret. I'll publish it so Android trusts the app and hides the address bar.

   > **Status:** `/.well-known/assetlinks.json` already contains one fingerprint (`3E:81:8D:…:C2:86`) from an earlier package build. If you still have that build's `signing.keystore`, reuse it ("use existing key") and nothing changes. If you don't, create a new key and send me the new `assetlinks.json`, and I'll swap it in.

## Step 2 – Play Console

1. Create a developer account at **https://play.google.com/console**. There's a one-off fee and an identity check.
2. Click **Create app**:
   - App name: Wheelie Fun
   - Type: Game
   - Price: Free
3. Go to **Testing → Closed testing**: create a track, add your 12+ testers' emails, and upload the `.aab`.
4. Go to **Setup → App signing** and copy the **SHA-256 certificate fingerprint** of the app signing key. **Send it to me.** Google re-signs the app with its own key, so this fingerprint must also go into `assetlinks.json`, or players who install from Play will see an address bar.
5. Fill in the store listing, content rating, target audience and data safety sections, using the answers below.
6. After 14 days with 12+ testers, apply for **Production** access.

## Store listing

**Short description** (80 characters max):
> Bouncy kart racing with bees, chillies, monster wheels and a lot of wheelies!

**Full description:**
> Race, bash and wheelie your way to the trophy!
>
> 🏁 14 cups and 54 tracks – sunny beaches, Himalayan ice, the moon, haunted temples, skyscraper rooftops and even a bathroom.
> 🌊 Your kart transforms – jet skis on the rapids, sleds down the mountain, gliders off the top of giant towers.
> 🤯 Crazy tracks – barrel-roll round glass tubes, shrink tiny or turn giant, race the last lap backwards, and knock rivals off a crumbling cliff.
> 🐝 Bonkers items – bees, chillies, goo, bouncy balls, duck floods, teleports and more.
> 🏎️ 10 racers, each with their own feel.
> 🎨 My Kart – earn coins every race and spend them on paint, helmets, under-glow and monster wheels.
> 🎁 Daily bonus – your first race each day pays double, and streaks earn extra.
> 👥 Play with friends – online cups, Battle and Death Race modes, and Party Night on one screen with game controllers (friends can join with their phones too).
>
> Easy to pick up: hold the arrows to steer and tap to fire your special. No account needed, no ads.

| Field | Value |
|---|---|
| App icon | `app_icon_512.png` |
| Feature graphic | `feature_graphic_1024x500.png` |
| Phone screenshots | `screenshots/1_title.png` … `7_transformer.png` (7 shots, **landscape 1920×1080**, because the game is played sideways) |
| Category | Games → Racing |
| Tags | Kart racing, Arcade, Casual |
| Privacy policy | `https://game-buddy-pl.vercel.app/games/wheelie-fun-turbo/privacy.html` |
| Contact email | your support email (shown publicly on the listing) |

## Content rating questionnaire (IARC)

| Question | Answer |
|---|---|
| Category | Game |
| Violence | Cartoon only: karts get bumped, stung and spun out; no blood or injury |
| Sexuality, language, drugs and gambling | None |
| Users interact or share content | Yes. Online multiplayer with friends via room codes, and public leaderboard nicknames. There's no chat. |
| Shares location | No |
| Digital purchases | None |

Expect a low rating (for example PEGI 3 or 7).

## Target audience

- Choose **13+** age groups unless you specifically want to target children.
- Choosing under-13 brings Google's stricter Families policy into play, including extra checks on the leaderboard and online play.
- Answer honestly about whether the game *appeals* to children. Its cartoon style may lead Google to ask follow-up questions.

## Data safety

| Question | Answer |
|---|---|
| Does the app collect or share user data? | **Yes, collects** |
| App activity → App interactions | Collected, **not shared**. Purpose: **Analytics**. Not optional. These are anonymous counts with no identifiers. |
| App activity → Other user-generated content | Collected, **not shared**. Purpose: **App functionality**. **Optional**: only the leaderboard nickname a player chooses to submit. |
| Encrypted in transit | Yes |
| Can users request deletion? | Choose the option that matches your support: anonymous counts can't be linked to a person, and nicknames can be removed on request. |
| Ads | **No** |
| Location, contacts, personal identifiers, advertising ID | **Not collected** |

## After launch

- **Updating the game:** just update the website, as now. The app shows the new version straight away.
- **When you need a new `.aab`:** only when the app shell changes (name, icon, colours or version). Re-run PWABuilder **with the same signing key**: choose "use existing key" and upload `signing.keystore`.
