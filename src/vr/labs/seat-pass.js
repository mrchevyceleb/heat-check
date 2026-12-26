// Passes thrown to a person who is moving: a teammate releases, the scripted body does one of six things, and
// we count what ends up in a hand. Real Seat, HandBall and PhysBall; no browser.
//   node src/vr/labs/seat-pass.js [n=20] [assist=.65]
import {load, Person} from './seat-sim.js';
import {Match} from '../../match.js';
import {TEAMS} from '../../league.js';
import {PhysBall} from '../phys/ball.js';
import {Seat} from '../game/seat.js';
import {toTuning, applyToMatch, PRESETS} from '../meta/sliders.js';
import {HX, W} from '../../court.js';

const args = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
const N = +(args.n ?? 20), DT = 1 / 72, STAND = 1.7;
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const {rig, db, ev} = load();
Math.random = mulberry(1);
const M = new Match({rig, db, ev, teams: [TEAMS[0], TEAMS[1]], qlen: 6000, diff: 'pro', on: () => {}, ball: new PhysBall()});
const who = new Person('play', mulberry(2));
const tuning = toTuning({...PRESETS.pro, ...(args.assist != null && {aCatch: +args.assist})}, M.squad[0][0].r);
applyToMatch(M, tuning);
who.app.save = {data: {rewards: {on: {}}}};
const seat = new Seat(who.app, M, {team: 0, index: 0, tuning}), me = seat.cur;
M.start();
for (const c of M.coach) c.think = () => {};
const P = M.on[0][1], D = M.on[1][0], others = M.all.filter(h => h !== me && h !== P);

// hands, in the body's own terms
const POSES = {
  chest: () => { for (const i of [0, 1]) { who.body(who.hand[i].want, .32, i ? .13 : -.13, STAND - .42); who.orient(i, 0, 0, 1, 1, 0, 0); } },
  raised: () => { who.rest(0); who.body(who.hand[1].want, .25, .25, STAND + .22); who.orient(1, 0, 0, 1, 1, 0, 0); },
  low: () => { for (const i of [0, 1]) { who.body(who.hand[i].want, .34, i ? .13 : -.13, .66); who.orient(i, 0, 0, 1, 1, 0, 0); } },   // reaching for a bounce pass
  down: () => { for (const i of [0, 1]) { who.body(who.hand[i].want, .03, i ? .25 : -.25, .76); who.orient(i, 0, 0, -1, 0, i ? -1 : 1, 0); } },
};
let go = null;   // the direction you are running in, on the court
function frame(pose, look) {
  who.yaw = Math.atan2(look.x - me.x, look.z - me.z);
  POSES[M.flt?.kind === 'bounce' && pose !== 'down' ? 'low' : pose]();
  for (const i of [0, 1]) { const s = M.ball.s, p = who.app.tracker.hand[i].p; who.hand[i].grip = pose !== 'down' && !M.ball.holder && Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) < .45 ? 1 : 0; }
  who.stick.x = who.stick.y = 0;
  if (go) {   // a jog of 3.8 m/s or so, pushed on the stick
    const fx = Math.sin(who.yaw), fz = Math.cos(who.yaw);
    who.stick.y = -(go.x * fx + go.z * fz); who.stick.x = -go.x * fz + go.z * fx;
  }
  who.report(DT); who.app.tracker.update(DT, who.frame, who.app);
  M.tick(DT);
}

function trial(seed, how, pose, opts = {}) {
  const rnd = mulberry(seed * 977 + 13);
  Math.random = mulberry(seed * 31 + 7);
  const side = me.side, across = rnd() < .5 ? -1 : 1, far = 4 + rnd() * 5, kind = opts.kind ?? (seed % 20 < 14 ? 'chest' : seed % 20 < 17 ? 'bounce' : 'lob');
  const from = {x: side * (HX - 12.5), z: rnd() * 2 - 1}, at = {x: from.x + side * far, z: -across * 1.6};
  go = null;
  seat.hands.reset(); seat.ref.reset(); M.flt = null; M.phase = 'live'; M.poss = 0; M.sc = 24; M.clock = 600; M.fc = true; M.bc = 0; M.pendF = M.reb = null;
  others.forEach((h, i) => { h.clear(); h.stun = 0; h.place(-side * (HX - 1 - (i % 5)), (i < 5 ? 1 : -1) * (W - .5), 0); h.vx = h.vz = 0; });
  P.clear(); P.place(from.x, from.z, Math.atan2(at.x - from.x, at.z - from.z)); P.vx = P.vz = 0;
  me.place(at.x, how === 'stand' ? 0 : at.z - across * 1.2, -side * Math.PI / 2); me.vx = me.vz = seat.vx = seat.vz = 0; seat.lastX = undefined;
  M.ball.holder = P; P.bal = [0, 1.25, .35]; P.noDrib = false;
  const rimward = () => { const dx = side * HX - me.x, dz = -me.z, d = Math.hypot(dx, dz) || 1; return d > 1.2 ? {x: dx / d, z: dz / d} : null; };
  const run = how === 'stand' ? null : how === 'drive' ? rimward() : {x: 0, z: across};
  for (let i = 0; i < 43; i++) { go = run; frame(pose, P); }        // up to speed before the ball leaves
  M.ball.holder = P;
  const had = D.st.stl;
  const speed = Math.hypot(me.vx, me.vz);
  if (opts.feed) { P.place(-side * (HX - 1), W - .5, 0); M.ball.holder = null; M.ball.set([from.x, 1.3, from.z]); M.feedBack(me); }
  else M.releasePass(P, {to: me, kind});
  const f = M.flt, T = f.T;
  if (opts.defender) {   // a step off the line from the ball to where the run leads, so the spot does not depend on how the pass is thrown
    const s = M.ball.s, ex = me.x + me.vx * .62 - s.x, ez = me.z + me.vz * .62 - s.z, l = Math.hypot(ex, ez) || 1;
    const along = .35 + (seed * 7 % 11) / 22, off = (seed & 1 ? 1 : -1) * (.3 + rnd() * .5);
    D.place(s.x + ex * along - ez / l * off, s.z + ez * along + ex / l * off, 0); D.vx = D.vz = 0;
  }
  let t = 0, miss = 9, stolen = false;
  const path = [{x: M.ball.s.x, z: M.ball.s.z}];
  while (t < T + .8) {
    t += DT;
    if (how === 'stop' || how === 'half' && t > T / 2) go = null;
    else if (how === 'back') go = {x: 0, z: -across};
    else if (how === 'cut' || how === 'drive') go = rimward();
    frame(pose, P);                          // your body stays turned to the passer; only hands meet the ball
    if (M.ball.holder === me) break;
    const s = M.ball.s, c = seat.catchPoint();
    if (M.flt === f) path.push({x: s.x, z: s.z});
    if (M.flt === f) miss = Math.min(miss, Math.hypot(s.x - c.x, s.y - c.y, s.z - c.z));
    if (M.ball.holder && M.ball.holder.team === 1 || M.flt?.type === 'loose' && M.flt.by?.team === 1) { stolen = true; break; }
    if (M.phase !== 'live') break;
  }
  // how far the flight bows off the straight line it would look like from above
  const a = path[0], b = path.at(-1), l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  const bow = Math.max(...path.map(q => Math.abs((q.x - a.x) * (b.z - a.z) - (q.z - a.z) * (b.x - a.x)) / l));
  return {bow, caught: M.ball.holder === me, miss: M.ball.holder === me ? 0 : miss, stolen: stolen || !!D.st.stl && D.st.stl > had, bend: f.bend ?? 0, shift: Math.hypot(f.mx ?? 0, f.mz ?? 0), speed, T, kind};
}

const median = a => a.slice().sort((x, y) => x - y)[a.length >> 1] ?? 0;
const MOVES = [['stand', 'standing'], ['on', 'running on'], ['drive', 'already cutting to the rim'], ['stop', 'stops at release'], ['half', 'stops halfway'], ['cut', 'turns for the rim at release'], ['back', 'turns back at release']];
let top = 0, shift = 0, bowed = 0;
function row(label, list, extra = '') {
  for (const r of list) { top = Math.max(top, r.bend); shift = Math.max(shift, r.shift); if (r.caught) bowed = Math.max(bowed, r.bow); }
  const missed = ['chest', 'bounce', 'lob'].map(k => `${k[0]}${list.filter(r => !r.caught && r.kind === k).length}`).join(' ');
  console.log(label.padEnd(30), `caught ${String(list.filter(r => r.caught).length).padStart(2)}/${list.length}`,
    `| defender got it ${list.filter(r => r.stolen).length}`, `| missed by ${median(list.filter(r => !r.caught).map(r => r.miss)).toFixed(2)} m`,
    `| missed ${missed}`, extra);
}
const many = (how, pose, opts, n = N) => Array.from({length: n}, (_, k) => trial(k + 1, how, pose, opts));
console.log(`catch assist ${tuning.catch}, ${N} passes a row, same seeds every run`);
let sum = [];
for (const pose of ['chest', 'raised']) for (const [how, label] of MOVES) { const list = many(how, pose); sum.push(...list); row(`${pose}: ${label}`, list); }
console.log(`all moving-and-standing passes: ${sum.filter(r => r.caught).length}/${sum.length}; running speed ${median(sum.filter(r => r.speed > 1).map(r => r.speed)).toFixed(1)} m/s, flight ${median(sum.map(r => r.T)).toFixed(2)} s`);
// one dice roll a pass, so these need far more passes than the rest
for (const [how, label] of [['stand', 'standing'], ['on', 'running'], ['drive', 'cutting'], ['stop', 'stopping']]) row(`defender in the lane, ${label}`, many(how, 'chest', {defender: true, kind: 'chest'}, N * 20));
row('arms down, standing', many('stand', 'down'));
row('arms down, running on', many('on', 'down'));
row('ball returned, standing', many('stand', 'chest', {feed: true}));
row('ball returned, running on', many('on', 'chest', {feed: true}));
row('ball returned, stops', many('stop', 'chest', {feed: true}));
console.log(`largest correction ${top.toFixed(1)} m/s2; furthest any pass was moved off its thrown line ${shift.toFixed(2)} m; most a caught one bows off straight ${bowed.toFixed(2)} m`);
