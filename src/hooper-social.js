// What a player does around a person standing next to them: eyes, breathing, calls, contact, high fives,
// falling, helping up, sitting. Mixed into Hooper; everything is an overlay on the captured base pose.
// Points are [x,y,z], a THREE.Vector3 or a function returning one (world). Poses are root space at scale 1.
import { sat, lerp, smooth, damp, dampAng, wrap, norm3, sub3, add3, len3, qaxis, PI } from './math.js';
import { J } from './motion.js';
import { HX } from './court.js';

const q = new Float32Array(4);
const pt = p => typeof p == 'function' ? pt(p()) : p.isVector3 ? [p.x, p.y, p.z] : p;
const side = k => k ? -1 : 1; // hand 0 is the left, +x

// lower / slide the whole skeleton; planted feet stay, so the knees take it up
export function move(b, x, y, z = 0) { const g = b.gp; for (let i = 0; i < g.length; i += 3) { g[i] += x; g[i + 1] += y; g[i + 2] += z; } }

// sit, fall, get up: hips at height y, torso leant, feet and hands placed. w blends from the base pose.
function seat(h, w, { y, z = 0, back = 0, lean = 0, feet, hands, clap = false }) {
  const b = h.body, p = b.rig.ix.pelvis * 3;
  move(b, -b.gp[p] * w, (y - b.gp[p + 1]) * w, (z - b.gp[p + 2]) * w);
  if (back) { qaxis(q, 0, 1, 0, 0, -back * w); b.turn(J.pelvis, q); }
  if (lean) b.spine(0, lean * w, 0);
  for (const k of [0, 1]) {
    const S = b.rig.side[k], s = side(k), a = b.pos(S.foot);
    b.legIK(k, [lerp(a[0], s * feet[0], w), lerp(a[1], feet[1], w), lerp(a[2], feet[2], w)], 1);
    const [hx, hy, hz] = hands;
    // clapping: palms face each other at the chest, elbows down
    h.reach(k, [s * hx, hy, hz], clap ? b.handQuat(k, [0, .55, .83], [-s, 0, 0]) : null, clap ? [s * .6, -1, -.2] : [s * .8, -.2, -.5], w, .04, .06); b.grip(k, clap ? 'flat' : 'rest');
  }
}

export const social = {
  lookAt(p, secs = 1.2) { this.watch = { p, t: secs }; },
  free() { return !this.act && !this.hasBall && !this.pas; },
  gesture(type, T, o) { if (!this.free()) return false; this.ges = { type, t: 0, T, ...o }; return true; },
  callForBall(secs = 1.2) { return this.gesture('call', secs); },
  pointAt(p, secs = 1) { return this.gesture('point', secs, { p }); },
  contestAt(p, secs = .35) { return this.gesture('contest', secs, { p }); },
  brace(secs = .6) { return this.gesture('brace', secs); },
  greet(kind, hand, { onTouch } = {}) {
    if (!this.gesture('greet', 2.6, { kind, p: hand, onTouch })) return false;
    const h = this, g = this.ges;
    this.greeting = { touched: false, get done() { return h.ges !== g; } }; return true; // derived: an interrupted greeting is over too
  },
  // body contact from direction n: give way from it
  bumped(nx, nz, k = .5) { if (this.act || this.jolt) return; this.jolt = { x: -nx, z: -nz, k, t: 0, T: .45 }; },
  // bit on a fake: the weight goes that way before they catch it
  lurch(dx, dz, k = .6) {
    if (this.act) return;
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    this.vx += dx * 1.8 * k; this.vz += dz * 1.8 * k; this.cool = Math.max(this.cool, .25 * k);
    this.jolt = { x: dx, z: dz, k: k * 1.4, t: 0, T: .6 };
  },
  fall(dx, dz) {
    if (this.down || this.hasBall) return false;
    const l = Math.hypot(dx, dz) || 1;
    this.ges = this.jolt = null; this.yaw = Math.atan2(-dx, -dz);
    this.setAct({ type: 'down', vx: dx / l * 1.7, vz: dz / l * 1.7, nofoot: true, helper: null, up: null });
    this.an.play('idle_a', { rate: .4, hl: .12 }); this.M.sfx('land', [this.x, 0, this.z], 1);
    return true;
  },
  do_down(A, dt) {
    if (A.helper && !A.pulled && A.helper.who.act !== A.helper) A.helper = null; // the helper was called away: get up alone
    A.vx = damp(A.vx, 0, .16, dt); A.vz = damp(A.vz, 0, .16, dt); this.x += A.vx * dt; this.z += A.vz * dt; this.vx = this.vz = 0;
    if (A.up === null && (A.helper ? A.pulled : A.t > 1.4)) A.up = A.t;
    const rise = A.up === null ? 0 : smooth(A.t - A.up, 0, A.helper ? .75 : 1.1), w = smooth(A.t, 0, .5) * (1 - rise);
    this.P = () => {
      // on the way up the weight comes forward over the feet
      const c = smooth(A.t, .15, .55); // arms fly out for balance, then reach back for the floor
      seat(this, w, { y: .2, back: .55, lean: .9 * Math.sin(rise * PI), feet: [.2, .1, .5], hands: [lerp(.66, .36, c), lerp(1.25, .1, c), lerp(.3, -.36, c)] });
      if (A.helper && !A.pulled) { const m = A.helper.meet(); this.reach(1, this.body.toLocal(m), null, [-.6, -.5, -.3], smooth(A.t, .45, .8), .05, .08); }
      else if (A.helper) this.reach(1, this.body.toLocal(A.helper.meet()), null, [-.6, -.5, -.3], 1 - smooth(rise, .7, 1), .02, .06);
    };
    if (rise >= 1) this.clear();
  },
  helpUp(other) {
    if (!this.free() || !other.down || other.act.helper) return false;
    const A = { type: 'help', free: true, who: this, other, reach: null };
    const spot = () => [other.x + Math.sin(other.yaw) * 1.05 * other.sc, other.z + Math.cos(other.yaw) * 1.05 * other.sc];
    A.steer = () => {
      const [x, z] = spot(), dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz), go = A.reach === null && d > .16;
      const m = go ? Math.min(1, d / 1.2 + .25) / d : 0;
      this.it.x = dx * m; this.it.z = dz * m; this.it.sprint = false; this.it.stance = 0; this.it.face = d < 1.6 ? Math.atan2(other.x - this.x, other.z - this.z) : null;
      if (!go && A.reach === null) A.reach = 0;
    };
    A.meet = () => [(this.x + other.x) / 2, lerp(.72, 1.1, other.act && other.act.up !== null ? smooth(other.act.t - other.act.up, 0, .75) : 0), (this.z + other.z) / 2];
    this.setAct(A); other.act.helper = A; return true;
  },
  do_help(A, dt) {
    const o = A.other;
    if (!o.down || o.act.helper !== A) { this.act = null; return; }
    this.look = [o.x, .9, o.z];
    if (A.reach === null) { if (A.t > 4) { o.act.helper = null; this.act = null; } return; }
    A.reach += dt;
    if (A.reach > .45) o.act.pulled = true;
    const rise = o.act.up === null ? 0 : smooth(o.act.t - o.act.up, 0, .75), w = smooth(A.reach, 0, .35);
    this.P = () => {
      const b = this.body;
      move(b, 0, -.22 * w * (1 - rise), -.12 * rise); b.spine(0, lerp(.55, -.12, rise) * w, 0);
      this.reach(1, b.toLocal(A.meet()), null, [-.6, -.6, -.2], w, .03, .05); b.grip(1, 'ball');
    };
  },
  // one frame on the bench or in a huddle; the caller then updates the mesh
  bench(x, z, yaw, dt, clap = 0) {
    this.n = this.ease = 0;                                          // posed here, so nothing older gets blended back in
    const b = this.body; this.x = b.x = x; this.z = b.z = z; this.y = b.y = 0; this.yaw = b.yaw = yaw;
    if (!this.sat) { this.sat = { t: Math.random() * 20 }; this.an.play('idle_a', { at: Math.random(), rate: .35, hl: .001 }); }
    const t = this.sat.t += dt;
    if (this.an.time >= this.an.endT - .05) this.an.seek(0);
    this.an.advance(dt); b.fk(this.an); this.arm[0].on = this.arm[1].on = false;
    const up = sat(clap), beat = .035 + .09 * Math.abs(Math.sin(t * 11));
    seat(this, 1, { y: .56, lean: .34 - .3 * up + .012 * Math.sin(t * 1.8), feet: [.2, .1, .42], hands: up ? [beat, lerp(.68, .9, up), .36] : [.09, .66, .38], clap: up > 0 });
    if (this.watch && (this.watch.t -= dt) <= 0) this.watch = null;
    b.headLook(dt, this.watch ? pt(this.watch.p) : this.M.ball.p, .8); this.applyArms(dt); b.finish(dt, true);
  },

  // who or what the eyes are on when no action claims them
  eyesOn(dt) {
    const M = this.M, B = M.ball;
    if (this.watch) { if ((this.watch.t -= dt) > 0) return pt(this.watch.p); this.watch = null; }
    if (this.hasBall) { const [fx, fz] = this.fwd, dx = this.side * HX - this.x, dz = -this.z; return fx * dx + fz * dz > .35 * Math.hypot(dx, dz) ? [this.side * HX, 1.8, 0] : [this.x + fx * 4, 1.5, this.z + fz * 4]; }
    const me = M.users?.[0]?.cur;
    if (me && me !== this) {
      const d = Math.hypot(me.x - this.x, me.z - this.z);
      if ((this.glanceT = (this.glanceT ?? Math.random() * 3) - dt) <= 0) { this.glance = !this.glance; this.glanceT = this.glance ? .6 + Math.random() * .9 : 1.4 + Math.random() * 3; }
      if (d < 7 && (this.glance || B.holder === me && d < 4.5)) return M.eyes || [me.x, me.y + 1.74 * me.sc, me.z];
    }
    // off the ball the eyes go to the nearest opponent and back
    if ((this.manT = (this.manT ?? this.roll() * 2) - dt) <= 0) {
      let near = null, best = 36;
      if (!this.man) for (const o of M.on[1 - this.team] || []) { const d = (o.x - this.x) ** 2 + (o.z - this.z) ** 2; if (d < best) { best = d; near = o; } }
      this.man = near; this.manT = near ? .6 + this.roll() : 1.2 + this.roll() * 2.4;
    }
    const o = this.man; if (o) return [o.x, o.y + 1.7 * o.sc, o.z];
    return B.p;
  },

  // contact: notice a player arriving at speed (collisions themselves are the match's job)
  feel(dt) {
    const M = this.M;
    if (!this.act && !this.jolt) for (const five of M.on) for (const o of five) {
      const dx = o.x - this.x, dz = o.z - this.z, d2 = dx * dx + dz * dz;
      if (o === this || d2 > .56) continue;
      const d = Math.sqrt(d2) || 1, closing = ((this.vx - o.vx) * dx + (this.vz - o.vz) * dz) / d;
      if (closing > 1.3) this.bumped(dx / d, dz / d, sat(closing / 4));
    }
    const jt = this.jolt;
    if (!jt) return;
    jt.t += dt;
    const e = Math.sin(PI * Math.sqrt(sat(jt.t / jt.T))) * jt.k, [lx, , lz] = this.body.dirLocal([jt.x, 0, jt.z]);
    this.body.tilt(lz * .17 * e, lx * .17 * e); this.body.spine(0, lz * .12 * e, -lx * .14 * e); move(this.body, 0, -.05 * e, 0);
    if (jt.t >= jt.T) this.jolt = null;
  },

  gestures(dt) {
    const M = this.M, b = this.body, still = this.speed < .25 && !this.act;
    if (!this.free()) { this.ges = null; return; }
    // down the lane some rest their hands on their knees and the rest stand and wait, each on their own count
    const lane = M.phase == 'ft' && still && M.ft && M.ft.h !== this && Math.abs(this.x) > HX - 6.5 && Math.abs(this.z) < 3.4;
    const rest = this.laneW = damp(this.laneW || 0, +(lane && (this.p.num + ((M.time + this.p.look.seed % 9) / 5 | 0)) % 3 == 0), .2, dt);
    if (this.boxing) { // seal: hips low and back, arms wide to feel the opponent
      move(b, 0, -.11, -.04); b.spine(0, .2, 0);
      for (const k of [0, 1]) { const s = side(k); this.reach(k, [s * .64, 1.17, .05], b.handQuat(k, [s, .05, -.1], [0, 0, -1]), [s * .4, -.75, -.5], 1, .05, .08); b.grip(k, 'splay'); }
    } else if (this.scr) { move(b, 0, -.08, 0); b.spine(0, .14, 0); }
    else if (rest > .02) {
      this.weight(0, -.1 * rest, -.05 * rest); b.spine(0, .42 * rest, 0);
      for (const k of [0, 1]) { this.onThigh(k, this.aim[k]); this.reach(k, this.aim[k], null, [side(k) * .9, -.2, -.2], rest, .08, .15); b.grip(k, 'rest'); }
    }
    if (this.wantBall && !this.ges && M.ball.holder && M.ball.holder.team == this.team) this.callForBall(.6);
    const g = this.ges;
    if (!g) return;
    g.t += dt;
    const w = smooth(g.t, 0, .18) * (1 - smooth(g.t, g.T - .34, g.T)), hand = this.p.lefty ? 0 : 1;
    if (g.type == 'call') {
      const s = side(hand), h = M.ball.holder;
      this.reach(hand, [s * .3, 2.02 + .04 * Math.sin(g.t * 9), .24], b.handQuat(hand, [0, 1, .15], [0, .1, 1]), [s * .8, -.3, .1], w, .06, .06); b.grip(hand, 'splay');
      if (h && h !== this) this.look = [h.x, h.y + 1.7 * h.sc, h.z];
    } else if (g.type == 'point' || g.type == 'contest') {
      const world = pt(g.p), t = b.toLocal(world), k = t[0] > 0 ? 0 : 1, S = b.rig.side[k], s = side(k), sh = b.pos(S.arm), v = sub3(t, sh), len = len3(v), max = (S.la + S.lb) * .985;
      this.look = world;
      if (g.type == 'point') { const d = norm3(v); this.reach(k, add3(sh, d, max), b.handQuat(k, d, [0, -1, 0]), [s * .5, -.9, -.1], w, .05, .06); b.grip(k, 'point'); }
      else { // hand up in their eyes, stopping short of the face
        const d = norm3([v[0], Math.max(v[1], len * .35), v[2]]);
        this.reach(k, add3(sh, d, Math.max(.28, Math.min(max, len - .24))), b.handQuat(k, [0, 1, 0], d), [s * .7, -.6, .1], w, .03, .04); b.grip(k, 'splay');
        this.reach(1 - k, [-s * .55, 1.16, .26], null, [-s * .7, -.6, -.2], w * .8, .06, .08); b.grip(1 - k, 'flat');
      }
    } else if (g.type == 'brace') {
      move(b, 0, -.09 * w, 0); b.spine(0, .16 * w, 0);
      for (const k of [0, 1]) { const s = side(k); this.reach(k, [-s * .07, 1.14 + k * .05, .25], b.handQuat(k, [-s * .9, .25, .1], [0, .1, -1]), [s * .8, -.45, .1], w, .05, .06); b.grip(k, 'fist'); }
    } else { // greet: meet the other hand wherever it really is
      const world = pt(g.p), t = b.toLocal(world), k = g.k ??= this.speed < .6 || Math.abs(t[0]) <= .12 ? hand : t[0] > 0 ? 0 : 1, S = b.rig.side[k], s = side(k), sh = b.pos(S.arm), v = sub3(t, sh), d = norm3(v), five = g.kind == 'five';
      if (this.speed < .6) this.yaw = dampAng(this.yaw, Math.atan2(world[0] - this.x, world[2] - this.z), .25, dt);
      this.reach(k, add3(sh, d, Math.max(.2, Math.min((S.la + S.lb) * .99, len3(v) - .09))), five ? b.handQuat(k, [0, 1, .15], d) : b.handQuat(k, d, [0, -1, 0]), [s * .7, -.7, -.1], w, .06, .06); b.grip(k, five ? 'splay' : 'fist');
      this.look = M.eyes || world;
      const p = b.palm(k);
      if (!g.hit && Math.hypot(p[0] - world[0], p[1] - world[1], p[2] - world[2]) < .17) { g.hit = true; g.T = g.t + .3; this.greeting.touched = true; g.onTouch?.(); }
    }
    if (g.t >= g.T) this.ges = null;
  },
};
