// Loading and the light state every arena shader shares.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {KTX2Loader} from 'three/examples/jsm/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const DIR = 'assets/vr/arena/';
const cache = new Map();
// a download that failed is not kept, so the next ask goes to the network again
const once = (key, make) => cache.get(key) ?? cache.set(key, make().catch(e => { cache.delete(key); throw e; })).get(key);
let ktx, gltf;

export function initLoaders(renderer) {
  if (ktx) return;
  ktx = new KTX2Loader().setTranscoderPath(DIR + 'basis/').detectSupport(renderer);
  gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}

const get = async name => {
  const r = await fetch(DIR + name);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return r;
};
export const json = name => once(name, () => get(name).then(r => r.json()));
export const binary = name => once(name, () => get(name).then(r => r.arrayBuffer()));
export const model = name => once(name, () => gltf.loadAsync(DIR + name));
export const texture = name => once(name, () => ktx.loadAsync(DIR + name).then(t => {
  t.anisotropy = 8;
  return t;
}));

// a stand-in until a file arrives
export function flat(r, g, b, a = 255) {
  const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1);
  t.needsUpdate = true;
  return t;
}

export function lighting() {
  return {
    uCourtC: {value: new THREE.Color(1.3, 1.26, 1.2)},   // times the court channel of the lightmaps
    uHouseC: {value: new THREE.Color(.085, .095, .125)}, // times the house channel
    uLampC: {value: new THREE.Color(9, 9.2, 9.6)},
    uT: {value: 0},
    uSun: {value: new THREE.Vector3()},                  // towards the sun on the day courts; zero under lamps
    uPool: {value: 0},                                   // 1 = house lights down, one pool on the hardwood
    uEye: {value: new THREE.Vector3(0, 1.7, 6)},         // the head, the same for both eyes
    // the building as the floor and the glass mirror it: a probe in a box, plus the light rig by ray test
    uProbe: {value: null}, uProbeOn: {value: 0}, uProbeAt: {value: new THREE.Vector3(0, 2, 0)},
    uBox: {value: new THREE.Vector3(18.6, 12, 11.6)},    // half extents in x, z; the box spans 0..2*y in height
    uRig: {value: 19.6},                                 // lamp height, rows (|z|), pitch and reach along x
    uRigZ: {value: new THREE.Vector2(7.5, 10.5)},
    uRigX: {value: new THREE.Vector2(2.5, 17)},
    uProbePass: {value: 0},                              // 1 while the probe is taken: lamps are ray-tested, not photographed
  };
}

export const LIGHT = /* glsl */`
uniform vec3 uCourtC, uHouseC;
uniform float uPool;
vec2 lmLight(vec2 e) { return vec2(e.r * e.r * 1.5, e.g * e.g); }
float pooled(vec3 p) { return mix(1., .015 + .985 * (1. - smoothstep(1.0, 6.5, length(p.xz * vec2(.85, 1.)))), uPool); }
`;
export const REFLECT = /* glsl */`
uniform samplerCube uProbe;
uniform vec3 uBox, uProbeAt, uLampC;
uniform float uProbeOn, uRig;
uniform vec2 uRigZ, uRigX;
vec3 probe(vec3 p, vec3 r, float lod) {
  vec3 t = (sign(r) * uBox - vec3(p.x, p.y - uBox.y, p.z)) / r;
  float d = min(min(t.x, t.y), t.z);
  return textureLod(uProbe, p + r * d - uProbeAt, lod).rgb;
}
// rows of lamps, each a gaussian stretched along the ray, which is what a rough varnish does to a small source
vec3 rig(vec3 p, vec3 r, float rough) {
  if (r.y < .05) return vec3(0);
  float t = (uRig - p.y) / r.y;
  vec2 h = p.xz + r.xz * t, e = normalize(r.xz + 1e-5), e2 = vec2(-e.y, e.x);
  float sa = .05 + t * rough * .55, sc = .06 + t * rough * .14, sum = 0.;
  float lx = (floor(h.x / uRigX.x) + .5) * uRigX.x;
  for (int i = 0; i < 4; i++) {
    float zr = (i < 2 ? uRigZ.x : uRigZ.y) * (mod(float(i), 2.) < .5 ? 1. : -1.);
    for (int k = 0; k < 2; k++) {
      float x = k == 0 ? lx : lx + (h.x > lx ? uRigX.x : -uRigX.x);
      if (abs(x) > uRigX.y) continue;
      vec2 d = h - vec2(x, zr);
      float a = dot(d, e) / sa, c = dot(d, e2) / sc;
      sum += exp(-(a * a + c * c));
    }
  }
  return uLampC * sum * min(1.6, .11 / (sa * sc + .03));
}
`;
export const OUTPUT = /* glsl */`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;

// GLB attributes may be quantised and carry a node transform; flatten both so meshes can be merged
export function bake(mesh) {
  mesh.updateWorldMatrix(true, false);
  const src = mesh.geometry, g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(src.attributes)) {
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
    g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  if (src.index) g.setIndex(Array.from(src.index.array));
  g.applyMatrix4(mesh.matrixWorld);
  return g;
}

export function glbParts(glb) {
  const out = [];
  glb.scene.updateMatrixWorld(true);
  glb.scene.traverse(o => {
    if (!o.isMesh) return;
    let p = o;
    while (p.parent && p.parent !== glb.scene) p = p.parent;
    out.push({name: p.name, mesh: o});
  });
  return out;
}
