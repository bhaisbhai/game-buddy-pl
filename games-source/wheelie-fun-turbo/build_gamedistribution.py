#!/usr/bin/env python3
"""Builds the GameDistribution copy of Wheelie Fun: wheelie-fun-standalone.html plus the GameDistribution
SDK and a small adapter that gives the game window.WFAds (rewarded "+coins" ads on the results card and an
ad between races; see the "portal ads" block in original_index.html). Other builds have no WFAds, so they
never show ads.

The game ID comes from the GameDistribution dashboard (Upload game -> the game's page). Pass it with
--game-id, or put it in gamedistribution-submission/GAME_ID.txt.

Run build_game.py and build_standalone.py first.
Usage: python build_gamedistribution.py [--game-id <id>]
Output: gamedistribution-submission/build/index.html and gamedistribution-submission/wheelie-fun-gd.zip"""
import argparse
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "wheelie-fun-standalone.html"
OUT_DIR = ROOT / "gamedistribution-submission"
ID_FILE = OUT_DIR / "GAME_ID.txt"
SDK_URL = "https://html5.api.gamedistribution.com/main.min.js"
ANCHOR = '<meta charset="utf-8">'
PLACEHOLDER = "PUT-GAME-ID-HERE"

GLUE = r"""<script>// GameDistribution adapter: loads their SDK and gives the game window.WFAds.
(function(){'use strict';
var done=false;
function pause(on){try{if(window.__wfAdPause)window.__wfAdPause(on)}catch(e){}}
window.GD_OPTIONS={gameId:'__GAME_ID__',onEvent:function(ev){switch(ev&&ev.name){
 case 'SDK_GAME_PAUSE':pause(true);break;
 case 'SDK_GAME_START':pause(false);break;
 case 'SDK_REWARDED_WATCH_COMPLETE':done=true;break;}}};
function sdk(){var s=window.gdsdk;return s&&typeof s.showAd==='function'?s:null}
function kind(n){var s=sdk();return(s&&s.AdType&&s.AdType[n])||n.toLowerCase()}
function preload(){var s=sdk();if(s&&typeof s.preloadAd==='function')try{Promise.resolve(s.preloadAd(kind('Rewarded'))).catch(function(){})}catch(e){}}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
window.WFAds={portal:'gd',
 // resolves true only if the player watched to the end (GameDistribution sends SDK_REWARDED_WATCH_COMPLETE)
 rewarded:function(){var s=sdk();if(!s)return Promise.resolve(false);done=false;var p;try{p=s.showAd(kind('Rewarded'))}catch(e){p=Promise.reject(e)}
  return Promise.resolve(p).then(function(){return wait(250)},function(){}).then(function(){var ok=done;pause(false);setTimeout(preload,1500);return ok})},
 midroll:function(){var s=sdk();if(!s)return Promise.resolve();var p;try{p=s.showAd(kind('Interstitial'))}catch(e){p=Promise.resolve()}
  return Promise.resolve(p).catch(function(){}).then(function(){pause(false)})}};
var js=document.createElement('script');js.id='gamedistribution-jssdk';js.src='__SDK_URL__';js.onload=function(){setTimeout(preload,3000)};
(document.head||document.documentElement).appendChild(js);
})();
</script>"""


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--game-id", default="")
    args = ap.parse_args()
    gid = args.game_id.strip() or (ID_FILE.read_text().strip() if ID_FILE.exists() else "")
    if gid and not re.fullmatch(r"[0-9a-f]{32}", gid):
        raise SystemExit(f"That doesn't look like a GameDistribution game ID (32 hex characters): {gid!r}")
    if not gid:
        print("WARNING: no game ID yet -- the build works but GameDistribution won't serve ads until it has one.")
        gid = PLACEHOLDER
    html = SRC.read_text(encoding="utf-8")
    assert html.count(ANCHOR) == 1, "charset meta tag not found"
    assert "window.WFAds" in html or "__wfAdPause" in html, "game has no portal-ads block; rebuild first"
    glue = GLUE.replace("__GAME_ID__", gid).replace("__SDK_URL__", SDK_URL)
    html = html.replace(ANCHOR, ANCHOR + "\n" + glue, 1)
    build = OUT_DIR / "build"
    build.mkdir(parents=True, exist_ok=True)
    out = build / "index.html"
    out.write_text(html, encoding="utf-8", newline="")
    z = OUT_DIR / "wheelie-fun-gd.zip"
    with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as f:
        f.write(out, "index.html")
    print(f"Built {out.relative_to(ROOT)} ({out.stat().st_size:,} bytes), game ID {gid}; zipped to {z.name} ({z.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
