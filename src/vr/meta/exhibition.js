// One-off games: any two teams, any player at any position (created players included).
import { teamCopy } from './players.js';
import { matchConfig } from './fixture.js';
import { fill } from './sliders.js';
import { dress, owns } from './rewards.js';

// spec: {home, away, side: 0|1|null, slot: 0..4, player, court, qmin, sliders, seed}
export function buildExhibition(spec, store) {
  const teams = [teamCopy(spec.home), teamCopy(spec.away)];
  const side = spec.side === 0 || spec.side === 1 ? spec.side : null;
  const mine = side === null ? null : spec.player || null;
  store.data.exhibition = Object.assign(store.data.exhibition || {}, spec, { player: null }); // what to offer next time
  store.write();
  return matchConfig({
    home: spec.home, away: spec.away, teams, side, slot: spec.slot ?? 0, player: mine && dress(mine, store.data),
    sliders: { ...fill(spec.sliders || 'pro'), ...(spec.qmin && { qmin: spec.qmin }) },
    rules: { court: owns(store.data, 'courts', spec.court) ? spec.court : 'home' },
    seed: spec.seed ?? Math.floor(Math.random() * 1e9),
    meta: { mode: 'exhibition', title: `${teams[1].name} at ${teams[0].name}` },
  });
}
