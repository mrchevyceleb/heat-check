// Why bodies meet: centre distance against the collision radius, next to motion's own worst body overlap.
// node tools/vr/scenes/seat-overlap.mjs
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { makeSim, DT } from '../../../src/vr/labs/motion-sim.js';

const imp = f => import(pathToFileURL(path.resolve('src', f)).href);
const [{ Match }, { TEAMS }, math, court, { Rig }, motion, hooper] = await Promise.all(['match.js', 'league.js', 'math.js', 'court.js', 'rig.js', 'motion.js', 'hooper.js'].map(imp));
const read = f => fs.readFileSync(path.join('assets/models', f));
const rig = new Rig(JSON.parse(read('athlete.json'))), bin = read('moves.bin');
const db = motion.makeDB(JSON.parse(read('moves.json')), bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), rig);
const sim = makeSim({ Match, Hooper: hooper.Hooper, TEAMS, rng: math.rng, rig, db, clipEvents: hooper.clipEvents, HX: court.HX, FT_X: court.FT_X });

for (const name of ['bump', 'closeout', 'boxout']) {
  const W = sim.world(name), meter = sim.meter(W), [a, b] = W.P;
  let min = 9, at = 0, flips = 0;
  const prev = [a, b].map(p => ({ x: p.x, z: p.z, dx: 0, dz: 0 }));
  for (let t = 0; t < sim.scenes[name].dur; t += DT) {
    W.step(); meter.sample();
    // jitter: a step over 5 mm that goes straight back the way the last one came
    [a, b].forEach((p, i) => { const q = prev[i], dx = p.x - q.x, dz = p.z - q.z; if (dx * q.dx + dz * q.dz < 0 && Math.hypot(dx, dz) > .005 && Math.hypot(q.dx, q.dz) > .005) flips++; Object.assign(q, { x: p.x, z: p.z, dx, dz }); });
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d < min) { min = d; at = t; }
  }
  const r = meter.report(), pairs = Object.entries(r.worst).filter(([k]) => k.startsWith('pair')).sort((x, y) => y[1][0] - x[1][0]).slice(0, 2);
  console.log(name.padEnd(9), 'closest', min.toFixed(3), 'at', at.toFixed(2), ' reversals', flips, ' overlap', r.pairPenCm, pairs.map(([k, [v, t]]) => `${k.slice(5)} ${v} @${t}`).join(', '));
}
