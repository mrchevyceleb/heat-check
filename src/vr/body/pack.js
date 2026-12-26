// The VR athlete pack (tools/vr/athlete/build.py) and per-player geometry: face morphs applied on the CPU once,
// expressions left as int16 attributes for the shader.
import * as THREE from 'three';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { bin, json, texture } from '../../assets.js';
import { between } from './between.js';

const TYPES = { f32: Float32Array, i16: Int16Array, u16: Uint16Array, u8: Uint8Array, i8: Int8Array };
export const EX_METRES = 32767 / 200000;      // one unit of a normalised ex attribute, in metres

// The big source maps, block-compressed (tools/vr/athlete/ktx.py): they stay on the GPU between bakes, where the WebP
// and PNG versions cost four times as much. Faces stay WebP: small, and gone again after each bake.
async function compressed(renderer) {
  const names = ['skin_dark', 'skin_light', 'skin_tan', 'masks', 'jersey_n', 'shorts_n'];
  const loader = new KTX2Loader().setTranscoderPath('assets/vr/arena/basis/').detectSupport(renderer);
  const maps = await Promise.all(names.map(n => loader.loadAsync(`assets/vr/athlete/tex/${n}.ktx2`)));
  loader.dispose();
  for (const t of maps) t.anisotropy = 8;
  return Object.fromEntries(names.map((n, i) => [n, maps[i]]));
}

export async function loadPack(core, renderer) {
  const [man, buf, { masks, ...maps }, faces] = await Promise.all([json('assets/vr/athlete/athlete.json'), bin('assets/vr/athlete/athlete.bin'), compressed(renderer), json('assets/vr/athlete/faces.json')]);
  for (const [k, t] of Object.entries(maps)) { core.T[k].image.close?.(); core.T[k] = t; }      // before anyone is built from them
  faces.maps = Object.fromEntries(await Promise.all(Object.keys(faces.faces).map(async id => [id, await texture(`assets/vr/athlete/faces/${id}.webp`, false)])));
  const get = a => a && new TYPES[a[2]](buf, a[0], a[1]);
  const sparse = x => x && { i: get(x.i), d: get(x.d) };
  const meshes = {};
  for (const [k, e] of Object.entries(man.meshes)) {
    const m = meshes[k] = { n: e.n, ranges: e.ranges, morph: e.morph.map(sparse), ex: e.ex?.map(sparse) };
    for (const a of ['pos', 'nrm', 'uv', 'ouv', 'ji', 'jw', 'idx', 'ao', 'cur', 'hair', 'reg', 'edge']) if (e[a]) m[a] = get(e[a]);
  }
  // the kit, shoes, scalp come from the flat game's own athlete (same skeleton, same morph names)
  const old = core.athlete;
  for (const k of ['jersey', 'shorts', 'shoes', 'hair']) {
    const o = old.m[k];
    meshes[k] = { n: o.n, pos: o.pos, nrm: o.nrm, uv: o.uv, ji: o.ji, jw: o.jw, idx: o.idx, ao: o.ao, hair: o.hair, edge: o.edge, morph: man.morphs.map(n => o.morph[old.man.morphs.indexOf(n)] ?? null) };
  }
  meshes.shorts.pos = meshes.shorts.pos.slice();      // the flat game draws from the same arrays
  for (const k of ['shorts', 'shorts1', 'shorts2', 'shorts3']) hang(meshes[k]);
  press(meshes.shorts);
  for (const m of Object.values(meshes)) m.weld = weld(m.pos);
  return { man, meshes, masks, faces, piping: pipingMaps(meshes), bones: old.man.bones, between: between(meshes, old.man.bones), T: core.T };
}

// The old shorts step in sharply under the waistband and swell out again at the fly, which lit from above reads as a
// dome. Between the legs the front now hangs straight from the waistband and then drops flat.
function hang({ n, pos }) {
  for (let i = 0; i < n * 3; i += 3) {
    const x = Math.abs(pos[i]), y = pos[i + 1], z = pos[i + 2], line = .097 + .31 * Math.max(0, y - .93);
    if (z < 0 || y > 1.055) continue;
    if (z > line + .46 * x) pos[i + 2] = z + (line + .46 * x - z) * fade(.80, .86, y);
    else if (z < line) pos[i + 2] = z + (line - z) * (1 - fade(.03, .09, x)) * fade(.93, .96, y);
  }
}

// The old shorts' hem and seat are crimped every couple of centimetres, which reads as hard folds from behind once the
// knees bend. Taubin's smoothing (in, then out again) takes the crimp out and keeps the volume.
function press({ n, pos, idx }, rounds = 16) {
  const w = weld(pos), near = Array.from({ length: n }, () => new Set()), uses = new Map(), rim = new Map();
  for (let i = 0; i < idx.length; i++) {
    const a = w[idx[i]], b = w[idx[i % 3 === 2 ? i - 2 : i + 1]], k = Math.min(a, b) * 65536 + Math.max(a, b);
    near[a].add(b); near[b].add(a); uses.set(k, (uses.get(k) ?? 0) + 1);
  }
  // an edge of one triangle only is an opening: its points are smoothed along the opening, so a hem stays where it is cut
  for (const [k, c] of uses) if (c === 1) {
    const a = Math.floor(k / 65536), b = k % 65536;
    for (const [i, j] of [[a, b], [b, a]]) rim.has(i) ? rim.get(i).push(j) : rim.set(i, [j]);
  }
  for (let r = 0; r < rounds * 2; r++) {
    const step = r % 2 ? -.53 : .5, was = pos.slice();
    for (let i = 0; i < n; i++) {
      if (w[i] !== i || was[i * 3 + 1] > 1.04) continue;      // the waistband stays
      const list = rim.get(i) ?? [...near[i]];
      for (let c = 0; c < 3; c++) pos[i * 3 + c] = was[i * 3 + c] + step * (list.reduce((s, j) => s + was[j * 3 + c], 0) / list.length - was[i * 3 + c]);
    }
    for (let i = 0; i < n; i++) if (w[i] !== i) pos.copyWithin(i * 3, w[i] * 3, w[i] * 3 + 3);
  }
}

// The jersey's piping follows the distance to the neck and armhole openings. The near jersey carries that distance on its
// vertices. A far one has too few, and its uv drifts between them, so each level of detail gets its own map, laid out in
// its own jersey uv and holding the true distance of the surface point under every texel.
function pipingMaps(meshes, size = 512) {
  const J = meshes.jersey, w = weld(J.pos), edges = new Map();
  for (let i = 0; i < J.idx.length; i++) {
    const a = w[J.idx[i]], b = w[J.idx[i % 3 === 2 ? i - 2 : i + 1]], k = Math.min(a, b) * 65536 + Math.max(a, b);
    edges.set(k, edges.has(k) ? null : [a, b]);      // an edge of one triangle only is an opening
  }
  const open = [...edges.values()].filter(e => e && J.pos[e[0] * 3 + 1] > 1.2).map(([a, b]) => {
    const p = [0, 1, 2].map(c => J.pos[a * 3 + c]), d = [0, 1, 2].map(c => J.pos[b * 3 + c] - p[c]);
    return [...p, ...d, d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + 1e-12];
  });
  return [1, 2, 3].map(l => pipingMap(meshes['jersey' + l], open, size));
}

const nearest = (segs, x, y, z) => {
  let best = 1;
  for (const [ax, ay, az, bx, by, bz, l] of segs) {
    const t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by + (z - az) * bz) / l));
    best = Math.min(best, (x - ax - bx * t) ** 2 + (y - ay - by * t) ** 2 + (z - az - bz * t) ** 2);
  }
  return Math.sqrt(best);
};

function pipingMap({ pos, uv, idx }, open, size) {
  const d = new Uint8Array(size * size).fill(255), set = new Uint8Array(size * size);
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]], [xs, ys] = [0, 1].map(j => v.map(i => uv[i * 2 + j] / 65535 * size - .5));
    const ux = xs[1] - xs[0], uy = ys[1] - ys[0], vx = xs[2] - xs[0], vy = ys[2] - ys[0], det = ux * vy - uy * vx;
    if (!det) continue;
    // only the openings within reach of this triangle, or a half million texels each try all of them
    const P = v.map(i => [0, 1, 2].map(c => pos[i * 3 + c])), mid = [0, 1, 2].map(c => (P[0][c] + P[1][c] + P[2][c]) / 3);
    const reach = Math.max(...P.map(p => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]))) + .045;
    const near = open.filter(s => nearest([s], ...mid) < reach);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(size - 1, Math.ceil(Math.max(...ys))); y++)
      for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(size - 1, Math.ceil(Math.max(...xs))); x++) {
        const s = ((x - xs[0]) * vy - (y - ys[0]) * vx) / det, r = (ux * (y - ys[0]) - uy * (x - xs[0])) / det;
        if (s < -.01 || r < -.01 || s + r > 1.01) continue;
        const k = y * size + x, at = [0, 1, 2].map(c => P[0][c] * (1 - s - r) + P[1][c] * s + P[2][c] * r);
        d[k] = near.length ? Math.round(Math.min(1, nearest(near, ...at) / .04) * 255) : 255; set[k] = 1;
      }
  }
  // spread a few texels past each island, or filtering at an opening would blend "no piping" into it
  for (let pass = 0; pass < 6; pass++) {
    const grown = set.slice();
    for (let k = size; k < d.length - size; k++) if (!set[k]) for (const n of [k - 1, k + 1, k - size, k + size]) if (set[n]) { d[k] = d[n]; grown[k] = 1; break; }
    set.set(grown);
  }
  const map = new THREE.DataTexture(d, size, size, THREE.RedFormat);
  Object.assign(map, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true });
  return map;
}

function weld(pos) {
  const key = new Map(), w = new Uint16Array(pos.length / 3);
  for (let i = 0; i < w.length; i++) {
    const k = Math.round(pos[i * 3] * 2e4) + ',' + Math.round(pos[i * 3 + 1] * 2e4) + ',' + Math.round(pos[i * 3 + 2] * 2e4);
    if (!key.has(k)) key.set(k, i);
    w[i] = key.get(k);
  }
  return w;
}

export function morphed(pack, name, weights) {
  const m = pack.meshes[name], pos = m.pos.slice();
  let moved = false;
  pack.man.morphs.forEach((n, j) => {
    const s = weights[n], d = m.morph[j];
    if (!s || !d) return;
    moved = true;
    const q = s / 200000;
    for (let k = 0; k < d.i.length; k++) {
      const o = d.i[k] * 3;
      pos[o] += d.d[k * 3] * q; pos[o + 1] += d.d[k * 3 + 1] * q; pos[o + 2] += d.d[k * 3 + 2] * q;
    }
  });
  if (weights.build && m.ji) { frame(pos, m, pack.parts ??= parts(pack.bones), weights.build); moved = true; }
  if (weights.official && /^(skin|shorts)/.test(name)) { uniform(pos, m, name[1] === 'h'); moved = true; }
  const nrm = new Float32Array(m.n * 3);
  if (moved) normals(pos, m.idx, m.weld, nrm);
  else for (let i = 0; i < nrm.length; i++) nrm[i] = m.nrm[i] / 127;
  return { pos, nrm };
}

// An official's long trousers hang as tubes down the legs and the shirt's short sleeves stand off the arm: the skin (which
// bake.js paints as both) is rounded out to that cut, and the shorts are kept outside it.
function uniform(pos, m, shorts) {
  for (let i = 0; i < m.n; i++) {
    const o = i * 3, x = Math.abs(pos[o]), y = pos[o + 1], side = pos[o] < 0 ? -1 : 1;
    if (y > .07 && y < (shorts ? .90 : .76) && x < .36) {
      // the leg's axis at this height: hip, knee, ankle
      const above = y >= .583, t = above ? (y - .583) / .528 : (y - .084) / .499;
      const ax = above ? .159 - .041 * t : .223 - .064 * t, az = above ? .033 - .036 * t : .008 + .025 * t;
      const dx = x - ax, dz = pos[o + 2] - az, r = Math.hypot(dx, dz) || 1, R = y > .62 ? .089 : .085 + .004 * Math.max(0, y - .10) / .52;
      // (the shorts are cut down to the leg too, fading out into the hips; the inner seam stays where it is)
      const w = shorts ? (1 - fade(.70, .90, y)) * fade(.015, .08, x) : fade(.07, .11, y) * (1 - fade(.66, .76, y));
      const to = shorts ? r + (R + .002 - r) * w : r + (R - r) * w;
      pos[o] = side * (ax + dx * to / r); pos[o + 2] = az + dz * to / r;
    } else if (!shorts && y > 1.3 && x > .19) {
      // along the upper arm, as a share of its length, and out from its axis
      const dx = x - .213, dy = y - 1.628, dz = pos[o + 2] - .023, s = dx * .662 - dy * .749 + dz * .016, t = s / .31;
      if (t < -.05 || t > .58 || Math.hypot(dx - s * .662, dy + s * .749, dz - s * .016) > .09) continue;
      const lift = (.006 + .006 * Math.max(0, t) / .55) * fade(-.05, .08, t) * (1 - fade(.545, .575, t));
      for (let k = 0; k < 3; k++) pos[o + k] += m.nrm[o + k] / 127 * lift;
    }
  }
}

// A player's build (variety.js) makes each part of the body wider or narrower round its own bone, on every mesh alike, so
// skin, kit and every level of detail agree and no joint moves. A wider chest or hip carries the top of the arm or leg
// out with it. The deltoid is filled out here too, so the shoulder runs into the upper arm instead of sitting on it.
const TORSO = { pelvis: 'hip', spine_01: 'waist', spine_02: 'waist', spine_03: 'chest', clavicle: 'wide' };
const LIMBS = {       // the part, the segment it is round, and where along it the change fades out
  upperarm: ['arm', 'upperarm', 'lowerarm'], uparmtw: ['arm', 'upperarm', 'lowerarm'], lowerarm: ['fore', 'lowerarm', 'hand', .4, 1], loarmtw: ['fore', 'lowerarm', 'hand', .4, 1],
  thigh: ['thigh', 'thigh', 'calf', .7, 1.15], shf: ['thigh', 'thigh', 'calf', .7, 1.15], shb: ['thigh', 'thigh', 'calf', .7, 1.15], sho: ['thigh', 'thigh', 'calf', .7, 1.15], shi: ['thigh', 'thigh', 'calf', .7, 1.15],
  calf: ['calf', 'calf', 'foot', .5, .95], neck_01: ['neck', 'neck_01', 'head'],
};
const fade = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function parts(bones) {
  const head = n => bones.find(b => b.n === n).h;
  const list = bones.map(({ n }) => {
    const side = /_[lr]$/.test(n) ? n.slice(-2) : '', key = side ? n.slice(0, -2) : n;
    if (TORSO[key]) return { torso: TORSO[key] };
    if (!LIMBS[key]) return null;
    const [part, from, to, f0, f1] = LIMBS[key], A = head(from + (key === 'neck_01' ? '' : side)), B = head(to + (key === 'neck_01' ? '' : side));
    const length = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    return { part, A, a: [0, 1, 2].map(k => (B[k] - A[k]) / length), length, f0, f1, x: A[0] > 0 ? 1 : -1 };
  });
  list.shX = Math.abs(head('upperarm_l')[0]);
  return list;
}
function frame(pos, m, rules, B) {
  const shShift = rules.shX * (B.wide - 1);
  for (let i = 0; i < m.n; i++) {
    const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2];
    let dx = 0, dy = 0, dz = 0;
    for (let j = 0; j < 4; j++) {
      const w = m.jw0[i * 4 + j] / 255, R = w && rules[m.ji0[i * 4 + j]];
      if (!R) continue;
      if (R.torso) { const k = w * (B[R.torso] - 1); dx += x * k; dz += (z - .01) * k * 1.2; continue; }
      const { A, a, length } = R, t = ((x - A[0]) * a[0] + (y - A[1]) * a[1] + (z - A[2]) * a[2]) / length;
      const rx = x - A[0] - a[0] * t * length, ry = y - A[1] - a[1] * t * length, rz = z - A[2] - a[2] * t * length;
      let k = (B[R.part] - 1) * (R.f0 === undefined ? 1 : 1 - fade(R.f0, R.f1, t));
      if (R.part === 'arm') {
        // fullest on the top and outer side, a third of the way to the elbow
        const out = (rx * R.x * .72 + ry * .69) / (Math.hypot(rx, ry, rz) || 1);
        k += B.delt * fade(-.12, .16, t) * (1 - fade(.28, .62, t)) * (.6 + .4 * out);
      }
      dx += w * rx * k; dy += w * ry * k; dz += w * rz * k;
      if (R.part === 'thigh') dx += w * A[0] * (B.hip - 1) * (1 - Math.max(0, Math.min(1, t)));
    }
    // Body.fk() translates the widened shoulder joint by shShift; blend-zone vertices take only the difference so bind pose stays seamless and arms pivot around the true widened socket
    if (m.armS) dx += (m.arm0[i] - m.armS[i]) * shShift;
    pos[o] = x + dx; pos[o + 1] = y + dy; pos[o + 2] = z + dz;
  }
}

export function normals(pos, idx, weld, out) {
  out.fill(0);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const i of [idx[t], idx[t + 1], idx[t + 2]]) { const w = weld[i] * 3; out[w] += nx; out[w + 1] += ny; out[w + 2] += nz; }
  }
  for (let i = 0; i < weld.length; i++) {
    const w = weld[i] * 3, l = Math.hypot(out[w], out[w + 1], out[w + 2]) || 1;
    if (weld[i] === i) { out[w] /= l; out[w + 1] /= l; out[w + 2] /= l; }
  }
  for (let i = 0; i < weld.length; i++) if (weld[i] !== i) out.copyWithin(i * 3, weld[i] * 3, weld[i] * 3 + 3);
  return out;
}

const attr = (a, n, norm) => new THREE.BufferAttribute(a, n, norm);

// position, bpos (unmorphed), normal, uv, skin, aux(ao, hairline, curvature, region), ex0..ex6
export function geometry(pack, name, shape, range) {
  const m = pack.meshes[name], g = new THREE.BufferGeometry(), aux = new Uint8Array(m.n * 4);
  for (let i = 0; i < m.n; i++) { aux[i * 4] = m.ao ? m.ao[i] : 255; aux[i * 4 + 1] = m.hair ? m.hair[i] : 0; aux[i * 4 + 2] = m.cur ? m.cur[i] : 0; aux[i * 4 + 3] = m.reg ? m.reg[i] : 0; }
  g.setAttribute('position', attr(shape.pos, 3));
  g.setAttribute('bpos', attr(m.pos, 3));
  g.setAttribute('normal', attr(shape.nrm, 3));
  g.setAttribute('uv', attr(m.uv, 2, true));
  g.setAttribute('skinIndex', attr(m.ji, 4));
  g.setAttribute('skinWeight', attr(m.jw, 4, true));
  g.setAttribute('aux', attr(aux, 4, true));
  if (m.ouv) g.setAttribute('ouv', attr(m.ouv, 2, true));
  if (m.edge) g.setAttribute('edge', attr(m.edge, 1));
  if (m.ex) m.ex.forEach((x, k) => {
    const a = new Int16Array(m.n * 3);
    if (x) for (let j = 0; j < x.i.length; j++) a.set(x.d.subarray(j * 3, j * 3 + 3), x.i[j] * 3);
    g.setAttribute('ex' + k, attr(a, 3, true));
  });
  g.setIndex(attr(range ? m.idx.subarray(range[0], range[1]) : m.idx, 1));
  return g;
}

export function eyeCentres(pack, weights) {
  const { c, d } = pack.man.eye;
  return c.map((p, side) => {
    const q = [...p];
    pack.man.morphs.forEach((n, j) => { const s = weights[n]; if (s) for (let a = 0; a < 3; a++) q[a] += s * d[j][side][a]; });
    return q;
  });
}
