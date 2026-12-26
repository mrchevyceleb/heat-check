// Difficulty and assists. A preset sets these; toTuning turns them into what hands, seat and Match read.
import { DIFF } from '../../match.js';
import { clamp, lerp } from '../../math.js';

const S = (key, label, group, min, max, step, def, hint) => ({ key, label, group, min, max, step, def, hint });
export const SLIDERS = [
  S('aShot', 'Shot assist', 'assist', 0, 1, .05, .6, 'Bends your release toward the rim, within a small cone. 0 is pure physics.'),
  S('aDribble', 'Dribble assist', 'assist', 0, 1, .05, .6, 'Keeps the ball under your moving hands and lets you switch hands freely.'),
  S('aPass', 'Pass assist', 'assist', 0, 1, .05, .55, 'Steers your passes toward the team mate you meant.'),
  S('aCatch', 'Catch assist', 'assist', 0, 1, .05, .65, 'Auto-catches passes, rebounds and loose balls near your hands.'),
  S('aWindow', 'Steal and block window', 'assist', 0, 1, .05, .6, 'Extra timing forgiveness on swipes and swats.'),
  S('fouls', 'Foul strictness', 'assist', 0, 1.5, .1, .7, '0 is street ball, 1 is by the book.'),
  S('cShoot', 'CPU shooting', 'cpu', 0, 100, 1, 40, 'How often their jumpers and free throws drop.'),
  S('cFinish', 'CPU finishing', 'cpu', 0, 100, 1, 40, 'Layups and dunks at the rim.'),
  S('cDefense', 'CPU defence', 'cpu', 0, 100, 1, 40, 'Contests, help and rim protection.'),
  S('cReact', 'CPU reaction', 'cpu', 0, 100, 1, 40, 'How fast they read you, and how rarely they bite on a fake.'),
  S('cAggro', 'CPU aggression', 'cpu', 0, 100, 1, 40, 'Reaching for steals and going up for blocks.'),
  S('cSpeed', 'CPU speed', 'cpu', 0, 100, 1, 40, 'Foot speed and leap.'),
  S('cReb', 'CPU rebounding', 'cpu', 0, 100, 1, 40, 'Boards and box-outs.'),
  S('cClutch', 'CPU clutch', 'cpu', 0, 100, 1, 40, 'Their shooting late in the fourth quarter and overtime.'),
  S('qmin', 'Quarter length', 'rules', 1, 12, 1, 4, 'Minutes.'),
  S('speed', 'Game speed', 'rules', .8, 1.2, .05, 1, 'How quickly everyone around you moves and reads.'),
  S('stamina', 'Fatigue', 'rules', 0, 2, .1, 1, '0 never tires, 2 is a long night.'),
  S('travel', 'Travel strictness', 'rules', 0, 1.5, .1, .7, '0 never calls it, 1 is by the book.'),
];
const BY = Object.fromEntries(SLIDERS.map(s => [s.key, s]));

// Presets only set difficulty. Quarter length and game speed stay as the player likes them.
const P = (assist, fouls, cpu, stamina, travel, clutch = cpu) => ({
  aShot: assist[0], aDribble: assist[1], aPass: assist[2], aCatch: assist[3], aWindow: assist[4], fouls,
  cShoot: cpu, cFinish: cpu, cDefense: cpu, cReact: cpu, cAggro: cpu, cSpeed: cpu, cReb: cpu, cClutch: clutch, stamina, travel,
});
export const PRESETS = {
  rookie: P([.85, .85, .8, .9, .85], .4, 25, .6, .3, 20),
  pro: P([.6, .6, .55, .65, .6], .7, 40, .9, .7),
  allstar: P([.4, .4, .35, .45, .4], 1, 55, 1, 1),
  superstar: P([.2, .2, .2, .3, .25], 1, 67, 1, 1, 70),
  legend: P([.1, .1, .1, .15, .1], 1, 80, 1.1, 1.1, 85),
  sim: P([0, 0, 0, 0, 0], 1, 50, 1, 1),
};
export const PRESET_INFO = {
  rookie: ['Rookie', 'Big help, forgiving CPU.'], pro: ['Pro', 'Help when you need it.'], allstar: ['All-Star', 'A fair fight.'],
  superstar: ['Superstar', 'They punish mistakes.'], legend: ['Legend', 'Barely any help. Bring your best.'], sim: ['Sim', 'No assists. Your real jumper against real ratings.'],
};
export const DIFFICULTY = Object.keys(PRESETS);

// preset name or partial object -> every slider, clamped
export function fill(x, base) {
  const given = typeof x === 'string' ? PRESETS[x] : x, out = {};
  for (const s of SLIDERS) { const v = +(given?.[s.key] ?? base?.[s.key] ?? s.def); out[s.key] = clamp(Number.isFinite(v) ? v : s.def, s.min, s.max); }
  return out;
}
export const presetOf = sl => DIFFICULTY.find(n => Object.entries(PRESETS[n]).every(([k, v]) => Math.abs(sl[k] - v) < 1e-6)) || 'custom';

// CPU sliders map onto the engine's difficulty row; its four tuned rows sit at 25, 40, 55 and 80.
const ROWS = [[25, DIFF.rookie], [40, DIFF.pro], [55, DIFF.allstar], [80, DIFF.legend]];
function row(key, v) {
  let i = 0; while (i < ROWS.length - 2 && v > ROWS[i + 1][0]) i++;
  const [a, A] = ROWS[i], [b, B] = ROWS[i + 1];
  return lerp(A[key], B[key], (v - a) / (b - a));
}
function diffRow(s) {
  const d = { name: (presetOf(s) === 'custom' ? 'custom' : presetOf(s)).toUpperCase() };
  const from = { react: 'cReact', bite: 'cReact', sec: 'cReact', acc: 'cShoot', steal: 'cAggro', fin: 'cDefense', pc: 'cDefense', stf: 'cDefense', rim: 'cDefense', hlp: 'cDefense' };
  for (const k in from) d[k] = row(k, s[from[k]]);
  d.react = Math.max(.3, d.react / s.speed); d.bite = Math.max(.15, d.bite); d.sec = Math.max(.25, d.sec); d.steal = Math.max(.15, d.steal); d.stf = Math.max(0, d.stf);
  d.win = lerp(DIFF.legend.win, DIFF.rookie.win, s.aShot);
  return d;
}

// Raise (or lower) the other side on top of the chosen difficulty, fading out as it nears `ceiling`.
const CPU = SLIDERS.filter(s => s.group === 'cpu').map(s => s.key);
export function harden(sliders, add, { min = 0, ceiling = 100 } = {}) {
  const out = { ...sliders };
  for (const k of CPU) out[k] = clamp(Math.round(Math.max(min, out[k] + add * clamp((ceiling - out[k]) / (ceiling - 40), 0, 1))), 0, 100);
  return out;
}

// The CPU sliders also move the ratings the engine and the AI actually compute with.
const MOVES = { cShoot: { thr: .16, mid: .16, ft: .16 }, cFinish: { ins: .2, dnk: .2 }, cDefense: { pd: .2, id: .2, blk: .1 }, cAggro: { stl: .2, blk: .1 }, cSpeed: { spd: .2, vrt: .1 }, cReb: { reb: .25, str: .1 }, cReact: { iq: .15 } };
export function cpuRatings(r, s) {
  const out = { ...r };
  for (const key in MOVES) for (const k in MOVES[key]) out[k] += (s[key] - 50) * MOVES[key][k];
  out.spd += (s.speed - 1) * 150;
  for (const k in out) out[k] = clamp(Math.round(out[k]), 25, 99);
  return out;
}
export const speedRatings = (r, s) => s.speed === 1 ? r : { ...r, spd: clamp(Math.round(r.spd + (s.speed - 1) * 150), 25, 99) };

const rad = d => d * Math.PI / 180;
export function toTuning(sliders, ratings) {
  const s = fill(sliders), n = k => clamp((ratings?.[k] ?? 70) / 99, 0, 1);
  const cone = k => s.aShot * rad(lerp(2, 5.5, n(k)));
  return {
    shot: s.aShot, dribble: s.aDribble, pass: s.aPass, catch: s.aCatch, steal: s.aWindow, block: s.aWindow,
    cone: { ft: cone('ft'), mid: cone('mid'), thr: cone('thr'), ins: cone('ins') },
    passCone: s.aPass * rad(lerp(12, 30, n('pas'))),
    dribbleRadius: s.aDribble * lerp(.08, .22, n('hnd')), catchRadius: s.aCatch * lerp(.18, .32, n('iq')),
    stealWindow: s.aWindow * lerp(.08, .18, n('stl')), blockWindow: s.aWindow * lerp(.08, .18, n('blk')),
    foul: s.fouls, travel: s.travel, rules: { qmin: s.qmin, speed: s.speed, stamina: s.stamina },
    clutch: 1 + (s.cClutch - 50) * .004, diff: diffRow(s), sliders: s,
  };
}

// Call once after `new Match(...)`. Makes the difficulty, fatigue, foul and clutch settings count in the engine.
export function applyToMatch(m, t) {
  const d = { ...t.diff }, acc = d.acc;
  Object.defineProperty(d, 'acc', { enumerable: true, get: () => acc * (m.q >= 4 && m.clock < m.qlen * .35 ? t.clutch : 1) });
  m.diff = d;
  if (!t.foul) m.rules.fouls = 0;
  m.rules.foulRate = t.foul;
  m.fk = Math.max(1e-6, m.fk * t.rules.stamina); // never 0: Hooper reads `fk || 1`
  // Match does not read these two tournament rules itself, so they are applied from outside.
  const clock = m.rules.shotClock, extra = (m.rules.val3 || 3) - 3;
  if (clock < 24) { // a shot clock is a ceiling on every reset the engine makes
    let sc = Math.min(m.sc, clock);
    Object.defineProperty(m, 'sc', { enumerable: true, get: () => sc, set: v => { sc = Math.min(v, clock); } });
  }
  if (extra > 0) {
    const emit = m.emit;
    m.emit = (e, d) => { if (e === 'score' && d.val === 3) { m.score[d.t] += extra; d.val += extra; if (d.h) d.h.st.pts += extra; } emit(e, d); };
  }
}
export const sliderInfo = key => BY[key];
