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
# the app never downloads code: the online-play (PeerJS) and QR libraries ship inside it, and the game uses
# them because it checks for window.Peer / window.qrcode before fetching from a CDN
VENDOR = ROOT / "vendor"
libs = "".join("<script>" + (VENDOR / f).read_text(encoding="utf-8") + "</script>\n" for f in ("peerjs-1.5.4.min.js", "qrcode.min.js"))
inject = "<head>\n<script>window.__wfPlat='ios';window.__wfTrackForce=true;</script>"
html = html.replace(marker, inject, 1)
charset = '<meta charset="utf-8">'
assert html.count(charset) >= 1, "no charset meta in wheelie-fun.html"
html = html.replace(charset, charset + "\n" + libs, 1)  # after the charset tag, so emoji are still read as UTF-8
WWW.mkdir(parents=True, exist_ok=True)
(WWW / "index.html").write_text(html, encoding="utf-8")
(WWW / "icons").mkdir(exist_ok=True)
for p in ICONS.glob("*.png"):
    shutil.copy2(p, WWW / "icons" / p.name)
print(f"Built iOS web bundle: {WWW / 'index.html'} ({len(html):,} bytes)")
