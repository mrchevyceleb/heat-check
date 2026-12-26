import { C, T } from '../theme.js';
import { board, card, sliderList, drill } from './chrome.js';
import { leave } from './match.js';
import { shotNote } from './practice.js';
import { settings as read, set, apply, store, PRESETS, PRESET_INFO, fill, presetOf } from '../data.js';
import { exportSave, pickSave } from '../savefile.js';

const TABS = [['comfort', 'COMFORT'], ['body', 'BODY'], ['audio', 'AUDIO'], ['assists', 'ASSISTS'], ['display', 'DISPLAY'], ['save', 'SAVE']];
const choice = (p, label, key, y, items, x = 24, w = 712) => {
  p.text(label, x + 4, y, T.tiny, C.mute, { face: 'head', track: .05 });
  p.tabs(key, x, y + 14, w, 46, items, read()[key], (v) => set(key, v), { size: T.body });
};
const toggle = (p, key, label, note, y) => p.toggle(key, 24, y, 712, 60, { label, note, value: read()[key], on: (v) => set(key, v) });

const BODY = {
  comfort(ui, p) {
    choice(p, 'TURNING', 'turn', 166, [['snap', 'SNAP'], ['smooth', 'SMOOTH'], ['off', 'OFF · TURN YOURSELF']]);
    choice(p, 'SNAP ANGLE', 'snap', 248, [[30, '30°'], [45, '45°'], [60, '60°']], 24, 348);
    choice(p, 'MENU DISTANCE', 'menuDistance', 248, [[.86, 'CLOSE'], [1, 'NORMAL'], [1.2, 'FAR']], 388, 348);
    toggle(p, 'tunnel', 'Comfort tunnel', 'Narrows your view while the stick moves you', 332);
    toggle(p, 'seated', 'Seated play', 'Sit down. Your player still stands tall', 400);
  },
  body(ui, p) {
    choice(p, 'SHOOTING HAND', 'hand', 166, [['L', 'LEFT'], ['R', 'RIGHT']], 24, 348);
    choice(p, 'WRIST SCOREBOARD', 'wrist', 166, [['left', 'LEFT WRIST'], ['right', 'RIGHT WRIST']], 388, 348);
    choice(p, 'EYE HEIGHT IN THE GAME', 'height', 252, [['own', 'MY OWN HEIGHT'], ['character', 'MY PLAYER’S HEIGHT']]);
    const stand = ui.app.tracker?.head.stand;
    card(p, 24, 348, 712, 76);
    p.text('STANDING EYE HEIGHT', 40, 372, T.tiny, C.mute);
    p.text(stand ? `${stand.toFixed(2)} m` : 'Not measured', 40, 402, T.head, C.paper, { face: 'head' });
    p.button('height', 520, 360, 200, 48, { label: 'MEASURE', size: T.label, style: 'amber', on: () => ui.push('height') });
    p.button('howto', 24, 440, 348, 40, { label: 'REPLAY THE TUTORIAL', size: T.body, style: 'ink', on: () => ui.push('tutorial') });
    const home = ui.app.modeName === 'title';         // the drill would end a game in progress
    p.button('recal', 388, 440, 348, 40, { label: home ? 'RECALIBRATE SHOT' : 'RECALIBRATE AT CENTRE COURT', size: T.body, style: 'amber', disabled: !home,
      on: () => drill(ui, 'calibrate', (score) => { const note = shotNote(ui, score); leave(ui, 'settings', { tab: 'body' }).then(() => ui.note(note)); }) });
  },
  audio(ui, p) {
    [['master', 'Everything'], ['crowd', 'Crowd'], ['sfx', 'Ball, shoes and rim'], ['voice', 'Voices and PA'], ['music', 'Music']].forEach(([key, label], i) =>
      p.slider(`vol:${key}`, 24, 166 + i * 62, 712, 54, { label, value: read()[key], min: 0, max: 1, step: .05, fmt: (v) => `${Math.round(v * 100)}%`, on: (v) => set(key, v) }));
  },
  assists(ui, p, s) {
    const st = read(), values = fill(st.sliders ?? st.preset ?? 'pro'), preset = presetOf(values);
    p.text('DIFFICULTY', 28, 164, T.tiny, C.mute);
    Object.keys(PRESETS).forEach((k, i) => p.button(`pre:${k}`, 24 + i * 120, 178, 112, 44, {
      label: PRESET_INFO[k][0].toUpperCase(), size: T.body, style: 'ink', selected: preset === k,
      on: () => { set('sliders', fill(k)); set('preset', k); },
    }));
    sliderList(ui, p, s, 'assist', values, 24, 232, 712, (k, v) => { values[k] = v; set('sliders', values); set('preset', presetOf(values)); });
    card(p, 24, 456, 712, 54);
    p.text('CAREER MINUTES', 40, 473, T.tiny, C.paper, { face: 'head', track: .05 });
    p.text('My role sits a rookie for some quarters.', 40, 495, T.tiny, C.mute, { maxW: 380 });
    p.tabs('minutes', 432, 462, 298, 40, [['full', 'FULL GAME'], ['role', 'MY ROLE']], st.minutes, (v) => set('minutes', v), { size: T.body });
  },
  save(ui, p) {
    const away = ui.app.modeName !== 'title';
    card(p, 24, 166, 712, 116);
    p.text('BACK UP YOUR CAREER', 40, 196, T.head, C.paper, { face: 'big' });
    p.text('Careers, cups, unlocks and settings, in one small file.', 40, 230, T.body, C.mute, { maxW: 680 });
    p.text(store().ok ? 'Your progress lives in this browser. A backup moves it to another.' : 'This browser is not keeping your progress. Export it before you leave.', 40, 260, T.tiny, store().ok ? C.mute : C.amber, { maxW: 680 });
    p.button('export', 24, 304, 350, 82, { label: 'EXPORT SAVE', sub: 'Downloads a file', face: 'big', size: 32, subSize: T.body, style: 'amber', on: () => exportSave().then((copied) => ui.note(copied ? 'Saved to Downloads and copied' : 'Saved to your Downloads folder')) });
    p.button('import', 386, 304, 350, 82, { label: 'IMPORT SAVE', sub: away ? 'At centre court only' : 'Steps out of VR to pick it', face: 'big', size: 32, subSize: T.body, disabled: away, on: () => pickSave(ui) });
  },
  display(ui, p) {
    choice(p, 'PICTURE', 'quality', 166, [['high', 'SHARPEST'], ['low', 'SMOOTHEST']]);
    toggle(p, 'shotCard', 'Shot arc card', 'In practice: arc, spin, depth and line', 246);
    toggle(p, 'openCue', 'Wide-open cue', 'A nudge over the rim when nobody is near', 312);
    toggle(p, 'calls', 'Referee calls', 'Fouls and violations in big letters', 378);
    toggle(p, 'cues', 'Floor guides', 'Where to stand and who to guard', 444);
  },
};

// the confirm between picking a backup and losing what is here
export function importsave(ui, s, { theirs }) {
  const p = board(ui, 'main', 760, 436, { title: 'LOAD THIS SAVE?' });
  [['ON THIS HEADSET', store().data], ['IN THE FILE', theirs]].forEach(([head, d], col) => {
    const x = 24 + col * 362, cups = Object.values(d.tourney.won).reduce((a, b) => a + b, 0);
    card(p, x, 96, 350, 208, col ? '#3a2a14' : C.ink2);
    p.text(head, x + 16, 122, T.label, col ? C.amber : C.paper, { face: 'big' });
    d.careers.forEach((c, i) => {
      p.text(c ? c.player.name : 'Empty slot', x + 16, 160 + i * 38, T.body, c ? C.paper : C.mute, { maxW: 196 });
      if (c) p.text(`${c.player.pos} ${c.player.ovr} · S${c.season}`, x + 334, 160 + i * 38, T.body, C.mute, { face: 'head', align: 'right' });
    });
    p.text(`${cups} cups won`, x + 16, 280, T.tiny, C.mute);
  });
  p.text('Loading the file replaces everything on the left.', 380, 330, T.body, C.amber, { align: 'center' });
  const back = () => ui.open('settings', { tab: 'save' });
  p.button('keep', 24, 354, 350, 62, { label: 'KEEP WHAT I HAVE', size: T.head, on: back });
  p.button('replace', 386, 354, 350, 62, { label: 'REPLACE MY SAVE', size: T.head, style: 'hot', on: () => { store().write(theirs); apply(); back(); ui.note('Save loaded'); } });
  ui.onBack = back;
}

export function settings(ui, s, props) {
  s.tab ??= props.tab ?? 'comfort';
  const p = board(ui, 'main', 760, 516, { title: 'SETTINGS', back: true });
  p.tabs('tab', 24, 94, 712, 46, TABS, s.tab, (v) => { s.tab = v; s.page = 0; }, { size: T.body });
  BODY[s.tab](ui, p, s);
}
