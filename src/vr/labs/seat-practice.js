// Headless drills. A scripted body plays every practice drill ('play'), then stands there ('idle'); each must end
// with a score where it can, and the two must not score alike.
//   node src/vr/labs/seat-practice.js [drills=spot3,mid,...|first] [seeds=2] [only=id:mode:seed]
import {load, Person} from './seat-sim.js';
import {Match} from '../../match.js';
import {TEAMS} from '../../league.js';
import {HX, BR} from '../../court.js';
import {PhysBall} from '../phys/ball.js';
import {Seat} from '../game/seat.js';
import {Practice, EXTRAS, GAMES} from '../game/practice.js';
import {toTuning, applyToMatch} from '../meta/sliders.js';
import {DRILLS} from '../meta/career.js';

const DT = 1 / 72, STAND = 1.7, LIMIT = 420;
const a = Object.fromEntries(process.argv.slice(2).map(x => x.split('=')));
const bare = a.hands === 'bare';
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// what a competent player does in each drill, one frame at a time
function act(who, seat, M, p, dt, mem) {
  const h = seat.cur, hb = seat.hands, b = M.ball, s = b.s, T = who.app.tracker, hoop = h.side * HX;
  const look = (x, z) => { who.yaw = Math.atan2(x - h.x, z - h.z); };
  const palm = () => Math.hypot(T.hand[1].p.x - s.x, T.hand[1].p.y - s.y, T.hand[1].p.z - s.z);
  const reachFor = (speed = 6, grab = .35) => { who.touch(1, s.x, s.y, s.z, speed); who.hand[1].grip = palm() < grab ? 1 : 0; };
  who.rest(0); who.rest(1); who.hand[0].grip = who.hand[1].grip = 0; who.stick.x = who.stick.y = 0; who.at.y = STAND;
  const holding = b.holder === h && hb.holding;
  if (holding) { const i = hb.hand; who.body(who.hand[i].want, .32, i ? .1 : -.1, 1.25); who.orient(i, 1, 0, .2, 0, 0, 1); who.hand[i].grip = 1; }
  mem.wait -= dt;
  if (who.script) { const sc = who.script; sc.t += dt; sc.run(sc.t); if (sc.t > sc.dur) who.script = null; return; }
  const shoot = () => { look(hoop, 0); if (mem.wait < 0) { mem.wait = 1.2; who.script = who.throwShot(h); } };
  const goal = seat.job.spot, foe = M.on[1 - h.team][0];
  const grabLoose = () => {
    look(s.x, s.z);
    who.walk(h, [s.x + s.vx * .25, s.z + s.vz * .25]);
    if (Math.hypot(s.x - h.x, s.z - h.z) < 1.2) { reachFor(7); if (s.y > 2.1 && mem.wait < 0) { mem.wait = 1; who.tap('a'); } }
  };

  switch (p.id) {
    case 'free': case 'spot3': case 'mid': case 'ft': case 'calibrate':
      if (holding) shoot(); else look(hoop, 0);
      return;
    case 'finish': case 'dunk': {
      const rim = Math.hypot(hoop - h.x, h.z);
      if (rim > 4.6) mem.out = true;
      if (!holding) { look(hoop, 0); who.walk(h, [hoop - h.side * 6, 1.5]); return; }
      if (!mem.out) { look(hoop, 0); who.walk(h, [hoop - h.side * 6, 1.5]); return; }
      look(hoop, 0);
      if (h.r.dnk > 55) { mem.out = false; who.script = who.throwDunk(h); }
      else if (rim > 2) who.walk(h, [hoop - h.side * 1.5, h.z * .5]);
      else { mem.out = false; who.script = who.throwShot(h); }
      return;
    }
    case 'handles': {                               // by hand movement alone, never a button: push it down, meet it, push again
      look(goal?.[0] ?? h.x + 1, goal?.[1] ?? h.z);
      const hand = who.hand[1];
      who.orient(1, 1, 0, 0, 0, 0, -1);
      if (holding) {                                // bring it to the waist, shove it at the floor, let go on the way down
        if (mem.wait > 0) { who.body(hand.want, .32, .2, 1.15); hand.speed = 2; return; }
        who.body(hand.want, .34, .22, .7); hand.speed = 2.6; hand.grip = T.hand[1].p.y > 1 ? 1 : 0;
        return;
      }
      mem.wait = .35;
      who.walk(h, goal);
      who.stick.x *= +(a.stick ?? 1); who.stick.y *= +(a.stick ?? 1);   // stick=0 dribbles on the spot
      if (hb.state !== 'dribble') { mem.lost = (mem.lost || 0) + 1; return; }
      if (s.y > .35 && s.vy < 1 && s.vy > -.5 && !(mem.push > 0)) { mem.push = .2; mem.from = s.y + BR; }    // at the top of its bounce
      else mem.push = (mem.push || 0) - dt;
      const c = Math.cos(who.yaw), n = Math.sin(who.yaw), ax = h.x + n * .34 - c * .22, az = h.z + c * .34 + n * .22;   // your hand travels with you,
      const dx = s.x - ax, dz = s.z - az, k = Math.min(1, .3 / (Math.hypot(dx, dz) || 1));                            // and reaches a little for the ball
      who.local(hand.want, ax + dx * k, mem.push > 0 ? mem.from - .22 : .98, az + dz * k); hand.speed = 3;
      return;
    }
    case 'pass': {
      const aim = seat.aimAt?.[0];
      if (!aim) return;
      look(aim.x, aim.z);
      if (holding && mem.wait < 0) { mem.wait = 1.4; who.tap('y'); }
      return;
    }
    case 'vertical':
      if (p.over) return;
      if (seat.job.text.startsWith('Stand')) { who.body(who.hand[1].want, .1, .2, STAND + .65); return; }
      if (b.holder === h || s.y < 1.8) return;
      look(s.x, s.z);
      who.walk(h, [s.x - Math.sin(who.yaw) * .35, s.z - Math.cos(who.yaw) * .35]);
      if (Math.hypot(s.x - h.x, s.z - h.z) < .75 && mem.wait < 0) {
        mem.wait = 2.5; who.tap('a');
        who.script = {t: 0, dur: 1, run: () => { who.touch(1, s.x, s.y, s.z, 8, .05); who.hand[1].grip = palm() < .3 ? 1 : 0; }};
      }
      return;
    case 'rebound':
      if (b.holder !== h && s.y < 6 && !M.flt?.floor) grabLoose(); else who.walk(h, [hoop - h.side * 1.8, 1]);
      return;
    case 'scrimmage': case 'twos': case 'threes': case 'fours': who.think(seat, M, dt); return;
  }

  // the drills against somebody
  if (holding) { shoot(); return; }
  const H = b.holder;
  if (p.id === 'post') { if (!H && !p.pending) grabLoose(); return; }
  if (!foe) return;
  if (p.id === 'closeout') {
    look(foe.x, foe.z);
    const dx = h.x - foe.x, dz = h.z - foe.z, d = Math.hypot(dx, dz) || 1;
    who.walk(h, [foe.x + dx / d * .8, foe.z + dz / d * .8]);
    if (d < 2.2) who.body(who.hand[1].want, .35, .25, STAND + .55);
    if (d < 1.6 && foe.act?.type === 'shot' && mem.wait < 0) { mem.wait = 1; who.tap('a'); }
    return;
  }
  if (H === foe) {                                  // stay between him and the basket, poke now and then
    look(foe.x, foe.z);
    const ux = -hoop - foe.x, uz = -foe.z, u = Math.hypot(ux, uz) || 1;
    who.walk(h, [foe.x + ux / u * 1.1, foe.z + uz / u * 1.1]);
    who.body(who.hand[1].want, .4, .3, STAND - .1);
    if (Math.hypot(foe.x - h.x, foe.z - h.z) < 1.4 && mem.wait < 0) { mem.wait = 2.5; who.script = {t: 0, dur: .3, run: () => who.touch(1, s.x, s.y, s.z, 6, 0)}; }
    return;
  }
  if (!H && !p.pending) grabLoose();
}

// a player the game has not met takes free throws in a real game: the hands must come away calibrated
function firstThrows() {
  Math.random = mulberry(5);
  const {rig, db, ev} = load();
  const M = new Match({rig, db, ev, teams: [TEAMS[0], TEAMS[7]], qlen: 720, diff: 'pro', ball: new PhysBall()});
  const who = new Person('play', mulberry(9)), tuning = toTuning('pro', M.squad[0][1].r), seat = new Seat(who.app, M, {team: 0, index: 1, tuning}), me = seat.cur;
  M.start(); M.setFT(me, 20);
  let t = 0, wait = 0, thrown = 0;
  while (!seat.calibrated && M.phase === 'ft' && t < 120) {
    t += DT; wait -= DT;
    who.rest(0); who.rest(1); who.hand[1].grip = 0; who.at.y = STAND; who.yaw = Math.atan2(me.side * HX - me.x, -me.z);
    if (M.ball.holder === me && seat.hands.holding) { who.body(who.hand[1].want, .32, .1, 1.25); who.hand[1].grip = 1; }
    const sc = who.script;
    if (sc) { sc.t += DT; sc.run(sc.t); if (sc.t > sc.dur) who.script = null; }
    else if (seat.hands.holding && M.ft.st === 'set' && wait < 0) { wait = 1.5; thrown++; who.script = who.throwShot(me); }
    who.report(DT); who.app.tracker.update(DT, who.frame, who.app); M.tick(DT);
  }
  const ok = seat.calibrated && !seat.hands.calib;
  console.log(`first free throws: ${ok ? 'calibrated' : 'NOT CALIBRATED'} after ${thrown} throws, gain ${seat.hands.cal?.gain}, listening afterwards: ${!!seat.hands.calib}`);
  return ok;
}

function run(id, mode, seed) {
  Math.random = mulberry(seed * 31 + id.length * 7 + 1);
  const {rig, db, ev} = load(), count = {}, bad = [];
  const on = (e, d) => { const k = e === 'violation' ? d.k : e; count[k] = (count[k] || 0) + 1; };
  const M = new Match({rig, db, ev, teams: [TEAMS[0], TEAMS[7]], qlen: 720, diff: 'pro', on, ball: new PhysBall(), rules: {fatigue: false, subs: false}});
  const index = id === 'dunk' || id === 'finish' || id === 'vertical' ? 2 : 1;      // somebody who can leave the floor
  const who = new Person('play', mulberry(seed * 977 + id.length)), tuning = toTuning('pro', M.squad[0][index].r);
  applyToMatch(M, tuning);
  const seat = new Seat(who.app, M, {team: 0, index, tuning});
  M.start();
  let score = null, t = 0, p;
  const flag = text => { if (bad.length < 3) bad.push(`${text} at ${t.toFixed(1)}s ${M.phase} holder ${M.ball.holder?.p.pos ?? '-'} hands ${seat.hands.state} flt ${M.flt?.type ?? '-'} job "${seat.job.text}"`); };
  const mem = {wait: 0, out: true};
  let dribbled = 0, starts = 0;
  try {
    p = new Practice(M, seat, id, {done: v => score = v, scene: who.app.scene});
    while (score === null && t < LIMIT) {
      t += DT;
      if (M.phase === 'brk') M.nextQ();
      if (mode === 'idle') { who.rest(0); who.rest(1); who.hand[0].grip = who.hand[1].grip = 0; who.stick.x = who.stick.y = 0; }
      else act(who, seat, M, p, DT, mem);
      who.report(DT);
      who.app.tracker.update(DT, who.frame, who.app);
      // bare hands: same movements, but no grip to squeeze, only fingers that curl
      if (bare) for (const [i, h] of who.app.tracker.hand.entries()) { h.src = 'hand'; h.curl = who.hand[i].grip ? .6 : 0; h.trig = 0; h.grip = h.curl; }
      M.tick(DT);
      const was = seat.hands.state === 'dribble'; if (was) dribbled += DT; if (was && !mem.was) starts++; mem.was = was;
      const s = M.ball.s, at = who.app.rig.position;
      if (!Number.isFinite(s.x + s.y + s.z + at.x + at.y + at.z)) { flag('NaN'); break; }
      if (id !== 'scrimmage' && !GAMES.some(g => g.id === id) && M.phase !== 'live') { flag(`practice left live play`); break; }
      if (p.over && score === null && t > LIMIT - 5) break;
    }
    p.dispose();
  } catch (e) { flag(e.stack.split('\n').slice(0, 4).join(' / ')); }
  const extra = id === 'calibrate' && mode === 'play' ? JSON.stringify(seat.hands.cal) : '';
  return {id, mode, seed, extra: id === 'handles' && mode === 'play' ? `${bare ? 'bare hands' : 'controllers'}: ${starts} dribbles started, ${dribbled.toFixed(1)} s dribbling, ${mem.lost || 0} frames chasing it` : extra, score, t: Math.round(t), tries: p?.tries ?? 0, made: p?.made ?? 0, bad, job: seat.job.text, count};
}

const ids = a.drills === 'first' ? [] : a.drills?.split(',') ?? [...DRILLS.map(d => d.id), ...EXTRAS.map(d => d.id), ...GAMES.map(d => d.id)];
const list = a.only ? [(([id, mode, seed]) => ({id, mode, seed: +seed}))(a.only.split(':'))]
  : ids.flatMap(id => ['play', 'idle'].flatMap(mode => Array.from({length: mode === 'idle' ? 1 : +(a.seeds ?? 2)}, (_, i) => ({id, mode, seed: i + 1}))));
let failed = a.only || a.drills && a.drills !== 'first' || firstThrows() ? 0 : 1;
for (const job of list) {
  const r = run(job.id, job.mode, job.seed);
  failed += r.bad.length ? 1 : 0;
  console.log(`${r.id.padEnd(10)} ${r.mode} #${r.seed}  score ${String(r.score ?? '-').padStart(3)}  ${String(r.t).padStart(3)}s  made ${r.made}/${r.tries}  "${r.job}" ${r.extra}`);
  for (const b of r.bad) console.log('   FAIL ' + b);
}
console.log(`${list.length - failed}/${list.length} drill runs without a fault`);
process.exit(failed ? 1 : 0);
