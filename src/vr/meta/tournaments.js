// Six tournaments from a driveway bracket to the Vault, plus your own. A run is plain JSON inside the save,
// so it resumes wherever it was left.
import { ALL_TEAMS, teamCopy, teamPower } from './players.js';
import { matchConfig, simFixture, settle } from './fixture.js';
import { simGame } from './sim.js';
import { fill, harden } from './sliders.js';
import { tally, unlock, dress, owns } from './rewards.js';
import { clamp } from '../../math.js';

// `cpu` moves every CPU slider on top of your difficulty; your assists are never touched.
export const TOURNAMENTS = [
  { id: 'driveway', name: 'Driveway Cup', level: 'rookie', blurb: 'Four teams, two games, the whole street watching.', format: 'knockout', size: 4, field: 'weak', bestOf: [1, 1], qmin: 3, court: 'blacktop', cpu: { add: -12 }, unlock: null, reward: 'Blacktop shoes and the Driveway King title' },
  { id: 'splash', name: 'Splash Weekend', level: 'pro', blurb: 'Threes are worth four. Let it fly.', format: 'knockout', size: 8, field: 'all', bestOf: [1, 1, 1], qmin: 3, court: 'boardwalk', rules: { val3: 4 }, cpu: { add: -4 }, unlock: 'driveway', reward: 'The Boardwalk court' },
  { id: 'fourteen', name: 'Fourteen Second Classic', level: 'allstar', blurb: 'A 14 second clock and a best-of-three final.', format: 'knockout', size: 8, field: 'all', bestOf: [1, 1, 3], qmin: 3, court: 'rooftop', rules: { shotClock: 14 }, cpu: { add: 4 }, unlock: 'splash', reward: 'The Rooftop court' },
  { id: 'gauntlet', name: 'Iron Gauntlet', level: 'superstar', blurb: 'Five in a row, two lives, no substitutes, barely a whistle.', format: 'ladder', size: 5, field: 'strong', lives: 2, qmin: 3, court: 'foundry', rules: { subs: false }, tweak: { stamina: 1.8, fouls: .4 }, cpu: { add: 10 }, unlock: 'fourteen', reward: 'The Iron court' },
  { id: 'grandprix', name: 'Grand Prix', level: 'superstar', blurb: 'Two groups, then knockout. Best-of-three final.', format: 'groups', size: 8, field: 'all', bestOf: [1, 3], qmin: 4, court: 'home', cpu: { add: 15 }, unlock: 'gauntlet', reward: 'Frostbite shoes' },
  { id: 'crown', name: 'The Immortal Crown', level: 'legend', blurb: 'Every round is a series, and the Immortals are waiting.', format: 'knockout', size: 8, field: 'immortal', bestOf: [1, 3, 5], qmin: 5, court: 'vault', cpu: { add: 14, min: 55 }, unlock: 'grandprix', reward: 'Gold shoes, the Vault and the Immortal title' },
];
const ROUND_ROBIN = [[[0, 1], [2, 3]], [[0, 2], [3, 1]], [[3, 0], [1, 2]]]; // the first pair of each round holds seat 0: you
const series = (a, b, bestOf) => ({ a, b, wa: 0, wb: 0, need: Math.ceil(bestOf / 2) });
const over = s => Math.max(s.wa, s.wb) >= s.need;
const winner = s => s.wa > s.wb ? s.a : s.b;

export class Tournaments {
  static open(store) { return new Tournaments(store); }
  constructor(store) { this.store = store; }
  get data() { return this.store.data.tourney; }
  def(id) { return TOURNAMENTS.find(t => t.id === id) || this.data.custom.find(t => t.id === id) || null; }
  get(id) { return this.data.runs[id] || null; }
  locked(def) { return !!def.unlock && !this.data.won[def.unlock]; }
  list() {
    return [...TOURNAMENTS, ...this.data.custom].map(d => {
      const run = this.get(d.id);
      return { ...d, locked: this.locked(d), lockText: d.unlock ? `Win the ${this.def(d.unlock).name}` : null, won: this.data.won[d.id] || 0, run: run && { stage: this.stageName(run), done: run.done } };
    });
  }

  // opponents, weakest first
  field(def, team) {
    const byPower = a => a.slice().sort((x, y) => teamPower(ALL_TEAMS[x]) - teamPower(ALL_TEAMS[y]) || x - y);
    const league = [0, 1, 2, 3, 4, 5, 6, 7].filter(t => t !== team), need = (def.format === 'ladder' ? def.size + 1 : def.size) - 1;
    if (def.field === 'weak') return byPower(league).slice(0, need);
    if (def.field === 'strong') return byPower(league).slice(-need);
    if (def.field === 'immortal') return [...byPower(league).slice(-(need - 1)), 8];
    const chosen = (def.teams || []).filter(t => t !== team).slice(0, need);
    return byPower([...chosen, ...byPower(league).reverse().filter(t => !chosen.includes(t))].slice(0, need));
  }
  modified(def, base, qmin) {
    const s = { ...base, ...def.tweak, qmin: qmin || def.qmin };
    if (def.tweak?.fouls !== undefined) s.fouls = Math.min(base.fouls, def.tweak.fouls);
    return def.cpu ? harden(s, def.cpu.add, def.cpu) : s;
  }
  // options: {team 0..7, slot 0..4, player: Player|null, sliders: preset or object, qmin, seed}
  start(id, { team = 0, slot = 0, player = null, sliders = null, qmin = null, seed = Math.floor(Math.random() * 1e9) } = {}) {
    const def = this.def(id);
    if (!def || this.locked(def)) return null;
    const base = fill(def.sliders || sliders || this.store.data.settings.sliders || this.store.data.settings.preset);
    const o = this.field(def, team);
    const run = { id, seed, tick: 0, team, slot: clamp(slot | 0, 0, 4), player: player && structuredClone(player), sliders: this.modified(def, base, qmin), round: 0, done: false, won: false, history: [] };
    if (def.format === 'ladder') Object.assign(run, { stage: 'ladder', opps: o, rung: 0, lives: def.lives || 1 });
    else if (def.format === 'groups') Object.assign(run, { stage: 'groups', groups: [[team, o[0], o[2], o[4]], [o[1], o[3], o[5], o[6]]], table: {} });
    else {
      // seeded so the opponents get harder round by round
      const pairs = def.size === 4 ? [[team, o[0]], [o[2], o[1]]] : [[team, o[0]], [o[3], o[2]], [o[4], o[1]], [o[6], o[5]]];
      Object.assign(run, { stage: 'bracket', rounds: [pairs.map(([a, b]) => series(a, b, def.bestOf[0]))] });
    }
    this.data.runs[id] = run;
    this.store.write();
    return run;
  }

  mine(run) { return run.rounds[run.round].find(s => s.a === run.team || s.b === run.team); }
  fixture(run) {
    if (run.stage === 'ladder') { const opp = run.opps[run.rung]; return run.rung % 2 ? { a: opp, b: run.team } : { a: run.team, b: opp }; }
    if (run.stage === 'groups') { const [i, j] = ROUND_ROBIN[run.round][0]; return { a: run.groups[0][i], b: run.groups[0][j] }; }
    const x = this.mine(run), even = (x.wa + x.wb) % 2 === 0;
    return { a: even ? x.a : x.b, b: even ? x.b : x.a, series: x };
  }
  stageName(run) {
    if (run.done) return run.won ? 'Champions' : 'Knocked out';
    if (run.stage === 'ladder') return `Game ${run.rung + 1} of ${run.opps.length}`;
    if (run.stage === 'groups') return `Group game ${run.round + 1} of 3`;
    const x = this.mine(run), n = run.rounds[run.round].length, name = n === 1 ? 'Final' : n === 2 ? 'Semi-final' : 'Quarter-final';
    return x.need > 1 ? `${name}, game ${x.wa + x.wb + 1}` : name;
  }
  config(def, run) {
    const f = this.fixture(run);
    return matchConfig({
      home: f.a, away: f.b, side: f.a === run.team ? 0 : 1, slot: run.slot, player: run.player && dress(run.player, this.store.data),
      sliders: run.sliders, rules: { ...def.rules, court: def.court }, seed: run.seed + run.tick * 131 + 7,
      meta: { mode: 'tournament', id: def.id, title: def.name, sub: this.stageName(run) },
    });
  }
  next(id) {
    const def = this.def(id), run = this.get(id);
    if (!def || !run) return { kind: 'none' };
    if (run.done) return { kind: 'done', won: run.won, history: run.history, reward: def.reward };
    const f = this.fixture(run), opp = f.a === run.team ? f.b : f.a;
    return { kind: 'game', config: this.config(def, run), stage: this.stageName(run), opponent: { team: opp, name: ALL_TEAMS[opp].full }, home: f.a === run.team, series: f.series || null, lives: run.lives ?? null };
  }

  record(id, result) {
    const def = this.def(id), run = this.get(id);
    if (!def || !run || run.done || !result?.score) return null;
    const res = settle(this.config(def, run), result), f = this.fixture(run), won = res.won;
    const report = { won, score: res.score, grade: res.grade, line: res.me, stage: this.stageName(run), done: false, champion: false, unlocked: [] };
    run.history.push({ stage: report.stage, opp: f.a === run.team ? f.b : f.a, score: res.side ? [res.score[1], res.score[0]] : res.score.slice(), won });
    if (!result.simmed) tally(this.store.data, res.me, { games: 1, wins: won ? 1 : 0, ankle: res.events.ankle || 0 });

    if (run.stage === 'ladder') {
      won ? run.rung++ : run.lives--;
      if (!run.lives || run.rung === run.opps.length) Object.assign(run, { done: true, won: run.lives > 0 });
    } else if (run.stage === 'groups') this.playGroups(def, run, f, res.score);
    else this.playBracket(def, run, f, res.score);

    run.tick++;
    if (run.done) {
      report.done = true; report.champion = run.won;
      // a cup counts when you play the deciding game yourself
      if (run.won && !result.simmed) { this.data.won[id] = (this.data.won[id] || 0) + 1; tally(this.store.data, null, { cups: 1 }); }
    }
    report.unlocked = unlock(this.store.data);
    this.store.write();
    return report;
  }
  sim(id) { const n = this.next(id); return n.kind === 'game' ? this.record(id, { ...simFixture(n.config), simmed: true }) : null; }

  // games you are not in
  simPair(def, run, a, b, salt) { return simGame({ teams: [teamCopy(a), teamCopy(b)], qmin: run.sliders.qmin, rules: def.rules, seed: run.seed + run.tick * 977 + salt }).score; }
  simSeries(def, run, x, salt) {
    const even = (x.wa + x.wb) % 2 === 0, s = this.simPair(def, run, even ? x.a : x.b, even ? x.b : x.a, salt + x.wa * 3 + x.wb * 7);
    ((s[0] > s[1]) === even) ? x.wa++ : x.wb++;
  }
  playBracket(def, run, f, score) {
    const round = run.rounds[run.round], x = f.series;
    ((score[0] > score[1]) === (f.a === x.a)) ? x.wa++ : x.wb++;
    round.forEach((o, i) => { if (o !== x && !over(o)) this.simSeries(def, run, o, i * 31); });
    if (!over(x)) return;
    if (winner(x) !== run.team) return void (run.done = true);
    round.forEach((o, i) => { while (!over(o)) this.simSeries(def, run, o, i * 31); });
    if (round.length === 1) return void Object.assign(run, { done: true, won: true });
    const through = round.map(winner), next = [];
    for (let i = 0; i < through.length; i += 2) {
      const [a, b] = through[i + 1] === run.team ? [through[i + 1], through[i]] : [through[i], through[i + 1]];
      next.push(series(a, b, def.bestOf[run.round + 1]));
    }
    run.rounds.push(next);
    run.round++;
  }
  rank(run, group) {
    const t = i => run.table[i];
    return group.slice().sort((a, b) => t(b).w - t(a).w || (t(b).pf - t(b).pa) - (t(a).pf - t(a).pa));
  }
  playGroups(def, run, f, score) {
    const row = i => run.table[i] || (run.table[i] = { w: 0, l: 0, pf: 0, pa: 0 });
    const book = (a, b, [sa, sb]) => { const A = row(a), B = row(b); A.pf += sa; A.pa += sb; B.pf += sb; B.pa += sa; sa > sb ? (A.w++, B.l++) : (B.w++, A.l++); };
    book(f.a, f.b, score);
    run.groups.forEach((g, gi) => ROUND_ROBIN[run.round].forEach(([i, j], k) => { if (gi || k) book(g[i], g[j], this.simPair(def, run, g[i], g[j], gi * 11 + k)); }));
    if (++run.round < ROUND_ROBIN.length) return;
    const [A, B] = run.groups.map(g => this.rank(run, g));
    if (!A.slice(0, 2).includes(run.team)) return void (run.done = true);
    const semi = (a, b) => b === run.team ? series(b, a, def.bestOf[0]) : series(a, b, def.bestOf[0]);
    Object.assign(run, { stage: 'bracket', round: 0, rounds: [[semi(A[0], B[1]), semi(B[0], A[1])]] });
  }

  // ---- your own ------------------------------------------------------------------------------------------
  // spec: {name, format, size, bestOf[], lives, qmin, court, shotClock, val3, fouls, subs, sliders, teams[]}
  define(spec) {
    const format = ['knockout', 'groups', 'ladder'].includes(spec.format) ? spec.format : 'knockout';
    const size = format === 'groups' ? 8 : format === 'ladder' ? clamp(spec.size | 0 || 5, 3, 7) : spec.size === 8 ? 8 : 4;
    const rounds = format === 'groups' ? 2 : format === 'knockout' ? Math.log2(size) : 0;
    const def = {
      id: spec.id || `custom_${Date.now().toString(36)}`, name: String(spec.name || 'Your Cup').slice(0, 40), custom: true, format, size,
      bestOf: Array.from({ length: rounds }, (_, i) => [1, 3, 5, 7].includes(spec.bestOf?.[i]) ? spec.bestOf[i] : 1),
      lives: clamp(spec.lives | 0 || 1, 1, 3), qmin: clamp(spec.qmin | 0 || 4, 1, 12), court: owns(this.store.data, 'courts', spec.court) ? spec.court : 'home',
      rules: { shotClock: clamp(spec.shotClock || 24, 10, 24), val3: clamp(spec.val3 || 3, 3, 5), subs: spec.subs !== false, ...(spec.fouls === false && { fouls: false }) },
      sliders: fill(spec.sliders || 'pro'), teams: (spec.teams || []).filter(t => ALL_TEAMS[t]), unlock: null, reward: null,
    };
    this.data.custom = [...this.data.custom.filter(d => d.id !== def.id), def];
    this.store.write();
    return def;
  }
}
