#!/usr/bin/env python3
"""Copies the finished game into the iPhone app (ios-app/www), ready for `npx cap sync ios` on the Mac.

Run after build_crazygames.py (which makes wheelie-fun.html, the single file that ships everywhere).
The whole game is bundled inside the app, so it plays offline; online play, leaderboards and stats still
use the live site when there's signal. The app tells the game it is the iOS app so stats label it "iOS app"
(the app's own address is capacitor://localhost, which the game would otherwise treat as a dev machine).
"""
import pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "wheelie-fun.html"
WWW = ROOT / "ios-app" / "www"
ICONS = ROOT.parent.parent / "games" / "wheelie-fun-turbo" / "icons"

html = SRC.read_text(encoding="utf-8")
marker = "<head>"
assert html.count(marker) >= 1, "no <head> in wheelie-fun.html"
inject = "<head>\n<script>window.__wfPlat='ios';window.__wfTrackForce=true;</script>"
html = html.replace(marker, inject, 1)
WWW.mkdir(parents=True, exist_ok=True)
(WWW / "index.html").write_text(html, encoding="utf-8")
(WWW / "icons").mkdir(exist_ok=True)
for p in ICONS.glob("*.png"):
    shutil.copy2(p, WWW / "icons" / p.name)
print(f"Built iOS web bundle: {WWW / 'index.html'} ({len(html):,} bytes)")
