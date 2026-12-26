// Controls for the creator lane's option list. Groups on the left, their controls on the right, and the
// middle of the room left free for the character. app.go('creator') puts these up (creator/creator.js).
// Keys are paths ('look.face.jaw'), so `values` is a meta player spec that createPlayer takes as is.
import { C, T } from '../theme.js';
import { board, card, rating } from './chrome.js';
import { OPTIONS, GROUPS, getPath, setPath, POS_NAME, ARCHETYPES, ARCH_FOR, BUILD, defaultKg, createPlayer } from '../data.js';

const SCOUT = 'Scouting';
export function freshSpec() {
  const v = {};
  for (const o of OPTIONS) if (o.def != null) setPath(v, o.key, o.def);
  return Object.assign(v, { name: 'Kai Mercer', pos: 'PG', arch: ARCH_FOR.PG[0], cm: BUILD.PG.cm, kg: defaultKg(BUILD.PG.cm), look: { ...v.look, seed: Math.floor(Math.random() * 1e6) } });
}
const fmt = (o) => (x) => (o.key === 'cm' || o.key === 'kg' || o.key === 'look.age' ? String(Math.round(x)) : o.key === 'look.hl' ? String(+x.toFixed(2)) : o.key === 'look.sock' ? `${Math.round(x * 100)}` : o.min < 0 && x > 0 ? `+${Math.round(x * 100)}` : String(Math.round(x * 100)));
const same = (a, b) => a === b || (typeof a === 'object' && !!a && !!b && a.A === b.A && a.k === b.k);   // colour sets are objects
const kind = (o) => (o.type === 'choice' && o.options[0].color ? 'swatch' : o.type === 'choice' && o.options.length <= 6 ? 'grid' : o.type === 'choice' || o.type === 'preset' ? 'cycle' : o.type);
const height = (o) => ({ swatch: () => 30 + Math.ceil(o.options.length / 6) * 54, grid: () => 30 + Math.ceil(o.options.length / (o.cols ?? 2)) * 48, toggle: () => 68 }[kind(o)]?.() ?? 62);

function control(ui, p, o, y, value, change) {
  const id = `o:${o.key}`, k = kind(o);
  if (k === 'text') {
    p.button(id, 16, y, 368, 52, {
      on: () => ui.push('name', { value, title: o.label.toUpperCase(), max: o.max, onDone: change }),
      draw: (ink, z) => { p.text(o.label, 30, y + 26, T.tiny, C.mute2, { z }); p.text(value, 370, y + 26, T.head, ink, { face: 'head', align: 'right', maxW: 270, z }); },
    });
  } else if (k === 'number') {
    p.stepper(id, 16, y, 368, 56, { label: o.label, value, valueW: 216, on: (d) => change(Math.max(o.min, Math.min(o.max, value + d * o.step))) });
  } else if (k === 'slider') {
    p.slider(id, 16, y, 368, 54, { label: o.label, value, min: o.min, max: o.max, step: o.step, fmt: fmt(o), labelW: 160, valueW: 58, on: change });
  } else if (k === 'toggle') {
    p.toggle(id, 16, y, 368, 62, { label: o.label, value: !!value, on: (on) => change(on ? 1 : 0) });
  } else if (k === 'cycle') {
    const i = Math.max(0, o.options.findIndex((x) => same(x.v, value))), n = o.options.length;
    p.stepper(id, 16, y, 368, 56, { label: o.label, value: o.options[i].label, valueW: 232, on: (d) => change(o.options[(i + d + n) % n].v) });
  } else {
    p.text(o.label.toUpperCase(), 20, y + 12, T.tiny, C.mute, { face: 'head' });
    const cols = k === 'swatch' ? 6 : o.cols ?? 2, step = k === 'swatch' ? 54 : 48, w = (368 - (cols - 1) * 8) / cols;
    o.options.forEach((x, i) => {
      const bx = 16 + (i % cols) * (w + 8), by = y + 28 + Math.floor(i / cols) * step;
      p.button(`${id}:${i}`, bx, by, w, step - 12, {
        style: 'ink', selected: same(x.v, value), on: () => change(x.v), size: T.body, label: k === 'swatch' ? undefined : x.label,
        draw: k === 'swatch' ? (ink, z) => {
          if (!x.color) return p.text(x.label, bx + w / 2, by + (step - 12) / 2, T.tiny, ink, { align: 'center', maxW: w - 6, z });
          p.rect(bx + 7, by + 7, w - 14, step - 26, x.color, { r: 6, z });
          if (x.color2) p.rect(bx + w / 2, by + 7, w / 2 - 7, step - 26, x.color2, { r: 6, z: z + .0002 });
        } : undefined,
      });
    });
  }
}

function scouting(p, v) {
  const pl = createPlayer({ ...v, r: null });
  p.text(`#${v.num} · ${POS_NAME[v.pos]}`, 20, 106, T.label, C.amber, { face: 'head' });
  p.text(`${v.cm} cm · ${v.kg} kg · ${v.hand === 'L' ? 'left' : 'right'} hand`, 20, 134, T.tiny, C.mute);
  card(p, 16, 152, 368, 70);
  p.lines(ARCHETYPES[v.arch][1], 344, T.tiny).slice(0, 2).forEach((line, i) => p.text(line, 28, 175 + i * 24, T.tiny, C.paper));
  [['Three', 'thr'], ['Mid range', 'mid'], ['Inside', 'ins'], ['Handle', 'hnd'], ['Passing', 'pas'], ['Speed', 'spd'], ['Defense', 'pd'], ['Rebound', 'reb']]
    .forEach(([label, k], i) => rating(p, 24, 252 + i * 30, 352, label, pl.r[k]));
  p.text(`Overall ${pl.ovr} on day one. You grow from here.`, 200, 510, T.tiny, C.mute, { align: 'center' });
}

export function creator(ui, s, props) {
  const v = s.values ??= props.values;      // the creator edits this very object
  // restyling a career player: the position and size their skill caps came from stay as they are
  const edit = v.edit;
  const change = (key, value) => {
    const { cm, kg } = v;
    setPath(v, key, value);
    if (key === 'pos') Object.assign(v, { cm: BUILD[value].cm, kg: defaultKg(BUILD[value].cm), arch: ARCH_FOR[value][0] });
    props.onChange(key, value, v);
    if (edit && key === 'view.do') Object.assign(v, { cm, kg });      // randomise rolls a new size too
    ui.redraw();
  };
  const list = props.options.filter((o) => !(edit && ['cm', 'kg', 'pos', 'arch'].includes(o.key)));
  const groups = [...GROUPS.filter((g) => list.some((o) => o.group === g)), ...(edit ? [] : [SCOUT])];
  s.group ??= groups[0];

  const mirror = v.view?.show === 'mirror';
  const l = board(ui, mirror ? 'farL' : 'wingL', 300, 574, { title: 'PLAYER' });
  groups.forEach((g, i) => l.button(`group:${g}`, 16 + (i % 2) * 138, 90 + Math.floor(i / 2) * 44, 130, 38, { label: g.toUpperCase(), size: T.body, r: 7, style: 'ink', selected: g === s.group, sound: 'ui_move', on: () => { s.group = g; s.page = 0; } }));
  // the studio stays in reach on every tab
  const studio = (id, col, row, label, on, selected) => l.button(id, 16 + col * 138, 382 + row * 56, 130, 48, { label, size: T.body, selected, on });
  studio('roll', 0, 0, 'RANDOMISE', () => change('view.do', 'roll'));
  studio('undo', 1, 0, 'UNDO', () => change('view.do', 'undo'));
  for (const [col, show] of ['before', 'mirror'].entries()) {
    const on = v.view?.show === show;
    studio(show, col, 1, show.toUpperCase(), () => change('view.show', on ? 'live' : show), on);
  }
  // out of the locker room without a player: back to the career that sent you in
  const cancel = async () => { await ui.app.go('title'); ui.open('career'); };
  l.button('done', 16, 514, 168, 48, { label: 'DONE', style: 'hot', on: () => props.onDone() });
  l.button('cancel', 196, 514, 88, 48, { label: 'BACK', size: T.label, style: 'ink', sound: 'ui_back', on: cancel });
  ui.onBack = mirror ? () => change('view.show', 'live') : cancel;       // B steps out of the mirror first

  const r = board(ui, mirror ? 'farR' : 'wingR', 400, 574, { title: s.group.toUpperCase() });
  if (s.group === SCOUT) return scouting(r, v);
  const pages = [[]];
  let used = 0;
  for (const o of list.filter((x) => x.group === s.group)) {
    if (used + height(o) > 410 && used) { pages.push([]); used = 0; }
    pages.at(-1).push(o); used += height(o);
  }
  s.page = Math.min(s.page ?? 0, pages.length - 1);
  let y = 92;
  for (const o of pages[s.page]) {
    control(ui, r, o, y, getPath(v, o.key), (value) => change(o.key, value));
    y += height(o);
  }
  if (pages.length < 2) return;
  const turn = (d) => { s.page = (s.page + d + pages.length) % pages.length; ui.redraw(); };
  ui.onStick = turn;
  r.button('more', 110, 514, 180, 44, { label: `MORE ${s.page + 1}/${pages.length}`, size: T.body, sound: 'ui_move', on: () => turn(1) });
}

// a keyboard for names
const title = (t) => t.toLowerCase().replace(/(^|[\s'.-])\p{L}/gu, (m) => m.toUpperCase());
export function name(ui, s, props) {
  s.text ??= String(props.value ?? '').toUpperCase();
  const max = props.max ?? 16;
  const p = board(ui, 'main', 760, 470, { title: props.title ?? 'NAME', back: true });
  card(p, 24, 98, 712, 62, C.paper);
  const w = p.text(s.text, 44, 130, T.title, C.ink, { face: 'big', maxW: 600 });
  p.motion('caret', 52 + w, 130, (t, a) => { a.alpha = (t * 2) % 2 < 1 ? 1 : 0; });
  p.rect(50 + w, 112, 4, 36, C.hot, { z: .001 });
  p.unslot();
  p.text(`${s.text.length}/${max}`, 716, 130, T.tiny, C.mute2, { align: 'right' });
  p.keyboard('kb', 24, 176, 712, {
    onKey: (k) => { if (s.text.length < max && !(k === ' ' && (!s.text || s.text.endsWith(' ')))) s.text += k; },
    onDelete: () => { s.text = s.text.slice(0, -1); },
    onDone: () => { const out = title(s.text.trim()); if (!out) return; ui.back(); props.onDone(out); },
  });
}
