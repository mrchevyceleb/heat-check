// The ui lane's test page: the real shell, and with ?mode=legibility a
// bench that sets SDF text beside canvas-texture text on equal boards.
//   node tools/vr/build.mjs lab:ui && node tools/vr/play.mjs tools/vr/scenes/ui.mjs --w 1920 --h 1440 part=menus
import * as THREE from 'three';
import { app } from '../app.js';
import { Panel } from '../ui/panel.js';
import { C } from '../ui/theme.js';

document.body.insertAdjacentHTML('beforeend', '<canvas id="gl" style="position:fixed;inset:0;width:100%;height:100%"></canvas>'
  + '<div id="gate" style="position:fixed;left:0;right:0;bottom:0;z-index:1;text-align:center"><p id="warn" hidden></p><p id="msg"></p><div id="bar"><i></i></div><button id="enter" hidden>Enter VR</button><button id="mode" hidden></button><button id="log" hidden></button><p id="trip"></p></div>');

const LINES = [[30, 'PICK AND ROLL · 14 SECONDS'], [22, 'Kai Mercer  #3  PG   88 overall'], [19, 'Snap turn 45° · Seated · Crowd 80%']];
const BW = 420, BH = 140;
function sdfBoard(atlas) {
  const p = new Panel(atlas, 300).begin(BW, BH);
  p.rect(0, 0, BW, BH, C.ink, { r: 10, z: -.001 });
  let y = 34;
  for (const [size, text] of LINES) { p.text(text, 16, y, size, C.paper, { face: size === 30 ? 'head' : 'body' }); y += size + 16; }
  p.end();
  return p;
}
function canvasBoard() {
  const S = 3, c = document.createElement('canvas'); c.width = BW * S; c.height = BH * S;
  const g = c.getContext('2d');
  g.scale(S, S); g.fillStyle = C.ink; g.fillRect(0, 0, BW, BH); g.fillStyle = C.paper; g.textBaseline = 'middle';
  let y = 34;
  for (const [size, text] of LINES) { g.font = `${size === 30 ? 700 : 600} ${size}px "${size === 30 ? 'Saira' : 'Barlow'} ${size === 30 ? 'Extra ' : ''}Condensed"`; g.fillText(text, 16, y); y += size + 16; }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(BW / 1000, BH / 1000), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
}
// Three columns at 1, 2 and 3 m (same physical board), each turned 35° away on the right hand one.
// Canvas on top, SDF underneath.
app.modes.legibility = {
  enter() {
    this.group = new THREE.Group(); app.scene.add(this.group);
    const eye = app.camera.getWorldPosition(new THREE.Vector3()), fwd = app.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    const yaw = Math.atan2(-fwd.x, -fwd.z);
    [[1, .3, 0], [2, -.06, 0], [3, -.33, .61]].forEach(([d, turn, tilt]) => {
      const a = yaw + turn;
      [canvasBoard(), sdfBoard(app.ui.atlas)].forEach((m, i) => {
        m.position.set(eye.x - Math.sin(a) * d, eye.y + (i ? -.09 : .09) * (d === 1 ? 1 : 1.25), eye.z - Math.cos(a) * d);
        m.lookAt(eye.x, m.position.y, eye.z); m.rotateY(tilt);
        this.group.add(m);
      });
    });
    app.ui.close();
  },
  frame() { if (app.ui.isOpen) app.ui.close(); },
  exit() { app.scene.remove(this.group); },
};

const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'assets/fonts/fonts.css' });
css.onload = () => { app.boot().catch((e) => { console.error(e); window.READY = 2; }); };
document.head.append(css);
