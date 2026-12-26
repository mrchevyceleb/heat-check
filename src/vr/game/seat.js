// One human living in one body for the whole game. Moves the rig, drives their player from the tracker and turns
// what their real hands did into the match's events. Sits in match.users like a gamepad player, but never changes body.
import * as THREE from 'three';
import {HX, L, W, RIM_Y, RIM_R, BR} from '../../court.js';
import {clamp, sat, lerp, smooth, wrap, damp, PI} from '../../math.js';
import {Body} from '../../rig.js';
import {HandBall} from '../phys/handball.js';
import {toTuning} from '../meta/sliders.js';
import {find} from '../meta/rewards.js';
import * as R from './rules.js';

const LEARN = 'hcvr_learn';   // free throws already learnt from, so a game that ends early does not lose them
const EASE = 11;       // how fast the stick's push becomes your speed, per second
const G = 9.81, UP = new THREE.Vector3(0, 1, 0), turnQ = new THREE.Quaternion(), fwd = new THREE.Vector3(), eyeA = new THREE.Vector3(), eyeB = new THREE.Vector3();
const MARK = {man: new THREE.Color('#ff6a3c'), spot: new THREE.Color('#5fe0ff')};
const gap = (p, s) => Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z);
const palmGap = (q, s) => Math.hypot(q[0] - s.x, q[1] - s.y, q[2] - s.z);

export class Seat {
  constructor(app, M, {team, index, tuning, handball, tracker = app.tracker, remote = false}) {
    const h = M.squad[team][index];
    Object.assign(this, {app, M, team, tracker, remote, cur: h, assist: false, icons: false, fw: [1, 0]});
    this.tuning = tuning || toTuning({}, h.r);
    this.hands = handball || new HandBall(tracker, M.ball, this.tuning);
    this.hands.tuning = this.tuning;
    this.set = {turn: 'snap', snap: 45, cues: true, height: 'character'};
    this.eye = h.body.rig.head[h.body.rig.ix.head][1] * h.sc + .08;
    this.subs = {}; this.ref = new R.Referee(); this.job = {key: '', text: '', spot: null, mark: null};
    this.targets = [0, 1, 2, 3].map(() => ({x: 0, y: 0, z: 0, vx: 0, vz: 0})); this.list = [];
    this.vx = this.vz = this.goX = this.goZ = this.jumpY = this.jumpV = this.pump = this.hang = this.wait = this.chase = this.dunkRim = 0;
    this.low = this.lowButton = this.had = this.over = this.told = this.hinting = false;
    this.swipeAt = this.reachAt = this.signalAt = this.regiveAt = this.cueAt = this.bumpAt = this.raisedAt = 0;
    this.calledAt = -9;
    this.tt = -1; this.tap = this.charge = this.takeoff = this.dhand = this.auto = null;
    this.aimAt = null;                              // a practice target: passes bend to it, not to teammates
    this.learn = null;                              // the calibration this player's free throws are feeding
    this.ball0 = new THREE.Vector3(); this.ballV = new THREE.Vector3();
    this.takeFloor();

    // what you equipped in career: the title goes where your name goes, and your teammates break out your celebration
    const worn = !remote && app.save?.data?.rewards?.on;
    if (worn) { h.title = find('titles', worn.titles)?.name; h.celebrate = find('celebrations', worn.celebrations)?.clip; }
    if (h.title) app.ui?.toast(`${h.p.name} · ${h.title}`, 4500);
    h.vr = this;
    h.update = dt => this.animate(dt);
    h.place = (x, z, yaw) => this.place(x, z, yaw);
    h.body.palm = (k, extra) => this.palm(k, extra);
    const hb = this.hands;
    hb.owner = h;
    hb.onRelease = r => this.released(r);
    hb.onCatch = () => this.caught();
    hb.onFake = () => M.onFake(h);
    this.unhook = M.ball.on?.('palm', e => this.touched(e));
    this.mark = app.scene && this.ring(app.scene);
    M.users.push(this);
  }

  // a created or bench player takes the spot of a starter who plays the same position
  takeFloor() {
    const {M, cur: h, team} = this, on = M.on[team];
    if (on.includes(h)) return;
    if (M.practice) { M.on[team] = [h]; return; }
    let i = on.findIndex(q => q.p.pos === h.p.pos && !q.vr);
    if (i < 0) i = on.findIndex(q => !q.vr);
    const out = on[i];
    on[i] = h; h.x = out.x; h.z = out.z; h.yaw = out.yaw;
  }

  leave() {
    const h = this.cur;
    delete h.update; delete h.place; delete h.body.palm; h.vr = null; h.act = null;
    this.unhook?.();
    if (this.mark) this.mark.visible = false;
    this.M.users = this.M.users.filter(u => u !== this);
  }

  on(type, fn) { (this.subs[type] ||= []).push(fn); }
  emit(type, d) { for (const f of this.subs[type] ?? []) f(d, type); }

  // ---------------------------------------------------------------- where you are
  eyes(out) {
    const head = this.tracker.head;
    if (head.stand || this.remote) return out.copy(head.p);
    const p = this.app.rig.position;                    // no headset pose yet: stand on the rig
    return out.set(p.x, p.y + this.eye, p.z);
  }

  // where a teammate aims to meet your hand: the one you raise, or a spot held out between you until you do
  meetHand(o) {
    const e = this.eyes(eyeB); let best = null;
    for (const t of this.tracker.hand) if (t.on && t.p.y > e.y - .4 && (!best || t.p.y > best.y)) best = t.p;
    if (best) return [best.x, best.y, best.z];
    const dx = o.x - e.x, dz = o.z - e.z, l = Math.hypot(dx, dz) || 1;
    return [e.x + dx / l * .45, e.y - .2, e.z + dz / l * .45];
  }

  // their palm against your hand: felt, and where it happened
  palmMeets(o) {
    for (const t of this.tracker.hand) if (t.on) for (const k of [0, 1]) {
      const p = o.body.palm(k);
      if (Math.hypot(p[0] - t.p.x, p[1] - t.p.y, p[2] - t.p.z) < .18) { t.feel('slap'); return p; }
    }
    return null;
  }

  heading() {
    const head = this.tracker.head;
    if (!head.stand && !this.remote) return this.app.rig.rotation.y + PI;
    fwd.set(0, 0, -1).applyQuaternion(head.q);
    return Math.atan2(fwd.x, fwd.z);
  }

  // slide and turn the rig about your own head; this frame's tracked poses travel with it
  move(dx, dz, dyaw = 0) {
    const rig = this.app.rig, at = this.eyes(eyeB), px = at.x, pz = at.z, T = this.tracker;
    if (dyaw) turnQ.setFromAxisAngle(UP, dyaw);
    const carry = v => { v.x -= px; v.z -= pz; if (dyaw) v.applyQuaternion(turnQ); v.x += px + dx; v.z += pz + dz; };
    carry(rig.position); rig.rotation.y += dyaw;
    if (T.head.stand) {
      carry(T.head.p);
      if (dyaw) { T.head.q.premultiply(turnQ); T.head.v.applyQuaternion(turnQ); }
    }
    if (dyaw && this.hands.state === 'dribble') {       // a turn swings your own dribble round with you
      const s = this.M.ball.s, c = Math.cos(dyaw), n = Math.sin(dyaw), x = s.x - px, z = s.z - pz, u = s.vx, w = s.vz;
      s.x = px + x * c + z * n; s.z = pz + z * c - x * n; s.vx = u * c + w * n; s.vz = w * c - u * n;
    }
    for (const t of T.hand) {
      carry(t.p);
      if (!dyaw) continue;
      t.q.premultiply(turnQ); t.rigq?.premultiply(turnQ);
      t.v.applyQuaternion(turnQ); t.w.applyQuaternion(turnQ); t.n.applyQuaternion(turnQ); t.f.applyQuaternion(turnQ); t.r.applyQuaternion(turnQ);
    }
  }

  lift(dy) {
    if (!dy) return;
    const T = this.tracker;
    this.app.rig.position.y += dy;
    if (T.head.stand) T.head.p.y += dy;
    for (const t of T.hand) t.p.y += dy;
  }

  // the match stands you somewhere (inbound, free throw, tip): a teleport, which the app can fade
  place(x, z, yaw) {
    const h = this.cur;
    Object.getPrototypeOf(h).place.call(h, x, z, yaw);
    if (!this.remote) {
      const at = this.eyes(eyeA);
      this.move(x - at.x, z - at.z, wrap(yaw - this.heading()));
      this.tracker.cut?.();
    }
    this.vx = this.vz = this.jumpY = this.jumpV = this.hang = 0;
    this.lastX = x; this.lastZ = z;
    this.emit('teleport', {x, z, yaw});
  }

  // ---------------------------------------------------------------- every tick
  drive(dt) {
    const {M, tracker: T, cur: h, hands: hb} = this;
    const fresh = T.t !== this.tt; this.tt = T.t;       // the match may tick twice on one tracked frame
    this.minutes();
    if (!this.remote) this.bendRims(dt);
    if (h.sits) return this.watch(dt, fresh);
    if (!this.remote) {
      if (fresh) this.buttons();
      this.walk(dt);
      this.vertical(dt);
    }
    this.body(dt);
    hb.side = h.side; hb.targets = this.aimAt ?? this.mates();
    if (!this.remote) this.learnArm();
    hb.step(dt);
    this.keepBouncing();
    this.keepPace();
    this.sync();
    const s = M.ball.s;
    if (dt > 0) this.ballV.set(s.x, s.y, s.z).sub(this.ball0).divideScalar(dt);
    this.ball0.set(s.x, s.y, s.z);
    this.rim();
    this.whistle(dt);
    if (M.phase === 'live') { this.defend(); this.fouled(); }
    this.pretend(dt);
    this.crossover();
    this.gestures();
    this.hint();
    if (M.time >= this.cueAt) { this.cueAt = M.time + .25; this.cue(); }
    this.paint();
  }

  buttons() {
    const [left, right] = this.tracker.hand, hb = this.hands, M = this.M;
    const x = right.stick.x;
    if (this.set.turn === 'snap') {
      if (Math.abs(x) > .7 && !this.turned) { this.turned = true; this.move(0, 0, -Math.sign(x) * this.set.snap * PI / 180); }
      else if (Math.abs(x) < .35) this.turned = false;
    }
    this.lowButton = right.stick.y > .7;
    if (right.hit('a')) this.jump();
    // for anyone who cannot make the motion: hold B and let go to shoot, Y passes, X dribbles until you press it again
    if ((this.auto || hb.state === 'dribble' && this.tuning.dribble) && (right.hit('b') || left.hit('b') || left.hit('a'))) { this.gather(); if (left.hit('a')) return; }
    if (left.hit('b') && !hb.holding && M.ball.holder !== this.cur) this.calledAt = M.time;   // without the ball, Y calls for it
    if (!hb.holding) { this.charge = null; return; }
    if (right.hit('b')) { this.charge = M.time; this.buzz = true; }
    if (this.charge != null) {
      const held = M.time - this.charge;
      if (!right.held('b')) { hb.button('shot', clamp((held - .5) / .25, -1, 1)); this.charge = null; }
      else if (this.buzz && held > .3) { right.feel('slap', .3); this.buzz = false; }   // let go when you feel it: a reaction later is dead on
    }
    if (left.hit('b')) hb.button('pass');
    if (left.hit('a') && hb.holding && !this.ref.dribbled) this.bounce();     // once picked up, again would be a double dribble
  }

  bounce() {
    const hb = this.hands, b = this.M.ball, s = b.s;
    hb.button('dribble');
    b.holder = this.cur;                          // a bounced ball is still yours, or an inbound could never restart
    this.auto = {palm: hb.lastPalm, v2: s.vy * s.vy + 2 * G * Math.max(0, s.y - BR)};   // how hard it meets the floor
  }
  gather() { this.auto = null; this.hands.catch(this.hands.hand); }

  // a dribble asked for by button is the game's hand, not yours: it goes on until you press X again, shoot, pass or
  // meet it with your own hand. Left to fall it was a loose ball, and a teammate would pick up your dribble
  keepBouncing() {
    const a = this.auto, hb = this.hands, b = this.M.ball, s = b.s;
    if (!a) return;
    if (b.holder !== this.cur || hb.holding) this.auto = null;
    else if (hb.state === 'free') this.gather();                    // it came up into the back of your hand
    else if (hb.lastPalm !== a.palm) this.auto = null;              // your own hand has taken over
    else {
      const t = this.tracker.hand[hb.hand];
      if (!hb.floors || s.vy > .4 && s.y < t.p.y - .22) return;     // still falling, or still on its way up
      s.vy = -Math.sqrt(Math.max(0, a.v2 - 2 * G * Math.max(0, s.y - BR)));
      s.vx = t.v.x + clamp((t.p.x - s.x) * 3, -2, 2); s.vz = t.v.z + clamp((t.p.z - s.z) * 3, -2, 2);
      hb.floors = 0; a.palm = hb.lastPalm = hb.time;
      t.feel('slap', .3);
    }
  }

  walk(dt) {
    const {M, cur: h} = this, [left, right] = this.tracker.hand;
    if (this.set.turn === 'smooth' && Math.abs(right.stick.x) > .15) this.move(0, 0, -right.stick.x * 2.2 * dt);
    const sx = left.stick.x, sy = left.stick.y, tilt = Math.min(1, Math.hypot(sx, sy)), m = tilt < .15 ? 0 : tilt;
    // pumping your arms while you push the stick is a sprint, so is clicking it
    this.pump = damp(this.pump, left.v.y * right.v.y < 0 ? Math.min(Math.abs(left.v.y), Math.abs(right.v.y)) : 0, .25, dt);
    h.it.sprint = m > 0 && (left.now.stick || this.pump > .6);
    h.it.stance = this.low ? 2 : 0;
    const speed = M.frozen ? 0 : h.maxSpeed() * m * (this.tuning.rules?.speed ?? 1), ox = this.vx, oz = this.vz;
    const yaw = this.heading(), fx = Math.sin(yaw), fz = Math.cos(yaw), k = m ? speed / Math.hypot(sx, sy) : 0, ease = Math.min(1, dt * EASE);
    this.goX = (-sy * fx - sx * fz) * k; this.goZ = (-sy * fz + sx * fx) * k;
    this.vx += (this.goX - this.vx) * ease;
    this.vz += (this.goZ - this.vz) * ease;
    if (!m && Math.hypot(this.vx, this.vz) < .05) { this.vx = this.vz = 0; return; }
    const at = this.eyes(eyeA);
    // bodies are felt: you slow into them instead of walking through, and nothing drags your view
    for (const q of M.all) {
      if (q === h) continue;
      const dx = q.x - at.x, dz = q.z - at.z, d = Math.hypot(dx, dz);
      if (d > .72 || d < 1e-3) continue;
      const into = (this.vx * dx + this.vz * dz) / d;
      if (into <= 0) continue;
      const held = d < .46 ? 1 : lerp(.8, .35, sat((h.r.str - q.r.str + 30) / 60));
      this.vx -= dx / d * into * held; this.vz -= dz / d * into * held;
      this.bumped(q, into);
    }
    // the stick stops at the edge of the floor; your own feet are never stopped
    const inb = R.inbound(M, h), edge = inb ? 1.4 : this.hands.state !== 'free' ? -.15 : .7;
    if (Math.abs(at.x + this.vx * dt) > L + edge && this.vx * at.x > 0) this.vx = 0;
    if (Math.abs(at.z + this.vz * dt) > W + edge && this.vz * at.z > 0) this.vz = 0;
    this.move(this.vx * dt, this.vz * dt);
    // the stick moves your body but not your real hand, so a bouncing dribble takes the same change of speed
    if (this.hands.state === 'dribble') { M.ball.s.vx += this.vx - ox; M.ball.s.vz += this.vz - oz; }
  }

  // a bounce loses speed to the floor. On the stick your arm cannot push ahead to make it up, so the game does
  keepPace() {
    const hb = this.hands, s = this.M.ball.s, sp = Math.hypot(this.vx, this.vz);
    if (hb.state === 'dribble' && hb.floors && !this.bounced && sp > .5) {
      const short = sp - (s.vx * this.vx + s.vz * this.vz) / sp;
      if (short > 0) { s.vx += short * this.vx / sp; s.vz += short * this.vz / sp; }
    }
    this.bounced = hb.floors > 0;
  }

  jump(effort = 1) {
    const h = this.cur, hb = this.hands;
    if (this.jumpY > 0 || this.jumpV > 0 || this.M.frozen) return;
    // pressing A near the rim while dribbling gathers straight into a dunk takeoff
    if (hb.state === 'dribble' && h.rim < 3.8 && this.M.ball.holder === h) this.gather();
    let rise = lerp(.28, .75, sat((h.r.vrt - 30) / 69)) * effort;
    // with the ball by the rim, get up cleanly above the iron so you can actually slam it through
    if (hb.holding && h.rim < 3.6 && h.r.dnk > 35)
      rise = Math.max(rise, Math.min(RIM_Y + .38 - this.eyes(eyeA).y - .42, lerp(.55, 1.25, sat((h.r.dnk - 35) / 55))));
    this.jumpV = Math.sqrt(2 * G * rise);
    this.takeoff = {x: h.x, z: h.z};
    this.emit('jump', rise);
  }

  vertical(dt) {
    const hop = this.tracker.head.hop;
    if (hop && hop.t !== this.hopT) { this.hopT = hop.t; this.jump(clamp(hop.v / 1.6, .6, 1)); }
    if (!this.hangOn(dt) && (this.jumpY > 0 || this.jumpV > 0)) {
      this.jumpV -= G * dt; this.jumpY += this.jumpV * dt;
      if (this.jumpY <= 0) { this.jumpY = this.jumpV = 0; this.emit('land'); }
    }
    const stand = this.tracker.head.stand, base = this.set.height === 'character' && stand ? this.eye - stand : 0;
    this.lift(base + this.jumpY - this.app.rig.position.y);
  }

  atIron(t) { return t.on && Math.abs(Math.hypot(t.p.x - this.cur.side * HX, t.p.z) - RIM_R) < .14 && Math.abs(t.p.y - RIM_Y) < .15; }

  // The iron bends under whoever is on it and springs back. Your real hands cannot follow it down, so it dips less
  // for you. A friend has no grip to read here: airborne with a hand on the iron.
  bendRims(dt = 0) {
    if (this.dunkRim > 0) this.dunkRim = Math.max(0, this.dunkRim - dt);
    const arena = this.app.stage?.arena;
    if (!arena?.hang) return;
    let plus = 0, minus = 0;
    for (const h of this.M.all) {
      const u = h.vr, hands = u?.tracker.hand;
      const on = h === this.cur ? (this.hang ? .35 : this.dunkRim > 0 ? .65 : 0) : u?.remote ? (h.y > .15 && (u.atIron(hands[0]) || u.atIron(hands[1])) ? 1 : 0)
        : h.act?.type === 'dunk' && h.act.stage === 2 ? 1 : 0;
      if (h.side > 0) plus = Math.max(plus, on); else minus = Math.max(minus, on);
    }
    arena.hang(1, plus); arena.hang(-1, minus);
  }

  // grab the iron in the air and you stay up there, for as long as the referee would let you
  hangOn(dt) {
    const gripping = t => t.held('grip') && this.atIron(t);
    if (this.hang) {
      this.hang += dt;
      if (this.hang < 2 && gripping(this.tracker.hand[this.hangHand])) return true;
      this.hang = this.jumpV = 0;
      return false;
    }
    if (this.jumpY < .05 || this.hands.holding) return false;
    for (const t of this.tracker.hand) if (gripping(t)) {
      this.hang = 1e-3; this.hangHand = t.i; this.jumpV = 0;
      t.feel('rim', 1);
      return true;
    }
    return false;
  }

  // your player's place, speed and posture, from where your head and feet really are
  body(dt) {
    const {M, cur: h} = this, at = this.eyes(eyeA);
    if (this.lastX !== undefined && dt > 0) {
      const vx = (at.x - this.lastX) / dt, vz = (at.z - this.lastZ) / dt, k = Math.min(1, dt * 10);
      if (vx * vx + vz * vz < 144) { h.vx += (vx - h.vx) * k; h.vz += (vz - h.vz) * k; }
    }
    this.lastX = h.x = at.x; this.lastZ = h.z = at.z;
    h.y = this.remote ? clamp(at.y - this.eye - .06, 0, 1) : this.jumpY;
    const turn = wrap(this.heading() - h.yaw);
    if (Math.abs(turn) > .5 || h.speed > .4) h.yaw = wrap(h.yaw + turn * Math.min(1, dt * 8));
    this.low = this.lowButton || this.tracker.head.crouch > .35;
    h.it.stance = this.low ? 2 : 0; h.it.face = null;
    h.stun = Math.max(0, h.stun - dt); h.cool = Math.max(0, h.cool - dt); h.bump = Math.max(0, h.bump - dt);
    const run = h.speed > 4.8 || h.it.sprint && h.speed > 3, fk = M.fk || 1;
    h.sta = clamp(h.sta + dt * (M.phase !== 'live' ? .022 : run ? -.0125 * fk * (1.35 - h.r.sta / 160) : h.speed > 2.5 ? -.0008 * fk : .0085), .03, 1);
    h.hand = this.hands.hand;
  }

  // teammates the hands may bend a pass toward
  mates() {
    let i = 0;
    this.list.length = 0;
    for (const o of this.M.on[this.team]) {
      if (o === this.cur) continue;
      const t = this.targets[i++];
      t.x = o.x; t.y = 1.3 * o.sc + o.y; t.z = o.z; t.vx = o.vx; t.vz = o.vz;
      this.list.push(t);
    }
    return this.list;
  }

  // ---------------------------------------------------------------- an arm the game has not met
  // Learned from its own free throws, and only those: while the hands listen they help nothing.
  get calibrated() { return this.hands.cal?.src === this.tracker.hand[1].src; }
  get howToShoot() { return this.tracker.hand[1].src === 'hand' ? 'Lift, push UP at the hoop and let go at the top' : 'Lift, push UP at the hoop and release Trigger/Grip (or hold B)'; }

  learnArm() {
    const {M, hands: hb, learn: c} = this;
    if (c && c.n !== this.kept) { this.kept = c.n; this.remember(c); if (c.done) this.app.ui?.note?.('Your shot is learnt!'); }
    if (this.calibrated) return;
    if (M.phase === 'ft' && M.ft.h === this.cur && M.ft.st === 'set') hb.calib = this.learn ||= this.listen();
    else if (this.learn && hb.calib === this.learn) hb.calib = null;
  }

  // the hands start listening, from wherever this arm got to before
  listen() {
    const c = this.hands.calibrate();
    try { const s = JSON.parse(localStorage.getItem(LEARN)); if (s.src === this.tracker.hand[1].src) Object.assign(c, s.c); } catch { /* nothing kept */ }
    return c;
  }

  remember(c) {
    try { if (c.done) localStorage.removeItem(LEARN); else localStorage.setItem(LEARN, JSON.stringify({src: this.tracker.hand[1].src, c})); } catch { /* no storage */ }
  }

  // ---------------------------------------------------------------- playing time
  // A career role only costs you quarters when the player has asked for that (settings.minutes 'role').
  // Otherwise every game is yours from tip to buzzer.
  minutes() {
    const {M, cur: h, team} = this, play = this.app.play, role = play?.opts?.role;
    if (!role || this.remote || this.minutesQ === M.q) return;
    this.minutesQ = M.q;
    this.usage = this.app.save?.data?.settings?.minutes === 'role' ? role.quarters.length / 4 : 1;   // teammates feed a smaller role less
    const mine = this.app.save?.data?.settings?.minutes !== 'role' || role.quarters.includes(Math.min(M.q, 4));
    if (mine !== !!h.sits) return;
    const on = M.on[team];
    if (mine) {
      h.sits = false; this.takeFloor(); h.place(h.x, h.z, h.yaw);
    } else {
      const rest = M.squad[team].filter(q => !on.includes(q) && !q.out);
      const sub = rest.find(q => q.p.pos === h.p.pos) ?? rest[0];
      if (!sub) return;
      h.sits = true; this.atBench = false;
      on[on.indexOf(h)] = sub; sub.place(h.x, h.z, h.yaw);
      if (M.tip?.c[team] === h) M.tip.c[team] = sub;
      this.hands.reset(); this.ref.reset(); this.had = false; this.auto = null; this.jumpY = this.jumpV = 0;
      if (this.mark) this.mark.visible = false;
    }
    play.resub = true;                              // the bench is re-seated with whoever is off the floor now
  }

  // your seat: look around, stand up, clap. The ball is somebody else's business
  watch(dt, fresh) {
    const {M, cur: h} = this;
    if (h.seat && !this.atBench) { this.atBench = true; h.place(h.seat.x, h.seat.z, PI); }
    if (fresh) this.buttons();
    this.vertical(dt);
    if (M.time >= this.cueAt) {
      this.cueAt = M.time + 1;
      const next = [2, 3, 4].find(q => q > M.q && this.app.play.opts.role.quarters.includes(q));
      Object.assign(this.job, {key: 'bench', text: next ? `On the bench, back in Q${next}` : 'On the bench', spot: null, mark: null});
    }
  }

  // ---------------------------------------------------------------- the ball: hands and match agree on who has it
  canTake() {
    const M = this.M;
    if (this.cur.sits) return false;
    if (M.phase === 'live') return true;
    if (M.phase === 'inb') return M.inb.by === this.cur || !!M.inb.sent;
    return M.phase === 'ft' && M.ft.h === this.cur;
  }

  sync() {
    const {M, cur: h, hands: hb} = this, b = M.ball, free = hb.state === 'free';
    if (b.holder === h) {
      if (free && b.grip !== hb) {
        // play is dead (your inbound, your free throw): a ball that slips out comes back, or nobody could restart play
        if (this.had && (M.phase === 'ft' || M.phase === 'dead' || R.inbound(M, h))) this.regiveAt = M.time + .5;
        else if (this.had) { b.holder = null; R.loose(M, h); this.ref.reset(); }     // you lost the handle
        else if (M.time >= this.regiveAt) hb.give(this.tracker.hand[1].on ? 1 : 0);  // the match handed it to you
      }
    } else if (b.holder) {
      if (!free) hb.reset();
      if (!b.holder.vr) b.dribbling = false;
    } else if (hb.state === 'dribble' && this.chase && M.time - this.chase > .25 && this.canTake()) {
      M.take(h, 'loose'); b.holder = h; this.chase = 0;      // a loose ball you have started dribbling is yours
    }
    this.had = b.holder === h && hb.state !== 'free';
    h.dr.live = this.had && hb.state === 'dribble';
    h.dr.dead = this.had && hb.holding && this.ref.dribbled;
  }

  caught() {
    const {M, cur: h} = this, b = M.ball, f = M.flt;
    if (b.holder === h) return;
    // a jump ball is tapped and a dead ball (someone's free throw) is not yours: the hands must let go, or it stays stuck in them
    if (M.phase === 'tip' || !this.canTake()) { this.hands.drop(); return; }
    let how = 'loose';
    if (f?.type === 'shot') {
      if (R.goaltend(M, h, f)) { this.hands.drop(); return; }
      if (!f.hit && !f.missed && !f.done && f.by.team !== h.team && b.s.vy > 0) R.block(M, h, f, false);
      how = 'reb';
    } else if (f?.type === 'pass') {
      how = f.by.team === h.team ? 'pass' : 'steal';
      if (how === 'pass' && f.to !== h) M.lastPass = {by: f.by, to: h, t: M.time};
    } else if (f?.reb) how = 'reb';
    M.take(h, how);
  }

  released(r) {
    const {M, cur: h} = this, b = M.ball;
    if (!this.had) return;
    // slamming or letting go right at/above the rim counts as a dunk even if the downward push read as a dribble
    const overRim = M.phase === 'live' && r.p.y > RIM_Y - .15 && Math.hypot(r.p.x - h.side * HX, r.p.z) < .55 && (this.jumpY > .12 || r.p.y > RIM_Y);
    if (overRim && r.v.y < .9) {
      this.had = this.over = false; this.ref.reset();
      if (h.act?.virtual) { h.act.done = true; h.act.doneAt = h.act.t; }
      this.hands.end();
      const s = b.s; s.x = h.side * HX + (s.x - h.side * HX) * .25; s.z *= .25; s.y = RIM_Y + .04; s.vx *= .15; s.vz *= .15; s.vy = Math.min(s.vy, -5.5);
      this.dunkRim = .35; this.tracker.hand[r.hand]?.feel('rim', 1);
      R.dunk(M, h, false, clamp(Math.abs(r.v.y) / 6 + .25, .25, .6));
      return;
    }
    if (r.kind === 'dribble') { b.holder = h; return; }
    this.had = false; this.ref.reset();
    if (h.act?.virtual) { h.act.done = true; h.act.doneAt = h.act.t; }
    const ft = M.phase === 'ft' && M.ft.h === h, inb = R.inbound(M, h), fumble = r.v.length() < (ft ? 2.5 : 1.8);
    // thrown while play is stopped (or dropped at the line or on your inbound) it comes back, or play starts without it
    if (M.phase === 'dead' || fumble && (ft || inb)) { b.holder = h; this.regiveAt = M.time + .5; return; }
    if (M.phase !== 'live' && !ft && !inb) return;
    if (!inb) {
      const flight = ft ? R.forecast(r) : R.atBasket(r);
      if (flight) {
        if (!ft && flight.made && overRim) { this.dunkRim = .35; this.tracker.hand[r.hand]?.feel('rim', 1); R.dunk(M, h, false, .3); }
        else R.shot(M, h, r, flight, {feet: this.jumpY > .05 && this.takeoff ? this.takeoff : h, strict: this.tuning.travel ?? 1, ft});
        return;
      }
    }
    if (fumble) R.loose(M, h); else R.pass(M, h, r);
  }

  // a hand on a ball that is in the air
  touched(e) {
    if (e.hand == null) return;
    const {M, cur: h} = this, f = M.flt, t = this.tracker.hand[e.hand];
    if (M.phase === 'tip') {
      if (f?.type === 'tip' && M.tip.st === 1 && M.ball.s.vy < 1) this.tap = {x: t.v.x + t.f.x * .5, z: t.v.z + t.f.z * .5};
      return;
    }
    if (M.ball.holder === h || M.phase !== 'live' || h.sits) return;
    if (f?.type === 'shot') {
      if (f.done || f.ft || R.goaltend(M, h, f)) return;
      if (f.hit || f.missed) { if (!R.tip(M, h)) R.loose(M, h, {reb: true}); }
      else if (f.by.team !== h.team && f.t < .7) R.block(M, h, f, t.v.length() > 3);
      return;
    }
    M.touch = h.team;
    if (f?.type === 'pass' && f.by.team !== h.team) R.deflect(M, h, f);
    else if (f?.type === 'loose' && R.tip(M, h)) return;
    if (this.hands.state === 'dribble' && (!this.chase || M.time - this.chase > 2)) this.chase = M.time;
  }

  // carried down through the ring
  rim() {
    const {M, cur: h, hands: hb} = this, s = M.ball.s, hx = h.side * HX, d = Math.hypot(s.x - hx, s.z);
    if (!hb.holding || M.ball.holder !== h || M.phase !== 'live') { this.over = false; return; }
    const slam = this.over && (s.y <= RIM_Y + .1 && this.ballV.y < -.4 || s.y <= RIM_Y + .02) && d < RIM_R + .24
      || this.jumpY > .12 && s.y > RIM_Y - .08 && s.y < RIM_Y + .28 && d < RIM_R + .18 && this.ballV.y < -1.1;
    if (slam) {
      const two = hb.state === 'held2', power = clamp(Math.abs(this.ballV.y) / 7 + h.r.dnk / 350, .15, .65);
      s.x += (hx - s.x) * .75; s.z *= .25; s.y = RIM_Y + .04; s.vy = Math.min(s.vy, -5.5); s.vx *= .15; s.vz *= .15;
      this.had = this.over = false; this.ref.reset(); this.dunkRim = .35;
      hb.drop();
      R.dunk(M, h, two, power);
      this.tracker.hand[hb.hand].feel('rim', 1);
      if (two) this.tracker.hand[1 - hb.hand].feel('rim', 1);
      return;
    }
    this.over = s.y > RIM_Y - .02 && d < RIM_R + .28;
  }

  // ---------------------------------------------------------------- the referee
  whistle(dt) {
    const {M, cur: h, hands: hb} = this;
    if (M.ball.holder !== h) return;
    if (M.phase === 'live') {
      const state = hb.state === 'dribble' ? 'dribble' : hb.holding ? 'held' : 'free';
      const under = hb.state === 'held1' && this.tracker.hand[hb.hand].n.y > .3;
      const call = this.ref.update(dt, state, h.x, h.z, this.jumpY > .04, h.speed, under, this.tuning.travel ?? 1);
      if (call) { this.ref.reset(); R.violation(M, h, call); }
      else if (R.outside(M, h) && M.inb0?.by !== h) R.violation(M, h, 'OUT OF BOUNDS');
    } else if (R.inbound(M, h) && M.inb.st === 'ready') {
      if ((this.wait += dt) > 5) { this.wait = 0; R.violation(M, h, '5 SECONDS'); }
    } else if (M.phase === 'ft' && M.ft.st === 'set' && M.ft.t > 10) {
      M.emit('violation', {k: '10 SECONDS', t: h.team});
      hb.reset(); M.ball.holder = null; this.had = false; R.loose(M, h);
    }
  }

  // ---------------------------------------------------------------- defence, with your own hands
  // was the ball within r of p, give or take `window` seconds of timing
  near(p, r, window) {
    const s = this.M.ball.s, v = this.ballV;
    for (let k = -1; k <= 1; k++) {
      const t = k * window;
      if (Math.hypot(s.x + v.x * t - p.x, s.y + v.y * t - p.y, s.z + v.z * t - p.z) < r) return true;
    }
    return false;
  }

  defend() {
    const {M, cur: h, tuning: T} = this, b = M.ball, H = b.holder, f = M.flt;
    if (H && H.team !== h.team && !H.vr) {
      const strict = T.foul ?? 1, r = BR + .05 + .06 * (T.steal || 0) - .035 * sat((H.eff('hnd') - 60) / 39) * M.diff.sec;
      // you cannot reach through a body: a ball carried on the far side of the handler is out of play
      const e = this.eyes(eyeB), ex = e.x - H.x, ez = e.z - H.z, shielded = (b.s.x - H.x) * ex + (b.s.z - H.z) * ez < -.12 * Math.hypot(ex, ez);
      for (const t of this.tracker.hand) {
        if (!t.on) continue;
        const speed = t.v.length();
        if (!shielded && M.time >= this.swipeAt && speed > (H.dr.live ? .9 : 1.2) && this.near(t.p, r, T.stealWindow ?? .05)) {
          this.swipeAt = M.time + .8; t.feel('strip');
          R.steal(M, h, H, t.v);
          return;
        }
        // a hard swipe into the body instead of the ball is a reach-in
        if (strict > 0 && M.rules.fouls && M.time >= this.reachAt && speed > lerp(3.5, 1.6, sat(strict)) && Math.hypot(t.p.x - H.x, t.p.z - H.z) < .2
          && t.p.y > .6 && t.p.y < 1.55 * H.sc && (shielded || !this.near(t.p, .3, 0))) {
          this.reachAt = M.time + 1.5;
          M.foul(h, H, false);
          return;
        }
      }
    }
    this.hack(H, f);
    const A = H && H.team !== h.team ? H.act : null;
    // meet a dunk or a layup while it is still in his hands
    if (A && (A.type === 'dunk' || A.type === 'layup')) for (const t of this.tracker.hand) {
      if (!t.on || t.v.length() < .8 || !this.near(t.p, BR + .04 + .07 * (T.block || 0), T.blockWindow ?? .05)) continue;
      t.feel('block', 1);
      H.st.fga++; H.clear(); H.y = 0; H.stun = .35;
      b.free([t.v.x * .6, Math.max(1, t.v.y * .5 + 1), t.v.z * .6]);
      R.block(M, h, {by: H}, true);
      return;
    }
    if (f?.type !== 'shot' || f.by.team === h.team || f.hit || f.done || f.ft || f.t > .6 || f.blk.has(h)) return;
    const r = BR + .03 + .07 * (T.block || 0), s = b.s;
    for (const t of this.tracker.hand) {
      if (!t.on || t.v.length() < 1 || !this.near(t.p, r, T.blockWindow ?? .05)) continue;
      f.blk.add(h); t.feel('block', 1);
      if (R.goaltend(M, h, f)) return;
      s.vx = t.v.x * .6 - s.vx * .25; s.vy = t.v.y * .5 + Math.abs(s.vy) * .1; s.vz = t.v.z * .6 - s.vz * .25;
      R.block(M, h, f, t.v.length() > 3);
      return;
    }
  }

  // chopping a shooter's arm or face instead of the ball
  hack(H, f) {
    const {M, cur: h} = this, strict = this.tuning.foul ?? 1;
    const who = H && H.team !== h.team && H.act && /^(shot|layup|dunk)$/.test(H.act.type) && !H.act.done ? H
      : f?.type === 'shot' && f.by.team !== h.team && !f.ft && f.t < .2 ? f.by : null;
    if (!who || M.pendF || !(strict > 0) || !M.rules.fouls || M.time < this.reachAt) return;
    for (const t of this.tracker.hand) {
      if (!t.on || t.v.length() < lerp(3, 1.3, sat(strict)) || this.near(t.p, BR + .09, .04)) continue;
      if (Math.hypot(t.p.x - who.x, t.p.z - who.z) > .22 || t.p.y < 1.3 * who.sc + who.y || t.p.y > 2.05 * who.sc + who.y) continue;
      this.reachAt = M.time + 1.5;
      M.pendF = {by: h, on: who, shot: true, t: .12};
      return;
    }
  }

  // their hands on your ball and on your arm
  fouled() {
    const {M, cur: h, hands: hb} = this, b = M.ball, strict = this.tuning.foul ?? 1;
    const mine = b.holder === h && hb.state !== 'free', shooting = M.flt?.type === 'shot' && M.flt.by === h && M.flt.t < .25;
    if (!mine && !shooting) return;
    for (const o of M.on[1 - h.team]) {
      const A = o.act;
      if (!A || o.vr) continue;
      // a reach that lands on your hand or wrist and not on the ball is their foul
      if (A.type === 'steal' && mine && !A.got && !A.fouled && A.t > .1 && A.t < .32 && strict > 0 && M.rules.fouls) {
        const t = this.tracker.hand[hb.hand];
        for (const k of [0, 1]) {
          const q = o.body.palm(k);
          if (palmGap(q, t.p) < .09 * sat(strict) && palmGap(q, b.s) > BR + .09) { A.fouled = true; M.foul(o, h, false); return; }
        }
      }
      if (A.type === 'steal' && mine && !A.got && A.t > .1 && A.t < .32) {
        const r = BR + .05 + .05 * sat((o.eff('stl') - 60) / 39) * M.diff.steal;
        for (const k of [0, 1]) if (palmGap(o.body.palm(k), b.s) < r) {
          const dx = o.x - h.x, dz = o.z - h.z, d = Math.hypot(dx, dz) || 1;
          A.got = true;
          hb.strip([dx / d * 2.4, 1.4, dz / d * 2.4], [0, 0, 0]);
          this.had = false; this.ref.reset();
          R.stripped(M, o, h);
          return;
        }
      }
      if ((A.type === 'jump' || A.type === 'steal') && (shooting || h.act?.virtual) && !A.fouled && !M.pendF && strict > 0 && M.rules.fouls) {
        const t = this.tracker.hand[hb.hand];
        for (const k of [0, 1]) {
          const q = o.body.palm(k);
          if (palmGap(q, t.p) < .12 * sat(strict) && palmGap(q, b.s) > BR + .06) { A.fouled = true; M.pendF = {by: o, on: h, shot: true, t: .12}; return; }
        }
      }
    }
  }

  // ---------------------------------------------------------------- what everyone else can read from you
  // a raised ball looks like a shot to the players around you, so they close out, leave their feet or wait
  pretend(dt) {
    const {M, cur: h, hands: hb} = this, s = M.ball.s, eye = this.eyes(eyeA).y, A = h.act;
    const rising = hb.holding && M.ball.holder === h && M.phase === 'live' && h.rim < 10 && s.y > eye - .25 && (s.y > eye || this.ballV.y > .4);
    if (rising && !A) h.act = {type: h.rim < 2.4 ? 'layup' : 'shot', kind: 'jump', virtual: true, human: true, t: 0, tR: .35, T: .6, done: false};
    else if (A?.virtual) {
      A.t += dt;
      if (A.done ? A.t > A.doneAt + .3 : !rising) h.act = null;
    }
  }

  // moving the dribble to the other hand is a move a defender can fall for
  crossover() {
    const {M, cur: h, hands: hb} = this;
    if (hb.state !== 'dribble' || M.ball.holder !== h) { this.dhand = null; return; }
    if (this.dhand !== null && hb.hand !== this.dhand) {
      const yaw = this.heading(), side = hb.hand ? 1 : -1;
      h.burst = {x: -Math.cos(yaw) * side * 2.6, z: Math.sin(yaw) * side * 2.6};
      M.onMove(h, 'cross');
      h.burst = null;
    }
    this.dhand = hb.hand;
  }

  // a hand up asks for the ball; with the ball, a free hand up calls the play
  gestures() {
    const {M, cur: h, hands: hb} = this, eye = this.eyes(eyeA).y, mine = M.ball.holder === h;
    let free = null, up = false;
    for (const t of this.tracker.hand) if (t.on && t.p.y > eye + .05) {
      up = true;
      if (!(hb.holding && (hb.state === 'held2' || t.i === hb.hand))) free = t;
    }
    h.hup = up ? .15 : 0;
    h.wantBall = !mine && (!!free || M.time - this.calledAt < 1.5) && M.poss === h.team;
    const yaw = this.heading();
    h.posting = mine && h.rim < 5 && (Math.sin(yaw) * (h.side * HX - h.x) - Math.cos(yaw) * h.z) / (h.rim || 1) < -.3;
    if (!mine || !free || M.phase !== 'live') { this.raisedAt = 0; return; }
    this.raisedAt ||= M.time;
    if (M.time - this.raisedAt < .35 || M.time < this.signalAt) return;
    // open hand: come set a screen. fist: clear out. grip alone: post up
    const kind = free.held('grip') ? (free.held('trig') ? 'iso' : 'post') : 'pnr';
    this.signalAt = M.time + 3;
    M.coach[h.team].signal(h, kind);
  }

  // is it fair to throw it to you now
  ready(passer) {
    const h = this.cur;
    if (h.wantBall) return true;
    const yaw = this.heading(), dx = passer.x - h.x, dz = passer.z - h.z;
    return (Math.sin(yaw) * dx + Math.cos(yaw) * dz) / (Math.hypot(dx, dz) || 1) > .35;
  }

  // where a teammate should put the pass: a raised hand asks for it there, otherwise the chest. `secs` from now,
  // the stick says at once that you are stopping or turning, your own feet only as they do it
  catchPoint(out = {}, secs = 0) {
    const at = this.eyes(eyeA), yaw = this.heading();
    let up = null;
    for (const t of this.tracker.hand) if (t.on && t.p.y > at.y - .25 && (!up || t.p.y > up.y)) up = t.p;
    if (up) { out.x = up.x; out.y = up.y; out.z = up.z; }
    else { out.x = at.x + Math.sin(yaw) * .28; out.y = at.y - .4; out.z = at.z + Math.cos(yaw) * .28; }
    if (secs && this.remote) { out.x += this.cur.vx * secs; out.z += this.cur.vz * secs; }   // a friend's stick is not known here
    else if (secs) {
      const {head, rigv} = this.tracker;
      out.x += (head.v.x - rigv.x + this.goX) * secs + (this.vx - this.goX) / EASE;
      out.z += (head.v.z - rigv.z + this.goZ) * secs + (this.vz - this.goZ) / EASE;
    }
    return out;
  }

  // is either hand within grabbing distance of the ball
  reaching() {
    const s = this.M.ball.s;
    return !this.cur.sits && this.tracker.hand.some(t => t.on && gap(t.p, s) < .4);
  }

  // how much your real hand and body trouble this player's shot, 0..1
  contest(s) {
    const {M, cur: h} = this, dx = h.x - s.x, dz = h.z - s.z, d0 = Math.hypot(dx, dz);
    if (d0 > 3) return 0;
    // with the ball up, what counts is your hand near it; before that, a hand held high near the player
    const onBall = M.ball.holder === s || M.flt?.type === 'shot' && M.flt.by === s;
    let hand = 0;
    for (const t of this.tracker.hand) if (t.on)
      hand = Math.max(hand, onBall ? smooth(gap(t.p, M.ball.s), 1.3, .3) : sat((t.p.y - 1.5) / .7) * smooth(d0, 2.2, .8));
    const rx = s.side * HX - s.x, rz = -s.z, facing = (dx * rx + dz * rz) / ((d0 || 1) * (Math.hypot(rx, rz) || 1));
    const front = .34 + .66 * sat((facing + .55) / 1.3);
    return clamp((hand * .85 + smooth(d0, 1.9, .6) * .3) * front, 0, .97);
  }

  bumped(q, speed) {
    if (this.M.time < this.bumpAt || speed < .6) return;
    this.bumpAt = this.M.time + .4;
    for (const t of this.tracker.hand) t.feel('body', clamp(speed / 5, .2, 1));
  }

  palm(k, extra = 0) {
    const t = this.tracker.hand[k];
    return t.on ? [t.p.x + t.n.x * extra, t.p.y + t.n.y * extra, t.p.z + t.n.z * extra] : Body.prototype.palm.call(this.cur.body, k, extra);
  }

  // your player as others see it (and as the replay films it): captured legs, your head, your arms
  animate(dt) {
    const h = this.cur, b = h.body, an = h.an, T = this.tracker, c = Math.cos(h.yaw), s = Math.sin(h.yaw);
    if (an.mode !== 'mm') an.release();
    const lx = (c * h.vx - s * h.vz) / h.sc, lz = (s * h.vx + c * h.vz) / h.sc;
    for (let i = 0; i < 3; i++) { const t = .2 * (i + 1); h.traj[i * 2] = lx * t; h.traj[i * 2 + 1] = lz * t; h.traj[6 + i * 2] = 0; h.traj[7 + i * 2] = 1; }
    const has = h.hasBall, low = h.it.stance === 2, sp = h.speed;
    an.match(dt, h.traj, has ? 'ball' : low ? 'def' : sp < .25 ? 'idle' : 'off', has ? (h.hand ? 1 : -1) : 0, sp / h.sc);
    an.advance(dt);
    b.x = h.x; b.z = h.z; b.y = h.y; b.yaw = h.yaw;
    b.fk(an);
    const at = this.eyes(eyeA);
    fwd.set(0, 0, -1).applyQuaternion(T.head.q);
    const look = T.head.stand ? fwd : fwd.set(Math.sin(h.yaw), 0, Math.cos(h.yaw));
    b.headLook(dt, [at.x + look.x * 3, at.y + look.y * 3, at.z + look.z * 3]);
    b.plant(dt, an.con, h.y < .02);
    for (const k of [0, 1]) {
      const t = T.hand[k];
      if (!t.on) continue;
      b.palmOn(k, b.toLocal([t.p.x, t.p.y, t.p.z]), b.dirLocal([t.n.x, t.n.y, t.n.z]), b.dirLocal([t.f.x, t.f.y, t.f.z]), h.pole(k), 1, 0);
      b.grip(k, this.hands.holding && (this.hands.state === 'held2' || this.hands.hand === k) ? 'ball' : t.curl > .5 ? 'fist' : 'splay');
    }
    b.finish(dt);
  }

  // An arm not learnt yet is mentioned once, at a stoppage. Free throws of your own that come first teach it anyway.
  hint() {
    const {M} = this, ui = this.app.ui;
    if (this.hinting && M.phase === 'live') { this.hinting = false; if (ui?.world) ui.world.ticker.left = 0; }   // never over live play
    if (this.told || this.remote || M.practice || this.calibrated) return;
    if (M.phase === 'ft' && M.ft.h === this.cur) this.told = true;
    else if (M.pt > .6 /* after the referee's call */ && (M.phase === 'dead' || M.phase === 'brk') /* a throw-in is over too soon to read it */) {
      this.told = this.hinting = true;
      ui?.toast('Teach the game your shot: Practice, or your first free throws', 5000);
    }
  }

  // ---------------------------------------------------------------- your job right now, shown on the floor
  cue() {
    const {M, cur: h} = this, f = M.flt, H = M.ball.holder, coach = M.coach[h.team], job = this.job;
    const say = (key, text, spot = null, mark = null) => { job.key = key; job.text = text; job.spot = spot; job.mark = mark; };
    if (M.practice) return;
    if (M.phase === 'tip') return say('jump', M.tip?.c[h.team] === h ? 'Jump and tap it' : 'Get ready');
    if (M.phase === 'ft') {
      const c = this.learn, listening = c && this.hands.calib === c;
      if (M.ft.h !== h) return say('boxout', 'Keep them off the ball');
      return say(`ft${listening ? c.n : ''}`, !listening ? 'Free throw' : c.n ? 'Learning your shot. Same again' : this.howToShoot);
    }
    const man = coach.manOf(h);
    if (M.phase === 'inb') {
      if (M.inb.by === h) return say('inbound', 'Pass it in');
      return M.inb.team === h.team ? say('open', 'Get open') : say('guard', 'Find who you guard', null, man);
    }
    if (M.phase !== 'live') return say('', '');
    if (M.mustClear && M.poss === h.team && (H === h || H?.team === h.team)) return say('clear', H === h ? 'Take it behind the 3-point line' : 'Get behind the 3-point line', coach.at(8.6, clamp(h.z, -3.5, 3.5)));
    if (H === h) return say('ball', M.sc < 6 ? 'Shoot now!' : 'Pass, dribble or shoot');
    if (f?.type === 'shot' && !f.done)
      return f.by.team === h.team ? say('board', 'Grab the miss', [h.side * (HX - 1.4), h.z > 0 ? 1.2 : -1.2]) : say('boxout', 'Keep them off the ball', null, man);
    if (f?.type === 'pass' && f.to === h) return say('catch', 'Catch it');
    if (M.poss === h.team) {
      const p = coach.play;
      if (p?.scr === h && H) return say('screen', 'Stand here as a wall', coach.screenSpot(H));
      if (p?.k === 'post' && p.big === h) return say('post', 'Get close to the hoop', coach.at(2.3, p.zs * 2.9));
      return say('space', 'Wait here for a pass', h.ai.spot ? coach.spot(h.ai.spot) : null);
    }
    if (man === H) return say('onball', `Guard ${man.p.last}`, null, man);
    if (H && H.rim < 4.5 && !M.on[h.team].some(q => q !== h && q.rim < h.rim - .5)) return say('help', 'Guard the hoop', [lerp(H.side * HX, H.x, .35), H.z * .35]);
    return say('guard', man ? `Stay with ${man.p.last}` : 'Guard', null, man);
  }

  ring(scene) {
    let m = scene.getObjectByName('seat-cue');
    if (!m) {
      m = new THREE.Mesh(new THREE.RingGeometry(.36, .44, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({transparent: true, opacity: .7, depthWrite: false, toneMapped: false}));
      m.name = 'seat-cue';
      scene.add(m);
    }
    m.visible = false;
    return m;
  }

  paint() {
    const m = this.mark, j = this.job;
    if (!m || this.remote) return;
    m.visible = this.set.cues && this.M.phase === 'live' && !!(j.spot || j.mark);
    if (!m.visible) return;
    m.position.set(j.mark ? j.mark.x : j.spot[0], .02, j.mark ? j.mark.z : j.spot[1]);
    m.material.color.copy(j.mark ? MARK.man : MARK.spot);
  }

  // ---------------------------------------------------------------- what the match asks of a player at the controls
  onSetup() { this.ref.reset(); this.wait = this.chase = this.regiveAt = 0; this.had = false; this.tap = this.auto = null; }
  onTake(h) { if (h !== this.cur) this.ref.reset(); }
  onPass() {}
  onPoss() { this.ref.reset(); }
  tipJump() { return false; }
  wantInb() { return false; }
  wantFT() { return false; }
}
