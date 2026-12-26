// Node only: play the real Match engine headless, CPU against CPU, so simulated box scores and presets are
// calibrated against the game itself.   node src/vr/meta/engine.mjs [games] [qlen]
import { readFileSync } from 'node:fs';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { Rig } from '../../rig.js';
import { makeDB } from '../../motion.js';
import { Match } from '../../match.js';
import { clipEvents } from '../../hooper.js';
import { TEAMS } from '../../league.js';

const read = f => readFileSync(new URL(`../../../assets/models/${f}`, import.meta.url));
export function loadEngine() {
  const rig = new Rig(JSON.parse(read('athlete.json'))), buf = read('moves.bin');
  const db = makeDB(JSON.parse(read('moves.json')), buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), rig);
  return { rig, db, ev: clipEvents(rig, db) };
}

// A user with no player: it makes Match treat team 0 as "the human side", so the difficulty row applies to team 1.
const nobody = { cur: null, team: 0, drive() {}, onTake() {}, onPass() {}, onSetup() {}, onPoss() {}, wantInb: () => false, wantFT: () => false, tipJump: () => false };

export function playMatch(core, { teams, qlen = 240, rules, setup, dt = 1 / 30 }) {
  const m = new Match({ ...core, teams, qlen, rules, diff: 'allstar' });
  if (setup) { m.users.push(nobody); setup(m); }
  m.start();
  let t = 0, maxClock = 0;
  while (m.phase !== 'over' && t < qlen * 30) { m.tick(dt); if (m.phase === 'brk') m.nextQ(); t += dt; maxClock = Math.max(maxClock, m.sc); }
  return { done: m.phase === 'over', score: m.score, maxClock, squad: m.squad.map(s => s.map(h => ({ ...h.st }))) };
}

// jobs: [{ home, away, qlen, preset?, rules? }] ; presets need sliders.js, loaded only when asked for
export async function runEngine(jobs, threads = Math.max(1, os.cpus().length - 2)) {
  const out = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(threads, jobs.length) }, () => new Promise((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: 'engine' });
    const feed = () => next < jobs.length ? w.postMessage({ i: next, job: jobs[next++] }) : (w.terminate(), ok());
    w.on('message', ({ i, r }) => { out[i] = r; feed(); });
    w.on('error', no);
    feed();
  })));
  return out;
}

if (!isMainThread && workerData === 'engine') {
  const core = loadEngine();
  parentPort.on('message', async ({ i, job }) => {
    let teams = [TEAMS[job.home], TEAMS[job.away]], setup;
    if (job.preset) {
      const s = await import('./sliders.js'), p = await import('./players.js'), sl = s.fill(job.preset), tuning = s.toTuning(sl);
      teams = [teams[0], p.mapRatings(teams[1], r => s.cpuRatings(r, sl))];
      setup = m => s.applyToMatch(m, tuning);
    }
    parentPort.postMessage({ i, r: playMatch(core, { teams, qlen: job.qlen, rules: job.rules, setup }) });
  });
}

export function averages(results) {
  const tot = {}; let n = 0;
  for (const r of results) for (const side of r.squad) {
    n++; for (const h of side) for (const k in h) tot[k] = (tot[k] || 0) + h[k];
  }
  for (const k in tot) tot[k] /= n;
  return tot;
}

if (isMainThread && process.argv[1]?.endsWith('engine.mjs')) {
  const n = +process.argv[2] || 24, qlen = +process.argv[3] || 240, t0 = Date.now();
  const jobs = Array.from({ length: n }, (_, i) => ({ home: i % 8, away: (i + 1 + (i >> 3) % 7) % 8, qlen }));
  const res = await runEngine(jobs);
  const a = averages(res);
  console.log(`[engine] ${n} games of 4x${qlen}s in ${((Date.now() - t0) / 1000).toFixed(1)} s, finished ${res.filter(r => r.done).length}/${n}`);
  console.log('[engine] per team:', Object.fromEntries(Object.entries(a).map(([k, v]) => [k, +v.toFixed(2)])));
  const margins = res.map(r => Math.abs(r.score[0] - r.score[1]));
  console.log('[engine] mean margin', (margins.reduce((s, v) => s + v, 0) / n).toFixed(1));
}
