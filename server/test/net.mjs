// The netcode's proof, without a browser: real room server, real game on every headset, lossy sockets, seeded bots.
//   node server/test/net.mjs            every case at once, about a minute
//   node server/test/net.mjs party100   one case
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import WS from 'ws';
import { loadCore, seed } from './core.mjs';
import { headset } from './bot.mjs';
import { startRoomServer } from '../room.mjs';
import { encodeSnapshot, decodeSnapshot, SPOTS } from '../../src/vr/net/wire.js';
import { encodeLook } from '../../src/vr/creator/look.js';
import { floor, spot, unpack } from '../../src/vr/net/shared.js';
import { HX, W } from '../../src/court.js';
import { sim } from '../../src/ball.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 8000) { const end = performance.now() + ms; while (!fn()) { if (performance.now() > end) return false; await sleep(50); } return true; }
let failed = 0;
const opened = [];      // every room of bots, to ask at the end what the server made of their messages
const check = (ok, what, detail = '') => { if (!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', what, detail ? `(${detail})` : ''); };
const pct = (a, p) => a.length ? Math.round([...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))]) : 0;
const mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const server0 = () => startRoomServer({ port: 0, host: '127.0.0.1', log: () => {} });

// a room of bots, started and ticking at 60 Hz
async function room(line, n, qmin, mode = 'exhibition', looks = [], coop = false, size) {
  const core = loadCore(), server = await server0(), url = `ws://127.0.0.1:${server.port}`, bots = [];
  opened.push({ server, bots });
  let last = performance.now();
  setInterval(() => { const t = performance.now(), dt = Math.min(.05, (t - last) / 1000); last = t; for (const b of bots) if (!b.asleep) b.tick(dt); }, 16);
  const add = look => { const b = headset(url, `BOT${bots.length}`, line, core, look ?? looks[bots.length]); bots.push(b); return b; };
  const host = add(), code = await host.net.host({ name: host.name, settings: { mode, coop, home: 0, away: 7, qmin, ...(size && { size }) } });
  for (let i = 1; i < n; i++) { const b = add(); await b.net.join(code, { name: b.name }); }
  await until(() => host.net.players.length === n);
  for (const b of bots.slice(1)) b.net.ready(true);
  await until(() => host.net.players.filter(p => p.ready).length === n - 1);
  host.net.start();
  check(await until(() => bots.every(b => b.M), 15000), `${n} headsets started one room`);
  return { server, url, code, bots, host, add };
}

const state = ({ M }) => ({ score: M.score.join('-'), q: M.q, clock: M.clock, poss: M.poss, phase: M.phase, holder: spot(M, M.ball.holder), fouls: M.fouls.join('-'), hoops: M.dir.join(), mustClear: !!M.mustClear });
// the host pauses, everyone's picture settles, and every headset must say the same thing
async function freeze(bots, label) {
  const host = bots.find(b => !b.asleep && b.net.isHost);
  host.net.pause(true);
  await sleep(2500);
  const h = state(host), s = host.M.ball.s, bad = [];
  for (const b of bots) if (b !== host && !b.asleep) {
    const g = state(b), o = b.M.ball.s, off = Math.hypot(o.x - s.x, o.y - s.y, o.z - s.z);
    const diff = Object.keys(h).filter(k => k === 'clock' ? Math.abs(g.clock - h.clock) > .05 : g[k] !== h[k]);
    if (diff.length || off > .05) bad.push(`${b.name}: ${diff.map(k => `${k} ${g[k]} not ${h[k]}`).join(', ')} ball off ${off.toFixed(2)} m`);
  }
  check(!bad.length, `${label}: score, quarter, clock, possession, phase, holder, fouls and ball agree on every headset`, bad.join(' | ') || `score ${h.score}, q${h.q}, ${h.clock.toFixed(1)} s, ${h.phase}`);
}

async function party(ping) {
  seed(ping);
  const { bots, host } = await room({ ping }, 10, 1), guests = bots.slice(1);
  await sleep(2000);
  for (const b of bots) { b.tally.up = b.tally.down = b.tally.upN = b.tally.downN = 0; b.stale.lag.length = 0; b.stale.n = b.stale.of = 0; }
  const t0 = performance.now(), drift = [];
  const sample = setInterval(() => { if (host.M.phase === 'live') for (const b of guests) drift.push(Math.abs(b.M.clock - host.M.clock) * 1000); }, 250);
  await sleep(53000);
  clearInterval(sample);
  const secs = (performance.now() - t0) / 1000;
  const rate = (b, k) => b.tally[k] * 8 / 1000 / secs, wire = (b, k) => (b.tally[k] + 75 * b.tally[`${k}N`]) * 8 / 1000 / secs;
  const delay = mean(guests.map(b => b.net.role.delay)), stale = mean(guests.map(b => b.stale.n / (b.stale.of || 1)));
  const rows = [
    `host  up ${rate(host, 'up').toFixed(0)} down ${rate(host, 'down').toFixed(0)} kbit/s payload; up ${wire(host, 'up').toFixed(0)} down ${wire(host, 'down').toFixed(0)} with WS+TLS+TCP/IP headers`,
    `guest up ${mean(guests.map(b => rate(b, 'up'))).toFixed(0)} down ${mean(guests.map(b => rate(b, 'down'))).toFixed(0)} kbit/s payload; up ${mean(guests.map(b => wire(b, 'up'))).toFixed(0)} down ${mean(guests.map(b => wire(b, 'down'))).toFixed(0)} with headers`,
    `guests render ${delay.toFixed(0)} ms behind the host; out of fresh snapshots ${(stale * 100).toFixed(1)}% of frames; snapshot age p50 ${pct(guests.flatMap(b => b.stale.lag), .5)} p95 ${pct(guests.flatMap(b => b.stale.lag), .95)} ms`,
    `game clock behind the host while live: p50 ${pct(drift, .5)} p95 ${pct(drift, .95)} ms; lost packets simulated ${bots.reduce((s, b) => s + b.tally.lost, 0)}`
  ];
  await freeze(bots, `${ping} ms ping`);
  const list = JSON.stringify(host.scores);
  check(guests.every(b => JSON.stringify(b.scores) === list), 'every basket is the same on all ten', `${host.scores.length} baskets`);

  const all = bots.flatMap(b => b.claims.map((c, i) => ({ ...c, v: b.verdicts[i] })));
  const kinds = {};
  for (const c of all) if (c.v) { const k = kinds[c.k === 'release' && c.kind ? c.kind : c.k] ||= [0, 0]; k[0] += c.v.ok; k[1]++; }
  const winners = {}, seen = {};
  for (const c of all) if (c.k === 'catch' || c.k === 'strip') {
    (seen[`${c.k}:${c.ep}`] ||= new Set()).add(c.slot);
    if (c.v?.ok) (winners[c.v.ep] ||= new Set()).add(c.slot);      // asking twice and hearing yes twice is one winner
  }
  const contested = Object.values(seen).filter(s => s.size > 1).length;
  check(contested > 0 && Object.values(winners).every(s => s.size === 1), 'contested catches and strips have exactly one winner', `${contested} possessions claimed by 2+ headsets`);
  rows.push(`claims granted/made: ${Object.entries(kinds).map(([k, [ok, n]]) => `${k} ${ok}/${n}`).join(', ')}; still in flight at the end ${all.filter(c => !c.v).length}`);
  console.log(rows.join('\n'));
}

// the same small game over TCP and over a would-be datagram channel
async function channel(datagram) {
  seed(5);
  const { bots } = await room({ ping: 100, datagram }, 4, 2), guests = bots.slice(1);
  await sleep(2000);
  for (const b of bots) { b.stale.lag.length = 0; b.stale.n = b.stale.of = 0; }
  await sleep(40000);
  const lag = guests.flatMap(b => b.stale.lag);
  console.log(`${datagram ? 'datagram' : 'TCP     '} 100 ms ping, 2% loss: snapshot age p50 ${pct(lag, .5)} p95 ${pct(lag, .95)} p99 ${pct(lag, .99)} ms; guests render ${mean(guests.map(b => b.net.role.delay)).toFixed(0)} ms behind; out of fresh snapshots ${(mean(guests.map(b => b.stale.n / b.stale.of)) * 100).toFixed(2)}% of frames`);
}

// a shootaround: no CPUs, no clock; people and one ball
async function shoot() {
  seed(3);
  const { bots, host } = await room({ ping: 100 }, 4, 1, 'practice');
  await sleep(50000);
  const floorOf = b => b.M.on.flat().map(h => spot(b.M, h)).sort().join();
  check(bots.every(b => floorOf(b) === '0,1,5,6'), 'practice: only the four people are on the floor, on every headset', bots.map(floorOf).join(' | '));
  const shots = () => bots.slice(1).reduce((n, b) => n + b.claims.filter((c, i) => c.k === 'release' && b.verdicts[i]?.ok).length, 0);
  await until(() => shots() > 0, 30000);                        // four bots chase one ball: some runs take longer
  const guestShots = shots();
  check(guestShots > 0 && host.M.clock === host.M.qlen, 'practice: guests shoot and pass, and the clock stays put', `${guestShots} releases by guests accepted`);
  const swishes = bots.map(b => b.swishes);
  check(swishes[0] > 0 && swishes.every(n => Math.abs(n - swishes[0]) <= 1), 'practice: balls through the net are seen on every headset', swishes.join(' / '));
  await freeze(bots, 'practice');
}

// a shot let go on a guest headset, made or missed by the ball alone on the host, scores on every headset
async function swish() {
  seed(9);
  const { bots, host } = await room({ ping: 100 }, 4, 4), g = bots[1], M = host.M, slot = g.net.slot, me = floor(M, slot);
  for (const b of bots) if (b !== g) b.still = true;
  await until(() => M.phase === 'live', 20000);
  for (const c of M.coach) c.think = () => {};                   // the CPUs stand aside and let them shoot
  g.shooter = true;
  // CPU players out of everyone's way, at the far end
  const clear = () => M.all.forEach((h, k) => { if (!host.net.remote(h) && h !== floor(M, host.net.slot)) h.place(-me.side * (2 + k % 5), k % 2 ? 4 : -4, 0); });
  let tries = 0, made = 0, agreed = 0;
  while (tries < 10 && made < 3) {
    const at = g.app.rig.position, n = host.scores.length, sent = g.claims.length;
    g.play.user.move(me.side * (HX - 3.6) - at.x, -at.z);
    clear();
    await sleep(500);
    M.phase = 'live'; M.inb = M.flt = null; M.clock = M.qlen; M.sc = 24; M.ball.holder = me;
    const release = () => g.claims.slice(sent).find(c => c.k === 'release' && c.kind === 'shot');
    if (!await until(release, 4000)) continue;                  // never got it out of their hands: nothing to judge
    const c = release(), should = sim(c.p, c.v, 0, 3.2, c.w).made;
    await until(() => host.scores.length > n, 3500);
    const did = host.scores.length > n && host.scores.at(-1).startsWith(`${slot}+`);
    tries++; made += did; agreed += did === should;
    await sleep(600);
  }
  check(made > 0 && agreed === tries, 'a shot released on a guest headset goes in, or not, exactly as what they let go of says', `${made} made of ${tries}, ${agreed} as the flight predicts`);
  await sleep(1000);
  const list = JSON.stringify(host.scores);
  check(bots.every(b => JSON.stringify(b.scores) === list && b.M.score.join() === M.score.join()), 'and scores on all four headsets', `score ${M.score.join('-')}`);

  // the same honest grab, in play and during a pause
  g.still = true; g.shooter = false;
  const grab = async () => {
    const p = me.vr.tracker.hand[1].p, n = g.verdicts.length;
    // the ball stopped dead in their hand: moved with the speed of a dribble it flew off, and a CPU beside them had it
    clear(); M.phase = 'live'; M.inb = M.flt = null; M.ball.free([0, 0, 0]); M.ball.set([p.x, p.y, p.z]);
    await sleep(60);
    g.net.role.claim({ k: 'catch', at: g.net.now(), ep: g.net.role.epoch, p: [p.x, p.y, p.z], v: [0, 0, 0], h: 1 });
    await until(() => g.verdicts.length > n, 2000);
    return g.verdicts.at(-1)?.ok;
  };
  await sleep(500);
  const open = await grab();
  M.ball.holder = null;
  host.net.pause(true); await sleep(600);
  const shut = await grab();
  check(open === true && shut === false && M.ball.holder === null, 'nobody can take the ball while the game is paused', `in play ${open}, paused ${shut}, holder ${spot(M, M.ball.holder)}`);
}

// How late, and how smoothly, one headset shows another: the drawn hand against where that hand really was.
// `lag` is the delay that best explains what was drawn; what is left over after it is the unevenness.
function watched(obs, src, slot) {
  const at = (key, t) => {
    const R = src.rec; let lo = 0, hi = R.length - 1;
    while (hi - lo > 1) { const m = lo + hi >> 1; if (R[m].t > t) hi = m; else lo = m; }
    const a = R[lo], b = R[hi], u = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t || 1)));
    return a[key].map((x, i) => x + (b[key][i] - x) * u);
  };
  const S = obs.rec.filter(s => s.drawn[slot] && s.t > src.rec[0].t + 800 && s.t < src.rec.at(-1).t);
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), sub = (a, b) => a.map((x, i) => x - b[i]);
  let lag = 0, least = Infinity;
  for (let l = 0; l <= 700; l += 4) { const e = mean(S.map(s => d(s.drawn[slot], at('hand', s.t - l)))); if (e < least) { least = e; lag = l; } }
  const err = [], step = [], ball = []; let frozen = 0, moving = 0;
  S.forEach((s, i) => {
    const truth = at('hand', s.t - lag);
    err.push(d(s.drawn[slot], truth) * 1000);
    if (src.grip) ball.push(d(sub(s.ball, s.drawn[slot]), sub(at('ball', s.t - lag), truth)) * 1000);
    const p = S[i - 1]; if (!p || s.t - p.t > 50) return;
    const did = sub(s.drawn[slot], p.drawn[slot]), should = sub(truth, at('hand', p.t - lag));
    step.push(d(did, should) * 1000);
    if (Math.hypot(...should) > .01) { moving++; if (Math.hypot(...did) < .25 * Math.hypot(...should)) frozen++; }
  });
  const secs = (S.at(-1).t - S[0].t) / 1000;
  return { lag, err, step, ball, frozen, moving, secs };
}
function smoothness(label, pairs) {
  const all = pairs.map(p => watched(...p)), cat = k => all.flatMap(a => a[k]), sum = k => all.reduce((n, a) => n + a[k], 0);
  const step = cat('step'), ball = cat('ball'), cm = (a, p) => (pct(a, p) / 10).toFixed(1);
  console.log(`${label}: ${Math.round(mean(all.map(a => a.lag)))} ms late; off the true path p50 ${cm(cat('err'), .5)} p95 ${cm(cat('err'), .95)} cm; snaps over 4 cm in a frame ${(step.filter(x => x > 40).length / sum('secs')).toFixed(2)}/s (p99 step error ${cm(step, .99)} cm); frozen ${(100 * sum('frozen') / sum('moving')).toFixed(1)}% of moving frames; ball off the holder's hand p95 ${cm(ball, .95)} cm`);
  return mean(all.map(a => a.lag));
}

async function smooth(ping) {
  seed(21 + ping);
  const { bots, host } = await room({ ping, loss: +(process.env.LOSS ?? .02) }, 4, 2, 'practice', [], true), [, a, b, c] = bots;   // one team: the walkers cross paths and would strip each other
  await sleep(1500);
  for (const [k, x] of [host, a, b].entries()) x.wave = k * 2.1;
  c.still = true; a.grip = true;
  host.M.ball.holder = floor(host.M, a.net.slot);
  await sleep(2500);
  for (const x of bots) x.rec = [];
  await sleep(40000);
  check(a.M.ball.holder === floor(a.M, a.net.slot), 'the guest with the ball still has it', `slots ${bots.map(x => x.net.slot)}; holder ${spot(host.M, host.M.ball.holder)}; claims ${bots.map(x => x.claims.map((c, i) => c.k + ':' + x.verdicts[i]?.ok).join(',') || '-').join(' | ')}`.slice(0, 300));
  const of = (obs, ...src) => src.map(s => [obs, s, s.net.slot]);
  smoothness(`${ping} ms ping, a guest sees other guests`, of(c, a, b));
  smoothness(`${ping} ms ping, the host sees guests     `, of(host, a, b));
  smoothness(`${ping} ms ping, a guest sees the host    `, of(c, host));
}

// fewer than five a side: half court, one hoop, people and CPU players mixed
async function small(size, people) {
  seed(30 + size);
  const R = await room({ ping: 100 }, people, 4, 'exhibition', [], false, size), { bots, host } = R;
  const floorOf = b => b.M.on.map(t => t.map(h => spot(b.M, h)).sort().join()).join(' v ');
  const want = [0, 1].map(side => SPOTS[size].map(i => side * 5 + i).join()).join(' v ');
  check(bots.every(b => floorOf(b) === want && b.M.half && b.M.dir[0] === b.M.dir[1]), `${size}v${size}: ${people} people, half court and the same players on the floor on every headset`, `${floorOf(host)}; people in ${bots.map(b => b.net.slot)}`);
  await sleep(20000);
  const late = R.add(), open = people < size * 2;
  await late.net.join(R.code, { name: 'LATE' });
  check(await until(() => late.M && (open ? SPOTS[size].includes(late.net.slot % 5) && host.net.remote(floor(host.M, late.net.slot)) : late.net.slot === -1)), `${size}v${size}: ${open ? 'a late joiner takes over a CPU player' : 'with every spot taken, a late joiner watches'}`, `spot ${late.net.slot}`);
  await sleep(30000);
  await freeze(bots, `${size}v${size}`);   // first: a basket still on its way to a headset is not a disagreement
  const shots = bots.slice(1, people).reduce((n, b) => n + b.claims.filter((c, i) => c.k === 'release' && b.verdicts[i]?.ok).length, 0);
  const list = JSON.stringify(host.scores);
  check(shots > 0 && bots.slice(0, people).every(b => JSON.stringify(b.scores) === list), `${size}v${size}: guests play the ball, and every basket is the same for everyone who saw it`, `${shots} releases by guests accepted, ${host.scores.length} baskets`);
  if (size > 1) return;
  // the game ends while the host's last batch and snapshots are lost: the server's own word has to end it everywhere
  host.net.pause(false); await until(() => !bots.some(b => b.net.paused), 6000);
  const socket = host.tally.socket, send = socket.send.bind(socket), guests = bots.slice(1);
  socket.send = d => { if (typeof d === 'string' && JSON.parse(d).t !== 'ev') send(d); };
  // two more who will not hear the end: one loses its connection at the buzzer, one is still building its arena then
  const away = R.add(), slow = R.add(), build = slow.app.startMatch, missed = [away, slow];
  slow.app.startMatch = async o => { await sleep(3000); return build(o); };
  await away.net.join(R.code, { name: 'AWAY' }); await until(() => away.M); await slow.net.join(R.code, { name: 'SLOW' });
  away.tally.socket.ws.terminate();
  host.M.q = 4; host.M.score = [41, 37]; host.M.endQ();
  await until(() => guests.every(b => b.app.modeName === 'title'), 5000);
  check(guests.every(b => b.app.modeName === 'title' && b.final === '41-37'), "every guest leaves the court with the final score, though the host's last batch is lost", guests.map(b => `${b.name}: ${b.app.modeName} ${b.final}`).join(', '));
  await sleep(3500); await until(() => missed.every(b => b.app.modeName === 'title'), 8000);
  check(missed.every(b => b.app.modeName === 'title' && b.net.room?.phase === 'lobby' && !b.final), 'a guest reconnecting or still building at the buzzer leaves the court once the room is in its lobby', missed.map(b => `${b.net.room?.phase} room, ${b.app.modeName}, heard the end: ${b.final || 'no'}`).join(' | '));
}

// joining, leaving, dropping, and losing the host
async function life() {
  seed(11);
  const made = (name, num) => encodeLook({ name, num, cm: 201, look: { custom: true, seed: num } });
  const R = await room({ ping: 100 }, 4, 2, 'exhibition', [made('Rae Holloway', 77)]), { bots, host } = R;
  const worn = (slot, name) => bots.filter(b => !b.asleep && b.M).every(b => floor(b.M, slot).p.name === name);
  check(await until(() => worn(0, 'Rae Holloway')), "a created player's name and looks are on their spot on every headset");
  const person = (b, slot) => b.net.remote(floor(b.M, slot));
  const hosting = () => bots.find(b => !b.asleep && b.net.isHost && b.net.role?.kind === 'authority');
  await sleep(6000);

  const late = R.add(made('Maximilian Featherston', 91));
  await late.net.join(R.code, { name: 'LATE' });
  const joined = await until(() => late.M && late.net.slot >= 0 && person(host, late.net.slot) && person(bots[1], late.net.slot));
  const slot = late.net.slot;
  check(joined, 'a late joiner takes a CPU spot and is a person on every headset', `spot ${slot}`);

  check(await until(() => worn(slot, 'Maximilian Featherston'), 30000), "the late joiner's looks go on at the next dead ball", `spot ${slot}`);
  await sleep(4000);
  check(late.M.score.join() === host.M.score.join() && Math.abs(late.M.clock - host.M.clock) < .6, 'the late joiner sees the game in progress', `score ${late.M.score.join('-')} vs ${host.M.score.join('-')}, clock ${late.M.clock.toFixed(2)} vs ${host.M.clock.toFixed(2)}`);
  // the worst moment to walk out: taking the ball out of bounds, with a teammate on the way over for a high five
  const M = host.M, quitter = floor(M, slot);
  late.asleep = true;
  M.setInb(quitter.team, 0, W + .42); M.inb.by = quitter; M.inb.to = M.handlerOf(quitter.team, quitter); M.ball.holder = quitter;
  M.inb.t = 3.3;                                                // due at once, however slowly a busy machine runs the match
  check(await until(() => M.inb?.sent, 3000), 'the match calls their inbound thrown, though only their own arm can throw it');
  floor(M, 1).greeting = { done: false }; M.high = { me: quitter, who: floor(M, 1), kind: 'five', t: 6, met: true };
  late.net.leave();
  check(await until(() => !person(host, slot) && !person(bots[1], slot)), 'leaving hands the spot back to the CPU');
  check(await until(() => M.phase === 'live', 8000), 'and the CPU throws the ball in', `${M.phase}, holder ${spot(M, M.ball.holder)}`);
  check(await until(() => !worn(slot, 'Maximilian Featherston') && floor(host.M, slot).p.name !== 'Maximilian Featherston', 30000), 'and the spot gets its own looks back', floor(host.M, slot).p.name);

  const g = bots[2], id = g.net.id, was = g.net.slot;
  let lost = 0; g.net.on('lost', () => lost++);
  g.tally.socket.ws.terminate();
  await until(() => lost, 2000);
  const got = g.stale.lag.length;
  check(lost && await until(() => g.net.id === id && g.net.slot === was && g.stale.lag.length > got + 30 && person(host, was)), 'a dropped connection resumes with its token in the same spot');

  await sleep(3000);
  const at = () => { const b = hosting(); return { q: b.M.q, clock: b.M.clock, points: b.M.score[0] + b.M.score[1] }; };
  const on = (a, b) => b.points >= a.points && (b.q > a.q || b.clock < a.clock - 1);
  const show = (a, b) => `q${a.q} ${a.clock.toFixed(1)} s ${a.points} pts, then q${b.q} ${b.clock.toFixed(1)} s ${b.points} pts; ${hosting().M.phase} holder ${spot(hosting().M, hosting().M.ball.holder)} inb ${spot(hosting().M, hosting().M.inb?.by)}`;
  let before = at(), t = performance.now();
  host.net.leave(); host.asleep = true;
  let moved = await until(() => hosting(), 6000);
  const gap = performance.now() - t;
  await sleep(8000);
  check(moved && on(before, at()), 'host leaves: another headset carries the match on', `${show(before, at())}; new host after ${gap.toFixed(0)} ms`);

  const sleeper = hosting(), its = sleeper.net.slot;
  before = at(); t = performance.now();
  sleeper.asleep = true;                                        // headset taken off: socket open, game stopped
  moved = await until(() => hosting(), 8000);
  const stall = performance.now() - t;
  check(await until(() => hosting() && !person(hosting(), its), 7000), 'a silent headset hands its spot to the CPU', `spot ${its}`);
  await sleep(10000);
  check(moved && on(before, at()), 'host freezes: the room moves the match to a live headset', `${show(before, at())}; moved after ${stall.toFixed(0)} ms`);
  sleeper.asleep = false;
  check(await until(() => sleeper.net.role?.kind === 'replica' && person(hosting(), its), 4000), 'the frozen headset wakes as a guest, back in its spot');
  await sleep(3000);
  await freeze(bots, 'after two host changes');
}

// what the server refuses, and that the room survives it
async function refuse() {
  const server = await server0(), url = `ws://127.0.0.1:${server.port}`;
  const raw = (origin = 'http://localhost') => new Promise(done => {
    const ws = new WS(url, origin ? { origin } : {}), c = { ws, got: [], bin: 0, code: 0 };
    ws.on('open', () => done(c)); ws.on('error', () => done(null));
    ws.on('message', (d, binary) => { if (binary) c.bin++; else c.got.push(JSON.parse(d)); });
    ws.on('close', code => c.code = code);
  });
  const say = (c, m) => c.ws.send(typeof m === 'string' || m instanceof Uint8Array ? m : JSON.stringify(m));
  const errors = c => c.got.filter(m => m.t === 'error').map(m => m.code);
  const last = (c, t) => c.got.findLast(m => m.t === t);
  check(!await raw('https://evil.example') && !await raw(null), 'a wrong or missing Origin is refused at the handshake');

  const host = await raw();
  say(host, { t: 'create', name: '<img src=x>\u202e  Zed\u0000' });
  await until(() => last(host, 'joined'));
  const code = last(host, 'joined').room.code;
  const join = async name => { const c = await raw(); say(c, { t: 'join', code, name }); await until(() => last(c, 'joined') || errors(c).length); return c; };
  const guest = await join('x'.repeat(60));
  const names = last(guest, 'joined').room.members.map(m => m.name);
  check(names.every(n => /^[\p{L}\p{N} _.-]{1,16}$/u.test(n)), 'display names are filtered and cut', names.join(' / '));
  // one against one: the two move to the spots that play it, and the other eight are shut
  const sized = size => say(host, { t: 'settings', s: { mode: 'exhibition', coop: false, size, home: 0, away: 7, qmin: 1 } });
  const slots = () => last(host, 'room').room.members.map(m => m.slot).join();
  sized(1); await until(() => slots() === '2,7', 2000);
  const extra = await join('extra'), moved = slots();
  say(guest, { t: 'slot', slot: 1 });
  check(await until(() => errors(guest).includes('slot taken'), 2000) && moved === '2,7,-1', 'a smaller game moves people to its spots and keeps the rest shut', `spots ${moved}`);
  const home = last(host, 'room').room.settings.home; say(host, { t: 'settings', s: { mode: 'exhibition', coop: false, home: 8, away: 7, qmin: 1 } }); await sleep(100);
  check(last(host, 'room').room.settings.home === home, 'a team that does not exist is refused: it would stop the match loading for everyone');
  say(extra, { t: 'leave' }); sized(5);

  say(guest, { t: 'ready', on: true });
  await until(() => last(host, 'room').room.members.some(m => m.ready), 2000);    // two sockets: "start" can overtake "ready"
  say(host, { t: 'start' });
  await until(() => last(guest, 'start'));
  const base = { seq: 0, t: 0, he: last(guest, 'start').room.he, phase: 'live', q: 1, clock: 100, sc: 24, score: [0, 0], poss: 0, fouls: [0, 0], to: [5, 5], paused: false, dir0: 1, inbBy: -1, ftBy: -1, ball: { p: [0, 1, 0], v: [0, 0, 0], w: [0, 0, 0], q: [0, 0, 0, 1], bs: 0, holder: -1, state: 0, hand: 0, ep: 0, ph: 0 }, players: [] };
  const snap = encodeSnapshot(base);
  const beat = setInterval(() => say(host, snap), 200);
  check(await until(() => guest.bin > 0, 2000), 'a valid snapshot from the host is relayed');

  const heard = host.got.length, frames = host.bin;
  say(guest, snap);
  say(guest, { t: 'ev', l: [{ k: 'verdict', at: 0, i: 0, ep: 1, ok: true }] });
  say(guest, { t: 'over', score: [99, 0], byq: [], box: [] });
  say(guest, { t: 'settings', s: { mode: 'exhibition', coop: false, home: 1, away: 2, qmin: 1 } });
  await sleep(300);
  check(host.bin === frames && host.got.length === heard && guest.ws.readyState === 1, "a guest's snapshot, events, result and settings go nowhere");
  say(guest, { t: 'slot', slot: 9 });
  await sleep(300);
  check(errors(guest).includes('game running') && host.got.length === heard, 'nobody changes spot while a game is running');

  const bad = {
    'look with markup': { t: 'join', code, name: 'a', look: 'AAAA|<b>' }, 'look too long': { t: 'join', code, name: 'a', look: `${'A'.repeat(200)}|a` },
    'broken JSON': '{nope', 'unknown type': { t: 'nope' }, 'extra field': { t: 'ping', c: 1, more: 1 }, 'spot out of range': { t: 'slot', slot: 99 },
    'infinite number': '{"t":"claim","k":"catch","ep":0,"at":1e999}', 'forged sender': { t: 'claim', from: 1, k: 'catch', ep: 0, at: 1 },
    'long string': { t: 'join', code: 'A'.repeat(500), name: 'a' }, 'prototype key': '{"t":"ev","l":[{"k":"emit","at":0,"e":"sfx","d":{"__proto__":{"a":1}}}]}',
    'over 2 KB': { t: 'ping', c: 1, pad: 'a'.repeat(3000) }, 'junk bytes': new Uint8Array(300).fill(7), 'big binary': new Uint8Array(5000).fill(1), 'cut-off snapshot': snap.slice(0, 20)
  };
  const passed = [];
  for (const [what, m] of Object.entries(bad)) {
    const c = await join('probe');
    say(c, m);
    if (await until(() => errors(c).includes('bad message'), 1500)) passed.push(what);
    say(c, { t: 'leave' }); await sleep(30);
  }
  const want = Object.keys(bad);
  check(passed.length === want.length, `${want.length} kinds of malformed message are refused`, want.filter(k => !passed.includes(k)).join(', '));

  const big = await join('big'); say(big, 'a'.repeat(40000));
  check(await until(() => big.code, 2000) && big.code === 1009, 'a 40 KB message closes the connection', `code ${big.code}`);
  const stubborn = await join('stubborn'); for (let i = 0; i < 8; i++) say(stubborn, '{nope');
  check(await until(() => stubborn.code, 2000) && stubborn.code === 1008, 'repeated junk closes the connection', `code ${stubborn.code}`);
  const flood = await join('flood'); for (let i = 0; i < 2000; i++) say(flood, { t: 'ping', c: i });
  check(await until(() => flood.code, 3000) && flood.code === 1008, 'a message flood closes the connection', `code ${flood.code}, ${flood.got.filter(m => m.t === 'pong').length} of 2000 answered`);

  say(guest, { t: 'claim', k: 'catch', ep: 0, at: 1, p: [0, 1, 0], v: [0, 0, 0] });
  const relayed = await until(() => last(host, 'claim'), 2000);
  check(relayed && (await fetch(`http://127.0.0.1:${server.port}/health`)).ok && host.ws.readyState === 1, 'after all that the server is up and the room still relays');

  const guess = await raw(); for (let i = 0; i < 14; i++) say(guess, { t: 'join', code: 'ZZZZ' + '23456789ABCDEF'[i], name: 'g' });
  await until(() => errors(guess).length >= 14, 3000);
  const e = errors(guess);
  check(e.filter(x => x === 'no such room').length <= 10 && e.includes('slow down'), 'guessing room codes is throttled', `${e.filter(x => x === 'no such room').length} tries, then "slow down"`);

  // a hostile host: nothing a guest's headset would choke on reaches it
  const emit = (e, d) => ({ k: 'emit', at: 0, e, d }), state = d => ({ k: 'state', at: 0, d }), act = (n, a) => ({ k: 'act', at: 0, i: 0, n, a });
  const who = { $: [0, 1] }, cp = { byq: [[], []], tip: 0, heat: Array(10).fill(0), box: Array(10).fill([]), ft: null, inb: null, f: null };
  const good = [emit('heat', who), emit('dunk', { h: who, kind: 'one', name: 'SLAM', s: 1 }), act('pass', [who, 'chest']), state(cp)];
  const evil = [emit('heat', { $: ['constructor', 'prototype'] }), emit('dunk', { h: null }), emit('timeout', { t: 7 }), emit('call', '<img src=x>'),
    state({ ...cp, box: [0] }), state({ ...cp, heat: null }), act('move', ['moonwalk']), act('emote', ['flex', 1, { type: 'dunk' }])];
  say(host, { t: 'ev', l: [...good, ...evil] });
  await until(() => last(guest, 'ev'), 2000);
  const got = last(guest, 'ev')?.l ?? [];
  check(JSON.stringify(got) === JSON.stringify(good), "a host's events that a guest could not play are left out, the rest arrive", `${got.length} arrived of ${good.length} good and ${evil.length} hostile`);
  say(host, { t: 'over', score: [1, 0], byq: [[], []], box: [1] });
  await sleep(300);
  check(!last(guest, 'over'), 'a malformed final box score is refused');
  check(unpack({ squad: [[{}], [{}]] }, { $: ['constructor', 'prototype'] }) === null && !decodeSnapshot(encodeSnapshot({ ...base, inbBy: 127 })), 'a player reference outside the squads is nobody, and a snapshot naming one is refused');
  clearInterval(beat);

  // a rematch: the old game's last snapshot lands just after "start", then the host is silent while its arena builds
  say(host, { t: 'lobby' }); await sleep(100); say(guest, { t: 'ready', on: true });
  await until(() => last(host, 'room').room.members.some(m => m.ready), 2000);
  const begun = guest.got.length, seen = guest.bin;
  say(host, { t: 'start' }); say(host, snap);
  const again = await until(() => guest.got.slice(begun).some(m => m.t === 'start'), 2000);
  await sleep(4000);
  check(again && guest.bin === seen && !guest.got.slice(begun).some(m => m.t === 'host'), "the last game's snapshot is not this game's: the host keeps the rematch while it loads", `${guest.bin - seen} old snapshots relayed`);
}

const cases = { smooth40: () => smooth(40), smooth100: () => smooth(100), party40: () => party(40), party100: () => party(100), party150: () => party(150), one: () => small(1, 2), three: () => small(3, 4), swish, shoot, tcp: () => channel(false), udp: () => channel(true), life, refuse };
const name = process.argv[2];
if (name) {
  await cases[name]();
  for (const { server, bots } of opened) { const bad = bots.reduce((n, b) => n + b.tally.bad, 0); check(!server.left && !bad, 'the server took everything the honest headsets sent', `${server.left} events left out, ${bad} messages refused`); }
  process.exit(failed ? 1 : 0);
} else {
  const runs = await Promise.all(Object.keys(cases).map(n => new Promise(done => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), n]);
    let out = '';
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
    p.on('close', code => done({ n, code, out }));
  })));
  for (const r of runs) console.log(`\n=== ${r.n}${r.code ? '  FAILED' : ''}\n${r.out.trim()}`);
  process.exit(runs.some(r => r.code) ? 1 : 0);
}
