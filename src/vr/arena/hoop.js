// The two baskets: Blender's stanchion, board and rim, with the glass, the shot clock and the breakaway pivot.
// Built empty so Play can reach led, rim and net at once; fill() adds the meshes when the file arrives.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RIM_Y, BBX, BB_T} from '../../court.js';
import {bake, glbParts, REFLECT, OUTPUT} from './common.js';
import {Net} from './net.js';

// colour, roughness, metalness, layer of mats.ktx2 (-1: smooth)
const LOOK = {
  pad: [null, .50, 0, 3], rubber: ['#17181c', .82, 0, 4], steel: ['#1c1f27', .34, .35, 5], alu: ['#c5cad1', .30, .95, -1],
  bolt: ['#9ea1a7', .34, .90, -1], white: ['#e9eaec', .45, 0, -1], glassedge: ['#72bda9', .08, .15, -1],
  housing: ['#111217', .38, .35, -1], rim: ['#dc4518', .44, .20, -1],
};

// which moving group and which material each Blender object belongs to
const BATCH = {
  stand_pad: 'stand', stand_rubber: 'stand', stand_steel: 'stand', stand_alu: 'stand', stand_bolt: 'stand',
  post_pad: 'post', post_steel: 'post', post_bolt: 'post',
  board_alu: 'board', board_white: 'board', board_bolt: 'board', board_glassedge: 'board', board_pad: 'board', board_housing: 'board',
  board_glass: 'glass', board_led: 'led', rim_rim: 'rim', rim_rubber: 'rim', rim_bolt: 'rim',
};

function tinted(g, mat, pad) {
  const [hex, rough, metal, layer] = LOOK[mat] ?? LOOK.steel;
  const c = new THREE.Color(hex ?? pad), n = g.attributes.position.count;
  const col = new Float32Array(n * 3), look = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col.set([c.r, c.g, c.b], i * 3); look.set([rough, metal, layer], i * 3); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', g.attributes.position);
  out.setAttribute('normal', g.attributes.normal);
  out.setAttribute('uv', g.attributes.uv ?? new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setAttribute('aLook', new THREE.BufferAttribute(look, 3));
  out.setIndex(g.index);
  return out;
}

// reflect a geometry to the other end of the court, keeping its faces the right way out
function mirrored(g) {
  const m = g.clone();
  for (const name of ['position', 'normal']) {
    const a = m.attributes[name];
    for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i));
  }
  const ix = m.index.array;
  for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  return m;
}

export function paintMaterial(uniforms, chips) {
  const m = new THREE.MeshStandardMaterial({vertexColors: true});
  if (chips) m.defines = {CHIPS: ''};
  m.onBeforeCompile = q => {
    q.uniforms.uMats = uniforms.uMats; q.uniforms.uCourtC = uniforms.uCourtC; q.uniforms.uMark = uniforms.uMark;
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aLook;\nvarying vec3 vLook, vObj;\nvarying vec2 vDet;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLook = aLook; vObj = position; vDet = uv;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', `#include <common>
uniform highp sampler2DArray uMats;
uniform vec3 uCourtC;
uniform sampler2D uMark;
varying vec3 vLook, vObj;
varying vec2 vDet;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.), f.x), f.y), f.z);
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float rough = vLook.x, metal = vLook.y;
  if (vLook.z > -.5) {
    vec3 d = texture(uMats, vec3(vDet * 3., floor(vLook.z + .5))).rgb;
    diffuseColor.rgb *= d * 2.;
    rough = clamp(rough * (.75 + .5 * d.g), .05, 1.);
  }
  float vinyl = step(abs(vLook.z - 3.), .5);
  if (vinyl > 0.) {   // padding: stitched panels, creased, and scuffed where it gets hit
    float seam = (1. - smoothstep(.002, .006, abs(fract(vObj.z / .46 + .5) - .5) * .46));
    float scuff = smoothstep(.72, .92, n3(vObj * vec3(46., 46., 11.)));
    diffuseColor.rgb *= (1. - .45 * seam) * (.96 + .08 * n3(vObj * 9.));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.22), .06 * scuff);
    rough = clamp(.36 + .25 * scuff + .12 * n3(vObj * 55.) + .3 * seam, .2, .9);
    float ax = abs(vObj.x);
    if (vObj.y < .57 && ax > 16.3) {                  // the base: rubbed pale along its edges, kicked black low down
      vec3 e = vec3(.775 - abs(ax - 17.15), .26 - abs(vObj.y - .30), .575 - abs(vObj.z));
      float edge = max(min(e.x, e.y), min(max(e.x, e.y), e.z));
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.6 + .08, (1. - smoothstep(.008, .05, edge)) * n3(vObj * 31.));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.02), smoothstep(.55, .85, n3(vObj * vec3(9., 37., 9.))) * (1. - smoothstep(.1, .34, vObj.y)));
    }
    // the team's mark down the face of the post's wrap, which leans out over the court as it rises
    if (vObj.y > .65 && vObj.y < 1.85 && ax < 16.43 - (vObj.y - .45) * .175) {
      vec2 uv = vec2(sign(vObj.x) * vObj.z, vObj.y - 1.3) / .6 + .5;
      if (max(abs(uv.x - .5), abs(uv.y - .5)) < .5)
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.6), textureLod(uMark, uv, 2.).a);
    }
  }
#ifdef CHIPS
  if (metal < .5) {   // the rim's paint: knocked off in flecks, mostly at the front where hands and balls arrive
    float front = smoothstep(.38, .62, abs(vObj.x));
    float n = n3(vObj * 210.) * .6 + n3(vObj * 640.) * .4 + (n3(vObj * 23.) - .5) * .55 + front * .07;
    float chip = smoothstep(.73, .76, n);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.23, .21, .19), chip);
    diffuseColor.rgb *= 1. - .35 * smoothstep(.55, .75, n3(vObj * 41.)) * front;
    rough = mix(rough, .34, chip); metal = mix(metal, .92, chip);
  }
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (vinyl > 0.) normal = normalize(normal + (vec3(n3(vObj * 38.), n3(vObj * 38. + 7.), n3(vObj * 38. + 13.)) - .5) * .07);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  // the lit hardwood throws warm light back up: without it everything seen from under the rim goes black
  totalEmissiveRadiance += diffuseColor.rgb * uCourtC * vec3(.20, .16, .12) * (1. - .5 * metal) * (.5 - .5 * inverseTransformDirection(normal, viewMatrix).y);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;');
  };
  m.customProgramCacheKey = () => 'paint' + !!chips;
  return m;
}

export function glassMaterial(shared) {
  return new THREE.ShaderMaterial({
    name: 'glass', uniforms: shared, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `
      varying vec3 vW, vN;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.);
        vW = w.xyz; vN = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform vec3 uCourtC;
      ${REFLECT}
      varying vec3 vW, vN;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n2(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y);
      }
      void main() {
        vec3 V = normalize(cameraPosition - vW), N = normalize(vN), R = reflect(-V, N);
        float F = .045 + .955 * pow(1. - abs(dot(N, V)), 5.);
        vec3 refl = uProbeOn > .5 ? probe(vW, R, 1.) * 1.4 + rig(vW, R, .015) * .2 : vec3(0);
        float smudge = n2(vW.zy * 9.) * n2(vW.zy * 37.);                  // hand prints and dust
        vec3 c = refl * F * (1. + smudge) + vec3(.50, .60, .60) * uCourtC.g * (.010 + .035 * smudge * smudge);
        gl_FragColor = vec4(c, .03 + .05 * smudge * smudge + F * .5);
        ${OUTPUT}
      }`,
  });
}

export class Hoop {
  // s: +1 or -1 (the end of the court); kit: {paint, chipped, glass, net, clock}
  constructor(s, root, kit) {
    this.s = s; this.kit = kit;
    this.flex = this.flexV = this.shake = this.shakeV = this.hang = 0;
    this.hide = false; this.fade = {value: 1};
    const G = this.G = new THREE.Group(), B = this.B = new THREE.Group(), R = this.R = new THREE.Group();
    root.add(G); G.add(B); B.add(R);
    R.position.set(s * BBX, RIM_Y, 0);
    this.led = new THREE.MeshBasicMaterial({color: '#200'});

    const face = new THREE.Mesh(new THREE.PlaneGeometry(.60, .44).rotateY(-s * Math.PI / 2), kit.clock);
    face.position.set(s * (BBX + .0435), BB_T + .31, 0);
    B.add(face);

    this.net = new Net(root, s, kit.net);
  }

  // post: the day courts stand their board on a post in the ground, not on the portable stanchion
  fill(glb, pad, post) {
    const batches = {};
    for (const {name, mesh} of glbParts(glb)) {
      const batch = BATCH[name];
      if (!batch) continue;
      let g = tinted(bake(mesh), name.slice(name.indexOf('_') + 1), pad);
      if (this.s < 0) g = mirrored(g);
      (batches[batch] ??= []).push(g);
    }
    const add = (batch, material, parent, cast) => {
      const mesh = new THREE.Mesh(mergeGeometries(batches[batch]), material);
      mesh.name = 'hoop-' + batch; mesh.castShadow = cast; mesh.receiveShadow = cast;
      parent.add(mesh);
      return mesh;
    };
    add(post ? 'post' : 'stand', this.kit.paint, this.G, true);
    add('board', this.kit.paint, this.B, true);
    add('glass', this.kit.glass, this.B, false).renderOrder = 4;
    add('led', this.led, this.B, false);
    add('rim', this.kit.chipped, this.R, true);
  }

  update(dt) {
    const s = this.s, step = Math.min(dt, 1 / 30);
    this.flexV += (-(this.flex - this.hang * .42) * 420 - this.flexV * 9) * step; this.flex += this.flexV * step;
    this.shakeV += (-this.shake * 900 - this.shakeV * 7) * step; this.shake += this.shakeV * step;
    this.R.rotation.z = s * this.flex;
    this.B.position.y = this.shake * .5;
    this.B.rotation.z = s * this.shake * .10;
    this.G.visible = this.net.mesh.visible = !this.hide;
    this.fade.value = this.hide ? 0 : 1;
    this.net.update(dt, this.flex);
  }
}
