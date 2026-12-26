// Headless motion numbers (no browser). node tools/vr/scenes/motion-metrics.mjs [root=.] [only=a,b] [tag=after] [bench=1 [eyes=x,y,z]]
// root= points at another copy of src/ + assets/models (the "before" snapshot); the scenarios always come from this tree.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { makeSim, DT } from '../../../src/vr/labs/motion-sim.js';

const args = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const root = path.resolve(args.root || '.');
const imp = f => import(pathToFileURL(path.join(root, 'src', f)).href);
const [{ Match }, { TEAMS }, math, court, { Rig }, motion, hooper] = await Promise.all(['match.js', 'league.js', 'math.js', 'court.js', 'rig.js', 'motion.js', 'hooper.js'].map(imp));
const read = f => fs.readFileSync(path.join(root, 'assets/models', f));
const buf = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const rig = new Rig(JSON.parse(read('athlete.json')));
const mm = JSON.parse(read('moves.json')), mb = buf(read('moves.bin'));
const gameDB = () => {
  if (motion.makeDB) return motion.makeDB(mm, mb, rig);
  const db = new motion.MotionDB(mm, mb, rig);
  db.set('ball', { drib: 0, run: 3.2, walk: 4 }); db.set('off', { run: 0, walk: 0, idle: .5 }); db.set('idle', { idle: 0, walk: 2.5, run: 3 }); db.set('def', { def: 0, run: 3.5, walk: 4.5 });
  return db;
};
const db = gameDB();
// the drawn hand (from this tree, whatever root= says): the finger solver measures it and the meter skins it
const mesh = (() => {
  const dir = new URL('../../../assets/vr/athlete/', import.meta.url), s = JSON.parse(fs.readFileSync(new URL('athlete.json', dir))).meshes.skin, data = buf(fs.readFileSync(new URL('athlete.bin', dir)));
  const view = ([o, n, t]) => ({ array: new (t === 'f32' ? Float32Array : Uint8Array)(data, o, n) });
  return { geometry: { attributes: { position: view(s.pos), skinIndex: view(s.ji), skinWeight: view(s.jw) } } };
})();
const sim = makeSim({ Match, Hooper: hooper.Hooper, TEAMS, rng: math.rng, rig, db, clipEvents: hooper.clipEvents, HX: court.HX, FT_X: court.FT_X, mesh });

if (args.bench) bench(); else if (args.trace) trace(); else audit();

// per-frame foot and ball-hand numbers for one scenario: trace=walk [p=0] [from=0] [n=60]
function trace() {
  const W = sim.world(args.trace), from = +args.from || 0, n = +args.n || 60;
  const h = W.P[+args.p || 0], B = h.body, ix = rig.ix, prev = {};
  for (let i = 0; i < from + n; i++) {
    W.step();
    const row = [W.t.toFixed(2)];
    for (const s of ['l', 'r']) for (const j of ['ball_', 'foot_']) { const p = B.wpos(ix[j + s]), q = prev[j + s] || p; prev[j + s] = p; row.push(`${(p[1] * 100).toFixed(0)}/${(Math.hypot(p[0] - q[0], p[2] - q[2]) / DT).toFixed(1)}`); }
    row.push('con' + h.an.con, 'lock' + B.lock[0].on + B.lock[1].on, 'v' + h.speed.toFixed(1), h.an.mode, W.M.db.list[W.M.db.clipOf[Math.floor(h.an.f)]].n + (h.an.mir ? '*' : '') + '@' + (Math.floor(h.an.f) - W.M.db.list[W.M.db.clipOf[Math.floor(h.an.f)]].s), 'r' + h.an.rate.toFixed(2));
    if (h.hasBall) {
      const b = W.M.ball.s, d = p => (Math.hypot(p[0] - b.x, p[1] - b.y, p[2] - b.z) - .1195) * 100;
      row.push('ball', (b.y).toFixed(2), 'palm', d(B.toWorld(B.palmLocal(h.hand))).toFixed(0) + '/' + d(B.toWorld(B.palmLocal(1 - h.hand))).toFixed(0));
      let deep = 0, which = '';
      for (const S of rig.side) for (const f of S.fingers) for (const k of [1, 2]) { const v = -d(B.wpos(f.b[k])); if (v > deep) { deep = v; which = rig.man.bones[f.b[k]].n; } }
      row.push('in', deep.toFixed(0), which);
    }
    if (i >= from) console.log(row.join(' '));
  }
}

function audit() {
  const names = args.only ? args.only.split(',') : Object.keys(sim.scenes), out = {};
  for (const name of names) {
    if (!sim.supported(name)) continue;
    try {
      const W = sim.world(name), meter = sim.meter(W);
      for (let t = 0; t < sim.scenes[name].dur; t += DT) { W.step(); meter.sample(); }
      out[name] = meter.report();
    } catch (e) { out[name] = { error: String(e.stack || e).slice(0, 400) }; }
  }
  const file = path.resolve(`_tmp/out/motion-${args.tag || 'metrics'}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(out));
  const cols = ['slideCmPerS', 'slideMaxCm', 'slidingPct', 'pops', 'popPeakDegS', 'flipElbow', 'flipKnee', 'backKnee', 'gapCm', 'gapMaxCm', 'dribbleTouchCm', 'fingerInCm', 'ballPenCm', 'limbPenCm', 'pairPenCm', 'floorCm', 'frozenS'];
  const head = ['slide', 'sMax', 'sl%', 'pops', 'popPk', 'flipE', 'flipK', 'backK', 'gap', 'gapMx', 'touch', 'fingr', 'ballP', 'limbP', 'pairP', 'floor', 'froz'];
  console.log('scene'.padEnd(14) + head.map(h => h.padStart(6)).join('') + '  spikes hand/elbow/knee/foot/head/pelvis');
  for (const [n, r] of Object.entries(out)) {
    if (r.error) { console.log(n.padEnd(14) + ' ERROR ' + r.error.split('\n').slice(0, 3).join(' | ')); continue; }
    console.log(n.padEnd(14) + cols.map(c => String(r[c] ?? '-').padStart(6)).join('') + '  ' + Object.values(r.spikes).map(s => s[0]).join('/'));
  }
}

// cost per player: ten on the floor, coaches playing, timed by part
function bench() {
  const acc = {};
  const wrap = (proto, fn, label = fn) => {
    const f = proto?.[fn]; if (!f || args.plain) return;
    proto[fn] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { const e = acc[label] || (acc[label] = [0, 0]); e[0] += performance.now() - t; e[1]++; } };
  };
  const secs = +args.secs || 40;
  Math.random = math.rng(3);
  const M = new Match({ rig, db, teams: [TEAMS[0], TEAMS[1]], on: () => {} });
  M.start(); if (args.eyes) M.eyes = args.eyes.split(',').map(Number); // a VR viewer: switches far players to the cheap path
  M.lod = !!args.lod;
  for (const h of M.all) h.body.measure?.(mesh); // with the drawn hand, or the finger solver never runs and the cost reads low
  for (let i = 0; i < 600; i++) M.tick(DT); // warm the JIT
  wrap(hooper.Hooper.prototype, 'update'); wrap(motion.MotionDB.prototype, 'search'); wrap(motion.MotionDB.prototype, 'norm'); wrap(motion.Animator.prototype, 'advance');
  for (const f of ['fk', 'armIK', 'plant', 'headLook', 'cloth', 'matrices', 'finish']) wrap(Object.getPrototypeOf(M.all[0].body), f);
  const frames = secs * 60, ft = [];
  const busy = [0, 0, 0, 0]; let seen = 0;
  for (let i = 0; i < frames; i++) { const t = performance.now(); M.tick(DT); ft.push(performance.now() - t); const n = acc.norm?.[1] ?? 0; busy[Math.min(3, (n - seen) / 2)]++; seen = n; } // a searching player normalises two queries
  ft.sort((a, b) => a - b);
  console.log(`ten players, ${secs}s of play (${frames} frames at 60 Hz) on ${process.platform} node ${process.version}`);
  console.log(`whole sim ms/frame: mean ${(ft.reduce((a, b) => a + b, 0) / ft.length).toFixed(2)}  p50 ${ft[ft.length >> 1].toFixed(2)}  p95 ${ft[(ft.length * .95) | 0].toFixed(2)}  p99 ${ft[(ft.length * .99) | 0].toFixed(2)}  max ${ft.at(-1).toFixed(2)}`);
  console.log(`  frames with 0 / 1 / 2 / 3+ players searching: ${busy.join(' / ')}`);
  for (const [k, [ms, n]] of Object.entries(acc)) console.log(`  ${k.padEnd(9)} ${(ms / frames).toFixed(3)} ms/frame  ${(ms / n * 1000).toFixed(1)} us/call  ${(n / frames).toFixed(1)} calls/frame`);
}
