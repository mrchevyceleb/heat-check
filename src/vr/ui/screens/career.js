import { C, T } from '../theme.js';
import { board, card, badge, figure, launch, drill } from './chrome.js';
import { leave } from './match.js';
import { TEAMS, KEYS, RLABEL, POS_NAME, ARCHETYPES, DRILLS, Career, openCareer, careerSlots, useSlot, settle, store, createPlayer } from '../data.js';
import { CATALOG, owns, equip, progress, find } from '../../meta/index.js';

const TABS = [['next', 'NEXT'], ['schedule', 'SCHEDULE'], ['standings', 'STANDINGS'], ['skills', 'SKILLS'], ['goals', 'GOALS'], ['locker', 'LOCKER']];
const KINDS = [['shoes', 'SHOES'], ['accessories', 'ACCESSORIES'], ['celebrations', 'CELEBRATIONS'], ['titles', 'TITLES']];
const record = (ui, result) => {
  const rep = openCareer().record(result), up = rep?.gains.find((g) => g.type === 'level');
  if (up) ui.note(`Level ${up.to}. ${up.sp} skill points to spend.`);
  return rep;
};
const playDrill = (ui, d) => drill(ui, d.id, (score) => { record(ui, { drill: d.id, score }); leave(ui, 'career'); });
const playGame = (ui, cfg) => launch(ui, cfg, (result) => {
  const rep = openCareer().record(result);
  ui.open('gameover', { cfg, result: settle(cfg, result), rep, then: 'career' });
});

function start(ui) {
  ui.app.go('creator', {                    // life size, in the locker room; the panels come with it
    onDone(spec) {
      Career.create(spec, store());
      ui.open('career');
      ui.note('Welcome to the combine');
    },
  });
}

// the same studio, for the player you already have: looks, name and number only
function restyle(ui) {
  const { name, num, hand, pos, arch, cm, kg, look } = openCareer().state.player;
  ui.app.go('creator', {
    spec: { edit: true, name, num, hand, pos, arch, cm, kg, look: structuredClone(look) },
    onDone(spec) {
      const player = openCareer().state.player, made = createPlayer({ ...spec, r: player.r });
      for (const k of ['name', 'first', 'last', 'num', 'hand', 'lefty', 'look']) player[k] = made[k];
      store().write();
      ui.open('career');
      ui.note('New look saved');
    },
  });
}

// meta never unlocks a ring or an MVP off a simulated deciding game, so say so before the button is pressed
function atStake(st, n) {
  if (st.phase !== 'playoffs') return st.round === st.schedule.length - 1 ? 'mvp' : null;
  const x = n.series, mine = x.a === st.team ? x.wa : x.wb;
  if (st.playoffs.series.length === 1 && mine === x.need - 1) return 'ring';
  return x.wa + x.wb - mine === x.need - 1 ? 'mvp' : null;
}

// what is in front of you, one layout per kind of step
const NEXT = {
  drill(ui, p, c, n) {
    p.pill(`COMBINE · DRILL ${n.index + 1} OF ${n.of}`, 28, 180, { size: T.body });
    p.text(n.drill.name.toUpperCase(), 28, 232, 58, C.paper, { face: 'big', maxW: 700 });
    p.text(n.drill.hint, 28, 276, T.body, C.mute);
    p.text(`Builds ${n.drill.keys.map((k) => RLABEL[k]).join(' and ')}`, 28, 308, T.body, C.amber);
    for (let i = 0; i < n.of; i++) p.rect(28 + i * 88, 336, 80, 10, i < n.index ? C.ok : i === n.index ? C.amber : C.ink3, { r: 5 });
    p.button('drill', 28, 380, 300, 70, { label: 'RUN THE DRILL', style: 'hot', on: () => playDrill(ui, n.drill) });
    p.button('sim', 344, 380, 190, 70, { label: 'SIMULATE', on: () => c.sim() });
    p.button('skip', 550, 380, 182, 70, { label: 'SKIP ALL', sub: 'less growth', style: 'ink', on: () => record(ui, { skip: true }) });
  },
  draft(ui, p, c, n) {
    p.pill('DRAFT NIGHT', 28, 180, { size: T.body });
    p.text(`PICK ${n.pick}`, 28, 254, 96, C.amber, { face: 'big' });
    p.text(`Round ${n.round}`, 32, 310, T.body, C.mute);
    badge(p, TEAMS[n.team], 340, 176, 132);
    p.text(n.teamName.toUpperCase(), 490, 220, T.head, C.paper, { face: 'big', maxW: 246 });
    p.para(`${n.rival.name} went to the ${TEAMS[n.rival.team].name}. You will be seeing a lot of each other.`, 490, 262, 244, T.tiny, C.mute);
    p.button('go', 216, 374, 328, 72, { label: 'SIGN AND REPORT', style: 'hot', on: () => record(ui, {}) });
  },
  choice(ui, p, c, n) {
    p.text(n.beat.title.toUpperCase(), 380, 200, 46, C.amber, { face: 'big', align: 'center', maxW: 700 });
    p.para(n.beat.text, 80, 248, 600, T.label, C.paper, { align: 'center' });
    n.beat.options.forEach((o, i) => p.button(`opt:${o.id}`, 80, 318 + i * 74, 600, 58, { label: o.label, size: T.label, style: i ? 'paper' : 'hot', on: () => record(ui, { choice: o.id }) }));
  },
  game(ui, p, c, n) {
    const t = TEAMS[n.opponent.team];
    card(p, 24, 156, 444, 146, t.c[0], { z: .0006 });
    p.rect(24, 236, 444, 66, C.ink, { z: .0008, a: .9 });
    badge(p, t, 38, 166, 62);
    p.text(`${n.home ? 'HOME v' : 'AWAY AT'} ${t.name.toUpperCase()}`, 114, 197, T.head, C.white, { face: 'big', maxW: 340, z: .0016, outline: C.black });
    p.text(n.stage, 40, 258, T.label, C.paper, { face: 'head', z: .0015, maxW: 416 });
    p.text(`They are ${n.opponent.w}-${n.opponent.l} · You are the ${n.role.name.toLowerCase()}`, 40, 286, T.tiny, C.mute, { z: .0015, maxW: 416 });
    p.text('TONIGHT’S GOALS', 488, 170, T.tiny, C.amber, { face: 'head', track: .06 });
    n.goals.forEach((g, i) => { p.circle(494, 202 + i * 34, 10, C.amber); p.text(g.label, 508, 202 + i * 34, T.tiny, C.paper, { maxW: 228 }); });
    p.button('play', 24, 322, 444, 76, { label: 'TIP OFF', face: 'big', size: 44, style: 'hot', on: () => playGame(ui, n.config) });
    const stake = atStake(c.state, n);
    if (stake) p.text(stake === 'ring' ? 'A simulated clincher unlocks no ring. Play it for UBL Champion.' : 'If a simulated game ends your season, no MVP title unlocks.', 380, 472, T.tiny, C.amber, { align: 'center', maxW: 712 });
    p.button('sim', 488, 322, 248, 76, {
      label: 'SIMULATE', sub: stake === 'ring' ? 'no ring reward' : 'less growth', on: () => {
        const r = c.sim();
        if (r?.score) ui.note(`${r.won ? 'Won' : 'Lost'} ${Math.max(...r.score)}-${Math.min(...r.score)} · grade ${r.grade}`);
      },
    });
    p.text(n.training.left ? `TRAINING · ${n.training.left} SESSION${n.training.left > 1 ? 'S' : ''} LEFT` : 'NO TRAINING LEFT TODAY', 28, 424, T.tiny, C.mute, { face: 'head' });
    p.button('train', 488, 410, 248, 46, { label: 'TRAIN', size: T.label, style: 'ink', disabled: !n.training.left, on: () => ui.push('train') });
  },
  offseason(ui, p, c, n) {
    p.pill(`SEASON ${n.season} IN THE BOOKS`, 28, 180, { size: T.body });
    p.text(`${n.record.w}-${n.record.l}`, 28, 244, 80, C.paper, { face: 'big' });
    p.text(`${n.champion} won it all`, 28, 298, T.body, C.mute, { maxW: 330 });
    [['PTS', n.avg.pts], ['REB', n.avg.reb], ['AST', n.avg.ast], ['OVR', n.ovr]].forEach(([k, v], i) => figure(p, 414 + i * 90, 226, v, k, i === 3 ? C.amber : C.paper));
    p.text(n.awards.length ? n.awards.join(' · ') : 'No hardware this year.', 28, 340, T.label, C.amber, { face: 'head', maxW: 704 });
    p.button('go', 28, 376, 440, 72, { label: 'INTO THE SUMMER', style: 'hot', on: () => record(ui, {}) });
    if (n.canRetire) p.button('retire', 500, 376, 232, 72, { label: 'RETIRE', style: 'ink', on: () => record(ui, { retire: true }) });
  },
  offers(ui, p, c, n) {
    p.text('YOUR CONTRACT IS UP. PICK YOUR COLOURS.', 28, 176, T.label, C.paper, { face: 'head' });
    n.offers.forEach((o, i) => {
      const x = 24 + i * 242, t = TEAMS[o.team];
      card(p, x, 200, 228, 190, t.c[0], { z: .0006 });
      p.rect(x + 8, 300, 212, 82, C.ink, { r: 8, z: .0009, a: .92 });
      badge(p, t, x + 74, 212, 80);
      p.text(t.name.toUpperCase(), x + 114, 322, T.head, C.paper, { face: 'big', align: 'center', maxW: 200, z: .0015 });
      p.text(`${o.years} years · ${o.role}`, x + 114, 350, T.tiny, C.mute, { align: 'center', maxW: 200, z: .0015 });
      p.text(`Team power ${o.power}`, x + 114, 370, T.tiny, C.mute, { align: 'center', z: .0015 });
      p.button(`sign:${i}`, x, 404, 228, 52, { label: o.stay ? 'RE-SIGN' : 'SIGN', size: T.label, style: o.stay ? 'amber' : 'paper', on: () => record(ui, { choice: i }) });
    });
  },
  retired(ui, p, c, n) {
    const L = n.legacy;
    p.text(L.rank.toUpperCase(), 380, 214, 64, C.amber, { face: 'big', align: 'center', maxW: 700 });
    [['SEASONS', L.seasons], ['RINGS', L.rings], ['MVPS', L.mvps], ['PEAK', L.peak], ['PPG', L.averages.pts]].forEach(([k, v], i) => figure(p, 100 + i * 140, 296, v, k));
    p.button('new', 216, 376, 328, 72, { label: 'NEW CAREER', style: 'hot', on: () => start(ui) });
  },
};

const BODY = {
  next(ui, p, s, c) { const n = c.next(); NEXT[n.kind](ui, p, c, n); },
  schedule(ui, p, s, c) {
    const st = c.state;
    if (!st.schedule.length) return p.text('The schedule drops after draft night.', 380, 300, T.label, C.mute, { align: 'center' });
    const first = Math.max(0, Math.min(st.round - 2, st.schedule.length - 8));
    st.schedule.slice(first, first + 8).forEach((round, i) => {
      const k = first + i, g = round.find((x) => x.a === st.team || x.b === st.team), home = g.a === st.team, opp = TEAMS[home ? g.b : g.a], y = 158 + i * 39;
      const now = st.phase === 'season' && k === st.round;
      card(p, 24, y, 712, 35, now ? C.ink3 : C.ink2);
      p.text(k + 1, 52, y + 18, T.label, C.mute, { face: 'num', align: 'center' });
      p.text(home ? 'v' : 'at', 92, y + 18, T.body, C.mute, { align: 'center' });
      badge(p, opp, 112, y + 3, 29);
      p.text(opp.full, 154, y + 18, T.body, C.paper, { maxW: 360 });
      if (g.sa === null) p.text(now ? 'UP NEXT' : '', 720, y + 18, T.body, C.amber, { face: 'head', align: 'right' });
      else {
        const mine = home ? g.sa : g.sb, theirs = home ? g.sb : g.sa;
        p.text(mine > theirs ? 'W' : 'L', 628, y + 18, T.label, mine > theirs ? '#5ff0ac' : '#ff8d7e', { face: 'big', align: 'center' });
        p.text(`${mine}-${theirs}`, 720, y + 18, T.label, C.paper, { face: 'num', align: 'right' });
      }
    });
  },
  standings(ui, p, s, c) {
    const rows = c.state.table.length ? c.standings() : [];
    if (!rows.length) return p.text('No games played yet.', 380, 300, T.label, C.mute, { align: 'center' });
    [['TEAM', 130], ['W', 540], ['L', 600], ['+/-', 700]].forEach(([k, x]) => p.text(k, x, 164, T.tiny, C.mute, { face: 'head', align: x > 500 ? 'center' : 'left' }));
    rows.forEach((r, i) => {
      const y = 178 + i * 36, diff = r.pf - r.pa;
      card(p, 24, y, 712, 32, r.mine ? '#5a2a12' : C.ink2);
      p.text(i + 1, 50, y + 16, T.label, i < 4 ? C.amber : C.mute, { face: 'num', align: 'center' });
      badge(p, TEAMS[r.team], 84, y + 2, 28);
      p.text(r.name, 130, y + 16, T.body, C.paper, { maxW: 370 });
      p.text(r.w, 540, y + 16, T.label, C.paper, { face: 'num', align: 'center' });
      p.text(r.l, 600, y + 16, T.label, C.paper, { face: 'num', align: 'center' });
      p.text(diff > 0 ? `+${diff}` : diff, 700, y + 16, T.label, C.mute, { face: 'num', align: 'center' });
    });
  },
  skills(ui, p, s, c) {
    const st = c.state, pages = 2, per = 10;
    s.page = Math.min(s.page ?? 0, pages - 1);
    const turn = (d) => { s.page = (s.page + d + pages) % pages; ui.redraw(); };
    ui.onStick = turn;
    p.pill(`${st.sp} SKILL POINTS`, 28, 172, { bg: st.sp ? C.hot : C.ink3, size: T.body });
    p.text(s.page ? 'Defense, body and head' : 'Offense and athleticism', 246, 172, T.tiny, C.mute);
    p.button('page', 596, 154, 140, 36, { label: `PAGE ${s.page + 1} / ${pages}`, size: T.body, style: 'ink', sound: 'ui_move', on: () => turn(1) });
    KEYS.slice(s.page ? per : 0, s.page ? KEYS.length : per).forEach((k, i) => {
      const x = i < 5 ? 24 : 386, y = 200 + (i % 5) * 54, v = st.player.r[k], cap = st.caps[k], cost = c.spendCost(k);
      card(p, x, y, 350, 48);
      p.text(RLABEL[k], x + 12, y + 16, T.tiny, C.paper, { maxW: 150 });
      p.text(v, x + 196, y + 16, T.label, C.paper, { face: 'num', align: 'right' });
      p.bar(x + 12, y + 28, 184, 9, (v - 25) / 74, C.amber, '#100d0a');
      p.rect(x + 11 + 184 * (cap - 25) / 74, y + 25, 3, 15, C.paper, { z: .0014 });   // potential
      p.bar(x + 12, y + 40, 184, 4, st.bar[k] || 0, C.ok, '#100d0a');                  // growth toward the next point
      p.button(`sp:${k}`, x + 232, y + 5, 108, 34, {
        label: cost === Infinity ? 'MAXED' : `+1 · ${cost} SP`, size: T.body, style: 'amber', disabled: cost > st.sp,
        on: () => { c.spend(k); },
      });
    });
  },
  goals(ui, p, s, c) {
    const st = c.state;
    p.text('NEXT GAME', 28, 166, T.tiny, C.amber, { face: 'head', track: .08 });
    if (!st.goals.length) p.text('Goals arrive with your first contract.', 28, 200, T.body, C.mute);
    st.goals.forEach((g, i) => {
      card(p, 24, 184 + i * 50, 350, 44);
      p.circle(46, 206 + i * 50, 14, C.amber, { ring: 3 });
      p.text(g.label, 66, 206 + i * 50, T.body, C.paper, { maxW: 296 });
    });
    p.text('UNLOCKS IN REACH', 390, 166, T.tiny, C.amber, { face: 'head', track: .08 });
    progress(store().data).slice(0, 4).forEach((r, i) => {
      const y = 184 + i * 68;
      card(p, 386, y, 350, 62);
      p.text(r.name, 398, y + 18, T.body, C.paper, { face: 'head', maxW: 230 });
      p.text(`${r.have} / ${r.need}`, 724, y + 18, T.label, C.amber, { face: 'num', align: 'right' });
      p.text(r.text, 398, y + 40, T.tiny, C.mute, { maxW: 326 });
      p.bar(398, y + 51, 326, 6, r.pct, C.amber, '#100d0a');
    });
    p.text(`LEVEL ${st.level}`, 28, 370, T.head, C.paper, { face: 'big' });
    p.bar(28, 394, 346, 14, st.lxp / c.levelNeed(), C.hot, '#100d0a');
    p.text(`${Math.round(st.lxp)} / ${c.levelNeed()} XP · next level gives 2 points`, 28, 428, T.tiny, C.mute, { maxW: 346 });
  },
  // what you have earned is a button you can press; what you have not says how to get it
  locker(ui, p, s) {
    const data = store().data, locked = progress(data);
    s.kind ??= 'shoes';
    p.tabs('kind', 24, 152, 712, 40, KINDS.map(([k, label]) => [k, `${label} ${CATALOG[k].filter((i) => owns(data, k, i.id)).length}/${CATALOG[k].length}`]), s.kind, (v) => { s.kind = v; }, { size: T.body });
    const on = data.rewards.on[s.kind], many = s.kind === 'accessories';
    CATALOG[s.kind].forEach((item, i) => {
      const x = 24 + (i % 3) * 240, y = 204 + Math.floor(i / 3) * 68;
      const swatch = (z) => item.colors && [item.colors.A, item.colors.B].forEach((col, k) => p.rect(x + 190 + k * 18, y + 9, 15, 15, col, { r: 4, z }));
      if (owns(data, s.kind, item.id)) {
        const worn = many ? !!on?.includes(item.id) : on === item.id;
        p.button(`wear:${item.id}`, x, y, 232, 62, {
          selected: worn, on: () => { equip(data, s.kind, item.id); store().write(); },
          draw: (ink, z) => {
            p.text(item.name, x + 12, y + 20, T.body, ink, { face: 'head', z, maxW: 170 });
            p.text(worn ? (s.kind === 'shoes' || many ? 'Wearing' : 'Chosen') : many ? 'Tap to put on' : 'Tap to choose', x + 12, y + 45, T.tiny, ink, { z, maxW: 208 });
            swatch(z);
          },
        });
        return;
      }
      const r = locked.find((l) => l.kind === s.kind && l.id === item.id);
      card(p, x, y, 232, 62);
      p.text(item.name, x + 12, y + 17, T.body, C.mute, { face: 'head', maxW: 170 });
      p.text(item.need.text, x + 12, y + 38, T.tiny, C.paper, { maxW: 208 });
      p.bar(x + 12, y + 51, 140, 6, r.pct, C.amber, '#100d0a');
      p.text(`${r.have} / ${r.need}`, x + 220, y + 53, T.tiny, C.amber, { face: 'num', align: 'right' });
      swatch(.0015);
    });
  },
};

function playerCard(ui, c) {
  const st = c.state, pl = st.player, t = st.team === null ? null : TEAMS[st.team];
  const p = board(ui, 'left', 340, 486), title = find('titles', store().data.rewards.on.titles);
  card(p, 16, 16, 308, 100, t?.c[0] ?? C.ink3);
  if (title) p.text(title.name.toUpperCase(), 30, 106, T.tiny, C.white, { face: 'head', maxW: 188, outline: C.black, z: .0016 });
  p.text(`#${pl.num}  ${pl.first}`, 30, 46, T.body, C.white, { maxW: 180, outline: C.black, z: .0016 });
  p.text(pl.last.toUpperCase(), 30, 84, T.title, C.white, { face: 'big', maxW: 188, outline: C.black, z: .0016 });
  p.rect(234, 26, 80, 80, C.ink, { r: 12, z: .001 });
  figure(p, 274, 56, pl.ovr, 'OVR', C.amber, 46);
  if (t) badge(p, t, 258, 122, 56);
  p.text(`${POS_NAME[pl.pos]} · ${pl.cm} cm`, 20, 138, T.body, C.paper, { maxW: 230 });
  p.text(`${ARCHETYPES[pl.arch][0]} · age ${st.age}`, 20, 164, T.tiny, C.mute, { maxW: 230 });
  [['ROLE', c.role.name, (st.trust - c.role.trust) / 24], ['LEVEL', String(st.level), st.lxp / c.levelNeed()]].forEach(([k, v, f], i) => {
    const y = 196 + i * 58;
    card(p, 16, y, 308, 50);
    p.text(k, 28, y + 17, T.tiny, C.mute);
    p.text(v, 312, y + 17, T.label, C.paper, { face: 'head', align: 'right', maxW: 210 });
    p.bar(28, y + 34, 284, 8, f, i ? C.hot : C.ok, '#100d0a');
  });
  const avg = c.averages();
  [['PTS', avg.pts], ['REB', avg.reb], ['AST', avg.ast]].forEach(([k, v], i) => figure(p, 70 + i * 100, 340, v, `${k} / GAME`));
  p.text(`${st.fans.toLocaleString('en-US')} fans · ${st.sp} skill points`, 170, 398, T.tiny, C.amber, { align: 'center' });
  p.button('restyle', 16, 422, 150, 46, { label: 'EDIT LOOK', size: T.label, on: () => restyle(ui) });
  p.button('slots', 174, 422, 150, 46, { label: 'SAVE SLOTS', size: T.label, style: 'ink', on: () => ui.push('slots') });
}

export function career(ui, s) {
  const c = openCareer();
  if (!c) return slots(ui);
  s.tab ??= 'next';
  const st = c.state;
  const p = board(ui, 'main', 760, 486, { title: 'CAREER', kicker: st.team === null ? 'DRAFT PROSPECT' : `SEASON ${st.season} · ${TEAMS[st.team].full.toUpperCase()}`, back: () => ui.open('title') });
  p.tabs('tab', 24, 94, 712, 46, TABS, s.tab, (v) => { s.tab = v; s.page = 0; }, { size: T.body });
  BODY[s.tab](ui, p, s, c);
  playerCard(ui, c);
  if (st.news.length) {
    const r = board(ui, 'right', 320, 420, { title: 'THE WIRE' });
    st.news.slice(0, 4).forEach((n, i) => {
      const y = 96 + i * 78;
      card(r, 14, y, 292, 72);
      r.text(n.title, 26, y + 17, T.body, C.amber, { face: 'head', maxW: 268 });
      r.lines(n.text, 268, T.tiny).slice(0, 2).forEach((line, k) => r.text(line, 26, y + 39 + k * 20, T.tiny, C.paper));
    });
  }
}

export function slots(ui) {
  const p = board(ui, 'main', 760, 420, { title: 'CAREERS', kicker: 'THREE SAVE SLOTS', back: () => (ui.stack.length > 1 ? ui.back() : ui.open('title')) });
  careerSlots().forEach((st, i) => {
    const x = 24 + i * 242, active = store().data.slot === i;
    p.button(`slot:${i}`, x, 110, 228, 270, {
      r: 16, style: 'ink', selected: active && !!st, on: () => { useSlot(i); if (careerSlots()[i]) ui.open('career'); else start(ui); },
      draw: (ink, z) => {
        p.text(`SLOT ${i + 1}`, x + 114, 140, T.label, C.mute, { face: 'head', align: 'center', z });
        if (!st) {
          p.text('+', x + 114, 232, 110, C.amber, { face: 'big', align: 'center', z });
          p.text('NEW CAREER', x + 114, 328, T.head, ink, { face: 'head', align: 'center', z });
          return;
        }
        if (st.team !== null) badge(p, TEAMS[st.team], x + 64, 162, 100);
        else p.image('icon:head', x + 64, 162, 100, 100, { z });
        p.text(st.player.name.toUpperCase(), x + 114, 292, T.head, ink, { face: 'big', align: 'center', z, maxW: 210 });
        p.text(`${st.player.pos} · OVR ${st.player.ovr}`, x + 114, 324, T.body, ink, { align: 'center', z });
        p.text(st.team === null ? 'Combine' : `Season ${st.season}`, x + 114, 352, T.tiny, ink, { align: 'center', z, a: .8 });
      },
    });
  });
}

// combine-style drills, used for training between games
export function train(ui) {
  const c = openCareer(), p = board(ui, 'main', 760, 470, { title: 'TRAINING', kicker: `${c.state.drillsLeft} SESSIONS LEFT`, back: true });
  DRILLS.forEach((d, i) => {
    const x = i < 4 ? 24 : 386, y = 100 + (i % 4) * 90, best = c.state.drillBest[d.id];
    p.button(`train:${d.id}`, x, y, 350, 78, {
      disabled: !c.state.drillsLeft, on: () => playDrill(ui, d), draw: (ink, z) => {
        p.text(d.name, x + 16, y + 22, T.label, ink, { face: 'head', z, maxW: 240 });
        p.text(d.keys.map((k) => RLABEL[k]).join(' · '), x + 16, y + 54, T.tiny, C.mute2, { z, maxW: 320 });
        p.text(best === undefined ? '—' : best, x + 334, y + 24, T.head, ink, { face: 'num', align: 'right', z });
      },
    });
  });
}
