// Shooting balance, computer against computer: the same seeded games on any copy of the source.
//   node tools/vr/balance.mjs [tree=.] [games=48] [qlen=60] [ball=flat|vr] [jobs=6]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const o = isMainThread ? { tree: '.', games: 48, qlen: 60, ball: 'flat', jobs: 6, ...Object.fromEntries(process.argv.slice(2).map(a => a.split('='))) } : workerData;
if (isMainThread) {
  const sum = {}; let next = 0, bad = 0;
  await Promise.all(Array.from({ length: +o.jobs }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: o });
    const go = () => next < +o.games ? w.postMessage(next++) : (w.terminate(), done());
    w.on('message', r => { if (r.stuck) bad++; for (const k in r) if (k !== 'stuck') sum[k] = (sum[k] || 0) + r[k]; go(); }); w.on('error', fail); go();
  })));
  const pct = (m, a) => `${(100 * sum[m] / sum[a]).toFixed(1)}% of ${sum[a]}`, per = k => (sum[k] / o.games).toFixed(1);
  console.log(`${o.tree} ball=${o.ball} games=${o.games} unfinished=${bad}`);
  console.log(`  FG ${pct('fgm', 'fga')} | threes ${pct('tpm', 'tpa')} | free throws ${pct('ftm', 'fta')}`);
  console.log(`  a game: points ${per('pts')} turnovers ${per('to')} blocks ${per('blk')} steals ${per('stl')} offensive boards ${per('oreb')} dunks ${per('dnk')}`);
  const kinds = [...new Set(Object.keys(sum).filter(k => k.startsWith('n_')).map(k => k.slice(2)))].sort();
  for (const k of kinds) console.log(`  ${k.padEnd(10)} ${String(sum['n_' + k]).padStart(5)} shots, planned makes ${(100 * (sum['m_' + k] || 0) / sum['n_' + k]).toFixed(1)}%, contest ${(sum['c_' + k] / sum['n_' + k]).toFixed(2)}`);
} else {
  const at = f => pathToFileURL(path.resolve(o.tree, f)).href, get = f => import(at('src/' + f));
  const [{ Match }, { TEAMS }, { Rig }, motion, { clipEvents }] = await Promise.all(['match.js', 'league.js', 'rig.js', 'motion.js', 'hooper.js'].map(get));
  const PhysBall = o.ball === 'vr' ? (await get('vr/phys/ball.js')).PhysBall : null;
  const read = f => fs.readFileSync(path.resolve(o.tree, 'assets/models', f)), rig = new Rig(JSON.parse(read('athlete.json'))), bin = read('moves.bin');
  const lib = [JSON.parse(read('moves.json')), bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), rig], db = new motion.MotionDB(...lib), ev = clipEvents(rig, db);
  // as loadCore sets it up, now and in the first release
  for (const [k, v] of Object.entries({ ball: { drib: 0, run: 3.2, walk: 4 }, off: { run: 0, walk: 0, idle: .5 }, idle: { idle: 0, walk: 2.5, run: 3 }, def: { def: 0, run: 3.5, walk: 4.5 } })) db.set(k, v);
  const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  parentPort.on('message', seed => {
    Math.random = seeded(seed * 977 + 5);
    const r = {}, add = (k, v) => r[k] = (r[k] || 0) + v, n = TEAMS.length;
    const M = new Match({ rig, db, ev, teams: [TEAMS[seed % n], TEAMS[(seed + 1 + seed % (n - 1)) % n]], qlen: +o.qlen, diff: 'pro', ...(PhysBall && { ball: new PhysBall() }) });
    let f = null, t = 0; const limit = o.qlen * 60;
    for (M.start(); M.phase !== 'over' && t < limit; t += 1 / 60) {
      if (M.phase === 'brk') M.nextQ(); else M.tick(1 / 60);
      if (M.flt !== f) { f = M.flt; if (f?.type === 'shot' && !f.ft) { const k = f.val === 3 ? 'three' : f.kind === 'jump' ? 'mid' : f.kind || 'other'; add('n_' + k, 1); add('m_' + k, f.make ? 1 : 0); add('c_' + k, f.c || 0); } }
    }
    r.stuck = M.phase !== 'over';
    for (const h of M.squad.flat()) for (const k of ['pts', 'fgm', 'fga', 'tpm', 'tpa', 'ftm', 'fta', 'to', 'blk', 'stl', 'oreb', 'dnk']) add(k, h.st[k]);
    parentPort.postMessage(r);
  });
}
