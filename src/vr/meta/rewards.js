// Everything here is earned by playing. No purchases, no gates.
const shoe = (id, name, A, B, M, O, k, need) => ({ id, name, colors: { A, B, M, O, T: A, L: B, k }, need });
const item = (id, name, need, extra) => ({ id, name, need, ...extra });
const stat = (s, n, text) => ({ stat: s, n, text }), best = (s, n, text) => ({ best: s, n, text }), won = (t, text) => ({ won: t, text });

export const CATALOG = {
  shoes: [
    shoe('chalk', 'Chalk Lows', '#f1f1ee', '#3a3d44', '#f7f7f4', '#a8743f', 0),
    shoe('draft', 'Draft Night', '#131417', '#e8c36a', '#202227', '#e8c36a', 1, stat('drills', 5, 'Complete 5 drills')),
    shoe('blacktop', 'Blacktop', '#202227', '#ff7a2f', '#f7f7f4', '#202227', 2, won('driveway', 'Win the Driveway Cup')),
    shoe('splash', 'Splash', '#28c7e8', '#ffffff', '#ffffff', '#1667d9', 4, stat('tpm', 50, 'Make 50 threes')),
    shoe('skywalk', 'Skywalk', '#ff5a4d', '#ffd9c7', '#fff6ee', '#8fe3e0', 3, stat('dnk', 25, 'Throw down 25 dunks')),
    shoe('mileage', 'Iron Soles', '#3d434c', '#c9ff3c', '#f7f7f4', '#131417', 1, stat('games', 30, 'Play 30 games')),
    shoe('frost', 'Frostbite', '#dff4ff', '#0b2447', '#ffffff', '#7fd6f2', 4, won('grandprix', 'Win the Grand Prix')),
    shoe('gold', 'Gold Standard', '#e8c36a', '#17130b', '#fff4d6', '#17130b', 0, won('crown', 'Win the Immortal Crown')),
  ],
  accessories: [ // `look` is merged into the player's look; the athlete renderer already draws these
    item('headband', 'Headband', null, { look: { hb: 1 } }),
    item('sleeve', 'Shooting sleeve', stat('pts', 100, 'Score 100 points'), { look: { sl: 1 } }),
    item('sleeves', 'Both sleeves', stat('pts', 600, 'Score 600 points'), { look: { sl: 3 } }),
    item('legsleeve', 'Leg sleeve', stat('games', 8, 'Play 8 games'), { look: { lg: 1 } }),
    item('brace', 'Knee brace', stat('reb', 100, 'Grab 100 rebounds'), { look: { kn: 1 } }),
    item('highsocks', 'High socks', stat('wins', 5, 'Win 5 games'), { look: { sock: .34 } }),
  ],
  courts: [
    item('home', 'Home arena', null), item('blacktop', 'Blacktop', null), item('rec', 'Rec centre', null),
    item('boardwalk', 'Boardwalk', won('splash', 'Win Splash Weekend')), item('rooftop', 'Rooftop', won('fourteen', 'Win the Fourteen Second Classic')),
    item('foundry', 'Iron court', won('gauntlet', 'Win the Iron Gauntlet')), item('vault', 'The Vault', won('crown', 'Win the Immortal Crown')),
  ],
  celebrations: [ // `clip` is an existing motion clip
    item('letsgo', "Let's go", null, { clip: 'happy' }),
    item('slap', 'Slap hands', stat('ast', 25, 'Hand out 25 assists'), { clip: 'highfive' }),
    item('flex', 'Flex', stat('dnk', 1, 'Dunk once'), { clip: 'flex' }),
    item('toss', 'Crowd toss', stat('cups', 1, 'Win a tournament'), { clip: 'catchthrow' }),
  ],
  titles: [
    item('prospect', 'Prospect', null),
    item('bucket', 'Bucket Getter', best('pts', 20, 'Score 20 in a game')),
    item('general', 'Floor General', stat('ast', 100, 'Hand out 100 assists')),
    item('sniper', 'Sniper', stat('tpm', 100, 'Make 100 threes')),
    item('menace', 'Menace', stat('stl', 50, 'Steal it 50 times')),
    item('wall', 'The Wall', stat('blk', 50, 'Block 50 shots')),
    item('glass', 'Glass Cleaner', best('reb', 10, 'Grab 10 boards in a game')),
    item('ankles', 'Ankle Collector', stat('ankle', 10, 'Break 10 pairs of ankles')),
    item('king', 'Driveway King', won('driveway', 'Win the Driveway Cup')),
    item('champion', 'UBL Champion', stat('rings', 1, 'Win a career championship')),
    item('mvp', 'Most Valuable', stat('mvps', 1, 'Win a career MVP')),
    item('immortal', 'Immortal', won('crown', 'Win the Immortal Crown')),
  ],
};
const KINDS = Object.keys(CATALOG), key = (kind, id) => `${kind}:${id}`;
export const find = (kind, id) => CATALOG[kind]?.find(i => i.id === id);
export const owns = (data, kind, id) => { const i = find(kind, id); return !!i && (!i.need || !!data.rewards.owned[key(kind, id)]); };
const have = (data, need) => need.stat ? data.rewards.stats[need.stat] || 0 : need.best ? data.rewards.best[need.best] || 0 : data.tourney.won[need.won] ? 1 : 0;

// Lifetime tally from one finished game or drill. `extra` adds counters like {drills:1} or {rings:1}.
export function tally(data, line, extra = {}) {
  const s = data.rewards.stats, b = data.rewards.best;
  if (line) {
    for (const k of ['pts', 'reb', 'ast', 'stl', 'blk', 'tpm', 'dnk']) { s[k] = (s[k] || 0) + (line[k] || 0); b[k] = Math.max(b[k] || 0, line[k] || 0); }
  }
  for (const k in extra) s[k] = (s[k] || 0) + (extra[k] || 0);
}
export function unlock(data) {
  const fresh = [];
  for (const kind of KINDS) for (const i of CATALOG[kind]) {
    if (!i.need || data.rewards.owned[key(kind, i.id)] || have(data, i.need) < (i.need.n || 1)) continue;
    data.rewards.owned[key(kind, i.id)] = 1;
    fresh.push({ kind, id: i.id, name: i.name });
  }
  return fresh;
}
// locked items, closest first
export function progress(data) {
  const out = [];
  for (const kind of KINDS) for (const i of CATALOG[kind]) {
    if (owns(data, kind, i.id)) continue;
    const need = i.need.n || 1, h = Math.min(need, have(data, i.need));
    out.push({ kind, id: i.id, name: i.name, text: i.need.text, have: h, need, pct: h / need });
  }
  return out.sort((a, b) => b.pct - a.pct || a.need - b.need);
}
export function equip(data, kind, id) {
  if (!owns(data, kind, id)) return false;
  const on = data.rewards.on;
  if (kind === 'accessories') { const set = new Set(on.accessories || []); set.has(id) ? set.delete(id) : set.add(id); on.accessories = [...set]; }
  else on[kind] = id;
  return true;
}
// a copy of your player wearing what you equipped
export function dress(player, data) {
  const p = structuredClone(player), on = data?.rewards.on || {};
  for (const id of on.accessories || []) Object.assign(p.look, find('accessories', id)?.look);
  const s = find('shoes', on.shoes);
  if (s) p.look.kicks = s.colors;
  return p;
}
