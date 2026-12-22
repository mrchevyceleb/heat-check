# HEAT CHECK

![HEAT CHECK title screen](docs/preview.jpg)

An original five-on-five 3D browser basketball game built in a **single one-shot run** (zero human code edits) on [Model Proving Ground](https://github.com/mrchevyceleb/model-proving-ground) V3.

- **Watch the full breakdown:** [Opus 5.6 Unleashed With Real Tools Is INSANE (YouTube)](https://youtu.be/GW72NqGWEQE)
- **Follow Matt on X:** [@mattjohnston_ai](https://x.com/mattjohnston_ai)
- **Benchmark harness:** [mrchevyceleb/model-proving-ground](https://github.com/mrchevyceleb/model-proving-ground)

> **Authenticity note:** All game source code (`src/`, `game.js`, `index.html`, `style.css`), assets (`assets/`), and asset-pipeline scripts (`tools/`) in this repo are untouched from the original one-shot benchmark run (~5 hours 32 minutes, 663 turns). Only this `README.md` banner, `LICENSE`, `.gitignore`, and `docs/preview.jpg` were added for GitHub publishing.

## What's inside

- Eight original franchises and eighty fictional players in the **United Ball League (UBL)**
- **Play Now**, **Playoffs** bracket, **Shootaround**, and **Watch a Game** modes
- Custom rigged 3D athletes, jerseys, shorts, sneakers, crowds, and arenas built in Three.js and Blender
- Motion-captured player animations, broadcast camera angles, box scores, and original arena audio/music
- Full **Xbox/XInput gamepad** support (with an in-game remap wizard) plus **keyboard** controls
- Runs completely offline, either straight from disk (`index.html`) or via any local static server

*Disclaimer: The league, teams, players, arenas, and music are fictional and were created for this game. It is not affiliated with the NBA, NBA 2K, or any other real league, player, or publisher.*

## Play

### Option 1: Open directly from disk (no install needed)
1. Clone or download this repo.
2. Open `index.html` in Chrome, Edge, or Firefox. No build step or internet connection needed (`assets/pack/` embeds base64 copies so `file://` works out of the box).
3. Plug in a controller (XInput mode) and press any button, or play right away on keyboard.
4. Press **Y** on a controller (or **L** on keyboard / **F11**) for full screen.

### Option 2: Run a local server
```bash
npx serve .
# or
python3 -m http.server 8000
```
Then open the printed `http://localhost:...` URL in your browser.

If a controller button ever maps unexpectedly, go to **Settings -> Remap controller** in the menu.

## Controls

### Gamepad (XInput)

| Input | With the ball | On defense |
|---|---|---|
| Left stick / RT | Move / sprint | Move / sprint |
| X | Hold to shoot, release in the green. Tap to pump fake | Steal |
| RT + X near the rim | Layup or dunk | |
| Right stick | Dribble moves. Hold down to shoot | |
| A / B / Y | Pass / bounce pass / lob | Switch player / hands up / block or rebound |
| RB | Icon pass, then teammate's button | |
| LB | Call a screen | |
| LT | Post up or shield the ball | Lock in on your man |

**Start** pauses, **Back** calls a timeout, and **D-pad Up** changes the camera.

### Keyboard

| Key | Action |
|---|---|
| `W A S D` | Move |
| `Shift` | Sprint |
| `Space` | Shoot / Steal (`X`) |
| `J` / `K` / `L` | `A` / `B` / `Y` (Pass / Bounce pass / Lob; Switch / Hands up / Block) |
| `Arrow keys` | Right stick (dribble moves / stick shot) |
| `E` | `LT` (Post up / Lock on) |
| `Q` / `I` | `LB` / `RB` (Screen / Icon pass) |
| `Enter` | Start / Select |

See **Controls** inside the main menu for the complete list.

## Developing & Rebuilding

The source lives in `src/`. With Node.js installed:

```bash
npm install
npm run build    # bundles src/ -> game.js
npm run pack     # regenerates assets/pack/ after changing files in assets/
```

`tools/asset-pipeline/` contains the Blender and Python scripts generated during the run for the athletes, sneakers, crowd, and audio edits. They are included as reference (the external MakeHuman and CMU motion-capture downloads they read are not bundled in the repo).

## Credits & Third-Party Assets

- Player movement uses motion-capture data from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu) (created with funding from NSF EIA-0196217).
- Body meshes and skin textures are based on MakeHuman community assets released under CC0.
- Uniforms, sneakers, crowd, and arena were built in Blender and Three.js (MIT license).
- Typefaces are self-hosted from Google Fonts under the SIL Open Font License.
- Sound effects and music were generated specifically for the run.

## License

MIT License. See [LICENSE](LICENSE) for details.
