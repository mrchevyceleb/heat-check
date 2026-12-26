// Everyone but the host: a puppet of the host's Match. Players, ball, score and clock come from its snapshots;
// this headset's own player, and its touches on the ball, show at once and are then confirmed.
import { clamp, floor, unpack, patches, avatars, playout, stream, myPose, nextSend } from './shared.js';
import { Ball } from '../../ball.js';
import { wrap } from '../../math.js';

const NOOP = () => {};
// everything in Match that decides something: a puppet never decides
const DECIDES = ['releaseShot', 'releasePass', 'trySteal', 'onDunk', 'onMove', 'onFake', 'onGather', 'onTakeoff', 'take', 'turn', 'foul', 'charge', 'block', 'dead', 'check', 'setInb', 'setFT', 'giveFT', 'timeout', 'endQ', 'nextQ', 'score_'];
const MOTION = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'wx', 'wy', 'wz'];

export function createReplica({ M, player, me, now, send, sendPose, onPause, avatar, lineup, name }) {
  const P = patches(), av = avatars(avatar, name), mine = floor(M, me);
  const snaps = [], queue = [], lags = [], probe = new Ball(), friends = new Map(), shown = new Array(10);
  const target = Array.from({ length: 10 }, () => ({ h: null, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0 }));
  let delay = 100, cp = null, seen = now(), seq = 0, nextPose = 0, paused = false, onFloor = 1023;
  let owed = 0, owedUntil = 0, predicted = false, floorEp = -1, givenEp = -1;     // claims the host has not answered yet
  let replaying = false, grip = -1;                                              // whose own stream has the ball in hand
  M.rules.subs = 0;
  for (const n of DECIDES) P.set(M, n, () => NOOP);
  P.set(M, 'tick', () => tick);
  // the host's events are the only ones: what the local seat would rule on its own is dropped
  P.set(M, 'emit', f => (e, d) => { if (replaying) f.call(M, e, d); });
  // and its seat only moves this body and these hands: what it would call or knock loose is the host's to decide
  for (const u of M.users) {
    for (const n of ['defend', 'fouled', 'whistle', 'touched']) if (u[n]) P.set(u, n, () => NOOP);
    if (u.caught) P.set(u, 'caught', () => () => { if (M.phase === 'tip') u.hands.drop(); });
  }

  const fresh = s => floorEp < 0 || ((s.ball.ep - floorEp) & 65535) < 32768;
  const owns = () => { const s = snaps.at(-1); return !!mine && (owed || !s || !fresh(s) ? predicted : s.ball.holder === me); };
  // Not the swish: a ball steered toward the host's can skip the rim, so whether it went in comes from the host.
  const sound = (k, v, s) => {
    if (k !== 'rim' && k !== 'board' && k !== 'floor') return;
    replaying = true;
    M.sfx(k === 'floor' ? 'bounce' : k, [s.x, s.y, s.z], clamp(v / 6, .1, 1.2));
    replaying = false;
  };

  function user(e) {
    if (e.fn === 'onSetup') mine.place(e.x, e.z, e.yaw);
    const h = e.h === undefined ? null : floor(M, e.h);
    for (const u of M.users) if (e.fn === 'onTake') u.onTake?.(h, e.how); else if (e.fn === 'onPass') u.onPass?.(h); else u[e.fn]?.();
  }
  function play(e) {
    if (e.k !== 'emit') { const h = floor(M, e.i); if (h && h !== mine) h[e.n]?.(...unpack(M, e.a)); return; }
    const d = unpack(M, e.d) ?? {};
    if (e.e === 'shot' || e.e === 'pass') M.flt = { ...d, blk: new Set() };   // the seat's cues read the ball in flight
    replaying = true; M.emit(e.e, d); replaying = false;
  }

  function world(s, dt) {
    M.pt = M.phase === s.phase ? M.pt + dt : 0; M.phase = s.phase;
    M.q = s.q; M.clock = s.clock; M.sc = s.sc; M.poss = s.poss;
    for (const t of [0, 1]) { M.score[t] = s.score[t]; M.fouls[t] = s.fouls[t]; M.to[t] = s.to[t]; }
    M.dir[0] = s.dir0; M.dir[1] = M.half ? s.dir0 : -s.dir0; M.mustClear = s.mustClear;
    const inb = floor(M, s.inbBy), ft = floor(M, s.ftBy);
    if (inb && M.inb?.by !== inb) M.inb = { by: inb, to: inb, team: inb.team, x: inb.x, z: inb.z, t: 0, st: 'ready', live: false, s: inb.side };
    if (ft && M.ft?.h !== ft) M.ft = { h: ft, n: 2, i: 0, t: 0, st: 'set', s: ft.side };
    let mask = 0; for (const p of s.players) mask |= 1 << p.i;
    if (mask !== onFloor) {                          // a shootaround has only its people on the floor
      onFloor = mask;
      for (const t of [0, 1]) M.on[t] = M.squad[t].slice(0, 5).filter((_, k) => mask >> (t * 5 + k) & 1);
      lineup?.();
    }
  }
  function bodies(a, b, u, over, dt) {
    for (const t of target) t.h = null;
    shown.fill(null);
    for (const p of b.players) {
      const h = floor(M, p.i); if (!h || h === mine) continue;
      const q = a.players.find(x => x.i === p.i) ?? p, t = target[p.i];
      // a person is where their own stream has them, ahead of the snapshots; everyone else is where the host does
      if (!p.human) { friends.delete(p.i); av.drop(p.i); }
      const f = shown[p.i] = friends.get(p.i)?.sample(now()) ?? null;
      t.h = h;
      if (f) Object.assign(t, f.root);
      else {
        t.x = q.x + (p.x - q.x) * u + p.vx * over; t.y = q.y + (p.y - q.y) * u; t.z = q.z + (p.z - q.z) * u + p.vz * over;
        t.yaw = q.yaw + wrap(p.yaw - q.yaw) * u; t.vx = p.vx; t.vz = p.vz;
      }
      h.vx = t.vx; h.vz = t.vz; h.yaw = h.it.face = t.yaw; h.it.x = clamp(t.vx / 4.5, -1, 1); h.it.z = clamp(t.vz / 4.5, -1, 1);
      h.it.sprint = p.sprint; h.it.stance = p.stance; h.sta = p.sta; h.dr.live = p.live; h.hand = p.hand;
      if (f) av.pose(p.i, h, f.human, t);
    }
    const H = M.ball.holder;
    if (!b.paused) { if (H) H.update(dt); for (const h of M.all) if (h !== H) h.update(dt); }
    for (const t of target) if (t.h) { t.h.x = t.x; t.h.y = t.y; t.h.z = t.z; }
  }
  // A free ball is drawn where it is now, not where the bodies are: its flight is shared physics, so the newest
  // snapshot can be run forward, and your hands meet the ball the host will judge them against.
  function follow(dt, S) {
    const s = M.ball.s, o = probe.s, { p, v, w, holder } = S.ball;
    if (holder >= 0) {               // caught, though the bodies have not got there yet: it stops in that hand, not flying on
      const h = floor(M, holder);
      if (h !== mine) { M.ball.holder = h; [s.x, s.y, s.z] = p; [s.vx, s.vy, s.vz] = v; seen = now(); }
      return;
    }
    [o.x, o.y, o.z] = p; [o.vx, o.vy, o.vz] = v; [o.wx, o.wy, o.wz] = w;
    probe.holder = null; probe.acc = 0; probe.update(clamp(now() - S.t, 0, 400) / 1000);
    const f = Math.hypot(o.x - s.x, o.y - s.y, o.z - s.z) > 1.5 ? 1 : 1 - Math.exp(-dt / .06);
    for (const key of MOTION) s[key] += (o[key] - s[key]) * f;
    seen = now();
  }
  function ball(dt, a, b, u, T, latest) {
    const B = M.ball, s = B.s, H = b.ball.holder === me ? latest.ball.holder : b.ball.holder;
    if (b.paused) { B.holder = floor(M, b.ball.holder); [s.x, s.y, s.z] = b.ball.p; return; }
    if (owns() || player.holding) { B.holder = mine; grip = -1; B.update(dt, sound); return; }   // your own hands drive it
    // A friend's stream is ahead of the snapshots, so a catch shows in their hands before the host has said so, unless
    // it has moved on since that headset last heard (a strip they have not felt yet).
    const j = H >= 0 ? H : shown.findIndex(f => f?.ball && ((f.ep - b.ball.ep) & 65535) < 32768);
    if (j >= 0 && j !== me) {
      const f = shown[j];
      B.holder = floor(M, j); B.dribbling = false; M.flt = null; seen = T;
      if (f?.ball) { [s.x, s.y, s.z] = f.ball; grip = j; }
      else if (grip !== j) {          // else they have let go and the host has not said so yet: it stays where their hand left it
        const p = a.ball.p, q = b.ball.p;
        s.x = p[0] + (q[0] - p[0]) * u; s.y = p[1] + (q[1] - p[1]) * u; s.z = p[2] + (q[2] - p[2]) * u;
      }
      [s.vx, s.vy, s.vz] = b.ball.v;
      for (let i = 0; i < 4; i++) B.q[i] = b.ball.q[i];
    } else {
      B.holder = null; grip = -1;
      if (!owed && !player.touching) follow(dt, latest);
      B.update(dt, sound);
    }
  }
  function tick(dt) {
    M.time += dt;
    const latest = snaps.at(-1); if (!latest) return;
    const T = now() - delay;
    let k = snaps.length - 1; while (k > 0 && snaps[k - 1].t >= T) k--;
    const b = snaps[k], a = snaps[k - 1] ?? b;
    const u = a === b ? 1 : clamp((T - a.t) / (b.t - a.t), 0, 1), over = clamp(T - b.t, 0, 200) / 1000;
    world(b, dt);
    while (queue.length && queue[0].at <= T) play(queue.shift());
    for (const x of M.users) x.drive(dt);
    bodies(a, b, u, over, dt);
    ball(dt, a, b, u, T, latest);
  }

  function pose() {
    const u = myPose(M, player, mine, seq++, now(), snaps.at(-1)?.ball.ep ?? 0);
    if (u) sendPose(u);
  }
  function claim(c) {
    if (c.k === 'catch') predicted = true; else if (c.k === 'release') predicted = false;
    owed++; owedUntil = now() + 1500;
    pose(); send({ t: 'claim', ...c });          // the pose goes first, so the host has the hand that did it
  }

  return {
    kind: 'replica',
    get paused() { return paused; },
    get delay() { return delay; },
    get epoch() { return snaps.at(-1)?.ball.ep ?? 0; },
    remote: h => h !== mine && !!snaps.at(-1)?.players.some(p => p.human && floor(M, p.i) === h),
    claim,
    snapshot(s) {
      const last = snaps.at(-1);
      if (last && s.he !== last.he) { snaps.length = 0; floorEp = -1; owed = 0; }
      else if (last && s.t <= last.t) return;
      snaps.push(s); if (snaps.length > 40) snaps.shift();
      delay = playout(delay, lags, now() - s.t, 34, 50);
      if (s.paused !== paused) onPause(paused = s.paused);
    },
    pose(p, slot) {
      let f = friends.get(slot);
      if (!f) friends.set(slot, f = stream());
      f.push(p, now());
    },
    events(list) {
      for (const e of list) {
        if (e.k === 'verdict') {
          if (e.i !== me) continue;
          if (owed) owed--;
          if (!owed) floorEp = e.ep;
          if (!e.ok) predicted = false;
        } else if (e.k === 'state') cp = e.d;
        else if (e.k === 'user') { if (e.i === me && mine) user(e); }
        else queue.push(e);
      }
    },
    frame() {
      const s = snaps.at(-1); if (!s) return;
      const t = now(), h = s.ball.holder;
      if (owed && t > owedUntil) owed = 0;
      if (mine) player.frame(t, { mine: owns(), holder: h, foe: h >= 0 && (h / 5 | 0) !== mine.team, ep: s.ball.ep, at: seen }, claim);
      if (mine && !owed && fresh(s)) {
        predicted = h === me;
        if (predicted && !player.holding && s.ball.ep !== givenEp) { player.give(); givenEp = s.ball.ep; }
        else if (!predicted && player.holding) { player.revoke(); if (M.ball.holder === mine) M.ball.holder = null; }
      }
      if (t >= nextPose) { nextPose = nextSend(nextPose, t); pose(); }
    },
    // No more of this game is coming: the snapshots held now say how it ended, with everyone standing; then whatever is
    // still queued plays, and the puppet's match ends as the host's did.
    over(score) {
      for (const s of snaps) { s.phase = 'over'; s.score = score; for (const p of s.players) p.vx = p.vz = 0; }
      while (queue.length) play(queue.shift());
      play({ k: 'emit', e: 'over' });
    },
    handover: () => ({ snap: snaps.at(-1) ?? null, cp }),
    stop() { P.undo(); av.clear(); }
  };
}
