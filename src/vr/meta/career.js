// A career: combine drills, draft night, rookie minutes to star, seasons, playoffs, awards, contracts, retirement.
// All state is one plain JSON object. next() never changes it; record() is the only thing that moves it on.
import { TEAMS, POS, KEYS, RLABEL, createPlayer, capsFor, overall, place, teamCopy, mapRatings, teamPower } from './players.js';
import { matchConfig, simFixture, settle } from './fixture.js';
import { simGame } from './sim.js';
import { tally, unlock, progress, dress } from './rewards.js';
import { fill, harden } from './sliders.js';
import { rng, clamp } from '../../math.js';

const D = (id, name, keys, hint) => ({ id, name, keys, hint });
export const DRILLS = [
  D('spot3', 'Five-Spot Threes', ['thr'], 'Twenty-five balls from the arc.'), D('mid', 'Elbow Pull-Ups', ['mid'], 'Catch or dribble into it.'),
  D('ft', 'Ten Free Throws', ['ft'], 'Same routine every time.'), D('finish', 'Rim Run', ['ins', 'dnk'], 'Layups and dunks against the clock.'),
  D('handles', 'Cone Weave', ['hnd', 'spd'], 'Eyes up, ball low.'), D('pass', 'Target Passing', ['pas', 'iq'], 'Hit the lit target.'),
  D('lockdown', 'Mirror Defence', ['pd', 'stl'], 'Stay in front and poke it loose.'), D('vertical', 'Max Vert', ['vrt', 'blk', 'reb'], 'Jump and grab it at the top.'),
];
export const ROLES = [
  { id: 'rookie', name: 'Rookie reserve', trust: 0, quarters: [2, 4] }, { id: 'sixth', name: 'Sixth man', trust: 36, quarters: [2, 3, 4] },
  { id: 'starter', name: 'Starter', trust: 56, quarters: [1, 2, 3, 4] }, { id: 'star', name: 'Franchise star', trust: 80, quarters: [1, 2, 3, 4] },
];
export const LENGTHS = { short: { cycles: 1, semi: 1, final: 3 }, standard: { cycles: 2, semi: 3, final: 5 }, long: { cycles: 4, semi: 5, final: 7 } };
const RETIRE_AGE = 39;
const FIRST = ['Kaden', 'Rowan', 'Marek', 'Tobin', 'Jalil', 'Anselm', 'Dario', 'Osric', 'Teodor', 'Nasir', 'Corin', 'Evander'];
const LAST = ['Ashcombe', 'Vellaro', 'Korrinth', 'Dunmere', 'Okafiro', 'Strausse', 'Marlowick', 'Penhallow', 'Ravensby', 'Toldred', 'Yarrowby', 'Quennell'];

// ---- story ---------------------------------------------------------------------------------------------
const B = (title, text, options) => ({ title, text, options });
const O = (id, label, fx) => ({ id, label, ...fx });
const BEATS = {
  first_game: B('First night', 'The lights are brighter than the gym you learned in. Your name is on the back of a real jersey.'),
  rival_meet: B('{rival} is waiting', 'You were drafted the same night. A reporter wants a line before tip-off.', [O('respect', '"They earned it. So did I."', { trust: 4 }), O('talk', '"Watch who gets the better of it."', { fans: 600, heat: 2, trust: -2 })]),
  skid: B('Three straight losses', 'The locker room is quiet. Everyone is looking at their shoes.', [O('gym', 'Stay late in the gym', { sp: 2 }), O('rally', 'Speak up', { trust: 5 })]),
  streak: B('Four in a row', 'The building is starting to believe. So is the coach.'),
  big_night: B('Heat check', 'A night like that travels. Kids are copying your release on the driveway.'),
  sixth: B('First off the bench', 'Coach: "You check in early now. Do not make me look silly."'),
  starter: B('You are starting', 'Your name gets the lights-down introduction from here on.'),
  star: B('Your team now', 'The last shot comes to you. Everyone in the building knows it.'),
  clinch: B('Playoff bound', 'The regular season got you in. Nothing before this counts.'),
  champion: B('Champions', 'Confetti in your eyes, the trophy heavier than you expected.'),
  eliminated: B('Season over', 'You will remember exactly which possession it was.'),
};

export class Career {
  static create(spec, store = null) {
    const slot = spec.slot ?? store?.data.slot ?? 0, seed = spec.seed ?? Math.floor(Math.random() * 1e9);
    const player = createPlayer({ ...spec, id: 'me', r: null });
    const c = new Career({
      v: 1, seed, tick: 0, phase: 'combine', slot, player, caps: capsFor(player.pos, player.cm, player.kg, player.arch),
      sliders: spec.sliders || spec.preset ? fill(spec.sliders || spec.preset) : null, length: LENGTHS[spec.length] ? spec.length : 'standard',
      bar: {}, sp: 0, level: 1, lxp: 0, fans: 250, age: 19, season: 1, combine: {}, drillBest: {}, drillsLeft: 2,
      team: null, trust: 20, contract: null, drift: {}, rival: null, schedule: [], round: 0, table: [], others: {}, playoffs: null,
      stats: { season: {}, career: {}, high: {} }, recent: [], streak: 0, goals: [], seen: {}, pending: [], news: [], awards: [], history: [], offers: null, last: null,
    }, store);
    if (store) store.data.slot = slot;
    c.persist();
    return c;
  }
  static open(store, slot = store.data.slot) { const s = store.data.careers[slot]; return s ? new Career(s, store) : null; }
  constructor(state, store = null) { this.state = state; this.store = store; }
  persist() { if (!this.store) return; this.store.data.careers[this.state.slot] = this.state; this.store.write(); }
  random(salt = 0) { return rng(this.state.seed + this.state.tick * 7919 + salt); }

  // ---- views -------------------------------------------------------------------------------------------
  get role() { let r = ROLES[0]; for (const x of ROLES) if (this.state.trust >= x.trust) r = x; return r; }
  get ovr() { return this.state.player.ovr; }
  me() { return this.store ? dress(this.state.player, this.store.data) : structuredClone(this.state.player); }
  teamFor(i) {
    const s = this.state;
    let T = mapRatings(teamCopy(i), r => r);
    T.players = T.players.map(p => { const d = s.drift[p.id] || 0; if (!d) return p; const r = Object.fromEntries(KEYS.map(k => [k, clamp(p.r[k] + d, 25, 99)])); return { ...p, r, ovr: clamp(p.ovr + d, 40, 99) }; });
    const slot = POS.indexOf(s.player.pos);
    if (s.rival && s.rival.team === i) T = place(T, s.rival.player, slot);
    if (s.team === i) T = place(T, s.player, slot);
    return T;
  }
  standings() { return this.state.table.map((t, i) => ({ team: i, name: TEAMS[i].full, ...t, mine: i === this.state.team })).sort((a, b) => b.w - a.w || (b.pf - b.pa) - (a.pf - a.pa)); }
  averages(which = 'season') { const s = this.state.stats[which], g = s.g || 0; return Object.fromEntries(['pts', 'reb', 'ast', 'stl', 'blk', 'to', 'tpm'].map(k => [k, g ? +(s[k] / g).toFixed(1) : 0]).concat([['g', g], ['fg', s.fga ? Math.round(100 * s.fgm / s.fga) : 0]])); }

  // The game in front of you: {a: home, b: away}
  fixture() {
    const s = this.state;
    if (s.phase === 'season') return s.schedule[s.round].find(g => g.a === s.team || g.b === s.team);
    const x = s.playoffs.series.find(x => x.a === s.team || x.b === s.team), high = (x.wa + x.wb) % 2 === 0;
    return { a: high ? x.a : x.b, b: high ? x.b : x.a, series: x };
  }
  // this career's own difficulty if it was given one, else whatever Settings says right now
  get base() { const set = this.store?.data.settings; return this.state.sliders || fill(set?.sliders || set?.preset || 'pro'); }
  // the league studies you: the other side sharpens every season, and again in the playoffs
  get sliders() { const s = this.state; return harden(this.base, Math.min(16, (s.season - 1) * 2.5) + (s.phase === 'playoffs' ? 3 : 0), { ceiling: 66 }); }
  config() {
    const s = this.state, f = this.fixture(), side = f.a === s.team ? 0 : 1, role = this.role, stage = this.stage();
    const teams = [this.teamFor(f.a), this.teamFor(f.b)];
    return matchConfig({
      home: f.a, away: f.b, teams, side, slot: POS.indexOf(s.player.pos), player: this.me(), sliders: this.sliders,
      role: { name: role.name, share: role.quarters.length / 4, quarters: role.quarters }, goals: s.goals,
      seed: s.seed + s.tick * 31 + 5, meta: { mode: 'career', id: s.slot, title: stage, sub: `${TEAMS[f.b].name} at ${TEAMS[f.a].name}` },
    });
  }
  stage() {
    const s = this.state;
    if (s.phase === 'season') return `Season ${s.season}, game ${s.round + 1} of ${s.schedule.length}`;
    const p = s.playoffs, x = this.fixture().series;
    return `${p.series.length > 1 ? 'Semi-final' : 'UBL Final'}, game ${x.wa + x.wb + 1}`;
  }
  next() {
    const s = this.state;
    if (s.pending.length) { const id = s.pending[0]; return { kind: 'choice', beat: { id, title: this.fillText(BEATS[id].title), text: BEATS[id].text, options: BEATS[id].options.map(o => ({ id: o.id, label: o.label })) } }; }
    if (s.phase === 'combine') { const left = DRILLS.filter(d => s.combine[d.id] === undefined); return { kind: 'drill', drill: left[0], index: DRILLS.length - left.length, of: DRILLS.length }; }
    if (s.phase === 'draft') return { kind: 'draft', ...s.draft };
    if (s.phase === 'offseason') return { kind: 'offseason', ...s.review, canRetire: s.season >= 3 };
    if (s.phase === 'offers') return { kind: 'offers', offers: s.offers, canRetire: s.season >= 3 };
    if (s.phase === 'retired') return { kind: 'retired', legacy: this.legacy() };
    const f = this.fixture(), opp = f.a === s.team ? f.b : f.a;
    return { kind: 'game', config: this.config(), stage: this.stage(), opponent: { team: opp, name: TEAMS[opp].full, ...s.table[opp] }, home: f.a === s.team, series: f.series || null, role: this.role, goals: s.goals, training: { left: s.drillsLeft, drills: DRILLS } };
  }

  // ---- moving on ---------------------------------------------------------------------------------------
  record(result = {}) {
    const s = this.state, rep = { gains: [], nearly: [], goals: [], news: [], unlocked: [], awards: [] };
    if (s.pending.length) { if (!this.decide(result.choice, rep)) return null; }
    else if (result.retire) { if (s.season < 3 || !['offseason', 'offers'].includes(s.phase)) return null; s.phase = 'retired'; }
    else if (result.drill) { if (!this.drill(result, rep)) return null; }
    else if (result.skip && s.phase === 'combine') { for (const d of DRILLS) if (s.combine[d.id] === undefined) this.drill({ drill: d.id, score: this.autoDrill(d), simmed: true }, rep); }
    else if (s.phase === 'draft') this.startSeason(rep);
    else if (s.phase === 'offseason') this.afterReview(rep);
    else if (s.phase === 'offers') this.sign(result.choice ?? 0, rep);
    else if ((s.phase === 'season' || s.phase === 'playoffs') && result.score) this.game(result, rep);
    else return null;
    s.tick++;
    s.news = [...rep.news, ...s.news].slice(0, 12);
    if (this.store) { rep.unlocked = unlock(this.store.data); }
    this.nearly(rep);
    this.persist();
    return rep;
  }
  // skip: play the next step for you (less growth, no lifetime stats)
  sim() {
    const n = this.next();
    if (n.kind === 'choice') return this.record({ choice: n.beat.options[0].id });
    if (n.kind === 'drill') return this.record({ drill: n.drill.id, score: this.autoDrill(n.drill), simmed: true });
    if (n.kind === 'game') return this.record({ ...simFixture(n.config), simmed: true });
    if (n.kind === 'retired') return null;
    return this.record({});
  }
  autoDrill(d) { const p = this.state.player, avg = d.keys.reduce((a, k) => a + p.r[k], 0) / d.keys.length; return clamp(Math.round(45 + (avg - 62) * 1.4 + (this.random(d.id.length)() - .5) * 20), 5, 95); }

  spendCost(k) { const v = this.state.player.r[k]; return v >= this.state.caps[k] ? Infinity : v < 70 ? 1 : v < 78 ? 2 : v < 85 ? 3 : v < 91 ? 5 : 8; }
  spend(k) {
    const s = this.state, cost = this.spendCost(k);
    if (!KEYS.includes(k) || cost > s.sp) return false;
    s.sp -= cost; s.player.r[k]++; s.player.ovr = overall(s.player.r, s.player.pos);
    this.persist();
    return true;
  }

  // ---- growth ------------------------------------------------------------------------------------------
  need(k) { const v = this.state.player.r[k], near = this.state.caps[k] - 8; return 34 * Math.pow(1.083, Math.max(0, v - 55)) * (v > near ? 1 + (v - near) * .5 : 1); }
  pace() {
    const s = this.state, base = this.base, cpu = ['cShoot', 'cFinish', 'cDefense', 'cReact', 'cAggro', 'cSpeed', 'cReb'].reduce((a, k) => a + base[k], 0) / 7;
    const age = s.age <= 21 ? 1.25 : s.age <= 24 ? 1.05 : s.age <= 27 ? .85 : s.age <= 31 ? .6 : .4;
    return (.45 + cpu * .012 + (1 - base.aShot) * .2) * age;
  }
  train(xp, mult, rep) {
    const s = this.state, r = s.player.r;
    for (const k in xp) {
      if (r[k] >= s.caps[k]) { s.bar[k] = 0; continue; }
      let bank = (s.bar[k] || 0) * this.need(k) + Math.max(0, xp[k]) * mult;
      const from = r[k];
      while (r[k] < s.caps[k] && bank >= this.need(k)) { bank -= this.need(k); r[k]++; }
      s.bar[k] = r[k] >= s.caps[k] ? 0 : bank / this.need(k);
      if (r[k] > from) rep.gains.push({ type: 'rating', key: k, label: RLABEL[k], from, to: r[k] });
    }
    s.player.ovr = overall(r, s.player.pos);
  }
  levelUp(n, rep) {
    const s = this.state;
    s.lxp += Math.round(n); rep.gains.push({ type: 'xp', n: Math.round(n) });
    while (s.lxp >= this.levelNeed()) { s.lxp -= this.levelNeed(); s.level++; s.sp += 2; rep.gains.push({ type: 'level', to: s.level, sp: 2 }); }
  }
  levelNeed() { return 260 + Math.min(40, this.state.level) * 30; }

  drill({ drill, score, simmed }, rep) {
    const s = this.state, d = DRILLS.find(x => x.id === drill);
    if (!d || !Number.isFinite(score)) return false;
    score = clamp(Math.round(score), 0, 100);
    const best = s.drillBest[d.id];
    if (s.phase === 'combine') {
      if (s.combine[d.id] !== undefined) return false;
      s.combine[d.id] = score;
      for (const k of d.keys) {
        const from = s.player.r[k], to = clamp(from + clamp(Math.round((score - 45) / 9), -2, 5), 25, s.caps[k]);
        s.player.r[k] = to;
        if (to > from) rep.gains.push({ type: 'rating', key: k, label: RLABEL[k], from, to });
      }
      s.player.ovr = overall(s.player.r, s.player.pos);
      this.levelUp(20 + score * .5, rep);
      if (Object.keys(s.combine).length === DRILLS.length) this.draftNight();
    } else {
      if (!['season', 'playoffs', 'offseason', 'offers'].includes(s.phase) || s.drillsLeft < 1) return false;
      s.drillsLeft--;
      this.train(Object.fromEntries(d.keys.map(k => [k, Math.max(4, score - 20) * .55])), this.pace() * (simmed ? .5 : 1), rep);
      this.levelUp(8 + score * .2, rep);
    }
    if (best === undefined || score > best) { s.drillBest[d.id] = score; if (best !== undefined) rep.news.push({ title: 'New best', text: `${d.name}: ${score}` }); }
    if (this.store && !simmed) tally(this.store.data, null, { drills: 1 });
    return true;
  }

  // ---- draft and schedule ------------------------------------------------------------------------------
  draftNight() {
    const s = this.state, R = this.random(11), mean = Object.values(s.combine).reduce((a, b) => a + b, 0) / DRILLS.length;
    const pick = clamp(Math.round(9 - (mean - 55) * .28 - (s.player.ovr - 66) * .8 + (R() - .5) * 3), 1, 16);
    const order = TEAMS.map((_, i) => i).sort((a, b) => teamPower(TEAMS[a]) - teamPower(TEAMS[b]) || a - b);
    const names = [];
    for (let i = 0; i < 16; i++) names.push(`${FIRST[Math.floor(R() * FIRST.length)]} ${LAST[(i * 5 + Math.floor(R() * 3)) % LAST.length]}`);
    const team = order[(pick - 1) % 8], rivalName = names[pick === 1 ? 1 : 0];
    names[pick - 1] = s.player.name;
    const rivalTeam = order[pick % 8]; // the club picking right after yours
    const player = createPlayer({ id: 'rival', name: rivalName, pos: s.player.pos, cm: s.player.cm + Math.round((R() - .5) * 8), num: Math.floor(R() * 30), arch: s.player.arch, tone: ['d1', 'd2', 'd3', 'm1', 'l1'][Math.floor(R() * 5)], look: null });
    for (const k of KEYS) player.r[k] = clamp(player.r[k] + 2, 25, 99);
    player.ovr = overall(player.r, player.pos); player.look.seed = s.seed % 999983;
    s.rival = { team: rivalTeam, player, w: 0, l: 0, heat: 1 };
    s.team = team; s.trust = 20 + Math.max(0, 9 - pick) * 1.6;
    s.draft = { pick, round: pick > 8 ? 2 : 1, team, teamName: TEAMS[team].full, rival: { name: player.name, team: rivalTeam }, board: names.map((name, i) => ({ pick: i + 1, name, team: order[i % 8] })) };
    s.contract = { team, years: 2 };
    s.phase = 'draft';
  }
  startSeason(rep) {
    const s = this.state, L = LENGTHS[s.length], R = this.random(23);
    const ring = TEAMS.map((_, i) => i).sort(() => R() - .5), rounds = [];
    for (let c = 0; c < L.cycles; c++) {
      for (let r = 0; r < 7; r++) {
        const rot = [ring[0], ...ring.slice(1).map((_, i) => ring[1 + (i + r) % 7])];
        rounds.push([0, 1, 2, 3].map(i => { const a = rot[i], b = rot[7 - i], flip = (r + c + (i === 0 ? 0 : i)) % 2; return { a: flip ? b : a, b: flip ? a : b, sa: null, sb: null }; }));
      }
    }
    s.schedule = rounds; s.round = 0; s.phase = 'season'; s.playoffs = null; s.others = {}; s.stats.season = {}; s.streak = 0; s.drillsLeft = 2;
    s.table = TEAMS.map(() => ({ w: 0, l: 0, pf: 0, pa: 0 }));
    this.newGoals();
    if (s.season === 1) { this.beat('first_game', rep); rep.news.push({ title: 'Drafted', text: `Pick ${s.draft.pick} to the ${TEAMS[s.team].full}.` }); }
  }

  // ---- goals -------------------------------------------------------------------------------------------
  expected() {
    const s = this.state, r = s.player.r, n = k => Math.pow(r[k] / 70, 3), mins = this.role.quarters.length * this.base.qmin;
    const base = { pts: 8.5 * Math.pow(Math.max(r.ins, r.mid, r.thr) / 74, 3), reb: 3.6 * n('reb'), ast: 1.5 * n('pas'), stops: .8 * (n('stl') + n('blk')) / 2 + .4, tpm: .8 * n('thr') };
    // lean on what you have actually been doing
    const games = s.recent, played = games.reduce((a, g) => a + g.min, 0);
    for (const k in base) {
      base[k] *= mins / 16;
      if (played > 8) base[k] = base[k] * .35 + .65 * games.reduce((a, g) => a + g[k], 0) / played * mins;
    }
    return base;
  }
  newGoals() {
    const s = this.state, R = this.random(41), e = this.expected(), sig = { gen: 'ast', cre: 'pts', sht: 'tpm', sls: 'pts', two: 'stops', pnt: 'ast', str: 'tpm', rim: 'stops', bst: 'reb' }[s.player.arch];
    const pool = ['pts', 'reb', 'ast', 'stops'].filter(k => k !== sig), second = pool[Math.floor(R() * pool.length)];
    const text = { pts: n => `Score ${n}`, reb: n => `Grab ${n} rebound${n > 1 ? 's' : ''}`, ast: n => `Hand out ${n} assist${n > 1 ? 's' : ''}`, stops: n => `Get ${n} steal${n > 1 ? 's' : ''} or block${n > 1 ? 's' : ''}`, tpm: n => `Hit ${n} three${n > 1 ? 's' : ''}` };
    const goal = k => { const n = Math.max(1, Math.round(e[k] * (.9 + R() * .25))); return { id: k, label: text[k](n), target: n }; };
    const third = R() < .5 ? { id: 'win', label: 'Win the game', target: 1 } : R() < .5 ? { id: 'care', label: 'No more than 2 turnovers', target: 2, max: true } : { id: 'fg', label: 'Shoot 45% or better', target: 45 };
    s.goals = [goal(sig), goal(second), third];
    if (s.phase === 'season') { const f = this.fixture(); if (s.rival.team === (f.a === s.team ? f.b : f.a)) this.beat('rival_meet', null, s.season); }
  }
  judge(line, won) {
    const v = { pts: line.pts, reb: line.reb, ast: line.ast, stops: line.stl + line.blk, tpm: line.tpm, win: won ? 1 : 0, care: line.to, fg: line.fga >= 3 ? Math.round(100 * line.fgm / line.fga) : 0 };
    return this.state.goals.map(g => ({ ...g, value: v[g.id], done: g.max ? v[g.id] <= g.target && line.sec > 0 : v[g.id] >= g.target }));
  }

  // ---- a game ------------------------------------------------------------------------------------------
  game(raw, rep) {
    const s = this.state, cfg = this.config(), f = this.fixture(), res = settle(cfg, raw), side = res.side;
    const line = { ...blank(), ...res.me }, won = res.won, simmed = !!raw.simmed, before = this.role.id;
    rep.goals = this.judge(line, won);
    const done = rep.goals.filter(g => g.done).length;
    Object.assign(rep, { kind: 'game', won, score: res.score, grade: res.grade, line });
    for (const bag of [s.stats.season, s.stats.career]) { bag.g = (bag.g || 0) + 1; for (const k in line) if (typeof line[k] === 'number' && k !== 'num') bag[k] = (bag[k] || 0) + line[k]; if (won) bag.w = (bag.w || 0) + 1; }
    for (const k of ['pts', 'reb', 'ast', 'stl', 'blk', 'tpm']) if (line[k] > (s.stats.high[k] || 0)) { s.stats.high[k] = line[k]; if (s.stats.career.g > 3) rep.news.push({ title: 'Career high', text: `${line[k]} ${{ pts: 'points', reb: 'rebounds', ast: 'assists', stl: 'steals', blk: 'blocks', tpm: 'threes' }[k]}` }); }
    s.recent = [...s.recent, { min: line.sec / 60, pts: line.pts, reb: line.reb, ast: line.ast, stops: line.stl + line.blk, tpm: line.tpm }].slice(-6);
    s.last = { score: res.score, side, won, grade: res.grade, line, simmed };

    const mult = this.pace() * (.35 + res.grade100 / 80) * (simmed ? .6 : 1), ev = res.events, m = line.sec / 60;
    const two = Math.max(0, line.fgm - line.tpm - line.dnk), rim = ev.rimFg ?? Math.round(two * .55), mid = ev.midFg ?? two - rim;
    this.train({
      ins: rim * 11 + m * .8, dnk: line.dnk * 16 + m * .4, mid: mid * 14 + m * .8, thr: line.tpm * 15 + line.tpa * 3 + m * .5, ft: line.ftm * 7 + line.fta + m * .3,
      hnd: m * 1.9 + line.ast * 3 + (ev.ankle || 0) * 18, pas: line.ast * 14 + m * .7, spd: m * 1.5, str: line.reb * 3 + m, vrt: line.dnk * 5 + line.blk * 5 + m * .9,
      stl: line.stl * 20 + m * .7, blk: line.blk * 22 + m * .5, pd: line.stl * 7 + m * 1.6, id: line.blk * 9 + (line.reb - line.oreb) * 3 + m * .9, reb: line.reb * 10 + m * .5,
      iq: m * 1.2 + done * 12 + (won ? 8 : 3) - line.to * 2, sta: m * 2,
    }, mult, rep);
    this.levelUp(40 + res.grade100 * .8 + done * 25 + (won ? 20 : 0), rep);
    if (done === rep.goals.length) { s.sp++; rep.gains.push({ type: 'sp', n: 1 }); }
    const fans = Math.round(30 + res.grade100 * 2 + line.pts * 6 + (won ? 60 : 0) + (ev.poster || 0) * 150 + (ev.buzzer || 0) * 400);
    s.fans += fans; rep.gains.push({ type: 'fans', n: fans });
    const trust = clamp((res.grade100 - 52) / 9 + done * 1.3 + (won ? 1 : -.5), -5, 7);
    const was = s.trust;
    s.trust = clamp(s.trust + trust, 8, 100); rep.gains.push({ type: 'trust', n: Math.round(s.trust - was) });
    s.drillsLeft = 2;

    if (this.store && !simmed) tally(this.store.data, line, { games: 1, wins: won ? 1 : 0, ankle: ev.ankle || 0 });
    const opp = side === 0 ? f.b : f.a;
    if (s.rival.team === opp) { won ? s.rival.w++ : s.rival.l++; rep.news.push({ title: 'Rivalry', text: `You ${won ? 'took' : 'dropped'} this one to ${s.rival.player.name}. Series ${s.rival.w}-${s.rival.l}.` }); }
    s.streak = won ? Math.max(1, s.streak + 1) : Math.min(-1, s.streak - 1);
    if (s.streak === 4) this.beat('streak', rep, s.season);
    if (s.streak === -3) this.beat('skid', rep, s.season);
    if (line.pts >= Math.max(14, this.base.qmin * 4.5)) this.beat('big_night', rep);
    const now = this.role;
    if (now.id !== before && ROLES.findIndex(r => r.id === now.id) > ROLES.findIndex(r => r.id === before)) this.beat(now.id, rep);

    if (s.phase === 'season') this.playRound(res, rep);
    else this.playSeries(res, rep);
  }
  // league games you are not in
  simPair(a, b, salt) { const s = this.state; return simGame({ teams: [this.teamFor(a), this.teamFor(b)], qmin: this.base.qmin, seed: s.seed + s.tick * 131 + salt }); }
  book(a, b, sa, sb, box) {
    const s = this.state, T = s.table;
    T[a].pf += sa; T[a].pa += sb; T[b].pf += sb; T[b].pa += sa;
    if (sa > sb) { T[a].w++; T[b].l++; } else { T[b].w++; T[a].l++; }
    for (const side of box) for (const l of side) {
      if (l.id === 'me') continue;
      const o = s.others[l.id] || (s.others[l.id] = [0, 0, 0, 0, 0, 0]);
      o[0]++; o[1] += l.pts; o[2] += l.reb; o[3] += l.ast; o[4] += l.stl; o[5] += l.blk;
    }
  }
  playRound(res, rep) {
    const s = this.state;
    s.schedule[s.round].forEach((g, i) => {
      const mine = g.a === s.team || g.b === s.team;
      const r = mine ? res : this.simPair(g.a, g.b, i);
      g.sa = r.score[0]; g.sb = r.score[1];
      this.book(g.a, g.b, g.sa, g.sb, r.box);
    });
    if (++s.round < s.schedule.length) return this.newGoals();
    const seeds = this.standings().slice(0, 4).map(t => t.team), L = LENGTHS[s.length];
    const series = (a, b, best) => ({ a, b, wa: 0, wb: 0, need: Math.ceil(best / 2) });
    s.playoffs = { seeds, series: [series(seeds[0], seeds[3], L.semi), series(seeds[1], seeds[2], L.semi)], champ: null };
    s.phase = 'playoffs';
    if (seeds.includes(s.team)) { this.beat('clinch', rep, s.season); this.newGoals(); }
    else { rep.news.push({ title: 'Missed the playoffs', text: 'The top four go on. Come back stronger.' }); this.settlePlayoffs(rep); }
  }
  playSeries(res, rep) {
    const s = this.state, p = s.playoffs, f = this.fixture(), x = f.series;
    const winner = res.score[0] > res.score[1] ? f.a : f.b;
    winner === x.a ? x.wa++ : x.wb++;
    p.series.forEach((o, i) => { if (o !== x && Math.max(o.wa, o.wb) < o.need) this.playSeriesGame(o, i); });
    if (Math.max(x.wa, x.wb) < x.need) return this.newGoals();
    if (winner !== s.team) { this.beat('eliminated', rep, s.season); return this.settlePlayoffs(rep); }
    p.series.forEach((o, i) => { while (Math.max(o.wa, o.wb) < o.need) this.playSeriesGame(o, i); });
    if (p.series.length === 1) { p.champ = s.team; this.beat('champion', rep, s.season); return this.endSeason(rep); }
    this.advanceBracket();
    this.newGoals();
  }
  playSeriesGame(x, salt) { const g = (x.wa + x.wb) % 2 === 0, r = this.simPair(g ? x.a : x.b, g ? x.b : x.a, 50 + salt + x.wa + x.wb * 3); ((r.score[0] > r.score[1]) === g) ? x.wa++ : x.wb++; }
  advanceBracket() {
    const s = this.state, p = s.playoffs, [a, b] = p.series.map(x => x.wa >= x.need ? x.a : x.b), hi = p.seeds.indexOf(a) < p.seeds.indexOf(b);
    p.series = [{ a: hi ? a : b, b: hi ? b : a, wa: 0, wb: 0, need: Math.ceil(LENGTHS[s.length].final / 2) }];
  }
  settlePlayoffs(rep) {
    const p = this.state.playoffs;
    for (;;) {
      p.series.forEach((o, i) => { while (Math.max(o.wa, o.wb) < o.need) this.playSeriesGame(o, i); });
      if (p.series.length === 1) break;
      this.advanceBracket();
    }
    const x = p.series[0]; p.champ = x.wa > x.wb ? x.a : x.b;
    this.endSeason(rep);
  }

  // ---- season's end ------------------------------------------------------------------------------------
  endSeason(rep) {
    const s = this.state, m = s.stats.season, avg = this.averages(), champ = s.playoffs.champ === s.team, got = [];
    const impact = (g, pts, reb, ast, stl, blk) => (pts + reb * 1.2 + ast * 1.5 + stl * 2 + blk * 2) / Math.max(1, g);
    const mine = impact(m.g, m.pts || 0, m.reb || 0, m.ast || 0, m.stl || 0, m.blk || 0), field = Object.values(s.others).map(a => impact(...a)).sort((a, b) => b - a);
    const stocks = a => (a[4] + a[5]) / Math.max(1, a[0]), enough = m.g >= s.schedule.length * .7;
    if (champ) got.push('UBL Champion');
    if (champ && s.recent.reduce((a, g) => a + g.pts + g.reb + g.ast, 0) / Math.max(1, s.recent.length) >= (field[2] || 99)) got.push('Finals MVP');
    if (enough && s.season === 1 && mine >= (field[24] || 0)) got.push('Rookie of the Year');
    if (enough && mine > (field[0] || 0) && s.table[s.team].w >= s.table[s.team].l) got.push('Most Valuable Player');
    if (enough && mine > (field[4] || 0)) got.push('All-League First Team');
    if (enough && stocks([m.g, 0, 0, 0, m.stl, m.blk]) > Math.max(...Object.values(s.others).map(stocks))) got.push('Defensive Player of the Year');
    if (enough && avg.pts > Math.max(...Object.values(s.others).map(a => a[1] / a[0]))) got.push('Scoring Title');
    const start = s.history.at(-1)?.ovr ?? 66;
    if (s.season > 1 && s.player.ovr - start >= 6) got.push('Most Improved');
    for (const name of got) s.awards.push({ season: s.season, name });
    rep.awards = got;
    s.history.push({ season: s.season, team: s.team, age: s.age, w: s.table[s.team].w, l: s.table[s.team].l, champion: s.playoffs.champ, ovr: s.player.ovr, avg, awards: got });
    s.history = s.history.slice(-25);
    s.sp += 2 + got.length; rep.gains.push({ type: 'sp', n: 2 + got.length });
    if (this.store) tally(this.store.data, null, { rings: champ && !s.last.simmed ? 1 : 0, mvps: got.includes('Most Valuable Player') && !s.last.simmed ? 1 : 0, seasons: 1 });
    s.review = { season: s.season, record: { w: s.table[s.team].w, l: s.table[s.team].l }, champion: TEAMS[s.playoffs.champ].full, awards: got, avg, ovr: s.player.ovr };
    s.phase = 'offseason';
  }
  afterReview(rep) {
    const s = this.state, R = this.random(77);
    s.season++; s.age++; s.contract.years--;
    for (const t of TEAMS) for (const p of t.players) s.drift[p.id] = clamp((s.drift[p.id] || 0) + Math.round(R() * 4 - (s.season > 6 ? 2 : 1.4)), -8, 8);
    const rp = s.rival.player;
    for (const k of KEYS) rp.r[k] = clamp(rp.r[k] + Math.round(rp.r[k] > 85 ? R() : 1 + R() * 3) - (s.age > 31 ? 3 : 0), 25, 99);
    rp.ovr = overall(rp.r, rp.pos);
    if (s.age >= 32) {
      const lose = Math.floor((s.age - 30) / 2);
      for (const k of ['spd', 'vrt', 'sta']) s.player.r[k] = Math.max(25, s.player.r[k] - lose);
      s.player.ovr = overall(s.player.r, s.player.pos);
      rep.news.push({ title: 'Father Time', text: `The legs are not what they were (-${lose} speed, vertical, stamina).` });
    }
    if (s.age > RETIRE_AGE) { s.phase = 'retired'; return; }
    if (s.contract.years > 0) return this.startSeason(rep);
    const star = s.player.ovr >= 80, others = TEAMS.map((_, i) => i).filter(i => i !== s.team).sort(() => R() - .5).slice(0, 2);
    s.offers = [s.team, ...others].map((team, i) => {
      const slot = POS.indexOf(s.player.pos), gap = s.player.ovr - TEAMS[team].players[slot].ovr;
      const role = gap > 6 ? ROLES[3] : gap > -2 ? ROLES[2] : ROLES[1];
      return { team, name: TEAMS[team].full, years: star && i ? 2 : 2 + Math.floor(R() * 2), role: role.name, trust: role.trust + (i ? 0 : 6), power: Math.round(teamPower(TEAMS[team])), stay: i === 0 };
    });
    s.phase = 'offers';
  }
  sign(i, rep) {
    const s = this.state, o = s.offers[clamp(i | 0, 0, s.offers.length - 1)];
    if (s.rival.team === o.team) s.rival.team = s.team;
    s.team = o.team; s.contract = { team: o.team, years: o.years }; s.trust = o.stay ? Math.max(s.trust, o.trust) : o.trust; s.offers = null;
    rep.news.push({ title: o.stay ? 'Re-signed' : 'New colours', text: `${o.years} years with the ${TEAMS[o.team].full}.` });
    this.startSeason(rep);
  }
  legacy() {
    const s = this.state, rings = s.history.filter(h => h.champion === h.team).length, count = n => s.awards.filter(a => a.name === n).length;
    const score = rings * 20 + count('Most Valuable Player') * 18 + count('All-League First Team') * 8 + count('Finals MVP') * 8 + Math.round((s.stats.career.pts || 0) / 60);
    return { seasons: s.history.length, rings, mvps: count('Most Valuable Player'), averages: this.averages('career'), peak: Math.max(s.player.ovr, ...s.history.map(h => h.ovr)), score, rank: score >= 220 ? 'All-time great' : score >= 120 ? 'Hall of Fame' : score >= 60 ? 'Fan favourite' : 'Journeyman' };
  }

  // ---- story -------------------------------------------------------------------------------------------
  fillText(t) { return t.replace('{rival}', this.state.rival?.player.name || 'Your rival'); }
  beat(id, rep, again = 0) {
    const s = this.state, key = `${id}:${again}`;
    if (s.seen[key]) return;
    s.seen[key] = 1;
    if (BEATS[id].options) s.pending.push(id);
    else rep.news.push({ title: this.fillText(BEATS[id].title), text: BEATS[id].text });
  }
  decide(choice, rep) {
    const s = this.state, o = BEATS[s.pending[0]].options.find(o => o.id === choice);
    if (!o) return false;
    s.pending.shift();
    if (o.trust) { s.trust = clamp(s.trust + o.trust, 8, 100); rep.gains.push({ type: 'trust', n: o.trust }); }
    if (o.fans) { s.fans += o.fans; rep.gains.push({ type: 'fans', n: o.fans }); }
    if (o.sp) { s.sp += o.sp; rep.gains.push({ type: 'sp', n: o.sp }); }
    if (o.heat) s.rival.heat += o.heat;
    return true;
  }
  // What you almost had: missed goals first, then the closest bars.
  nearly(rep) {
    const s = this.state, out = [];
    for (const g of rep.goals) if (!g.done && !g.max && g.value / g.target >= .5) out.push({ type: 'goal', label: `${g.label}: ${g.value} of ${g.target}`, pct: g.value / g.target });
    const bar = KEYS.filter(k => s.player.r[k] < s.caps[k]).sort((a, b) => (s.bar[b] || 0) - (s.bar[a] || 0))[0];
    if (bar) out.push({ type: 'rating', key: bar, label: `${RLABEL[bar]} ${s.player.r[bar]} to ${s.player.r[bar] + 1}`, pct: s.bar[bar] || 0 });
    out.push({ type: 'level', label: `Level ${s.level + 1} (+2 skill points)`, pct: s.lxp / this.levelNeed() });
    const i = ROLES.findIndex(r => r.id === this.role.id), up = ROLES[i + 1];
    if (up && s.team !== null && s.phase !== 'draft') out.push({ type: 'role', label: up.name, pct: clamp((s.trust - ROLES[i].trust) / (up.trust - ROLES[i].trust), 0, .99) });
    const reward = this.store && progress(this.store.data)[0];
    if (reward && reward.pct > 0) out.push({ type: 'reward', label: `${reward.name}: ${reward.have} of ${reward.need}`, pct: reward.pct });
    rep.nearly = out.filter(x => x.pct < 1).sort((a, b) => b.pct - a.pct).slice(0, 3);
  }
}
const blank = () => ({ pts: 0, reb: 0, oreb: 0, ast: 0, stl: 0, blk: 0, to: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0, pf: 0, pm: 0, sec: 0, dnk: 0, grn: 0 });
