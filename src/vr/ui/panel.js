// A panel is one instanced draw call: rounded boxes, SDF glyphs, pictures and arrows. Widgets write
// their instances once when the screen changes; hover, press and knob motion are per-slot uniforms, so
// nothing is rebuilt or allocated while a button animates.
import * as THREE from 'three';
import { C, LIFT, T } from './theme.js';

const SLOTS = 72, STRIDE = 24;
const VERT = /* glsl */`
attribute vec4 aA, aB, aC, aD, aE, aF;   // x y z skew | w h radius kind | top | bottom | uv/extra | slot pivot glow
uniform vec4 uW[${SLOTS}], uG[${SLOTS}]; // dx dy dz scale | glow alpha
varying vec2 vQ, vUv; varying vec4 vCol, vP; varying vec2 vE;
void main() {
  int s = int(aF.x + .5);
  vec4 w = uW[s], g = uG[s];
  float kind = aB.w;
  float pad = kind < .5 ? aE.x + .0015 : kind > 2.5 ? .001 : 0.;
  vec2 q = position.xy * (aB.xy + 2. * pad);
  vQ = q; vP = aB; vE = aE.xy;
  vUv = mix(aE.xy, aE.zw, vec2(position.x + .5, .5 - position.y));
  vec2 p = aA.xy + q; p.x += q.y * aA.w;
  p = aF.yz + (p - aF.yz) * w.w + w.xy;
  vCol = mix(aD, aC, clamp(q.y / max(aB.y, 1e-5) + .5, 0., 1.));
  if (aF.w < .5) { if (kind < .5) vCol.rgb += g.x * .09; }   // faces brighten under a finger or ray
  else if (aF.w < 1.5) vCol.a *= g.x;                        // accents that only exist while hovered
  vCol.a *= g.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, aA.z + w.z, 1.);
}`;
const FRAG = /* glsl */`
uniform sampler2D uFont, uImg; uniform float uOpacity;
varying vec2 vQ, vUv; varying vec4 vCol, vP; varying vec2 vE;
void main() {
  vec4 col = vCol; float a = 1., kind = vP.w;
  if (kind < .5) {
    vec2 b = vP.xy * .5; float r = min(vP.z, min(b.x, b.y));
    vec2 d2 = abs(vQ) - b + r;
    float d = length(max(d2, 0.)) + min(max(d2.x, d2.y), 0.) - r, aa = max(fwidth(d), 1e-6);
    a = vE.x > 0. ? 1. - smoothstep(-vE.x, vE.x, d) : clamp(.5 - d / aa, 0., 1.);
    if (vE.y > 0.) a *= clamp(.5 + (d + vE.y) / aa, 0., 1.);
  } else if (kind < 1.5) {
    // four taps across the pixel, one mip sharper: one sample per pixel breaks thin strokes on far or turned text
    vec2 dx = dFdx(vUv) * .25, dy = dFdy(vUv) * .25;
    vec4 s = vec4(texture2D(uFont, vUv - dx - dy, -1.).r, texture2D(uFont, vUv + dx - dy, -1.).r,
                  texture2D(uFont, vUv - dx + dy, -1.).r, texture2D(uFont, vUv + dx + dy, -1.).r);
    float aa = clamp(fwidth(s.x) * .5, .004, .25), th = .75 - vP.z;
    a = dot(smoothstep(th - aa, th + aa, s), vec4(.25));
  } else if (kind < 2.5) {
    col *= texture2D(uImg, vUv);
  } else {
    vec2 p = vQ / (vP.xy * .5);
    if (vE.x > 2.5) p = vec2(-p.y, p.x); else if (vE.x > 1.5) p = vec2(p.y, p.x); else if (vE.x > .5) p.x = -p.x;
    float d = max(-.8 - p.x, abs(p.y) - (.8 - p.x) * .56), aa = max(fwidth(d), 1e-5);
    a = clamp(.5 - d / aa, 0., 1.);
  }
  col.a *= a * uOpacity;
  if (col.a < .003) discard;
  gl_FragColor = col;
  #include <colorspace_fragment>
}`;

const tmp = new THREE.Color(), cache = new Map();
const rgb = (hex) => { let c = cache.get(hex); if (!c) { tmp.set(hex); cache.set(hex, c = [tmp.r, tmp.g, tmp.b]); } return c; };

// face top, face bottom, ink, base under the button
export const STYLES = {
  paper: [C.paper, '#ded3bb', C.ink, '#8a7f69'],
  ink: ['#40372b', '#2d261d', C.paper, '#090807'],
  hot: ['#f2491a', '#d93608', C.white, C.hotDeep],
  amber: ['#ffc23d', '#f2a000', C.ink, C.amberDeep],
  ok: ['#22d382', '#10a862', C.ink, C.okDeep],
  off: ['#3b352c', '#353027', '#a89c85', '#121010'],
};
const STILL = { slot: 0, px: 0, py: 0 };
const newAnim = () => ({ slot: 0, z: LIFT, vz: 0, s: 1, vs: 0, g: 0, dx: 0, vdx: 0, dy: 0, k: 1, alpha: 1, hover: false, down: false, poke: -1, was: undefined, follow: null, driven: false });

export class Panel extends THREE.Mesh {
  constructor(atlas, capacity = 1800) {
    const geo = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1);
    geo.index = quad.index; geo.setAttribute('position', quad.attributes.position);
    const data = new Float32Array(capacity * STRIDE), buf = new THREE.InstancedInterleavedBuffer(data, STRIDE, 1).setUsage(THREE.DynamicDrawUsage);
    ['aA', 'aB', 'aC', 'aD', 'aE', 'aF'].forEach((n, i) => geo.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, 4, i * 4)));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
    super(geo, new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false,
      uniforms: {
        uFont: { value: atlas.font }, uImg: { value: atlas.images }, uOpacity: { value: 1 },
        uW: { value: Array.from({ length: SLOTS }, () => new THREE.Vector4(0, 0, 0, 1)) },
        uG: { value: Array.from({ length: SLOTS }, () => new THREE.Vector4(0, 1, 0, 0)) },
      },
    }));
    this.atlas = atlas; this.data = data; this.buf = buf; this.capacity = capacity;
    this.renderOrder = 20; this.anims = new Map(); this.live = []; this.widgets = []; this.bySlot = [];
    this.n = 0; this.ctx = STILL; this.wmm = this.hmm = 1;
  }

  begin(w, h) {
    this.wmm = w; this.hmm = h; this.n = 0; this.ctx = STILL; this.widgets.length = 0; this.live.length = 0; this.bySlot.length = 0; this.bySlot.push(null);
    this.geometry.boundingSphere.radius = Math.hypot(w, h) / 2000 + .05;
    return this;
  }
  end() {
    this.geometry.instanceCount = this.n;
    this.buf.clearUpdateRanges(); this.buf.addUpdateRange(0, this.n * STRIDE); this.buf.needsUpdate = true;
    this.animate(0, 0);
  }
  // local metres (centre origin, y up) from panel millimetres (top-left origin, y down)
  X(x) { return (x - this.wmm / 2) / 1000; }
  Y(y) { return (this.hmm / 2 - y) / 1000; }
  mmx(u) { return u * 1000 + this.wmm / 2; }

  put(cx, cy, z, skew, w, h, r, kind, c, a, c2, a2, e0, e1, e2, e3, glow) {
    if (this.n >= this.capacity) { console.error('[ui] panel is full'); return; }
    const d = this.data, o = this.n++ * STRIDE, k = this.ctx;
    d[o] = this.X(cx); d[o + 1] = this.Y(cy); d[o + 2] = z; d[o + 3] = skew;
    d[o + 4] = w / 1000; d[o + 5] = h / 1000; d[o + 6] = r; d[o + 7] = kind;
    d[o + 8] = c[0]; d[o + 9] = c[1]; d[o + 10] = c[2]; d[o + 11] = a;
    d[o + 12] = c2[0]; d[o + 13] = c2[1]; d[o + 14] = c2[2]; d[o + 15] = a2;
    d[o + 16] = e0; d[o + 17] = e1; d[o + 18] = e2; d[o + 19] = e3;
    d[o + 20] = k.slot; d[o + 21] = k.px; d[o + 22] = k.py; d[o + 23] = glow;
  }
  rect(x, y, w, h, color, { r = 0, z = 0, skew = 0, a = 1, c2 = color, a2 = a, soft = 0, ring = 0, glow = 0 } = {}) {
    if (w <= 0 || h <= 0) return;
    this.put(x + w / 2, y + h / 2, z, skew, w, h, r / 1000, 0, rgb(color), a, rgb(c2), a2, soft / 1000, ring / 1000, 0, 0, glow);
  }
  circle(x, y, d, color, o = {}) { this.rect(x - d / 2, y - d / 2, d, d, color, { ...o, r: d / 2 }); }
  tri(x, y, w, h, dir, color, { z = .001, a = 1, glow = 2 } = {}) {
    this.put(x, y, z, 0, w, h, 0, 3, rgb(color), a, rgb(color), a, { right: 0, left: 1, up: 2, down: 3 }[dir], 0, 0, 0, glow);
  }
  image(key, x, y, w, h, { z = .001, a = 1, color = C.white, glow = 2 } = {}) {
    const uv = this.atlas.uv[key]; if (!uv) return;
    this.put(x + w / 2, y + h / 2, z, 0, w, h, 0, 2, rgb(color), a, rgb(color), a, uv[0], uv[1], uv[2], uv[3], glow);
  }
  // y is the middle of the capital letters. Text too wide for maxW is narrowed, then cut with an ellipsis.
  text(str, x, y, size, color = C.paper, { face = 'body', align = 'left', z = .001, maxW = 0, skew = 0, track = 0, outline = null, weight = .2, a = 1, c2 = color, glow = 2 } = {}) {
    const A = this.atlas, f = A.faces[face]; str = String(str);
    let w = A.width(face, str, track) * size, xs = 1;
    if (maxW && w > maxW) {
      if (maxW / w >= .82) xs = maxW / w;
      else { while (str.length > 1 && A.width(face, str + '…', track) * size > maxW) str = str.slice(0, -1); str = str.trimEnd() + '…'; }
      w = Math.min(maxW, A.width(face, str, track) * size * xs);
    }
    const base = y + f.cap * size / 2, start = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    const pass = (col, col2, spread, dz) => {
      let pen = start, prev = '';
      const c = rgb(col), d = rgb(col2);
      for (const ch of str) {
        const g = f.glyph.get(ch) ?? f.glyph.get('·');
        if (prev) pen += A.kern(f, prev, ch) * size * xs;
        if (g.uv) {
          const gw = g.w * size * xs, gh = g.h * size, cx = pen + g.x * size * xs + gw / 2, cy = base - g.y * size + gh / 2;
          this.put(cx + (base - cy) * skew, cy, dz, skew, gw, gh, spread, 1, c, a, d, a, g.uv[0], g.uv[1], g.uv[2], g.uv[3], glow);
        }
        pen += (g.adv + track) * size * xs; prev = ch;
      }
    };
    if (outline) pass(outline, outline, weight, z);
    pass(color, c2, 0, outline ? z + .0002 : z);
    return w;
  }
  measure(str, size, face = 'body') { return this.atlas.width(face, String(str)) * size; }
  lines(str, w, size, face = 'body') {
    const out = []; let line = '';
    for (const word of String(str).split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (line && this.measure(next, size, face) > w) { out.push(line); line = word; } else line = next;
    }
    if (line) out.push(line);
    return out;
  }
  para(str, x, y, w, size, color, o = {}) {
    const ls = this.lines(str, w, size, o.face);
    ls.forEach((l, i) => this.text(l, o.align === 'center' ? x + w / 2 : x, y + i * size * 1.22, size, color, o));
    return ls.length * size * 1.22;
  }
  pill(str, x, y, { bg = C.hot, color = C.white, size = T.body, align = 'left', face = 'head', z = .001, skew = .22 } = {}) {
    const w = this.measure(str, size, face) + size * 1.1, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, h = size * 1.45;
    this.rect(x0, y - h / 2, w, h, bg, { z: z - .0003, skew });
    this.text(str, x0 + w / 2, y, size, color, { face, align: 'center', z });
    return w;
  }
  bar(x, y, w, h, frac, color = C.amber, back = C.ink3, z = .001) {
    this.rect(x, y, w, h, back, { r: h / 2, z });
    if (frac > 0) this.rect(x, y, Math.max(h, w * Math.min(1, frac)), h, color, { r: h / 2, z: z + .0002 });
  }

  // ---- slots: things that move on their own (buttons, knobs, animated pictures)
  slot(id, x, y) {
    let a = this.anims.get(id);
    if (!a) this.anims.set(id, a = newAnim());
    if (this.bySlot.length >= SLOTS) { console.error('[ui] out of animation slots'); a.slot = 0; this.ctx = STILL; return a; }
    a.slot = this.bySlot.length; this.bySlot.push(a);
    this.ctx = { slot: a.slot, px: this.X(x), py: this.Y(y) };
    return a;
  }
  unslot() { this.ctx = STILL; }
  widget(id, x, y, w, h, o, draw) {
    const a = this.slot(id, o.px ?? x + w / 2, o.py ?? y + h / 2);
    this.widgets.push({ id, a, x0: this.X(x), x1: this.X(x + w), y0: this.Y(y + h), y1: this.Y(y), on: o.on, drag: o.drag, disabled: !!o.disabled, quiet: !!o.quiet, sound: o.sound ?? 'ui_ok' });
    if (o.disabled) { a.hover = a.down = false; a.poke = -1; }
    draw(a);
    this.unslot();
    return a;
  }

  // ---- widgets
  button(id, x, y, w, h, o = {}) {
    const style = o.disabled && !o.keep ? 'off' : o.selected ? o.selStyle ?? 'hot' : o.style ?? 'paper';
    const [top, bot, ink, base] = STYLES[style], r = o.r ?? 10, z = LIFT + .001;
    this.rect(x + 2, y + 11, w - 4, h - 2, C.black, { r: r + 4, z: .0002, a: .34, soft: 9 });
    this.rect(x + 1, y + 6, w - 2, h - 3, base, { r: r + 1, z: .0006 });
    this.widget(id, x, y, w, h + 5, { ...o, px: x + w / 2, py: y + h / 2 }, () => {
      this.rect(x, y, w, h, top, { r, z: LIFT, c2: bot });
      this.rect(x + r, y + 2.2, w - r * 2, 1.8, C.white, { z: LIFT + .0002, a: style === 'paper' ? .9 : .22 });
      if (!o.disabled) {
        this.rect(x - 3.5, y - 3.5, w + 7, h + 7, C.amber, { r: r + 3.5, z: LIFT + .0003, ring: 3.2, glow: 1 });
        this.rect(x + w * .3, y + h - 7.5, w * .4, 4.2, style === 'hot' || style === 'amber' ? C.ink : C.hot, { z: LIFT + .0004, skew: .6, glow: 1 });
      }
      if (o.draw) { o.draw(ink, z, style); return; }
      const size = o.size ?? Math.min(T.head, h * .46), cx = x + w / 2;
      if (o.sub) {
        this.text(o.label, cx, y + h * .37, size, ink, { face: o.face ?? 'head', align: 'center', z, maxW: w - 14 });
        this.text(o.sub, cx, y + h * .72, o.subSize ?? T.tiny, ink, { align: 'center', z, maxW: w - 14, a: .82 });
      } else if (o.label !== undefined) this.text(o.label, cx, y + h / 2, size, ink, { face: o.face ?? 'head', align: 'center', z, maxW: w - 14 });
    });
  }
  tabs(id, x, y, w, h, items, value, on, o = {}) {
    const gap = 8, tw = (w - gap * (items.length - 1)) / items.length;
    items.forEach(([key, label], i) => this.button(`${id}:${key}`, x + i * (tw + gap), y, tw, h, {
      label, size: o.size ?? T.label, style: 'ink', selected: key === value, on: () => on(key), sound: 'ui_move',
    }));
  }
  stepper(id, x, y, w, h, { label, value, on, valueW = w * .55, note, disabled }) {
    this.rect(x, y, w, h, C.ink2, { r: 10, z: .0004 });
    if (label) this.text(label, x + 16, note ? y + h * .36 : y + h / 2, T.body, C.paper, { z: .001, maxW: w - valueW - 24 });
    if (note) this.text(note, x + 16, y + h * .72, T.tiny, C.mute, { z: .001, maxW: w - valueW - 24 });
    const bx = x + w - valueW, bw = Math.max(46, h - 6);
    for (const [d, px, dir] of [[-1, bx, 'left'], [1, x + w - bw - 4, 'right']])
      this.button(`${id}:${d}`, px, y + 4, bw, h - 12, { disabled, on: () => on(d), sound: 'ui_move', draw: (ink, z) => this.tri(px + bw / 2, y + h / 2 - 2, 17, 20, dir, ink, { z }) });
    this.text(value, bx + (valueW - 4) / 2, y + h / 2, T.label, C.paper, { face: 'head', align: 'center', maxW: valueW - bw * 2 - 14, z: .001 });
  }
  slider(id, x, y, w, h, { label, value, min = 0, max = 1, step = .05, fmt = (v) => v, on, labelW = w * .34, valueW = 84, note }) {
    this.rect(x, y, w, h, C.ink2, { r: 10, z: .0004 });
    this.text(label, x + 16, note ? y + h * .34 : y + h / 2, T.body, C.paper, { z: .001, maxW: labelW - 24 });
    if (note) this.text(note, x + 16, y + h * .72, T.tiny, C.mute, { z: .001, maxW: labelW - 24 });
    const x0 = x + labelW + 14, x1 = x + w - valueW - 14, k = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0, kx = x0 + (x1 - x0) * k, cy = y + h / 2;
    this.bar(x0, cy - 6, x1 - x0, 12, k, C.amber, '#100d0a', .001);
    for (let i = 0; i <= 4; i++) this.rect(x0 + (x1 - x0) * i / 4 - 1, cy + 11, 2, 5, C.mute, { z: .001, a: .5 });
    this.text(fmt(value), x + w - 16, cy, T.label, C.paper, { face: 'num', align: 'right', z: .001 });
    this.widget(id, x0 - 20, y, x1 - x0 + 40, h, {
      px: kx, py: cy, sound: null,
      drag: (mm) => {
        const raw = min + Math.max(0, Math.min(1, (mm - x0) / (x1 - x0))) * (max - min), v = +(Math.round((raw - min) / step) * step + min).toFixed(4);
        if (v === value) return false;
        value = v; on(v); return true;
      },
    }, () => {
      this.circle(kx, cy + 4, 36, C.black, { z: .002, a: .4, soft: 5 });
      this.circle(kx, cy, 34, C.paper, { z: LIFT });
      this.circle(kx, cy, 14, C.hot, { z: LIFT + .0005 });
      this.circle(kx, cy, 44, C.amber, { z: LIFT + .001, ring: 3.5, glow: 1 });
    });
  }
  toggle(id, x, y, w, h, { label, value, on, note }) {
    const sx = x + w - 104, sy = y + h / 2 - 20;
    this.button(id, x, y, w, h - 6, {
      style: 'ink', on: () => on(!value), sound: 'ui_move',
      draw: (ink, z) => {
        this.text(label, x + 16, y + (note ? h * .32 : h / 2 - 3), T.body, ink, { z, maxW: w - 190 });
        if (note) this.text(note, x + 16, y + h * .66, T.tiny, C.mute, { z, maxW: w - 190 });
        this.text(value ? 'ON' : 'OFF', sx - 12, y + h / 2 - 3, T.body, value ? '#5ff0ac' : C.mute, { face: 'head', align: 'right', z });
        this.rect(sx, sy - 3, 86, 40, value ? C.ok : '#14110e', { r: 20, z });
      },
    });
    const kx = sx + (value ? 66 : 20), a = this.slot(id + '~knob', kx, sy + 17);
    if (a.was !== undefined && a.was !== value) a.dx = value ? -.046 : .046;
    a.was = value; a.follow = this.anims.get(id);
    this.circle(kx, sy + 17, 32, C.paper, { z: LIFT + .002 });
    this.unslot();
  }
  keyboard(id, x, y, w, { onKey, onDelete, onDone, done = 'DONE', space = true, keys = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL-', 'ZXCVBNM\'.'] }) {
    const gap = 8, kw = (w - gap * 9) / 10, kh = 50;
    keys.forEach((row, r) => {
      const off = (10 - row.length) * (kw + gap) / 2;
      [...row].forEach((ch, i) => this.button(`${id}:${ch}`, x + off + i * (kw + gap), y + r * (kh + 12), kw, kh, { label: ch, size: T.head, on: () => onKey(ch), sound: 'ui_move' }));
    });
    const by = y + keys.length * (kh + 12);
    this.button(`${id}:del`, x, by, w * .22, kh, { label: 'DELETE', size: T.label, style: 'ink', on: onDelete, sound: 'ui_back' });
    if (space) this.button(`${id}:space`, x + w * .24, by, w * .46, kh, { label: 'SPACE', size: T.label, on: () => onKey(' '), sound: 'ui_move' });
    this.button(`${id}:done`, x + w * .72, by, w * .28, kh, { label: done, size: T.label, style: 'hot', on: onDone });
    return by + kh;
  }

  // Springs toward each slot's state and writes the uniforms. No allocation.
  animate(dt, t) {
    for (let i = 0; i < this.live.length; i++) this.live[i].fn(t, this.live[i].a);
    const W = this.material.uniforms.uW.value, G = this.material.uniforms.uG.value;
    for (let i = 1; i < this.bySlot.length; i++) {
      const a = this.bySlot[i];
      if (a.follow) a.z = a.follow.z;
      else if (a.poke >= 0) { a.z = a.poke; a.vz = 0; }
      else { const tz = a.down ? .0012 : a.hover ? LIFT + .0036 : LIFT; a.vz += ((tz - a.z) * 1100 - a.vz * 36) * dt; a.z += a.vz * dt; }
      const ts = a.down || a.poke >= 0 ? .975 : a.hover ? 1.028 : 1;
      a.vs += ((ts - a.s) * 800 - a.vs * 26) * dt; a.s += a.vs * dt;
      if (!a.driven) { a.vdx += (-a.dx * 620 - a.vdx * 30) * dt; a.dx += a.vdx * dt; }
      a.g += ((a.hover ? 1 : 0) - a.g) * Math.min(1, dt * 20);
      W[i].set(a.dx, a.dy, a.z - LIFT, a.s * a.k); G[i].set(a.g, a.alpha, 0, 0);
    }
  }
  // Decor that moves with time: fn sets a.dx / a.dy / a.k / a.alpha.
  motion(id, x, y, fn) { const a = this.slot(id, x, y); a.driven = true; this.live.push({ a, fn }); return a; }
}
