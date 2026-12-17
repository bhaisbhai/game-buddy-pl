# Google Play via PWABuilder (Trusted Web Activity)

The Android app is a full-screen Chrome wrapper around the **live website**, so web updates reach Android players instantly. Only the icon, name and splash need a new package.

## Prerequisites on the site
- `manifest.webmanifest` with a name, icons (192 and 512), `display: fullscreen`, orientation, theme and background colours, and `start_url` (add `?src=app` so analytics can tell app traffic apart).
- A service worker for offline play, plus HTTPS.
- `/.well-known/assetlinks.json` on **the exact host** the app opens. If one host serves a different project (e.g. a custom domain that returns the home page instead of the file), use a host that really serves the file. Otherwise Android shows a browser address bar.

## Steps
1. On pwabuilder.com, enter the game URL, then choose **Package for stores → Android**. In Options, set:
   - Package ID (reverse domain, matching iOS)
   - app and launcher name
   - version 1.0.0 / 1
   - host and start URL
   - fullscreen, with the orientation locked
   - status and nav bar colours
   - **Signing key: create new**

   Then download the zip.
2. The user keeps `signing.keystore` and `signing-key-info.txt` **safe forever**. Never ask for or guess the keystore password.
3. Publish `assetlinks.json`. It needs **every** SHA-256 fingerprint:
   - the upload key, from the zip
   - **Play App Signing's key**, from Play Console → Setup → App signing
   - any extra certificates Play lists

   A missing Play signing fingerprint means the installed app shows an address bar.
4. In Play Console, choose **Create app**:
   1. Set it up as a Game, Free.
   2. Upload the `.aab` to Internal testing first, add the tester emails, and install via the opt-in link.
   3. Finish the "Set up your app" checklist: privacy policy, ads (No), content rating (IARC), target audience (13+ unless targeting kids), and data safety (mirror the Apple privacy answers).
5. **Personal accounts made after November 2023:** before applying for production, run a **closed test with 12+ testers opted in for 14 continuous days**. Start this early, because it's the slowest step.
6. **Developer name:** set freely under Settings → Developer account → Account details. A personal account can't convert to an organisation. The only route is a new organisation account plus an app transfer.

## Gotchas
- "Item not found" on the opt-in link means the release isn't live on that track yet, or the tester's account isn't on the list.
- Emulators without GPU and WebGL show a blank game. Test on a real phone.
- Changing the launcher icon or splash needs a rebuilt package (the same keystore) and a higher version code.
