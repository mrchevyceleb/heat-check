// The drill list, and the card that comes up when a drill ends.
import { C, T } from '../theme.js';
import { board, drill } from './chrome.js';
import { leave } from './match.js';
import { DRILLS, store, calibrated } from '../data.js';
import { EXTRAS, GAMES } from '../../game/practice.js';

const SETS = { open: EXTRAS, games: GAMES, drills: DRILLS };
const ICON = {
  twos: 'people', threes: 'people', fours: 'people', free: 'ball', calibrate: 'hand', dunk: 'trophy', post: 'people', onevone: 'people', closeout: 'cone', rebound: 'ball', scrimmage: 'trophy',
  spot3: 'star', mid: 'ball', ft: 'ball', finish: 'trophy', handles: 'hand', pass: 'people', lockdown: 'cone', vertical: 'head',
};
const key = (d) => `drill:${d.id}`;
// a calibration cut short is not a learnt shot
export const learnt = (ui, score) => score === 100 || !!ui.app.play?.user?.calibrated;
export const shotNote = (ui, score) => learnt(ui, score) ? 'Shot learnt' : 'Not learnt yet. Good throws are kept';

// play it, keep the best, show the card
function run(ui, d, tab) {
  drill(ui, d.id, (score) => {
    const best = store().data.rewards.best, prev = best[key(d)], fresh = score > (prev ?? 0);   // nothing scored is no best
    if (fresh) { best[key(d)] = score; store().write(); }
    ui.open('drillscore', { d, tab, score, prev, fresh, done: learnt(ui, score) });
  });
}

export function practice(ui, s, props) {
  s.tab ??= props.tab ?? 'open';
  const p = board(ui, 'main', 760, 460, { title: 'PRACTICE', kicker: 'BEAT YOUR BEST', back: true }), best = store().data.rewards.best;
  p.tabs('set', 24, 92, 712, 46, [['open', 'OPEN GYM'], ['games', 'SMALL GAMES'], ['drills', 'CAREER DRILLS']], s.tab, (v) => { s.tab = v; }, { size: T.body });
  // three small games get a whole row each
  const wide = s.tab === 'games', w = wide ? 712 : 350, h = wide ? 84 : 64;
  SETS[s.tab].forEach((d, i) => {
    const x = !wide && i % 2 ? 386 : 24, y = 150 + (wide ? i * 100 : Math.floor(i / 2) * 76), mine = best[key(d)];
    // shootaround never ends, and calibration is done or not
    const done = d.id === 'calibrate' ? calibrated() : mine !== undefined;
    const mark = d.id === 'free' ? '' : !done ? '—' : d.id === 'calibrate' ? 'DONE' : String(mine);
    p.button(key(d), x, y, w, h, {
      on: () => run(ui, d, s.tab), draw: (ink, z) => {
        p.image('icon:' + ICON[d.id], x + 8, y + h / 2 - 24, 48, 48, { color: C.ink, z });
        p.text(d.name, x + 64, y + h / 2 - 11, wide ? T.head : T.label, ink, { face: 'head', z, maxW: w - 136 });
        p.text(d.hint, x + 64, y + h / 2 + 15, wide ? T.body : T.tiny, C.mute2, { z, maxW: w - 76 });
        p.text(mark, x + w - 12, y + h / 2 - 11, T.head, done ? C.hotDeep : C.mute2, { face: 'num', align: 'right', z });
      },
    });
  });
}

// Offered on the way to a first game. `from` is the menu to come back to when the game is not started from here.
export function shotcheck(ui, s, { go, from }) {
  const p = board(ui, 'main', 760, 440, { title: 'ONE QUICK THING', back: true });
  p.image('icon:hand', 36, 122, 140, 140, { color: C.amber });
  p.text('TEACH THE GAME YOUR SHOT', 200, 128, T.title, C.paper, { face: 'big', maxW: 530 });
  p.para('Everyone lets go differently. Shoot 8 to 12 free throws and your shots will go where you aim.', 200, 178, 520, T.label, C.paper);
  p.text('Stop any time with PAUSE. Redo it in Settings.', 200, 256, T.body, C.mute);
  p.button('learn', 24, 296, 376, 116, { label: 'CALIBRATE MY SHOT', sub: 'Then straight to your game', face: 'big', size: 40, subSize: T.body, style: 'hot', on: () => {
    const then = from ? () => leave(ui, from).then(go) : go;
    drill(ui, 'calibrate', (score) => { ui.pregame = null; ui.note(shotNote(ui, score)); then(); });
    ui.pregame = then;                               // the pause menu offers a way past
  } });
  p.button('skip', 416, 296, 320, 116, { label: 'GO TO THE GAME', sub: 'Skip this', face: 'big', size: 40, subSize: T.body, style: 'amber', on: () => { ui.back(); go(); } });
}

const WORD = (v) => v >= 95 ? 'ELITE' : v >= 75 ? 'GREAT WORK' : v >= 50 ? 'SOLID' : v >= 25 ? 'GETTING THERE' : 'KEEP SHOOTING';
export function drillscore(ui, s, { d, tab, score, prev, fresh, done }) {
  const p = board(ui, 'main', 560, 450, { title: d.name.toUpperCase() });
  if (d.id === 'calibrate') {
    p.text(done ? 'SHOT LEARNT' : 'NOT LEARNT YET', 280, 176, T.hero, done ? C.ok : C.amber, { face: 'big', align: 'center', maxW: 520 });
    p.para(done ? 'Your shots now fly from your own release. Run it again any time it feels off.' : 'Your good throws are kept. Run it again and it carries on from there.', 50, 250, 460, T.body, C.paper, { align: 'center' });
  } else {
    p.text(score, 280, 166, 118, C.paper, { face: 'num', align: 'center' });
    p.text(WORD(score), 280, 244, T.head, C.amber, { face: 'big', align: 'center' });
    // 50 is an ordinary player, 100 an excellent one
    p.bar(60, 270, 440, 14, score / 100, score >= 50 ? C.ok : C.amber, '#100d0a');
    p.rect(279, 264, 3, 26, C.paper, { z: .002 });
    p.text('ORDINARY', 280, 306, T.tiny, C.mute, { align: 'center' });
    p.text('100', 500, 306, T.tiny, C.mute, { face: 'num', align: 'right' });
    if (fresh) p.pill(prev === undefined ? 'FIRST SCORE SAVED' : `NEW PERSONAL BEST · WAS ${prev}`, 280, 344, { align: 'center', bg: C.ok, color: C.ink });
    else if (prev !== undefined) p.text(`Your best is ${prev}`, 280, 344, T.label, C.mute, { face: 'head', align: 'center' });
  }
  p.button('again', 24, 374, 164, 58, { label: 'AGAIN', face: 'big', size: 30, style: 'hot', on: () => run(ui, d, tab) });
  p.button('drills', 198, 374, 164, 58, { label: 'ALL DRILLS', size: T.label, on: () => ui.open('practice', { tab }) });
  p.button('home', 372, 374, 164, 58, { label: 'CENTRE COURT', size: T.label, style: 'ink', on: () => leave(ui) });
  ui.onBack = () => ui.open('practice', { tab });
}
