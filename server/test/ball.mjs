// How late and how jumpy the ball is on a guest's headset, and how often their catch is refused. Not pass/fail.
// The host runs in this process and guests in others, so nobody's frames wait on anybody else's.
//   node server/test/ball.mjs [game|feed] [people=2] [ping=40] [loss=0] [seconds=90] [guestsPerProcess=3]
// game: an exhibition with the CPUs filling in. feed: a shootaround where the host lobs the ball to one guest after another.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadCore, seed } from './core.mjs';
import { headset } from './bot.mjs';
import { startRoomServer } from '../room.mjs';
import { floor, spot } from '../../src/vr/net/shared.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const clock = () => performance.timeOrigin + performance.now();      // one clock for every process
const pct = (a, p) => a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : 0;
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// tick a headset at 72 Hz, noting where it shows the ball. Spinning, because a Windows timer only wakes every 15 ms.
function run(bot, out) {
  let last = performance.now();
  (function spin() {
    setImmediate(spin);
    const t = performance.now(); if (t - last < 1000 / 72) return;
    const dt = Math.min(.05, (t - last) / 1000); last = t; bot.tick(dt);
    const M = bot.M; if (!M) return;
    const s = M.ball.s, eye = bot.app.rig.position;
    out.push([clock(), s.x, s.y, s.z, spot(M, M.ball.holder), Math.hypot(s.x - eye.x, s.y - eye.y - 1.7, s.z - eye.z),
      bot.app.tracker.hand.some(h => h.p.distanceTo(s) < .3)]);
  })();
}
// a lob from six metres infield to a guest's chest, every two seconds
function feed(host, slots, thrown) {
  let n = 0;
  return setInterval(() => {
    const M = host.M, to = floor(M, slots[n++ % slots.length]), T = .9, d = Math.hypot(to.x, to.z) || 1;
    const turn = (Math.random() - .5) * 1.2, ux = -to.x / d, uz = -to.z / d, x = to.x + 6 * (ux * Math.cos(turn) - uz * Math.sin(turn)), z = to.z + 6 * (ux * Math.sin(turn) + uz * Math.cos(turn));
    thrown.push(clock()); M.flt = null; M.ball.free([(to.x - x) / T, (1.35 - 1.6 + 4.905 * T * T) / T, (to.z - z) / T]); M.ball.set([x, 1.6, z]);
  }, 2000);
}

async function guests([url, code, count, at, ping, loss, secs]) {
  seed(+at + 100);
  const core = loadCore(), all = [];
  for (let k = 0; k < +count; k++) {
    const bot = headset(url, `G${+at + k}`, { ping: +ping, loss: +loss }, core), rec = [];
    await bot.net.join(code, { name: bot.name }); bot.net.ready(true);
    run(bot, rec); all.push({ bot, rec });
  }
  while (!all.every(a => a.bot.M)) await sleep(50);
  await sleep(+secs * 1000);
  process.stdout.write(JSON.stringify(all.map(({ bot, rec }) => ({ slot: bot.net.slot, rec, buffer: bot.net.role.delay, catches: bot.claims.map((c, i) => c.k === 'catch' ? bot.verdicts[i]?.ok ?? null : null).filter(x => x !== null) }))) + '\n', () => process.exit(0));
}

async function main([mode = 'game', people = 2, ping = 40, loss = 0, secs = 90, per = 3]) {
  seed(5);
  const server = await startRoomServer({ port: 0, host: '127.0.0.1', log: () => {} }), url = `ws://127.0.0.1:${server.port}`;
  const host = headset(url, 'HOST', { ping: +ping, loss: +loss }, loadCore()), truth = [];
  const code = await host.net.host({ name: 'HOST', settings: { mode: mode === 'feed' ? 'practice' : 'exhibition', coop: false, home: 0, away: 7, qmin: 6 } });
  run(host, truth);
  const jobs = [];
  for (let at = 1; at < +people; at += +per) jobs.push(new Promise((done, no) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), 'guests', url, code, Math.min(+per, +people - at), at, ping, loss, secs]);
    let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => process.stderr.write(d));
    p.on('close', c => c ? no(new Error(`guests exited ${c}`)) : done(JSON.parse(out)));
  }));
  while (host.net.players.filter(p => p.ready).length < +people - 1) await sleep(100);
  host.net.start();
  let feeds = null; const thrown = [];
  if (mode === 'feed') { host.still = true; while (!host.M) await sleep(50); await sleep(3000); feeds = feed(host, host.net.players.map(p => p.slot).filter(i => i !== host.net.slot), thrown); }
  const all = (await Promise.all(jobs)).flat(); clearInterval(feeds);
  report(all, truth, thrown, { mode, people, ping, loss, secs });
  process.exit(0);
}

function report(all, truth, thrown, run) {
  const at = t => {                                    // where the host had the ball at time t
    let lo = 0, hi = truth.length - 1;
    while (hi - lo > 1) { const m = lo + hi >> 1; if (truth[m][0] > t) hi = m; else lo = m; }
    const a = truth[lo], b = truth[hi], u = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0] || 1)));
    return { p: [1, 2, 3].map(i => a[i] + (b[i] - a[i]) * u), free: a[4] < 0 && b[4] < 0 };
  };
  const sum = { buffer: all.map(g => g.buffer), lag: [], near: [], off: [], nearOff: [], jumps: 0, close: 0, why: { hands: 0, touch: 0, flight: 0 }, mins: 0, catches: [], frame: [] };
  const lobbed = t => thrown.some(x => t > x - 50 && t < x + 450);       // the drill's ball leaping back to the passer is not a jump
  const LAGS = Array.from({ length: 56 }, (_, i) => i * 10 - 50);
  for (const g of all) {
    const R = g.rec.filter(r => r[0] > truth[0][0] + 3000 && r[0] < truth.at(-1)[0] - 200), free = R.filter(r => r[4] < 0);
    // the delay that best explains what was drawn: the middle error is smallest when the host's past is lined up with it
    const best = rows => {
      let lag = 0, least = Infinity;
      for (let l = -100; l <= 600; l += 5) { const e = pct(rows.map(r => d3([r[1], r[2], r[3]], at(r[0] - l).p)), .5); if (e < least) { least = e; lag = l; } }
      return lag;
    };
    const lag = best(free), near = free.filter(r => r[5] < 2.5);
    sum.lag.push(lag); if (near.length > 60) sum.near.push(best(near));
    for (const r of free) { const e = d3([r[1], r[2], r[3]], at(r[0]).p) * 100; sum.off.push(e); if (r[5] < 2.5) sum.nearOff.push(e); }
    for (let i = 1; i < R.length; i++) {
      const a = R[i - 1], b = R[i], dt = b[0] - a[0]; sum.frame.push(dt);
      // carried, held or touched by your own hands (that is your headset playing it at once), or a hitch
      if (a[4] >= 0 && b[4] >= 0 || a[4] === g.slot || b[4] === g.slot || a[6] || b[6] || dt > 50 || lobbed(b[0])) continue;
      // a jump: the drawn ball moved as the real one never did at any delay
      const step = [b[1] - a[1], b[2] - a[2], b[3] - a[3]];
      if (!LAGS.every(l => { const was = at(a[0] - l).p, is = at(b[0] - l).p; return Math.hypot(step[0] - is[0] + was[0], step[1] - is[1] + was[1], step[2] - is[2] + was[2]) > .05; })) continue;
      sum.jumps++; if (b[5] < 2.5) sum.close++;
      // why: your own hand had just moved it, or it changed hands, or else the flight itself was wrong
      let why = 'flight';
      for (let k = i; k > 0 && b[0] - R[k][0] < 600 && why !== 'touch'; k--) why = R[k][6] ? 'touch' : R[k][4] !== R[k - 1][4] ? 'hands' : why;
      sum.why[why]++;
    }
    sum.mins += (R.at(-1)[0] - R[0][0]) / 60000;
    sum.catches.push(...g.catches);
  }
  const mean = a => Math.round(a.reduce((s, x) => s + x, 0) / (a.length || 1)), no = sum.catches.filter(x => !x).length;
  const host = truth.slice(1).map((r, i) => r[0] - truth[i][0]), per = k => (sum.why[k] / sum.mins).toFixed(1);
  console.log(`${run.mode}, ${run.people} people, ${run.ping} ms ping, ${run.loss * 100}% loss, ${run.secs} s:  snapshot buffer ${mean(sum.buffer)} ms; free ball ${mean(sum.lag)} ms late (within 2.5 m: ${mean(sum.near)} ms); from where it is now p50 ${pct(sum.off, .5).toFixed(0)} p95 ${pct(sum.off, .95).toFixed(0)} cm (within 2.5 m: p50 ${pct(sum.nearOff, .5).toFixed(0)} p95 ${pct(sum.nearOff, .95).toFixed(0)}); jumps over 5 cm ${(sum.jumps / sum.mins).toFixed(1)} a minute (${(sum.close / sum.mins).toFixed(1)} within 2.5 m; ${per('hands')} changing hands, ${per('touch')} after your own touch, ${per('flight')} in free flight); catches refused ${no} of ${sum.catches.length}; (${(100 * no / (sum.catches.length || 1)).toFixed(0)}%), ${sum.catches.length - no} taken; frame p95 host ${pct(host, .95).toFixed(0)} guests ${pct(sum.frame, .95).toFixed(0)} ms`);
}

const [first, ...rest] = process.argv.slice(2);
if (first === 'guests') await guests(rest); else await main(first === undefined ? [] : [first, ...rest]);
