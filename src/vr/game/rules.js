// The human's side of the rulebook: what real hands and feet did, turned into the match's own stats and events.
// Nothing here rolls dice. The ball is wherever physics put it.
import {HX, L, W, RIM_Y, RIM_R, BR, isThree} from '../../court.js';
import {clamp, sat, lerp} from '../../math.js';
import {sim} from '../../ball.js';
import {DNAMES} from '../../hooper.js';

const toRim = (x, z, s) => Math.hypot(s * HX - x, z);
const angle = (ax, az, bx, bz) => Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz));
const inbound = (M, h) => M.phase === 'inb' && M.inb.by === h;

// with a lenient whistle a shoe just touching the line still counts as behind it
export function threeFrom(x, z, s, strict) {
  const d = toRim(x, z, s) || 1, k = (d + lerp(.1, 0, sat(strict))) / d;
  return isThree(s * HX + (x - s * HX) * k, z * k, s);
}

export const forecast = r => sim([r.p.x, r.p.y, r.p.z], [r.v.x, r.v.y, r.v.z], 0, 3.2, [r.w.x, r.w.y, r.w.z]);

// Was this throw at the basket? What it will do matters more than how it was labelled.
export function atBasket(r) {
  const flight = forecast(r);
  return r.kind === 'shot' || flight.made || r.kind === 'lob' && (flight.rim || flight.board) ? flight : null;
}

function clearBoards(M) { for (const q of M.all) q.rb = null; M.reb = null; }

export function shot(M, h, r, flight, {feet, strict, ft = false, kind}) {
  const s = h.side, three = !ft && threeFrom(feet.x, feet.z, s, strict);
  const c = ft ? {c: 0, who: null} : M.contest(h), val = ft ? 1 : three ? 3 : 2;
  const d = toRim(feet.x, feet.z, s);
  M.flt = {type: 'shot', by: h, hum: true, make: flight.made, pl: {v: [r.v.x, r.v.y, r.v.z], r: flight}, t: 0, val,
    kind: kind ?? (ft ? 'ft' : three ? 'three' : d < 2.6 ? 'layup' : 'mid'), c: c.c, d, who: c.who, ft,
    buz: M.clock <= 0, blk: new Set(), perfect: !!flight.swish, grade: null};
  M.touch = h.team; h.catchShot = false;
  if (ft) h.st.fta++;
  else { h.st.fga++; if (three) h.st.tpa++; h.sta = Math.max(.03, h.sta - .016); }
  clearBoards(M);
  M.emit('shot', M.flt);
}

// the ball already carried down through the ring by your own hand
export function dunk(M, h, two, power) {
  const kind = two ? 'two' : 'one', c = M.contest(h).c, s = h.side;
  M.flt = {type: 'shot', by: h, hum: true, make: true, t: .5, val: 2, kind: 'dunk', dk: kind, c, d: .4, blk: new Set(), pl: null};
  M.touch = h.team; h.st.fga++; h.sta = Math.max(.03, h.sta - .02);
  clearBoards(M);
  M.emit('dunk', {h, kind, name: DNAMES[kind], pow: clamp(.6 + power + (c > .35 ? .25 : 0), .5, 1.3), s});
}

// whoever the throw was heading for
function receiver(M, h, r) {
  let best = null, bs = .6;
  for (const o of M.on[h.team]) {
    if (o === h) continue;
    const a = angle(r.v.x, r.v.z, o.x - r.p.x, o.z - r.p.z);
    if (a < bs) { bs = a; best = o; }
  }
  return best;
}

export function pass(M, h, r) {
  const to = receiver(M, h, r), sp = Math.hypot(r.v.x, r.v.z);
  M.touch = h.team;
  if (M.phase === 'inb') M.inb.sent = true;
  if (!to) { M.flt = {type: 'loose', t: 0, by: h}; return; }
  const T = clamp(Math.hypot(to.x - r.p.x, to.z - r.p.z) / Math.max(sp, 3), .2, 1.5);
  const x = to.x + to.vx * T, z = to.z + to.vz * T;
  M.flt = {type: 'pass', by: h, to, kind: r.v.y < -1 ? 'bounce' : r.kind === 'lob' ? 'lob' : 'chest', t: 0, T, x, z, y: 1.3 * to.sc, chk: new Set(), free: true};   // free: the arm aimed it, so a receiver follows the ball
  to.catchT = {t: M.time + T, x, z};
  M.lastPass = {by: h, to, t: M.time};
  if (M.phase === 'inb') M.inb.to = to;
  M.emit('pass', M.flt);
}

export function loose(M, by, extra) { M.flt = {type: 'loose', t: 0, by, ...extra}; M.touch = by.team; }

export function steal(M, me, holder, v) {
  M.turn(holder, 'strip'); me.st.stl++; M.heatUp(me, 14);
  holder.dr.live = false; holder.clear(); holder.stun = .25;
  M.ball.free([v.x * .7, Math.max(1, v.y * .5 + 1), v.z * .7], 0, [0, 0, 0]);
  loose(M, me, {stl: me});
  M.sfx('strip', M.ball.p, 1);
  M.emit('steal', {o: me, h: holder});
}

export function stripped(M, o, me) {
  M.turn(me, 'strip'); o.st.stl++; M.heatUp(o, 14);
  loose(M, o, {stl: o});
  M.sfx('strip', M.ball.p, 1);
  M.emit('steal', {o, h: me});
}

export function deflect(M, me, f) {
  M.turn(f.by, 'deflect');
  if (f.to) f.to.catchT = null;
  loose(M, me, {stl: me});
  M.sfx('strip', M.ball.p, .8);
  M.emit('deflect', {o: me});
}

export function block(M, me, f, hard) {
  me.st.blk++; M.heatUp(me, 20); M.heatUp(f.by, -10);
  loose(M, me, {reb: true, blkBy: me, shot: f.type === 'shot' ? f : null});
  M.pendF = null;
  clearBoards(M);
  M.sfx('block', M.ball.p, 1);
  M.emit('block', {o: me, h: f.by, hard, f});
}

// a hand on a shot that is coming down on the ring, or sitting on it
export function goaltend(M, me, f) {
  const s = M.ball.s, side = f.by.side, d = toRim(s.x, s.z, side);
  if (f.ft || f.done || s.y <= RIM_Y) return false;
  const falling = !f.hit && f.make && s.vy < 0 && d < 1.2, cylinder = f.hit && d < RIM_R + BR;
  if (!falling && !cylinder) return false;
  if (me.team === f.by.team) { f.done = true; violation(M, me, 'BASKET INTERFERENCE'); return true; }
  M.emit('violation', {k: 'GOALTENDING', t: me.team});
  M.score_(side);
  return true;
}

// a touch near your own rim that will drop is your basket
export function tip(M, h) {
  const s = M.ball.s, side = h.side;
  if (toRim(s.x, s.z, side) > 1.3 || s.y < 2.4) return false;
  const flight = sim([s.x, s.y, s.z], [s.vx, s.vy, s.vz], 0, 2, [s.wx, s.wy, s.wz]);
  if (!flight.made) return false;
  M.flt = {type: 'shot', by: h, hum: true, make: true, pl: {r: flight}, t: 0, val: 2, kind: 'tip', c: .3,
    d: toRim(h.x, h.z, side), ft: false, blk: new Set(), perfect: false};
  M.touch = h.team; h.st.fga++;
  clearBoards(M);
  M.emit('shot', M.flt);
  return true;
}

// the back line of a half-court game counts for a person too
export const outside = (M, h) => Math.abs(h.x) > L || Math.abs(h.z) > W || M.half && h.x < -1.5;

export function violation(M, h, k) {
  if (M.practice || M.phase !== 'live' && M.phase !== 'inb') return;   // a practice floor has no referee
  M.sfx('whistle', [h.x, 2, h.z], 1);
  M.emit('violation', {k, t: h.team});
  M.turn(h, k.toLowerCase());
  const t = 1 - h.team, x = clamp(h.x, -L + 1.5, L - 1.5), z = (h.z > 0 ? 1 : -1) * (W + .42);
  M.dead(1.4, () => M.setInb(t, x, z, {sc: Math.max(14, M.sc)}));
}

export {inbound};

// Traveling, double dribble and carrying, judged from what the ball was doing in your hands. strict 0 never whistles.
export class Referee {
  constructor() { this.reset(); }
  reset() { this.state = 'free'; this.dribbled = false; this.from = null; this.held = this.up = 0; this.air = this.left = false; }

  // state 'held'|'dribble'|'free', feet x z, airborne, running speed, palm turned up under the ball
  update(dt, state, x, z, airborne, speed, under, strict) {
    const was = this.state;
    this.state = state;
    if (!(strict > 0) || state === 'free') return null;
    if (state === 'held') {
      if (was !== 'held') {
        const give = lerp(.9, 2.2, sat(speed / 4)) * lerp(1.8, 1, sat(strict));
        this.from = {x, z, give}; this.held = this.up = 0; this.air = airborne; this.left = false;
      }
      this.held += dt;
      if (under) this.up += dt;
      if (this.air) { if (!airborne) { this.air = false; this.from.x = x; this.from.z = z; } return null; }   // caught it in the air
      if (airborne) { this.left = true; return null; }
      if (this.left) return 'TRAVELING';
      return Math.hypot(x - this.from.x, z - this.from.z) > this.from.give ? 'TRAVELING' : null;
    }
    const picked = was === 'held' && this.dribbled && this.held > lerp(.6, .28, sat(strict));
    this.dribbled = true;
    return picked ? (this.up > this.held * .5 ? 'CARRY' : 'DOUBLE DRIBBLE') : null;
  }
}
