# Slop Guard for Heat Check

## Focus
Catch publishing mistakes before a pull request reaches main.

## What changed
Added a dependency-free Node check, a pull request workflow and a feature map covering all 26 game modules.

## Bugs found and root causes
No existing findings. Opening the game from disk uses separate copies of 68 assets that can fall behind the originals.

## Gotchas for future agents
Stage new files before running the guard. Keep source files within 500 lines and 64 KiB. Run `npm run pack` after changing models, textures or audio.

## Open items
None for the game itself.

## How to verify
Run `node scripts/slop-guard.mjs` with Git and Node. With the game dependencies installed, run `npm run build` and check that `game.js` stays unchanged.

## Anything else
The workflow uses the runner's Node installation. It needs no game dependencies or staging deployment.
