import { C, T } from '../theme.js';
import { board, card, badge, figure, rating, courtMap, sliderList, launch } from './chrome.js';
import { TEAMS, CATALOG, owns, myPlayers, teamCopy, QUARTERS, POS, POS_NAME, POS_JOB, ARCHETYPES, PRESETS, PRESET_INFO, fill, presetOf, lineupRating, offRating, defRating, exhibition as config, exhibitionPlayer as picked, exhibitionSlot, exhibitionChoice, settle, store } from '../data.js';
import { inkOn } from '../../../hud.js';

const TABS = [['teams', 'TEAMS'], ['player', 'PLAYER'], ['game', 'GAME'], ['sliders', 'SLIDERS']];
const sides = (c) => [c.home, c.away];
const posOf = (c) => POS[exhibitionSlot(c)];
const courtName = (c) => CATALOG.courts.find((k) => k.id === c.court)?.name ?? 'Home arena';

function tipOff(ui, c) {
  const cfg = config(c);
  store().write();
  launch(ui, cfg, (result) => ui.open('gameover', { cfg, result: settle(cfg, result), again: () => tipOff(ui, c) }));
}
function cycle(c, key, d) {
  const other = key === 'home' ? c.away : c.home;
  c[key] = (c[key] + d + 8) % 8;
  if (c[key] === other) c[key] = (c[key] + d + 8) % 8;
}

const BODY = {
  teams(ui, p, s, c) {
    ['home', 'away'].forEach((key, side) => {
      const t = TEAMS[c[key]], x = 24 + side * 362, y = 158, ink = inkOn(t);
      card(p, x, y, 350, 182, t.c[0], { z: .0006 });
      p.rect(x + 188, y + 1, 70, 180, t.c[1], { z: .0007, skew: .3, a: .2 });
      p.pill(side ? 'AWAY' : 'HOME', x + 14, y + 23, { bg: C.ink, size: T.tiny });
      p.text(t.city, x + 16, y + 57, T.body, ink, { maxW: 186, z: .0012 });
      p.text(t.name.toUpperCase(), x + 16, y + 92, T.title, ink, { face: 'big', maxW: 190, z: .0012 });
      p.image('mark:' + t.id, x + 216, y + 2, 122, 122, { z: .0012 });
      p.rect(x + 8, y + 122, 334, 52, C.ink, { r: 8, z: .0009, a: .93 });
      [['OVR', lineupRating(t)], ['OFF', offRating(t)], ['DEF', defRating(t)]].forEach(([k, v], i) => {
        p.text(k, x + 26 + i * 112, y + 149, T.tiny, C.mute, { z: .0015 });
        p.text(v, x + 72 + i * 112, y + 149, 36, i ? C.paper : C.amber, { face: 'num', z: .0015 });
      });
      const by = y + 192;
      for (const [id, d, bx, dir] of [['prev', -1, x, 'left'], ['next', 1, x + 288, 'right']])
        p.button(`${id}:${key}`, bx, by, 62, 46, { sound: 'ui_move', on: () => cycle(c, key, d), draw: (col, z) => p.tri(bx + 31, by + 23, 18, 22, dir, col, { z }) });
      p.button(`side:${key}`, x + 72, by, 206, 46, { label: c.side === side ? 'YOUR TEAM' : 'PLAY FOR THEM', size: T.label, style: 'ink', selected: c.side === side, on: () => { c.side = side; } });
    });
  },
  player(ui, p, s, c) {
    const own = c.mine && myPlayers()[0];
    p.text('STARTERS', 28, 158, T.tiny, C.mute); p.text('BENCH', 390, 158, T.tiny, C.mute);
    teamCopy(sides(c)[c.side]).players.forEach((pl, i) => {
      const x = i < 5 ? 24 : 386, y = 172 + (i % 5) * 39;
      p.button(`p:${i}`, x, y, 350, 34, {
        r: 8, style: 'ink', selected: !own && i === c.idx, on: () => { c.idx = i; c.mine = false; c.at = null; }, draw: (ink, z) => {
          p.text(pl.num, x + 28, y + 17, T.label, ink, { face: 'num', align: 'center', z });
          p.text(pl.name, x + 56, y + 17, T.body, ink, { z, maxW: 194 });
          p.text(pl.pos, x + 278, y + 17, T.body, ink, { face: 'head', align: 'center', z });
          p.text(pl.ovr, x + 336, y + 17, T.label, ink, { face: 'num', align: 'right', z });
        },
      });
    });
    p.text('PLAY AS', 28, 387, T.tiny, C.mute);
    p.tabs('pos', 120, 368, 616, 38, POS.map((k, i) => [i, k]), exhibitionSlot(c), (v) => { c.at = v; });
  },
  game(ui, p, s, c) {
    const preset = presetOf(c.sliders), data = store().data;
    const open = CATALOG.courts.filter((k) => owns(data, 'courts', k.id)), next = CATALOG.courts.find((k) => !owns(data, 'courts', k.id));
    p.stepper('court', 24, 158, 712, 60, {
      label: 'Court', note: next ? `${next.need.text} to unlock ${next.name}` : 'All unlocked', value: c.court === 'home' ? TEAMS[c.home].arena : courtName(c), valueW: 300,
      on: (d) => { c.court = open[(Math.max(0, open.findIndex((k) => k.id === c.court)) + d + open.length) % open.length].id; },
    });
    p.stepper('qmin', 24, 226, 350, 60, {
      label: 'Quarter length', value: `${c.qmin} MIN`, valueW: 190,
      on: (d) => { c.qmin = QUARTERS[Math.max(0, Math.min(QUARTERS.length - 1, QUARTERS.indexOf(c.qmin) + d))]; },
    });
    p.stepper('size', 386, 226, 350, 60, {
      label: 'Players a side', note: c.size < 4 ? 'Half court' : 'Full court', value: `${c.size} v ${c.size}`, valueW: 190,
      on: (d) => { c.size = Math.max(1, Math.min(5, c.size + d)); },
    });
    p.text('DIFFICULTY', 28, 304, T.tiny, C.mute);
    Object.keys(PRESETS).forEach((k, i) => p.button(`pre:${k}`, 24 + i * 120, 318, 112, 50, {
      label: PRESET_INFO[k][0].toUpperCase(), size: T.body, style: 'ink', selected: preset === k, on: () => { c.sliders = fill(k); },
    }));
    p.text(PRESET_INFO[preset]?.[1] ?? 'Your own mix of sliders.', 28, 390, T.body, C.amber, { maxW: 700 });
  },
  sliders(ui, p, s, c) {
    s.group ??= 'assist';
    p.tabs('grp', 24, 154, 712, 36, [['assist', 'ASSISTS'], ['cpu', 'CPU'], ['rules', 'RULES']], s.group, (v) => { s.group = v; s.page = 0; }, { size: T.body });
    sliderList(ui, p, s, s.group, c.sliders, 24, 198, 712, (k, v) => { c.sliders[k] = v; });
  },
};

// your pick, on the right: position, where it lives on the floor and what the numbers say
function playerCard(ui, c) {
  const t = teamCopy(sides(c)[c.side]), pl = picked(c), pos = posOf(c), ink = inkOn(t);
  const p = board(ui, 'beside', 370, 516);
  card(p, 16, 16, 338, 72, t.c[0]);
  figure(p, 58, 46, pl.ovr, 'OVR', ink, 42);
  p.text(`${pl.first}  #${pl.num}`, 108, 37, T.body, ink, { maxW: 232 });
  p.text(pl.last.toUpperCase(), 108, 66, T.head, ink, { face: 'big', maxW: 232 });
  p.text(POS_NAME[pos], 20, 110, T.head, C.amber, { face: 'head' });
  p.text(`${pl.cm} cm · ${ARCHETYPES[pl.arch]?.[0] ?? pos}`, 20, 140, T.tiny, C.mute, { maxW: 330 });
  courtMap(p, 66, 156, 238, 168, pos);
  p.text(POS_JOB[pos], 185, 342, T.tiny, C.paper, { align: 'center', maxW: 338 });
  [['Three', 'thr'], ['Inside', 'ins'], ['Handle', 'hnd'], ['Speed', 'spd'], ['Defense', 'pd'], ['Rebound', 'reb']]
    .forEach(([label, k], i) => rating(p, 24, 374 + i * 23, 322, label, pl.r[k]));
}

export function exhibition(ui, s) {
  const c = exhibitionChoice();
  s.tab ??= 'teams';
  const p = board(ui, 'main', 760, 486, { title: 'EXHIBITION', back: true });
  p.tabs('tab', 24, 94, 712, 48, TABS, s.tab, (v) => { s.tab = v; });
  BODY[s.tab](ui, p, s, c);
  const me = picked(c), preset = presetOf(c.sliders);
  p.rect(24, 410, 466, 62, C.ink2, { r: 10, z: .0004 });
  badge(p, TEAMS[sides(c)[c.side]], 32, 417, 48);
  const mine = myPlayers()[0], room = mine ? 262 : 386;
  p.text(`${me.name} · ${posOf(c)}`, 92, 428, T.label, C.paper, { face: 'head', maxW: room });
  p.text(`${c.size} v ${c.size} · ${c.qmin} min · ${PRESET_INFO[preset]?.[0] ?? 'Custom'}`, 92, 455, T.tiny, C.mute, { maxW: room });
  if (mine) p.button('mine', 362, 418, 120, 40, { label: 'MY PLAYER', size: T.body, style: 'ink', selected: !!c.mine, on: () => { c.mine = !c.mine; c.at = null; } });
  p.button('tipoff', 506, 410, 230, 58, { label: 'TIP OFF', face: 'big', size: 38, style: 'hot', on: () => tipOff(ui, c) });
  playerCard(ui, c);
  const m = board(ui, 'left', 300, 320);
  m.text('TONIGHT', 150, 34, T.label, C.amber, { face: 'head', align: 'center', track: .1 });
  badge(m, TEAMS[c.away], 22, 62, 112); badge(m, TEAMS[c.home], 166, 62, 112);
  m.text('AT', 150, 118, T.head, C.paper, { face: 'big', align: 'center' });
  m.text(TEAMS[c.away].name.toUpperCase(), 78, 196, T.label, C.paper, { face: 'head', align: 'center', maxW: 128 });
  m.text(TEAMS[c.home].name.toUpperCase(), 222, 196, T.label, C.paper, { face: 'head', align: 'center', maxW: 128 });
  m.rect(30, 222, 240, 7, C.hot, { skew: .6, z: .001 });
  m.text((c.court === 'home' ? TEAMS[c.home].arena : courtName(c)).toUpperCase(), 150, 258, T.head, C.paper, { face: 'big', align: 'center', maxW: 260 });
  m.text(`${c.size} on ${c.size} · four ${c.qmin} min quarters`, 150, 292, T.tiny, C.mute, { align: 'center', maxW: 280 });
}
