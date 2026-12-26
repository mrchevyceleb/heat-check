// One signed-distance-field atlas for every glyph and one picture atlas for team marks and icons.
// SDF keeps edges sharp at any distance and angle from a single small texture, and text changes cost
// only instance data, never a canvas upload.
import * as THREE from 'three';
import { ALL_TEAMS } from '../meta/players.js';
import { drawMark } from '../../kit.js';
import { inkOn } from '../../hud.js';
import { FACES } from './theme.js';

const CHARS = [...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), ...'–—•…’“”×°½✓é·'];
const INF = 1e20;

// Felzenszwalb & Huttenlocher squared distance transform along one line.
function edt1d(g, off, stride, n, f, v, z) {
  v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 0; q < n; q++) f[q] = g[off + q * stride];
  for (let q = 1, k = 0, s; q < n; q++) {
    do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[off + q * stride] = f[r] + (q - r) ** 2; }
}
function edt(g, w, h, f, v, z) { for (let x = 0; x < w; x++) edt1d(g, x, w, h, f, v, z); for (let y = 0; y < h; y++) edt1d(g, y * w, 1, w, f, v, z); }

function glyphs() {
  const W = 1024, H = 2048, out = new Uint8Array(W * H), faces = {};
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const g = c.getContext('2d', { willReadFrequently: true });
  const n = 160 * 160, outer = new Float64Array(n), inner = new Float64Array(n), f = new Float64Array(160), v = new Uint16Array(160), z = new Float64Array(161);
  let X = 0, Y = 0, row = 0;
  for (const [key, [, size]] of Object.entries(FACES)) {
    const buf = Math.ceil(size / 8), radius = size / 6, face = faces[key] = { glyph: new Map(), kern: new Map(), cap: 0, font: `${size}px "hc-${key}"`, size };
    g.font = face.font;
    face.cap = g.measureText('H').actualBoundingBoxAscent / size;
    for (const ch of CHARS) {
      g.font = face.font;
      const m = g.measureText(ch), l = Math.ceil(m.actualBoundingBoxLeft), a = Math.ceil(m.actualBoundingBoxAscent);
      const w = l + Math.ceil(m.actualBoundingBoxRight) + buf * 2, h = a + Math.ceil(m.actualBoundingBoxDescent) + buf * 2;
      const G = { adv: m.width / size, x: -(l + buf) / size, y: (a + buf) / size, w: w / size, h: h / size, uv: null };
      face.glyph.set(ch, G);
      if (ch === ' ') continue;
      g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.fillText(ch, l + buf, a + buf);
      const px = g.getImageData(0, 0, w, h).data;
      for (let i = 0; i < w * h; i++) {
        const al = px[i * 4 + 3] / 255;
        outer[i] = al === 1 ? 0 : al === 0 ? INF : Math.max(0, .5 - al) ** 2;
        inner[i] = al === 1 ? INF : al === 0 ? 0 : Math.max(0, al - .5) ** 2;
      }
      edt(outer, w, h, f, v, z); edt(inner, w, h, f, v, z);
      if (X + w > W) { X = 0; Y += row + 1; row = 0; }
      if (Y + h > H) throw new Error('glyph atlas is full');
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, d = Math.sqrt(outer[i]) - Math.sqrt(inner[i]);
        out[(Y + y) * W + X + x] = Math.max(0, Math.min(255, Math.round(255 * (.75 - d / radius))));
      }
      G.uv = [X / W, Y / H, (X + w) / W, (Y + h) / H];
      X += w + 1; row = Math.max(row, h);
    }
  }
  const tex = new THREE.DataTexture(out, W, H, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
  return { tex, faces };
}

// White line icons (tinted per use), drawn in a 200-unit box.
const ICONS = {
  ball(g) { g.beginPath(); g.arc(100, 100, 78, 0, 7); g.stroke(); g.beginPath(); g.moveTo(22, 100); g.lineTo(178, 100); g.moveTo(100, 22); g.lineTo(100, 178); g.stroke(); for (const s of [1, -1]) { g.beginPath(); g.ellipse(100 - s * 78, 100, 46, 62, 0, s > 0 ? -1.25 : Math.PI - 1.25, s > 0 ? 1.25 : Math.PI + 1.25); g.stroke(); } },
  star(g) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 36 : 86; g.lineTo(100 + Math.cos(a) * r, 106 + Math.sin(a) * r); } g.closePath(); g.fill(); },
  trophy(g) { g.beginPath(); g.moveTo(58, 34); g.lineTo(142, 34); g.bezierCurveTo(142, 96, 122, 122, 100, 124); g.bezierCurveTo(78, 122, 58, 96, 58, 34); g.fill(); g.fillRect(90, 118, 20, 34); g.fillRect(62, 152, 76, 20); g.beginPath(); g.arc(58, 62, 24, Math.PI * .5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(142, 62, 24, -Math.PI * .5, Math.PI * .5); g.stroke(); },
  cone(g) { g.beginPath(); g.moveTo(100, 24); g.lineTo(146, 158); g.lineTo(54, 158); g.closePath(); g.fill(); g.fillRect(30, 156, 140, 20); g.globalCompositeOperation = 'destination-out'; g.fillRect(40, 82, 120, 18); g.fillRect(40, 122, 120, 16); g.globalCompositeOperation = 'source-over'; },
  people(g) { for (const [x, y, s] of [[70, 72, 1], [138, 86, .82]]) { g.beginPath(); g.arc(x, y - 6, 28 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 82 * s, 46 * s, 46 * s, 0, Math.PI, 0); g.fill(); } },
  gear(g) { g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = (i >> 1) % 2 ? 64 : 84; g.lineTo(100 + Math.cos(a) * r, 100 + Math.sin(a) * r); } g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(100, 100, 28, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; },
  lock(g) { g.fillRect(52, 92, 96, 82); g.beginPath(); g.arc(100, 92, 34, Math.PI, 0); g.stroke(); },
  hand(g) { g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); for (const [x, y, x2, y2] of [[76, 116, 62, 46], [98, 112, 96, 28], [120, 112, 128, 36], [138, 120, 160, 62], [72, 148, 34, 108]]) { g.moveTo(x, y); g.lineTo(x2, y2); } g.stroke(); g.beginPath(); g.ellipse(104, 140, 44, 38, 0, 0, 7); g.fill(); },
  head(g) { g.beginPath(); g.arc(100, 66, 40, 0, 7); g.fill(); g.beginPath(); g.ellipse(100, 180, 70, 66, 0, Math.PI, 0); g.fill(); },
};
function pictures() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d'), uv = {}, cell = (i) => [i % 8 * 128, Math.floor(i / 8) * 128];
  const reg = (key, i) => { const [x, y] = cell(i); uv[key] = [x / 1024, y / 512, (x + 128) / 1024, (y + 128) / 512]; return [x, y]; };
  let i = 0;
  for (const t of ALL_TEAMS) { // on the team colour, and on paper
    if (t.id === 'IMM') { // the all-time side has no league emblem: a gold star on their own colours
      for (const [key, color] of [['mark:IMM', t.c[1]], ['ink:IMM', t.c[0]]]) { const [x, y] = reg(key, i++); g.save(); g.translate(x + 8, y + 8); g.scale(.56, .56); g.fillStyle = color; ICONS.star(g); g.restore(); }
      continue;
    }
    let [x, y] = reg('mark:' + t.id, i++); drawMark(g, t, x + 64, y + 64, 56, inkOn(t), t.c[2]);
    [x, y] = reg('ink:' + t.id, i++); // a white accent would vanish on paper
    drawMark(g, t, x + 64, y + 64, 56, t.c[0], ['#ffffff', '#fff6ec'].includes(t.c[2]) ? t.c[1] : t.c[2]);
  }
  for (const [name, draw] of Object.entries(ICONS)) {
    const [x, y] = reg('icon:' + name, i++);
    g.save(); g.translate(x + 8, y + 8); g.scale(.56, .56); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 13; g.lineJoin = 'round'; draw(g); g.restore();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 8;
  return { tex, uv };
}

export async function loadAtlas(base = 'assets/fonts/') {
  await Promise.all(Object.entries(FACES).map(async ([key, [file]]) => {
    const face = new FontFace('hc-' + key, `url(${base}${file}.woff2)`);
    await face.load(); document.fonts.add(face);
  }));
  const G = glyphs(), P = pictures(), measure = document.createElement('canvas').getContext('2d');
  // Pair kerning, asked from the browser once per pair and remembered.
  const kern = (face, a, b) => {
    const k = a + b; let v = face.kern.get(k);
    if (v === undefined) { measure.font = face.font; v = (measure.measureText(k).width - measure.measureText(a).width - measure.measureText(b).width) / face.size; face.kern.set(k, v); }
    return v;
  };
  // Width of a string in ems.
  const width = (key, str, track = 0) => {
    const f = G.faces[key]; let w = 0, prev = '';
    for (const ch of str) { const g = f.glyph.get(ch) ?? f.glyph.get('·'); w += g.adv + track + (prev ? kern(f, prev, ch) : 0); prev = ch; }
    return w - (str ? track : 0);
  };
  return { font: G.tex, faces: G.faces, images: P.tex, uv: P.uv, kern, width };
}
