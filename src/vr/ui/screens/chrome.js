// Shared broadcast chrome: slanted headers, cards, badges, rating rows, the half-court map, slider
// pages and the way every screen starts a game.
import { C, T } from '../theme.js';
import { SLIDERS, settings, set, calibrated } from '../data.js';

export function board(ui, slot, w, h, { title, kicker, back, accent = C.hot } = {}) {
  const p = ui.panel(slot, w, h);
  p.rect(8, 16, w - 8, h - 4, C.black, { r: 26, a: .5, soft: 16, z: -.006 });
  p.rect(0, 0, w, h, C.ink, { r: 20, z: -.002 });
  p.rect(0, 0, w, h, C.paper, { r: 20, ring: 2.5, a: .2, z: -.0015 });
  if (title) {
    const room = w - (back ? 190 : 50), tw = Math.min(room, p.measure(title, T.title, 'big') + 70);
    p.rect(-10, 12, tw, 62, accent, { skew: .22, z: -.001 });
    p.rect(-10, 74, tw - 8, 7, C.amber, { skew: .22, z: -.001 });
    p.text(title, 26, 44, T.title, C.white, { face: 'big', maxW: tw - 50 });
    if (kicker && room - tw > 90) p.text(kicker, tw + 14, 50, T.tiny, C.mute, { face: 'head', maxW: room - tw - 6 });
  }
  if (back) {
    const on = typeof back === 'function' ? back : () => ui.back();
    p.button('back', w - 146, 16, 130, 52, { label: 'BACK', style: 'ink', size: T.label, sound: 'ui_back', on });
    ui.onBack = on;
  }
  return p;
}
export const card = (p, x, y, w, h, color = C.ink2, o) => p.rect(x, y, w, h, color, { r: 12, z: .0004, ...o });

// a big number over (or under) a small caption
export function figure(p, x, y, value, caption, color = C.paper, size = 42) {
  p.text(value, x, y, size, color, { face: 'num', align: 'center', z: .0015 });
  p.text(caption, x, y + size * .66, T.tiny, C.mute, { align: 'center', z: .0015 });
}
export function badge(p, t, x, y, d) {
  p.rect(x, y, d, d, t.c[0], { r: d * .2, z: .0008 });
  p.rect(x, y, d, d, C.paper, { r: d * .2, ring: 1.6, a: .4, z: .001 });
  p.image('mark:' + t.id, x, y, d, d, { z: .0012 });
}
export function rating(p, x, y, w, label, v) {
  p.text(label, x, y, T.tiny, C.mute);
  p.bar(x + 92, y - 5, w - 138, 10, (v - 25) / 74, v >= 88 ? C.ok : v >= 74 ? C.amber : C.paper2, '#100d0a');
  p.text(v, x + w, y, T.label, C.paper, { face: 'num', align: 'right' });
}

// Half court from above, basket at the top, and where each position lives.
const SPOTS = { PG: [.5, .83], SG: [.17, .64], SF: [.84, .52], PF: [.29, .34], C: [.66, .25] };
export function courtMap(p, x, y, w, h, pos) {
  card(p, x, y, w, h, '#8a5c34', { r: 8 });
  const line = (lx, ly, lw, lh) => p.rect(lx, ly, lw, lh, C.paper, { z: .001, a: .8 });
  const kw = w * .34, kh = h * .44, kx = x + (w - kw) / 2;
  p.rect(kx, y + 6, kw, kh, '#6e2f17', { z: .0008 });
  line(x + 6, y + 6, w - 12, 2.4); line(x + 6, y + h - 8, w - 12, 2.4); line(x + 6, y + 6, 2.4, h - 12); line(x + w - 8.4, y + 6, 2.4, h - 12);
  line(kx, y + 6, 2.4, kh); line(kx + kw - 2.4, y + 6, 2.4, kh); line(kx, y + 4 + kh, kw, 2.4);
  for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; p.circle(x + w / 2 - Math.cos(a) * w * .43, y + h * .13 + Math.sin(a) * h * .6, 3.4, C.paper, { z: .001 }); }
  p.circle(x + w / 2, y + h * .12, 13, C.hot, { z: .0012, ring: 3 });
  for (const k in SPOTS) {
    const on = k === pos, cx = x + SPOTS[k][0] * w, cy = y + SPOTS[k][1] * h, d = on ? 40 : 30;
    if (on) p.circle(cx, cy, d + 10, C.amber, { z: .0014, ring: 3 });
    p.circle(cx, cy, d, on ? C.hot : C.ink, { z: .0016 });
    p.text(k, cx, cy, T.tiny, C.white, { face: 'head', align: 'center', z: .0018 });
  }
}

export const sliderText = (s, v) => s.group === 'cpu' ? String(v) : s.key === 'speed' ? `${v.toFixed(2)}×` : `${Math.round(v * 100)}%`;
// Four sliders at a time with paging (buttons or thumbstick); the hint follows the last one touched.
export function sliderList(ui, p, s, group, values, x, y, w, on) {
  const list = SLIDERS.filter((d) => d.group === group && d.key !== 'qmin'), pages = Math.ceil(list.length / 4);
  s.page = Math.min(s.page ?? 0, pages - 1);
  const turn = (d) => { s.page = (s.page + d + pages) % pages; ui.redraw(); };
  list.slice(s.page * 4, s.page * 4 + 4).forEach((d, i) => p.slider(`sl:${d.key}`, x, y + i * 48, w, 42, {
    label: d.label, value: values[d.key], min: d.min, max: d.max, step: d.step, fmt: (v) => sliderText(d, v), labelW: w * .36,
    on: (v) => { s.hint = d.key; on(d.key, v); },
  }));
  p.text(list.find((d) => d.key === s.hint)?.hint ?? 'Drag a slider, or pull it with the ray.', x + 4, y + 200, T.tiny, C.mute, { maxW: pages > 1 ? w - 176 : w });
  if (pages < 2) return;
  ui.onStick = turn;
  p.text(`${s.page + 1}/${pages}`, x + w - 74, y + 203, T.label, C.paper, { face: 'num', align: 'center' });
  for (const [d, px, dir] of [[-1, x + w - 148, 'left'], [1, x + w - 46, 'right']])
    p.button(`page:${d}`, px, y + 188, 46, 30, { sound: 'ui_move', on: () => turn(d), draw: (ink, z) => p.tri(px + 23, y + 203, 14, 16, dir, ink, { z }) });
}

// A shot nobody has measured can miss every time, so offer to learn it once, before the first game.
export function readyArm(ui, go, from) {
  if (calibrated() || settings().armAsked || !ui.app.modes?.practice) return go();
  set('armAsked', true);                               // once, however you leave the card
  ui.push('shotcheck', { go, from });
}
// Every game starts the same way: a loading card while the arena builds, then the menus get out of the way.
export const launch = (ui, config, onOver) => readyArm(ui, () => tipOff(ui, config, onOver));
async function tipOff(ui, config, onOver) {
  ui.open('loading', { cfg: config });
  await ui.app.go('match', { ...config, onOver });   // go() leaves the title first and logs what fails
  if (ui.app.play) {
    if (!ui.app.lanes?.Seat) ui.app.spectate?.();   // no body to live in yet: watch from the sideline
    ui.close();
  } else {
    await ui.app.go('title');
    ui.note('That game could not start\nCheck your connection and try again');
  }
}
export async function drill(ui, id, onDone) {
  if (!ui.app.modes?.practice) return ui.note('Drills are not ready yet');
  ui.pregame = null;
  ui.open('loading', { drill: id });
  await ui.app.go('practice', { drill: id, onDone });
  if (ui.app.play) return ui.close();
  await ui.app.go('title');
  ui.note('That drill could not start\nCheck your connection and try again');
}
