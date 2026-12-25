# Heat Check feature map

[index.html](../index.html) opens the game using [style.css](../style.css) and the bundled [game.js](../game.js). Edit the source below and run `npm run build` to update the bundle.

## Starting a game

- [Main](../src/main.js) loads the game, saves settings and switches between menus and play. The [menu system](../src/ui.js) handles Play Now, Shootaround, Watch a Game, pause and box scores.
- [League](../src/league.js) defines teams, rosters and ratings. [Playoffs](../src/playoffs.js) seeds the bracket, simulates other games and advances winners.
- [Input](../src/input.js) reads the keyboard and gamepad. [Player controls](../src/user.js) turn those inputs into shots, passes and defensive moves.

## On the court

- [Play](../src/play.js) runs each game and connects match events to what you see and hear. [Match](../src/match.js) owns the rules, clocks, possession, fouls and scoring.
- [AI](../src/ai.js) chooses plays and defensive assignments. [Hooper](../src/hooper.js) moves each player and performs basketball actions.
- [Ball](../src/ball.js) plans shots and simulates flight and collisions. [Court](../src/court.js) defines dimensions and scoring zones. [Math](../src/math.js) supplies shared geometry and animation helpers.

## Players and presentation

- [Motion](../src/motion.js) blends captured movements. [Rig](../src/rig.js) positions joints, feet and hands. [Face](../src/face.js) controls gaze and expressions.
- [Athlete](../src/athlete.js) draws players. [Kit](../src/kit.js) paints uniforms and team logos. [Shoe](../src/shoe.js) shades sneakers.
- [Stage](../src/stage.js) sets up rendering and quality. [Arena](../src/arena.js) builds the court, crowd and baskets. [Post-processing](../src/post.js) adds reflections, bloom and depth of field.
- [Camera](../src/cam.js) directs live views and replays. [HUD](../src/hud.js) draws the scoreboard and player markers. [Audio](../src/audio.js) mixes music, crowd reactions and court sounds.

[Assets](../src/assets.js) loads files over HTTP or uses packed copies when you open the game from disk. After changing models, textures or audio, run `npm run pack` to [rebuild those copies](../tools/pack.mjs).

Run `node scripts/slop-guard.mjs` to check tracked files before a pull request.
