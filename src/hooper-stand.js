// What a body does while the game asks nothing of it, and the footwork no capture here has: standing alive, the triple
// threat, a defender's live hands, arms coming down after a shot and the short steps of a close-out. Overlays on the
// captured pose, laid on before the feet are planted. Its chance is its own (roll), so none of it moves the game's dice.
// Mixed into Hooper.
import { clamp, sat, lerp, smooth, damp, wrap, PI } from './math.js';
import { HX } from './court.js';
import { move } from './hooper-social.js';

const F = [0, 0, 0], V = [0, 0, 0], D = [0, 0, 0], L0 = [0, 0, 0], L1 = [0, 0, 0];
const side = k => k ? -1 : 1; // hand or foot 0 is the left, +x
const pair = f => [f(1), f(-1)];
const READY = pair(s => [s * .55, -.6, -.6]), OUT = pair(s => [s, -.15, -.5]), DOWN = pair(s => [s * .6, -.7, -.35]), UNDER = pair(s => [s * .3, -.95, -.2]), LANE = pair(s => [s * .7, -.7, -.15]), BAR = pair(s => [s, -.3, -.1]), KNEE = pair(s => [s * .3, 0, 1]);
const MOVES = ['jab', 'rip', 'jab', 'look'], HELD = { sway: .8, jab: .62, rip: .8, look: .65 };
// what arms that have nothing to do get up to, by the moment: 'hang' is whatever the standing take does with them
const IDLE = { live: ['hang', 'ready', 'hang'], tip: ['hang', 'ready', 'knees', 'hang'], stop: ['hips', 'knees', 'hang', 'hips', 'shake', 'hang'] };

const ANGLES = new WeakMap(); // a hand's angle never changes with the pose: worked out once per skeleton
const angles = b => ANGLES.get(b.rig) || ANGLES.set(b.rig, pair(s => {
  const h = (d, n) => b.handQuat(s > 0 ? 0 : 1, d, n);
  return { hip: h([-s * .15, -.35, .9], [-s, 0, 0]), near: h([s * .45, .35, .75], [0, .3, 1]), far: h([s * .45, .55, .75], [0, 0, 1]), up: h([0, .98, .15], [0, .1, 1]), wide: h([s * .6, .1, .75], [0, 0, 1]), shot: h([-s * .05, -.42, .9], [0, -.9, -.42]), bar: h([-s * .6, .45, .65], [0, -.2, 1]) };
})).get(b.rig);

export const stand = {
  standInit() { this.off = [0, 0, 0, 0]; this.aim = [[0, 0, 0], [0, 0, 0]]; this.tg = [0, 0, 0]; this.eye = [0, 0, 0]; this.over = [0, 0, 0, 0, 0, 0, 0]; this.standReset(); },
  standReset() { this.off.fill(0); this.over.fill(0); this.tt = this.biz = null; this.byaw = this.yaw || 0; this.lag = this.turnT = this.turnW = 0; this.closed = false; this.stillW = this.chopW = this.chopT = this.chopPh = this.hunch = this.hunchT = this.bent = this.bentT = this.ttW = 0; this.footT = 1; },
  roll() { const s = this.dice = ((this.dice ?? (this.p.look.seed || 1) % 9973 + 1) * 48271) % 2147483647; return s / 2147483647; },
  // standing, the drawn body comes round no faster than its feet can step round with it (plant keeps both down, so they
  // go one at a time); anything else takes the heading at once
  heading(dt) {
    const still = this.speed < .35 && !this.act && !this.hasBall && this.y < .02 && !this.body.far;
    if (!still) { this.turnT = 0; this.lag -= clamp(this.lag, -18 * dt, 18 * dt); return this.byaw = wrap(this.yaw + this.lag); } // only what a standing turn still owes
    const d = wrap(this.yaw - this.byaw);
    this.turnT = Math.abs(d) > .08 ? .45/* the last step lands after the body has arrived */ : this.turnT - dt;
    this.byaw = wrap(this.byaw + clamp(d, -4 * dt, 4 * dt));
    this.lag = wrap(this.byaw - this.yaw);
    return this.byaw;
  },
  // re-set foot k to (x, z) away from where the pose has it, with a step
  foot(k, x, z) {
    const o = this.off, dx = x - o[k * 2], dz = z - o[k * 2 + 1];
    if (!dx && !dz) return;
    o[k * 2] = x; o[k * 2 + 1] = z;
    const c = Math.cos(this.yaw) * this.sc, s = Math.sin(this.yaw) * this.sc;
    this.body.restep(k, c * dx + s * dz, c * dz - s * dx);
  },
  feet() { const b = this.body, o = this.off; for (let k = 0; k < 2; k++) if (o[k * 2] || o[k * 2 + 1]) { const a = b.pos(b.rig.side[k].foot, F); a[0] += o[k * 2]; a[2] += o[k * 2 + 1]; b.legIK(k, a); } },

  // the hips move and the shoes stay where they were, or go where a step has put them (o): one solve a leg for both
  weight(x, y, z, o) { const b = this.body, S = b.rig.side, a = b.pos(S[0].foot, L0), c = b.pos(S[1].foot, L1); if (o) { a[0] += o[0]; a[2] += o[1]; c[0] += o[2]; c[2] += o[3]; } move(b, x, y, z); b.legIK(0, a); b.legIK(1, c); },

  // where a hand rests on its own thigh, just above the knee, wherever the legs have got to
  onThigh(k, a) { const b = this.body, S = b.rig.side[k], n = b.pos(S.calf, L0), h = b.pos(S.thigh, L1); for (let i = 0; i < 3; i++) a[i] = lerp(n[i], h[i], .2); a[1] += .09; a[2] += .07; },

  // a point posed for a body standing square, carried along as the weight goes from foot to foot and the hips turn
  hipped(a) {
    const b = this.body, S = b.rig.side, p = b.pos(b.rig.ix.pelvis, V), l = b.pos(S[0].thigh, L0), r = b.pos(S[1].thigh, L1), n = Math.hypot(l[0] - r[0], l[2] - r[2]) || 1, cx = (l[0] - r[0]) / n, cz = (l[2] - r[2]) / n, x = a[0], z = a[2];
    a[0] = p[0] + cx * x - cz * z; a[2] = p[2] + cz * x + cx * z; return a;
  },

  // over the standing take: breathing, a soft knee while the ball is live, a defender's bounce, and a stride left
  // under somebody who has stopped is stepped back under them
  alive(dt) {
    const M = this.M, b = this.body, still = this.speed < .35 && !this.act && !this.ges && this.y < .02 && this.stumble <= 0;
    if (!this.set3 && this.tt) { this.tt = null; this.foot(0, 0, 0); this.foot(1, 0, 0); }
    if (!still) { this.foot(0, 0, 0); this.foot(1, 0, 0); this.footT = Math.max(this.footT, .5); }
    // overlays ease out on their own when a shot, pass or jump takes over: dropped in one frame the joints pop
    if (!this.set3 && this.ttW > .02) this.work(this.ttW = damp(this.ttW, 0, .07, dt));
    const knees = this.bentT > 0;
    this.hunch = damp(this.hunch, this.hunchT, .08, dt); this.bent = damp(this.bent, this.bentT, .1, dt); this.hunchT = this.bentT = 0;
    // all the torso does goes on in one turn a spine joint
    let pitch = this.hunch > .005 ? -this.hunch : 0, roll = 0;
    if (this.bent > .02) { this.weight(0, -.07 * this.bent, -.07 * this.bent); pitch += .6 * this.bent; }
    const w = this.stillW = damp(this.stillW, still ? 1 : 0, .16, dt);
    if (w >= .02) {
      const t = M.time + this.p.look.seed % 97, live = M.phase == 'live', low = this.it.stance == 2;
      pitch += w * .03 * Math.sin(t * (1.7 + 2.5 * (1 - this.sta)));
      if (!this.set3 && !b.far) { // the triple threat moves its own holder; nobody sees a far one's feet
        const x = low ? w * .045 * Math.sin(t * 2.6) : 0, y = -w * (low ? .02 + .025 * Math.abs(Math.sin(t * 5.2)) : live ? .045 : 0);
        // a turn or a stop can leave a stride under a player who is just standing: the far foot steps back under the hips
        let far = -1, out = 0;
        if (still && this.idleT > .6/* truly standing, not slowing down */) {
          const S = b.rig.side, p = b.pos(b.rig.ix.pelvis, V)[2], l = b.pos(S[0].foot, L0)[2] + this.off[1] - p, r = b.pos(S[1].foot, L1)[2] + this.off[3] - p;
          if (Math.abs(l - r) > .2) { far = Math.abs(l) > Math.abs(r) ? 0 : 1; out = far ? r : l; this.footT = Math.min(this.footT, .3); }
        }
        if (still && (this.footT -= dt) < 0 && far >= 0 && !this.boxing && !(this.turnT > 0 || b.lock[0].t || b.lock[1].t)/* a foot is stepping already */) {
          this.footT = .8 + this.roll() * (low ? 1 : 2.2);
          this.foot(far, this.off[far * 2], this.off[far * 2 + 1] - out);
        }
        this.weight(x, y, 0, still && this.off);
        if (live && !low && !this.hasBall) pitch += .06 * w; roll = -x * .8;
      }
    }
    b.spine(0, pitch, roll);
    if (knees) for (let k = 0; k < 2; k++) this.onThigh(k, this.aim[k]); // the targets easy() gave, now the knees have bent
    // turning on the spot the feet step round a base under the hips, whatever stride the capture has there
    const k = this.turnW = damp(this.turnW, this.turnT > 0 ? 1 : 0, .08, dt);
    if (k > .02 && still) { const S = b.rig.side, p = b.pos(b.rig.ix.pelvis, V); for (let i = 0; i < 2; i++) { const a = b.pos(S[i].foot, F); a[0] = lerp(a[0], p[0] + side(i) * .19, k); a[2] = lerp(a[2], p[2], k * .85); b.legIK(i, a); } }
  },

  // hands with nothing to do: ready or left to hang while the ball is live; in a stoppage players put them on hips or
  // knees, shake their arms loose and look about
  easy(dt) {
    const M = this.M, b = this.body, w = this.stillW, live = M.phase == 'live';
    if (w < .05 || this.ges || this.boxing || this.scr || this.arm[0].on || this.arm[1].on) return; // a catch or a pass's follow-through has them
    const Z = this.biz || (this.biz = { k: 'hang', t: 0, T: this.roll() * 1.5, at: [0, 1.6, 0] });
    const list = live ? IDLE.live : M.phase == 'tip' || M.phase == 'pre' ? IDLE.tip : IDLE.stop;
    if ((Z.t += dt) > Z.T || !list.includes(Z.k)) {
      Z.k = list[this.roll() * list.length | 0]; Z.t = 0; Z.T = 1.6 + this.roll() * 2.5;
      // someone else, or a short look at the screens over the middle (from far enough out not to stare straight up)
      const n = M.all.length, o = M.all[(M.all.indexOf(this) + 1 + (this.roll() * (n - 1) | 0)) % n];
      const board = this.roll() < .25 && Math.hypot(this.x, this.z) > 5;
      if (board) Z.T = 1.1 + this.roll();
      Z.at[0] = board ? 0 : o.x; Z.at[1] = board ? 6 : o.y + 1.7 * o.sc; Z.at[2] = board ? 0 : o.z;
    }
    if (!live && list != IDLE.tip) this.look = Z.at; // nobody looks away from a tip
    if (Z.k == 'hang') return;
    const p = w * smooth(Z.t, 0, .45) * (1 - smooth(Z.t, Z.T - .4, Z.T)), t = M.time + this.p.look.seed % 53, Q = Z.k == 'hips' && angles(b);
    if (Z.k == 'knees') this.bentT = p;
    for (let k = 0; k < 2; k++) {
      const s = side(k), a = this.aim[k];
      a[0] = s * (.3 + .04 * Math.sin(t * 1.1 + k)); a[1] = 1.1 + .09 * Math.sin(t * 1.55 + k * 2.1); a[2] = .3 + .08 * Math.sin(t * 1.2 + k * 1.3); // elbows bent, ready
      let q = null, pole = READY[k], g = 'rest', v = p;
      if (Z.k == 'hips') { a[0] = s * .24; a[1] = 1.08; a[2] = .02; q = Q[k].hip; pole = OUT[k]; }
      else if (Z.k == 'knees') pole = OUT[k]; // alive() lays them on the thighs, once the knees have bent
      else if (Z.k == 'shake') { a[0] = s * .31; a[1] = .9 + .05 * Math.sin(Z.t * 24 + k * 2); a[2] = .08 + .04 * Math.sin(Z.t * 19); g = 'splay'; }
      this.reach(k, this.hipped(a), q, pole, v, .1, .16); b.grip(k, g);
    }
  },

  // a dribbler's free arm is a guard between the ball and whoever is in front: elbow out, forearm across, hand open,
  // riding each bounce. A sprinter's swings with the stride instead
  armBar(k, w, tight, ph) {
    const b = this.body, a = this.aim[k], r = Math.sin(ph * 2 * PI);
    a[0] = side(k) * (.23 + .03 * r); a[1] = 1.27 + .07 * r; a[2] = .48 - .09 * tight;
    this.reach(k, a, angles(b)[k].bar, BAR[k], w, .05, .09); b.grip(k, 'flat');
  },

  // a defender's hands work the ball: the near one down at it, the far one out wide or up in the passing lane, or both
  // low; away from the ball they loosen. Each man changes on his own count
  guard(dt) {
    const M = this.M, b = this.body, H = M.ball.holder, w = sat((3.2 - this.speed) / 1.2), t = M.time * 2.3 + this.p.look.seed % 7;
    let x = .2, y = 1.15;
    if (H && H.team != this.team) { const p = b.toLocal(M.ball.p, V); x = p[0]; y = p[1]; }
    if (this.nearK === undefined || Math.abs(x) > .18) this.nearK = x > 0 ? 0 : 1;
    const G = this.gz || (this.gz = { t: 0, T: 0, v: 0 });
    if ((G.t += dt) > G.T) { G.t = 0; G.T = 1.2 + this.roll() * 2.6; G.v = this.roll() * 3 | 0; }
    const v = w * (Math.hypot(M.ball.p[0] - this.x, M.ball.p[2] - this.z) < 5.5 ? .88 : .5);
    const p = b.pos(b.rig.ix.pelvis, V), n = b.pos(b.rig.ix.neck_01, D), top = n[1] - .15; // no hand goes above the shoulders' line: crouched, that is low
    this.hunchT = Math.max(0, Math.atan2(n[2] - p[2], n[1] - p[1]) - .42) * w; // the capture's guard hunches too far
    const Q = angles(b);
    for (let k = 0; k < 2; k++) {
      const s = side(k), a = this.aim[k], near = k == this.nearK;
      let tx, ty, tz;
      if (G.v == 2) { tx = s * .36; ty = .9 + .07 * Math.sin(t * 2.1 + k * 2); tz = .36; }
      else if (near) { tx = s * .2 + clamp(x * .4, -.18, .18); ty = clamp(y - .02 + .11 * Math.sin(t * 1.7), .8, 1.42); tz = .42 + .06 * Math.sin(t * 2.3); }
      else { tx = s * ((G.v ? .55 : .45) + .05 * Math.sin(t)); ty = (G.v ? 1.52 : 1.2) + .12 * Math.sin(t * .9); tz = G.v ? .24 : .34; } // beside and ahead, elbow down: never trailing behind
      a[0] = damp(a[0], tx, .16, dt); a[1] = damp(a[1], Math.min(ty, top), .16, dt); a[2] = damp(a[2], tz, .16, dt);
      if (v > .01) this.reach(k, a, near ? Q[k].near : Q[k].far, near ? DOWN[k] : LANE[k], v, .09, .14);
      b.grip(k, 'splay');
    }
  },

  // after a shot: the follow-through stays up a moment, then the arms come down in front and past the hips, elbows soft,
  // as the feet open into a ready base. After a jump at one or a close-out (def) they come straight down the same way, to
  // a defender's ready hands
  lower(dt, L = this.low) {
    const b = this.body, def = L.def, t = L.t += dt, u = def ? smooth(t, 0, .5) : smooth(t, .3, 1.1), Q = angles(b);
    if (!def && t > .2 && !L.set && this.speed < .35) { L.set = true; this.footT = 1.4; this.foot(0, .07, .12); this.foot(1, -.07, -.08); }
    for (let k = 0; k < 2; k++) {
      const s = side(k), f = L.from[k], a = this.aim[k], sh = b.pos(b.rig.side[k].arm, V), dy = f[1] - sh[1], dz = f[2] - sh[2];
      let th = Math.atan2(dz, -dy); if (th < -PI / 2) th += 2 * PI; // a hand just behind the head still comes down in front
      th = lerp(th, def ? .65 : .24, u); const r = lerp(Math.hypot(dy, dz), def ? .44 : .52, u) - .08 * Math.sin(PI * u);
      a[0] = lerp(f[0], s * .28, u); a[1] = u > 0 ? sh[1] - r * Math.cos(th) : f[1]; a[2] = u > 0 ? sh[2] + r * Math.sin(th) : f[2];
      this.reach(k, a, !def && t < .34 && k == this.shotHand ? Q[k].shot : null, UNDER[k], def ? 1 : 1 - smooth(t, .95, 1.3), .05, .08); b.grip(k, !def && t < .4 ? k == this.shotHand ? 'follow' : 'flat' : 'rest');
    }
    if (t > (def ? .7 : 1.3) || this.speed > 2.2) this.low = null;
  },

  // a close-out arrives under control: no faster than it can stop at arm's length from a man holding the ball
  brake() {
    const M = this.M, H = M.ball.holder, U = M.users;
    if (!H || H.team == this.team || H.dr.live || H.act && H.act.type != 'shot' || H.rim < 4 || U && (U[0]?.cur === this || U[1]?.cur === this)) return;
    const dx = H.x - this.x, dz = H.z - this.z, d = Math.hypot(dx, dz) || 1, v = (this.vx * dx + this.vz * dz) / d, over = v - Math.sqrt(11 * Math.max(0, d - 1.05));
    if (over > 0 && v > .85 * this.speed) { this.vx -= dx / d * over; this.vz -= dz / d * over; }
  },

  // closing out: a hand up at the shot, the other wide
  closeHands() {
    const b = this.body, w = sat(this.chopT * 4), up = this.nearK ?? 1, Q = angles(b);
    this.closed = true;
    for (let k = 0; k < 2; k++) {
      const s = side(k), a = this.aim[k];
      if (k == up) { a[0] = s * .2; a[1] = 2.08; a[2] = .34; } else { a[0] = s * .5; a[1] = 1.2; a[2] = .34; }
      this.reach(k, a, k == up ? Q[k].up : Q[k].wide, k == up ? OUT[k] : DOWN[k], w, .07, .08); b.grip(k, 'splay');
    }
  },

  // closing out on the ball, or sliding with a man: low level hips and short low steps under them that never cross. The
  // captures walk or run here. Returns which feet are down, or -1
  chop(dt) {
    const M = this.M, b = this.body, H = M.ball.holder, sp = this.speed;
    let closing = false;
    if (H && H.team != this.team && !H.dr.live && !this.act && (this.it.stance == 2 || this.it.sprint) && sp > .7 && sp < 4.8) {
      const dx = H.x - this.x, dz = H.z - this.z, d = Math.hypot(dx, dz) || 1;
      closing = d < 3.4 && (this.vx * dx + this.vz * dz) / d > .85 * sp;
    }
    V[0] = this.vx; V[1] = 0; V[2] = this.vz; const lv = b.dirLocal(V, D), vx = lv[0] / this.sc, vz = lv[2] / this.sc, w0 = this.chopW;
    // sideways or back at any speed; straight ahead only while slow. A close-out keeps chattering as it arrives
    const on = closing || !this.act && (this.chopT > .2 && sp < 1.5 || this.it.stance == 2 && !this.it.sprint && (sp > .45 || w0 > .5 && (this.it.x || this.it.z))/* turning back passes through a standstill */ && (sp < 2.5 || lv[2] < .7 * sp)) ? 1 : 0;
    this.chopT = closing ? .5 : this.act ? 0 : Math.max(0, this.chopT - dt);
    const w = this.chopW = damp(this.chopW, on, on ? .06 : .09, dt);
    if (w < .02) { this.chopPh = 0; return -1; }
    const wide = this.chopX = damp(this.chopX || .24, closing ? .2 : .24, .1, dt);
    const rate = closing ? 4.4 : 2 + .55 * sp, ph = this.chopPh = (this.chopPh + dt * rate) % 1, lx = vx / rate, lz = vz / rate;
    const fast = smooth(sp, 2, 4.2), duty = .56 - .26 * fast; // the faster, the more of a hop from one foot to the other
    const gap = .5 - .25 * fast * sat(Math.abs(vx) * this.sc / (sp + .1)); // flat out sideways it is a push and a step, so the feet never meet
    move(b, 0, -w * Math.max(0, b.pos(b.rig.ix.pelvis, V)[1] - .86 - .6 * b.crouch/* most of a braking dip is already in it */), 0);
    const p = b.pos(b.rig.ix.pelvis, V), px = p[0], pz = p[2];
    let con = 0;
    for (let k = 0; k < 2; k++) {
      // seen from the court a foot goes from one footfall to the next and is at rest at both: it never skids off or lands sliding
      const u = (ph + k * gap) % 1, down = u < duty, sw = down ? 0 : (u - duty) / (1 - duty), along = down ? duty / 2 - u : smooth(sw, 0, 1) - (1 - duty) * sw - duty / 2;
      if (down) con |= 1 << k;
      let tx = px + side(k) * wide + lx * along;
      const O = b.lock[1 - k]; // never aim into the foot that is standing: turning back, the body passes right over it
      if (O.on) { D[0] = O.x; D[1] = 0; D[2] = O.z; const x = b.toLocal(D, D)[0]; tx = k ? Math.min(tx, x - .2) : Math.max(tx, x + .2); }
      const a = b.pos(b.rig.side[k].foot, F);
      a[0] = lerp(a[0], tx, w); a[1] = lerp(a[1], .1 + .05 * Math.sqrt(Math.sin(PI * sw)), w); a[2] = lerp(a[2], pz + lz * along, w);
      b.legIK(k, a, 1, KNEE[k], w); b.level(b.rig.side[k], w); // knees out over the toes, soles flat: the run here points a toe down, into the court
    }
    return w > .5 ? con : -1;
  },

  // the triple threat's hips and shoulders, at weight k
  work(k) {
    const b = this.body, O = this.over;
    this.weight(O[0] * k, O[1] * k, O[2] * k);
    b.spine(O[4] * k, O[5] * k, O[6] * k);
  },

  // the triple threat: never parked. The weight sits over one foot, then the other, with a jab step, a rip across the
  // knees or a look at the rim between. Writes the ball target, returns its ease
  threat(dt, tight) {
    const M = this.M, b = this.body, s = this.sg, tg = this.tg, free = this.p.lefty ? 0 : 1;
    const T = this.tt || (this.tt = { k: 'sway', t: 0, T: .55 + this.roll() * .45, age: 0, fx: 0, fz: 0, on: free, x: 0, z: 0 });
    let G = null, best = 25;
    for (const o of M.opp(this.team)) { const d = (o.x - this.x) ** 2 + (o.z - this.z) ** 2; if (d < best) { best = d; G = o; } }
    // toward the defender, or straight ahead with nobody there
    V[0] = G ? G.x - this.x : Math.sin(this.yaw); V[1] = 0; V[2] = G ? G.z - this.z : Math.cos(this.yaw);
    const v = b.dirLocal(V, D), l = Math.hypot(v[0], v[2]) || 1, dx = v[0] / l, dz = v[2] / l;
    T.age += dt;
    if ((T.t += dt) > T.T) {
      T.k = T.k == 'sway' ? MOVES[this.roll() * MOVES.length | 0] : 'sway'; T.t = 0; T.T = HELD[T.k] * (T.k == 'sway' ? 1 + this.roll() : 1);
      if (T.k == 'sway') T.on ^= 1;
      T.fx = dx * .3; T.fz = dz * .3; // where the jab foot goes, fixed as it leaves
    }
    const u = T.t / T.T, t = M.time + this.p.look.seed % 31, w = smooth(T.age, 0, .25), out = T.k == 'jab' && T.t < .34;
    // the hips go most of the way over the loaded foot and stay: that is a planted foot carrying a body
    const on = b.pos(b.rig.side[T.k == 'jab' ? free : T.on].foot, L0), P = b.pos(b.rig.ix.pelvis, V), load = T.k == 'sway' ? .45 : T.k == 'jab' ? .1 : 0;
    T.x = damp(T.x, (on[0] - P[0]) * load, .13, dt); T.z = damp(T.z, (on[2] - P[2]) * load, .13, dt);
    let hx = T.x, hy = -.035 + .006 * Math.sin(t * 2.2), hz = T.z, twist = 0, pitch = .05 + .05 * tight, hl = .07;
    tg[0] = s * (.15 + .025 * Math.sin(t * 1.3)); tg[1] = 1.08 + .03 * Math.sin(t * 1.9) - .05 * tight; tg[2] = .36 - .03 * tight;
    if (T.k == 'jab') { // the free foot darts at them and comes back, the hips following, the ball drawn to the hip
      const p = smooth(T.t, 0, .16) * (1 - smooth(T.t, .34, .56));
      hx += dx * .08 * p; hz += dz * .08 * p; hy -= .03 * p; pitch += .1 * p; tg[0] = s * .16; tg[1] = 1.01; tg[2] = .35; hl = .05;
    } else if (T.k == 'rip') { // low across the knees to the other side and back over the top
      const x = smooth(u, .05, .42) - smooth(u, .55, .95), low = Math.sin(PI * sat(u / .48)), high = Math.sin(PI * sat((u - .52) / .48));
      tg[0] = s * .2 * (1 - 2 * x); tg[1] = 1.04 - .34 * low + .16 * high; tg[2] = .37 + .03 * low; hx += tg[0] * .3; hy -= .07 * low; twist = tg[0] * 1.4; pitch += .12 * low; hl = .035;
    } else if (T.k == 'look') { // ball up to the chin, eyes on the rim
      const p = smooth(u, 0, .3) * (1 - smooth(u, .7, 1));
      tg[0] = lerp(tg[0], s * .06, p); tg[1] = lerp(tg[1], 1.34, p); tg[2] = lerp(tg[2], .38, p); hy += .05 * p; pitch -= .06 * p;
    }
    if (w >= 1) this.foot(free, out ? T.fx : 0, out ? T.fz : 0);
    const O = this.over;
    O[0] = hx * w; O[1] = hy * w; O[2] = hz * w; O[4] = (clamp(Math.atan2(dx, dz), -.7, .7) * .5 + twist) * w; O[5] = pitch * w + .014 * Math.sin(t * 2.2); O[6] = -hx * .7 * w;
    this.ttW = 1; this.work(1);
    tg[0] += O[0]; tg[2] += O[2] + Math.max(0, O[5]) * .3; // the ball shifts with the chest, or the chest runs into it
    this.feet();
    // eyes on the man, checking the rim now and then
    const e = this.eye;
    if (G && T.k != 'look' && Math.sin(t * 1.1) < .86) { e[0] = G.x; e[1] = 1.68 * G.sc + G.y; e[2] = G.z; } else { e[0] = this.side * HX; e[1] = 2.9; e[2] = 0; }
    this.look = e;
    return hl;
  },
};
