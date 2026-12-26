// What the authority and the puppets agree on: floor spots, how game objects cross the wire, which actions replay,
// and how a friend's poses are sent and played back.
import { encodePose } from './wire.js';
export const BR = .1195;
const AHEAD = 110;   // ms a friend may run on past their last pose: most of one TCP resend at a home ping
export const v3 = v => Array.isArray(v) ? v : [v.x, v.y, v.z];
export const q4 = q => Array.isArray(q) ? q : [q.x, q.y, q.z, q.w];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

// floor spot 0..9 = team * 5 + position. Online games run without substitutions, so a spot keeps its player.
export const floor = (M, i) => i >= 0 ? M.squad[i / 5 | 0][i % 5] : null;
export function spot(M, h) { if (!h) return -1; const p = M.squad[h.team].indexOf(h); return p >= 0 && p < 5 ? h.team * 5 + p : -1; }

export const ACTS = ['shoot', 'layup', 'dunk', 'leap', 'pass', 'steal', 'move', 'fake', 'emote', 'stagger', 'startDribble', 'clear', 'callForBall', 'pointAt', 'bumped', 'lurch', 'brace', 'fall', 'contestAt'];
export const PHYSICAL = new Set(['shoot', 'layup', 'dunk', 'leap', 'pass', 'steal', 'move', 'fake']); // a person does these with their own body
export const STATS = ['pts', 'reb', 'oreb', 'ast', 'stl', 'blk', 'to', 'fgm', 'fga', 'tpm', 'tpa', 'ftm', 'fta', 'pf', 'pm', 'sec', 'dnk', 'grn'];

const SKIP = new Set(['pl', 'blk', 'chk', 'body', 'an', 'M', 'gfx']);
export function pack(M, v, depth = 3) {
  if (typeof v === 'string') return v.slice(0, 64);
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
  if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
  if (v.body && v.an) return { $: [v.team, M.squad[v.team].indexOf(v)] };
  if (depth <= 0 || v instanceof Set || v instanceof Map) return undefined;
  if (ArrayBuffer.isView(v) || Array.isArray(v)) return Array.from(v).slice(0, 64).map(x => pack(M, x, depth - 1) ?? null);
  const o = {};
  for (const k in v) if (!SKIP.has(k)) { const x = pack(M, v[k], depth - 1); if (x !== undefined) o[k] = x; }
  return o;
}
export function unpack(M, v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(x => unpack(M, x));
  // indexes only: a hostile host's ["constructor", "prototype"] would hand a guest a built-in object as a player
  if (v.$) return Number.isInteger(v.$[0]) && Number.isInteger(v.$[1]) ? M.squad[v.$[0]]?.[v.$[1]] ?? null : null;
  const o = {};
  for (const k in v) o[k] = unpack(M, v[k]);
  return o;
}

// override methods on one object, and hand back a way to put everything as it was
export function patches() {
  const undo = [];
  return {
    set(o, n, make) { const own = Object.hasOwn(o, n), f = o[n]; o[n] = make(f); undo.push(() => { if (own) o[n] = f; else delete o[n]; }); },
    undo() { while (undo.length) undo.pop()(); }
  };
}

const lerp3 = (o, a, b, u) => { o[0] = a[0] + (b[0] - a[0]) * u; o[1] = a[1] + (b[1] - a[1]) * u; o[2] = a[2] + (b[2] - a[2]) * u; };
function nlerp(o, a, b, u) {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  for (let i = 0; i < 4; i++) o[i] = a[i] + (s * b[i] - a[i]) * u;
  const l = Math.hypot(o[0], o[1], o[2], o[3]) || 1;
  for (let i = 0; i < 4; i++) o[i] /= l;
}
const person = () => ({ head: { p: [0, 0, 0], q: [0, 0, 0, 1] }, hands: [0, 1].map(() => ({ on: false, p: [0, 0, 0], q: [0, 0, 0, 1], curl: 0, grip: 0, trig: 0 })) });
function between(o, a, b, u) {
  const w = Math.min(1, u);      // positions may run on past `b`; a wrist turn guessed that way goes wild
  lerp3(o.head.p, a.head.p, b.head.p, u); nlerp(o.head.q, a.head.q, b.head.q, w);
  for (let k = 0; k < 2; k++) {
    const h = o.hands[k], x = a.hands[k], y = b.hands[k];
    h.on = y.on; h.curl = y.curl; h.grip = y.grip; h.trig = y.trig;
    lerp3(h.p, x.p, y.p, u); nlerp(h.q, x.q, y.q, w);
  }
}

// How far behind to play something: just far enough that what comes next has almost always arrived.
export function playout(delay, lags, lag, margin, least, pct = .95) {
  lags.push(lag); if (lags.length > 45) lags.shift();
  const want = clamp([...lags].sort((a, b) => a - b)[Math.floor(lags.length * pct)] + margin, least, 350);
  return delay + (want - delay) * (want > delay ? .25 : .02);
}

// this headset's own player as a pose frame for everyone in the room; the ball rides along while it is in your hands
export function myPose(M, player, mine, seq, t, ep) {
  const human = mine && player.human(); if (!human) return null;
  const s = M.ball.s, ball = player.holding ? { p: [s.x, s.y, s.z], v: [s.vx, s.vy, s.vz], w: [s.wx, s.wy, s.wz] } : null;
  return encodePose({ seq, t, ep, state: player.state, hand: player.hand, root: mine, human, ball });
}
export const nextSend = (due, t) => Math.max(due + 1000 / 30, t + 8);   // 30 a second, however the frames fall

// One friend's poses, played back on their own delay. Poses come straight from their headset through the room, one hop.
export function stream() {
  const q = [], lags = [], out = { root: {}, human: person(), ball: null, ep: 0 }, ball = [0, 0, 0];
  let delay = 100;
  return {
    push(p, t) {
      if (q.length && p.t <= q.at(-1).t) return false;
      q.push(p); if (q.length > 12) q.shift();
      delay = playout(delay, lags, t - p.t, 8, 30, .75);   // lower than for snapshots: running on covers the late ones
      return true;
    },
    // where they are at room time t: between two poses, or a few frames on from the last one
    sample(t) {
      if (!q.length) return null;
      const T = Math.min(t - delay, q.at(-1).t + AHEAD);
      let k = q.length - 1; while (k > 0 && q[k - 1].t >= T) k--;
      let j = k - 1;
      if (T > q[k].t) while (j > 0 && q[k].t - q[j].t < 20) j--;      // two poses a moment apart say nothing about speed
      const B = q[k], A = q[j] ?? B, span = B.t - A.t;
      const u = A === B || T > B.t && span < 20 ? 1 : Math.max(0, (T - A.t) / span), w = Math.min(1, u);
      const a = A.root, b = B.root, r = out.root, over = Math.max(0, T - B.t) / 1000;
      r.x = a.x + (b.x - a.x) * w + b.vx * over; r.y = a.y + (b.y - a.y) * w; r.z = a.z + (b.z - a.z) * w + b.vz * over;
      r.yaw = a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * w; r.vx = b.vx; r.vz = b.vz;
      between(out.human, A.human, B.human, u);
      out.ball = B.ball ? ball : null; out.state = B.state; out.ep = B.ep;
      if (B.ball) lerp3(ball, (A.ball ?? B.ball).p, B.ball.p, u);
      return out;
    }
  };
}

// remote people are drawn by whatever the app supplies: avatar(spot, hooper, name) -> { pose({head, hands, root, vel}), remove() }
export function avatars(make, name) {
  const all = new Map();
  return {
    pose(i, h, who, root) {
      if (!make) return;
      let a = all.get(i);
      if (!a) all.set(i, a = { av: make(i, h, name(i)), vel: [0, 0, 0] });
      a.vel[0] = root.vx; a.vel[2] = root.vz;
      a.av.pose({ head: who.head, hands: who.hands, root, vel: a.vel });
    },
    drop(i) { all.get(i)?.av.remove?.(); all.delete(i); },
    clear() { for (const i of [...all.keys()]) this.drop(i); }
  };
}
