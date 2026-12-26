// Hair you can see the strands of: ribbons for cropped and combed styles, brows and beards; coil shells for
// afro textures; tubes for locs, twists, braids and cornrows. All of one head is at most two draws.
import * as THREE from 'three';
import { rng, clamp, lerp, smooth, TAU } from '../../math.js';
import { NOISE3 } from './bake.js';
import { morphed, EX_METRES } from './pack.js';
import { FILL } from './materials.js';

const C = [0, 1.888, .022];                                   // centre of the skull
const bandY = a => 1.944 - .007 * Math.cos(a);                // the headband's height round the head, a = 0 over the nose
const UNDER = { afro: .012, dreads: .007, twists: .006, braids: .005, sidepart: .003, slick: .003, crop: .002 };   // hair left standing under it
// hair `h` long at point `o` of the scalp, flattened where a headband presses it, so none pokes out through the band.
// An afro under one is tapered below it: left full there it bulges again and the head reads as two clumps.
const pressed = (look, p, o, h) => {
  if (!look.hb) return h;
  const over = p[o + 1] - bandY(Math.atan2(p[o], p[o + 2] - C[2]));
  return lerp(Math.min(h, (UNDER[look.hair] || .0008) - .0006), over < 0 && look.hair === 'afro' ? Math.min(h, .019) : h, smooth(Math.abs(over), .019, .027));
};
const V = () => new THREE.Vector3();
const elAz = (x, y, z) => { const dx = x - C[0], dy = y - C[1], dz = z - C[2], r = Math.hypot(dx, dy, dz); return [Math.asin(dy / r) * 57.3, Math.atan2(dx, dz) * 57.3, r]; };

// same regions the skin bake paints, so roots and paint agree
const sat = x => clamp(x, 0, 1);
function beardRegion(x, y, z, style) {
  if (y < 1.73 || y > 1.90 || z < .02) return 0;
  const az = Math.atan2(Math.abs(x), z - .02) * 57.3;
  let top = lerp(1.7925, 1.815, smooth(az, 8, 24)); top = lerp(top, 1.843, smooth(az, 26, 46)); top = lerp(top, 1.892, smooth(az, 47, 54));
  const bot = 1.742 + .012 * smooth(az, 20, 60);
  const ragged = .0045 * Math.sin(x * 410 + z * 530) * Math.sin(y * 370 + x * 150) + .0028 * Math.sin(x * 1370 + y * 910 + z * 480);
  const bd = smooth(Math.min(top - y, y - bot, (lerp(83, 61.5, smooth(y, 1.808, 1.842)) - az) * .0016) + ragged, -.009, .007);
  const ax = Math.abs(x), sy = 1.8235 - .0135 * smooth(ax, .004, .031);
  const st = smooth(Math.min(.0050 - Math.abs(y - sy) - .0012 * (1 - smooth(ax, 0, .006)), .0335 - ax), -.0012, .0035);
  const front = 1 - smooth(az, 24, 34);
  if (style === 'mustache') return st;
  if (style === 'chinstrap') return bd * sat((1.792 - y - .8 * Math.max(0, ax - .04)) / .01);
  if (style === 'goatee') return Math.max(bd * front * (1 - smooth(y, 1.800, 1.815)), st * .9);
  return Math.max(bd, st);
}
export function browShape(v) { return { y: 1.9012 + ((v.seed % 13) - 6) * .00018 + v.browY * .0024, w: .0043 + (v.seed % 7) * .00022, style: v.browS }; }
function browRegion(x, y, z, b) {
  const t = (Math.abs(x) - .0100) / .0455;
  if (z < .09 || t < -.05 || t > 1.05) return 0;
  const arch = b.style === 1 ? .0018 : b.style === 2 ? .0078 : .0048;
  const yc = b.y + arch * Math.sin(sat(t) * 2.05) - (b.style === 2 ? .0070 : .0050) * t * t * t;
  const w = b.w * (b.style === 3 ? 1.45 : b.style === 4 ? .62 : 1) * lerp(1, .34, smooth(t, .42, 1.02));
  return sat((1.15 - Math.abs(y - yc) / w) * 2);
}

// growable geometry: ribbons and tubes, every vertex on the head bone
function Builder(head) {
  const P = [], N = [], T = [], K = [], C_ = [], E = [], I = [];
  const vert = (p, n, t, h, kind, col, sway, e) => {
    const i = K.length / 3;
    P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); T.push(t.x, t.y, t.z); K.push(h, kind, sway); C_.push(col.r, col.g, col.b);
    if (e) E.push(i, e);
    return i;
  };
  const side = V(), tmp = V(), t = V();
  return {
    P, I, vert,
    // pts: path, n: surface normal under it, w: half width at the root
    ribbon(pts, n, w, col, e, sway = 0, kind = 0, taper = .9) {
      const len = pts.length - 1; let prev = null;
      for (let i = 0; i <= len; i++) {
        t.subVectors(pts[Math.min(i + 1, len)], pts[Math.max(i - 1, 0)]).normalize();
        side.crossVectors(t, n).normalize().multiplyScalar(w * (1 - taper * i / len));
        const nn = tmp.copy(n).addScaledVector(t, .15).normalize().clone();
        const a = vert(pts[i].clone().add(side), nn, t, i / len, kind, col, sway * (i / len) ** 2, e);
        const b = vert(pts[i].clone().sub(side), nn, t, i / len, kind, col, sway * (i / len) ** 2, e);
        if (prev) I.push(prev[0], prev[1], a, a, prev[1], b);
        prev = [a, b];
      }
    },
    // lie: the skull centre, for a braid lying flat on it (only its top half can be seen)
    tube(pts, r, ring, col, kind, sway = 0, lie) {
      const len = pts.length - 1, u = V(), v = V(), n = V(), p = V(); let prev = null;
      const arc = lie ? TAU / 2 : TAU, flat = lie ? .6 : 1;
      for (let i = 0; i <= len; i++) {
        t.subVectors(pts[Math.min(i + 1, len)], pts[Math.max(i - 1, 0)]).normalize();
        if (lie) { v.subVectors(pts[i], lie).normalize(); u.crossVectors(t, v).normalize(); v.crossVectors(u, t); }
        else { u.set(0, 1, 0); if (Math.abs(t.y) > .9) u.set(1, 0, 0); u.crossVectors(t, u).normalize(); v.crossVectors(t, u); }
        const rr = r(i / len), now = [];
        for (let k = 0; k <= ring; k++) {
          const a = k / ring * arc, c = Math.cos(a), s = Math.sin(a);
          p.copy(pts[i]).addScaledVector(u, c * rr).addScaledVector(v, s * rr * flat);
          n.copy(u).multiplyScalar(c * flat).addScaledVector(v, s).normalize();
          now.push(vert(p, n, t, i / len, kind, col, sway * (i / len) ** 2, null));
        }
        if (prev) for (let k = 0; k < ring; k++) I.push(prev[k], now[k], prev[k + 1], prev[k + 1], now[k], now[k + 1]);
        prev = now;
      }
    },
    // (packing tens of thousands of vertices is a stall of its own, so it goes a piece at a time too)
    *geometry() {
      if (!I.length) return null;
      const g = new THREE.BufferGeometry(), f = (a, s) => new THREE.Float32BufferAttribute(a, s);
      const n = K.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { si[i * 4] = head; sw[i * 4] = 1; }
      g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3));
      yield;
      g.setAttribute('aT', f(T, 3)); g.setAttribute('color', f(C_, 3));
      yield;
      // along the hair, kind, sway: one attribute, because 16 is all a GPU promises and the face needs seven
      g.setAttribute('aHKS', f(K, 3));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      // only brows and beards move with the face
      if (E.length) for (let k = 0; k < 7; k++) {
        const a = new Int16Array(n * 3);
        for (let j = 0; j < E.length; j += 2) a.set(E[j + 1][k], E[j] * 3);
        g.setAttribute('ex' + k, new THREE.BufferAttribute(a, 3, true));
      }
      g.userData.ex = E.length > 0;
      g.setIndex(I);
      return g;
    },
  };
}

// random points on a mesh, weighted by area × region(base position)
function scatter(pos, base, idx, region, R) {
  const acc = [], tris = []; let sum = 0;
  const a = V(), b = V(), c = V(), ab = V(), ac = V();
  for (let i = 0; i < idx.length; i += 3) {
    const x = idx[i], y = idx[i + 1], z = idx[i + 2];
    const w = region((base[x * 3] + base[y * 3] + base[z * 3]) / 3, (base[x * 3 + 1] + base[y * 3 + 1] + base[z * 3 + 1]) / 3, (base[x * 3 + 2] + base[y * 3 + 2] + base[z * 3 + 2]) / 3, x, y, z);
    if (w <= 0) continue;
    a.fromArray(pos, x * 3); ab.fromArray(pos, y * 3).sub(a); ac.fromArray(pos, z * 3).sub(a);
    sum += ab.cross(ac).length() * .5 * w; acc.push(sum); tris.push(i);
  }
  return {
    area: sum,
    pick() {
      if (!sum) return null;
      const r = R() * sum; let lo = 0, hi = acc.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (acc[m] < r) lo = m + 1; else hi = m; }
      const i = tris[lo]; let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const k = [idx[i], idx[i + 1], idx[i + 2]], bw = [1 - u - v, u, v];
      const at = arr => V().set(...[0, 1, 2].map(j => arr[k[0] * 3 + j] * bw[0] + arr[k[1] * 3 + j] * bw[1] + arr[k[2] * 3 + j] * bw[2]));
      return { p: at(pos), b: at(base), k, bw, at };
    },
  };
}

const STRANDS = {   // count, length on top, length at the sides, half width, flow
  short: { n: 5200, top: .012, side: .0035, w: .00030, curl: .5 },
  crop: { n: 5200, top: .024, side: .0035, w: .00034, curl: .6 },
  sidepart: { n: 5600, top: .058, side: .012, w: .00044, curl: .12 },
  slick: { n: 5600, top: .064, side: .016, w: .00044, curl: .08 },
};
const SHELLS = {    // layers, freq of the coil pattern, height(el, |az|, field, x, y, z, r)
  buzz: { n: 4, f: 1000, solid: .25, h: (el, az, d) => .0026 * smooth(d, -2, 9) },      // thins into the hairline
  waves: { n: 4, f: 700, solid: .3, h: () => .0032 },
  curlfade: { n: 9, f: 190, solid: .22, h: (el, az, d) => (.003 + .030 * smooth(el, 32, 58)) * smooth(d, -2, 10) },
  afro: { n: 12, f: 300, solid: .3, round: .75, h: (el, az, d, x, y, z, r) => Math.max(.012, .156 + .012 * smooth(el, 0, 60) - r) * smooth(d, -3, 13) },
  hightop: { n: 10, f: 230, solid: .2, flat: 1, h: (el, az, d, x, y, z, r) => lerp(.003, Math.min(Math.max(0, 2.064 - y) / Math.max(.25, (y - C[1]) / r), .085), smooth(el, 36, 52)) * smooth(d, -2, 8) },
  frohawk: { n: 9, f: 200, solid: .2, h: (el, az, d, x) => (.0028 + .040 * (1 - smooth(Math.abs(x), .022, .052)) * smooth(el, 5, 30)) * smooth(d, -2, 9) },
};

// The scalp mesh was fitted to the flat game's head. This head is subdivided, morphed and fitted to portraits, so move
// every scalp vertex onto the skin's radius: short of it roots and braids end up inside, past it hair floats.
function seat(hs, skin) {
  const NE = 36, NA = 72, cells = [], P = skin.attributes.position.array, B = skin.attributes.bpos.array;
  const bin = (x, y, z) => { const [el, az] = elAz(x, y, z); return [clamp(Math.floor((el + 90) / 5), 0, NE - 1), Math.floor((az + 180) / 5) % NA]; };
  for (let i = 0; i < P.length; i += 3) {
    if (B[i + 1] < 1.76 || B[i + 1] > 2.1 || (Math.abs(B[i]) > .072 && B[i + 1] < 1.915 && B[i + 2] > -.025 && B[i + 2] < .06)) continue;      // not the ears
    const x = P[i] - C[0], y = P[i + 1] - C[1], z = P[i + 2] - C[2], r = Math.hypot(x, y, z), [e, a] = bin(P[i], P[i + 1], P[i + 2]);
    (cells[e * NA + a] ??= []).push(x / r, y / r, z / r, r);
  }
  for (let i = 0; i < hs.pos.length; i += 3) {
    const x = hs.pos[i] - C[0], y = hs.pos[i + 1] - C[1], z = hs.pos[i + 2] - C[2], r = Math.hypot(x, y, z), [e, a] = bin(hs.pos[i], hs.pos[i + 1], hs.pos[i + 2]);
    // the skin right under this point: the widest of it over a wider patch is the forehead's or an ear's at the temples
    let s = 0, best = .985, near = 0;
    for (let de = -1; de <= 1; de++) for (let da = -1; da <= 1; da++) {
      const list = cells[clamp(e + de, 0, NE - 1) * NA + (a + da + NA) % NA];
      for (let k = 0; list && k < list.length; k += 4) {
        const c = (x * list[k] + y * list[k + 1] + z * list[k + 2]) / r;
        if (c > .998 && list[k + 3] > s) s = list[k + 3];
        if (c > best) { best = c; near = list[k + 3]; }
      }
    }
    s = (s || near) + .0004;
    if (s > .05 && s - r < .02 && r - s < .03) {       // and pull it in where a fitted head is narrower, or it hangs off the temples
      const k = s / r; hs.pos[i] = C[0] + x * k; hs.pos[i + 1] = C[1] + y * k; hs.pos[i + 2] = C[2] + z * k;
    }
  }
  return hs;
}

// v: resolved look; skinGeo: the morphed skin geometry; q: 0 match, 1 close-up. A generator: every `yield` is a place
// where a frame may go out.
export function* buildHair(pack, v, weights, skinGeo, q = 1) {
  const R = rng(v.seed * 31 + 7), head = pack.bones.findIndex(b => b.n === 'head');
  const base = new THREE.Color(v.hairC), beardBase = new THREE.Color(v.beardC);
  const vary = (c, k = .5) => c.clone().multiplyScalar(1 - k / 2 + R() * k);
  const B = Builder(head);
  const hm = pack.meshes.hair, shape = morphed(pack, 'hair', weights), style = v.hair;
  yield;
  const hs = seat(shape, skinGeo);
  yield;
  const field = i => (hm.hair[i] - 127) / 2 - v.hl;
  const sk = skinGeo.attributes, sidx = skinGeo.index.array;
  const exAt = s => [0, 1, 2, 3, 4, 5, 6].map(k => { const a = sk['ex' + k].array; return [0, 1, 2].map(j => a[s.k[0] * 3 + j] * s.bw[0] + a[s.k[1] * 3 + j] * s.bw[1] + a[s.k[2] * 3 + j] * s.bw[2]); });
  const normalAt = s => s.at(sk.normal.array).normalize();
  const density = q ? 1 : .42;
  yield;

  // ---- eyebrows: hairs up at the nose, sweeping out to the tail
  const brows = browShape(v);
  if (v.photo) [brows.y, brows.w] = [pack.faces.brow[0] + v.browY * .0024, pack.faces.brow[1]];
  const bs = scatter(sk.position.array, sk.bpos.array, sidx, (x, y, z) => browRegion(x, y, z, brows), R);
  const [hairs, wide] = v.photo ? [v.browS ? .45 : 0, .8] : [1, 1];     // a photograph brings its own brows: strands only for a chosen shape
  for (let i = 0; i < (v.browS === 3 ? 900 : v.browS === 4 ? 420 : 660) * density * hairs; i++) {
    const s = bs.pick(); if (!s) break;
    if (R() > browRegion(s.b.x, s.b.y, s.b.z, brows)) continue;
    const n = normalAt(s), side = Math.sign(s.b.x), t = (Math.abs(s.b.x) - .01) / .0455;
    const ang = lerp(1.25, -.22, smooth(t, 0, .45)) + (R() - .5) * .35;
    const d = V().set(Math.cos(ang) * side, Math.sin(ang), 0); d.addScaledVector(n, -d.dot(n)).normalize();
    const len = .0062 * (.7 + R() * .6), p0 = s.p.clone().addScaledVector(n, .0002);
    const p1 = p0.clone().addScaledVector(d, len * .55).addScaledVector(n, .0009);
    const p2 = p0.clone().addScaledVector(d, len).addScaledVector(n, .0008);
    B.ribbon([p0, p1, p2], n, .000115 * (q ? 1 : 1.9) * wide, vary(base, .5), exAt(s));
  }

  yield;

  // ---- beard
  const BEARD = { mustache: [520, .0095], chinstrap: [900, .0060], goatee: [1100, .0095], short: [2400, .0065], full: [3200, .0150], long: [3400, .034] }[v.beard];
  if (BEARD) {
    const [count, length] = BEARD;
    const sc = scatter(sk.position.array, sk.bpos.array, sidx, (x, y, z) => beardRegion(x, y, z, v.beard), R);
    for (let i = 0; i < count * density; i++) {
      if (i % 250 === 0) yield;
      const s = sc.pick(); if (!s) break;
      if (R() > beardRegion(s.b.x, s.b.y, s.b.z, v.beard)) continue;
      const n = normalAt(s), chin = 1 - smooth(s.b.y, 1.775, 1.815), lip = smooth(s.b.y, 1.812, 1.820) * (1 - smooth(Math.abs(s.b.x), .030, .036));
      const len = length * (.55 + R() * .7) * (v.beard === 'long' ? .3 + 1.2 * chin : 1) * (lip ? .7 : 1);
      const d = V().set((R() - .5) * .9 + (lip ? Math.sign(s.b.x) * .8 : 0), -1 + (R() - .5) * .5, .25 + (R() - .5) * .6);
      d.addScaledVector(n, -d.dot(n) * .8).normalize();
      const pts = [s.p.clone()];
      let p = s.p.clone(), dir = n.clone().multiplyScalar(.8).addScaledVector(d, .7).normalize();
      for (let k = 0, segs = q ? 3 : 2; k < segs; k++) {
        p = p.clone().addScaledVector(dir, len / segs); pts.push(p);
        dir.addScaledVector(d, .55 * 3 / segs).add(V().set(R() - .5, R() - .5, R() - .5).multiplyScalar(v.beard === 'long' ? .5 : 1.1));
        dir.addScaledVector(n, -.15 * 3 / segs).normalize();
      }
      B.ribbon(pts, n, .00017 * (q ? 1 : 2), vary(beardBase, .6), exAt(s));
    }
  }

  // ---- scalp
  let roots0;
  const scalpRoots = () => roots0 ??= scatter(hs.pos, hm.pos, hm.idx, (x, y, z, a, b, c) => sat(((field(a) + field(b) + field(c)) / 3 + 1) / 6), R);
  const normalOf = s => s.at(hs.nrm).normalize();
  const fieldAt = s => field(s.k[0]) * s.bw[0] + field(s.k[1]) * s.bw[1] + field(s.k[2]) * s.bw[2];
  const st = STRANDS[style];
  if (st) {
    const sc = scalpRoots();
    for (let i = 0; i < st.n * density; i++) {
      if (i % 300 === 0) yield;
      const s = sc.pick(); if (!s) break;
      const n = normalOf(s), [el, az] = elAz(s.b.x, s.b.y, s.b.z), d = fieldAt(s);
      const top = smooth(el + (Math.abs(az) > 100 ? 8 : 0), 28, 52);
      const len = lerp(st.side, st.top, top) * (.7 + R() * .6) * lerp(.35, 1, smooth(d, 0, 7));
      let flow;
      if (style === 'sidepart') flow = top > .5 ? V().set(s.b.x > .034 ? .8 : -1, .1, -.45) : V().set(Math.sign(s.b.x) * .1, -1, -.35);
      else if (style === 'slick') flow = top > .4 ? V().set(s.b.x * 3, .15, -1) : V().set(0, -.45, -1);
      else flow = V().set((R() - .5) * .5 + s.b.x * 2, -.55, top > .5 ? 1 : .1);
      flow.addScaledVector(n, -flow.dot(n)).normalize();
      const full = st.top > .04 ? 5 : 3, seg = q ? full : (full + 1) >> 1, bend = full / seg, pts = [s.p.clone().addScaledVector(n, .0002)];
      const lift = st.top > .04 ? .55 : .85;
      let dir = n.clone().multiplyScalar(lift).addScaledVector(flow, .75).normalize(), p = pts[0];
      for (let k = 0; k < seg; k++) {
        p = p.clone().addScaledVector(dir, len / seg); pts.push(p);
        dir.addScaledVector(flow, .6 * bend).addScaledVector(n, -lift * (st.top > .04 ? .42 : .2) * bend).add(V().set(R() - .5, R() - .5, R() - .5).multiplyScalar(st.curl)).normalize();
      }
      B.ribbon(pts, n, st.w * (q ? 1 : 1.9) * (top > .3 ? 1 : .8), vary(base, .55));
    }
  }

  // ---- locs, twists, braids: hanging tubes from parted sections
  const tubeStyle = { dreads: [190, .0180, .0062], braids: [230, .0155, .0044], twists: [190, .0165, .0052] }[style];
  if (tubeStyle) {
    const [count, gap, rad] = tubeStyle, sc = scalpRoots(), roots = [];
    yield;
    for (let i = 0; i < 6000 && roots.length < count; i++) {
      if (i % 500 === 499) yield;
      const s = sc.pick(); if (!s) break;
      if (fieldAt(s) < 2.5 || roots.some(r => r.p.distanceToSquared(s.p) < gap * gap)) continue;
      roots.push(s);
    }
    const centre = V().set(C[0], C[1], C[2] + .02);
    for (const [i, s] of roots.entries()) {
      if (i % 30 === 0) yield;
      const n = normalOf(s), back = s.p.z < .06, front = s.p.z > .085;
      let d, len, droop; const seg = style === 'twists' ? (q ? 5 : 3) : (q ? 10 : 6), j = () => (R() - .5) * .3;
      if (style === 'twists') { d = V().set(n.x + j() * 2, n.y * .8 + .25 + j(), n.z + j() * 2); len = .028 + R() * .018; droop = .9 + 1.5 * (1 - Math.max(0, n.y)); }
      else if (front) { d = V().set((s.p.x >= 0 ? 1 : -1) * (.85 + j() * .4), .2, -.75 + j() * .4); len = .15 + R() * .05; droop = 3.4; }
      else { d = V().set(n.x * .55 + j() * .5, n.y * .12 - .30, n.z * (back ? .55 : .10) - .32 + j() * .5); len = back ? .20 + R() * .08 : .15 + R() * .05; droop = 5.2; }
      d.normalize();
      const pts = [s.p.clone().addScaledVector(n, -.001)]; let p = pts[0];
      for (let k = 0; k < seg; k++) {
        p = p.clone().addScaledVector(d, len / seg);
        d.y -= droop / seg; d.normalize();
        const e = p.clone().sub(centre); e.y *= .95; const rr = Math.hypot(e.x * 1.12, e.y, e.z * .92);
        if (rr < .112 && p.y > 1.76) p.sub(centre).multiplyScalar(.112 / rr).add(centre);      // lie on the skull
        pts.push(p);
      }
      if (pts.some(q2 => q2.z > .085 && q2.y < 1.935 && Math.abs(q2.x) < .074)) continue;      // never across the face
      B.tube(pts, t => rad * (t > .93 ? .5 : 1 - .12 * t) * (style === 'dreads' ? 1 + .14 * Math.sin(t * 27 + s.p.x * 90) : 1), q ? 6 : 4, vary(base, .35), style === 'braids' ? 1 : 2, style === 'twists' ? .2 * len : len);
    }
  }
  // ---- cornrows: raised braids following the partings the skin paint leaves
  if (style === 'cornrows') {
    const grid = radiusMap(hs.pos, hm, field);
    const skull = V().set(...C);
    for (let row = -7; row <= 7; row++) {
      yield;
      const a = row * Math.PI / 16, pts = [];
      for (let k = 0; k <= 34; k++) {
        const th = lerp(.62, -.42, k / 34) * Math.PI;                               // front hairline, over, to the nape
        const dir = V().set(Math.sin(a), Math.cos(a) * Math.cos(th), Math.cos(a) * Math.sin(th)).normalize();
        const r = grid(dir); if (r.d < -1) { if (pts.length > 3) break; pts.length = 0; continue; }
        pts.push(V().copy(skull).addScaledVector(dir, r.r + .0002 - .0035 * Math.max(0, 1 - pts.length / 5)));     // the root tucks into the hairline
      }
      if (pts.length > 2) B.tube(pts, t => .0088 * Math.min(1, .65 + t * 2.5) * (t > .92 ? .7 : 1), q ? 6 : 4, vary(base, .2), 3, 0, skull);
    }
  }
  if (style === 'bun') {
    const c = V().set(0, 1.955, -.060);
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4, h = 1 - 2 * (i + .5) / 34, r = Math.sqrt(1 - h * h);
      const pts = [0, 1, 2, 3, 4].map(k => { const an = a + k * .55; return V().set(Math.cos(an) * r, h * (1 - k * .06), Math.sin(an) * r).multiplyScalar(.030).add(c); });
      B.tube(pts, () => .0085, q ? 6 : 4, vary(base, .3), 2, 0);
    }
  }

  // ---- shells (coils) and the short fuzz that breaks their outline
  let shells = null;
  const sh = SHELLS[style] || (style === 'bun' ? SHELLS.waves : style === 'cornrows' ? null : tubeStyle || st ? SHELLS.buzz : null);
  if (sh) {
    const n = hm.n, layers = Math.max(2, Math.round(sh.n * (q ? 1 : .55)));
    const dirs = new Float32Array(n * 3), height = new Float32Array(n), flow = new Float32Array(n * 3), thin = new Float32Array(n);
    const fade = style === 'curlfade' || style === 'frohawk', crown = V().set(C[0], C[1] + .095, C[2] - .055), d = V(), up = V();
    for (let i = 0; i < n; i++) {
      const x = hs.pos[i * 3], y = hs.pos[i * 3 + 1], z = hs.pos[i * 3 + 2], [el, az, r] = elAz(hm.pos[i * 3], hm.pos[i * 3 + 1], hm.pos[i * 3 + 2]);
      height[i] = pressed(v, hs.pos, i * 3, sh.h(el, Math.abs(az), field(i), x, y, z, r));
      let nx = hs.nrm[i * 3], ny = hs.nrm[i * 3 + 1], nz = hs.nrm[i * 3 + 2];
      if (sh.round || sh.flat) {
        const ox = x - C[0], oy = y - C[1], oz = z - C[2], l = Math.hypot(ox, oy, oz), t = sh.round ?? .55;
        nx = lerp(nx, ox / l, t); ny = lerp(ny, oy / l, t); nz = lerp(nz, oz / l, t);
        if (sh.flat) { nx *= .35; nz *= .35; ny = Math.max(ny, .4); }
        const m = Math.hypot(nx, ny, nz); nx /= m; ny /= m; nz /= m;
      }
      dirs.set([nx, ny, nz], i * 3);
      up.set(nx, ny, nz); d.set(x, y, z).sub(crown).addScaledVector(up, -d.dot(up)).normalize(); d.toArray(flow, i * 3);
      thin[i] = fade ? 7 * (1 - smooth(el, 10, 40)) : 0;
    }
    yield;
    const keep = [];
    for (let i = 0; i < hm.idx.length; i += 3) { const a = hm.idx[i], b = hm.idx[i + 1], c = hm.idx[i + 2]; if (Math.max(field(a), field(b), field(c)) > -2) keep.push(a, b, c); }
    const drawn = q ? keep : cluster(hs.pos, keep, .01);      // the scalp is fine enough for a close-up, four times too fine for the floor
    yield;
    const P = new Float32Array(n * layers * 3), N = new Float32Array(n * layers * 3), T = new Float32Array(n * layers * 3), A = new Float32Array(n * layers * 2), B0 = new Float32Array(n * layers * 3), I = [];
    for (let k = 0; k < layers; k++) {
      yield;
      const f = layers === 1 ? 1 : k / (layers - 1), s = sh.solid + (1 - sh.solid) * f;
      for (let i = 0; i < n; i++) {
        const o = (k * n + i) * 3, h = .0004 + height[i] * s;
        for (let j = 0; j < 3; j++) { P[o + j] = hs.pos[i * 3 + j] + dirs[i * 3 + j] * h; N[o + j] = dirs[i * 3 + j]; B0[o + j] = hm.pos[i * 3 + j] + dirs[i * 3 + j] * h; }
        for (let j = 0; j < 3; j++) T[o + j] = flow[i * 3 + j];
        A[(k * n + i) * 2] = f; A[(k * n + i) * 2 + 1] = field(i) - thin[i];
      }
      for (const i of drawn) I.push(i + k * n);
    }
    shells = new THREE.BufferGeometry();
    const f = (a, s) => new THREE.BufferAttribute(a, s);
    shells.setAttribute('position', f(P, 3)); shells.setAttribute('normal', f(N, 3)); shells.setAttribute('aT', f(T, 3)); shells.setAttribute('aL', f(A, 2)); shells.setAttribute('bpos', f(B0, 3));
    const si = new Uint16Array(n * layers * 4), sw = new Float32Array(n * layers * 4);
    for (let i = 0; i < n * layers; i++) { si[i * 4] = head; sw[i * 4] = 1; }
    shells.setAttribute('skinIndex', f(si, 4)); shells.setAttribute('skinWeight', f(sw, 4));
    shells.setIndex(I);
    shells.userData = { freq: sh.f, solid: sh.solid, waves: style === 'waves' ? 1 : 0, colour: base.clone() };
    if (sh.round || sh.flat || height.some(h => h > .012)) {
      // coils standing proud of the surface soften the outline
      const sc = scalpRoots();
      for (let i = 0; i < 1500 * density; i++) {
        if (i % 200 === 0) yield;
        const s = sc.pick(); if (!s || fieldAt(s) < 1) continue;
        const k = s.k, bw = s.bw, h = height[k[0]] * bw[0] + height[k[1]] * bw[1] + height[k[2]] * bw[2];
        if (h < .006) continue;
        const d = V().set(...[0, 1, 2].map(j => dirs[k[0] * 3 + j] * bw[0] + dirs[k[1] * 3 + j] * bw[1] + dirs[k[2] * 3 + j] * bw[2])).normalize();
        const u = V().set(R() - .5, R() - .5, R() - .5).cross(d).normalize(), w = V().crossVectors(d, u);
        const p0 = s.p.clone().addScaledVector(d, h * .72), rad = .0014 + R() * .0012, ph = R() * TAU;
        const pts = (q ? [0, 1, 2, 3, 4, 5] : [0, 2, 4]).map(j => p0.clone().addScaledVector(d, j * .0016).addScaledVector(u, Math.cos(ph + j * 1.7) * rad).addScaledVector(w, Math.sin(ph + j * 1.7) * rad));
        B.ribbon(pts, d, .00026 * (q ? 1 : 1.8), vary(base, .5), null, 0, .25, .6);      // (kind .25: a stray coil, with little shine)
      }
    }
  }
  yield;
  const strands = yield* B.geometry();
  yield;
  return { strands, shells, cap: hairCap(hm, hs, field, style, v), head, scalp: hs.pos };
}

// scalp radius by direction from the skull centre
function radiusMap(pos, hm, field) {
  const pts = [];
  for (let i = 0; i < hm.n; i++) { const d = V().set(pos[i * 3] - C[0], pos[i * 3 + 1] - C[1], pos[i * 3 + 2] - C[2]), r = d.length(); pts.push({ d: d.multiplyScalar(1 / r), r, f: field(i) }); }
  return dir => {
    let r = 0, f = 0, w = 0, best = -2, br = .1, bf = -9;
    for (const p of pts) {
      const c = p.d.dot(dir); if (c > best) { best = c; br = p.r; bf = p.f; }
      if (c > .992) { const k = (c - .992) ** 2; r += p.r * k; f += p.f * k; w += k; }
    }
    return w ? { r: r / w, d: f / w } : { r: br, d: best > .97 ? bf : -9 };
  };
}

// the silhouette only: for far players and shadows
function hairCap(hm, hs, field, style, look) {
  if (style === 'bald') return null;
  const lift = { buzz: .001, waves: .0025, short: .006, crop: .011, sidepart: .016, slick: .011, curlfade: .02, afro: .045, hightop: .04, frohawk: .02, twists: .022, dreads: .02, braids: .016, cornrows: .006, bun: .007 }[style] ?? .006;
  const pos = [], nrm = [], idx = [], map = new Int32Array(hm.n).fill(-1);
  for (let i = 0; i < hm.idx.length; i += 3) {
    if ((field(hm.idx[i]) + field(hm.idx[i + 1]) + field(hm.idx[i + 2])) / 3 < 0) continue;
    for (let k = 0; k < 3; k++) {
      const v = hm.idx[i + k];
      if (map[v] < 0) {
        map[v] = pos.length / 3;
        const top = smooth(hm.pos[v * 3 + 1], 1.90, 1.98), h = pressed(look, hs.pos, v * 3, lift * (style === 'curlfade' || style === 'hightop' || style === 'frohawk' ? top : 1) * smooth(field(v), 0, 8)) + .001;
        for (let j = 0; j < 3; j++) { pos.push(hs.pos[v * 3 + j] + hs.nrm[v * 3 + j] * h); nrm.push(hs.nrm[v * 3 + j]); }
      }
      idx.push(map[v]);
    }
  }
  // only far players wear it: one vertex per 2.2 cm cell holds the outline at a tenth of the triangles
  return { pos, nrm, idx: cluster(pos, idx, .022) };
}

// one vertex in each cell stands for the rest: the triangles that survive still close the surface
function cluster(pos, idx, cell) {
  const cells = new Map(), to = [], low = [];
  for (let v = 0; v < pos.length / 3; v++) {
    const key = [0, 1, 2].map(j => Math.round(pos[v * 3 + j] / cell)).join();
    if (!cells.has(key)) cells.set(key, v);
    to[v] = cells.get(key);
  }
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [to[idx[i]], to[idx[i + 1]], to[idx[i + 2]]];
    if (a !== b && b !== c && a !== c) low.push(a, b, c);
  }
  return low;
}

// ---- shading: wrapped diffuse and two anisotropic glints along the hair
const LIGHT = THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `vec3 irradiance = vec3(0.);
  { float nl=dot(geometryNormal,directLight.direction);
    reflectedLight.directDiffuse+=clamp((nl+.45)/1.45,0.,1.)*directLight.color*BRDF_Lambert(material.diffuseColor);
    vec3 H=normalize(directLight.direction+geometryViewDir);
    float a=dot(normalize(gTan+geometryNormal*(.10+gJit)),H), b=dot(normalize(gTan-geometryNormal*(.14-gJit)),H);
    float s1=pow(max(0.,1.-a*a),90.), s2=pow(max(0.,1.-b*b),18.);
    reflectedLight.directSpecular+=directLight.color*clamp(nl*.7+.3,0.,1.)*gShine*(vec3(.032,.027,.023)*s1+material.diffuseColor*1.6*s2+vec3(.003,.0022,.0017)*s2); }`);
// and the whole lit ceiling as one soft source: the band of light that gives dark hair its shape from any side
const CEILING = `{ vec3 up=normalize(mat3(viewMatrix)*vec3(0.,1.,0.)), H=normalize(up+geometryViewDir);
  float a=dot(normalize(gTan+normal*(.08+gJit)),H), fv=saturate(dot(normal,geometryViewDir));
  reflectedLight.indirectSpecular+=gAo*(gShine*vec3(.009,.0068,.0052)*pow(max(0.,1.-a*a),10.)*smoothstep(-.4,.7,dot(normal,up))+vec3(.005,.0045,.0042)*pow(1.-fv,3.)); }`;
const PARS = `vec3 gTan; float gJit=0., gShine=1.;\n` + LIGHT;
const VERT_T = `vT=normalize(normalMatrix*(skinMatrix*vec4(aT,0.)).xyz);`;

function hairPatch(mat, key, uniforms, vp, vm, fp, map) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aT; varying vec3 vT; ${vp}`)
      .replace('#include <skinnormal_vertex>', `#include <skinnormal_vertex>\n${VERT_T}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vm}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vT; uniform float uFill; ${fp}`)
      .replace('#include <lights_physical_pars_fragment>', PARS).replace('#include <map_fragment>', map)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal); gTan=normalize(vT);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=0.; material.specularColorBlended*=0.; material.specularF90=0.;')
      .replace('#include <aomap_fragment>', `reflectedLight.indirectSpecular*=0.; reflectedLight.indirectDiffuse*=gAo; reflectedLight.directDiffuse*=gAo; reflectedLight.indirectDiffuse+=uFill*gAo*diffuseColor.rgb*vec3(.335,.322,.305); ${CEILING}`)
      .replace('void main() {', 'float gAo=1.;\nvoid main() {');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

export function strandMaterial(geo, u, sway) {
  const ex = geo.userData.ex;
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6 });
  return hairPatch(mat, 'vr-strand' + ex, { uEx: u.uEx, uEx2: u.uEx2, uSway: sway, uFill: FILL },
    `attribute vec3 aHKS; uniform vec3 uSway; varying float vAlong,vKind; varying vec3 vB; ${ex ? 'attribute vec3 ex0,ex1,ex2,ex3,ex4,ex5,ex6; uniform vec4 uEx; uniform vec3 uEx2;' : ''}`,
    `vAlong=aHKS.x; vKind=aHKS.y; vB=position; ${ex ? `transformed+=(ex0*uEx.x+ex1*uEx.y+ex2*uEx.z+ex3*uEx.w+ex4*uEx2.x+ex5*uEx2.y+ex6*uEx2.z)*${EX_METRES.toFixed(6)};` : ''} transformed+=uSway*aHKS.z;`,
    `varying float vAlong,vKind; varying vec3 vB; ${NOISE3}`,
    `gJit=(h31(floor(vB*900.))-.5)*.12;
     if(vKind<.5){ gAo=mix(.55,1.,vAlong); diffuseColor.rgb*=.8+.4*vAlong; if(vKind>.2)gShine=.25; }
     else if(vKind>2.5){ vec3 d=vB-vec3(0.,1.888,.022); float r=length(d);
       float across=abs(fract(asin(clamp(d.x/r,-1.,1.))*5.093+.5)-.5)*.196*r;
       float br=abs(fract((atan(d.z,d.y)*r+across*1.1)*105.)-.5)*2.; br=smoothstep(0.,.75,br);
       diffuseColor.rgb*=.4+1.15*br+.4*(vn(vB*1900.)-.5); gAo=mix(.5,1.,br)*(1.-.45*smoothstep(.0065,.0095,across)); gShine=.6; }
     else if(vKind<1.5){ float br=abs(fract(vB.y*130.+vB.z*70.+abs(vB.x)*95.)-.5)*2.; diffuseColor.rgb*=.45+1.1*br+.35*(vn(vB*1900.)-.5); gAo=mix(.55,1.,br); gShine=.7; }
     else { float c=vn(vB*vec3(520.,380.,520.))*.6+vn(vB*1300.)*.4, tw=abs(fract(dot(vB,vec3(130.,210.,130.))+c*.4)-.5)*2.; diffuseColor.rgb*=(.4+1.35*c)*(.65+.7*tw); gAo=mix(.6,1.,c); gShine=.2+.45*tw; }`);
}

export function shellMaterial(geo, sway) {
  const d = geo.userData;
  const mat = new THREE.MeshStandardMaterial({ color: d.colour, roughness: .8, alphaToCoverage: true });
  return hairPatch(mat, 'vr-shell', { uF: { value: d.freq }, uSolid: { value: d.solid }, uWaves: { value: d.waves }, uFill: FILL },
    `attribute vec2 aL; attribute vec3 bpos; varying vec2 vL; varying vec3 vB;`,
    `vL=aL; vB=bpos;`,
    `uniform float uF,uSolid,uWaves; varying vec2 vL; varying vec3 vB; ${NOISE3}`,
    `{ vec3 q=vB*uF; float n=vn(q+vn(q*.5)*2.)*.62+vn(q*2.1+7.)*.38, wave=0.;
       // cropped hair too fine for the pixels turns into crawling dots: past that it is an even nap
       if(uF>500.) n=mix(.5,n,clamp(1.6-length(fwidth(q)),0.,1.));
       // waves are how the hair lies, not where it grows: they shade it and never open it onto the scalp
       if(uWaves>.5){ vec3 d=vB-vec3(0.,1.888,.022); float a=acos(clamp(dot(normalize(d),normalize(vec3(0.,.86,-.5))),-1.,1.)), ph=a*58.+vn(vB*42.)*7.+vn(vB*120.)*2.5; wave=sin(ph)*clamp(1.4-fwidth(ph),0.,1.); }
       float thr=vL.x>0.?vL.x*(uF==300.?.42:.62)+.16:-uWaves;
       // (the outer layers are cut soft, so the outline is a fuzz and not a scatter of hard specks)
       float al=clamp((n-thr)/max(fwidth(n),.02+.14*max(vL.x,0.)*max(vL.x,0.))+.5,0.,1.);
       // the hairline thins out over a centimetre instead of stopping on a jagged pixel edge
       al*=smoothstep(-3.,11.,vL.y+(vn(vB*420.)-.5)*4.+(vn(vB*130.)-.5)*4.);
       if(al<.02)discard;
       // each coil and ridge catches the light by itself: dark at the root and between, a sheen on top
       diffuseColor.a=al; diffuseColor.rgb*=(.45+1.05*n)*mix(.55,1.2,vL.x)*(1.+.9*wave); gAo=mix(.45,1.,vL.x); gShine=(.12+.48*smoothstep(.55,.85,n))*(.35+.65*vL.x)*max(.05,1.+2.6*wave); gJit=(n-.5)*.5; }`);
}

// elastic headband fitted round skull and hair
// towelling wristbands
export function wristbands(v, skin, bones) {
  const lift = (up, down) => Math.max(.0017, .0042 * Math.sqrt(Math.min(1, Math.min(up, down) / .009)));
  return armRings(skin, bones, v.wb, [{ from: 'lowerarm_', to: 'hand_', at: len => [len - .120, len - .042], r: .075, lift }]);
}

// The hems of a compression sleeve. The sleeve itself is painted on the skin map, where each end is a sharp step a few
// texels wide and reads as saw teeth from arm's length: these rings lie over both ends. Every vertex of one reads one texel
// from the middle of that part of the arm, which is plain sleeve. Each stands proud at its free edge, where a doubled hem
// would, and runs flush into the painted knit.
export function sleeveHems(v, skin, bones) {
  return armRings(skin, bones, v.sl, [
    { from: 'lowerarm_', to: 'hand_', at: len => [len - .030, len - .0145], r: .075, lift: up => .0018 * Math.min(1, up / .009) },
    { from: 'upperarm_', to: 'lowerarm_', at: () => [.079, .101], r: .090, lift: (up, down) => .0018 * Math.min(1, down / .009) },
  ], true);
}

// Bands of the arm's own skin lifted off itself, so they bend and twist with it. Each lies between two distances down its
// part of the arm, within r of the bone; the triangles are cut on those two circles, so both edges are exact.
function armRings(skin, bones, sides, rings, cloth) {
  if (!sides) return null;
  const P = skin.attributes.position, N = skin.attributes.normal, J = skin.attributes.skinIndex, W = skin.attributes.skinWeight, U = skin.attributes.uv, X = skin.attributes.aux, idx = skin.index.array;
  const head = n => new THREE.Vector3().fromArray(bones.find(b => b.n === n).h);
  const pos = [], nrm = [], ji = [], jw = [], out = [], across = [], uv = [], aux = [];
  for (const [bit, s] of [[1, 'l'], [2, 'r']]) for (const ring of sides & bit ? rings : []) {
    const E = head(ring.from + s), axis = head(ring.to + s).sub(E), len = axis.length(), [a0, a1] = ring.at(len), at = new Map(), rel = new THREE.Vector3();
    axis.divideScalar(len);
    const point = i => {
      let q = at.get(i);
      if (q) return q;
      rel.fromBufferAttribute(P, i).sub(E);
      const t = rel.dot(axis), r = rel.addScaledVector(axis, -t).length();
      at.set(i, q = { i, t, r, p: new THREE.Vector3().fromBufferAttribute(P, i), n: new THREE.Vector3().fromBufferAttribute(N, i), w: [0, 1, 2, 3].map(c => [J.getComponent(i, c), W.getComponent(i, c)]) });
      return q;
    };
    // the point where the edge from a to b crosses the circle at t, with its share of both ends' bones
    const cross = (a, b, t) => {
      const f = (t - a.t) / (b.t - a.t), sum = new Map();
      for (const [q, k] of [[a, 1 - f], [b, f]]) for (const [j, x] of q.w) sum.set(j, (sum.get(j) ?? 0) + x * k);
      const w = [...sum].sort((m, n) => n[1] - m[1]).slice(0, 4), all = w.reduce((v, [, x]) => v + x, 0);
      return { i: a.i, t, p: a.p.clone().lerp(b.p, f), n: a.n.clone().lerp(b.n, f).normalize(), w: w.map(([j, x]) => [j, x / all]) };
    };
    const cut = (poly, t, side) => poly.flatMap((a, k) => {
      const b = poly[(k + 1) % poly.length], inA = (a.t - t) * side >= 0, inB = (b.t - t) * side >= 0;
      return [...(inA ? [a] : []), ...(inA === inB ? [] : [cross(a, b, t)])];
    });
    let plain = 0;
    if (cloth) for (let i = 0, best = Infinity; i < P.count; i++) { const q = point(i), far = Math.abs(q.t - len / 2); if (q.r < ring.r && far < best) { best = far; plain = i; } }
    const vert = q => {
      if (q.k !== undefined) return q.k;
      const rise = ring.lift(q.t - a0, a1 - q.t) + .0007;
      q.k = pos.length / 3;
      for (let c = 0; c < 3; c++) { pos.push(q.p.getComponent(c) + q.n.getComponent(c) * rise); nrm.push(q.n.getComponent(c)); }
      for (let c = 0; c < 4; c++) { ji.push(q.w[c]?.[0] ?? 0); jw.push(q.w[c]?.[1] ?? 0); }
      across.push(q.t - a0);
      if (cloth) { uv.push(U.getX(plain), U.getY(plain)); for (let c = 0; c < 4; c++) aux.push(X.getComponent(q.i, c)); }
      return q.k;
    };
    for (let t = 0; t < idx.length; t += 3) {
      const tri = [point(idx[t]), point(idx[t + 1]), point(idx[t + 2])];
      if (tri.some(q => q.r > ring.r)) continue;
      const k = cut(cut(tri, a0, 1), a1, -1).map(vert);
      for (let i = 2; i < k.length; i++) out.push(k[0], k[i - 1], k[i]);
    }
  }
  if (!out.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(ji, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(jw, 4)); g.setIndex(out);
  g.setAttribute('across', new THREE.Float32BufferAttribute(across, 1));   // metres up the band, for its ribs
  if (cloth) { g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aux', new THREE.Float32BufferAttribute(aux, 4)); }
  return g;
}

// a strap round the head at height yc(angle), half as tall as h, lying on whatever the skull measures there.
// gap leaves the front open (radians each side of the nose)
function strap(skinGeo, yc, h, thick, under, gap = 0, hair = []) {
  const N = 56, k0 = h / .018, ys = [-.019, -.0165, -.006, .006, .0165, .019].map(y => y * k0), lift = [.0002, .0026, .0038, .0038, .0026, -.001].map(t => t * thick), rows = [-h, 0, h], R3 = rows.map(() => new Float32Array(N));
  // the hair's own base counts too: it is seated a few millimetres proud of the skin in places, and would show through
  for (const bp of [skinGeo.attributes.position.array, hair]) for (let i = 0; i < bp.length / 3; i++) {
    const x = bp[i * 3], y = bp[i * 3 + 1], z = bp[i * 3 + 2] - C[2];
    if (y < 1.84 || y > 2 || (Math.abs(x) > .079 && y < 1.925)) continue;
    const a = (Math.atan2(x, z) + TAU) % TAU, k = Math.floor(a / TAU * N) % N, dy = y - yc(a);
    for (let q = 0; q < 3; q++) if (Math.abs(dy - rows[q]) < .0115) R3[q][k] = Math.max(R3[q][k], Math.hypot(x, z));
  }
  // it presses the hair flat, so it sits on skin or hair base plus what little is under it
  for (const r of R3) {
    for (let i = 0; i < N; i++) if (r[i]) r[i] += under;
    for (let t = 0; t < N && r.some(x => x < .05); t++) { const q = r.slice(); for (let i = 0; i < N; i++) if (q[i] < .05) { const l = q[(i + N - 1) % N], h = q[(i + 1) % N]; r[i] = l > .05 && h > .05 ? (l + h) / 2 : Math.max(l, h); } }
    for (let t = 0; t < 4; t++) { const q = r.slice(); for (let i = 0; i < N; i++) r[i] = Math.max(q[i] * .985, q[i] * .5 + (q[(i + N - 1) % N] + q[(i + 1) % N]) * .25); }
  }
  const P = [], I = [];
  for (let i = 0; i <= N; i++) {
    const a = gap ? gap + i / N * (TAU - 2 * gap) : i / N * TAU + Math.PI, k = Math.floor(((a % TAU) / TAU) * N + .5) % N;
    for (let j = 0; j < 6; j++) {
      const u = (ys[j] + h) / h, q = clamp(Math.floor(u), 0, 1), f = clamp(u - q, 0, 1), r0 = (R3[q][(k + N - 1) % N] + R3[q][k]) / 2, r1 = (R3[q + 1][(k + N - 1) % N] + R3[q + 1][k]) / 2, r = r0 + (r1 - r0) * f + lift[j] + .0008;
      P.push(Math.sin(a) * r, yc(a) + ys[j], Math.cos(a) * r + C[2]);
      if (i < N && j < 5) { const b = i * 6 + j; I.push(b, b + 6, b + 1, b + 1, b + 6, b + 7); }
    }
  }
  return { pos: P, idx: I };
}

// sport goggles: two wrapped lenses in a rubber frame in front of the eyes, and the strap that holds them on
function goggles(v, skinGeo, eyes, scalp) {
  const RX = .0272, RY = .0188, y0 = (eyes[0][1] + eyes[1][1]) / 2 - .001, z0 = (eyes[0][2] + eyes[1][2]) / 2 + .029, wrap = x => -7 * Math.max(0, Math.abs(x) - .022) ** 2;
  const out = [], frame = { colour: '#17181d', rough: .38 }, lens = v.gog === 2 ? { colour: '#161d24', rough: .06, opacity: .62 } : { colour: '#d5e9ff', rough: .04, opacity: .16 };
  const tube = (pts, r, closed) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), closed ? 40 : 10, r, 6, closed); out.push({ pos: g.attributes.position.array, idx: Array.from(g.index.array), ...frame }); g.dispose(); };
  for (const e of eyes) {
    const x0 = Math.sign(e[0]) * Math.max(Math.abs(e[0]), RX + .0045);
    const rim = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, c = Math.cos(a), s = Math.sin(a), x = x0 + RX * Math.sign(c) * Math.abs(c) ** .7; return new THREE.Vector3(x, y0 + RY * Math.sign(s) * Math.abs(s) ** .8, z0 + wrap(x)); });
    tube(rim, .0024, true);
    const P = [x0, y0, z0 + wrap(x0) + .0022], I = [];
    rim.forEach((p, i) => { P.push(p.x, p.y, p.z); I.push(0, 1 + i, 1 + (i + 1) % 16); });
    out.push({ pos: P, idx: I, ...lens });
  }
  tube([[-.0062, .004, 0], [0, .008, .002], [.0062, .004, 0]].map(([x, y, z]) => new THREE.Vector3(x, y0 + y, z0 + z)), .0022, false);
  const gap = Math.atan2(RX * 2 + .002, z0 - C[2] - .014);
  out.push({ ...strap(skinGeo, a => y0 + .004 + .018 * (1 - Math.cos(a)) / 2, .0085, .7, .002, gap, scalp), colour: v.bandC, rough: .9 });
  return out;
}

export function headwear(v, skinGeo, eyes, scalp) {
  const out = [];
  if (v.hb) {
    out.push({ ...strap(skinGeo, bandY, .018, 1, UNDER[v.hair] || .0008, 0, scalp), colour: v.bandC, rough: .92 });
  }
  if (v.gog) out.push(...goggles(v, skinGeo, eyes, scalp));
  return out;
}
