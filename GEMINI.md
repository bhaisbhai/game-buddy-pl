# Gemini: project context for game-buddy-pl

This repo hosts the Game Buddy site: a Premier League fan app (`index.html` plus `api/`) and the Game Buddy games (`games/`, `games-source/`). It deploys to Vercel (game-buddy-pl.vercel.app) on every push to `main`, with no build step.

## When asked to add a new game

Follow the checklist exactly. It covers the Vercel `builds` gotcha, short links, the launcher card, phone readiness, testing and deploying:

@./docs/ADDING_A_GAME.md

## When asked to put a game on the App Store or Google Play

Read `.claude/skills/app-store-launch/SKILL.md`, then the reference files it points to in `.claude/skills/app-store-launch/references/`.

## General rules for this repo

- Don't edit `games/wheelie-fun-turbo/index.html` by hand. It's generated from `games-source/wheelie-fun-turbo/` by that folder's build scripts (`build_game.py`, then `build_standalone.py`, `build_crazygames.py`, `build_gamedistribution.py`, `build_ios.py`).
- Other automated jobs push to `main`. Pull with rebase before pushing, and never force-push.
- Never commit secrets, API keys or keystores.
