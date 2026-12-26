// The building: Blender's quadrant mirrored four ways, lit by its Cycles lightmap (R court light, G house
// light), surfaced with the scanned materials. Materials ids ride in the vertex colour's alpha.
import * as THREE from 'three';
import {LIGHT, OUTPUT, bake, glbParts} from './common.js';
import {L, W} from '../../court.js';

const DOOR = (L + 4.23).toFixed(2);                   // where arena.py's player tunnels begin

// `spill`: 1 indoors, where the court's own light reaches up the first ten rows
// `team`: the floor's painted mark and words, and whether this building has player tunnels
export function bowlMaterial(shared, look, spill, team, tex) {
  return new THREE.ShaderMaterial({
    name: 'bowl',
    uniforms: {
      uCourtC: shared.uCourtC, uHouseC: shared.uHouseC, uLampC: shared.uLampC, uPool: shared.uPool, uT: shared.uT,
      uProbePass: shared.uProbePass, uSun: shared.uSun,
      uLm: {value: tex.lm}, uMats: {value: tex.mats}, uMatN: {value: tex.matn},
      uSeat: {value: new THREE.Color(look.seat)}, uPadC: {value: new THREE.Color(look.pad)}, uSpill: {value: spill},
      uMark: team.mark, uWords: team.words, uTunnel: {value: team.tunnels ? 1 : 0},
    },
    vertexShader: `
      attribute vec4 aTint; attribute vec2 aLm;
      varying vec3 vW, vN, vFlip; varying vec2 vUv, vLm; varying vec4 vC;
      uniform float uTunnel;
      #include <batching_pars_vertex>
      void main() {
        #include <batching_vertex>
        vec4 w = modelMatrix * batchingMatrix * vec4(position, 1.);
        // seat backs and rail ends of the rows cut for a tunnel stuck through its walls: squashed in behind them
        float kind = floor(aTint.a * 16. + .5), az = abs(w.z);
        if (uTunnel > .5 && (kind == 5. || kind == 8.) && abs(w.x) > ${DOOR} && abs(w.x) < ${DOOR} + 7. && w.y < 2.9 && az > 3.75 && az < 6.65)
          w.z = sign(w.z) * (az < 5.2 ? 3.7 : 6.7);
        vW = w.xyz; vN = normal; vFlip = vec3(sign(batchingMatrix[0][0]), 1., sign(batchingMatrix[2][2]));
        vUv = uv; vLm = aLm; vC = aTint;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform highp sampler2DArray uMats, uMatN;
      uniform sampler2D uLm, uMark, uWords;
      uniform vec3 uSeat, uPadC, uLampC, uSun;
      uniform float uT, uProbePass, uSpill, uTunnel;
      ${LIGHT}
      varying vec3 vW, vN, vFlip; varying vec2 vUv, vLm; varying vec4 vC;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n2(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y);
      }
      float stitch(float d) { return 1. - smoothstep(.004, .012, abs(d)); }
      // a tunnel's padding: piped and stitched vinyl rubbed pale at its edges and black at the foot, the team's name
      // over the door and its mark on the walls inside
      vec3 padding(vec3 alb, vec3 n) {
        float ax = abs(vW.x), az = abs(vW.z), sx = sign(vW.x), sz = sign(vW.z), y = vW.y;
        float lod = clamp(log2(length(cameraPosition - vW) * .5), 0., 6.);
        float seam = 0., worn = 0., ink = 0.;
        if (y > 2.72) {
          vec2 uv = vec2(sx * sz * (az - 5.2) / 2.08 + .5, .505 + .46 * (y - 2.75) / .25);
          if (ax < ${DOOR} - .09 && abs(n.x) > .7) ink = textureLod(uWords, uv, lod).a * step(abs(uv.x - .5), .5);
          seam = stitch(y - 2.745) + stitch(y - 2.995);
        } else if (ax < ${DOOR} + .14) {                                     // the door posts
          seam = stitch(fract(y / .55) * .55 - .03);
          worn = smoothstep(.55, .85, n2(vec2(az * 30., y * 7.))) * (1. - smoothstep(.3, 1.6, y));
        } else {                                                             // the pads along the walls
          vec2 q = vec2(mod(ax - ${DOOR}, 1.4) - .7, y - .9);
          float edge = min(.65 - abs(q.x), .75 - abs(q.y)), side = az < 5.2 ? 1. : -1.;
          seam = stitch(edge - .06) + stitch(q.y);
          worn = (1. - smoothstep(.0, .05, edge)) * n2(vec2(ax * 23., y * 23.));
          vec2 uv = vec2(sz * side * sx * (ax - ${DOOR} - 2.1) / .95, y - 1.18) / vec2(1., .95) + .5;
          if (max(abs(uv.x - .5), abs(uv.y - .5)) < .5) ink = textureLod(uMark, uv, lod).a;
        }
        float scuff = smoothstep(.62, .9, n2(vec2((ax + az) * 7., y * 31.))) * (1. - smoothstep(.2, .7, y));
        alb *= (1. - .5 * min(seam, 1.)) * (.9 + .2 * n2(vec2(ax + az, y) * 3.));
        alb = mix(alb, alb * 1.5 + .06, clamp(worn, 0., 1.) * .7);
        alb = mix(alb, vec3(.02), scuff * .7);
        return mix(alb, vec3(.55), ink * .93);
      }
      void main() {
        int id = int(vC.a * 16. + .5);
        vec3 no = normalize(vN), an = abs(no), T = vec3(1, 0, 0), B = vec3(0, 1, 0);
        if (an.x >= an.y && an.x >= an.z) T = vec3(0, 0, 1);              // the box projection of arena.py
        else if (an.y >= an.z) B = vec3(0, 0, 1);
        float layer = id < 8 ? float(id) : id == 8 ? 2. : id == 9 ? 3. : -1.;
        float scale = layer < .5 ? .45 : layer < 1.5 ? .8 : layer < 2.5 ? 2.2 : layer < 3.5 ? 2.4 : layer < 4.5 ? 1.4 : layer < 5.5 ? .7 : layer < 6.5 ? .9 : .5;
        vec3 alb = id == 8 ? uSeat : id == 9 ? uPadC : vC.rgb, nm = vec3(0, 0, 1);
        vec3 ng = no * vFlip;
        vec2 tu = (ng.y < -.9 && vW.y > 6. ? vW.xz : vUv) * scale;          // a ceiling shows the mirroring
        vec3 det = texture(uMats, vec3(tu, max(layer, 0.))).rgb, tn = texture(uMatN, vec3(tu, max(layer, 0.))).xyz * 2. - 1.;
        if (layer >= 0.) { alb *= det * 2.; nm = tn; }
        float ax = abs(vW.x), az = abs(vW.z);
        bool tunnel = uTunnel > .5 && ax > ${DOOR} - .3 && ax < ${DOOR} + 7.1 && az > 3.6 && az < 6.8 && vW.y < 3.05;
        if (tunnel && id == 9) alb = padding(alb, no);
        vec3 nw = normalize((T * nm.x + B * nm.y + no * nm.z) * vFlip);
        vec3 L = uSun.y > 0. ? uSun : normalize(vec3(-vW.x * .5, 9., -vW.z * .5));   // toward the sun, or the rig
        float bump = max(0., 1. + .9 * (dot(nw, L) - dot(ng, L)));
        vec2 lm = lmLight(texture2D(uLm, vLm).rg);
        vec3 light = uCourtC * lm.x * mix(1., .2, uPool) + uHouseC * lm.y * mix(1., .75, uPool);
        float out_ = max(abs(vW.x) - ${L.toFixed(3)}, abs(vW.z) - ${W.toFixed(3)});
        light += uCourtC * uSpill * .10 * smoothstep(1.4, 3.2, out_) * (1. - smoothstep(6., 12.5, out_)) * (1. - smoothstep(4., 7.5, vW.y)) * mix(1., .05, uPool);
        vec3 c = alb * light * bump;
        // spill from the rig on the steel, catwalk and roof above it: authored brightness keeps them apart
        c += alb * vec3(.15, .16, .18) * smoothstep(13., 19., vW.y) * (.75 + .5 * abs(nw.x) + .25 * max(-nw.y, 0.)) * mix(1., .3, uPool);
        if (id == 5 || id == 8 || id == 9) {                                  // painted steel and vinyl catch the lamps
          vec3 R = reflect(-normalize(cameraPosition - vW), nw);
          c += light * pow(max(dot(R, L), 0.), 16.) * (id == 5 ? .30 : .07);
        }
        if (id == 10) {                                                       // suites: warm rooms behind glass
          float room = h21(floor(vec2(vW.x + vW.z, vW.y) * vec2(.55, 1.)));
          c = vec3(1., .60, .30) * (.05 + .22 * room * room) * (.75 + .25 * det.g * 2.) * mix(1., .6, uPool);
        }
        if (id == 11) c = uLampC * .75 * (1. - uProbePass) * (1. - .93 * uPool);
        if (id == 12) c = vC.b > .3 ? vC.rgb * (.12 + .3 * smoothstep(0., 2.6, vW.y)) : vec3(1., .86, .68) * .8;
        if (id == 12 && vW.y > 5.5) c = vC.rgb * (.24 + .34 * smoothstep(6., 8., vW.y)) * (.94 + .1 * sin((vW.x + vW.z) * 1.9) * sin(vW.y * 2.3));   // sky through frosted panes
        if (tunnel && id == 12 && ax > ${DOOR} + 6.5) {                        // double doors at the far end, lit beyond
          vec2 q = vec2(abs(az - 5.2), vW.y);
          float e = max(fwidth(q.x) + fwidth(q.y), .004);
          float leaf = 1. - smoothstep(-e, e, max(max(q.x - .73, q.y - 2.12), .012 - q.x));
          float pane = 1. - smoothstep(-e, e, max(abs(q.x - .37) - .12, abs(q.y - 1.6) - .28));
          float bar = 1. - smoothstep(-e, e, max(abs(q.x - .39) - .27, abs(q.y - 1.04) - .03));
          c = mix(vec3(.025, .028, .032), vec3(.10, .11, .13) * (.5 + .45 * q.y), leaf) * (1. - .65 * bar);
          c = mix(c, vec3(1., .86, .68) * (.34 + .2 * q.y), pane);
        }
        if (tunnel && id != 12) c *= 1. - .5 * smoothstep(${DOOR} + .8, ${DOOR} + 6.5, ax);      // it goes back a long way
        gl_FragColor = vec4(c, 1.);
        ${OUTPUT}
      }`,
  });
}

// pieces of the quadrant about 9 m square and 7 m high, each with its own vertices and so its own bounds to cull
// by: in a batch a smaller piece costs no draw call
async function chunks(g, next) {
  const p = g.attributes.position, index = g.index.array;
  const lists = {}, v = new THREE.Vector3(), mid = new THREE.Vector3();
  for (let i = 0; i < index.length; i += 3) {
    mid.set(0, 0, 0);
    for (let k = 0; k < 3; k++) mid.addScaledVector(v.fromBufferAttribute(p, index[i + k]), 1 / 3);
    const key = [Math.floor(mid.x / 9), Math.floor(mid.y / 7), Math.floor(mid.z / 9)];
    (lists[key] ??= []).push(index[i], index[i + 1], index[i + 2]);
  }
  const pieces = [];
  for (const list of Object.values(lists)) {
    if (!await next()) return null;
    const used = new Map(), part = new THREE.BufferGeometry();
    part.setIndex(list.map(i => used.get(i) ?? used.set(i, used.size).size - 1));
    for (const [key, a] of Object.entries(g.attributes)) {
      const out = new Float32Array(used.size * a.itemSize);
      const s = a.itemSize, from_ = a.array;
      for (const [from, to] of used) for (let k = 0; k < s; k++) out[to * s + k] = from_[from * s + k];   // no view per vertex
      part.setAttribute(key, new THREE.BufferAttribute(out, a.itemSize));
    }
    pieces.push(part);
  }
  return pieces;
}

// the same piece with its triangles turned round, for a quadrant mirrored once
function turned(part) {
  const g = part.clone(), ix = g.index.array;
  for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  return g;
}

// the whole building is one draw per eye, each piece of each quadrant still culled by its own bounds. A day court
// arrives whole: nothing to mirror
export async function bowlMesh(glb, material, next, whole) {
  const g = bake(glbParts(glb)[0].mesh);
  g.setAttribute('aTint', g.attributes.color); g.setAttribute('aLm', g.attributes.uv1);
  g.deleteAttribute('color'); g.deleteAttribute('uv1');
  if (!await next()) return null;
  const parts = await chunks(g, next);
  if (!parts || !await next()) return null;
  const turns = whole ? [[1, 1]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  const wound = whole ? parts : [...parts, ...parts.map(turned)];
  const total = count => wound.reduce((n, p) => n + count(p), 0);
  const mesh = new THREE.BatchedMesh(parts.length * turns.length, total(p => p.attributes.position.count), total(p => p.index.count), material);
  const ids = [], m = new THREE.Matrix4();
  for (const p of wound) {
    ids.push(mesh.addGeometry(p));
    if (!await next()) return null;
  }
  for (const [x, z] of turns) parts.forEach((_, i) =>
    mesh.setMatrixAt(mesh.addInstance(ids[x * z < 0 ? parts.length + i : i]), m.makeScale(x, 1, z)));
  mesh.name = 'bowl'; mesh.frustumCulled = false;
  return mesh;
}
