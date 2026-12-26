// The sock is painted into the skin map. A far leg has so few triangles that the painted edge wanders across them as a
// sawtooth, so on a far mesh the leg is cut at the sock line and the sock gets a plain colour of its own.
import * as THREE from 'three';

// A far leg's texture coordinates stray up to 5 cm from those of the near leg the sock was painted on, so painted sock
// showed in teeth above the cut. Bare skin just above the sock borrows its texels from higher up the leg.
function borrow({ uv, idx }, base, clear) {
  const out = Float32Array.from(uv), grad = new Float32Array(uv.length), weight = new Float32Array(uv.length / 2);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (let i = 0; i < idx.length; i += 3) {
    const t = [idx[i], idx[i + 1], idx[i + 2]];
    if (t.some(v => Math.abs(base[v * 3]) >= .42) || t.every(v => base[v * 3 + 1] > clear)) continue;
    const [e, f] = [t[1], t[2]].map(v => [0, 1, 2].map(k => base[v * 3 + k] - base[t[0] * 3 + k]));
    const ee = dot(e, e), ef = dot(e, f), ff = dot(f, f), det = ee * ff - ef * ef;
    // how far the triangle leans up: a level one says nothing about the way up the leg
    const rise = det && (ff * e[1] * e[1] - 2 * ef * e[1] * f[1] + ee * f[1] * f[1]) / det;
    if (!(rise > .2)) continue;
    const a = ff * e[1] - ef * f[1], b = ee * f[1] - ef * e[1], w = Math.sqrt(det);
    for (const v of t) {
      for (let k = 0; k < 2; k++) grad[v * 2 + k] += (a * (uv[t[1] * 2 + k] - uv[t[0] * 2 + k]) + b * (uv[t[2] * 2 + k] - uv[t[0] * 2 + k])) / (w * rise);
      weight[v] += w;
    }
  }
  for (let v = 0; v < weight.length; v++) {
    const up = clear - base[v * 3 + 1];
    // (seven tenths of the way, so some of its own grain is left)
    if (weight[v] && up > 0) for (let k = 0; k < 2; k++) out[v * 2 + k] = Math.max(0, Math.min(65535, uv[v * 2 + k] + grad[v * 2 + k] / weight[v] * .7 * up));
  }
  return out;
}

// skin: a piece of the far merge (morphed pos and nrm, uv, ji, jw, ao, idx); base: its unmorphed positions, which the
// painter's heights are in. band: whether it is near enough for the stripe to show. Returns the pieces to merge.
export function socked(skin, base, height, sock, stripe, band) {
  const top = height + .018, cuts = band ? [top - .040, top - .030, top] : [top];
  const uv = borrow(skin, base, top + .07);
  const at = i => ({ p: skin.pos.subarray(i * 3, i * 3 + 3), n: skin.nrm.subarray(i * 3, i * 3 + 3), u: uv.subarray(i * 2, i * 2 + 2), ji: skin.ji.subarray(i * 4, i * 4 + 4), jw: skin.jw.subarray(i * 4, i * 4 + 4), ao: skin.ao?.[i] ?? 230, x: base[i * 3], y: base[i * 3 + 1] });
  const verts = Array.from({ length: skin.pos.length / 3 }, (_, i) => at(i)), mids = new Map();
  // where the edge a-b crosses height y: made once, so the triangles on both sides of the edge share it
  const cross = (a, b, k) => {
    const key = Math.min(a, b) + ',' + Math.max(a, b) + ',' + k;
    if (mids.has(key)) return mids.get(key);
    const A = verts[a], B = verts[b], t = (cuts[k] - A.y) / (B.y - A.y), mix = (x, y) => Array.from(x, (v, i) => v + (y[i] - v) * t);
    const bones = new Map();
    for (const [V, w] of [[A, 1 - t], [B, t]]) V.ji.forEach((j, i) => bones.set(j, (bones.get(j) ?? 0) + V.jw[i] * w));
    const four = [...bones].sort((x, y) => y[1] - x[1]).slice(0, 4), sum = four.reduce((s, x) => s + x[1], 0) || 1;
    while (four.length < 4) four.push([0, 0]);
    mids.set(key, verts.length);
    return verts.push({ p: mix(A.p, B.p), n: mix(A.n, B.n), u: mix(A.u, B.u), ji: four.map(x => x[0]), jw: four.map(x => Math.round(x[1] / sum * 255)), ao: A.ao + (B.ao - A.ao) * t, x: A.x + (B.x - A.x) * t, y: cuts[k] }) - 1;
  };
  const parts = [[], [], []];      // skin, sock, stripe
  for (let i = 0; i < skin.idx.length; i += 3) {
    let polys = [[skin.idx[i], skin.idx[i + 1], skin.idx[i + 2]]];
    const leg = polys[0].every(v => Math.abs(verts[v].x) < .42) && polys[0].some(v => verts[v].y < top);
    if (leg) cuts.forEach((y, k) => {
      polys = polys.flatMap(poly => {
        const low = [], high = [];
        poly.forEach((a, j) => {
          const b = poly[(j + 1) % poly.length], da = verts[a].y - y, db = verts[b].y - y;
          if (da <= 0) low.push(a);
          if (da >= 0) high.push(a);
          if (da * db < 0) { const m = cross(a, b, k); low.push(m); high.push(m); }
        });
        return [low, high].filter(q => q.length > 2);
      });
    });
    for (const poly of polys) {
      const y = poly.reduce((s, v) => s + verts[v].y, 0) / poly.length;
      const into = parts[!leg || y > top ? 0 : band && y > cuts[0] && y < cuts[1] ? 2 : 1];
      for (let j = 1; j + 1 < poly.length; j++) into.push(poly[0], poly[j], poly[j + 1]);
    }
  }
  return parts.map((idx, k) => {
    const used = new Map();
    const out = idx.map(v => used.get(v) ?? used.set(v, used.size).get(v)), list = [...used.keys()].map(v => verts[v]);
    const colour = k && new THREE.Color(k === 1 ? sock : stripe);
    return {
      pos: Float32Array.from(list.flatMap(v => [...v.p])), nrm: Float32Array.from(list.flatMap(v => [...v.n])), ji: list.flatMap(v => [...v.ji]), jw: list.flatMap(v => [...v.jw]), ao: list.map(v => v.ao), idx: out,
      // (a flat colour takes a uv out of the way of the shoe painter, which reads the low end of it)
      uv: k ? new Uint16Array(list.length * 2).fill(65535) : Uint16Array.from(list.flatMap(v => [...v.u])),
      part: k ? 3 : 0, ...(k ? { colour: () => colour } : {}),
    };
  }).filter(p => p.idx.length);
}
