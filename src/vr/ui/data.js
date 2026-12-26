// The one place the screens get their data: the meta lane's players, sliders, career, cups and save.
import { SLIDERS, PRESETS, PRESET_INFO, fill, presetOf } from '../meta/sliders.js';
import { ALL_TEAMS, POS, KEYS, RATINGS, RLABEL, ARCHETYPES, ARCH_FOR, BUILD, defaultKg, teamCopy, createPlayer } from '../meta/players.js';
import { Career, DRILLS } from '../meta/career.js';
import { settle } from '../meta/fixture.js';
import { Tournaments } from '../meta/tournaments.js';
import { buildExhibition } from '../meta/exhibition.js';
import { CATALOG, owns } from '../meta/rewards.js';
import { OPTIONS, GROUPS, getPath, setPath } from '../creator/options.js';
import { TEAMS, lineupRating, offRating, defRating } from '../../league.js';

export { SLIDERS, PRESETS, PRESET_INFO, fill, presetOf, ALL_TEAMS, TEAMS, POS, KEYS, RATINGS, RLABEL, ARCHETYPES, ARCH_FOR, BUILD, defaultKg, teamCopy, createPlayer, Career, DRILLS, settle, lineupRating, offRating, defRating, CATALOG, owns, OPTIONS, GROUPS, getPath, setPath };
export const QUARTERS = [1, 2, 3, 4, 5, 6, 8, 10, 12];
export const POS_NAME = { PG: 'Point guard', SG: 'Shooting guard', SF: 'Small forward', PF: 'Power forward', C: 'Center' };
export const POS_JOB = {
  PG: 'You bring it up and run the offense.', SG: 'Come off screens and score.', SF: 'Cut, slash and guard the best wing.',
  PF: 'Screen, roll and clean the glass.', C: 'Own the paint at both ends.',
};

const DEFAULTS = {
  turn: 'snap', snap: 45, tunnel: false, seated: false, height: 'own', hand: 'R', wrist: 'left', menuDistance: 1,
  master: .9, crowd: .8, sfx: 1, voice: 1, music: .55, quality: 'high',
  shotCard: true, openCue: true, calls: true, cues: true, introDone: false, minutes: 'full',
};
let app = null, filled = null;
export function bind(host) { app = host; filled = null; }
export const store = () => app.save;
export function settings() {
  const data = store().data;
  if (data.settings !== filled) filled = data.settings = Object.assign(data.settings, { ...DEFAULTS, ...data.settings });
  return filled;
}
// push what is stored into the running game: seat, audio, quality
export function apply() {
  const s = settings(), seat = app?.play?.user?.set;
  if (seat) Object.assign(seat, { turn: s.turn, snap: s.snap, cues: s.cues, height: s.height });
  for (const k of ['master', 'crowd', 'sfx', 'voice', 'music']) app?.audio?.setVol?.(k, s[k]);
  if (app?.quality && app.quality.tier !== s.quality) app.quality.set(s.quality);
  app?.applySettings?.(s);
}
export function set(key, value) { settings()[key] = value; store().write(); apply(); }
// whether the hands have learnt your release yet (phys keeps it on its own key)
export function calibrated() { try { return !!localStorage.getItem('hcvr_throw'); } catch { return true; } }

// ---------------------------------------------------------------- exhibition
export function exhibitionChoice() {
  const s = store().data;
  const c = s.exhibition ??= { home: 0, away: 1, side: 0, idx: 0, qmin: 3, court: 'home', mine: false, sliders: fill(s.settings.sliders || s.settings.preset || 'pro') };
  c.size ??= 5;
  return c;
}
// the players you have made, one per career slot in use
export const myPlayers = () => store().data.careers.filter(Boolean).map((c) => c.player);
// who you are tonight, and where you play: anyone at any position, your own unless you say otherwise
export const exhibitionPlayer = (c) => (c.mine && myPlayers()[0]) || teamCopy([c.home, c.away][c.side]).players[c.idx];
export const exhibitionSlot = (c) => c.at ?? POS.indexOf(exhibitionPlayer(c).pos);
export function exhibition(c) {
  const cfg = buildExhibition({ ...c, slot: exhibitionSlot(c), player: exhibitionPlayer(c) }, store());
  cfg.size = c.size;                                  // your seat takes a spot on the floor at any size
  cfg.meta.sub = `${TEAMS[c.home].arena} · ${c.size} on ${c.size} · ${c.qmin} minute quarters`;
  return cfg;
}

// ---------------------------------------------------------------- career
export const openCareer = () => Career.open(store());
export const careerSlots = () => store().data.careers;
export function useSlot(i) { store().data.slot = i; store().write(); }

// ---------------------------------------------------------------- tournaments
export const cups = () => Tournaments.open(store());

// You on the floor. Practice and online shootaround put only the humans in M.on, so the roster slot is not always the index.
export const meIn = play => play.user?.cur ?? (play.pick ? play.M.on[play.pick.team][play.pick.index] : null);
