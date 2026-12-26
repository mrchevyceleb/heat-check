// A body worked out from a head and two hands: yours seen from inside (FirstBody: no head drawn, but the shadow has
// one), and other people's in a networked game (Avatar). Hands close on the ball that is really there.
import * as THREE from 'three';
import { Body, R_BALL } from '../../rig.js';
import { J } from '../../motion.js';
import { Face } from '../../face.js';
import { measureHand, touchCurl } from './fingers.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (dt, tau) => 1 - Math.exp(-dt / tau);
const a3 = v => [v.x, v.y, v.z];
const FLIP = new THREE.Quaternion(0, 1, 0, 0), UP = V().set(0, 1, 0);          // a headset looks down -z, a body down +z

// finger curl per pose, thumb to pinky, then spread
const POSE = {
  rest: [[.18, .2, .25, .31, .36], 0], fist: [[.9, 1.35, 1.4, 1.45, 1.45], -.06], point: [[.8, 0, 1.35, 1.4, 1.4], 0],
  splay: [[-.1, -.04, -.03, -.03, -.02], .2], follow: [[.3, .5, .6, .62, .55], .04], drib: [[.1, .12, .14, .18, .22], .13],
  ready: [[.02, .08, .12, .16, .22], .14], ball: [[.2, .3, .32, .34, .36], .16],
};
const qS = Q(), qR = Q(), qJ = Q(), P = V(), S0 = V(), C = V(), W = V(), T = V(), tmp = V(), handQ = Q(), yawQ = new Float32Array(4);
// the elbow search's own: shoulder, towards the wrist, the two ways round that line, a trial, the forearm and the hand
const eA = V(), eD = V(), eP = V(), eQ = V(), ePole = V(), eE = V(), eF = V(), eN = V(), eC = V(), eFing = V(), eM = new THREE.Matrix4(), eBind = Q(), eFore = Q(), eHand = Q(), eRel = Q();

class Posed {
  // kit: { team, home }, or { gfx }: an athlete already in the scene (the match's), posed from here instead of
  // building a second one. Its owner still adds it, hides it and disposes of it.
  constructor(app, player, kit, mode) {
    this.app = app; this.lent = !!kit.gfx;
    const g = this.g = kit.gfx ?? app.core.athlete.vr.make(player, kit.team, kit.home ?? true, { mode });
    // kit.stance [clip, seconds]: the pose the body starts from (the creator stands tall, a game stands ready)
    const rig = app.core.rig, db = app.core.db, [from, when] = kit.stance ?? ['102_22', .4], q = new Float32Array(88), pel = new Float32Array(3);
    db.sample(db.clips[from].s + when * db.fps, false, q, pel);
    this.body = new Body(rig, g.scale);
    if (g.v?.morph?.build) this.body.wide = g.v.morph.build.wide;
    this.anim = { q, pel: [0, pel[1], 0] };
    this.body.fk(this.anim);
    const head = this.head = rig.ix.head, at = this.body.pos(head);
    this.stand = { pel: pel[1], head: at[1], headZ: at[2], foot: rig.side.map(S => this.body.pos(S.foot)) };
    this.spine1 = rig.ix.spine_01; this.spine3 = rig.ix.spine_03; this.pelvis = rig.ix.pelvis;
    if (this.lent && mode === 'fp') g.closeUp(true);      // your own body on the match's athlete
    this.hand =rig.side.map((_, k) => measureHand(g.hands ?? g.skin, rig, k, R_BALL / g.scale));
    this.feet = [0, 1].map(() => ({ x: 0, z: 0, yaw: 0, u: -1, fx: 0, fz: 0, dur: .3 }));
    this.nudge = [V(), V()]; this.swivel = [0, 0]; this.roll = [0, 0]; this.want = [{ x: 0, z: 0 }, { x: 0, z: 0 }]; this.err = [0, 0];
    this.yaw = null; this.t = 0; this.vx = this.vz = 0; this.work = 0; this.freed = 0; this.had = false;
    this.ball = V(); this.lift = 0;
    if (this.lent) g.driver = this.body; else app.scene.add(g.group);
  }

  // tracker: { head {p, q, v}, hand [2] }; jump: feet off the floor; eye: standing eye height above the floor
  solve(dt, tracker, handball, jump, eye) {
    const body = this.body, head = tracker.head, g = this.g;
    this.vx += (head.v.x - this.vx) * ease(dt, .08); this.vz += (head.v.z - this.vz) * ease(dt, .08);
    const speed = Math.hypot(this.vx, this.vz);
    const holding = !!handball?.holding;
    if (this.had && !holding && handball.state === 'free') this.freed = .9;
    this.had = holding; this.freed -= dt;
    if (handball?.ball) this.ball.copy(handball.ball.s); else this.ball.set(0, -9, 0);

    this.torso(dt, tracker, speed, jump, eye);
    for (const k of [0, 1]) this.arm(dt, k, tracker, handball, holding);
    this.legs(dt, speed);
    body.finish(dt);
    this.work = Math.min(1, this.work + dt * (speed * .0016 + .0005));
    g.u.uSweat.value = .15 + .65 * this.work;
    g.update(body);
  }

  // hips under you, chest after your eyes: crouching bends the knees and tips the back, looking down does not
  torso(dt, tracker, speed, jump, eye) {
    const { body, stand, g } = this, head = tracker.head, q = head.q;
    const fwd = tmp.set(0, 0, -1).applyQuaternion(q), up = T.set(0, 1, 0).applyQuaternion(q);
    const headYaw = Math.atan2(fwd.x - up.x * fwd.y, fwd.z - up.z * fwd.y), down = clamp(-fwd.y, 0, 1);
    let want = headYaw;
    const [a, b] = tracker.hand;
    if (a.on && b.on) {
      const x = (a.p.x + b.p.x) / 2 - head.p.x, z = (a.p.z + b.p.z) / 2 - head.p.z;
      if (Math.hypot(x, z) > .2) want += clamp(wrap(Math.atan2(x, z) - headYaw), -1, 1) * .35;
    }
    if (this.yaw === null) this.yaw = want;
    const diff = wrap(want - this.yaw), dead = speed > .6 ? .1 : .6, over = Math.abs(diff) > dead ? diff - Math.sign(diff) * dead : 0;
    this.yaw += over * ease(dt, .09) + (diff - over) * ease(dt, speed > .6 ? .15 : 1.1);
    const left = wrap(want - this.yaw);
    if (Math.abs(left) > 1.3) this.yaw = want - Math.sign(left) * 1.3;

    const k = body.scale = clamp((eye - .08) / stand.head, g.scale * .8, g.scale * 1.2);
    const neck = W.set(0, -.075, .09).multiplyScalar(k).applyQuaternion(q).add(head.p);
    const bend = clamp(stand.head - (neck.y - jump) / k, -.05, .8), back = Math.min(.34, Math.max(0, bend) * .62);
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), set = (.02 + .07 * down) * k;
    body.yaw = this.yaw; body.y = jump;
    body.x = neck.x - s * ((stand.headZ + back) * k + set); body.z = neck.z - c * ((stand.headZ + back) * k + set);
    this.bend = Math.max(0, bend); this.jump = jump;

    this.anim.pel[1] = Math.max(stand.pel * .48, stand.pel - bend * .62);
    body.fk(this.anim);
    const turn = clamp(wrap(headYaw - this.yaw), -1.1, 1.1);
    body.spine(turn * .4, 0, 0);
    const to = body.toLocal([neck.x - s * set, neck.y, neck.z - c * set]);
    let lean = 0;
    for (let i = 0; i < 2; i++) {
      const o = body.pos(this.spine1), h = body.pos(this.head), vy = h[1] - o[1], ty = to[1] - o[1];
      const pitch = clamp(lean + Math.atan2(to[2] - o[2], ty) - Math.atan2(h[2] - o[2], vy), -.3, 1.15) - lean;
      const roll = clamp(Math.atan2(h[0] - o[0], vy) - Math.atan2(to[0] - o[0], ty), -.3, .3);
      body.spine(0, pitch, roll); lean += pitch;
    }
    const h = body.pos(this.head), gp = body.gp;
    tmp.set(to[0] - h[0], to[1] - h[1], to[2] - h[2]).clampLength(0, .25);
    for (const j of body.rig.core) { gp[j * 3] += tmp.x; gp[j * 3 + 1] += tmp.y; gp[j * 3 + 2] += tmp.z; }
    this.neck(q, turn);
  }

  // Where the elbow goes: its natural place, swung round the line from shoulder to wrist to where the wrist's bend and
  // the forearm's roll are ones a person can do. What still is not, the drawn hand gives up (hq is turned back).
  elbow(dt, k, wrist, pole, hq) {
    const body = this.body, S = body.rig.side[k], A = eA.fromArray(body.pos(S.arm)), dh = eD.fromArray(wrist).sub(A);
    const d = clamp(dh.length(), .12, (S.la + S.lb) * .997);
    dh.normalize();
    eP.fromArray(pole).addScaledVector(dh, -eC.fromArray(pole).dot(dh)).normalize(); eQ.crossVectors(dh, eP);
    const ca = clamp((S.la * S.la + d * d - S.lb * S.lb) / (2 * S.la * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    eHand.fromArray(hq); eFing.fromArray(S.d).applyQuaternion(eHand); eBind.fromArray(S.qF).invert();
    // the arm with the elbow swung by a: the same construction as Body.armIK
    const trial = a => {
      ePole.copy(eP).multiplyScalar(Math.cos(a)).addScaledVector(eQ, Math.sin(a));
      eE.copy(A).addScaledVector(dh, ca * S.la).addScaledVector(ePole, sa * S.la);
      eF.copy(A).addScaledVector(dh, d).sub(eE).normalize();
      eN.crossVectors(ePole, dh).addScaledVector(eF, -eC.crossVectors(ePole, dh).dot(eF)).normalize();
      eFore.setFromRotationMatrix(eM.makeBasis(eF, eN, eC.crossVectors(eF, eN))).multiply(eBind);
    };
    const roll = () => {
      eRel.copy(eFore).invert().multiply(eHand);
      return wrap(2 * Math.atan2(eRel.x * S.f[0] + eRel.y * S.f[1] + eRel.z * S.f[2], eRel.w));
    };
    const over = (x, most) => Math.max(0, x - most) ** 2;
    // torso & hip clearance scaled to this character's actual build (chest/waist/hip + big morph + arm thickness)
    const B = this.g.v?.morph?.build, big = this.g.v?.morph?.big ?? 0;
    const bulk = B ? Math.max(B.chest, B.waist) : 1, hipW = B ? Math.max(B.hip, B.waist) : 1, armR = .038 * (B?.arm ?? 1);
    const pel = body.pos(this.pelvis), sp3 = body.pos(this.spine3);
    const wLat = .175 * bulk + .028 * big + armR, wHip = .155 * hipW + .024 * big + armR;
    const wFwd = .125 * bulk + .032 * big + armR, wBack = .078 * bulk + .020 * big + armR;
    const torsoPen = (px, py, pz) => {
      if (py > A.y + .02 || py < pel[1] - .18) return 0;
      const u = clamp((py - pel[1]) / Math.max(.15, A.y - pel[1]), 0, 1);
      const cx = lerp(pel[0], sp3[0], u), cz = lerp(pel[2], sp3[2], u) + .02;
      const rx = lerp(wHip, wLat, u), rz = pz >= cz ? wFwd : wBack;
      const e = Math.hypot((px - cx) / rx, (pz - cz) / rz);
      return e < 1 ? (1 - e) * (1 - e) : 0;
    };
    const Wx = A.x + dh.x * d, Wy = A.y + dh.y * d, Wz = A.z + dh.z * d;
    // anatomical medial wall: elbows stay out near/outside the shoulder line unless the hand actually reaches across the body
    const across = clamp(-Wx * S.sg / .28, 0, 1), minOut = lerp(Math.max(A.x * S.sg * .95, wLat * .92), .04, across);
    let best = 0, low = Infinity;
    for (let i = -8; i <= 8; i++) {
      const a = i * .26;
      trial(a);
      const bend = eF.angleTo(eFing), turn = Math.abs(roll());
      const pen = torsoPen(eE.x, eE.y, eE.z) * 180
        + torsoPen(lerp(A.x, eE.x, .55), lerp(A.y, eE.y, .55), lerp(A.z, eE.z, .55)) * 150
        + torsoPen(lerp(eE.x, Wx, .45), lerp(eE.y, Wy, .45), lerp(eE.z, Wz, .45)) * 110
        + 65 * over(minOut - eE.x * S.sg, 0);
      const cost = 6 * over(bend, .9) + 3 * over(turn, 1.3) + .15 * bend * bend + .05 * turn * turn + .3 * a * a + .4 * (a - this.swivel[k]) ** 2
        + 8 * over(eE.y - A.y, .02) + pen;      // not above the shoulder, not pinching inward or through chest, ribs or hips
      if (cost < low) { low = cost; best = a; }
    }
    this.swivel[k] += (best - this.swivel[k]) * ease(dt, .06);
    trial(this.swivel[k]);
    const bend = eF.angleTo(eFing);
    if (bend > 1.45) eHand.premultiply(qJ.setFromAxisAngle(eC.crossVectors(eFing, eF).normalize(), bend - 1.45));
    let turn = roll();
    // followed through half a turn and on, so it never flips to the other way round
    if (turn - this.roll[k] > Math.PI) turn -= 2 * Math.PI; else if (this.roll[k] - turn > Math.PI) turn += 2 * Math.PI;
    this.roll[k] = clamp(turn, -3.6, 3.6);
    const beyond = turn - clamp(turn, -2.2, 2.2);
    if (beyond) eHand.premultiply(qJ.setFromAxisAngle(eF, -beyond));
    eHand.toArray(hq);
    return a3(ePole);
  }

  arm(dt, k, tracker, handball, holding) {
    const body = this.body, S = body.rig.side[k], H = this.hand[k], t = tracker.hand[k];
    if (!t.on) { this.fingers(dt, k, POSE.rest, null); return; }
    const held = holding && handball.h[k].in, R = R_BALL;
    const hq = body.handQuat(k, body.dirLocal(a3(t.f)), body.dirLocal(a3(t.n)));

    // where the skin of the palm belongs; if the ball is there, the drawn hand gives way or closes the last gap
    T.copy(t.p).addScaledVector(t.n, .0045).addScaledVector(t.f, .015);
    const gap = tmp.copy(this.ball).sub(T).length() - R;
    if (gap > -.07 && (gap < 0 || held && gap < .08)) tmp.multiplyScalar(gap / (gap + R)); else tmp.set(0, 0, 0);
    this.nudge[k].lerp(tmp, ease(dt, gap < 0 ? .008 : .04));
    T.add(this.nudge[k]);

    const at = body.toLocal(a3(T));
    handQ.fromArray(hq);
    T.fromArray(at).sub(S0.copy(H.palm).applyQuaternion(handQ));
    // the shoulder goes with a long reach
    const gp = body.gp, shoulder = P.fromArray(body.pos(S.arm)), reach = tmp.copy(T).sub(shoulder), over = reach.length() - (S.la + S.lb) * .985;
    if (over > 0) {
      reach.setLength(Math.min(over, .09));
      for (const b of [S.arm, S.fore, S.hand]) { gp[b * 3] += reach.x; gp[b * 3 + 1] += reach.y; gp[b * 3 + 2] += reach.z; }
    }
    // elbow down and back; in front, under the hand, as the hand goes up; wider on broader builds; never pulled inward when palms tilt up
    const raise = clamp((T.y - shoulder.y + .1) / .45, 0, 1), r = body.dirLocal(a3(t.r)), side = k ? .35 : -.35;
    const bulkOut = Math.max(0, (this.g.v?.morph?.build?.chest ?? 1) - 1) * .8;
    const outX = Math.max(.48 + bulkOut, .5 + bulkOut + r[0] * side * S.sg);
    const pole = [S.sg * outX, lerp(-1, -.8, raise) + r[1] * side, lerp(-.5, .8, raise) + r[2] * side];
    body.armIK(k, a3(T), this.elbow(dt, k, a3(T), pole, hq), 1, hq);
    handQ.fromArray(hq);
    // past full reach the forearm gives a little: your hand is never left behind
    const h = body.pos(S.hand), ex = T.x - h[0], ey = T.y - h[1], ez = T.z - h[2];
    for (const [b, f] of [[S.hand, 1], [S.fore, .5]]) { gp[b * 3] += ex * f; gp[b * 3 + 1] += ey * f; gp[b * 3 + 2] += ez * f; }

    // the ball in the hand's own frame
    const cl = body.toLocal(a3(this.ball));
    C.set(cl[0] - T.x, cl[1] - T.y, cl[2] - T.z).applyQuaternion(qS.copy(handQ).invert());
    const radius = R / body.scale, near = C.distanceTo(H.palm) - radius < .1;

    let pose;
    if (held) pose = POSE.ball;
    else if (near) pose = handball.state === 'dribble' ? POSE.drib : POSE.ready;
    else if (t.src === 'hand') pose = this.tracked(t);
    else if (this.freed > 0 && t.p.y > tracker.head.p.y - .25) pose = POSE.follow;
    else if (t.grip > .6 && t.trig < .2) pose = POSE.point;
    else if (t.grip < .3 && t.trig < .3 && t.p.y > tracker.head.p.y - .1) pose = POSE.splay;
    else pose = this.squeeze(t);
    this.fingers(dt, k, pose, near ? radius : null, held);
  }

  // controller: the index finger follows the trigger, the rest follow the grip
  squeeze(t) {
    const out = this.sq ??= [[0, 0, 0, 0, 0], 0];
    for (let f = 0; f < 5; f++) out[0][f] = lerp(POSE.rest[0][f], POSE.fist[0][f], f === 0 ? Math.max(t.grip, t.trig) * .7 : f === 1 ? t.trig : t.grip);
    out[1] = 0;
    return out;
  }

  // real fingers: the angle each one makes with the palm
  tracked(t) {
    const out = this.tr ??= [[0, 0, 0, 0, 0], .02];
    for (let f = 0; f < 5; f++) {
      const s = t.fingers[f], y = s[4] - s[1], z = s[5] - s[2];
      out[0][f] = f ? clamp(Math.atan2(-y, -z) / 1.7, -.2, 1.45) : clamp(.15 + t.curl * .7, 0, 1);
    }
    return out;
  }

  fingers(dt, k, [curl, spread], radius, wrap_ = false) {
    const body = this.body, H = this.hand[k], now = body.curl[k];
    const sp = body.spread[k] += (spread - body.spread[k]) * ease(dt, .05);
    body.tspread[k] = sp;
    for (let f = 0; f < 5; f++) {
      const limit = radius ? touchCurl(H, f, sp, C, radius) : null;
      const want = limit === null ? curl[f] : wrap_ ? limit : Math.min(curl[f], limit);
      let c = now[f] + (want - now[f]) * ease(dt, .03);
      if (limit !== null) c = Math.min(c, limit);      // never through the leather
      now[f] = body.tcurl[k][f] = c;
    }
  }

  // feet stay where they land and step when you have left them behind
  legs(dt, speed) {
    const { body, feet, stand } = this, jump = this.jump, k = body.scale, air = jump > .03;
    const want = this.want, err = this.err;
    for (let i = 0; i < 2; i++) {
      const n = stand.foot[i], w = body.toWorld([body.rig.side[i].sg * Math.max(Math.abs(n[0]), .14 + this.bend * .14), 0, n[2]]);
      want[i].x = w[0] + this.vx * .09; want[i].z = w[2] + this.vz * .09; err[i] = Math.hypot(want[i].x - feet[i].x, want[i].z - feet[i].z);
    }
    const first = err[0] > err[1] ? 0 : 1;
    for (const i of [first, 1 - first]) {
      const F = feet[i], o = feet[1 - i];
      if (air || err[i] > 1.1 || !this.walked) { F.x = want[i].x; F.z = want[i].z; F.yaw = this.yaw; F.u = -1; }
      else if (F.u < 0) {
        const free = o.u < 0 || speed > 2.2 && o.u > .55;
        if (free && (err[i] > (speed > .3 ? .2 : .13) || Math.abs(wrap(this.yaw - F.yaw)) > .7) || err[i] > .55) {
          F.fx = F.x; F.fz = F.z; F.u = 0; F.dur = clamp(.34 - speed * .04, .16, .34);
        }
      }
    }
    this.walked = true;
    feet.forEach((F, i) => {
      const S = body.rig.side[i];
      let x = F.x, z = F.z, up = air ? .03 : 0;
      if (F.u >= 0) {
        F.u = Math.min(1, F.u + dt / F.dur);
        const lead = F.dur * (1 - F.u) * .9, s = F.u * F.u * (3 - 2 * F.u);
        const tx = want[i].x + this.vx * lead, tz = want[i].z + this.vz * lead;
        x = F.fx + (tx - F.fx) * s; z = F.fz + (tz - F.fz) * s;
        up = Math.sin(Math.PI * F.u) * (.04 + Math.min(speed, 4) * .03);
        F.yaw += wrap(this.yaw - F.yaw) * ease(dt, .06);
        if (F.u === 1) { F.x = tx; F.z = tz; F.u = -1; }
      }
      const to = body.toLocal([x, jump, z]);
      body.legIK(i, [to[0], stand.foot[i][1] + up / k, to[2]]);
      qJ.setFromAxisAngle(tmp.set(0, 1, 0), wrap(F.yaw - this.yaw)).toArray(yawQ);
      body.swivel(S, yawQ);
    });
  }

  set visible(v) { this.g.group.visible = v; }
  get visible() { return this.g.group.visible; }

  dispose() {
    if (this.lent) { this.g.driver = null; if (this.g.close) this.g.closeUp(false); return; }
    this.app.scene.remove(this.g.group); this.g.dispose();
  }
}

export class FirstBody extends Posed {
  constructor(app, player, kit = {}) { super(app, player, kit, 'fp'); }

  update(tracker, handball) {
    const dt = clamp(tracker.t - this.t, 1 / 240, .05); this.t = tracker.t;
    const jump = this.app.play?.user?.jumpY ?? 0, stand = tracker.head.stand;
    this.solve(dt, tracker, handball, jump, stand ? stand + this.app.rig.position.y - jump : this.stand.head * this.g.scale + .08);
  }

  // only the shadow has a head: it just follows your turn
  neck(q, turn) { qJ.setFromAxisAngle(UP, turn * .5).toArray(yawQ); this.body.turn(J.neck, yawQ); }
}

export class Avatar extends Posed {
  // mode 'hero' for a close-up: full detail and no far versions
  constructor(app, player, kit = {}, mode = 'match') {
    super(app, player, kit, mode);
    const hand = () => ({ on: false, src: 'controller', p: V(), q: Q(), f: V(), n: V(), r: V(), curl: 0, grip: 0, trig: 0 });
    this.tracker = { head: { p: V(), q: Q(), v: V() }, hand: [hand(), hand()] };
    const held = [{ in: false }, { in: false }];
    this.handball = { ball: null, state: 'free', h: held, get holding() { return held[0].in || held[1].in; } };
    this.face = new Face(player.look?.seed ?? player.num ?? 1);
    this.last = performance.now(); this.gaze = [0, 0, 0];
    if (!this.lent && this.g.proxy) { this.g.proxy.boundingSphere = new THREE.Sphere(V(), 1.5); this.g.proxy.frustumCulled = true; }
  }

  // head {p, q}, hands [{on, p, q, curl, grip, trig}] in court space, root {y}, vel [x, y, z]
  pose({ head, hands, root, vel }) {
    const now = performance.now(), dt = clamp((now - this.last) / 1000, 1 / 240, .05); this.last = now;
    const T = this.tracker, ball = this.handball.ball = this.app.play?.M.ball;
    T.head.p.fromArray(head.p); T.head.q.fromArray(head.q); T.head.v.set(vel?.[0] ?? 0, 0, vel?.[2] ?? 0);
    T.hand.forEach((t, k) => {
      const a = hands[k];
      t.on = a.on; t.p.fromArray(a.p); t.q.fromArray(a.q); t.curl = a.curl; t.grip = a.grip; t.trig = a.trig;
      t.f.set(0, 0, -1).applyQuaternion(t.q); t.n.set(0, -1, 0).applyQuaternion(t.q); t.r.set(1, 0, 0).applyQuaternion(t.q);
      // they have the ball if it sits where their palm would hold it
      this.handball.h[k].in = !!ball && a.on && tmp.copy(t.p).addScaledVector(t.n, R_BALL + .004).addScaledVector(t.f, .015).distanceTo(ball.s) < .08;
    });
    if (!this.lent) this.g.proxy?.boundingSphere.center.set(head.p[0], 1, head.p[2]);
    this.solve(dt, T, this.handball, root?.y ?? 0, this.stand.head * this.g.scale + .08);
    this.app.head.toArray(this.gaze);
    this.face.update(dt, this.g, null, this.gaze);
  }

  neck(q) {
    const body = this.body, gq = body.gq, chest = body.rig.ix.spine_03, neck = body.rig.ix.neck_01;
    qR.setFromAxisAngle(UP, -body.yaw).multiply(q).multiply(FLIP);
    qR.toArray(gq, this.head * 4);
    qS.fromArray(gq, chest * 4).slerp(qR, .5).toArray(gq, neck * 4);
  }

  remove() { this.dispose(); }
}
