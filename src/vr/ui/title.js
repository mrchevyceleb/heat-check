// The title: centre court of the live arena before tip-off, a real ball on a rack at your side, menus around
// you. The UI puts this on app.modes.title; core runs it like any other mode.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { settings, apply } from './data.js';
import { C } from './theme.js';
import { PhysBall } from '../phys/ball.js';
import { HandBall } from '../phys/handball.js';
import { TEAMS } from '../../league.js';
import { BR } from '../../court.js';

const UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), fwd = new THREE.Vector3();
const SPOT_X = -1.2;      // just behind the centre circle, looking at a basket
const RING = .085, SEAT = Math.sqrt(BR * BR - RING * RING);   // how high the ball's centre rides in the ring
// friendly hands: this ball is a toy, not a test
const HELP = { catch: .7, catchRadius: .2, dribble: .6 };

// a ball stand, one mesh: orange ring, three spokes and a post down into the floor
function makeRack() {
  const tint = (g, hex) => {
    const c = new THREE.Color(hex), n = g.attributes.position.count;
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
    return g;
  };
  const parts = [
    tint(new THREE.TorusGeometry(RING, .011, 10, 36).rotateX(Math.PI / 2), C.hot),
    tint(new THREE.CylinderGeometry(.016, .02, 1.3, 12).translate(0, -.67, 0), '#3a342d'),
    ...[0, 1, 2].map((i) => tint(new THREE.BoxGeometry(RING, .009, .014).translate(RING / 2, -.012, 0).rotateY(i * Math.PI * 2 / 3), '#6b6257')),
  ];
  const mesh = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .55, roughness: .35 }));
  mesh.name = 'ball-rack'; mesh.castShadow = true;
  return mesh;
}

export const titleMode = {
  async enter(app) {
    this.app = app;
    this.arena = app.stage.buildArena(TEAMS[0], TEAMS[1], app.atlas);
    this.arena.drawJumbo({ as: '', hs: '', clock: '', q: '', msg: 'HEAT CHECK' });
    this.arena.clock('24', '0:00');
    this.arena.title?.(true);                          // house lights down, one pool on the hardwood
    app.rig.position.set(0, 0, 0); app.rig.rotation.set(0, 0, 0);
    this.ball = new PhysBall();
    this.hands = new HandBall(app.tracker, this.ball, HELP);
    app.scene.add(this.rack ??= makeRack());
    this.wait = 3; this.xr = false; this.stray = this.held = 0;
    this.rack.position.set(SPOT_X + .46, 1.03 - SEAT, .32);
    this.rest();
    apply();
    app.audio?.playMusic?.('music_menu', { v: .45, off: 20 });
    app.ui.open(settings().introDone ? 'title' : 'firstrun');
  },

  // face the far basket from the centre circle, however you happen to be standing in your room
  spot() {
    const app = this.app, c = app.camera, rig = app.rig;
    fwd.set(0, 0, -1).applyQuaternion(c.quaternion);
    rig.rotation.set(0, -Math.PI / 2 - Math.atan2(-fwd.x, -fwd.z), 0);
    v.set(c.position.x, 0, c.position.z).applyAxisAngle(UP, rig.rotation.y);
    rig.position.set(SPOT_X - v.x, 0, -v.z);
    app.tracker.cut?.();
    app.ui.recentre(); app.ui.redraw();
    // the rack goes by your right side, within reach whether you stand or sit
    this.rack.position.set(SPOT_X + .46, Math.max(.55, Math.min(1.08, c.position.y - .6)) - SEAT, .32);
    this.rest();
  },

  // put the ball back on the rack, with a little pop so you see it arrive
  rest() {
    const s = this.ball.s, r = this.rack.position;
    this.hands.reset();
    this.ball.free([0, 0, 0], 0, [0, 0, 0]);
    s.x = r.x; s.y = r.y + SEAT; s.z = r.z;
    this.resting = true; this.stray = this.pop = 0;
  },

  frame(dt) {
    if (!this.ball) return;
    const app = this.app, xr = app.renderer.xr.isPresenting, s = this.ball.s;
    if (xr && !this.xr) this.wait = 3;
    this.xr = xr;
    if (xr && this.wait && !--this.wait) this.spot();
    this.hands.step(dt);
    const holding = this.hands.holding;
    // it sits still until a hand takes it or knocks it
    if (this.resting) this.resting = !holding && !app.tracker.hand.some((h) => h.on && Math.hypot(h.p.x - s.x, h.p.y - s.y, h.p.z - s.z) < BR + .03);
    if (!this.resting) this.ball.update(dt);
    // the menus step aside while the ball is yours, and come back a moment after you let it go
    this.held = holding || this.hands.state === 'dribble' ? 1.2 : Math.max(0, this.held - dt);
    app.ui.aside = this.held > 0 && (app.ui.screen === 'title' || !app.ui.screen);

    const away = Math.hypot(s.x - this.rack.position.x, s.z - this.rack.position.z), dead = Math.hypot(s.vx, s.vy, s.vz) < .6 && s.y < BR + .25;
    this.stray = !this.resting && !holding && (away > 3 || dead) ? this.stray + dt : 0;
    if (this.stray > (away > 3 ? 1.4 : 1.8)) this.rest();

    const mesh = app.stage.ball, q = this.ball.q;
    this.pop = Math.min(1, this.pop + dt * 5);
    mesh.visible = true; mesh.position.set(s.x, s.y, s.z); mesh.quaternion.set(q[0], q[1], q[2], q[3]);
    mesh.scale.setScalar(1 + Math.sin(this.pop * Math.PI) * .18);
    this.arena.update(dt, .22);
    // the ball has no match to speak for it, and the room needs its murmur
    const a = app.audio;
    if (a?.ballSound && a.ballSound.ball !== this.ball && a.ready?.()) a.ballSound.hook(this.ball);
    if (a?.crowd && a.crowd.room !== 'arena') a.startBeds();
  },

  exit() {
    const app = this.app, a = app.audio;
    a?.stopMusic?.(.8); a?.stopBeds?.(); a?.ballSound?.unhook();
    app.stage.ball.scale.setScalar(1);
    app.scene.remove(this.rack);
    app.ui.aside = false;
    this.arena?.title?.(false);                        // lights up before whatever comes next
    this.ball = this.hands = this.arena = null;
  },
};
