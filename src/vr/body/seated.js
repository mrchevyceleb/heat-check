// The shorts of a player on a chair. Blended skinning folds the standing cloth into itself at a right-angled hip, so a
// seated player gets a shape of their own: a tube laid along each thigh from where the leg joints really are, bridged
// between the legs, hemmed just above the knee. Each vertex is then solved back through its new skin weights, so the
// ordinary skinning puts it exactly there. The shorts' uv says where a vertex is: u runs round a leg, v up to the waist.
import { normals } from './pack.js';

const ROWS = 56, CROTCH = 26;                                   // grid rows from the waist to the hem (the shorts' own)
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const apply = (M, o, p) => [0, 1, 2].map(k => M[o + k] * p[0] + M[o + 4 + k] * p[1] + M[o + 8 + k] * p[2] + M[o + 12 + k]);

// is this pose a seat? both thighs near level and the hips at chair height
export function seated(M, bones, ix, scale) {
  const hips = apply(M, ix.pelvis * 16, bones[ix.pelvis].h)[1];
  return hips < .72 * scale && ix.legs.every(([t, c]) => { const d = unit(sub(apply(M, c * 16, bones[c].h), apply(M, t * 16, bones[t].h))); return Math.abs(d[1]) < .5; });
}

// shape: { pos, idx, weld } of one level of detail, standing; uv its u16 pairs. Returns bind-space pos, nrm, ji, jw.
export function sitShape(shape, uv, M, bones, ix) {
  const { pos, idx, weld } = shape, n = pos.length / 3;
  const P = ix.pelvis * 16, scale = Math.hypot(M[P], M[P + 1], M[P + 2]), side = unit([M[P], M[P + 1], M[P + 2]]), hips = apply(M, P, bones[ix.pelvis].h);
  const legs = ix.legs.map(([t, c], k) => {
    const s = k ? -1 : 1, H = apply(M, t * 16, bones[t].h), K = apply(M, c * 16, bones[c].h), along = sub(K, H), a = unit(along);
    const up = unit(add([0, 1, 0], a, -a[1]));                   // the top of the thigh
    let out = unit(cross(a, up)); if (dot(out, side) * s < 0) out = out.map(x => -x);
    return { s, t, H, a, up, out, length: Math.hypot(...along), rest: bones[t].h, down: unit(sub(bones[c].h, bones[t].h)) };
  });
  // where each vertex sits on the grid, and how far from its leg's axis it stands at rest
  const at = Array.from({ length: n }, (_, i) => {
    const u = uv[i * 2] / 65535, v = uv[i * 2 + 1] / 65535, k = u < .5 ? 0 : 1, L = legs[k];
    const round = Math.max(0, Math.min(1, ((u - .5 * k) / .5 - .02) / .96)), row = (1 - v) * ROWS;
    const d = sub([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], L.rest), r = Math.hypot(...add(d, L.down, -dot(d, L.down)));
    return { k, round, row, r };
  });
  // the leg openings: the ring at the crotch for the hips above it, and the ring at the hem so the hem comes out round
  const mean = (k, lo, hi) => { let s = 0, c = 0; for (const q of at) if (q.k === k && q.row >= lo && q.row <= hi) { s += q.r; c++; } return c ? s / c : .1; };
  const top = [mean(0, CROTCH, CROTCH + 8), mean(1, CROTCH, CROTCH + 8)], hem = [mean(0, ROWS - 4, ROWS), mean(1, ROWS - 4, ROWS)];

  const target = new Float32Array(n * 3), w = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const q = at[i], L = legs[q.k], phi = q.round * Math.PI * 2, c = Math.cos(phi), sn = Math.sin(phi);
    const down = Math.max(0, Math.min(1, (q.row - CROTCH) / (ROWS - CROTCH)));
    // the front leaves the hips early (the lap), the seat late
    w[i] = smooth(7, 24, q.row) * (1 + c) / 2 + smooth(16, 36, q.row) * (1 - c) / 2;
    let r = q.row < CROTCH + 4 ? top[q.k] + (q.r - top[q.k]) * smooth(CROTCH - 4, CROTCH + 4, q.row) : q.r;
    r += (hem[q.k] - r) * .8 * smooth(.55, 1, down);
    // wider than deep, and squashed against the chair. Never pulled in on top: the thigh is thicker up here than where the cloth came from
    r += .008 * sn * sn - .001 - .01 * Math.max(0, -c);
    let T = add(add(L.H, L.a, L.length * (.16 + .72 * down)), add(L.up.map(x => x * c), L.out, sn), r * scale);
    // the lap: by the hips the inner side of each leg reaches for the middle, so the two join, and sags there.
    // Towards the knees each leg is its own tube, so nothing hangs between them
    const bridge = smooth(0, .8, -sn) * (1 - smooth(.15, .6, down));
    const off = dot(sub(T, hips), side) * L.s, to = Math.max(.002 * scale, off + (.002 * scale - off) * bridge);
    T = add(T, side, (to - off) * L.s);
    T[1] -= .024 * scale * bridge * Math.max(0, c + .3);
    const rest = apply(M, P, [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]);
    for (let a = 0; a < 3; a++) target[i * 3 + a] = rest[a] + (T[a] - rest[a]) * w[i];
  }
  // one point wherever the mesh is one point: the seams between the two legs' halves of the uv
  const sum = new Float32Array(n * 3), count = new Uint16Array(n);
  for (let i = 0; i < n; i++) { count[weld[i]]++; for (let a = 0; a < 3; a++) sum[weld[i] * 3 + a] += target[i * 3 + a]; }
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) target[i * 3 + a] = sum[weld[i] * 3 + a] / count[weld[i]];
  const wn = new Float32Array(n);
  for (let i = 0; i < n; i++) wn[weld[i]] += w[i] / count[weld[i]];
  const world = normals(target, idx, weld, new Float32Array(n * 3));

  const out = { pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), ji: new Uint8Array(n * 4), jw: new Uint8Array(n * 4) };
  for (let i = 0; i < n; i++) {
    const t = legs[at[i].k].t, B = t * 16, jw = Math.round(wn[weld[i]] * 255), k = jw / 255;
    out.ji.set([ix.pelvis, t, 0, 0], i * 4); out.jw.set([255 - jw, jw, 0, 0], i * 4);
    const m = c => M[P + c] * (1 - k) + M[B + c] * k;
    // the inverse of the blended 3x3, by cofactors
    const a = m(0), b = m(4), c = m(8), d = m(1), e = m(5), f = m(9), g = m(2), h = m(6), j = m(10);
    const A = e * j - f * h, D = c * h - b * j, G = b * f - c * e, det = a * A + d * D + g * G;
    const inv = [A / det, D / det, G / det, (f * g - d * j) / det, (a * j - c * g) / det, (c * d - a * f) / det, (d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det];
    const x = target[i * 3] - m(12), y = target[i * 3 + 1] - m(13), z = target[i * 3 + 2] - m(14);
    for (let r = 0; r < 3; r++) out.pos[i * 3 + r] = inv[r * 3] * x + inv[r * 3 + 1] * y + inv[r * 3 + 2] * z;
    const nx = world[i * 3], ny = world[i * 3 + 1], nz = world[i * 3 + 2];
    out.nrm.set(unit([0, 1, 2].map(r => inv[r * 3] * nx + inv[r * 3 + 1] * ny + inv[r * 3 + 2] * nz)), i * 3);
  }
  return out;
}
