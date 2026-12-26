// The host's headset: the real Match runs here, and the host's own seat plays in it exactly as offline. Remote people
// move their own bodies and touch the ball with them; their touches arrive as claims, and this is the one place that
// decides who has the ball. Everything it overrides is undone by stop().
import { Quaternion, Vector3 } from 'three';
import { encodeSnapshot, HOLD } from './wire.js';
import { ACTS, PHYSICAL, STATS, BR, dist, clamp, floor, spot, pack, patches, avatars, stream, myPose, nextSend } from './shared.js';
import * as R from '../game/rules.js';
import { Seat } from '../game/seat.js';
import { toTuning } from '../meta/sliders.js';
import { L, W, HX, RIM_Y } from '../../court.js';
import { wrap } from '../../math.js';

const CATCH_R = .45, STRIP_R = .43, REACH = .9, CONTEST = 100, KEEP = 96, SILENT = 4000;
const QUIET = new Set(['rim', 'board', 'bounce', 'dribble', 'jump', 'squeak', 'land']); // each headset's own ball and feet make these
const xyz = a => ({ x: a[0], y: a[1], z: a[2] });
const palmQ = new Quaternion();

// What the match asks of a person on the floor (h.vr: contest, pass target, bumps, reach fouls) is the seat's own
// code, fed from their pose instead of a headset.
function standIn(M, h, ref, tuning, hands) {
  const hand = () => ({ on: false, p: new Vector3(), n: new Vector3(0, -1, 0), feel() {} });
  const tracker = { head: { p: new Vector3(h.x, 1.7, h.z), q: new Quaternion(), stand: 1.7 }, hand: [hand(), hand()] };
  return Object.assign(Object.create(Seat.prototype), { M, cur: h, ref, tuning, hands, tracker, remote: true, subs: {}, bumpAt: 0, had: false, tap: null });
}
function follow(vr, human) {
  const T = vr.tracker;
  T.head.p.fromArray(human.head.p); T.head.q.fromArray(human.head.q);
  human.hands.forEach((a, k) => { const t = T.hand[k]; t.on = a.on; t.p.fromArray(a.p); t.n.set(0, -1, 0).applyQuaternion(palmQ.fromArray(a.q)); });
}

export function createAuthority({ M, player, me, now, he, send, sendSnapshot, sendPose, onOver, onPause, avatar, lineup, name }) {
  const P = patches(), remote = new Map(), av = avatars(avatar, name), mine = floor(M, me);
  const house = M.users.find(u => u.cur === mine)?.tuning, strict = house?.travel ?? 1;   // the host's sliders rule for all
  const history = Array.from({ length: KEEP }, () => ({ t: -1, holder: -1, hold: 0, vy: 0, p: [0, 0, 0] }));
  const events = [], pending = [], cool = new Map(), used = new Map(), stun = new Float64Array(10);
  const view = { mine: false, holder: -1, foe: false, ep: 0, at: 0 };
  let people = mine ? [mine] : [], roster = [];
  const quiet = new Set();          // ids of headsets that stopped sending
  let hp = 0, ep = 0, held = spot(M, M.ball.holder), seq = 0, depth = 0, granting = false, waited = 0, idle = 0, nextSnap = 0, nextPose = 0, poseSeq = 0, nextSave = 0, breakOver = 0, last = now();
  let paused = false, pausedAt = 0, wanted = null, resumeAt = 0, ended = null;
  const event = e => { e.at = now(); events.push(e); };
  const at3 = () => [M.ball.s.x, M.ball.s.y, M.ball.s.z];
  M.rules.subs = 0;                          // a floor spot keeps its player for the whole game

  for (const h of M.squad.flat()) {
    for (const n of ACTS) if (typeof h[n] === 'function') P.set(h, n, f => function (...a) {
      const r = remote.get(this);
      if (r && PHYSICAL.has(n)) return false;  // a remote person does these with their own body
      // only the outermost call is replayed: the puppets run the same hooper code underneath it
      if (!depth && !r && this !== mine && spot(M, this) >= 0 && !a.some(x => typeof x === 'function')) event({ k: 'act', i: spot(M, this), n, a: pack(M, a) });
      depth++; try { return f.apply(this, a); } finally { depth--; }
    });
    P.set(h, 'update', f => function (dt) { depth++; try { f.call(this, dt); } finally { depth--; } const r = remote.get(this); if (r) place(r); });
    P.set(h, 'ballLogic', f => function (dt) { const r = remote.get(this); if (r?.pose && this.hasBall) carry(r); else f.call(this, dt); });
  }
  P.set(M, 'emit', f => (e, d) => {
    f.call(M, e, d);
    if (e === 'sfx' && QUIET.has(d.n)) return;
    // The end is its own message, sent behind the last events: the server relays nothing of a game once it has heard it.
    if (e === 'over') ended = { score: [...M.score], byq: M.byq, box: box() };
    else event({ k: 'emit', e, d: pack(M, d) ?? null });
  });
  P.set(M, 'tick', f => dt => { if (!paused) f.call(M, dt); });
  // no body gathers a ball for a remote person: only the arbiter, on their claim
  P.set(M, 'take', f => (h, how) => { if (granting || !remote.has(h)) f.call(M, h, how); });
  P.set(M, 'loose', f => dt => {
    if (player.holding) return;
    if (waited < .25 && (pending.length || handsNear(at3(), BR + .35))) { waited += dt; return; } // a person is about to have it
    for (let i = 0; i < people.length; i++) { stun[i] = people[i].stun; people[i].stun = 1; }      // no dice for people
    f.call(M, dt);
    for (let i = 0; i < people.length; i++) people[i].stun = stun[i];
  });
  // shootaround: no clock; a ball that rolls away comes back to whoever is closest
  P.set(M, 'pracTick', () => dt => {
    M.clock = M.qlen; M.sc = 24;
    const s = M.ball.s;
    idle = M.ball.holder || player.holding ? 0 : idle + dt;
    if (!(idle > 8 || idle > 1 && (Math.abs(s.x) > L + 1.5 || Math.abs(s.z) > W + 1.5))) return;
    idle = 0;
    const d = h => Math.hypot(h.x - s.x, h.z - s.z), to = [...people].sort((a, b) => d(a) - d(b))[0];
    if (to) M.feedBack(to);
  });

  /* ---------- remote people ---------- */
  const handsOf = i => i === me ? player.human()?.hands : remote.get(floor(M, i))?.pose?.human.hands;
  const reached = (i, p) => !!handsOf(i)?.some(a => a.on && dist(a.p, p) < REACH);
  function handsNear(p, r, but) {
    for (let i = 0; i < 10; i++) if (i !== but && handsOf(i)?.some(a => a.on && dist(a.p, p) < r)) return true;
    return false;
  }
  function join(i, id) {
    const h = floor(M, i), r = { i, id, h, from: stream(), pose: null, at: null, heard: now(), ref: new R.Referee(), wait: 0 };
    h.clear(); h.ai.reset();
    h.vr = standIn(M, h, r.ref, house ?? toTuning({}, h.r), {
      get state() { return HOLD[r.pose?.state ?? 0]; }, get hand() { return r.pose?.hand ?? 1; }, strip: (v, w) => M.ball.free(v, 0, w)
    });
    h.body.palm = (k, extra) => h.vr.palm(k, extra);
    const tell = (fn, o) => event({ k: 'user', i, fn, ...o }), at = x => spot(M, x) >= 0 ? spot(M, x) : undefined;
    r.user = {
      cur: h, team: h.team, drive() {},
      onTake: (x, how) => tell('onTake', { h: at(x), how }),
      onPass: to => tell('onPass', { h: at(to) }),
      onSetup: () => { r.ref.reset(); r.wait = 0; h.vr.tap = null; tell('onSetup', { x: h.x, z: h.z, yaw: wrap(h.yaw) }); },
      onPoss: () => { r.ref.reset(); tell('onPoss'); },
      wantInb: () => false, wantFT: () => false,
      tipJump: () => (r.pose?.root.y ?? 0) > .12
    };
    remote.set(h, r); M.users.push(r.user);
  }
  function drop(r) {
    remote.delete(r.h); M.users.splice(M.users.indexOf(r.user), 1); av.drop(r.i); r.h.vr = null; delete r.h.body.palm; r.h.ai.reset();
    if (M.high?.me === r.h) M.high = null;          // a teammate on the way to touch their hand has nobody to meet
    // the match calls an inbound thrown when it asks for the pass, but theirs was their own arm's to make: the CPU must
    if (M.inb?.by === r.h && M.ball.holder === r.h) M.inb.sent = false;
  }
  // who is on the floor: the room's people, less any headset that has stopped sending
  function seats() {
    const want = new Map(roster.filter(m => m.on && m.slot >= 0 && m.slot !== me && !quiet.has(m.id)).map(m => [m.slot, m.id]));
    for (const r of [...remote.values()]) if (want.get(r.i) !== r.id) drop(r);
    for (const [i, id] of want) if (!remote.has(floor(M, i))) join(i, id);
    people = mine ? [...remote.keys(), mine] : [...remote.keys()];
    if (!M.practice) return;
    for (const t of [0, 1]) M.on[t] = M.squad[t].slice(0, 5).filter(h => people.includes(h));
    if (M.ball.holder && !people.includes(M.ball.holder)) { M.ball.holder = null; if (people.length) M.feedBack(people[0]); }
    lineup?.();
  }
  function place(r) {
    const f = r.at = r.from.sample(now()); if (!f) return;
    const h = r.h, { root, human } = f;
    h.x = root.x; h.y = root.y; h.z = root.z; h.yaw = root.yaw; h.vx = root.vx; h.vz = root.vz;
    h.it.x = clamp(h.vx / 4.5, -1, 1); h.it.z = clamp(h.vz / 4.5, -1, 1); h.it.face = h.yaw; h.it.sprint = Math.hypot(h.vx, h.vz) > 4;
    h.dr.live = f.state === 1 && M.ball.holder === h;
    h.hup = human.hands.some(x => x.on && x.p[1] > human.head.p[1]) ? .5 : 0;
    follow(h.vr, human);
    av.pose(r.i, h, human, h);
  }
  function carry(r) {
    const s = M.ball.s, b = r.pose.ball;
    if (b) { [s.x, s.y, s.z] = r.at?.ball ?? b.p; [s.vx, s.vy, s.vz] = b.v; [s.wx, s.wy, s.wz] = b.w; }
  }
  // the rulebook covers remote people too; their own headset only shows the game
  function referee(r, dt) {
    const h = r.h;
    if (r.pose && M.phase === 'live') h.vr.fouled();    // a CPU reach: their ball or their arm
    if (M.ball.holder !== h || !r.pose) { r.ref.reset(); r.wait = 0; return; }
    if (M.phase === 'live') {
      const state = r.pose.state === 1 ? 'dribble' : r.pose.state ? 'held' : 'free';
      let call = r.ref.update(dt, state, h.x, h.z, h.y > .04, h.speed, false, strict);
      if (!call && M.inb0?.by !== h && R.outside(M, h)) call = 'OUT OF BOUNDS';
      if (call) { r.ref.reset(); R.violation(M, h, call); }
    } else if (R.inbound(M, h) && M.inb.st === 'ready') {
      if ((r.wait += dt) > 5) { r.wait = 0; R.violation(M, h, '5 SECONDS'); }
    } else if (M.phase === 'ft' && M.ft.st === 'set' && M.ft.t > 10) {
      M.emit('violation', { k: '10 SECONDS', t: h.team }); M.ball.holder = null; R.loose(M, h);
    }
  }

  /* ---------- who has the ball ---------- */
  function holdState() {
    const h = M.ball.holder; if (!h) return 0;
    const r = remote.get(h);
    if (r) return r.pose?.state || 2;
    if (h === mine) return player.state || 2;
    return h.dr.live ? 1 : h.act ? 3 : 2;
  }
  function track() { const i = spot(M, M.ball.holder); if (i !== held) { held = i; ep = (ep + 1) & 65535; waited = 0; } }
  function remember() {
    const e = history[hp = (hp + 1) % KEEP], s = M.ball.s;
    e.t = now(); e.holder = held; e.hold = holdState(); e.vy = s.vy; e.p[0] = s.x; e.p[1] = s.y; e.p[2] = s.z;
  }
  // The recent moment, with the ball held by `holder` (-1: free), that best matches what the claimant touched.
  // Their picture is extrapolated and smoothed, so it sits a few frames either side of the stamp.
  function saw(c, holder) {
    let best = null, gap = 9;
    for (const e of history) if (e.holder === holder && e.t >= c.at - 150 && e.t <= c.at + 50) { const d = dist(c.p, e.p); if (d < gap) { gap = d; best = e; } }
    return best && { p: best.p, hold: best.hold, vy: best.vy, gap };
  }
  const catchUp = at => { const d = Math.min(.6, (now() - at) / 1000); if (d > .004) M.ball.update(d, (k, v, s) => M.ballEv(k, v, s)); };

  function catchBall(i, c, near) {
    const h = floor(M, i), was = saw(c, -1), f = M.flt;
    if (M.ball.holder === h) return true;
    if (M.ball.holder || !was || was.gap > CATCH_R || !near) return false;
    if (M.phase === 'tip' || M.phase === 'ft' || M.phase === 'over' || M.phase === 'inb' && M.inb.by !== h) return false;
    M.ball.set(c.p);
    if (M.phase === 'live') {
      granting = true; M.take(h, f?.type === 'pass' ? (f.by.team === h.team ? 'pass' : 'steal') : f?.type === 'shot' ? 'reb' : 'loose'); granting = false;
    } else { M.ball.holder = h; M.flt = null; if (M.phase === 'inb') M.inb.t2 = M.inb.t; }
    return true;
  }
  function strip(i, c) {
    const h = floor(M, i), o = M.ball.holder, t = now();
    if (!o || o.team === h.team || M.phase !== 'live' || t < (cool.get(i) ?? 0)) return false;
    cool.set(i, t + 800);
    const was = saw(c, spot(M, o));
    if (!was || was.hold === 3 || was.gap > STRIP_R || !reached(i, c.p)) return false;
    R.steal(M, h, o, xyz(c.v.map(v => clamp(v, -6, 6))));
    return true;
  }
  // a palm on a free ball: a block, a deflection or a tip
  function tap(i, c) {
    const h = floor(M, i), f = M.flt, was = saw(c, -1);
    if (M.ball.holder || !was || was.gap > CATCH_R || !reached(i, c.p) || Math.hypot(...c.v) > 20) return false;
    // The jump ball, judged on the toss they swung at: if the match has re-tossed since, play it from where they hit it.
    if (M.phase === 'tip') {
      if (!remote.has(h) || !M.tip.c.includes(h) || f?.type !== 'tip' || was.vy >= 1 || was.p[1] < 1.6) return false;
      h.vr.tap = { x: c.v[0], z: c.v[2] }; M.ball.set(c.p); M.tip.st = 1;
      return true;
    }
    if (M.phase !== 'live') return false;
    const theirs = f?.by && f.by.team !== h.team;
    if (theirs && f.type === 'shot' && !f.done && !f.hit && f.t < 1) R.block(M, h, f, Math.hypot(...c.v) > 3);
    else if (theirs && f.type === 'pass') R.deflect(M, h, f);
    else R.loose(M, h, { reb: f?.type === 'shot' });
    M.ball.set(c.p); M.ball.free(c.v, 0, c.w);
    catchUp(c.at);
    return true;
  }
  // the ball left a remote hand: their throw is what happens, and the rulebook reads it as it reads the host's
  function release(i, c) {
    const h = floor(M, i);
    if (M.ball.holder !== h || dist(c.p, at3()) > REACH || Math.hypot(...c.v) > 20) return false;
    const ft = M.phase === 'ft' && M.ft.h === h && M.ft.st === 'set', inb = R.inbound(M, h), speed = Math.hypot(...c.v);
    if (speed < (ft ? 2.5 : 1.8) && (ft || inb)) return false;                        // a fumble: it stays theirs
    const t = { kind: c.kind ?? 'drop', p: xyz(c.p), v: xyz(c.v), w: xyz(c.w) };
    M.ball.set(c.p); M.ball.free(c.v, 0, c.w); h.dr.live = false;
    if (M.phase === 'live' || ft || inb) {
      const flight = inb ? null : R.atBasket(ft ? { ...t, kind: 'shot' } : t);
      if (flight && !ft && flight.made && t.p.y > RIM_Y - .05 && Math.hypot(t.p.x - h.side * HX, t.p.z) < .45) R.dunk(M, h, false, .15);
      else if (flight) R.shot(M, h, t, flight, { feet: h, strict, ft });
      else if (speed < 1.8) R.loose(M, h);
      else R.pass(M, h, t);
    }
    catchUp(c.at);
    return true;
  }

  function verdict(i, ok) {
    track();
    if (i !== me) event({ k: 'verdict', i, ep, ok: !!ok });
  }
  // competing grabs at the same ball: the earlier view of it wins, then the nearer hand
  function settle() {
    const gap = x => saw(x.c, -1)?.gap ?? 9;
    pending.sort((a, b) => Math.abs(a.c.at - b.c.at) < 8 ? gap(a) - gap(b) : a.c.at - b.c.at);
    for (const x of pending.splice(0)) verdict(x.i, catchBall(x.i, x.c, x.near));
  }
  function claim(i, c, lag = 0) {
    if (c.k === 'pause' || c.k === 'resume') return pause(i, c.k === 'pause');
    const h = floor(M, i), t = now();
    if (!h || i !== me && !remote.has(h)) return;
    if (paused || !c.p || !c.v) return verdict(i, false);
    c.w ??= [0, 0, 0];
    c.at = clamp(c.at, t - Math.min(600, lag + 300), t);   // nobody rewinds further than their own connection explains
    if (c.k === 'catch') {
      // the hand is judged as it was when it closed: it has moved on by the time any rival has been waited for
      pending.push({ i, c, near: reached(i, c.p), due: handsNear(c.p, 1.5, i) ? t + CONTEST : t });
      if (pending[0].due <= t) settle();
      return;
    }
    if (pending.some(x => x.i === i)) settle();
    verdict(i, c.k === 'release' ? release(i, c) : c.k === 'strip' ? strip(i, c) : tap(i, c));
  }
  // The host's seat rules on everything its hands do, except taking the ball from a remote person.
  const own = c => { if (c.k === 'strip') claim(me, c); };

  /* ---------- pause, snapshot, takeover ---------- */
  function pause(i, on) {
    if (!on) { if (paused) resumeAt ||= now() + 3000; wanted = null; return; }
    if (paused) resumeAt = 0;
    else if (i === me || M.practice || (used.get(i) ?? 0) < 3) wanted = i;
  }
  function pauseClock(t) {
    if (wanted !== null && (wanted === me || M.practice || ['pre', 'dead', 'brk', 'ft', 'inb'].includes(M.phase))) {
      paused = true; pausedAt = t; resumeAt = 0; used.set(wanted, (used.get(wanted) ?? 0) + 1); wanted = null; onPause(true);
    }
    if (paused && (resumeAt && t >= resumeAt || t - pausedAt > 60000)) { paused = false; resumeAt = 0; onPause(false); }
  }
  const ten = () => Array.from({ length: 10 }, (_, i) => floor(M, i));
  const box = () => ten().map(h => h ? STATS.map(k => Math.round(h.st[k])) : []);
  function snapshot() {
    const s = M.ball.s, players = [];
    for (let i = 0; i < 10; i++) {
      const h = floor(M, i);
      if (!h || !M.on[h.team].includes(h)) continue;
      players.push({ i, x: h.x, y: h.y, z: h.z, yaw: h.yaw, vx: h.vx, vz: h.vz, sta: h.sta, stance: h.it.stance || 0, sprint: !!h.it.sprint, live: !!h.dr.live, hand: h.hand & 1, human: i === me ? !!player.human() : !!remote.get(h)?.pose });
    }
    const H = M.ball.holder, inb = M.phase === 'inb' ? M.inb?.by : null, ft = M.phase === 'ft' ? M.ft?.h : null;
    return {
      seq: seq++, t: now(), he: he(), phase: M.phase, q: M.q, clock: M.clock, sc: M.sc, score: M.score, poss: M.poss, fouls: M.fouls, to: M.to, paused, dir0: M.dir[0], mustClear: M.mustClear,
      inbBy: spot(M, inb), ftBy: spot(M, ft),
      ball: { p: at3(), v: [s.vx, s.vy, s.vz], w: [s.wx, s.wy, s.wz], q: M.ball.q, bs: 0, holder: held, state: holdState(), hand: H ? H.hand & 1 : 0, ep, ph: H?.dr.ph ?? 0, inn: s.in, made: s.made },
      players
    };
  }
  // what a new authority needs that a snapshot does not carry
  function checkpoint() {
    const f = M.flt;
    return {
      byq: M.byq, tip: M.tipW || 0, heat: ten().map(h => h?.heat || 0), box: box(),
      ft: M.phase === 'ft' ? { h: spot(M, M.ft.h), n: M.ft.n, i: M.ft.i } : null,
      inb: (M.phase === 'inb' || M.phase === 'dead') && M.inb ? { x: M.inb.x, z: M.inb.z } : null,
      f: f?.type === 'shot' && !f.done ? { by: spot(M, f.by), val: f.val, kind: f.kind, make: f.make, ft: !!f.ft, c: f.c } : null
    };
  }

  return {
    kind: 'authority',
    get paused() { return paused; },
    get epoch() { return ep; },
    remote: h => remote.has(h),
    claim,
    pose(p) {
      if (quiet.delete(p.from)) seats();
      for (const r of remote.values()) if (r.id === p.from) {
        p.root.x = clamp(p.root.x, -L - 1.5, L + 1.5); p.root.z = clamp(p.root.z, -W - 1.5, W + 1.5); p.root.y = clamp(p.root.y, 0, 1.2);
        if (!r.from.push(p, now())) return;
        r.heard = now(); r.pose = p;
      }
    },
    // the room changed: a person takes over a CPU player, or hands one back
    sync(members) { roster = members; seats(); },
    // carry on a match this headset was only watching a moment ago
    resume({ snap, cp }) {
      ep = snap ? (snap.ball.ep + 1) & 65535 : 0; held = spot(M, M.ball.holder);
      if (cp) {
        M.byq = cp.byq; M.tipW = cp.tip;
        ten().forEach((h, i) => { if (!h) return; h.heat = cp.heat[i]; cp.box[i].forEach((v, k) => h.st[STATS[k]] = v); });
      }
      if (M.practice) { M.phase = 'live'; return; }
      for (const t of [0, 1]) M.coach[t].reset(t === M.poss, 'inb');
      M.flt = M.next = M.pendF = M.reb = M.inb0 = null; M.pt = 0;
      if (M.phase === 'live') {
        M.fc = true; M.bc = 0;
        const f = cp?.f;
        if (!M.ball.holder) M.flt = f && M.ball.s.y > 1 ? { type: 'shot', by: floor(M, f.by), val: f.val, kind: f.kind, make: f.make, ft: f.ft, c: f.c, pl: null, t: .5, blk: new Set(), hum: true } : { type: 'loose', t: 0 };
      } else if (M.phase === 'inb' || M.phase === 'dead') M.setInb(M.poss, cp?.inb?.x ?? 0, cp?.inb?.z ?? W + .42);
      else if (M.phase === 'ft') { if (cp?.ft) { M.setFT(floor(M, cp.ft.h), cp.ft.n); M.ft.i = cp.ft.i; } else M.setInb(M.poss, 0, W + .42); }
      else if (M.phase === 'tip' || M.phase === 'pre') M.start();
      else if (M.phase === 'brk') breakOver = now() + 20000;   // the app's own break timer normally gets there first
    },
    frame() {
      const t = now(), dt = Math.min(.1, (t - last) / 1000); last = t;
      if (mine) {                                   // before track(): a thrown or stripped ball is judged against who had it
        view.holder = held; view.ep = ep; view.at = t; view.foe = held >= 0 && (held / 5 | 0) !== mine.team && remote.has(floor(M, held));
        player.frame(t, view, own);
      }
      // a headset taken off sends nothing: the CPU plays on for them, rather than the game waiting
      for (const r of remote.values()) if (t - r.heard > SILENT) { quiet.add(r.id); seats(); break; }
      if (pending.length && t >= pending[0].due) settle();
      if (!paused) for (const r of remote.values()) referee(r, dt);
      track(); remember(); pauseClock(t);
      if (breakOver && t >= breakOver) { breakOver = 0; if (M.phase === 'brk') M.nextQ(); }
      if (t >= nextSave) { nextSave = t + 1000; event({ k: 'state', d: checkpoint() }); }
      if (t >= nextPose) {                          // your own head and hands go to everyone directly, like theirs
        nextPose = nextSend(nextPose, t);
        const u = myPose(M, player, mine, poseSeq++, t, ep); if (u) sendPose(u);
      }
      if (t < nextSnap) return;
      nextSnap = Math.max(nextSnap + 1000 / 30, t + 8);
      while (events.length) send({ t: 'ev', l: events.splice(0, 32) });
      sendSnapshot(encodeSnapshot(snapshot()));
      if (ended) { onOver(ended); ended = null; }
    },
    stop() { for (const r of [...remote.values()]) drop(r); P.undo(); av.clear(); }
  };
}
