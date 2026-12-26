// Whole games with a scripted person in the headset: real Tracker, HandBall, PhysBall, Match and Seat, no browser.
//   node src/vr/labs/seat-sim.js [at=0,2,4: only these positions] [seeds=4] [modes=play,afk,chaos] [jobs=8] [qlen=60] [preset=pro] [only=team:index:seed:mode]
//   [size=1..5 players a side] [mates=N more people on your team, so it can be all human]
//   [minutes=role: a career rookie, who sits the first and third quarters]
//   [call=0 never raises a hand | call=1 raises one whenever open; unset: now and then]
//   [gaze=rim: off the ball, watches the basket half the time instead of the passer]
//   [new=1 a newcomer: stands 3-5 m out with a hand up, never cuts, ignores the ring]
//   [first=1 stop early and report seconds from tip-off to my first touch, and to the first pass to me]
// Fails on exceptions, stalls, NaNs, box scores that do not add up and wrong possession after a basket.
import fs from 'node:fs';
import os from 'node:os';
import {Worker, isMainThread, parentPort} from 'node:worker_threads';
import * as THREE from 'three';
import {Match} from '../../match.js';
import {TEAMS} from '../../league.js';
import {Rig} from '../../rig.js';
import {makeDB} from '../../motion.js';
import {clipEvents, Hooper} from '../../hooper.js';
import {HX, L, W, RIM_Y, BR} from '../../court.js';
import {PhysBall} from '../phys/ball.js';
import {Tracker, GRIP_TO_PALM, OFFSET} from '../input/tracker.js';
import {solveSwish} from '../phys/aim.js';
import {defaultCal} from '../phys/calibrate.js';
import {Seat} from '../game/seat.js';
import {toTuning, applyToMatch, PRESETS} from '../meta/sliders.js';

// what bodies did about it: counted where the move really starts
let note = () => {};
for (const [on, name, label] of [[Hooper, 'greet'], [Hooper, 'contestAt'], [Hooper, 'fall'], [Hooper, 'helpUp'], [Hooper, 'lurch'], [Hooper, 'emote', 'celebration'], [Seat, 'palmMeets', 'high five landed']]) {
  const f = on.prototype[name];
  on.prototype[name] = function (...a) { const r = f.apply(this, a); if (r !== false && r !== null) note(label || name); return r; };
}

const DT = 1 / 72, PI = Math.PI, STAND = 1.7, Y = new THREE.Vector3(0, 1, 0);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- the headset
const f = new THREE.Vector3(), n = new THREE.Vector3(), r = new THREE.Vector3(), basis = new THREE.Matrix4(), qa = new THREE.Quaternion(), va = new THREE.Vector3();
function palmQuat(out, fx, fy, fz, nx, ny, nz) {
  f.set(fx, fy, fz).normalize(); n.set(nx, ny, nz); n.addScaledVector(f, -n.dot(f)).normalize(); r.crossVectors(n, f);
  return out.setFromRotationMatrix(basis.makeBasis(r, n.negate(), f.negate()));
}

export class Person {
  constructor(mode, rnd) {
    this.mode = mode; this.rnd = rnd;
    const pose = () => ({transform: {position: new THREE.Vector3(), orientation: new THREE.Quaternion()}});
    this.headPose = pose(); this.grips = [pose(), pose()];
    this.sources = [0, 1].map(i => ({handedness: i ? 'right' : 'left', gripSpace: i + 1, gamepad: {axes: [0, 0, 0, 0], buttons: Array.from({length: 6}, () => ({value: 0, pressed: false}))}}));
    this.frame = {session: {inputSources: this.sources}, getViewerPose: () => this.headPose, getPose: i => this.grips[i - 1]};
    this.app = {rig: new THREE.Group(), renderer: {xr: {getReferenceSpace: () => 1}}, scene: new THREE.Scene(), tracker: new Tracker()};
    // hands live in rig space, so walking never looks like a hand moving
    this.hand = [0, 1].map(i => ({p: new THREE.Vector3(i ? .22 : -.22, 1, -.25), want: new THREE.Vector3(), q: new THREE.Quaternion(), grip: 0, speed: 5}));
    this.asked = -9;                                // when a hand last went up for the ball
    this.at = {x: 0, y: STAND, z: 0}; this.yaw = 0; this.script = null; this.plan = null; this.wait = 0; this.press = {}; this.stick = {x: 0, y: 0}; this.turn = 0;
  }

  // court space -> rig space
  local(out, x, y, z) {
    const rig = this.app.rig, c = Math.cos(rig.rotation.y), s = Math.sin(rig.rotation.y), dx = x - rig.position.x, dz = z - rig.position.z;
    return out.set(c * dx - s * dz, y - rig.position.y, s * dx + c * dz);
  }
  // a point given from the body: metres ahead, to the right, and height in your own standing terms
  body(out, ahead, right, y) {
    const a = this.yaw - this.app.rig.rotation.y;
    return out.set(this.at.x + Math.sin(a) * ahead - Math.cos(a) * right, y, this.at.z + Math.cos(a) * ahead + Math.sin(a) * right);
  }
  orient(i, fa, fr, fy, na, nr, ny) {
    const s = Math.sin(this.yaw - this.app.rig.rotation.y), c = Math.cos(this.yaw - this.app.rig.rotation.y);
    palmQuat(this.hand[i].q, s * fa - c * fr, fy, c * fa + s * fr, s * na - c * nr, ny, c * na + s * nr);
  }
  rest(i) { this.body(this.hand[i].want, .28, i ? .22 : -.22, 1.02); this.orient(i, 1, 0, 0, 0, i ? -1 : 1, 0); this.hand[i].speed = 3; }
  // palm to a court point, the back of the hand toward the body
  touch(i, x, y, z, speed = 5, offset = BR + .01) {
    const h = this.hand[i], head = this.app.tracker.head.p;
    let dx = x - head.x, dy = y - (head.y - .25), dz = z - head.z; const d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d;
    this.local(h.want, x - dx * offset, y - dy * offset, z - dz * offset); h.speed = speed;
    const c = Math.cos(this.app.rig.rotation.y), s = Math.sin(this.app.rig.rotation.y);
    const nx = c * dx - s * dz, nz = s * dx + c * dz;
    palmQuat(h.q, 0, Math.abs(dy) > .9 ? 0 : 1, Math.abs(dy) > .9 ? -1 : 0, nx, dy, nz);
  }
  tap(name) { this.press[name] = 2; }
  raise(M) { this.asked = M.time; this.body(this.hand[1].want, .2, .25, STAND + .3); }

  walk(h, goal) {
    this.stick.x = this.stick.y = 0;
    if (!goal) return;
    const dx = goal[0] - h.x, dz = goal[1] - h.z, d = Math.hypot(dx, dz);
    if (d < .3) return;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), m = clamp(d / 1.2, .25, 1) / d;
    this.stick.y = -(dx * fx + dz * fz) * m; this.stick.x = (-dx * fz + dz * fx) * m;
    this.press.stick = d > 4 ? 2 : 0;
  }

  // an overhand throw at the rim, timed and aimed like a person: close, not exact
  throwShot(h) {
    const hx = h.side * HX, R = this.hand[1], rnd = this.rnd, TA = .22, TD = .16, T0 = .5;
    let s = null;
    return {t: 0, dur: T0 + TA + .4, run: t => {
      this.yaw = Math.atan2(hx - h.x, -h.z);
      const head = this.app.tracker.head.p, up = STAND + .32;
      if (t < T0) { this.body(R.want, .22, .12, t < .25 ? 1.25 : up); this.orient(1, -1, 0, .2, 0, 0, 1); R.speed = 4; R.grip = 1; return; }
      if (!s) {
        const from = [head.x + Math.sin(this.yaw) * .35, head.y + .45, head.z + Math.cos(this.yaw) * .35];
        const d = Math.hypot(hx - from[0], from[2]), guess = [(hx - from[0]) / d * 5, 6, -from[2] / d * 5];
        const u = solveSwish(from, guess, [-guess[2] / 5 * 14, 0, guess[0] / 5 * 14], h.side) || guess;
        const gain = defaultCal('controller').gain, k = (1 + (rnd() - .5) * .08) / gain, a = (rnd() - .5) * .06;
        const v = new THREE.Vector3((u[0] * Math.cos(a) - u[2] * Math.sin(a)) * k, u[1] * k, (u[0] * Math.sin(a) + u[2] * Math.cos(a)) * k);
        s = {V: v.length(), dir: v.normalize().applyAxisAngle(Y, -this.app.rig.rotation.y), from: R.p.clone()};
      }
      const u = t - T0, V = s.V, path = u < TA ? V * (u / 2 - TA / (2 * PI) * Math.sin(PI * u / TA)) : V * TA / 2 + Math.min(u - TA, TD) * V / 2 + V * TD / (2 * PI) * Math.sin(PI * Math.min(u - TA, TD) / TD);
      R.p.copy(s.from).addScaledVector(s.dir, path); R.want.copy(R.p); R.speed = 40;
      const phi = 2.6 - clamp(u / TA, 0, 1.3) * 1.3;
      this.orient(1, Math.cos(phi), 0, Math.sin(phi), Math.sin(phi), 0, -Math.cos(phi));
      R.grip = u < TA + .012 ? 1 : 0;
    }};
  }
  // leap and take the ball over the ring: get it above, then bring it down through
  throwDunk(h) {
    const hx = h.side * HX, R = this.hand[1]; let jumped = false, over = false;
    return {t: 0, dur: 1.6, run: t => {
      this.yaw = Math.atan2(hx - h.x, -h.z); R.grip = 1;
      this.walk(h, [hx - h.side * .45, 0]);
      if (!jumped && Math.hypot(hx - h.x, h.z) < 1.5) { this.tap('a'); jumped = true; }
      this.orient(1, 1, 0, 0, 0, 0, -1);
      const head = this.app.tracker.head.p, b = h.M.ball.s;
      if (!jumped) { this.body(R.want, .3, .15, 1.6); R.speed = 4; return; }
      over ||= b.y > RIM_Y + .08 && Math.hypot(b.x - hx, b.z) < .17;
      const dx = hx - head.x, dz = -head.z, k = Math.min(1, .75 / (Math.hypot(dx, dz) || 1));
      this.local(R.want, head.x + dx * k, Math.min(head.y + .8, over ? RIM_Y - .2 : RIM_Y + .4), head.z + dz * k); R.speed = 5;
    }};
  }

  think(seat, M, dt) {
    if (this.mode === 'afk') { this.rest(0); this.rest(1); return; }
    if (this.mode === 'chaos') return this.flail(dt);
    const h = seat.cur, hb = seat.hands, b = M.ball, s = b.s, fl = M.flt, rnd = this.rnd;
    const T = this.app.tracker, H = b.holder, hx = h.side * HX;
    this.rest(0); this.rest(1); this.hand[0].grip = this.hand[1].grip = 0;
    this.wait -= dt;
    if (seat.auto) {                                // a button dribble bounces by itself: walk it somewhere, then pick it up
      if (M.phase !== 'live') return;
      this.plan ||= {kind: 'auto', t: 0, after: 1 + rnd() * 3};
      this.plan.t += dt; this.yaw = Math.atan2(hx - h.x, -h.z);
      const goal = M.mustClear ? seat.job.spot : [hx - h.side * 3, h.z * .5];
      this.walk(h, goal);
      if (this.plan.t > this.plan.after && !M.mustClear) { this.plan = null; this.tap('x'); }
      return;
    }
    if (H === h && hb.holding) { const i = hb.hand; this.body(this.hand[i].want, .32, i ? .1 : -.1, 1.25); this.orient(i, 1, 0, .2, 0, 0, 1); this.hand[i].grip = 1; }
    const coming = fl?.type === 'pass' && fl.to === h;
    if (coming && M.time - this.asked < 1.3) this.script = null;   // here it comes: stop calling and catch it
    if (this.script) {
      const sc = this.script; sc.t += dt; sc.run(sc.t);
      if (sc.t > sc.dur) this.script = null;
      return;
    }
    this.stick.x = this.stick.y = 0; this.at.y = STAND;
    if (M.high?.me === h && M.high.met && H !== h) { const o = M.high.who; this.yaw = Math.atan2(o.x - h.x, o.z - h.z); this.body(this.hand[1].want, .45, .15, STAND - .05); this.hand[1].speed = 3; return; }
    const look = (x, z) => { this.yaw = Math.atan2(x - h.x, z - h.z); };
    const mine = H === h && hb.state !== 'free';
    if (mine && hb.holding) {
      if (M.phase === 'ft' && M.ft.h === h) {
        look(hx, 0);
        if (M.ft.t > 1) this.script = {t: 0, dur: 1, run: t => { if (t < .42 + rnd() * .03) this.press.b = 2; }};
        return;
      }
      if (M.phase === 'inb' && M.inb.by === h) {
        look(M.inb.to.x, M.inb.to.z);
        if (M.inb.st === 'ready' && M.inb.t > .9 && this.wait < 0) { this.wait = 1; this.tap('y'); }
        return;
      }
      if (M.phase !== 'live') return;
      if (M.mustClear && M.poss === h.team) {       // take it out past the arc, or give it to somebody who can
        if (this.wait < 0) { this.wait = 1; this.tap(seat.ref.dribbled ? 'y' : 'x'); }
        return;
      }
      if (!this.plan) {
        const far = h.rim > 8.6, k = rnd();
        const kind = h.rim < 2.4 && h.r.dnk > 55 ? 'dunk' : h.rim < 1.8 ? 'button' : M.sc < 5 ? 'button'
          : far ? (k < .5 ? 'dribble' : 'pass') : k < .2 ? 'shot' : k < .35 ? 'button' : k < .65 ? 'pass' : k < .9 ? 'dribble' : k < .96 ? 'signal' : 'drive';
        this.plan = {kind, t: 0, after: .35 + rnd() * .8};
      }
      const P = this.plan; P.t += dt;
      if (P.kind === 'drive') { look(hx, 0); this.walk(h, [hx - h.side * 1.2, 0]); if (P.t > 1.2) this.plan = null; return; }
      if (P.kind === 'signal') { this.body(this.hand[0].want, .2, -.3, STAND + .3); this.hand[0].grip = P.after > .8 ? 1 : 0; if (P.t > 1) this.plan = null; return; }
      const mate = M.on[h.team].filter(o => o !== h).sort((a, c) => M.passLine(h, c) - M.passLine(h, a))[0];
      if (P.kind === 'pass' && !mate) P.kind = 'shot';
      if (P.kind === 'pass') look(mate.x, mate.z); else look(hx, 0);
      if (P.t < P.after) return;
      this.plan = null;
      if (P.kind === 'pass') this.tap('y');
      else if (P.kind === 'dribble') this.tap('x');
      else if (P.kind === 'dunk') this.script = this.throwDunk(h);
      else if (P.kind === 'shot') this.script = this.throwShot(h);
      else { const hold = .5 + (rnd() + rnd() + rnd() - 1.5) * .1; this.script = {t: 0, dur: .9, run: t => { look(hx, 0); if (t < hold) this.press.b = 2; }}; }   // a person's timing: about 50 ms off
      return;
    }
    if (mine && !seat.auto) {                       // dribbling: a palm over the bounce, then gather it
      this.plan ||= {kind: 'live', t: 0, after: .8 + rnd() * 2};
      this.plan.t += dt;
      look(hx, 0);
      if (M.phase === 'live' && h.rim > 2) this.walk(h, [hx - h.side * 4, h.z * .5]);
      const gather = this.plan.t > this.plan.after;
      if (gather) { this.touch(1, s.x, s.y, s.z, 6); this.hand[1].grip = Math.hypot(T.hand[1].p.x - s.x, T.hand[1].p.y - s.y, T.hand[1].p.z - s.z) < .28 ? 1 : 0; }
      else { this.local(this.hand[1].want, s.x + s.vx * .03, Math.max(this.app.rig.position.y + .98, s.y + BR + .02), s.z + s.vz * .03); this.orient(1, 1, 0, 0, 0, 0, -1); this.hand[1].speed = 3.5; }
      return;
    }
    this.plan = null;
    if (M.phase === 'tip') {
      look(0, 0);
      if (M.tip.c.includes(h)) { if (s.vy < 0 && s.y < 3.2) this.touch(1, s.x, s.y, s.z, 8, .05); else this.body(this.hand[1].want, .2, .2, STAND + .3); }
      return;
    }
    const near = Math.hypot(s.x - h.x, s.z - h.z);
    const gettable = !H && (coming || near < 1.6 && s.y < 2.9 && fl?.type !== 'shot' && M.phase !== 'dead');
    if (M.phase === 'inb' && M.inb.st === 'fetch') return this.walk(h, seat.job.spot);
    if (gettable) {
      look(s.x, s.z);
      if (!coming && near > .5) this.walk(h, [s.x, s.z]);
      if (coming && M.time - this.asked < fl.t + .3) this.body(this.hand[1].want, .2, .25, STAND + .3);
      if (near < 1.3) { this.touch(1, s.x, s.y, s.z, 6); this.hand[1].grip = Math.hypot(T.hand[1].p.x - s.x, T.hand[1].p.y - s.y, T.hand[1].p.z - s.z) < .35 ? 1 : 0; }
      return;
    }
    if (this.green && M.poss === h.team && !(H && H.team !== h.team)) {
      const [r, a] = this.green;
      look(H ? H.x : s.x, H ? H.z : s.z); this.walk(h, [hx - h.side * r * Math.cos(a), r * Math.sin(a)]); this.raise(M);
      return;
    }
    if (fl?.type === 'shot' && !fl.done) {
      look(s.x, s.z);
      const mineToContest = fl.by.team !== h.team && near < 1.8 && s.vy > 0;
      if (fl.hit || fl.missed) this.walk(h, [s.x + s.vx * .5, s.z + s.vz * .5]);
      else if (!mineToContest) this.walk(h, [hx * (fl.by.side * h.side) - fl.by.side * 1.5, h.z > 0 ? 1 : -1]);
      if (near < 1.4 && (s.vy < 0 || mineToContest)) {
        this.touch(1, s.x, s.y, s.z, 7); this.hand[1].grip = s.y < 3 ? 1 : 0;
        if (this.wait < 0 && s.y > 2) { this.wait = 1; if (rnd() < .5) this.tap('a'); else this.hop(); }
      }
      return;
    }
    if (H && H.team !== h.team) {
      const man = M.coach[h.team].manOf(h), mark = man || H;
      look(H.x, H.z);
      this.walk(h, [mark.x + (-hx - mark.x) * .18, mark.z * .85]);
      const d = Math.hypot(H.x - h.x, H.z - h.z), A = H.act;
      if (d < 1.5 && A && /shot|layup|dunk/.test(A.type)) { this.touch(1, s.x, s.y, s.z, 7); if (this.wait < 0) { this.wait = 1; this.tap('a'); } }
      else if (d < 1.2 && this.wait < 0) { this.wait = 1.2 + rnd(); this.script = {t: 0, dur: .3, run: () => this.touch(1, s.x + (s.x - h.x) * .2, s.y, s.z + (s.z - h.z) * .2, 6, 0)}; }
      else if (d < 3) { this.body(this.hand[1].want, .35, .3, STAND + .15); this.orient(1, 0, 0, 1, 1, 0, 0); }
      if (d < 2 && rnd() < .5) this.at.y = 1.45;
      return;
    }
    if (this.gaze === 'rim' && Math.floor(M.time / 2.2) % 2) look(hx, 0); else look(H ? H.x : s.x, H ? H.z : s.z);
    this.walk(h, seat.job.spot);
    if (this.call === 1) { if (H && this.wait < 0 && M.near(h)[1] > 1.8) { this.wait = 3; this.script = {t: 0, dur: 1.2, run: () => { this.raise(M); this.walk(h, seat.job.spot); }}; } }
    else if (this.call !== 0 && rnd() < .004) this.script = {t: 0, dur: 1.2, run: () => { this.raise(M); this.walk(h, seat.job.spot); }};
    if (rnd() < .002) this.turn = rnd() < .5 ? -1 : 1;
  }

  hop() {
    this.script = {t: 0, dur: .7, run: t => {
      this.at.y = t < .2 ? STAND - .18 * (t / .2) : t < .36 ? STAND - .18 + .42 * ((t - .2) / .16) : t < .55 ? STAND + .24 - .24 * ((t - .36) / .19) : STAND;
      this.body(this.hand[1].want, .25, .2, STAND + .35); this.hand[1].grip = 1;
    }};
  }

  // everything at once, all the time
  flail(dt) {
    const rnd = this.rnd;
    if ((this.wait -= dt) > 0) return;
    this.wait = .08 + rnd() * .35;
    this.stick.x = rnd() < .3 ? 0 : rnd() * 2 - 1; this.stick.y = rnd() < .3 ? 0 : rnd() * 2 - 1;
    this.yaw += (rnd() - .5) * 2; this.at.y = rnd() < .1 ? 1.2 : rnd() < .1 ? 1.95 : STAND;
    this.at.x = clamp(this.at.x + (rnd() - .5) * .3, -.5, .5); this.at.z = clamp(this.at.z + (rnd() - .5) * .3, -.5, .5);
    for (const i of [0, 1]) {
      const h = this.hand[i];
      this.body(h.want, rnd() * .9 - .2, (rnd() - .5) * 1.2, .4 + rnd() * 2);
      this.orient(i, rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5, rnd() - .5);
      h.speed = 1 + rnd() * 8; h.grip = rnd() < .5 ? 1 : 0;
    }
    for (const k of ['a', 'b', 'x', 'y', 'stick']) if (rnd() < .06) this.press[k] = 2 + (rnd() * 40 | 0);
    if (rnd() < .03) this.turn = rnd() < .5 ? -1 : 1;
  }

  // turn what the person wants into what the headset reports
  report(dt) {
    const H = this.headPose.transform, rot = this.app.rig.rotation.y;
    H.position.set(this.at.x, this.at.y, this.at.z);
    H.orientation.setFromAxisAngle(Y, this.yaw + PI - rot);
    for (const i of [0, 1]) {
      const h = this.hand[i], g = this.grips[i].transform, gap = va.subVectors(h.want, h.p).length(), step = h.speed * dt;
      if (gap > step) h.p.addScaledVector(va, step / gap); else h.p.copy(h.want);
      g.orientation.copy(h.q).multiply(qa.copy(GRIP_TO_PALM[i]).invert());
      g.position.copy(h.p).sub(va.copy(OFFSET[i]).applyQuaternion(g.orientation));
      const b = this.sources[i].gamepad.buttons;
      b[0].value = b[1].value = h.grip;
      const down = k => (this.press[k] || 0) > 0;
      b[3].pressed = !i && down('stick'); b[4].pressed = i ? down('a') : down('x'); b[5].pressed = i ? down('b') : down('y');
    }
    const [left, right] = this.sources;
    left.gamepad.axes[2] = this.stick.x; left.gamepad.axes[3] = this.stick.y;
    right.gamepad.axes[2] = this.turn; this.turn = 0;
    for (const k in this.press) if (this.press[k] > 0) this.press[k]--;
  }
}

// ---------------------------------------------------------------- one game
let assets;
export function load() {
  if (assets) return assets;
  const read = file => fs.readFileSync(new URL('../../../assets/models/' + file, import.meta.url));
  const rig = new Rig(JSON.parse(read('athlete.json'))), bin = read('moves.bin');
  const db = makeDB(JSON.parse(read('moves.json')), bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), rig);
  return assets = {rig, db, ev: clipEvents(rig, db)};
}

// 'cup' is every match rule career can send that changes play
const CUP = {shotClock: 14, val3: 4, fouls: false, fatigue: false, subs: false};

function game({team, index, seed, mode, qlen, preset, rules, bodies, size = 5, mates = 0, minutes, call, gaze, green, firstOnly}) {
  const cup = rules === 'cup' ? CUP : null, val3 = cup ? cup.val3 : 3;
  const rnd = mulberry(seed * 7919 + team * 101 + index * 13 + mode.length);
  Math.random = mulberry(seed * 31 + team * 7 + index + 1);
  const {rig, db, ev} = load(), bad = [], count = {}, bump = k => count[k] = (count[k] || 0) + 1;
  const free = [0, 0], trail = [];                  // points no player is credited with; what just happened
  let wrong = false;
  let expect = null, M, boxing = false, sat = 0, played = false;
  note = bump;
  const on = (type, d) => {
    if (type === 'sfx') return;
    if (M && !['poss', 'cut', 'precut', 'board'].includes(type)) { const w = d.by ?? d.h ?? d.o; trail.push(`${type}${d.kind ? ':' + d.kind : ''}${d.val ? '+' + d.val : ''} ${w?.p?.last ?? ''} ${M.time.toFixed(1)}`); if (trail.length > 10) trail.shift(); }
    bump(type === 'violation' ? d.k : type === 'turnover' ? 'to:' + d.why : type);
    if (type === 'score') { if (!d.h) free[d.t] += d.val; if (!(d.f && d.f.ft)) { expect = 1 - d.t; played = false; } }
    if (type === 'shot' && d.by.vr) bump('my ' + d.kind);
    if (type === 'dunk' && d.h.vr) bump('my dunk');
    if (type === 'pass' && d.by.vr) bump('my pass');
    if (type === 'score' && d.h?.vr) bump('my score');
    for (const k of ['steal', 'block']) if (type === k && d.o.vr) bump('my ' + k);
    if (type === 'rebound' && d.h.vr) bump('my rebound');
  };
  const other = (team * 3 + index + seed) % (TEAMS.length - 1) + 1;
  M = new Match({rig, db, ev, teams: [TEAMS[0], TEAMS[other]], qlen, diff: 'pro', on, ball: new PhysBall(), ...(cup && {rules: {...cup}})});
  const who = new Person(mode, rnd), tuning = toTuning(PRESETS[preset], M.squad[team][index].r);
  if (bodies === '0') M.solid = () => {};           // for measuring what solid bodies change
  if (cup) M.fk = 0;                                // as core does for a match without fatigue
  applyToMatch(M, tuning);
  who.app.save = {data: {rewards: {on: {titles: 'bucket', celebrations: 'flex'}}}};
  const rim = {1: 0, [-1]: 0}, bent = {1: 0, [-1]: 0};   // the iron, as the arena would be told
  who.app.stage = {arena: {hang: (side, a) => { if (a && !rim[side]) bump('rim bent'); rim[side] = a; }}};
  const seat = new Seat(who.app, M, {team, index, tuning}), me = seat.cur;
  who.call = call; who.gaze = gaze;
  if (green) who.green = [3 + rnd() * 2, (rnd() - .5) * 2];
  let tipped = null, first = Infinity, asked = Infinity;   // seconds from the toss to my first touch, and the first pass to me
  // how much of your team's ball comes to you: possessions you touched, and the longest you went without
  const use = {poss: 0, touched: 0, grabs: 0, dry: 0, worst: 0}, people = [{who, seat}];
  let ours = null, had = false, holding = false;
  for (let k = 1; k <= mates; k++) {
    const w = new Person(mode, mulberry(seed * 53 + k)), i = (index + k) % 5;
    people.push({who: w, seat: new Seat(w.app, M, {team, index: i, tuning})});
  }
  if (minutes) {
    who.app.save.data.settings = {minutes};
    who.app.play = {opts: {role: {quarters: [2, 4]}}};
  }
  M.start();
  if (size < 5) M.resize(size);                     // as practice does it, after the view has set up five a side
  for (const p of people) p.seat.cur.place(p.seat.cur.x, p.seat.cur.z, p.seat.cur.yaw);

  let sim = 0, sig = '', still = 0, loose = 0, held = 0, last = null;
  const state = () => `q${M.q} ${M.clock.toFixed(1)} ${M.phase} sc ${M.sc.toFixed(1)} holder ${M.ball.holder ? (M.ball.holder === me ? 'ME' : M.ball.holder.p.pos) : '-'} hands ${seat.hands.state} flt ${M.flt?.type ?? '-'} ball ${M.ball.p.map(v => v.toFixed(2))} inb ${M.inb?.st}/${M.inb?.by === me ? 'ME' : M.inb?.by.p.pos} ft ${M.ft?.st} tip ${M.tip?.st}`;
  const flag = text => { if (bad.length < 6) bad.push(`${text} | ${state()}`); };
  const limit = qlen * 10 + 900;
  try {
    while (M.phase !== 'over' && sim < limit) {
      if (M.phase === 'brk') M.nextQ();
      sim += DT;
      for (const p of people) {
        p.who.think(p.seat, M, DT); p.who.report(DT);
        p.who.app.tracker.update(DT, p.who.frame, p.who.app);
      }
      const bouncing = seat.auto;
      M.tick(DT);
      if (M.poss === team !== (ours !== null)) {
        if (ours !== null) { use.poss++; use.touched += had; }
        ours = M.poss === team && !me.sits ? team : null; had = false;
      }
      const mine = M.ball.holder === me;
      if (tipped === null && M.phase !== 'tip') tipped = sim;
      if (mine && first === Infinity) first = sim - (tipped ?? sim);
      if (M.flt?.type === 'pass' && M.flt.to === me && asked === Infinity) asked = sim - (tipped ?? sim);
      if (firstOnly && first < Infinity && asked < Infinity) break;
      if (mine) { had = true; use.dry = 0; if (!holding) use.grabs++; }
      else if (M.phase === 'live' && !me.sits) use.worst = Math.max(use.worst, use.dry += DT);
      holding = mine;
      for (const k of [1, -1]) { bent[k] = rim[k] ? bent[k] + DT : 0; if (bent[k] > 3) { flag('rim left bent'); bent[k] = 0; } }
      if (bouncing && !seat.auto) bump(seat.hands.holding ? 'button dribble picked up' : M.ball.holder === me ? 'button dribble to my hand' : 'button dribble taken by ' + (M.flt?.stl ? 'a defender' : M.phase === 'live' ? M.flt?.type ?? (M.ball.holder?.team === team ? 'a teammate' : 'an opponent') : 'the whistle'));
      if (minutes) {
        if (me.sits) { sat += DT; if (M.ball.holder === me || M.inb?.by === me && M.phase === 'inb') flag('benched and still in the play'); }
        const due = [2, 4].includes(Math.min(M.q, 4));
        if (M.phase === 'live' && due === !!me.sits) flag(`quarter ${M.q}: sitting is ${!!me.sits}`);
      }
      const boxed = M.all.some(h => h.boxing);
      if (boxed && !boxing) bump('box-out');
      boxing = boxed;
      if (expect !== null && !M.half) {
        if (M.phase === 'inb' && M.inb.team !== expect) flag(`after a basket ${M.inb.team} inbounds, not ${expect}`);
        expect = null;
      } else if (expect !== null) {                 // half court: the other team checks it at the top
        if (M.phase === 'ft' || M.phase === 'brk') expect = null;            // a new quarter decides for itself
        else if (M.phase !== 'live') played = true;
        else if (played) { if (M.poss !== expect) flag(`after a basket team ${M.poss} has it, not ${expect}, after ${trail.join(', ')}`); expect = null; }
      }
      const s = M.ball.s, p = who.app.rig.position;
      if (!Number.isFinite(s.x + s.y + s.z + s.vx + s.vy + s.vz + p.x + p.y + p.z + me.x + me.z)) { flag('NaN'); break; }
      const now = `${M.q}|${M.clock.toFixed(1)}|${M.phase}|${M.ft?.i}|${M.score}`;
      still = now === sig ? still + DT : 0; sig = now;
      if (still > 25) { flag('stalled 25 s'); break; }
      if (!wrong) for (const h of M.all) if (h.st.fgm > h.st.fga || h.st.tpm > h.st.tpa) { wrong = true; flag(`${h.p.last} ${h.st.fgm}/${h.st.fga} after ${trail.join(', ')}`); }
      if (cup && M.sc > cup.shotClock) flag(`shot clock ${M.sc}`);
      if (cup && me.sta < .9) flag(`I tired to ${me.sta.toFixed(2)} with fatigue off`);
      loose = M.phase === 'live' && !M.ball.holder ? loose + DT : 0;
      if (loose > 9) { flag('ball loose 9 s'); loose = 0; }
      held = M.phase === 'live' && M.ball.holder === last && last ? held + DT : 0; last = M.ball.holder;
      if (held > 30) { flag('one holder for 30 s'); held = 0; }
      if (Math.abs(me.x) > L + 3 || Math.abs(me.z) > W + 3) { flag(`I am at ${me.x.toFixed(1)},${me.z.toFixed(1)}`); break; }
    }
    if (sim >= limit) flag('never finished');
    for (const t of [0, 1]) {
      const pts = M.squad[t].reduce((a, h) => a + h.st.pts, 0), q = M.byq[t].reduce((a, c) => a + c, 0);
      if (pts + free[t] !== M.score[t]) flag(`team ${t} score ${M.score[t]} but players ${pts} + uncredited ${free[t]}`);
      if (M.phase === 'over' && q !== M.score[t]) flag(`team ${t} quarters ${q} != ${M.score[t]}`);
      if (new Set(M.on[t]).size !== size) flag(`team ${t} has ${new Set(M.on[t]).size} on court`);
      for (const h of M.squad[t]) {
        const x = h.st;
        if (x.pts !== 2 * (x.fgm - x.tpm) + val3 * x.tpm + x.ftm || x.fgm > x.fga || x.tpm > x.tpa || x.ftm > x.fta || x.fga < 0 || x.tpa < 0)
          flag(`box ${h === me ? 'ME' : h.p.last}: ${x.pts} pts, fg ${x.fgm}/${x.fga}, 3s ${x.tpm}/${x.tpa}, ft ${x.ftm}/${x.fta}`);
      }
    }
    if (cup && (count.foul || count.sub)) flag(`${count.foul || 0} fouls, ${count.sub || 0} subs with both off`);
    for (const p of people) if (M.on[team].includes(p.seat.cur) === !!p.seat.cur.sits) flag('the bench took a person');
    if (minutes) { bump(sat > 0 ? 'games I sat for part of' : 'games I never sat'); }
    if (M.phase === 'over' && M.score[0] === M.score[1]) flag('ended tied');
  } catch (e) { flag(`${e.stack.split('\n').slice(0, 4).join(' / ')}`); }
  const x = me.st, side = ['fgm', 'fga', 'to'].map(k => M.squad[team].reduce((a, h) => a + h.st[k], 0));
  const all = ['fgm', 'fga', 'tpm', 'tpa', 'to', 'pts'].map(k => M.squad.flat().reduce((a, h) => a + h.st[k], 0));
  return {first, asked, team, index, seed, mode, bad, count, all, use, side, free: free[0] + free[1], score: M.score.join('-'), q: M.q, sim: Math.round(sim),
    me: [x.pts, x.fgm, x.fga, x.tpm, x.tpa, x.ftm, x.fta, x.reb, x.ast, x.stl, x.blk, x.to, x.pf]};
}

// ---------------------------------------------------------------- many at once
if (!isMainThread) parentPort.on('message', job => parentPort.postMessage(game(job)));
else if (process.argv[1]?.endsWith('seat-sim.js')) {
  const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
  const seeds = +(a.seeds ?? 4), modes = (a.modes ?? 'play,afk,chaos').split(','), qlen = +(a.qlen ?? 60), preset = a.preset ?? 'pro', rules = a.rules, bodies = a.bodies;
  const size = +(a.size ?? 5), mates = +(a.mates ?? 0), minutes = a.minutes, call = a.call === undefined ? undefined : +a.call, gaze = a.gaze, more = {size, mates, minutes, call, gaze, green: a.new === '1', firstOnly: a.first === '1'};
  const jobs = [];
  if (a.only) { const [team, index, seed, mode] = a.only.split(':'); jobs.push({team: +team, index: +index, seed: +seed, mode, qlen, preset, rules, bodies, ...more}); }
  else for (const mode of modes) for (let seed = 1; seed <= (mode === 'play' ? seeds : Math.ceil(seeds / 4)); seed++)
    for (const team of [0, 1]) for (const index of (a.at ?? '0,1,2,3,4').split(',').map(Number)) jobs.push({team, index, seed, mode, qlen, preset, rules, bodies, ...more});
  const done = [], t0 = Date.now(), queue = jobs.slice(), threads = Math.min(jobs.length, +(a.jobs ?? Math.max(1, os.cpus().length - 2)));
  await Promise.all(Array.from({length: threads}, () => new Promise((ok, no) => {
    const w = new Worker(new URL(import.meta.url));
    const next = () => { const j = queue.shift(); if (j) w.postMessage(j); else w.terminate().then(ok); };
    w.on('message', res => { done.push(res); next(); });
    w.on('error', no);
    next();
  })));
  const failed = done.filter(g => g.bad.length);
  for (const g of failed.slice(0, 12)) console.log(`FAIL ${g.team}:${g.index}:${g.seed}:${g.mode}\n  ${g.bad.slice(0, 3).join('\n  ')}`);
  for (const mode of modes) {
    const list = done.filter(g => g.mode === mode);
    if (!list.length) continue;
    const total = {}, mine = Array(13).fill(0);
    for (const g of list) { for (const k in g.count) total[k] = (total[k] || 0) + g.count[k]; g.me.forEach((v, i) => mine[i] += v); }
    const per = v => +(v / list.length).toFixed(1);
    console.log(`\n== ${mode}: ${list.length} games, ${list.filter(g => !g.bad.length).length} clean, uncredited points ${list.reduce((s, g) => s + g.free, 0)}`);
    console.log('  me per game  ' + ['pts', 'fgm', 'fga', '3pm', '3pa', 'ftm', 'fta', 'reb', 'ast', 'stl', 'blk', 'to', 'pf'].map((k, i) => `${k} ${per(mine[i])}`).join('  '));
    const [fgm, fga, tpm, tpa, to, pts] = list.reduce((s, g) => s.map((v, i) => v + g.all[i]), Array(6).fill(0));
    console.log(`  BOTH TEAMS  fg ${(100 * fgm / fga).toFixed(1)}% (${fgm}/${fga})  3s ${(100 * tpm / tpa).toFixed(1)}%  turnovers/game ${per(to)}  points/game ${per(pts)}`);
    console.log('  events per game  ' + Object.keys(total).sort().map(k => `${k} ${per(total[k])}`).join('  '));
    for (const pos of [0, 1, 2, 3, 4]) for (const team of [0, 1]) {
      const l = list.filter(g => g.index === pos && g.team === team);
      if (l.length && !a.at) console.log(`  ${['PG', 'SG', 'SF', 'PF', 'C'][pos]} team ${team}: ${l.filter(g => !g.bad.length).length}/${l.length} clean, scores ${l.map(g => g.score).join(' ')}`);
    }
    for (const pos of [0, 1, 2, 3, 4]) {
      const l = list.filter(g => g.index === pos);
      if (!l.length) continue;
      const sum = f => l.reduce((n, g) => n + f(g), 0), fga = sum(g => g.side[1]), worst = l.map(g => g.use.worst).sort((x, y) => x - y);
      console.log(`  ${['PG', 'SG', 'SF', 'PF', 'C'][pos]}: touched ${(100 * sum(g => g.use.touched) / sum(g => g.use.poss)).toFixed(0)}% of ${sum(g => g.use.poss)} possessions, ${(sum(g => g.use.grabs) / l.length).toFixed(1)} catches a game, longest dry spell ${worst[worst.length >> 1].toFixed(0)} s | team fg ${(100 * sum(g => g.side[0]) / fga).toFixed(1)}% (${fga} shots), turnovers ${(sum(g => g.side[2]) / l.length).toFixed(1)} | my fg ${sum(g => g.me[1])}/${sum(g => g.me[2])} to ${(sum(g => g.me[11]) / l.length).toFixed(1)}`);
    }
  }
  if (a.first) for (const pos of [0, 1, 2, 3, 4]) for (const [k, name] of [['first', 'TOUCH'], ['asked', 'PASS']]) {
    const l = done.filter(g => g.index === pos).map(g => g[k]).sort((x, y) => x - y);
    if (l.length) console.log(`  FIRST ${name} ${['PG', 'SG', 'SF', 'PF', 'C'][pos]}: median ${l[l.length >> 1].toFixed(0)} s, 90th ${l[Math.floor(l.length * .9)].toFixed(0)} s, over 60 s ${l.filter(v => v > 60).length}/${l.length}, worst ${l.at(-1).toFixed(0)} s`);
  }
  console.log(`\n${done.length - failed.length}/${done.length} games clean, ${((Date.now() - t0) / 1000).toFixed(0)} s on ${threads} threads`);
  process.exit(failed.length ? 1 : 0);
}
