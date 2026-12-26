// What goes into a match and what comes back. Career, tournaments and exhibition all build games here.
import { place, mapRatings, teamCopy } from './players.js';
import { fill, toTuning, cpuRatings, speedRatings } from './sliders.js';
import { simGame } from './sim.js';
import { clamp } from '../../math.js';

// side: 0 home, 1 away, null to spectate. slot: 0..4 = PG..C. player: put this Player there (else the roster's own).
export function matchConfig({ home, away, teams, side = null, slot = 0, player = null, sliders, rules = {}, role = null, goals = null, seed = 1, meta = {} }) {
  const s = fill(sliders), T = teams ? teams.slice() : [teamCopy(home), teamCopy(away)];
  let me = null;
  if (side !== null) {
    T[side] = place(T[side], player || T[side].players[slot], slot);
    me = T[side].players[slot];
    T[side] = mapRatings(T[side], r => speedRatings(r, s), me.id);
    T[1 - side] = mapRatings(T[1 - side], r => cpuRatings(r, s));
  }
  return {
    home, away, teams: T, pick: side === null ? null : { team: side, index: slot }, custom: player ? me : null,
    sliders: s, tuning: toTuning(s, me?.r),
    rules: { qmin: s.qmin, court: 'home', fouls: s.fouls > 0, fatigue: s.stamina > 0, subs: true, shotClock: 24, val3: 3, ...rules },
    role, goals, seed, net: null, meta,
  };
}

export function simFixture(cfg, { skill, seed = cfg.seed, share } = {}) {
  const human = cfg.pick && { side: cfg.pick.team, index: cfg.pick.index, skill, share: share ?? cfg.role?.share ?? 1, quarters: share === undefined ? cfg.role?.quarters : undefined };
  return simGame({ teams: cfg.teams, qmin: cfg.rules.qmin, seed, rules: cfg.rules, tuning: cfg.tuning, human });
}

export const letter = g => g >= 92 ? 'A+' : g >= 82 ? 'A' : g >= 68 ? 'B' : g >= 52 ? 'C' : g >= 38 ? 'D' : 'F';
// 0..100 from the box line, judged per 16 minutes played
export function gradeLine(l, won) {
  const gs = l.pts + .4 * l.fgm - .7 * l.fga - .4 * (l.fta - l.ftm) + .7 * l.oreb + .3 * (l.reb - l.oreb) + l.stl + .7 * l.ast + .7 * l.blk - .4 * l.pf - l.to;
  const per16 = gs * 960 / Math.max(360, l.sec || 960);
  return clamp(Math.round(55 + (per16 - 7) * 3.6 + (won ? 6 : -4)), 0, 100);
}

// Fill whatever a match result left out, and say which side and line are yours.
// The engine's box lines come in roster order without ids, so they are named from the config.
export function settle(cfg, result) {
  const box = (result.box || []).map((lines, t) => lines.map((l, i) => ({ id: cfg.teams[t].players[i].id, ...l })));
  const side = cfg.pick?.team ?? 0, id = cfg.pick && cfg.teams[side].players[cfg.pick.index].id;
  const me = !cfg.pick ? null : result.me || box[side]?.find(l => l.id === id) || null;
  const won = result.score[side] > result.score[1 - side];
  const score100 = me ? gradeLine(me, won) : null;
  return { ...result, box, side, won, me, events: result.events || {}, grade100: score100, grade: score100 === null ? null : letter(score100) };
}
