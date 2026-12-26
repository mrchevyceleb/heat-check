// Host, join by code, lobby. Talks to app.net (src/vr/net/net.js).
import { C, T } from '../theme.js';
import { board, card, badge, sliderList, sliderText, readyArm } from './chrome.js';
import { TEAMS, POS, QUARTERS, CATALOG, owns, SLIDERS, PRESETS, PRESET_INFO, fill, presetOf, store, settings, set } from '../data.js';
import { CODE_ABC, CODE_LEN, SPOTS } from '../../net/wire.js';

const watched = new WeakSet();
function watch(ui, net) {
  if (watched.has(net)) return;
  watched.add(net);
  net.on?.('players', () => ui.redraw());
  net.on?.('host', () => ui.redraw());
  net.on?.('start', () => ui.open('loading', { online: true }));
  net.on?.('closed', () => { ui.note('Lost the room'); if (['lobby', 'lobbyrules'].includes(ui.screen)) ui.open('online'); });
  // a pause is the whole room's: everyone gets the same screen, and it leaves when the game restarts
  net.on?.('pause', (on) => {
    if (on) { if (ui.app.modeName === 'online') ui.open('netpause', { from: performance.now() }); }
    else if (ui.stack[0]?.name === 'netpause') { ui.close(); ui.toast('Game on!'); }
  });
  net.on?.('error', (e) => ui.note(String(e).replace(/^./, (c) => c.toUpperCase())));
}
async function connect(ui, how, ...args) {
  const net = ui.app.net;
  if (!net) return ui.note('Multiplayer is not connected yet');
  watch(ui, net);
  try {
    await net[how](...args);
    if (ui.screen === 'join') ui.replace('lobby'); else ui.push('lobby');
  } catch (e) { if (!e.code) ui.note('Online play is not available right now'); }   // room errors toast from 'error'
}

export function online(ui) {
  const p = board(ui, 'main', 760, 420, { title: 'MULTIPLAYER', kicker: 'RUN IT WITH FRIENDS', back: true });
  const me = myName();
  p.button('nm', 24, 100, 712, 56, {
    on: () => ui.push('name', { value: me, title: 'YOUR NAME', onDone: (n) => set('name', n) }),
    draw: (ink, z) => { p.text('YOU PLAY AS', 40, 128, T.tiny, C.mute2, { z }); p.text(me, 720, 128, T.head, ink, { face: 'head', align: 'right', z, maxW: 500 }); },
  });
  p.button('host', 24, 180, 348, 150, { label: 'HOST A GAME', sub: 'Get a code to share', face: 'big', size: 42, subSize: T.body, style: 'hot', on: () => readyArm(ui, () => connect(ui, 'host', { name: me }), 'online') });
  p.button('join', 388, 180, 348, 150, { label: 'JOIN A GAME', sub: `Type a ${CODE_LEN} letter code`, face: 'big', size: 42, subSize: T.body, style: 'amber', on: () => readyArm(ui, () => ui.push('join'), 'online') });
  p.text('Empty spots are played by the computer.', 380, 374, T.body, C.mute, { align: 'center' });
}

const myName = () => settings().name ?? 'Player';
const ROWS = [CODE_ABC.slice(23), CODE_ABC.slice(0, 8), CODE_ABC.slice(8, 16), CODE_ABC.slice(16, 23)];
export function join(ui, s) {
  s.code ??= '';
  const p = board(ui, 'main', 760, 510, { title: 'JOIN A GAME', kicker: 'ASK YOUR HOST FOR THE CODE', back: true });
  for (let i = 0; i < CODE_LEN; i++) {
    const x = 170 + i * 86;
    card(p, x, 96, 76, 82, i === s.code.length ? C.ink3 : C.ink2);
    p.rect(x + 12, 166, 52, 5, i < s.code.length ? C.hot : C.mute2, { z: .001 });
    if (s.code[i]) p.text(s.code[i], x + 38, 132, 56, C.paper, { face: 'big', align: 'center' });
  }
  p.keyboard('code', 24, 194, 712, {
    keys: ROWS, space: false, done: 'JOIN',
    onKey: (k) => { if (s.code.length < CODE_LEN) s.code += k; },
    onDelete: () => { s.code = s.code.slice(0, -1); },
    onDone: () => { if (s.code.length < CODE_LEN) ui.note(`The code has ${CODE_LEN} characters`); else connect(ui, 'join', s.code, { name: myName() }); },
  });
}

// ---------------------------------------------------------------- what the host has set up
const LEVELS = Object.keys(PRESETS);
const slidersOf = (rules) => fill(rules.sliders ?? rules.diff ?? 'pro');
const levelName = (values) => PRESET_INFO[presetOf(values)]?.[0] ?? 'Custom';
const courtName = (id, home) => !id || id === 'home' ? TEAMS[home % TEAMS.length].arena : CATALOG.courts.find((c) => c.id === id)?.name ?? id;
// the named level travels beside the numbers, and is left off a custom mix
const level = (values) => ({ sliders: values, diff: LEVELS.includes(presetOf(values)) ? presetOf(values) : undefined });

function setup(ui, net, rules, change) {
  const p = board(ui, 'beside', 400, 558, { title: 'THE GAME' });
  const practice = rules.mode === 'practice', court = courtName(rules.court, net.teams?.[0] ?? 0), values = slidersOf(rules), qmin = rules.qmin ?? 3, size = rules.size ?? 5;
  const more = (label) => p.button('sliders', 16, 490, 368, 52, { label, size: T.label, style: 'ink', on: () => ui.push('lobbyrules') });
  if (!net.isHost) {
    const rows = [['Mode', practice ? 'Practice' : 'Exhibition'], ['Court', court], ['Level', levelName(values)],
      ...(practice ? [] : [['Quarter', `${qmin} min`], ['Players', `${size} v ${size}`], ['Sides', rules.coop ? 'All v computer' : 'Head to head']])];
    rows.forEach(([k, v], i) => {
      const y = 96 + i * 58;
      card(p, 16, y, 368, 50);
      p.text(k, 32, y + 25, T.body, C.mute);
      p.text(v, 368, y + 25, T.label, C.paper, { face: 'head', align: 'right', maxW: 240 });
    });
    p.text('Your host is choosing. It changes live.', 200, 466, T.tiny, C.mute, { align: 'center', maxW: 368 });
    return more('SEE THE SLIDERS');
  }
  p.tabs('mode', 16, 96, 368, 52, [['exhibition', 'EXHIBITION'], ['practice', 'PRACTICE']], rules.mode,
    (mode) => change(mode === 'practice' ? { mode, coop: false } : { mode }), { size: T.body });
  const courts = CATALOG.courts.filter((c) => owns(store().data, 'courts', c.id));
  p.stepper('court', 16, 162, 368, 60, {
    value: court, valueW: 368,
    on: (d) => change({ court: courts[(Math.max(0, courts.findIndex((c) => c.id === (rules.court ?? 'home'))) + d + courts.length) % courts.length].id }),
  });
  p.stepper('diff', 16, 228, 368, 60, {
    label: 'Level', valueW: 270, value: levelName(values),
    on: (d) => change(level(fill(LEVELS[(Math.max(0, LEVELS.indexOf(presetOf(values))) + d + LEVELS.length) % LEVELS.length]))),
  });
  if (practice) p.para('People only and one ball. Baskets count, the clock stays put.', 25, 326, 350, T.body, C.mute, { align: 'center' });
  else {
    p.stepper('qmin', 16, 294, 368, 60, { label: 'Quarter', valueW: 250, value: `${qmin} MIN`, on: (d) => change({ qmin: QUARTERS[Math.max(0, Math.min(QUARTERS.length - 1, QUARTERS.indexOf(qmin) + d))] }) });
    p.stepper('size', 16, 360, 368, 60, {
      label: 'Players a side', note: size < 4 ? 'Half court' : 'Full court', valueW: 190, value: `${size} v ${size}`,
      on: (d) => change({ size: Math.max(1, Math.min(5, size + d)) }),
    });
    p.toggle('coop', 16, 426, 368, 58, { label: 'All v computer', value: !!rules.coop, on: (coop) => change({ coop }) });
  }
  more('ALL THE SLIDERS');
}

const GROUPS = [['assist', 'ASSISTS'], ['cpu', 'CPU'], ['rules', 'RULES']];
export function lobbyrules(ui, s) {
  const net = ui.app.net, rules = net.room?.settings ?? {};
  // the host draws from its own copy, so a knob does not jump back while the room answers
  const values = net.isHost ? (s.values ??= slidersOf(rules)) : slidersOf(rules);
  s.group ??= 'assist';
  const p = board(ui, 'main', 760, 420, { title: 'GAME SLIDERS', kicker: net.isHost ? 'EVERYONE SEES THEM MOVE' : 'SET BY YOUR HOST', back: true });
  p.tabs('group', 24, 94, 712, 46, GROUPS, s.group, (v) => { s.group = v; s.page = 0; }, { size: T.body });
  if (net.isHost) {
    sliderList(ui, p, s, s.group, values, 24, 160, 712, (k, v) => { values[k] = v; net.settings({ ...net.room.settings, ...level(values) }); });
    return;
  }
  SLIDERS.filter((d) => d.group === s.group && d.key !== 'qmin').forEach((d, i) => {
    const x = 24 + (i % 2) * 362, y = 160 + Math.floor(i / 2) * 58;
    card(p, x, y, 350, 48);
    p.text(d.label, x + 16, y + 24, T.body, C.paper, { maxW: 240 });
    p.text(sliderText(d, values[d.key]), x + 334, y + 24, T.label, C.amber, { face: 'num', align: 'right' });
  });
}

export function lobby(ui) {
  const net = ui.app.net, players = net.players, rules = net.room?.settings ?? {};
  const host = net.isHost, change = (o) => net.settings({ ...net.room.settings, ...o }), me = players.find((p) => p.me);
  const leave = () => { net.leave(); ui.back(); };
  const p = board(ui, 'main', 760, 496, { title: 'LOBBY', kicker: `${players.length} IN THE ROOM`, back: leave });
  ['home', 'away'].forEach((key, side) => {
    const team = net.teams?.[side] ?? side, t = TEAMS[team % TEAMS.length], x = 24 + side * 362;
    const head = (z) => {
      card(p, x, 96, 350, 50, t.c[0], { z });
      badge(p, t, x + 8, 101, 40);
      p.text(`${side ? 'AWAY' : 'HOME'} · ${t.name.toUpperCase()}`, x + 60, 121, T.label, C.white, { face: 'big', maxW: 250, outline: C.black, z: z + .001 });
    };
    // next club round, never the one already on the other side
    const other = (net.teams?.[1 - side] ?? 1 - side) % TEAMS.length, next = (team + 1) % TEAMS.length;
    if (host) p.button(`team:${key}`, x, 96, 350, 50, { sound: 'ui_move', on: () => change({ [key]: next === other ? (next + 1) % TEAMS.length : next }), draw: (ink, z) => { head(z); p.tri(x + 330, 121, 16, 18, 'right', C.white, { z: z + .001 }); } });
    else head(.0006);
    POS.forEach((pos, index) => {
      const y = 156 + index * 50, who = players.find((q) => q.team === side && q.index === index), mine = !!who?.me, shut = rules.coop && side === 1;
      const benched = rules.mode !== 'practice' && !SPOTS[rules.size ?? 5].includes(index);     // fewer a side: the room refuses this spot
      p.button(`slot:${side}:${index}`, x, y, 350, 40, {
        style: 'ink', selected: mine, disabled: benched, on: () => { if (!who && !shut) net.claim(side, index); }, draw: (ink, z) => {
          p.text(pos, x + 28, y + 20, T.body, ink, { face: 'head', align: 'center', z });
          p.text(who ? who.name : benched ? 'Not playing' : shut ? 'Computer' : rules.mode === 'practice' ? 'Open' : 'Open · computer', x + 60, y + 20, T.body, who ? ink : C.mute, { z, maxW: 210 });
          if (who?.ready) p.text('READY', x + 338, y + 20, T.tiny, mine ? C.white : '#5ff0ac', { face: 'head', align: 'right', z });
        },
      });
    });
  });
  card(p, 24, 412, 250, 70);
  p.text('ROOM CODE', 40, 432, T.tiny, C.mute);
  p.text(net.code || '·····', 40, 462, 36, C.amber, { face: 'big', track: .12 });
  p.button('ready', 290, 416, 218, 60, { label: me?.ready ? 'READY ✓' : 'READY UP', size: T.head, style: me?.ready ? 'ok' : 'paper', on: () => net.ready(!me?.ready) });
  const waiting = players.some((q) => !q.me && q.on && q.slot >= 0 && !q.ready);
  if (host) p.button('start', 524, 416, 212, 60, { label: 'START', face: 'big', size: 34, style: 'hot', disabled: waiting, on: () => net.start() });
  else p.text('The host starts the game', 630, 446, T.tiny, C.mute, { align: 'center', maxW: 212 });
  setup(ui, net, rules, change);
}
