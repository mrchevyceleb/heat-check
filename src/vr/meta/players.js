// Players and teams as plain JSON: ratings, build caps, created players, and putting anyone at any position.
import { TEAMS, ARCH, POS, TONES } from '../../league.js';
import { rng, clamp } from '../../math.js';
export { TEAMS, POS, TONES };

export const RATINGS = [['ins', 'Inside'], ['dnk', 'Dunk'], ['mid', 'Mid-range'], ['thr', 'Three'], ['ft', 'Free throw'], ['hnd', 'Handle'], ['pas', 'Passing'], ['spd', 'Speed'], ['str', 'Strength'], ['vrt', 'Vertical'], ['stl', 'Steal'], ['blk', 'Block'], ['pd', 'Perimeter D'], ['id', 'Interior D'], ['reb', 'Rebound'], ['iq', 'IQ'], ['sta', 'Stamina']];
export const KEYS = RATINGS.map(r => r[0]);
export const RLABEL = Object.fromEntries(RATINGS);

// id -> [name, blurb]; the offsets are the league's own (ARCH), in KEYS order
export const ARCHETYPES = {
  gen: ['Floor General', 'Sees it first. Elite passing and handle.'], cre: ['Shot Creator', 'Gets a bucket off the dribble from anywhere.'],
  sht: ['Sharpshooter', 'Deep range and clean free throws.'], sls: ['Slasher', 'Attacks the rim and finishes above it.'],
  two: ['Two-Way Wing', 'Guards anyone, hits the open one.'], pnt: ['Point Forward', 'Size that can handle and pass.'],
  str: ['Stretch Big', 'A big who pulls the defence out.'], rim: ['Rim Protector', 'Nothing easy at the basket.'], bst: ['Paint Beast', 'Strength, dunks, second chances.'],
};
export const ARCH_FOR = { PG: ['gen', 'cre', 'sht', 'sls'], SG: ['cre', 'sht', 'sls', 'two'], SF: ['two', 'sls', 'sht', 'cre', 'pnt'], PF: ['pnt', 'two', 'str', 'bst', 'rim'], C: ['rim', 'bst', 'str', 'pnt'] };
export const BUILD = { PG: { cm: 189, min: 175, max: 201 }, SG: { cm: 196, min: 183, max: 208 }, SF: { cm: 202, min: 190, max: 213 }, PF: { cm: 207, min: 196, max: 219 }, C: { cm: 213, min: 201, max: 226 } };
export const defaultKg = cm => Math.round((cm - 100) * .9 + (cm - 185) * .12 + 4);

// What a position is judged on. The overall is this weighted mean plus a per-position correction fitted to the league.
const W = {
  PG: { thr: 3, mid: 2, ins: 1.5, hnd: 3, pas: 3, spd: 2, pd: 2, stl: 1, iq: 2, ft: 1, sta: .5, vrt: .5, dnk: .3, str: .3, reb: .3, blk: .1, id: .2 },
  SG: { thr: 3, mid: 2.5, ins: 2, dnk: 1, hnd: 2, pas: 1.5, spd: 2, pd: 2, stl: 1, iq: 1.5, ft: 1, vrt: 1, str: .5, reb: .5, blk: .2, id: .3, sta: .5 },
  SF: { ins: 2, dnk: 1.5, mid: 2, thr: 2.5, hnd: 1.5, pas: 1, spd: 1.5, str: 1, vrt: 1, pd: 2, stl: 1, id: 1, reb: 1.5, iq: 1.5, ft: .8, blk: .5, sta: .5 },
  PF: { ins: 3, dnk: 2, mid: 1.5, thr: 1, str: 2, vrt: 1, blk: 1.5, id: 2, reb: 2.5, pd: 1, iq: 1.5, spd: .8, pas: .8, hnd: .5, stl: .5, ft: .6, sta: .5 },
  C: { ins: 3, dnk: 2.5, mid: .8, thr: .3, str: 2.5, vrt: 1, blk: 2.5, id: 3, reb: 3, iq: 1.5, pas: .8, spd: .6, pd: .5, hnd: .3, stl: .4, ft: .6, sta: .5 },
};
const wmean = (r, pos) => { let s = 0, n = 0; for (const k in W[pos]) { s += r[k] * W[pos][k]; n += W[pos][k]; } return s / n; };
const FIT = Object.fromEntries(POS.map(pos => { const l = TEAMS.flatMap(t => t.players).filter(p => p.pos === pos); return [pos, l.reduce((s, p) => s + p.ovr - wmean(p.r, pos), 0) / l.length]; }));
export const overall = (r, pos) => clamp(Math.round(wmean(r, pos) + FIT[pos]), 25, 99);

// Size cuts both ways: every 10 cm or 10 kg away from the position's usual build trades one skill for another.
const TALL = { ins: 2, dnk: 1, thr: -1, ft: -.5, hnd: -3, pas: -1.5, spd: -3, str: 2, vrt: -1, stl: -1.5, blk: 4, pd: -1.5, id: 3, reb: 3, sta: -.5 };
const HEAVY = { ins: .5, hnd: -.5, spd: -2, str: 4, vrt: -2, stl: -.5, pd: -1, id: 1, reb: 1.5, sta: -1.5 };
export function buildAdj(pos, cm, kg) {
  const t = (cm - BUILD[pos].cm) / 10, w = (kg - defaultKg(cm)) / 10;
  return Object.fromEntries(KEYS.map(k => [k, clamp((TALL[k] || 0) * t + (HEAVY[k] || 0) * w, -14, 14)]));
}
const archOff = arch => Object.fromEntries(KEYS.map((k, i) => [k, ARCH[arch][i]]));
export function capsFor(pos, cm, kg, arch) {
  const a = archOff(arch), b = buildAdj(pos, cm, kg);
  return Object.fromEntries(KEYS.map(k => [k, clamp(Math.round(94 + a[k] * .55 + b[k]), 45, 99)]));
}
export function rookieRatings(pos, cm, kg, arch, base = 62) {
  const a = archOff(arch), b = buildAdj(pos, cm, kg), caps = capsFor(pos, cm, kg, arch);
  return Object.fromEntries(KEYS.map(k => [k, clamp(Math.round(base + a[k] * .8 + b[k] * .8), 25, caps[k] - 6)]));
}

export function defaultLook(seed, cm, pos, tone = 'd2') {
  const R = rng(seed + 17), face = {};
  for (const k of ['wide', 'long', 'strong', 'round', 'tri', 'age', 'nose', 'lips', 'brow', 'jaw', 'flare', 'lean', 'sleepy', 'ears']) face['f_' + k] = R() < .4 ? R() * .5 : 0;
  face.f_asA = (R() - .5) * 2.4; face.f_asB = (R() - .5) * 2.4;
  const light = tone[0] === 'l';
  if (light) face.cauc = .85 + R() * .15; else if (tone[0] === 'm') face.cauc = .2 + R() * .5;
  return { h: cm / 200, big: pos === 'C' ? .75 : pos === 'PF' ? .5 : .15, lean: pos === 'PG' || pos === 'SG' ? .4 : .2, face, hl: -.5 + R() * 3, br: [1.9002 + R() * .0022, .0038 + R() * .0018], tone, tex: tone[0] === 'd' ? 'dark' : tone[0] === 'm' ? 'tan' : 'light', hair: 'short', beard: 'stubble', hairC: light ? '#3a2616' : '#0d0a09', sl: 0, lg: 0, kn: 0, hb: 0, tat: 0, tatR: 0, sock: .24, shoe: 0, seed: seed % 1000000 };
}

const names = name => { const p = String(name).trim().split(/\s+/); return { name: p.join(' '), first: p[0], last: p.slice(1).join(' ') || p[0] }; };
let serial = 0;
// spec: {name,num,pos,cm,kg,hand,arch,look?,tone?,id?,r?}
export function createPlayer(spec) {
  const pos = POS.includes(spec.pos) ? spec.pos : 'PG', cm = clamp(Math.round(spec.cm || BUILD[pos].cm), 170, 230);
  const kg = clamp(Math.round(spec.kg || defaultKg(cm)), 65, 145), arch = ARCH[spec.arch] ? spec.arch : ARCH_FOR[pos][0];
  const seed = spec.look?.seed ?? Math.floor(Math.random() * 1e6), hand = spec.hand === 'L' ? 'L' : 'R';
  const r = spec.r ? { ...spec.r } : rookieRatings(pos, cm, kg, arch);
  return { id: spec.id || `c_${seed.toString(36)}${(serial++).toString(36)}`, ...names(spec.name || 'New Player'), num: clamp(spec.num ?? 1, 0, 99), pos, cm, kg, hand, lefty: hand === 'L', arch, r, ovr: overall(r, pos), look: { ...(spec.look ? structuredClone(spec.look) : defaultLook(seed, cm, pos, spec.tone)), h: cm / 200 } };
}

// shallow on purpose: `r` and `look` are shared and never written to; place() and dress() copy what they change
export const fromLeague = p => ({ ...p, kg: p.kg || defaultKg(p.cm), hand: p.hand || 'R', lefty: p.hand === 'L' });

// A fictional all-time five and their bench: the last thing standing in the hardest tournament.
const LEGENDS = [['Augustin Marr', 7, 'PG', 193, 87, 'gen', 'd3'], ['Caspian Oduya', 24, 'SG', 199, 88, 'cre', 'd2'], ['Leopold Ashgrove', 33, 'SF', 204, 89, 'two', 'l1'], ['Thaddeus Brightwater', 21, 'PF', 209, 88, 'pnt', 'm2'], ['Magnus Evenholt', 50, 'C', 217, 89, 'rim', 'l2'],
  ['Jericho Lanfair', 4, 'PG', 188, 82, 'cre', 'd1'], ['Solomon Reyka', 30, 'SG', 197, 83, 'sht', 'm1'], ['Dashiell Ferncrest', 11, 'SF', 202, 81, 'sls', 'd4'], ['Cyrus Halloran', 44, 'PF', 210, 82, 'str', 'l1'], ['Valentin Drosse', 9, 'C', 215, 81, 'bst', 'd2']];
export const IMMORTALS = {
  id: 'IMM', city: 'The', name: 'Immortals', full: 'The Immortals', arena: 'The Vault', c: ['#0d0b08', '#e8c36a', '#fff4d6', '#17130b'], style: { num: 'Alfa Slab One', pat: 'pin' },
  players: LEGENDS.map(([name, num, pos, cm, ovr, arch, tone], i) => {
    const R = rng(9001 + i * 131), a = archOff(arch);
    const r = Object.fromEntries(KEYS.map(k => [k, clamp(Math.round(ovr + a[k] * .7 + (R() - .5) * 5), 30, 99)]));
    return { id: 'IMM' + num, ...names(name), num, pos, cm, kg: defaultKg(cm), hand: 'R', lefty: false, ovr, arch, r, team: 8, look: { ...defaultLook(7700 + i * 911, cm, pos, tone), shoe: i % 5, hb: i % 3 === 0 ? 1 : 0, sl: i % 4 } };
  }),
};
export const ALL_TEAMS = [...TEAMS, IMMORTALS];

export const teamCopy = i => { const t = ALL_TEAMS[i] || ALL_TEAMS[0]; return { ...t, players: t.players.map(fromLeague) }; };
export const mapRatings = (team, fn, except) => ({ ...team, players: team.players.map(p => p.id === except ? p : { ...p, r: fn(p.r) }) });
export const teamPower = t => t.players.reduce((s, p, i) => s + p.ovr * (i < 5 ? .156 : .044), 0);

// Put a player in a starting slot (0..4 = PG..C). A team mate swaps spots; an outsider takes it and the
// starter becomes that position's back-up. Positions stay in order, which Match relies on.
export function place(team, player, slot) {
  const P = team.players.slice(), pos = POS[slot], at = P.findIndex(p => p.id === player.id), was = P[slot];
  if (at >= 0) { P[at] = { ...was, pos: P[at].pos }; } else { P[slot + 5] = was; }
  const me = { ...structuredClone(player), pos, team: was.team };
  me.lefty = me.hand === 'L'; me.look.h = me.cm / 200;
  P[slot] = me;
  const taken = new Set(P.filter((p, i) => i !== slot).map(p => p.num));
  if (taken.has(me.num)) { const i = P.findIndex((p, k) => k !== slot && p.num === me.num); let n = 60; while (taken.has(n) || n === me.num) n++; P[i] = { ...P[i], num: n }; }
  return { ...team, players: P };
}
