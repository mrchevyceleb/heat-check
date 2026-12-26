// Motion lab: any scenario on a plain gridded court, fixed time step, eye-height cameras. lab.html?n=motion&s=walk&view=front
import * as THREE from 'three';
import { loadCore } from '../../assets.js';
import { Match } from '../../match.js';
import { Hooper, clipEvents } from '../../hooper.js';
import { TEAMS } from '../../league.js';
import { rng } from '../../math.js';
import { HX, FT_X, RIM_Y, RIM_R, BR } from '../../court.js';
import { Athlete } from '../../athlete.js';
import { useVrAthletes } from '../body/player.js';
import { Face } from '../../face.js';
import { makeSim, DT } from './motion-sim.js';

const r = new THREE.WebGLRenderer({ antialias: true }); r.shadowMap.enabled = true; document.body.append(r.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#3a3f4b');
const cam = new THREE.PerspectiveCamera(42, 1, .05, 80);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8d7355', roughness: .9 })); floor.receiveShadow = true;
const grid = new THREE.GridHelper(40, 80, '#3c2f22', '#6b5640'); grid.position.y = .001;
const sun = new THREE.DirectionalLight('#fff4e0', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
scene.add(floor, grid, sun, sun.target, new THREE.HemisphereLight('#cfd8ff', '#5a4636', 1.6));
for (const s of [-1, 1]) {
  const rim = new THREE.Mesh(new THREE.TorusGeometry(RIM_R, .012, 8, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e0531f' })); rim.position.set(s * HX, RIM_Y, 0);
  const board = new THREE.Mesh(new THREE.BoxGeometry(.04, 1.07, 1.83), new THREE.MeshStandardMaterial({ color: '#dde', transparent: true, opacity: .35 })); board.position.set(s * (HX + .38), RIM_Y + .38, 0);
  scene.add(rim, board);
}
const ball = new THREE.Mesh(new THREE.SphereGeometry(BR, 32, 20), new THREE.MeshStandardMaterial({ color: '#c4622d', roughness: .65 })); ball.castShadow = true;
for (const a of [0, 1]) { const seam = new THREE.Mesh(new THREE.TorusGeometry(BR, .004, 6, 40), new THREE.MeshBasicMaterial({ color: '#201008' })); seam.rotation.x = a * Math.PI / 2; ball.add(seam); }
scene.add(ball);

loadCore().then(async C => {
// the players the headset draws (flat=1: the flat game's), at the detail this camera would get
if (!new URLSearchParams(location.search).has('flat')) await useVrAthletes({ renderer: r, head: cam.position }, C);
const sim = makeSim({ Match, Hooper, TEAMS, rng, rig: C.rig, db: C.db, clipEvents, HX, FT_X });
const pool = new Map();
function cast(W) {
  for (const g of pool.values()) g.group.visible = false;
  for (const h of W.P) {
    const key = h.team + ':' + h.p.num;
    let g = pool.get(key);
    if (!g) { g = new Athlete(C.athlete, h.p, TEAMS[h.team], h.team == 0, { jsize: 512 }); scene.add(g.group); pool.set(key, g); }
    g.group.visible = true; h.gfx = g; h.face = new Face(h.p.look.seed);
    h.body.measure(g.skin ?? g.meshes[0]);
  }
}
function show(W) {
  for (const h of W.P) {
    h.gfx.update(h.body);
    h.face.update(DT, h.gfx, h, h.gaze || h.look || (h.hasBall ? [h.side * HX, h.act ? RIM_Y : 1.9, 0] : W.M.ball.p));
  }
  ball.visible = W.ballOn; ball.position.set(W.M.ball.s.x, W.M.ball.s.y, W.M.ball.s.z);
}
const VIEWS = { front: .55, side: Math.PI / 2, face: 0, back: Math.PI - .5, other: -1.1 };
function aim(W, o, yaw0) {
  const h = W.P[o.focus || 0], g = W.P.length > 1 && o.focus === undefined ? W.P[1] : h;
  // still=1: the camera stays down, so a jump reads as a jump. still=2: it stays put altogether, so a drift reads too
  if (o.still === 2) W.cam0 ??= [(h.x + g.x) / 2, (h.z + g.z) / 2];
  const [fx, fz] = o.still === 2 ? W.cam0 : [(h.x + g.x) / 2, (h.z + g.z) / 2], up = o.still ? 0 : Math.max(h.y, g.y);
  // two players: view from across the line between them; jumps: follow up and back off
  const d = o.d || (g === h ? 3.3 + up * 1.4 : Math.max(4, 2.6 + Math.hypot(g.x - h.x, g.z - h.z) * 1.1));
  const a = (g === h ? yaw0 : W.line) + VIEWS[o.view || 'front'];
  cam.position.set(fx + Math.sin(a) * d, o.eye || 1.65, fz + Math.cos(a) * d);
  cam.lookAt(fx, (o.ly ?? 1.05) + up, fz);
  if (o.seat) { // a headset's head, zoomed so the player stays one size on screen at any distance
    cam.position.fromArray(o.seat); cam.lookAt(h.x, 1 + up, h.z); cam.fov = 2 * Math.atan(1.25 / Math.hypot(h.x - o.seat[0], h.z - o.seat[2])) * 180 / Math.PI; cam.updateProjectionMatrix();
  }
  sun.position.set(fx + 2, 6, fz + 3); sun.target.position.set(fx, 0, fz);
}
// heading square to the two players as they start, so "front" sees both
const across = W => W.P.length > 1 ? Math.atan2(W.P[1].x - W.P[0].x, W.P[1].z - W.P[0].z) + Math.PI / 2 - .55 : 0;

window.LAB = {
  sim,
  run(name) { const W = sim.world(name), m = sim.meter(W); while (W.t < sim.scenes[name].dur) { W.step(); m.sample(); } return m.report(); },
  // contact sheet: every = sim steps (60 Hz) between frames, so 2 -> 30 fps
  sheet(name, o = {}) {
    if (!sim.supported(name)) return null;
    const from = o.from || 0, to = o.to || sim.scenes[name].dur, every = o.every || 2, cols = o.cols || 9, w = o.w || 200, h = o.h || 280;
    const W = sim.world(name); cast(W); if (o.hide !== undefined) W.P[o.hide].gfx.group.visible = false; W.line = across(W); const yaw0 = W.P[o.focus || 0].yaw;
    if (o.seat) { Object.assign(W.M, { eyes: o.seat, lod: !!o.lod }); if (!W.ballOn) W.M.ball.set([12, .12, -6]); }
    const n = Math.floor((to - from) / (every * DT) + .001), c = document.createElement('canvas');
    c.width = cols * w; c.height = Math.ceil(n / cols) * h; const x = c.getContext('2d'); x.font = '13px sans-serif';
    r.setSize(w, h); cam.aspect = w / h; cam.fov = o.fov || 42; cam.updateProjectionMatrix();
    let step = 0, i = 0;
    while (i < n) {
      W.step(); step++; show(W);
      if (W.t <= from + 1e-6 || step % every) continue;
      aim(W, o, yaw0); r.render(scene, cam);
      const X = (i % cols) * w, Y = Math.floor(i / cols) * h; x.drawImage(r.domElement, X, Y); x.fillStyle = '#ff6'; const H = W.P[o.focus || 0]; x.fillText(o.seat ? `${W.t.toFixed(2)}  ${Math.hypot(H.x - o.seat[0], H.z - o.seat[2]).toFixed(1)} m  1/${H.n || 1}` : `${W.t.toFixed(2)}`, X + 4, Y + 14); x.strokeStyle = '#000'; x.strokeRect(X, Y, w, h); i++;
    }
    return c.toDataURL('image/jpeg', .86);
  },
};

const q = new URLSearchParams(location.search);
if (q.get('s')) {
  let W, yaw0, acc = 0, last = performance.now();
  const start = () => { W = sim.world(q.get('s')); cast(W); W.line = across(W); yaw0 = W.P[0].yaw; };
  const size = () => { r.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  start(); size(); addEventListener('resize', size);
  r.setAnimationLoop(now => {
    acc = Math.min(.1, acc + (now - last) / 1000); last = now;
    while (acc >= DT) { acc -= DT; W.step(); show(W); if (W.t > sim.scenes[W.sc.name].dur) start(); }
    aim(W, { view: q.get('view') || 'front' }, yaw0); r.render(scene, cam);
  });
}
window.READY = true;
});
