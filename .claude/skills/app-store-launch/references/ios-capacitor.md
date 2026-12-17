# iOS with Capacitor: setup, Xcode and the errors you'll meet

## Contents
1. Make the web build app-ready
2. Phone UX fixes that matter inside a WebView
3. Create the Capacitor project
4. Native tweaks (status bar, gestures, magnifier)
5. Xcode: signing, running on a device, archiving
6. Error → fix table

## 1. Make the web build app-ready
- **Offline first.** Inline or bundle the engine (e.g. three.js), fonts and every library. Search the built HTML for `<script src=`, `s.src=`, `import(` and `fetch(` and list every remote host. Gameplay must work with the network blocked. Online-only features (leaderboards, multiplayer) must fail gracefully with a plain-English message, never something like "Could not load X from CDN".
- **Platform flag.** Inject `<script>window.__wfPlat='ios'</script>` (any name works) right after `<head>`. Analytics can then label app traffic, and the app's `capacitor://localhost` origin isn't mistaken for a dev machine.
- **Bundle libraries after `<meta charset="utf-8">`**, never before it. Huge inline scripts ahead of the charset tag can make the WebView misread emoji.
- **CSS that must apply on the very first frame** (e.g. hiding a desktop menu on phones) goes in the *first* `<style>` in `<head>`. The browser paints before it has parsed big inline scripts, so rules at the end of the file arrive too late and the old screen flashes.
- **Ads and portal SDKs** (CrazyGames, GameDistribution and so on) must only switch on when the game is on that portal's host. Check that `window.<AdsObject>` is undefined in the iOS bundle, and that no "Watch an ad" button can appear.

## 2. Phone UX fixes that matter inside a WebView
- **Press-and-hold magnifier and text selection.** Apply `-webkit-user-select:none; user-select:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent` to everything, re-enabled for `input,textarea`. Also turn off WebKit text interaction natively (section 4).
- **Pinch and double-tap zoom.** Use `user-scalable=no` in the viewport, `touch-action:none` on the canvas, and disable the scroll view's pinch recogniser natively.
- **Safe areas.** Use `viewport-fit=cover` and add `env(safe-area-inset-*)` padding to every edge-pinned HUD element. A notch in landscape shifts the page but not the 3D view, so position labels under 3D objects by projecting the object to screen coordinates, not with fixed percentages.
- **Characters like ◀ ▶ turn into emoji on iOS** and sit off-centre. Draw arrows as inline SVG.
- **Memory.** Never rebuild 3D models on every UI tap without disposing the old ones. Cache them per variant. A leak that's harmless on desktop gets the iOS WebContent process killed, and the app "crashes".
- **Touch tutorials.** Keyboard-style text tips don't suit phones. A wordless animated hand on the actual buttons works better.

## 3. Create the Capacitor project (on any machine, then commit)
```
mkdir ios-app && cd ios-app
npm init -y && npm i @capacitor/core @capacitor/ios && npm i -D @capacitor/cli
npx cap init "<App Name>" <reverse.domain.appid> --web-dir www
# put the built game at www/index.html (a small build script should copy it there)
npx cap add ios --packagemanager SPM
```
- `npx cap add ios` may try `pod install` and fail. That's harmless with SPM (no Podfile).
- `capacitor.config.json`: set `ios.contentInset` to `never`, `ios.scrollEnabled` to `false`, `ios.allowsLinkPreview` to `false`, and give `backgroundColor` the game's colour.
- `.gitignore`: `node_modules/`. `ios/App/App/public` is generated, so don't rely on it being committed.
- **Info.plist:**
  - lock orientation (landscape only: Left and Right)
  - `UIRequiresFullScreen` YES
  - `UIStatusBarHidden` YES
  - `ITSAppUsesNonExemptEncryption` NO (HTTPS only), which skips the export questions
  - `GCSupportsControllerUserInteraction` YES if gamepads work
  - add **no** camera, microphone or location usage strings unless used. Calling those APIs without the string crashes the app.
- **project.pbxproj:** set `TARGETED_DEVICE_FAMILY = 1` for iPhone-only and `IPHONEOS_DEPLOYMENT_TARGET = 17.0`.
- **App icon:** a single 1024×1024 PNG with **no alpha channel** (`convert in.png -background '#hex' -alpha remove -alpha off PNG24:AppIcon-512@2x.png`). Put a splash on the brand colour with the icon centred.

## 4. Native tweaks (AppDelegate.swift)
Subclass the bridge view controller and point `Main.storyboard`'s view controller at it (customClass `GameViewController`, customModule `App`):
```swift
import UIKit
import Capacitor
import WebKit

class GameViewController: CAPBridgeViewController {
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    // no press-and-hold magnifier / text selection anywhere
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        let config = super.webViewConfiguration(for: instanceConfiguration)
        if #available(iOS 14.5, *) { config.preferences.isTextInteractionEnabled = false }
        return config
    }

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        guard let wv = webView else { return }
        wv.scrollView.isScrollEnabled = false
        wv.scrollView.bounces = false
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.scrollView.pinchGestureRecognizer?.isEnabled = false
        wv.scrollView.minimumZoomScale = 1
        wv.scrollView.maximumZoomScale = 1
        wv.isMultipleTouchEnabled = true
        #if DEBUG
        if #available(iOS 16.4, *) { wv.isInspectable = true } // Safari Web Inspector in debug builds only
        #endif
    }
}
```
External `https:` links and `mailto:` links open in Safari and Mail automatically. Use `<a href target="_blank" rel="noopener">`.

## 5. Xcode: signing, device, archive
1. Open `ios/App/App.xcodeproj`. Select the blue **App** project, then **TARGETS → App**, then **Signing & Capabilities**, and tick **Automatically manage signing**.
2. **Team:** the paid team shows as "Name" (role Admin), *without* "(Personal Team)". If only the Personal Team appears:
   1. In **Xcode → Settings → Apple Accounts**, re-add the account or click **Download Manual Profiles**.
   2. Restart Xcode.
   3. If it's still missing: **Build Settings → All**, search "Development Team" and type the Team ID from developer.apple.com/account.
3. **Run on a phone:**
   1. Connect it and enable **Developer Mode**.
   2. Press ▶. The first launch fails with "Developer App Certificate is not trusted".
   3. On the phone, go to **Settings → General → VPN & Device Management → Developer App → Trust**.
4. **General tab:**
   - Supported Destinations: remove **Mac (Designed for iPhone)** and **Apple Vision** unless tested.
   - Minimum Deployments: 17.x.
5. **Archive:**
   1. Set the device to **Any iOS Device (arm64)**.
   2. Choose **Product → Archive → Distribute App → App Store Connect → Distribute**.
   3. If asked, allow codesign keychain access with **Always Allow**.

## 6. Error → fix
| What they see | Fix |
|---|---|
| "Communication with Apple failed… no devices" (Personal Team) | Connect an iPhone with Developer Mode on and select it, or run on a simulator. |
| "IPHONEOS_DEPLOYMENT_TARGET is set to 14.0, but the range…" | Set Minimum Deployments to 17.0 (the lowest the new Xcode offers), in the project file too. |
| "The application could not be launched because the Developer App Certificate is not trusted" | On the phone: VPN & Device Management → Trust. |
| "Team X (Personal Team) is not enrolled in the Apple Developer Program" | Switch Team to the paid team (section 5, step 2). |
| A change doesn't show on the phone | `npx cap copy ios` was skipped, or the app needs reinstalling. |
| `git pull`: "Your local changes to project.pbxproj would be overwritten" | Run `git stash`, `git pull`, `git stash pop`, or use `update.command`. On a conflict, keep their Xcode version with `git checkout <stash-or-theirs> -- ios/App/App.xcodeproj/project.pbxproj`. Paths are relative to the current folder. |
| App Store Connect shows the old icon | That build predates the icon. Upload a new build and select it. |
| App crashes after repeated taps on something 3D | WebGL memory leak. Cache or dispose models (section 2). |
