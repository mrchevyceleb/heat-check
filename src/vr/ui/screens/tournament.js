// The ladder of cups, the entry desk, the live bracket (knockout, groups or a climb) and your own cup.
import { C, T } from '../theme.js';
import { board, card, badge, launch } from './chrome.js';
import { ALL_TEAMS, TEAMS, POS, PRESET_INFO, PRESETS, fill, presetOf, QUARTERS, cups, myPlayers, settle } from '../data.js';

const step = (list, v, d) => list[Math.max(0, Math.min(list.length - 1, list.indexOf(v) + d))];
const enter = (ui, t) => {
  if (t.locked) return ui.note(t.lockText);
  ui.push(t.run && !t.run.done ? 'bracket' : 'cup', { id: t.id });
};

// how hard a cup plays, readable before you read anything else
const LEVEL = { rookie: C.ok, pro: C.amber, allstar: '#ff8a2a', superstar: C.hot, legend: C.paper };

export function tournament(ui) {
  const list = cups().list(), own = list.filter((t) => t.custom);
  const p = board(ui, 'main', 760, 514, { title: 'TOURNAMENT', kicker: 'CLIMB THE LADDER', back: true });
  list.filter((t) => !t.custom).forEach((t, i) => {
    const y = 96 + i * 59;
    p.button(`cup:${t.id}`, 24, y, 712, 52, {
      style: 'ink', on: () => enter(ui, t),
      draw: (ink, z) => {
        const dim = t.locked ? '#8d8270' : ink, going = t.run && !t.run.done;
        p.text(i + 1, 50, y + 26, T.head, t.locked ? C.mute2 : C.amber, { face: 'big', align: 'center', z });
        p.text(t.name, 82, y + 18, T.head, dim, { face: 'head', z, maxW: 440 });
        p.text(t.locked ? t.lockText : going ? `IN PROGRESS · ${t.run.stage}` : t.blurb, 82, y + 40, T.tiny, going ? C.amber : C.mute, { z, maxW: 450 });
        p.pill(PRESET_INFO[t.level][0].toUpperCase(), 662, y + 26, { align: 'right', size: T.tiny, bg: t.locked ? C.ink2 : LEVEL[t.level], color: t.locked ? C.mute : t.level === 'superstar' ? C.white : C.ink, z: z + .001 });
        if (t.locked) p.image('icon:lock', 682, y + 8, 36, 36, { color: C.mute2, z });
        else if (t.won) p.image('icon:trophy', 680, y + 6, 40, 40, { color: C.amber, z });
      },
    });
  });
  p.button('custom', 216, 452, 328, 46, { label: own.length ? `YOUR CUPS (${own.length})` : 'BUILD YOUR OWN CUP', size: T.label, style: 'amber', on: () => ui.push('custom') });
}

// entry desk: who you are for this run
export function cup(ui, s, { id }) {
  const t = cups(), def = t.def(id), mine = myPlayers()[0];
  s.team ??= 0; s.slot ??= 0; s.qmin ??= def.qmin;
  const p = board(ui, 'main', 760, 490, { title: def.name.toUpperCase(), back: true });
  p.text(def.blurb ?? `${def.size} teams · ${def.format} · your rules`, 28, 100, T.body, C.mute, { maxW: 704 });
  if (def.reward) p.text(`Win it: ${def.reward}`, 28, 128, T.body, C.amber, { maxW: 704 });
  badge(p, TEAMS[s.team], 24, 148, 92);
  p.stepper('team', 132, 164, 604, 60, { label: 'Your team', value: TEAMS[s.team].full, valueW: 420, on: (d) => { s.team = (s.team + d + 8) % 8; } });
  p.text('YOUR POSITION', 28, 264, T.tiny, C.mute, { face: 'head' });
  p.tabs('pos', 24, 278, 712, 48, POS.map((k, i) => [i, k]), s.slot, (v) => { s.slot = v; });
  p.stepper('qmin', 24, 340, mine ? 356 : 712, 56, { label: 'Quarter', value: `${s.qmin} MIN`, valueW: 200, on: (d) => { s.qmin = step(QUARTERS, s.qmin, d); } });
  if (mine) p.toggle('mine', 392, 340, 344, 62, { label: 'Play as ' + mine.first, value: !!s.mine, on: (v) => { s.mine = v; } });
  p.button('start', 216, 414, 328, 58, {
    label: 'ENTER', face: 'big', size: 36, style: 'hot', on: () => {
      t.start(id, { team: s.team, slot: s.slot, qmin: s.qmin, player: s.mine ? mine : null });
      ui.replace('bracket', { id });
    },
  });
}

export function custom(ui, s) {
  const t = cups();
  s.spec ??= { name: 'Summer Run', format: 'knockout', size: 4, early: 1, final: 1, qmin: 3, shotClock: 24, val3: 3, level: 'pro' };
  const c = s.spec, own = t.list().filter((x) => x.custom).reverse(), pages = Math.ceil(own.length / 3);   // newest first
  const p = board(ui, 'main', 760, 566, { title: 'CUSTOM CUP', back: true });
  p.button('name', 24, 92, 712, 46, {
    on: () => ui.push('name', { value: c.name, title: 'CUP NAME', max: 22, onDone: (v) => { c.name = v; ui.redraw(); } }),
    draw: (ink, z) => { p.text('NAME', 40, 115, T.tiny, C.mute2, { z }); p.text(c.name, 720, 115, T.head, ink, { face: 'head', align: 'right', maxW: 560, z }); },
  });
  const tabs = (key, label, x, y, w, items, value, on) => {
    p.text(label, x + 4, y, T.tiny, C.mute, { face: 'head' });
    p.tabs(key, x, y + 13, w, 40, items, value, on, { size: T.body });
  };
  tabs('format', 'FORMAT', 24, 156, 712, [['knockout', 'KNOCKOUT'], ['groups', 'GROUPS THEN KNOCKOUT'], ['ladder', 'LADDER CLIMB']], c.format, (v) => { c.format = v; c.size = v === 'ladder' ? 5 : v === 'groups' ? 8 : 4; });
  const sizes = c.format === 'ladder' ? [[3, '3'], [5, '5'], [7, '7']] : c.format === 'groups' ? [[8, '8']] : [[4, '4'], [8, '8']];
  tabs('size', c.format === 'ladder' ? 'GAMES TO CLIMB' : 'TEAMS', 24, 222, 348, sizes, c.size, (v) => { c.size = v; });
  if (c.format === 'ladder') tabs('lives', 'LIVES', 388, 222, 348, [[1, '1'], [2, '2'], [3, '3']], c.lives ?? 1, (v) => { c.lives = v; });
  else tabs('series', 'FINAL SERIES, BEST OF', 388, 222, 348, [[1, '1'], [3, '3'], [5, '5'], [7, '7']], c.final, (v) => { c.final = v; });
  tabs('clock', 'SHOT CLOCK', 24, 288, 348, [[24, '24 S'], [14, '14 S']], c.shotClock, (v) => { c.shotClock = v; });
  tabs('val3', 'A LONG SHOT IS WORTH', 388, 288, 348, [[3, '3'], [4, '4'], [5, '5']], c.val3, (v) => { c.val3 = v; });
  tabs('lv', 'DIFFICULTY', 24, 354, 712, Object.keys(PRESETS).map((k) => [k, PRESET_INFO[k][0].toUpperCase()]), c.level, (v) => { c.level = v; });
  p.stepper('qmin', 24, 420, 348, 56, { label: 'Quarter', value: `${c.qmin} MIN`, valueW: 200, on: (d) => { c.qmin = step(QUARTERS, c.qmin, d); } });
  p.button('create', 388, 420, 348, 56, {
    label: 'CREATE THE CUP', style: 'hot', on: () => {
      const rounds = c.format === 'groups' ? 2 : Math.log2(c.size);
      const bestOf = Array.from({ length: Math.floor(rounds) }, (_, i) => (i === Math.floor(rounds) - 1 ? c.final : 1));
      const def = t.define({ ...c, bestOf, sliders: fill(c.level) });
      ui.replace('cup', { id: def.id });
    },
  });
  if (!own.length) return;
  const paged = pages > 1, w = paged ? 175 : 204;
  s.page = Math.min(s.page ?? 0, pages - 1);
  p.text('SAVED', 28, paged ? 506 : 516, T.tiny, C.mute, { face: 'head' });
  own.slice(s.page * 3, s.page * 3 + 3).forEach((x, i) => p.button(`cup:${x.id}`, (paged ? 150 : 104) + i * (w + (paged ? 6 : 10)), 494, w, 44, {
    label: x.name, sub: PRESET_INFO[presetOf(x.sliders)]?.[0], size: T.body, style: 'ink', on: () => enter(ui, x),
  }));
  if (!paged) return;
  p.text(`${s.page + 1} / ${pages}`, 28, 530, T.tiny, C.amber, { face: 'num' });
  const turn = (d) => { s.page = (s.page + d + pages) % pages; ui.redraw(); };
  ui.onStick = turn;
  for (const [id, d, x, dir] of [['newer', -1, 98, 'left'], ['older', 1, 692, 'right']])
    p.button(`cups:${id}`, x, 494, 44, 44, { sound: 'ui_move', on: () => turn(d), draw: (ink, z) => p.tri(x + 22, 516, 14, 18, dir, ink, { z }) });
}

function side(p, x, y, w, team, wins, won, lost, you) {
  if (team === undefined) return p.text('—', x + 40, y, T.body, C.mute2);
  badge(p, ALL_TEAMS[team], x + 7, y - 12, 24);
  p.text(ALL_TEAMS[team].name, x + 38, y, T.body, lost ? '#857a68' : C.paper, { face: team === you ? 'head' : 'body', maxW: w - 70 });
  if (wins !== null) p.text(wins, x + w - 10, y, T.label, won ? C.amber : '#857a68', { face: 'num', align: 'right' });
}
function knockout(p, run) {
  const rounds = run.rounds, deep = 1 + Math.log2(rounds[0].length), w = 220, gap = deep === 3 ? 26 : 120, left = (760 - deep * w - (deep - 1) * gap) / 2;
  let prev = [];
  for (let r = 0; r < deep; r++) {
    const x = left + r * (w + gap), count = rounds[0].length >> r;
    p.text(['QUARTER-FINALS', 'SEMI-FINALS', 'FINAL'][r + 3 - deep], x + w / 2, 104, T.tiny, r === run.round ? C.amber : C.mute, { face: 'head', align: 'center', track: .06 });
    const mids = Array.from({ length: count }, (_, i) => (r === 0 ? (deep === 3 ? 154 + i * 76 : 196 + i * 150) : (prev[i * 2] + prev[i * 2 + 1]) / 2));
    mids.forEach((mid, i) => {
      const m = rounds[r]?.[i], y = mid - 31;
      card(p, x, y, w, 62, m && (m.a === run.team || m.b === run.team) ? '#4a2614' : C.ink2);
      const played = m && m.wa + m.wb > 0, over = m && Math.max(m.wa, m.wb) >= m.need;
      [['a', 'wa', 'wb'], ['b', 'wb', 'wa']].forEach(([k, mine, theirs], j) => side(p, x, y + 17 + j * 29, w, m?.[k], played ? m[mine] : null, over && m[mine] > m[theirs], over && m[mine] < m[theirs], run.team));
      if (!r) return;
      const mx = x - gap / 2, a = prev[i * 2], b = prev[i * 2 + 1], line = (lx, ly, lw, lh) => p.rect(lx, ly, lw, lh, m ? C.amber : C.mute2, { z: .0006 });
      line(mx - gap / 2, a - 1.5, gap / 2, 3); line(mx - gap / 2, b - 1.5, gap / 2, 3); line(mx - 1.5, a, 3, b - a); line(mx, mid - 1.5, gap / 2, 3);
    });
    prev = mids;
  }
}
function groups(p, t, run) {
  run.groups.forEach((group, g) => {
    const x = 24 + g * 362;
    p.text(g ? 'GROUP B' : 'GROUP A · YOURS', x + 4, 106, T.tiny, g ? C.mute : C.amber, { face: 'head' });
    ['W', 'L', '+/-'].forEach((k, i) => p.text(k, x + 236 + i * 44, 106, T.tiny, C.mute, { align: 'center' }));
    (run.round ? t.rank(run, group) : group).forEach((team, i) => {
      const y = 122 + i * 52, row = run.table[team] ?? { w: 0, l: 0, pf: 0, pa: 0 }, diff = row.pf - row.pa;
      card(p, x, y, 350, 44, team === run.team ? '#4a2614' : C.ink2);
      badge(p, ALL_TEAMS[team], x + 8, y + 7, 30);
      p.text(ALL_TEAMS[team].name, x + 46, y + 22, T.body, C.paper, { maxW: 168, face: team === run.team ? 'head' : 'body' });
      [row.w, row.l, diff > 0 ? `+${diff}` : diff].forEach((v, k) => p.text(v, x + 236 + k * 44, y + 22, T.label, k ? C.mute : C.amber, { face: 'num', align: 'center' }));
    });
  });
  p.text('The top two from each group go through to the semi-finals.', 380, 350, T.tiny, C.mute, { align: 'center' });
}
function ladder(p, run) {
  const n = run.opps.length, row = Math.min(52, 270 / n);
  run.opps.forEach((team, i) => {
    const y = 100 + (n - 1 - i) * row, done = i < run.rung, now = i === run.rung && !run.done;
    card(p, 150, y, 460, row - 6, now ? '#4a2614' : C.ink2);
    p.text(i + 1, 176, y + row / 2 - 3, T.label, now ? C.amber : C.mute, { face: 'big', align: 'center' });
    badge(p, ALL_TEAMS[team], 204, y + 3, row - 12);
    p.text(ALL_TEAMS[team].full, 214 + row, y + row / 2 - 3, T.body, done ? C.mute : C.paper, { maxW: 240 });
    p.text(done ? 'BEATEN' : now ? 'NEXT' : '', 596, y + row / 2 - 3, T.body, done ? '#5ff0ac' : C.amber, { face: 'head', align: 'right' });
  });
  p.text('LIVES', 640, 120, T.tiny, C.mute, { face: 'head' });
  for (let i = 0; i < run.lives; i++) p.circle(652, 152 + i * 34, 24, C.hot, { z: .001 });
}

export function bracket(ui, s, { id }) {
  const t = cups(), def = t.def(id), run = t.get(id), n = t.next(id);
  if (!run) { ui.replace('cup', { id }); return; }
  const p = board(ui, 'main', 760, 500, { title: def.name.toUpperCase(), kicker: t.stageName(run).toUpperCase(), back: () => (ui.stack.length > 1 ? ui.back() : ui.open('tournament')) });
  if (run.stage === 'bracket') knockout(p, run);
  else if (run.stage === 'groups') groups(p, t, run);
  else ladder(p, run);
  if (n.kind === 'game') {
    const tip = () => launch(ui, n.config, (result) => {
      const rep = t.record(id, result);
      ui.open('gameover', { cfg: n.config, result: settle(n.config, result), rep, then: 'bracket', thenProps: { id } });
    });
    p.text(`${n.home ? 'vs' : 'at'} ${n.opponent.name}`, 250, 436, T.head, C.paper, { face: 'head', align: 'center', maxW: 440 });
    // meta counts a cup only when you play the deciding game yourself: say so before SIMULATE is pressed
    const x = n.series, decides = run.stage === 'ladder' ? run.rung === run.opps.length - 1
      : run.stage === 'bracket' && run.rounds[run.round].length === 1 && (x.a === run.team ? x.wa : x.wb) === x.need - 1;
    const note = decides ? (def.reward ? 'A simulated decider unlocks nothing. Play it yourself.' : 'A simulated decider does not count as a cup win.')
      : n.lives ? `${n.lives} ${n.lives > 1 ? 'lives' : 'life'} left` : x?.need > 1 ? `Series ${x.wa}-${x.wb}` : 'Win or go home';
    p.text(note, 250, 468, T.tiny, decides ? C.amber : C.mute, { align: 'center', maxW: 470 });
    p.button('play', 500, 396, 236, 56, { label: 'TIP OFF', face: 'big', size: 34, style: 'hot', on: tip });
    p.button('sim', 500, 460, 236, 34, { label: decides ? 'SIM · NO REWARD' : 'SIMULATE', size: T.body, style: 'ink', on: () => t.sim(id) });
  } else {
    if (run.won) p.image('icon:trophy', 40, 388, 100, 100, { color: C.amber });
    p.text(run.won ? 'CHAMPIONS' : 'KNOCKED OUT', 160, 420, 44, run.won ? C.amber : C.hot, { face: 'big', maxW: 310 });
    if (run.won && def.reward) p.text(t.data.won[id] ? def.reward : 'Simulated final: no reward. Play it for real.', 160, 462, T.tiny, C.paper, { maxW: 320 });
    p.button('again', 500, 406, 236, 66, { label: 'RUN IT BACK', size: T.head, on: () => ui.replace('cup', { id }) });
  }
}
