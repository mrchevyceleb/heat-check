// Pause, timeout, box score, quarter break and the final.
import { C, T } from '../theme.js';
import { board, card, badge, figure } from './chrome.js';
import { qName, clockStr } from '../../../hud.js';

const resume = (ui) => { if (ui.app.play) ui.app.play.paused = false; ui.close(); };
export function pauseGame(ui) {
  const play = ui.app.play;
  if (!play || ui.isOpen) return;
  if (!play.opts?.net) play.paused = true;           // an online game carries on behind the menu
  ui.open('pause');
}
export async function leave(ui, then, props) {
  ui.pregame = null;
  ui.close();
  await ui.app.go?.('title');
  if (then) ui.open(then, props); else if (!ui.isOpen) ui.open('title');
}

function score(p, teams, points, y) {
  [1, 0].forEach((side, i) => {                     // away on the left, as broadcasts do
    const t = teams[side], x = i ? 450 : 24;
    card(p, x, y, 286, 84, t.c[0], { z: .0006 });
    badge(p, t, x + 10, y + 12, 60);
    p.text(t.id, x + 82, y + 42, 36, C.white, { face: 'big', outline: C.black, z: .0016 });
    p.text(points[side], x + 272, y + 43, 68, C.white, { face: 'num', align: 'right', outline: C.black, z: .0016 });
  });
}

const COLS = [['PTS', (l) => l.pts], ['REB', (l) => l.reb], ['AST', (l) => l.ast], ['STL', (l) => l.stl], ['BLK', (l) => l.blk], ['FG', (l) => `${l.fgm}-${l.fga}`], ['3PT', (l) => `${l.tpm}-${l.tpa}`]];
function boxTable(p, lines, y, mine) {
  COLS.forEach(([k], i) => p.text(k, 330 + i * 62, y, T.tiny, C.amber, { face: 'head', align: 'center' }));
  p.text('PLAYER', 66, y, T.tiny, C.amber, { face: 'head' });
  lines.slice(0, 10).forEach((l, i) => {
    const cy = y + 26 + i * 24;
    card(p, 24, cy - 11.5, 712, 23, i === mine ? '#5a2a12' : i % 2 ? C.ink2 : '#211c16', { r: 4 });
    p.text(l.num, 46, cy, T.tiny, C.mute, { face: 'num', align: 'center' });
    p.text(l.name, 66, cy, T.tiny, C.paper, { maxW: 224 });
    COLS.forEach(([, get], c) => p.text(get(l), 330 + c * 62, cy, T.tiny, c ? C.paper : C.amber, { face: 'num', align: 'center' }));
  });
}
function teamTabs(p, s, teams, y) {
  p.tabs('side', 24, y, 712, 40, [[0, teams[0].name.toUpperCase()], [1, teams[1].name.toUpperCase()]], s.side, (v) => { s.side = v; }, { size: T.body });
}
const rowOf = (ui, side) => ui.app.play?.pick?.team === side ? ui.app.play.pick.index : -1;
const teamsOf = (ui) => ui.app.play?.T;

// The button that ends your game. Armed, it turns amber inside a ring that breathes: nothing else on the card does.
function quitButton(p, s, x, y, w, h, label, sure, on) {
  if (s.sure) {
    p.motion('sure', x + w / 2, y + h / 2, (t, a) => { const u = Math.abs(Math.sin(t * 5)); a.alpha = .45 + .55 * u; a.k = 1 + .025 * u; });
    p.rect(x - 9, y - 9, w + 18, h + 18, C.hot, { r: 19, ring: 6, z: .0009 });
    p.unslot();
  }
  p.button('quit', x, y, w, h, { label: s.sure ? sure : label, size: T.label, style: s.sure ? 'amber' : 'ink', on });
}

// Online the menu is only yours: say so, and offer the pause that stops everybody.
function liveMenu(ui, s) {
  const net = ui.app.net, play = ui.app.play, M = play.M, team = play.pick?.team ?? 0, host = net.isHost;
  const atOnce = host || !!M.practice, calls = host && !M.practice, y = calls ? 390 : 328;
  const p = board(ui, 'main', 440, y + 160, { title: 'GAME MENU' });
  card(p, 24, 92, 392, 72, '#5a2a12');
  p.text('THE GAME IS STILL ON', 220, 115, T.head, C.amber, { face: 'big', align: 'center', maxW: 370 });
  p.text('Nothing stops while you are in this menu.', 220, 145, T.tiny, C.paper, { align: 'center', maxW: 376 });
  p.button('resume', 40, 178, 360, 62, { label: 'BACK TO IT', face: 'big', size: 34, style: 'hot', on: () => resume(ui) });
  p.button('pauseall', 40, 254, 360, 62, {
    label: s.asked ? 'PAUSE CALLED · UNDO' : 'PAUSE FOR EVERYONE', sub: s.asked ? 'It starts at the next whistle' : atOnce ? 'Stops the game on every headset' : 'Starts at the next whistle',
    size: T.head, style: 'amber', disabled: net.slot < 0 && !host, on: () => { s.asked = !s.asked; net.pause(s.asked); },
  });
  if (calls) p.button('timeout', 40, 328, 360, 50, {
    label: `TIMEOUT · ${M.to[team]} LEFT`, size: T.label, disabled: !M.to[team], on: () => {
      if (!play.timeout()) return ui.note('No timeout right now. Wait for your ball or a whistle.');
      ui.replace('timeout');
    },
  });
  p.button('box', 40, y, 172, 50, { label: 'BOX SCORE', size: T.label, on: () => ui.push('box') });
  p.button('settings', 228, y, 172, 50, { label: 'SETTINGS', size: T.label, on: () => ui.push('settings') });
  quitButton(p, s, 40, y + 66, 360, 50, 'LEAVE THE GAME', 'REALLY LEAVE? PRESS AGAIN', () => leaveRoom(ui, s));
  p.text('A computer player takes your spot.', 220, y + 140, T.tiny, C.mute, { align: 'center' });
  ui.onBack = () => resume(ui);
}
function leaveRoom(ui, s) {
  if (!s.sure) { s.sure = true; return; }
  ui.app.net.leave();
  leave(ui);
}

// Everyone sees this while the room is paused. There is no closing it: it goes when the game restarts.
export function netpause(ui, s, { from }) {
  const net = ui.app.net, M = ui.app.play?.M, now = performance.now();
  const secs = Math.max(0, Math.ceil(s.going ? 3 - (now - s.going) / 1000 : 60 - (now - from) / 1000));
  const p = board(ui, 'main', 520, 462, { title: 'GAME PAUSED' });
  p.text('For everyone. Nobody can grab the ball.', 260, 108, T.body, C.paper, { align: 'center', maxW: 490 });
  p.text(s.going ? 'BACK ON IN' : 'STARTS AGAIN BY ITSELF IN', 260, 144, T.tiny, C.mute, { face: 'head', align: 'center' });
  p.text(secs, 260, 206, 92, C.amber, { face: 'num', align: 'center' });
  if (M) p.text(`${qName(M.q)} · ${clockStr(M.clock)} · ${M.score[1]}-${M.score[0]}`, 260, 266, T.label, C.mute, { face: 'head', align: 'center' });
  p.button('resume', 80, 292, 360, 70, {
    label: s.going ? 'HERE WE GO' : 'RESUME FOR EVERYONE', face: 'big', size: 32, style: 'hot', disabled: !!s.going || net.slot < 0 && !net.isHost,
    on: () => { s.going = performance.now(); net.pause(false); },
  });
  p.button('settings', 40, 386, 212, 52, { label: 'SETTINGS', size: T.label, on: () => ui.push('settings') });
  quitButton(p, s, 268, 386, 212, 52, 'LEAVE THE GAME', 'PRESS AGAIN', () => leaveRoom(ui, s));
  ui.every = .2;
}

export function pause(ui, s) {
  if (ui.app.play?.opts?.net) return liveMenu(ui, s);
  const play = ui.app.play, M = play?.M, team = play?.pick?.team ?? 0;
  // a drill with a score so far can be ended on it; the others would hand in a zero
  const run = !ui.pregame && ui.app.modeName === 'practice' && play?.drill, finish = !!run && !run.over && !!run.drill.sofar, down = finish ? 66 : 0;
  const p = board(ui, 'main', 440, 470 + down, { title: 'PAUSED' });
  if (M) p.text(`${qName(M.q)} · ${clockStr(M.clock)} · ${M.score[1]}-${M.score[0]}`, 220, 108, T.label, C.mute, { face: 'head', align: 'center' });
  p.button('resume', 40, 132, 360, 70, { label: 'RESUME', face: 'big', size: 38, style: 'hot', on: () => resume(ui) });
  if (ui.pregame) p.button('skipcal', 40, 216, 360, 52, { label: 'SKIP AND PLAY', size: T.head, style: 'amber', on: () => { const then = ui.pregame; ui.pregame = null; ui.close(); then(); } });
  else if (ui.app.modeName === 'practice') {
    if (finish) p.button('finish', 40, 216, 360, 52, { label: 'FINISH DRILL', size: T.head, style: 'amber', on: () => { resume(ui); run.end(); } });
    p.button('drills', 40, 216 + down, 360, 52, { label: 'PICK ANOTHER DRILL', size: T.head, on: () => leave(ui, 'practice') });
  } else p.button('timeout', 40, 216, 360, 52, {
    label: `TIMEOUT · ${M ? M.to[team] : 0} LEFT`, size: T.head, disabled: !M || !M.to[team], on: () => {
      if (!play.timeout()) return ui.note('No timeout right now. Wait for your ball or a whistle.');
      play.paused = false;
      ui.replace('timeout');
    },
  });
  p.button('box', 40, 282 + down, 172, 52, { label: 'BOX SCORE', size: T.label, disabled: !M, on: () => ui.push('box') });
  p.button('settings', 228, 282 + down, 172, 52, { label: 'SETTINGS', size: T.label, on: () => ui.push('settings') });
  quitButton(p, s, 40, 364 + down, 360, 52, 'QUIT TO CENTRE COURT', 'REALLY QUIT? PRESS AGAIN', () => { if (!s.sure) s.sure = true; else leave(ui); });
  p.text('Quitting does not count as a result.', 220, 444 + down, T.tiny, C.mute, { align: 'center' });
  ui.onBack = () => resume(ui);
}

export function timeout(ui) {
  const play = ui.app.play, M = play.M, team = play.pick?.team ?? 0, me = play.pick && play.box()[team][play.pick.index];
  const p = board(ui, 'main', 760, 360, { title: 'TIMEOUT', kicker: `${M.to[team]} LEFT · CATCH YOUR BREATH` });
  score(p, play.T, M.score, 100);
  p.text(`${qName(M.q)} ${clockStr(M.clock)}`, 380, 142, T.head, C.paper, { face: 'num', align: 'center' });
  if (me) [['PTS', me.pts], ['REB', me.reb], ['AST', me.ast], ['STL', me.stl], ['BLK', me.blk]].forEach(([k, v], i) => figure(p, 140 + i * 120, 224, v, k));
  p.button('go', 216, 280, 328, 58, { label: 'BACK ON THE FLOOR', style: 'hot', on: () => resume(ui) });
  ui.onBack = () => resume(ui);
}

export function box(ui, s) {
  const play = ui.app.play, teams = teamsOf(ui);
  s.side ??= play.pick?.team ?? 0;
  const p = board(ui, 'main', 760, 440, { title: 'BOX SCORE', back: true });
  teamTabs(p, s, teams, 96);
  boxTable(p, play.box()[s.side], 160, rowOf(ui, s.side));
}

export function quarterBreak(ui, s, props) {
  const teams = teamsOf(ui);
  s.side ??= ui.app.play?.pick?.team ?? 0;
  const left = ui.app.play?.brk?.t;                   // it closes itself: say when
  ui.every = .25;
  const p = board(ui, 'main', 760, 540, { title: props.title, kicker: left > 0 ? `STARTS BY ITSELF IN ${Math.ceil(left)}` : 'THE NEXT ONE STARTS ON ITS OWN' });
  score(p, teams, props.score, 96);
  p.button('go', 322, 104, 116, 66, { label: 'GO', face: 'big', size: 38, style: 'hot', on: () => props.ok() });
  teamTabs(p, s, teams, 196);
  boxTable(p, props.box[s.side], 258, rowOf(ui, s.side));
}

const worth = (l) => l.pts + l.reb * .7 + l.ast * .7 + l.stl + l.blk - l.to;
export function gameover(ui, s, { cfg, result, rep, then, thenProps, again }) {
  const teams = cfg.teams, side = result.side, me = result.me;
  s.side ??= side;
  const p = board(ui, 'main', 760, 552, { title: rep?.champion ? 'CHAMPIONS' : cfg.pick ? (result.won ? 'YOU WIN' : 'TOUGH ONE') : 'FINAL', kicker: cfg.meta.title.toUpperCase(), accent: result.won ? C.hot : C.ink3 });
  score(p, teams, result.score, 94);
  p.text('FINAL', 380, 136, T.head, C.paper, { face: 'big', align: 'center' });
  teamTabs(p, s, teams, 190);
  boxTable(p, result.box[s.side], 242, s.side === side && cfg.pick ? cfg.pick.index : -1);
  if (again) p.button('again', 24, 502, 250, 38, { label: 'REMATCH', size: T.label, on: again });
  p.button('next', again ? 290 : 24, 502, again ? 446 : 712, 38, { label: 'CONTINUE', size: T.label, style: 'hot', on: () => leave(ui, then, thenProps) });

  const all = result.box.flatMap((lines, t) => lines.map((l) => ({ l, t }))), star = all.reduce((a, b) => (worth(b.l) > worth(a.l) ? b : a));
  const l = board(ui, 'left', 320, 400, { title: 'STAR' });
  card(l, 16, 100, 288, 140, teams[star.t].c[0]);
  badge(l, teams[star.t], 104, 110, 112);
  l.text(star.l.name.toUpperCase(), 160, 274, T.title, C.paper, { face: 'big', align: 'center', maxW: 290 });
  [['PTS', star.l.pts], ['REB', star.l.reb], ['AST', star.l.ast]].forEach(([k, v], i) => figure(l, 70 + i * 90, 326, v, k, C.amber, 52));

  if (!me) return;
  const r = board(ui, 'beside', 360, 520, { title: 'YOUR NIGHT' });
  r.circle(82, 160, 116, C.ink2);
  r.circle(82, 160, 116, result.won ? C.amber : C.mute2, { ring: 7, z: .001 });
  r.text(result.grade ?? '—', 82, 160, 62, C.paper, { face: 'big', align: 'center', z: .0015 });
  [['PTS', me.pts], ['REB', me.reb], ['AST', me.ast]].forEach(([k, v], i) => figure(r, 182 + i * 62, 140, v, k, C.paper, 40));
  r.text(`${me.stl} steals · ${me.blk} blocks · ${me.to} turnovers`, 156, 204, T.tiny, C.mute, { maxW: 196 });
  if (!rep) return;
  // what the night was worth
  const gains = (rep.gains ?? []).map((g) => g.type === 'rating' ? [g.label, `${g.from} → ${g.to}`] : g.type === 'level' ? ['Level up', `${g.to} (+${g.sp} SP)`]
    : [{ xp: 'Experience', sp: 'Skill points', fans: 'Fans', trust: 'Coach’s trust' }[g.type] ?? g.type, `${g.n > 0 ? '+' : ''}${g.n}`]);
  [...gains, ...rep.unlocked.map((u) => ['Unlocked', u.name])].slice(0, 6).forEach(([k, v], i) => {
    const y = 236 + i * 38;
    card(r, 16, y, 328, 33);
    r.text(k, 28, y + 17, T.tiny, C.paper, { maxW: 170 });
    r.text(v, 332, y + 17, T.body, C.amber, { face: 'head', align: 'right', maxW: 140 });
  });
  const n = rep.nearly?.[0];
  if (!n) return;
  r.text('SO CLOSE', 20, 476, T.tiny, C.mute, { face: 'head' });
  r.text(n.label, 340, 476, T.tiny, C.paper, { align: 'right', maxW: 230 });
  r.bar(20, 492, 320, 10, n.pct, C.hot, '#100d0a');
}
