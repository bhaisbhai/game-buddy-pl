# Wheelie Fun on GameDistribution

## 1. Get the game ID
1. Sign up at **https://gamedistribution.com** as a developer.
2. In the developer dashboard, choose **Upload game**. Give it the title **Wheelie Fun**.
3. Copy the **Game ID** from the game's page. It's 32 letters and numbers.
4. Send the Game ID to Claude, who rebuilds the zip with it: `python3 build_gamedistribution.py --game-id <ID>`. Without the ID, GameDistribution won't serve ads.

## 2. Upload
| Field | Value |
|---|---|
| Game file | `wheelie-fun-gd.zip` (a single `index.html` inside) |
| Title | Wheelie Fun |
| Category | Racing (also Driving, Multiplayer) |
| Tags | kart, racing, cars, multiplayer, 3d, arcade, kids, funny |
| Orientation | Both (works in landscape and portrait) |
| Mobile | Yes |
| Size | Responsive / fullscreen |
| Thumbnails | `thumb_512x384.jpg`, `thumb_512x512.jpg`, `thumb_200x120.jpg` |
| Gameplay video | `../crazygames-submission/preview_landscape_1920x1080.mp4` |

**Short description:** Bouncy kart racing with bees, chillies, monster wheels and a lot of wheelies!

**Description:** Race, bash and wheelie your way to the trophy! 8 cups and 32 tracks: sunny beaches, monsoon streets, Himalayan ice, the moon, haunted temples and even a bathroom. Bonkers items include bees, chillies, goo, bouncy balls, duck floods and teleports. Earn coins every race and spend them on paint, helmets, under-glow and monster wheels. Your first race each day pays double.

**Controls:** Keyboard: ▲ or W to drive, ◀ ▶ or A D to steer, Space to use your item, V to drift. Phone: hold ◀ ▶ to steer, tap the round button to use your item. Controllers are supported too.

## 3. How the ads work in this build
- **Rewarded ad:** after each cup race, the results card offers "📺 Watch an ad: +N coins", once per race. Coins are paid only if the player watches to the end.
- **Between races:** when the player presses Next race, Try again or Redo race, an interstitial ad shows first. This never happens after the first race, and at most once every 3 minutes.
- **During every ad:** sound mutes, and a race in progress pauses.
- **Stats:** the stats page lists this copy as "GameDistribution", with an Ads table.
