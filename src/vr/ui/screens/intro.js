// First run, height setup and short tutorial cards with moving diagrams.
import { C, T } from '../theme.js';
import { board, card } from './chrome.js';
import { settings, set } from '../data.js';

function measure(ui, p, y, done) {
  const eye = ui.app.tracker?.head.p.y;
  ui.every = .2;                                        // the readout follows your head
  card(p, 200, y, 360, 96);
  p.text('YOUR EYES ARE AT', 380, y + 24, T.tiny, C.mute, { align: 'center' });
  p.text(eye ? `${eye.toFixed(2)} m` : '—', 380, y + 64, 50, C.amber, { face: 'num', align: 'center' });
  p.button('measure', 216, y + 120, 328, 66, { label: 'THAT’S ME', face: 'big', size: 34, style: 'hot', on: () => { ui.app.tracker?.calibrate(); done(); } });
}

export function height(ui) {
  const p = board(ui, 'main', 760, 420, { title: 'YOUR HEIGHT', back: true });
  p.para(settings().seated ? 'Sit the way you will play and look straight ahead.' : 'Stand tall and look straight ahead.', 80, 118, 600, T.label, C.paper, { align: 'center' });
  measure(ui, p, 160, () => { ui.note('Height saved'); ui.back(); });
}

export function firstrun(ui, s) {
  s.step ??= 0;
  const st = settings(), next = () => { s.step++; };
  const p = board(ui, 'main', 760, 440, { title: ['BEFORE TIP-OFF', 'SET YOUR HEIGHT', 'MAKE IT YOURS'][s.step], kicker: `${s.step + 1} OF 3` });
  // the way in can be cut short from its first second, and is never shown again
  p.button('gogame', 508, 16, 236, 52, { label: 'GO TO THE GAME', size: T.label, style: 'amber', on: () => { set('introDone', true); ui.open('title'); } });
  if (s.step === 0) {
    [['Clear a space about 2 metres square, or sit down.', 'people'], ['You will move fast. Watch for real walls and furniture.', 'cone'], ['Feeling queasy? Stop, take the headset off and rest.', 'head'], ['Wear the wrist straps if you use controllers.', 'hand']].forEach(([text, icon], i) => {
      const y = 108 + i * 56;
      card(p, 24, y, 712, 48);
      p.image('icon:' + icon, 34, y + 4, 40, 40, { color: C.amber });
      p.text(text, 88, y + 24, T.body, C.paper, { maxW: 636 });
    });
    p.button('stand', 24, 350, 348, 66, { label: 'I’LL STAND', face: 'big', size: 34, style: 'hot', on: () => { set('seated', false); next(); } });
    p.button('sit', 388, 350, 348, 66, { label: 'I’LL SIT', face: 'big', size: 34, on: () => { set('seated', true); next(); } });
  } else if (s.step === 1) {
    p.para(st.seated ? 'Sit the way you will play and look straight ahead.' : 'Stand tall and look straight ahead.', 80, 126, 600, T.label, C.paper, { align: 'center' });
    measure(ui, p, 170, next);
  } else {
    p.text('SHOOTING HAND', 28, 116, T.tiny, C.mute);
    p.tabs('hand', 24, 130, 712, 56, [['L', 'LEFT'], ['R', 'RIGHT']], st.hand, (v) => set('hand', v));
    p.text('TURNING', 28, 220, T.tiny, C.mute);
    p.tabs('turn', 24, 234, 712, 56, [['snap', 'SNAP · EASIEST'], ['smooth', 'SMOOTH'], ['off', 'I TURN MYSELF']], st.turn, (v) => set('turn', v));
    p.button('done', 216, 340, 328, 68, {
      label: 'SHOW ME', face: 'big', size: 36, style: 'hot',
      on: () => ui.replace('tutorial', { done: () => { set('introDone', true); ui.open('title'); } }),
    });
  }
}

// ---- tutorial diagrams: everything that moves is a slot with its own little path
export const ball = (p, x, y, d) => { p.circle(x, y, d, '#e06a1f', { z: .002 }); p.image('icon:ball', x - d * .68, y - d * .68, d * 1.36, d * 1.36, { color: '#3a1503', z: .0025 }); };
const hand = (p, x, y, d) => p.image('icon:hand', x - d / 2, y - d / 2, d, d, { color: C.paper, z: .003 });
const moving = (p, id, x, y, fn, draw) => { p.motion(id, x, y, fn); draw(); p.unslot(); };
const floor = (p) => p.rect(40, 352, 660, 5, C.amber, { z: .001 });
const hoop = (p, x, y) => {
  p.rect(x + 34, y - 74, 9, 96, C.paper, { z: .001 }); p.rect(x - 40, y, 76, 8, C.hot, { r: 4, z: .0015 });
  for (let i = 0; i < 5; i++) p.rect(x - 34 + i * 16, y + 8, 3, 42, C.mute, { z: .001, skew: (i - 2) * -.14 });
};
const CARDS = [
  { name: 'DRIBBLE', lines: ['Push down or run with open hands—no button needed. Bring your other hand in or sweep across to switch hands.', 'Squeeze trigger or grip to gather the ball for a shot or pass.'], art(p) {
    floor(p);
    moving(p, 'dh', 370, 190, (t, a) => { a.dy = -Math.max(0, Math.sin(t * 7)) * .024; }, () => hand(p, 370, 190, 100));
    moving(p, 'db', 370, 320, (t, a) => { a.dy = Math.abs(Math.cos(t * 3.5)) * .072; }, () => ball(p, 370, 320, 62));
  } },
  { name: 'SHOOT', lines: ['Lift the ball, push UP at the rim and release Trigger or Grip at the top (or flick up open-handed).', 'Quick fallback: hold B until you feel a tap, then let go.'], art(p) {
    floor(p); hoop(p, 604, 210);
    hand(p, 136, 306, 92);
    moving(p, 'sb', 164, 274, (t, a) => { const u = Math.min(1, (t * .6) % 1.3); a.dx = u * .44; a.dy = Math.sin(u * Math.PI) * .09 + u * .064 - Math.max(0, (t * .6) % 1.3 - 1) * .3; }, () => ball(p, 164, 274, 54));
  } },
  { name: 'PASS', lines: ['Push the ball at a team mate and let go. At the floor, it bounces.', 'Want it yourself? Get open and raise a hand.'], art(p) {
    floor(p);
    for (const x of [110, 630]) p.image('icon:head', x - 70, 208, 140, 140, { color: C.mute });
    moving(p, 'pb', 180, 276, (t, a) => { const u = .5 - .5 * Math.cos(t * 2.4); a.dx = u * .38; a.dy = Math.sin(u * Math.PI) * .03; }, () => ball(p, 180, 276, 54));
  } },
  { name: 'DEFEND', lines: ['Hands up to contest. Swat at the top to block.', 'Stay between your man and the rim, and swipe at a loose dribble to steal.'], art(p) {
    floor(p);
    ball(p, 520, 240, 54); p.image('icon:head', 450, 224, 140, 140, { color: C.mute });
    moving(p, 'h1', 250, 250, (t, a) => { a.dy = (Math.sin(t * 4) * .5 + .5) * .06; }, () => hand(p, 250, 250, 104));
    moving(p, 'h2', 350, 250, (t, a) => { a.dy = (Math.sin(t * 4 + Math.PI) * .5 + .5) * .06; }, () => hand(p, 350, 250, 104));
  } },
  { name: 'MOVE', lines: ['Left stick runs, right stick turns. Real steps count too.', 'Jump for real, or crouch to get low on defence.'], art(p) {
    for (const [x, id, fn] of [[240, 'st1', (t, a) => { a.dx = Math.cos(t * 2) * .024; a.dy = Math.sin(t * 2) * .024; }], [500, 'st2', (t, a) => { a.dx = Math.sin(t * 2.6) * .03; }]]) {
      p.circle(x, 268, 160, C.ink3, { z: .001 }); p.circle(x, 268, 164, C.mute, { z: .0012, ring: 4 });
      moving(p, id, x, 268, fn, () => { p.circle(x, 268, 74, C.paper, { z: .002 }); p.circle(x, 268, 30, C.hot, { z: .0025 }); });
    }
  } },
  { name: 'YOUR WRIST', lines: ['Click the right stick any time to pause, or raise your wrist like checking a watch.', 'Tap PAUSE or TIMEOUT on it with your other hand.'], art(p) {
    p.rect(232, 214, 276, 112, C.ink, { r: 26, z: .001 }); p.rect(232, 214, 276, 112, C.amber, { r: 26, ring: 4, z: .0012 });
    p.text('42  ·  38', 370, 252, 52, C.paper, { face: 'num', align: 'center', z: .002 });
    p.text('2ND  1:24', 370, 298, T.label, C.amber, { face: 'head', align: 'center', z: .002 });
    moving(p, 'tap', 570, 330, (t, a) => { const u = Math.max(0, Math.sin(t * 3)); a.dx = -u * .06; a.dy = u * .03; }, () => hand(p, 570, 330, 96));
  } },
];

export function tutorial(ui, s, props) {
  s.i ??= 0;
  const c = CARDS[s.i], last = s.i === CARDS.length - 1, done = () => (props.done ? props.done() : ui.back());
  const p = board(ui, 'main', 740, 488, { title: c.name, kicker: `CARD ${s.i + 1} OF ${CARDS.length}` });
  const first = !!props.done;                            // on the way in the words matter; asked for again, a SKIP does
  p.button('skip', first ? 488 : 604, 16, first ? 236 : 116, 52, { label: first ? 'GO TO THE GAME' : 'SKIP', size: T.label, style: first ? 'amber' : 'ink', on: done });
  c.lines.forEach((line, i) => p.text(line, 370, 108 + i * 28, T.body, i ? C.mute : C.paper, { align: 'center', maxW: 690 }));
  card(p, 24, 156, 692, 232, '#211c16');
  c.art(p);
  p.button('prev', 24, 408, 180, 58, { label: 'PREVIOUS', size: T.label, style: 'ink', disabled: !s.i, sound: 'ui_move', on: () => { s.i--; } });
  CARDS.forEach((_, i) => p.circle(302 + i * 27, 437, 14, i === s.i ? C.hot : C.mute2, { z: .001 }));
  p.button('next', 536, 408, 180, 58, { label: last ? 'LET’S PLAY' : 'NEXT', size: T.head, style: 'hot', on: () => (last ? done() : s.i++) });
  ui.onBack = done;
}
