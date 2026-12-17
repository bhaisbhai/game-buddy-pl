#!/bin/bash
# Template from the app-store-launch skill: copy into the Capacitor folder (next to capacitor.config.json) and commit with chmod +x.
# Get the latest game into the iPhone project in one step.
# Double-click this file in Finder (or run ./update.command in Terminal). It will:
#   1. pull the newest game from GitHub, keeping your own Xcode settings (team, signing, minimum iOS) safe
#   2. copy the game into the Xcode project
#   3. set a fresh build number (Apple needs a higher one for every upload)
# Then in Xcode: choose "Any iOS Device (arm64)" and Product > Archive.

cd "$(dirname "$0")" || exit 1

finish() { echo; read -n1 -r -p "Press any key to close this window "; echo; exit "$1"; }

echo "Getting the latest game..."
# --autostash tucks your local Xcode changes away, pulls, then puts them back on top
if ! git pull --rebase --autostash; then
  echo
  echo "Couldn't update automatically. Nothing has been lost: copy the messages above and send them to Claude."
  finish 1
fi
if git diff --name-only --diff-filter=U | grep -q .; then
  echo
  echo "Your Xcode settings clashed with an update. Nothing has been lost: copy the messages above and send them to Claude."
  finish 1
fi

echo
echo "Copying the game into the Xcode project..."
if ! npx cap copy ios; then
  echo
  echo "The copy step failed. Copy the messages above and send them to Claude."
  finish 1
fi

# a build number from the date and time, so it always goes up: e.g. 202612171930
BUILD=$(date +%Y%m%d%H%M)
sed -i '' "s/CURRENT_PROJECT_VERSION = [0-9]*;/CURRENT_PROJECT_VERSION = $BUILD;/g" ios/App/App.xcodeproj/project.pbxproj

echo
echo "All done. Build number is now $BUILD."
echo "In Xcode: if it asks about changed files, choose Revert. Then pick Any iOS Device (arm64) and Product > Archive."
finish 0
