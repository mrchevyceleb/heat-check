// Linear skinning between two bones turned far apart folds the limb: the wrist under a turned controller, the armpit with
// the arm up, the crook of a bent elbow. Each such pair gets bones in between, so no vertex ever blends two that are more
// than a quarter of the turn apart. Same meshes and shaders: only indices, weights and a few more matrices.
// Over the shoulder the sculpt's own weights step sharply, and a raised arm shows every step as a lump or a corner, so
// there they are first spread over the surface.
const N = 3;      // bones between a pair
const SOFT = 30;  // rounds of spreading
// [from, to, the bone whose head they turn about]
const CHAINS = [
  ['clavicle_', 'uparmtw_', 'upperarm_'],     // shoulder and armpit
  ['upperarm_', 'uparmtw_', 'upperarm_'],     // the upper arm's roll
  ['upperarm_', 'lowerarm_', 'lowerarm_'],    // elbow
  ['lowerarm_', 'loarmtw_', 'lowerarm_'],     // the forearm's roll
];
const ARM = /^(upperarm|uparmtw|lowerarm|loarmtw|hand|thumb_0\d|index_0\d|middle_0\d|ring_0\d|pinky_0\d)_/;

export function between(meshes, bones) {
  const at = n => bones.findIndex(b => b.n === n), arm = bones.map(b => ARM.test(b.n)), sideOf = bones.map(b => ARM.test(b.n) ? (b.n.endsWith('_l') ? 1 : -1) : 0);
  const sides = ['l', 'r'].map(s => ({
    ids: ['upperarm_', 'uparmtw_', 'lowerarm_', 'loarmtw_'].map(n => at(n + s)),
    chains: CHAINS.map(([a, b, j]) => ({ a: at(a + s), b: at(b + s), h: bones[at(j + s)].h })),
  }));
  let count = bones.length;
  for (const side of sides) for (const c of side.chains) { c.base = count; count += N; }

  const share = new Float32Array(count);
  for (let i = 0; i < bones.length; i++) share[i] = sideOf[i];
  for (const [k, side] of sides.entries()) {
    const sg = k ? -1 : 1;
    side.chains.forEach((c, ci) => { for (let n = 0; n < N; n++) share[c.base + n] = sg * (ci === 0 ? (n + 1) / (N + 1) : 1); });
  }
  const girdle = bones.map(b => /^(clavicle|upperarm|uparmtw)_/.test(b.n));
  for (const m of Object.values(meshes)) if (m.ji) {
    m.ji0 = m.ji; m.jw0 = m.jw; m.ji = Uint8Array.from(m.ji); m.jw = Uint8Array.from(m.jw);
    soften(m, girdle);
    reweight(m, sides, arm);
    m.arm0 = new Float32Array(m.n); m.armS = new Float32Array(m.n);
    for (let i = 0; i < m.n; i++) {
      let a0 = 0, a1 = 0;
      for (let c = 0; c < 4; c++) { a0 += (m.jw0[i * 4 + c] / 255) * sideOf[m.ji0[i * 4 + c]]; a1 += (m.jw[i * 4 + c] / 255) * share[m.ji[i * 4 + c]]; }
      m.arm0[i] = a0; m.armS[i] = a1;
    }
  }
  return {
    count, base: (side, chain) => sides[side].chains[chain].base,
    pose(M) { for (const side of sides) for (const c of side.chains) pose(M, c); },
  };
}

// Each girdle vertex takes a share of its neighbours' weights, round after round; vertices at one point count as one.
function soften({ n, idx, weld, ji, jw }, girdle) {
  const region = [], used = new Map();
  for (let i = 0; i < n; i++) if (weld[i] === i && [0, 1, 2, 3].reduce((s, c) => s + (girdle[ji[i * 4 + c]] ? jw[i * 4 + c] : 0), 0) > 12) region.push(i);
  if (!region.length) return;
  // who is next to whom
  const from = new Int32Array(n + 1), pair = f => { for (let t = 0; t < idx.length; t++) f(weld[idx[t]], weld[idx[t % 3 === 2 ? t - 2 : t + 1]]); };
  pair((a, b) => { from[a + 1]++; from[b + 1]++; });
  for (let i = 0; i < n; i++) from[i + 1] += from[i];
  const next = new Int32Array(from[n]), fill = from.slice(0, n);
  pair((a, b) => { next[fill[a]++] = b; next[fill[b]++] = a; });
  // weights as one column per bone that can reach the region
  const touched = new Set(region);
  for (const i of region) for (let k = from[i]; k < from[i + 1]; k++) touched.add(next[k]);
  for (const i of touched) for (let c = 0; c < 4; c++) if (jw[i * 4 + c] && !used.has(ji[i * 4 + c])) used.set(ji[i * 4 + c], used.size);
  const B = used.size, bone = [...used.keys()], G = new Float32Array(n * B), H = new Float32Array(region.length * B);
  for (const i of touched) for (let c = 0; c < 4; c++) if (jw[i * 4 + c]) G[i * B + used.get(ji[i * 4 + c])] += jw[i * 4 + c] / 255;
  for (let r = 0; r < SOFT; r++) {
    region.forEach((i, k) => {
      const deg = from[i + 1] - from[i];
      for (let c = 0; c < B; c++) {
        let s = 0;
        for (let e = from[i]; e < from[i + 1]; e++) s += G[next[e] * B + c];
        H[k * B + c] = deg ? G[i * B + c] * .4 + s / deg * .6 : G[i * B + c];
      }
    });
    region.forEach((i, k) => G.set(H.subarray(k * B, k * B + B), i * B));
  }
  // back to four bones a vertex
  const soft = new Set(region);
  for (let v = 0; v < n; v++) if (soft.has(weld[v])) {
    const at = weld[v] * B;
    store(ji, jw, v * 4, bone.map((b, c) => [b, G[at + c]]).filter(x => x[1] > 0));
  }
}

// the four heaviest of [bone, weight] pairs, as bytes that add up to 255
function store(ji, jw, v, list) {
  list.sort((a, b) => b[1] - a[1]);
  if (list.length > 4) list.length = 4;
  const sum = list.reduce((s, x) => s + x[1], 0);
  let left = 255;
  for (let c = 0; c < 4; c++) {
    const x = c < list.length ? Math.min(left, Math.round(list[c][1] / sum * 255)) : 0;
    ji[v + c] = x ? list[c][0] : 0; jw[v + c] = x; left -= x;
  }
  jw[v] += left;
}

// The arrays may be the flat game's own, so between() copies them; the originals stay on the mesh for whatever asks which
// part of the body a vertex belongs to (the player's build).
function reweight(m, sides, arm) {
  const w = new Map(), out = [];
  for (let v = 0; v < m.n * 4; v += 4) {
    for (const side of sides) {
      const [up, upt, fore, foret] = side.ids;
      let U = 0, F = 0, T = 0, up0 = 0, upt0 = 0, fore0 = 0, foret0 = 0;
      w.clear();
      for (let c = 0; c < 4; c++) { const x = m.jw[v + c]; if (x) w.set(m.ji[v + c], (w.get(m.ji[v + c]) ?? 0) + x); }
      up0 = w.get(up) ?? 0; upt0 = w.get(upt) ?? 0; fore0 = w.get(fore) ?? 0; foret0 = w.get(foret) ?? 0;
      U = up0 + upt0; F = fore0 + foret0;
      if (!U && !F) continue;
      const torso = [...w].filter(([b]) => b < arm.length && !arm[b]);
      for (const [, x] of torso) T += x;
      const add = (b, x) => x > 1e-3 && out.push([b, x]), take = (list, k) => list.forEach(([b, s]) => add(b, k * s));
      // the place x quarters of the way along a chain from the bones `from` to the bones `to`, as shares adding to 1
      const along = (chain, x, from, to) => {
        const i = Math.min(N, Math.floor(x)), f = x - i, base = side.chains[chain].base;
        const at = (k, s) => k === 0 ? from.map(([b, t]) => [b, t * s]) : k === N + 1 ? to.map(([b, t]) => [b, t * s]) : [[base + k - 1, s]];
        return [...at(i, 1 - f), ...at(i + 1, f)];
      };
      // Every branch below takes its ends from these two curves, so that neighbours never part where the branch changes.
      const upper = U ? along(1, upt0 / U * (N + 1), [[up, 1]], [[upt, 1]]) : [], lower = F ? along(3, foret0 / F * (N + 1), [[fore, 1]], [[foret, 1]]) : [];
      out.length = 0;
      for (const [b, x] of w) if (b !== up && b !== upt && b !== fore && b !== foret && !(U && T && b < arm.length && !arm[b])) out.push([b, x]);
      if (U && T) {
        // torso to arm: round the shoulder as far as three quarters arm, then across to the upper arm's own roll
        const x = U / (U + T) * (N + 1), total = U + T;
        if (x < 1) {
          torso.sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([b], _, top) => add(b, total * (1 - x) * w.get(b) / top.reduce((s, t) => s + t[1], 0)));
          add(side.chains[0].base, total * x);
        } else if (x <= N) take(along(0, x, [], [[upt, 1]]), total);
        else { add(side.chains[0].base + N - 1, total * (N + 1 - x)); take(upper, total * (x - N)); }
        take(lower, F);
      } else if (U && F) take(along(2, F / (U + F) * (N + 1), upper, lower), U + F);
      else { take(upper, U); take(lower, F); }
      store(m.ji, m.jw, v, out);
    }
  }
}

// the matrices of one chain: `from` turned about the joint by 1/4, 2/4 and 3/4 of the way to `to`
const dot = (M, a, b) => M[a] * M[b] + M[a + 1] * M[b + 1] + M[a + 2] * M[b + 2];
const r = new Float64Array(9);      // one for every call: nothing here may leave garbage behind, frame after frame
function pose(M, c) {
  const a = c.a * 16, b = c.b * 16, hx = c.h[0], hy = c.h[1], hz = c.h[2];
  const s2 = M[a] * M[a] + M[a + 1] * M[a + 1] + M[a + 2] * M[a + 2];
  const m00 = dot(M, a + 0 * 4, b + 0 * 4) / s2, m11 = dot(M, a + 1 * 4, b + 1 * 4) / s2, m22 = dot(M, a + 2 * 4, b + 2 * 4) / s2, m01 = dot(M, a + 0 * 4, b + 1 * 4) / s2, m02 = dot(M, a + 0 * 4, b + 2 * 4) / s2, m10 = dot(M, a + 1 * 4, b + 0 * 4) / s2, m12 = dot(M, a + 1 * 4, b + 2 * 4) / s2, m20 = dot(M, a + 2 * 4, b + 0 * 4) / s2, m21 = dot(M, a + 2 * 4, b + 1 * 4) / s2;
  // the turn from `from` to `to` as a quaternion, taken the short way round
  let x, y, z, w;
  const tr = m00 + m11 + m22;
  if (tr > 0) { const k = Math.sqrt(tr + 1) * 2; w = k / 4; x = (m21 - m12) / k; y = (m02 - m20) / k; z = (m10 - m01) / k; }
  else if (m00 > m11 && m00 > m22) { const k = Math.sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / k; x = k / 4; y = (m01 + m10) / k; z = (m02 + m20) / k; }
  else if (m11 > m22) { const k = Math.sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / k; x = (m01 + m10) / k; y = k / 4; z = (m12 + m21) / k; }
  else { const k = Math.sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / k; x = (m02 + m20) / k; y = (m12 + m21) / k; z = k / 4; }
  if (w < 0) { x = -x; y = -y; z = -z; w = -w; }
  const l = Math.sqrt(x * x + y * y + z * z), half = Math.atan2(l, w), ux = l ? x / l : 0, uy = l ? y / l : 0, uz = l ? z / l : 0;
  const ax = M[a] * hx + M[a + 4] * hy + M[a + 8] * hz + M[a + 12], ay = M[a + 1] * hx + M[a + 5] * hy + M[a + 9] * hz + M[a + 13], az = M[a + 2] * hx + M[a + 6] * hy + M[a + 10] * hz + M[a + 14];
  const bx = M[b] * hx + M[b + 4] * hy + M[b + 8] * hz + M[b + 12], by = M[b + 1] * hx + M[b + 5] * hy + M[b + 9] * hz + M[b + 13], bz = M[b + 2] * hx + M[b + 6] * hy + M[b + 10] * hz + M[b + 14];
  for (let n = 0; n < N; n++) {
    const f = (n + 1) / (N + 1), q = Math.sin(half * f), qx = ux * q, qy = uy * q, qz = uz * q, qw = Math.cos(half * f), o = (c.base + n) * 16;
    r[0] = 1 - 2 * (qy * qy + qz * qz); r[1] = 2 * (qx * qy + qz * qw); r[2] = 2 * (qx * qz - qy * qw);
    r[3] = 2 * (qx * qy - qz * qw); r[4] = 1 - 2 * (qx * qx + qz * qz); r[5] = 2 * (qy * qz + qx * qw);
    r[6] = 2 * (qx * qz + qy * qw); r[7] = 2 * (qy * qz - qx * qw); r[8] = 1 - 2 * (qx * qx + qy * qy);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) M[o + j * 4 + i] = M[a + i] * r[j * 3] + M[a + 4 + i] * r[j * 3 + 1] + M[a + 8 + i] * r[j * 3 + 2];
    M[o + 3] = M[o + 7] = M[o + 11] = 0; M[o + 15] = 1;
    M[o + 12] = ax + (bx - ax) * f - (M[o] * hx + M[o + 4] * hy + M[o + 8] * hz);
    M[o + 13] = ay + (by - ay) * f - (M[o + 1] * hx + M[o + 5] * hy + M[o + 9] * hz);
    M[o + 14] = az + (bz - az) * f - (M[o + 2] * hx + M[o + 6] * hy + M[o + 10] * hz);
  }
}
