# Store assets: exact sizes and how to make them

## Sizes (no alpha channel anywhere on Apple)
| Asset | Size | Notes |
|---|---|---|
| iOS app icon | 1024×1024 PNG, opaque | Goes in the Xcode asset catalogue. It ships in the *build*. |
| iPhone 6.9" screenshots (required) | 2868×1320 landscape | Real iPhone 16 Pro Max: 956×440 viewport at 3×. |
| iPhone 6.3" / 6.1" (Dynamic Island) | 2622×1206 landscape (2556×1179 also accepted) | 874×402 at 3×. |
| iPad 13" | 2752×2064 | Only if the app supports iPad (`TARGETED_DEVICE_FAMILY` includes 2). Otherwise leave it empty. |
| Product page header (iOS 27+) | 3840×1646 PNG, 21:9 | Safe area 1646×661 at x 1097, y 493. |
| Search results (iOS 27+) | 3:2, 1920×1280 to 3840×2560 | Safe area (at 3840×2560) 2168×1030 at x 836, y 765. |
| Universal (either placement) | 5244×2950 PNG, 16:9 | Safe area 1402×962 at x 1921, y 660. |
| Google Play icon | 512×512 PNG | |
| Google Play feature graphic | 1024×500 | |
| Google Play phone screenshots | e.g. 1920×1080 landscape, up to 8 | |

Up to 10 screenshots per Apple slot. Apple scales down from 6.9" for smaller iPhones if a slot is empty, but upload 6.3" too when asked.

## Screenshots: take them from the real build
Use Playwright with `isMobile:true, hasTouch:true` at the true device viewport and `deviceScaleFactor` (3 for iPhones), loading the **iOS bundle**:
- Seed `localStorage` so tutorials don't appear (`firstRaceDone`, `seenSpecialTip`…). Add CSS to hide any tutorial hint overlays.
- Give the player a believable state: a few cups unlocked and some coins. Don't fake anything the game can't show.
- Drive races deterministically: start a level, then step the game loop until a condition holds (e.g. "kart is a boat and 30% round the lap"), then capture. Pick each track's most dramatic moment.
- A good set of 8: home screen, 5–6 signature tracks or moments, and the customiser or shop.
- Retake everything after any UI change. Outdated screenshots misrepresent the app.
- Check the dimensions with `identify` or by reading the PNG header before handing them over.

## Icon
- Character plus action beats an abstract logo. The user's best icon was the mascot popping a wheelie over lava.
- Options can be built from the game's own 3D models: render the model alone to a transparent canvas (a separate `THREE.WebGLRenderer({alpha:true})`), pivot a wheelie around the rear axle (put the model in an inner group offset to the axle), add a dark "sticker" outline (`-morphology Dilate Disk:13` on the alpha), and compose over a sunburst or gradient in HTML. Screenshot it at 1024.
- Show options as a comparison page: each icon at full size, plus at real home-screen size among other app icons, and the current icon for reference.
- If the user supplies their own art, use it. Remove alpha, keep 1024, ask for the original file if chat compressed it, and install it everywhere (iOS, Play 512, web 192/512, splash).

## Header and search art
A real game scene as the full-bleed background (softly blurred so the hero pops), with the hero character inside the safe area. No text, because Apple overlays the app name. Verify by drawing the safe-area rectangle on a check copy.
