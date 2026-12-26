// Node only: meta lane checks and balance numbers.   node src/vr/meta/balance.mjs [careersPerSkill] [engineGamesPerPreset]
// The human is a model (the `skill` multipliers below), not measured players.
import assert from 'node:assert/strict';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as M from './index.js';
import { speedRatings, cpuRatings } from './sliders.js';
import { runEngine, averages } from './engine.mjs';
import { rng, clamp } from '../../math.js';

export const HUMANS = {
  casual: { preset: 'rookie', drill: [50, 14], train: .2, skill: { shoot: .8, safe: .7, def: .75, reb: .85, usage: 1, pass: .85 } },
  good: { preset: 'allstar', drill: [68, 12], train: .5, skill: { shoot: 1, safe: 1, def: 1, reb: 1, usage: 1.25, pass: 1 } },
  expert: { preset: 'legend', drill: [85, 9], train: .8, skill: { shoot: 1.25, safe: 1.6, def: 1.6, reb: 1.4, usage: 1.8, pass: 1.3 } },
};
const memory = () => ({ data: M.blankSave(), write() {} });
const finite = (x, path) => {
  if (typeof x === 'number') assert.ok(Number.isFinite(x), `not finite at ${path}`);
  else if (x && typeof x === 'object') for (const k in x) finite(x[k], `${path}.${k}`);
};
const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1);
const pct = (a, b) => `${Math.round(100 * a / (b || 1))}%`;

// ---------------------------------------------------------------- one career
function career({ who, seed }) {
  const H = HUMANS[who], R = rng(seed), store = memory(), pos = M.POS[seed % 5], archs = M.ARCH_FOR[pos];
  const c = M.Career.create({ name: 'Test Player', pos, arch: archs[(seed >> 3) % archs.length], preset: H.preset, seed }, store);
  const drill = () => clamp(Math.round(H.drill[0] + (R() + R() + R() - 1.5) * 2 * H.drill[1]), 0, 100);
  const core = M.KEYS.slice().sort((a, b) => c.state.caps[b] - c.state.caps[a]).slice(0, 9);
  const spend = () => { let bought = true; while (bought && c.state.sp > 0) { bought = false; for (const k of core) bought = c.spend(k) || bought; } };
  const out = { seasons: [], start: 0, games: 0, stuck: 0, noGain: 0, noNear: 0, roles: {} };
  for (let step = 0; ; step++) {
    const n = c.next();
    if (n.kind === 'retired') break;
    let rep;
    if (n.kind === 'choice') rep = c.record({ choice: n.beat.options[R() < .5 ? 0 : 1].id });
    else if (n.kind === 'drill') rep = c.record({ drill: n.drill.id, score: drill() });
    else if (n.kind === 'game') {
      if (n.training.left === 2 && R() < H.train) c.record({ drill: M.DRILLS[Math.floor(R() * 8)].id, score: drill() });
      if (!out.start) out.start = c.ovr;
      const cfg = c.config();
      rep = c.record(M.simFixture(cfg, { skill: H.skill }));
      out.games++;
      out.roles[`${c.role.id}:${c.state.season}`] ??= out.games;
      if (rep && !rep.gains.length) out.noGain++;
      if (rep && !rep.nearly.length) out.noNear++;
    } else if (n.kind === 'offseason') {
      out.seasons.push({ ovr: c.ovr, pts: n.avg.pts, w: n.record.w, l: n.record.l, champ: c.state.history.at(-1).champion === c.state.team, mvp: n.awards.includes('Most Valuable Player'), role: c.role.id });
      rep = c.state.season >= 12 ? c.record({ retire: true }) : c.record({});
    } else rep = c.record({});
    if (!rep || step > 3000) { out.stuck++; break; }
    spend();
  }
  finite(c.state, 'career');
  out.bytes = JSON.stringify(c.state).length;
  out.legacy = c.legacy().rank;
  out.owned = Object.keys(store.data.rewards.owned).length;
  return out;
}

// ---------------------------------------------------------------- tournaments and single games
function tournament({ id, who, preset, runs, seed }) {
  const H = HUMANS[who], R = rng(seed);
  let champs = 0, games = 0, wins = 0, stuck = 0;
  for (let i = 0; i < runs; i++) {
    const store = memory();
    for (const d of M.TOURNAMENTS) store.data.tourney.won[d.id] = 1;
    const t = M.Tournaments.open(store);
    t.start(id, { team: Math.floor(R() * 8), slot: Math.floor(R() * 5), sliders: preset, seed: seed + i * 7717 });
    for (let k = 0; k < 40; k++) {
      const n = t.next(id);
      if (n.kind !== 'game') break;
      const rep = t.record(id, M.simFixture(n.config, { skill: H.skill }));
      games++; wins += rep.won;
    }
    const run = t.get(id);
    run.done ? champs += run.won : stuck++;
  }
  return { champs, games, wins, stuck, runs };
}
function matches({ who, preset, n, seed }) {
  let wins = 0, pts = 0, fgm = 0, fga = 0, max = 0;
  for (let g = 0; g < n; g++) {
    const home = g % 8, away = (home + 1 + ((g >> 3) % 7)) % 8, side = g & 1, slot = (g >> 1) % 5;
    const cfg = M.matchConfig({ home, away, side, slot, sliders: preset, seed: seed + g * 13 });
    const r = M.simFixture(cfg, { skill: HUMANS[who].skill });
    wins += r.score[side] > r.score[1 - side]; pts += r.me.pts; fgm += r.me.fgm; fga += r.me.fga; max = Math.max(max, ...r.score);
  }
  return { wins, n, pts: pts / n, fg: fgm / fga, max };
}
const JOBS = { career, tournament, matches };

// ---------------------------------------------------------------- checks
function checks() {
  // every slider changes something real
  const rating = M.teamCopy(0).players[0].r, base = M.fill('pro');
  const effect = s => { const t = M.toTuning(s, rating); delete t.sliders; delete t.diff.name; return JSON.stringify([t, cpuRatings(rating, s), speedRatings(rating, s)]); };
  for (const s of M.SLIDERS) assert.notEqual(effect({ ...base, [s.key]: base[s.key] === s.max ? s.min : s.max }), effect(base), `slider ${s.key} changes nothing`);
  const sim = M.toTuning('sim', rating);
  for (const k of ['shot', 'dribble', 'pass', 'catch', 'steal', 'block', 'passCone', 'dribbleRadius', 'catchRadius', 'stealWindow', 'blockWindow']) assert.equal(sim[k], 0, `sim preset: ${k}`);
  assert.deepEqual(Object.values(sim.cone), [0, 0, 0, 0]);
  for (const p of M.DIFFICULTY) assert.equal(M.presetOf(M.fill(p)), p);

  // save: missing, round trip, tampered, corrupt, newer, unwritable
  const bag = new Map(), S = M.save;
  S.storage = { getItem: k => bag.get(k) ?? null, setItem: (k, v) => bag.set(k, v) };
  assert.equal(S.load().slot, 0);
  M.Career.create({ name: 'Åse Ø', pos: 'SG', seed: 3 }, S).sim();
  const text = S.export(), was = JSON.stringify(S.data);
  S.reset();
  assert.ok(S.import(text)); assert.equal(JSON.stringify(S.data), was);
  assert.ok(!S.import(text.slice(0, -6) + 'AAAAAA')); assert.ok(!S.import('nonsense')); assert.equal(JSON.stringify(S.data), was);
  const upNext = JSON.stringify(M.Career.open(S, 0).next());
  S.load();
  assert.equal(JSON.stringify(M.Career.open(S, 0).next()), upNext, 'resume');
  for (const bad of ['{not json', '[]', '{"v":99}', 'null']) { bag.set(M.KEY, bad); assert.equal(S.load().careers[0], null); assert.equal(bag.get(`${M.KEY}_bad`), bad); }
  bag.set(M.KEY, '{"v":1,"careers":[{}],"tourney":7}');
  assert.deepEqual([S.load().careers, S.data.tourney.runs], [[null, null, null], {}]);
  S.storage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };
  S.load(); assert.equal(S.write(), false); assert.equal(S.ok, false);
  S.storage = null; S.load(); S.write(); S.ok = true;

  // sim button alone gets through a whole career
  for (const length of ['short', 'long']) {
    const store = memory(), c = M.Career.create({ name: 'Sim Only', pos: 'C', seed: 11, length }, store);
    let steps = 0;
    while (c.sim()) { assert.ok(++steps < 5000, `sim career stalls (${length})`); if (c.state.season > 6 && c.state.phase === 'offseason') c.record({ retire: true }); }
    assert.equal(c.next().kind, 'retired'); finite(c.state, 'sim career');
  }

  // a career with no difficulty of its own follows Settings, live
  const live = memory(), follower = M.Career.create({ name: 'Live', pos: 'SF', seed: 4 }, live);
  for (const p of ['rookie', 'legend']) { live.data.settings.preset = p; assert.equal(follower.sliders.cShoot, M.PRESETS[p].cShoot); assert.equal(follower.sliders.aShot, M.PRESETS[p].aShot); }

  // every tournament format, custom ones included, finishes
  const store = memory(), t = M.Tournaments.open(store);
  assert.equal(t.start('crown'), null, 'locked tournament started');
  for (const spec of [{ format: 'knockout', size: 8, bestOf: [7, 7, 7], shotClock: 14, val3: 5, qmin: 1 }, { format: 'groups', bestOf: [3, 7], teams: [8] }, { format: 'ladder', size: 7, lives: 3, fouls: false, subs: false }]) {
    const d = t.define(spec);
    for (let s = 1; s <= 30; s++) {
      t.start(d.id, { team: s % 8, seed: s });
      let steps = 0;
      while (t.sim(d.id)) assert.ok(++steps < 40, `custom ${d.format} stalls`);
      assert.ok(t.get(d.id).done);
      finite(t.get(d.id), d.format);
    }
  }

  // exhibition with a created player
  const made = M.createPlayer({ name: 'Nova Quill', pos: 'PG', num: 7 }), ex = memory();
  ex.data.players.push(made);
  const cfg = M.buildExhibition({ home: 8, away: 3, side: 1, slot: 4, player: made, court: 'vault', qmin: 2 }, ex);
  assert.equal(cfg.teams[1].players[4].id, made.id);
  assert.equal(cfg.rules.court, 'home', 'locked court used');
  for (const team of cfg.teams) { assert.equal(team.players.length, 10); assert.equal(new Set(team.players.map(p => p.num)).size, 10); assert.equal(new Set(team.players.map(p => p.id)).size, 10); }
  finite(M.simFixture(cfg), 'exhibition');
  console.log('[checks] sliders, save, sim-only careers, custom tournaments, exhibition: PASS');
}

// ---------------------------------------------------------------- fan out
async function fan(jobs, threads = os.cpus().length) {
  const out = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: threads }, () => new Promise((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: 'balance' });
    const feed = () => next < jobs.length ? w.postMessage({ i: next, job: jobs[next++] }) : (w.terminate(), ok());
    w.on('message', ({ i, r }) => { out[i] = r; feed(); });
    w.on('error', no);
    feed();
  })));
  return out;
}

async function main() {
  const perSkill = +process.argv[2] || 200, engineGames = process.argv[3] === undefined ? 8 : +process.argv[3], t0 = Date.now();
  const clock = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;
  checks();
  const who = Object.keys(HUMANS);

  const matchJobs = who.flatMap(w => M.DIFFICULTY.map(p => ({ kind: 'matches', who: w, preset: p, n: 4000, seed: 5 })));
  const cups = [['casual', 'rookie'], ['good', 'pro'], ['good', 'allstar'], ['expert', 'legend']];
  const cupJobs = M.TOURNAMENTS.flatMap(d => cups.map(([w, p]) => ({ kind: 'tournament', id: d.id, who: w, preset: p, runs: 400, seed: 99 })));
  const careerJobs = who.flatMap(w => Array.from({ length: perSkill }, (_, i) => ({ kind: 'career', who: w, seed: 1000 + i * 37 })));
  const all = [...matchJobs, ...cupJobs, ...careerJobs], res = await fan(all);
  const of = kind => all.map((j, i) => ({ ...j, r: res[i] })).filter(j => j.kind === kind);

  console.log(`\n[presets] your team's win rate, 4 min quarters, 4000 games a cell (you take over a league starter)`);
  console.table(Object.fromEntries(who.map(w => [w, Object.fromEntries(of('matches').filter(j => j.who === w).map(j => [j.preset, `${pct(j.r.wins, j.r.n)} ${j.r.pts.toFixed(0)}p ${Math.round(100 * j.r.fg)}fg`]))])));
  console.log('[presets] highest team score seen', Math.max(...of('matches').map(j => j.r.max)));

  console.log('\n[tournaments] title rate / game win rate, 400 runs a cell');
  console.table(Object.fromEntries(M.TOURNAMENTS.map(d => [d.id, Object.fromEntries(of('tournament').filter(j => j.id === d.id).map(j => [`${j.who}@${j.preset}`, `${pct(j.r.champs, j.r.runs)} / ${pct(j.r.wins, j.r.games)}`]))])));
  assert.equal(of('tournament').reduce((s, j) => s + j.r.stuck, 0), 0, 'a tournament stalled');

  console.log(`\n[careers] ${perSkill} a skill, standard length, up to 12 seasons`);
  const table = {};
  for (const w of who) {
    const c = of('career').filter(j => j.who === w).map(j => j.r);
    const at = (n, k) => { const x = c.map(r => r.seasons[n - 1]).filter(Boolean); return x.length ? mean(x.map(s => +s[k])) : null; };
    table[`${w}@${HUMANS[w].preset}`] = { rookie: +mean(c.map(r => r.start)).toFixed(1), ...Object.fromEntries([1, 2, 3, 4, 6, 8, 10, 12].map(n => [`s${n}`, at(n, 'ovr') && +at(n, 'ovr').toFixed(1)])) };
    const seasons = c.flatMap(r => r.seasons), rank = c.reduce((m, r) => (m[r.legacy] = (m[r.legacy] || 0) + 1, m), {});
    const firstStart = c.map(r => Math.min(...Object.entries(r.roles).filter(([k]) => /^(starter|star):/.test(k)).map(([, g]) => g))).filter(Number.isFinite);
    console.log(`[${w}] ppg s1 ${at(1, 'pts').toFixed(1)}, s3 ${at(3, 'pts').toFixed(1)}, s8 ${at(8, 'pts').toFixed(1)} | wins ${pct(seasons.reduce((s, x) => s + x.w, 0), seasons.reduce((s, x) => s + x.w + x.l, 0))} | title seasons ${pct(seasons.filter(s => s.champ).length, seasons.length)}, MVP seasons ${pct(seasons.filter(s => s.mvp).length, seasons.length)}`);
    console.log(`[${w}] starts by game ${firstStart.length ? mean(firstStart).toFixed(0) : '-'} (${pct(firstStart.length, c.length)} ever) | rewards owned ${mean(c.map(r => r.owned)).toFixed(0)} | legacy ${JSON.stringify(rank)} | games ${mean(c.map(r => r.games)).toFixed(0)}`);
    for (const k of ['stuck', 'noGain', 'noNear']) assert.equal(c.reduce((s, r) => s + r[k], 0), 0, `${w}: ${k}`);
  }
  console.log('[careers] mean overall at the end of each season');
  console.table(table);
  console.log(`[careers] none stalled; every game gave a gain and a near miss; biggest career save ${(Math.max(...of('career').map(j => j.r.bytes)) / 1024).toFixed(0)} KB`);
  console.log(`[balance] ${all.length} jobs done at ${clock()}`);

  if (!engineGames) return;
  // the real Match engine: each preset's CPU (team 1) against a neutral five, then the special tournament rules
  const pair = i => ({ home: i % 8, away: (i + 3) % 8, qlen: 120 });
  const jobs = M.DIFFICULTY.flatMap(preset => Array.from({ length: engineGames }, (_, i) => ({ ...pair(i), preset })));
  const rules = Array.from({ length: engineGames }, (_, i) => ({ ...pair(i), preset: 'pro', rules: { shotClock: 14, val3: 4 } }));
  const out = await runEngine([...jobs, ...rules], os.cpus().length);
  assert.ok(out.every(r => r.done), 'an engine game did not finish');
  console.log(`\n[engine] real games, 4x2 min, ${engineGames} a preset: CPU side under the preset vs a neutral five`);
  console.table(Object.fromEntries(M.DIFFICULTY.map((p, k) => {
    const x = out.slice(k * engineGames, (k + 1) * engineGames), cpu = averages(x.map(r => ({ squad: [r.squad[1]] })));
    return [p, { cpuPts: +mean(x.map(r => r.score[1])).toFixed(1), otherPts: +mean(x.map(r => r.score[0])).toFixed(1), cpuFg: Math.round(100 * cpu.fgm / cpu.fga), cpuStl: +cpu.stl.toFixed(1), cpuBlk: +cpu.blk.toFixed(1) }];
  })));
  const special = out.slice(jobs.length);
  assert.ok(special.every(r => r.maxClock <= 14), 'shot clock rule ignored');
  // the team score may exceed the box by an unassigned basket, never the other way
  for (const r of special) r.squad.forEach((side, t) => { const loose = r.score[t] - side.reduce((s, h) => s + h.pts, 0); assert.ok(loose >= 0 && loose <= 4, `4-point rule: score and box differ by ${loose}`); });
  const all3 = special.flatMap(r => r.squad.flat()), made = all3.reduce((s, h) => s + h.tpm, 0);
  assert.equal(all3.reduce((s, h) => s + h.pts, 0), all3.reduce((s, h) => s + h.fgm * 2 + h.tpm * 2 + h.ftm, 0), 'threes not worth four');
  console.log(`[engine] 14 s clock and 4-point threes (${made} made): PASS. Finished at ${clock()}`);
}

if (!isMainThread && workerData === 'balance') parentPort.on('message', ({ i, job }) => parentPort.postMessage({ i, r: JOBS[job.kind](job) }));
else if (isMainThread && process.argv[1]?.endsWith('balance.mjs')) await main();
