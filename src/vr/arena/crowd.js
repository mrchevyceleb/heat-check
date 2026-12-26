// People with volume courtside and in every row within 8 m of the court (skinned on the GPU from a pose
// texture, three levels of detail) and, beyond them, impostors rendered at load from those same people.
// A person is a kit of real garments on a body (blender/people.py), a head (heads.py) and two colours.
import * as THREE from 'three';
import {L, W} from '../../court.js';
import {mixc} from '../../kit.js';
import {rng} from '../../math.js';
import {OUTPUT} from './common.js';
import {underfoot} from './floor.js';
import {poseTexture, IDLE} from './poses.js';

const MESH_REACH = 6.4;                               // this far from the court edge is a person, beyond it a picture
// what a crowd wears: mostly dark and neutral (repeats are weights), a few light or coloured
const PAL = ['#15171c', '#1f232b', '#2b2f3a', '#15171c', '#1f232b', '#33363e', '#4a4e57', '#2e3947', '#262320', '#3b3631', '#6d7079', '#8b8f98', '#c9c4b8', '#e4e2dc', '#3d5a80', '#5c2f2b'];
const ROLE = {fan: 0, home: 1, away: 2, crew: 3, coach: 4, photo: 5, stand: 6};
const CELL = {w: 1.1, h: 2.2, cols: 8, rows: 4};      // impostor atlas: 8 people x 4 poses
const FLOATS = 16;
// what someone has on, as people.py's KITS: men's first, women's from WOMEN up
const TEE = 0, LONG = 1, SHIRT = 2, JACKET = 3, SUIT = 4, WOMEN = 5, FTEE = 5, FLONG = 6, BLOUSE = 7, FJACKET = 8;
const TEAM = [[TEE, LONG], [FTEE, FLONG]];             // what a team's people wear its colour on
const HOUSE = [[TEE, TEE, LONG, SHIRT, JACKET, JACKET], [FTEE, FTEE, FLONG, BLOUSE, FJACKET, FJACKET]];
const SUITS = ['#171a22', '#22262f', '#2a2b30', '#141519'];
// by kit: how its top may be woven (0 plain, 1 heathered, 2 check, 3 hooped); repeats are weights
const WEAVE = [[0, 0, 1, 3], [0, 1, 2, 2], [0], [0, 1], [0], [0, 0, 1, 3], [0, 1, 2, 2], [0], [0, 1]];
// beyond lodMid one cut of clothes looks like another: three shapes stand for nine, and draw six times fewer
const FAR_KIT = [TEE, TEE, TEE, TEE, SUIT, FTEE, FTEE, FTEE, FTEE];

// pose choice, shared by the people and (coarsely) the impostors
const MOOD = /* glsl */`
uniform float uT, uExc, uDeject;
float excitement(float seed) { return clamp(uExc * 1.35 - .30 - seed * .45 + .10 * sin(uT * .31 + seed * 40.), 0., 1.); }`;

const person = /* glsl */`
attribute vec3 aPos1, aPos2, aNor1, aNor2;
attribute vec4 aSkin, iA, iB, iC, iD;
uniform highp sampler2D uPose, uHeads;
uniform int uHeadAt;                                  // first head vertex's id, less its column in uHeads
uniform vec3 uBall, uSkins[7];                        // and each skin scan's middle tone
uniform float uHips[6];                               // hip height of each body as bound
${MOOD}
varying vec3 vW, vN, vTop, vBottom, vSkin, vFlesh;
varying vec2 vUv;
varying float vRegion, vAo, vQ, vLight, vSeed, vWear, vWeave;
// trousers: two denims, black, khaki, grey (linear)
const vec3 LEGS[5] = vec3[](vec3(.033, .065, .144), vec3(.114, .188, .323), vec3(.016, .017, .021), vec3(.205, .159, .091), vec3(.071, .074, .087));

void pick(float seed, float role, out int pa, out int pb, out float k) {
  float ex = excitement(seed);
  float fast = smoothstep(.2, .8, .5 + .5 * sin(uT * (10. + seed * 4.) + seed * 57.));
  float slow = smoothstep(.75, .95, sin(uT * (.09 + seed * .07) + seed * 31.));
  if (role > 5.5) {                                                   // the street stands and watches; a basket gets hands going
    int still = seed < .3 ? 7 : seed < .55 ? 13 : seed < .8 ? 14 : 17;
    float u = fract(seed * 3.7);
    if (ex < .24) { pa = still; pb = 13; k = slow; }
    else if (u < .5) { pa = ex < .32 ? still : 8; pb = ex < .32 ? 8 : 9; k = ex < .32 ? smoothstep(.24, .32, ex) : fast; }
    else { pa = still; pb = u < .8 ? 10 : 11; k = smoothstep(.24, .34, ex); }
    return;
  }
  const int REST[${IDLE.length}] = int[](${IDLE.map(p => p[0])}), SHIFT[${IDLE.length}] = int[](${IDLE.map(p => p[1])});
  int idle = int(fract(seed * 7.13) * ${IDLE.length}.), ia = REST[idle], ib = SHIFT[idle];
  if (role > 3.5) {                                                   // coaches pace between stances, photographers kneel
    pa = role > 4.5 ? 15 : (seed < .34 ? 13 : seed < .67 ? 14 : 17);
    pb = role > 4.5 ? 15 : (seed < .5 ? 7 : 13); k = slow; return;
  }
  if (role > 2.5) { pa = ia; pb = ib; k = slow; return; }             // table crew keep their heads down
  float v = fract(seed * 3.7);
  int up = v < .45 ? 8 : v < .75 ? 10 : 11;
  if (ex < .14) { pa = ia; pb = ib; k = slow; }
  else if (ex < .22) { pa = ia; pb = 3; k = smoothstep(.14, .22, ex); }
  else if (ex < .42) { pa = 3; pb = 4; k = fast * smoothstep(.22, .26, ex) * (1. - smoothstep(.38, .42, ex)); }
  else if (ex < .52) { pa = 3; pb = up; k = smoothstep(.42, .52, ex); }
  else { pa = up; pb = up == 8 ? 9 : up == 10 ? 11 : 7; k = (up == 8 ? fast : .5 + .5 * sin(uT * 5. + seed * 9.)) * smoothstep(.52, .58, ex); }
  if (uDeject > .001) {                                               // the home end slumps, the visitors jump up
    if (k > .5) pa = pb;
    bool stood = pa >= 7 && pa <= 12;
    pb = role > 2.5 ? pa : role > 1.5 ? 10 : role > .5 ? (stood ? 12 : 6) : pa;
    k = uDeject;
  }
}

vec4 texel(int pose, int shape, int x) { return texelFetch(uPose, ivec2(x, pose * 6 + shape), 0); }
float jitter(float seed, float n) { return fract(seed * n) - .5; }
void bone(int pose, int shape, int b, float w, inout vec4 r0, inout vec4 r1, inout vec4 r2) {
  r0 += texel(pose, shape, b * 3) * w; r1 += texel(pose, shape, b * 3 + 1) * w; r2 += texel(pose, shape, b * 3 + 2) * w;
}

void main() {
  int packed = int(iB.x + .5), shape = packed % 8, legs = packed / 8 % 8, form = shape >= 3 ? shape - 3 : shape;
  vec3 p = form == 0 ? position : form == 1 ? aPos1 : aPos2;
  vec3 n = form == 0 ? normal : form == 1 ? aNor1 : aNor2;
  float seed = iB.z, role = iC.w;
  int tile = int(iB.y + .5) / 64, who = int(iB.y + .5) - tile * 64;
  int rb = int(aSkin.w + .5), region = rb % 8;                          // and above those bits, how open to the light
  bool head = region == 7;
  if (head) {                                                           // position holds the eyes: hang this person's head on them
    p += texelFetch(uHeads, ivec2(gl_VertexID - uHeadAt, who * 2), 0).xyz;
    n = texelFetch(uHeads, ivec2(gl_VertexID - uHeadAt, who * 2 + 1), 0).xyz;
  }
  if (!head) p.xz *= 1. + jitter(seed, 41.3) * .12;                     // broader and slighter builds
  int pa, pb; float k;
  pick(seed, role, pa, pb, k);
  int b0 = int(aSkin.x + .5), b1 = int(aSkin.y + .5);
  float w0 = aSkin.z / 255.;
  // sat down, a thigh stands as high above the hip as it is thick and swallows the sides of a shirt's hem, leaving a
  // V between the legs: lift the front of the hem to lie across the lap, and the waistband under it so nothing opens
  float waist = (b0 < 2 ? w0 : 0.) + (b1 < 2 ? 1. - w0 : 0.);
  if ((region == 1 || region == 2) && waist > 0.) {
    float upright = mix(min(texel(pa, shape, 43).y, texel(pa, shape, 52).y), min(texel(pb, shape, 43).y, texel(pb, shape, 52).y), k);
    float hip = uHips[shape], bent = (1. - clamp(upright, 0., 1.)) * clamp(waist * 1.7, 0., 1.) * smoothstep(-.06, .03, p.z);
    float up = (region == 1 ? max(hip + .12 - p.y, 0.) * .9 : .075 * smoothstep(-.02, .06, p.y - hip)) * bent;
    p.y += up; p.z += up * .2;
  }
  vec4 r0 = vec4(0), r1 = vec4(0), r2 = vec4(0);
  bone(pa, shape, b0, w0 * (1. - k), r0, r1, r2); bone(pa, shape, b1, (1. - w0) * (1. - k), r0, r1, r2);
  bone(pb, shape, b0, w0 * k, r0, r1, r2); bone(pb, shape, b1, (1. - w0) * k, r0, r1, r2);
  vec3 q = vec3(dot(r0, vec4(p, 1)), dot(r1, vec4(p, 1)), dot(r2, vec4(p, 1)));
  vec3 m = normalize(vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)));
  float cs = cos(iA.w), sn = sin(iA.w);
  if (role < 4.5 || role > 5.5) {                                     // heads follow the ball
    float turns = (b0 == 4 || b0 == 5 ? w0 : 0.) + (b1 == 4 || b1 == 5 ? 1. - w0 : 0.);
    if (turns > 0.) {
      vec3 d = uBall - iA.xyz;
      float a = clamp(atan(cs * d.x - sn * d.z, sn * d.x + cs * d.z), -.85, .85) * (.55 + .45 * fract(seed * 11.)) + jitter(seed, 19.7) * .45;
      // now and then one turns to talk to the person beside them
      float chat = step(.6, fract(seed * 5.3)) * smoothstep(.5, .8, sin(uT * (.08 + seed * .06) + seed * 47.)) * (1. - excitement(seed));
      a = mix(a, fract(seed * 9.1) > .5 ? 1.05 : -1.05, chat) * turns;
      vec3 pivot = mix(texel(pa, shape, 60).xyz, texel(pb, shape, 60).xyz, k);
      mat2 turn = mat2(cos(a), -sin(a), sin(a), cos(a));
      q.xz = pivot.xz + turn * (q.xz - pivot.xz); m.xz = turn * m.xz;
    }
  }
  // nobody is perfectly still: a slow breath in the chest, the weight going from one side to the other (further on
  // foot), each on their own clock so no two beside each other move together
  float phase = seed * 20. + iA.x * 4.7 + iA.z * 6.1;
  float chest = (b0 == 2 || b0 == 3 ? w0 : 0.) + (b1 == 2 || b1 == 3 ? 1. - w0 : 0.);
  if (!head) q += m * sin(uT * (1.5 + seed * .6) + phase) * .005 * chest;
  float standing = float(role > 3.5 && role < 4.5 || role > 5.5);
  q.x += sin(uT * (.27 + seed * .21) + phase) * mix(.012, .032, standing) * smoothstep(.2, 1.4, q.y);
  q.z += sin(uT * (.19 + seed * .13) + phase * 1.7) * .012 * smoothstep(.6, 1.5, q.y);
  float above = max(q.y - .62, 0.);                                      // each sits or stands a little their own way
  q.x += above * jitter(seed, 29.1) * .13; q.z += above * jitter(seed, 17.3) * .15;
  q *= iB.w;
  vW = iA.xyz + vec3(cs * q.x + sn * q.z, q.y, -sn * q.x + cs * q.z);
  vN = vec3(cs * m.x + sn * m.z, m.y, -sn * m.x + cs * m.z);
  vWeave = float(packed / 64);
  vRegion = float(region); vAo = float(rb / 8) / 31.; vQ = head ? uv.y : 0.;
  vTop = iC.rgb; vBottom = legs == 5 ? iC.rgb : LEGS[legs];             // a suit's trousers are its jacket's cloth
  vSkin = iD.rgb; vFlesh = uSkins[tile] * iD.rgb; vLight = iD.w; vSeed = seed; vWear = fract(iB.w * 97.3 + seed * 31.7);
  vUv = head ? (vec2(who % 8, who / 8) + vec2(fract(seed * 23.7) > .5 ? 1. - uv.x : uv.x, uv.y)) * vec2(.125, .25)   // half are mirrored
      : region == 0 ? (vec2(tile % 4, tile / 4) + uv) / vec2(4., 2.) : uv;   // hands and neck on their skin; cloth is mapped already
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;

const skinFragment = /* glsl */`
uniform sampler2D uSkin, uGarm, uFaces;
uniform vec3 uCourtC, uHouseC, uSun;
uniform float uPool, uMask;
varying vec3 vW, vN, vTop, vBottom, vSkin, vFlesh;
varying vec2 vUv;
varying float vRegion, vAo, vQ, vLight, vSeed, vWear, vWeave;
const vec3 FLESH = vec3(.90, .84, .80);
void main() {
  int region = int(vRegion + .5);
  vec4 cloth = texture2D(uGarm, vUv), face = texture2D(uFaces, vUv);
  vec3 skin = texture2D(uSkin, vUv).rgb;
  vec3 alb, dyed = vec3(0);
  float hair = 0.;
  // cloth: alpha 1 is a grey at half its shade, to take the person's colour; 0 keeps its own (a shirt under a suit)
  if (region == 1 || region == 2) {
    dyed = ((region == 1 ? vTop : vBottom) * .94 + .01) * cloth.r * 2. * cloth.a;
    if (region == 1 && vWeave > .5) {
      vec2 at = vUv * 2048.;                                                             // atlas texels, about 3 mm each
      float fade = clamp(1.6 - fwidth(at.x) * .22, 0., 1.);                             // a check this fine only shimmers far off
      if (vWeave < 1.5) dyed *= 1. + (fract(sin(dot(floor(at * .7), vec2(12.99, 78.23))) * 43758.5) - .5) * .42 * fade;
      else if (vWeave < 2.5) {
        vec2 band = smoothstep(vec2(-.25), vec2(.25), sin(at * .30));
        vec2 line = smoothstep(vec2(.86), vec2(.97), sin(at * .15 + 1.3));
        dyed *= mix(1., (.55 + .45 * band.x) * (.55 + .45 * band.y) * 1.5 + (line.x + line.y) * .55, fade);
      } else dyed = mix(dyed, vec3(.55, .53, .49) * cloth.r * 2. * cloth.a, smoothstep(.55, .75, sin(at.y * .34)) * fade);
    }
    alb = cloth.rgb * (1. - cloth.a) * (region == 1 ? .4 + .75 * fract(vSeed * 3.1) : 1.) + dyed;   // shirt fronts differ
  } else if (region == 3) alb = cloth.rgb * (fract(vWear * 7.31) > .6 ? .42 : .82);
  else if (region == 0) alb = mix(skin * vSkin * FLESH, vec3(dot(skin * vSkin * FLESH, vec3(.3, .6, .1))), .18);
  else {                                                                              // the photograph, hair in its alpha
    hair = face.a;
    alb = face.rgb * mix(FLESH, vec3(.7 + .6 * fract(vSeed * 5.3)), hair);               // lit again by the hall
    alb = mix(alb, mix(vFlesh * FLESH, vec3(dot(vFlesh * FLESH, vec3(.3, .6, .1))), .18), smoothstep(.86, .98, vQ) * (1. - hair));   // one neck
  }
  float inside = gl_FrontFacing ? 1. : .25;                                             // the far side of a cuff or collar
#ifdef BAKE
  vec3 nb = normalize(vN);
  float lit = (.30 + .70 * max(dot(nb, normalize(vec3(.25, .85, .65))), 0.)) * mix(1., vAo, .8) * inside;
  // alpha is coverage and nothing else. The second picture is the dyed cloth's share of the first, so a texel half
  // shirt and half skin is dyed by half: a yes-or-no mask left a pale rim around every collar and cuff
  gl_FragColor = vec4((uMask > .5 ? (region == 1 ? dyed : vec3(0)) : alb) * lit, 1.);
#else
  vec3 n = normalize(vN), V = normalize(cameraPosition - vW);
  vec3 L = uSun.y > 0. ? uSun : normalize(vec3(-vW.x, 10., -vW.z));
  float key = max(dot(n, L), 0.), wrap = .5 + .5 * dot(n, L);
  float ao = mix(1., vAo, .85) * (.62 + .38 * smoothstep(-.75, .45, n.y)) * inside;          // in the folds, under chins and arms
  vec3 light = (uCourtC * vLight * (.10 + .74 * key + .20 * wrap) * mix(1., .05, uPool) + uHouseC * (.35 + .4 * wrap) * mix(1., 2., uPool)) * ao;
  float rim = pow(1. - abs(dot(n, V)), 3.);                                               // the hall's lights catch shoulders
  if (region == 0 || region == 7) light += uCourtC * vLight * pow(max(dot(reflect(-V, n), L), 0.), 14.) * .08 * (1. - hair) * mix(1., .05, uPool);
  float shine = region == 3 ? .7 : hair * .9;                                            // leather and hair
  vec3 gloss = (uCourtC * vLight * mix(1., .05, uPool) + uHouseC) * pow(max(dot(n, normalize(L + V)), 0.), 18.) * (alb + .012) * shine * ao;
  gl_FragColor = vec4(alb * light + gloss + (uHouseC + uCourtC * vLight * .10) * rim * alb * 1.6 * ao, 1.);
  ${OUTPUT}
#endif
}`;

const impostorVertex = /* glsl */`
attribute vec2 aCorner;
attribute vec4 iR;
attribute vec3 iT;                                      // position: where the card's person sits
${MOOD}
varying vec2 vUv, vQ;
varying vec3 vTint, vW;
varying float vLight, vSeed;
void main() {
  float seed = iR.y, role = iR.z, ex = excitement(seed);
  float beat = sin(uT * (10. + seed * 4.) + seed * 57.);
  float cell = ex < .18 ? 0. : ex < .46 ? (beat > 0. ? 1. : 0.) : (fract(seed * 3.7) < .55 ? 2. : 3.);
  if (uDeject > .5 && role > .5) cell = role > 1.5 ? 3. : 0.;
  vec3 to = cameraPosition - position;
  vec3 right = normalize(vec3(to.z, 0., -to.x));
  float hop = cell > 1.5 ? max(beat, 0.) * .06 : 0.;
  vW = position + right * aCorner.x * ${CELL.w.toFixed(2)} + vec3(0, aCorner.y * ${CELL.h.toFixed(2)} + hop, 0);
  vQ = vec2(aCorner.x + .5, aCorner.y);
  vUv = (vec2(iR.x, cell) + vQ) / vec2(${CELL.cols}., ${CELL.rows * 2}.);       // the upper half holds the dye masks
  vTint = iT; vLight = iR.w; vSeed = seed;
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;

const impostorFragment = /* glsl */`
uniform sampler2D uAtlas;
uniform vec3 uCourtC, uHouseC;
uniform float uPool, uT, uFlash;
varying vec2 vUv, vQ;
varying vec3 vTint, vW;
varying float vLight, vSeed;
void main() {
  vec4 t = texture2D(uAtlas, vUv);                      // colour times coverage, coverage
  float cover = smoothstep(.2, .65, t.a), known = max(t.a, .02);
  vec3 cloth = texture2D(uAtlas, vUv + vec2(0., .5)).rgb;
  vec3 alb = max(t.rgb + cloth * (vTint - 1.), 0.) / known;
  vec3 c = alb * (uCourtC * vLight * mix(1., .05, uPool) + uHouseC * mix(.95, 1.9, uPool));
  // cameras flash, and with the house lights down the phones come out
  vec2 d = (vQ - vec2(.5, .50)) * vec2(1.1, 2.2);
  float spot = exp(-dot(d, d) * 900.);
  float flash = step(.9990, fract(vSeed * 91.7 + floor(uT * 9. + vSeed * 50.) * .618)) * uFlash;
  float phone = step(.86, fract(vSeed * 37.3)) * uPool * (.7 + .3 * sin(uT * 1.3 + vSeed * 90.));
  float glow = flash * (spot + .12 * exp(-dot(d, d) * 90.)) + phone * spot * .5;
  c += vec3(6., 6.6, 8.) * glow;
  float alpha = max(cover, min(1., glow * 2.));
  if (alpha < .02) discard;
  gl_FragColor = vec4(c, alpha);
  ${OUTPUT}
}`;

// one geometry per kit and level of detail, views into people.bin
function geometry(bin, o) {
  const n = o.verts, g = new THREE.InstancedBufferGeometry();
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, o.index, o.tris * 3), 1));
  const attr = new Uint8Array(bin, o.attr, n * 8), pos = new Int16Array(bin, o.pos, n * 9), nor = new Int8Array(bin, o.nor, n * 9);
  const skin = new Uint8Array(n * 4), uv = new Uint16Array(n * 2);
  const view = new DataView(bin, o.attr, n * 8);
  for (let i = 0; i < n; i++) {
    skin.set(attr.subarray(i * 8, i * 8 + 4), i * 4);
    uv[i * 2] = view.getUint16(i * 8 + 4, true); uv[i * 2 + 1] = view.getUint16(i * 8 + 6, true);
  }
  for (const [shape, names] of [['position', 'normal'], ['aPos1', 'aNor1'], ['aPos2', 'aNor2']].entries()) {
    const p = Float32Array.from(pos.subarray(shape * n * 3, (shape + 1) * n * 3), v => v / 10000);
    g.setAttribute(names[0], new THREE.BufferAttribute(p, 3));
    g.setAttribute(names[1], new THREE.BufferAttribute(nor.slice(shape * n * 3, (shape + 1) * n * 3), 3, true));
  }
  g.setAttribute('aSkin', new THREE.BufferAttribute(skin, 4));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  return g;
}

function withInstances(base, capacity) {
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  for (const [k, a] of Object.entries(base.attributes)) g.setAttribute(k, a);
  const buffer = new THREE.InstancedInterleavedBuffer(new Float32Array(capacity * FLOATS), FLOATS).setUsage(THREE.DynamicDrawUsage);
  ['iA', 'iB', 'iC', 'iD'].forEach((k, i) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4)));
  g.instanceCount = 0;
  return {g, buffer};
}

// ---------------------------------------------------------------- who sits where
// what someone does while nothing happens, as pick() in the shader has it
const rest = (role, seed) => role === ROLE.stand ? (seed < .3 ? 7 : seed < .55 ? 13 : seed < .8 ? 14 : 17)
  : role === ROLE.coach ? (seed < .34 ? 13 : seed < .67 ? 14 : 17)
  : role === ROLE.photo ? 15 : IDLE[Math.floor(seed * 7.13 % 1 * IDLE.length)][0];

async function seatPeople(meta, home, away, {kind, finals}, next) {
  const R = rng(finals ? 29 : 11), pick = a => a[Math.floor(R() * a.length)];
  const teams = [home.c[0], home.c[0], home.c[0], home.c[0], home.c[1], home.c[2]], visitors = [away.c[0]];
  const near = [], far = [];
  const colour = c => new THREE.Color(c);
  const {people: faces} = meta.heads, sexes = [false, true].map(f => faces.map((p, i) => i).filter(i => faces[i].female === f));
  // each face wears the skin scan of its sex nearest its own tone (scans 0-3 male, 4-6 female), tinted to match it
  const skins = faces.map(face => {
    const miss = t => meta.skins[t].reduce((a, c, k) => a + (c - face.tone[k]) ** 2, 0);
    const tile = (face.female ? [4, 5, 6] : [0, 1, 2, 3]).reduce((a, b) => (miss(b) < miss(a) ? b : a));
    return {tile, tint: new THREE.Color(...face.tone.map((c, k) => Math.max(.3, Math.min(2.2, c / meta.skins[tile][k]))))};
  });
  const gym = kind === 'gym', roof = kind === 'roof', day = kind === 'street' || kind === 'pier', open = roof || day;
  // no twins: nobody is dressed or faced like somebody in reach, or holds themself like the person beside them. Out of
  // doors and along the courtside row that reach is three metres; a packed bowl has sixty people in that and nine
  // cuts of clothes, so there it is the neighbours
  const BESIDE = 1.25;                                                      // two seats either way
  const CUT = [0, 1, 2, 3, 4, 0, 1, 2, 3];                                  // a man's and a woman's tee are one sight
  const dress = (x, y, z, yaw, role, pool, {meshed = true, stands = false, reach = open ? 3 : 1.2} = {}) => {
    const e = Math.max(0, Math.abs(x) - L, Math.abs(z) - W);
    // the court's light carries about ten rows up the lower bowl, then falls away fast: the top row is stops down.
    // Out of doors the sun or the poles reach everyone
    const back = Math.max(0, e - 1.7), rise = Math.max(0, y - .5);
    const light = day ? .92 : roof ? .60 : .004 + .78 * Math.exp(-Math.min(back, 9) * .12 - Math.max(0, back - 9) * .26)
      / (1 + Math.min(rise, 4) * .18 + Math.max(0, rise - 4) * .35);
    // the house stays up a little over the first six rows of a stand, so they read from the floor
    const lift = !open && y > .2 ? 1 + .6 * Math.max(0, Math.min(1, (3.3 - y) / 1.1)) : 1;
    const fan = role === ROLE.fan ? R() : 1;
    if (role === ROLE.fan) role = fan < .24 ? ROLE.home : fan < .28 ? ROLE.away : ROLE.fan;
    const away2 = q => (q.x - x) ** 2 + (q.y - y) ** 2 + (q.z - z) ** 2;
    const close = meshed ? near.filter(q => away2(q) < reach * reach) : [];
    const beside = close.filter(q => away2(q) < BESIDE * BESIDE);
    const unworn = PAL.filter(c => !close.some(q => q.look === c) && !beside.some(q => q.hue === c));
    const colours = role === ROLE.home ? pick(teams) : role === ROLE.away ? pick(visitors) : null;
    // on an open court a second fan in the same colour beside the first wears something else
    const hue = colours && !(open && close.some(q => q.look === colours)) ? colours : pick(unworn.length ? unworn : PAL);
    // two tops of one colour read as twins whatever their cut, except in a bowl, where a team's colour should repeat
    const look = k => open ? hue : k + hue;
    const gap = k => close.reduce((d, q) => q.look === look(k) ? Math.min(d, away2(q)) : d, Infinity);
    // a little under half the house are women; a team's people wear its colour on a tee or a long sleeve
    const sex = +(R() < .44), team = role === ROLE.home || role === ROLE.away;
    const lists = pool ? [pool] : [team ? TEAM[sex] : HOUSE[sex], HOUSE[sex], HOUSE[1 - sex]];
    const free = lists.map(l => l.filter(k => gap(k) === Infinity && !beside.some(q => q.cut === CUT[k]))).find(l => l.length);
    const kit = free ? pick(free) : lists.flat().reduce((a, b) => gap(b) > gap(a) ? b : a);
    const female = kit >= WOMEN, unmet = sexes[+female].filter(f => !close.some(q => q.who === f));
    const who = pick(unmet.length ? unmet : sexes[+female]), {tile, tint: skin} = skins[who];
    const tint = colour(kit === SUIT ? pick(SUITS) : hue), worn = look(kit), legs = kit === SUIT ? 5 : pick([0, 0, 1, 2, 2, 3, 4]);
    const weaves = WEAVE[kit].filter(w => !w || !beside.some(q => q.weave === w)), weave = colours || !weaves.length ? 0 : pick(weaves);
    // washed cotton, not paint: team colours still read without the stand turning to confetti
    const grey = .2126 * tint.r + .7152 * tint.g + .0722 * tint.b;
    tint.lerp(new THREE.Color(grey, grey, grey), .4).multiplyScalar(.6 + R() * .4);
    if (stands) role = ROLE.stand;
    let seed = R();
    for (let i = 0; i < 12 && beside.some(q => q.rest === rest(role, seed)); i++) seed = R();
    return {x, y, z, yaw, outfit: kit, legs, weave, shape: (female ? 3 : 0) + Math.floor(R() * 3), face: who + tile * 64, seed,
      scale: .94 + R() * .11, tint, skin, role, light: light * lift, look: worn, hue, cut: CUT[kit], who, rest: rest(role, seed)};
  };

  // courtside: the chairs arena.py put out, and the people who work the floor
  let crew = 0;
  for (const [x, z, yaw, k] of meta.chairs) {
    if (gym || k === 0) continue;
    if (k === 1 && R() < .99) near.push(dress(x, 0, z, yaw + (R() - .5) * .34, ROLE.fan, undefined, {reach: 3}));
    if (k === 2 && ++crew % 7) near.push(dress(x, 0, z, yaw + (R() - .5) * .24, ROLE.crew, [[SUIT, SHIRT, SUIT, JACKET][crew % 4]]));
  }
  for (const s of [1, -1]) {
    near.push(dress(s * 4.9, 0, W + 1.45, Math.PI, ROLE.coach, [open ? LONG : SUIT]));
    if (!gym && !open) near.push(dress(s * 15.0, 0, W + 1.9, Math.PI + s * .4, ROLE.coach, [JACKET]));
    if (gym || open) continue;
    for (const z of [2.5, 3.5, 4.7, 6.0]) for (const side of [1, -1]) {
      if (R() < .2) continue;
      near.push(dress(s * (L + 1.05 + R() * .35), 0, side * (z + R() * .3), -s * Math.PI / 2 + (R() - .5) * .3, ROLE.photo, [LONG, JACKET, FLONG, FJACKET]));
    }
  }
  // nobody wears a suit to a driveway, and no jackets by the sea
  const wardrobe = kind === 'pier' ? [TEE, TEE, FTEE, FTEE, BLOUSE, SHIRT, FLONG, LONG]
    : [TEE, LONG, SHIRT, JACKET, FTEE, FLONG, BLOUSE, FJACKET];
  // the stands: meta holds one quadrant, or a whole day court's benches
  const full = meta.fill ?? (finals ? [1, 1] : [.99, .96]);
  const turns = meta.whole ? [[1, 1]] : [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  // a player tunnel (arena.py: z 3.8 to 6.6, 2.75 high) cuts through each end stand: elbows and knees of whoever sat
  // within half a metre of its walls came through them
  const inTunnel = (x, y, z) => (kind === 'arena' || kind === 'hall') && x > L + 2.4 && z > 3.25 && z < 7.15 && y < 2.9;
  for (const [i, [x, y, z, yaw, tier]] of meta.seats.entries()) for (const [sx, sz] of turns) {
    if (i % 32 === 31 && sx > 0 && sz > 0 && !await next()) return null;
    if (inTunnel(x, y, z)) continue;
    // the centre-line stairs of a mirrored bowl are wide: feet would be in them
    if (R() > full[tier] || !meta.whole && tier === 0 && Math.min(x, z) < 1.05) continue;
    const face = Math.atan2(Math.sin(yaw) * sx, Math.cos(yaw) * sz), back = .12;   // sat back, so long legs stay on their own step
    const meshed = tier === 0 && Math.max(Math.abs(x) - L, Math.abs(z) - W) < MESH_REACH;
    (meshed ? near : far).push(dress(x * sx - Math.sin(face) * back, y, z * sz - Math.cos(face) * back, face, ROLE.fan,
      open ? wardrobe : undefined, {meshed}));
  }
  if (gym) for (const [x, row, side] of [[1.2, 1, 1], [1.8, 1, 1], [4.9, 2, 1], [-3.1, 0, 1], [-8.4, 1, 1], [-7.9, 2, 1], [6.1, 0, -1]])
    near.push(dress(x, row * .34, side * (W + 3.07 + row * .72), side > 0 ? Math.PI : 0, ROLE.fan));
  if (open) for (const [x, z] of standing(R, kind)) {
    // everyone faces the play nearest them, more or less
    const yaw = Math.atan2(Math.max(-10, Math.min(10, x)) - x, -z) + (R() - .5) * .8;
    near.push(dress(x, 0, z, yaw, ROLE.fan, wardrobe, {stands: true}));
  }
  return {near, far};
}

// the courts out of doors have no stands to speak of: the neighbourhood lines the fence in little groups, along the
// side away from the benches, behind both baskets and beside the bleachers, and a few stop on the walk outside
function standing(R, kind) {
  const spots = [];
  // the rooftop has bleachers on the far side too, and nothing to stand on past its parapet
  const far = kind === 'roof' ? [['x', -11.7, -17.5, -10.6], ['x', -11.7, 10.6, 17.5]] : [['x', -11.7, -17.5, 17.5]];
  // the walk past the far fence, clear of the pier's bench
  const outside = {street: [['x', -13.1, -9, 11]], pier: [['x', -13.1, -1.2, 8.6]]}[kind] ?? [];
  for (const [along, at, from, to] of [...far, ['z', -18.4, -10, 10], ['z', 18.4, -5.5, 10],
    ['x', 11.7, -17.5, -10.6], ['x', 11.7, 10.6, 17.5], ...outside]) {
    let t = from + R();
    while (t < to) {
      for (let n = 1 + Math.floor(R() * 3); n > 0 && t < to; n--, t += .58 + R() * .2) {
        const off = at + (R() - .5) * .5;
        spots.push(along === 'x' ? [t, off] : [off, t]);
      }
      t += .8 + R() * (at < -13 ? 7 : 2.6);
    }
  }
  return spots;
}

// every head of every person, as a texture: a column per grid vertex, a row of positions and a row of normals each
function headTexture({verts, people}, bin) {
  const n = people.length, pos = new Int16Array(bin, 0, n * verts * 3), nor = new Int8Array(bin, n * verts * 6, n * verts * 3);
  const data = new Float32Array(verts * n * 2 * 4);
  for (let p = 0; p < n; p++) for (let v = 0; v < verts; v++) for (let k = 0; k < 3; k++) {
    data[(p * 2 * verts + v) * 4 + k] = pos[(p * verts + v) * 3 + k] / 10000;
    data[((p * 2 + 1) * verts + v) * 4 + k] = nor[(p * verts + v) * 3 + k] / 127;
  }
  const tex = new THREE.DataTexture(data, verts, n * 2, THREE.RGBAFormat, THREE.FloatType);
  tex.needsUpdate = true;
  return tex;
}

export class Crowd {
  constructor(shared, root, {json, bin, skins, garments, heads}, flash) {
    this.files = {json, bin, heads};
    this.group = new THREE.Group(); this.group.name = 'crowd'; root.add(this.group);
    const u = this.u = {
      uT: shared.uT, uCourtC: shared.uCourtC, uHouseC: shared.uHouseC, uPool: shared.uPool, uSun: shared.uSun,
      uExc: {value: .2}, uDeject: {value: 0}, uFlash: flash, uBall: {value: new THREE.Vector3(0, 1, 0)},
      uPose: {value: poseTexture(json.joints)}, uSkin: {value: skins}, uGarm: {value: garments},
      uSkins: {value: json.skins.map(c => new THREE.Vector3(...c))}, uHips: {value: ['male', 'female'].flatMap(sex => json.joints[sex].map(j => j[0][1]))},
      uHeads: {value: headTexture(heads.json, heads.bin)}, uFaces: {value: heads.atlas},
    };
  }

  // seating, meshes and the far rows' photographs, a block at a time: next() lets a headset frame through and
  // says whether to carry on. Resolves false if it was told to stop.
  async build(renderer, home, away, meta, opts, next) {
    const {u, files: {json, bin, heads}} = this;
    // every texture goes up in a block of its own, not in the first picture's
    for (const t of [u.uSkin, u.uGarm, u.uFaces, u.uHeads, u.uPose]) {
      renderer.initTexture(t.value);
      if (!await next()) return false;
    }
    const people = await seatPeople({...meta, heads: heads.json, skins: json.skins}, home, away, opts, next);
    if (!people) return false;
    this.near = people.near;
    this.far = people.far;
    // soft contact shadows for everything that stays put on the floor, as [x, z, yaw, width, length, ahead]:
    // a chair and the shoes in front of it, a kneeler, a coach's feet
    const spots = meta.chairs.filter(c => opts.kind !== 'gym' && c[3] === 0).map(([x, z, yaw]) => [x, z, yaw, .56, .6, 0]);
    const [sx, sy, sz] = meta.sun ?? [0, 0, 0], low = Math.hypot(sx, sz) / sy, fall = Math.atan2(-sx, -sz);
    for (const p of this.near) {
      if (p.y) continue;
      const at = [p.x, p.z, p.yaw];
      if (p.role === ROLE.coach || p.role === ROLE.stand) {
        spots.push([...at, .5, .42, .30]);   // standing poses put the feet .27 ahead, clear of a seat
        const long = 1.8 * p.scale * low;
        if (meta.sun) spots.push([p.x + Math.sin(p.yaw) * .27, p.z + Math.cos(p.yaw) * .27, fall, p.scale * (.75 + .25 * Math.abs(Math.cos(p.yaw - fall))), long, long / 2, 1]);
      }
      else if (p.role === ROLE.photo) spots.push([...at, .56, .9, .08]);
      else spots.push([...at, .56, .6, 0], [...at, .52, .34, .46]);
    }
    this.group.add(underfoot(spots));
    if (!await next()) return false;

    const columns = heads.json.lods.reduce((a, l) => [...a, a.at(-1) + l.s.length * l.q.length], [0]);   // where each level starts in uHeads
    const set = (lod, li, count, name) => {
      const uniforms = {...u, uHeadAt: {value: lod.head - columns[li]}};
      // both sides: a sleeve or a collar looked into shows its own dark inside, never the room behind
      const material = new THREE.ShaderMaterial({name: 'crowd', uniforms, vertexShader: person, fragmentShader: skinFragment, side: THREE.DoubleSide});
      const {g, buffer} = withInstances(geometry(bin, lod), Math.max(1, count));
      const mesh = new THREE.Mesh(g, material);
      mesh.frustumCulled = false; mesh.visible = false; mesh.name = name;
      this.group.add(mesh);
      return {g, buffer, mesh, n: 0};
    };
    // sets[kit][lod]; the far level is shared between kits
    this.sets = [];
    for (const [k, o] of json.outfits.entries()) {
      const count = this.near.filter(p => p.outfit === k).length;
      this.sets.push(o.lods.slice(0, 2).map((lod, li) => set(lod, li, count, `crowd-${o.name}-${li}`)));
      if (!await next()) return false;
    }
    const beyond = new Map();
    for (const [k, levels] of this.sets.entries()) {
      const rep = FAR_KIT[k];
      if (!beyond.has(rep)) beyond.set(rep, set(json.outfits[rep].lods[2], 2, this.near.filter(p => FAR_KIT[p.outfit] === rep).length, `crowd-${json.outfits[rep].name}-2`));
      levels.push(beyond.get(rep));
    }
    this.all = [...new Set(this.sets.flat())];
    this.cache = this.near.map(p => new Float32Array([p.x, p.y, p.z, p.yaw, p.shape + 8 * p.legs + 64 * p.weave, p.face, p.seed, p.scale,
      p.tint.r, p.tint.g, p.tint.b, p.role, p.skin.r, p.skin.g, p.skin.b, p.light]));
    this.faces = people.near.concat(people.far);
    this.eye = new THREE.Vector3(0, 1.7, 0); this.ahead = new THREE.Vector3(0, 0, -1);
    this.side = new THREE.Vector3(); this.up = new THREE.Vector3();
    // a court out of doors has a tenth of an arena's people: they can all keep their feet and faces
    const open = ['roof', 'street', 'pier'].includes(opts.kind);
    this.lodNear = 4.5; this.lodMid = 12;
    this.update(null);
    return await next() && this.bakeImpostors(renderer, next);
  }

  // sort the people into detail levels around the head, dropping those out of view
  update(camera) {
    const eye = this.eye, ahead = this.ahead, side = this.side, up = this.up, all = this.all;
    let wide = 0, tall = 0;
    if (camera) {
      camera.getWorldPosition(eye); camera.getWorldDirection(ahead);
      const m = camera.matrixWorld.elements, lens = camera.projectionMatrix.elements;   // in a headset: both eyes' worth
      side.set(m[0], m[1], m[2]).normalize(); up.set(m[4], m[5], m[6]).normalize();
      // metres to the side and up this view reaches per metre ahead, and a little for a head that is turning
      wide = (1 + Math.abs(lens[8])) / lens[0] + .12; tall = (1 + Math.abs(lens[9])) / lens[5] + .12;
    }
    for (let i = 0; i < all.length; i++) all[i].n = 0;
    for (let i = 0; i < this.near.length; i++) {
      const p = this.near[i];
      const dx = p.x - eye.x, dy = p.y + .9 - eye.y, dz = p.z - eye.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);   // hypot allocates
      if (camera) {
        // out of view, with a metre to spare for their size
        const fore = dx * ahead.x + dy * ahead.y + dz * ahead.z;
        if (Math.abs(dx * side.x + dy * side.y + dz * side.z) > fore * wide + 1 || Math.abs(dx * up.x + dy * up.y + dz * up.z) > fore * tall + 1) continue;
      }
      // a kneeler keeps the middle level far off: the lowest has no feet to speak of and they float
      const set = this.sets[p.outfit][d < this.lodNear ? 0 : d < this.lodMid || p.role === ROLE.photo ? 1 : 2];
      set.buffer.array.set(this.cache[i], set.n++ * FLOATS);
    }
    for (let i = 0; i < all.length; i++) {
      const set = all[i];
      set.g.instanceCount = set.n;
      set.mesh.visible = set.n > 0;
      if (set.n) set.buffer.needsUpdate = true;
    }
  }

  // photograph eight of these people in four poses, then stand those pictures in the far seats
  async bakeImpostors(renderer, next) {
    if (!this.far.length) return true;
    const W_ = 128, H = 256;
    const target = new THREE.WebGLRenderTarget(W_ * CELL.cols, H * CELL.rows * 2, {
      colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
    });
    target.texture.anisotropy = 4;
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-CELL.w / 2, CELL.w / 2, CELL.h, 0, .1, 10);
    cam.position.set(0, 0, 4);
    const u = {...this.u, uMask: {value: 0}, uT: {value: 0}, uExc: {value: 0}, uDeject: {value: 0}, uBall: {value: new THREE.Vector3(0, 1, 5)}};
    const variants = [TEE, FTEE, LONG, FLONG, SHIRT, BLOUSE, JACKET, FJACKET];
    const meshes = variants.map((kit, v) => {
      const female = kit >= WOMEN, lod = this.sets[kit][0];
      const {g, buffer} = withInstances(lod.g, 1);
      g.instanceCount = 1;
      const {vertexShader, fragmentShader, uniforms} = lod.mesh.material;
      const material = new THREE.ShaderMaterial({uniforms: {...u, uHeadAt: uniforms.uHeadAt}, vertexShader, fragmentShader, defines: {BAKE: ''}, side: THREE.DoubleSide});
      const mesh = new THREE.Mesh(g, material);
      mesh.frustumCulled = false; scene.add(mesh);
      const of_ = this.faces.filter(p => (p.outfit >= WOMEN) === female), p = of_[(v * 37) % of_.length];
      const legs = [0, 1, 2, 3, 0, 4, 2, 1][v];
      return {mesh, buffer, data: [0, 0, 0, 0, (female ? 3 : 0) + v % 3 + 8 * legs, p.face, 0, 1 + v * .0031, 1, 1, 1, ROLE.fan, p.skin.r, p.skin.g, p.skin.b, 1]};
    });
    // one cell per pose [sit, sit clap, stand clap, arms up]: [excitement, seed, time] that lands on it
    const cells = [[0, 0, 0], [.41, .02, 0], [1.3, .02, 0], [1.3, .15, .672]];
    // compiled off the main thread, for the target they are drawn into
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    const compiled = renderer.compileAsync(scene, cam);
    renderer.setRenderTarget(before);
    await compiled;
    target.scissorTest = true;
    target.texture.mipmapsAutoUpdate = false;                 // once, after the last picture
    this.target = target;
    const clear = new THREE.Color();
    for (let pose = 0; pose < CELL.rows; pose++) {
      const on = await next();
      // the renderer is the game's between two blocks: borrow it and hand it back
      const xr = renderer.xr.enabled, was = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
      renderer.getClearColor(clear);
      renderer.xr.enabled = false;
      renderer.setClearColor(0, 0);
      for (let v = 0; on && v < meshes.length; v++) {
        meshes.forEach((m, i) => (m.mesh.visible = i === v));
        const m = meshes[v];
        u.uExc.value = cells[pose][0]; u.uT.value = cells[pose][2];
        m.data[6] = pose ? cells[pose][1] : (v + .5) / (7.13 * IDLE.length);      // seated, each a different way
        m.buffer.array.set(m.data); m.buffer.needsUpdate = true;
        for (const mask of [0, 1]) {
          u.uMask.value = mask;
          const y = (pose + mask * CELL.rows) * H;
          target.viewport.set(v * W_, y, W_, H); target.scissor.set(v * W_, y, W_, H);
          target.texture.mipmapsAutoUpdate = mask === 1 && v === meshes.length - 1 && pose === CELL.rows - 1;
          renderer.setRenderTarget(target);
          renderer.clear();
          renderer.render(scene, cam);
        }
      }
      renderer.setRenderTarget(was);
      renderer.setClearColor(clear, alpha);
      renderer.xr.enabled = xr;
      if (!on) break;
    }
    target.scissorTest = false;
    for (const m of meshes) m.mesh.material.dispose();
    return await next() && this.standImpostors(target.texture, next);
  }

  async standImpostors(atlas, next) {
    const R = rng(5), v = new THREE.Vector3();
    const material = this.impostor = new THREE.ShaderMaterial({
      name: 'impostor', alphaToCoverage: true,
      uniforms: {...this.u, uAtlas: {value: atlas}},
      vertexShader: impostorVertex, fragmentShader: impostorFragment,
    });
    // by quadrant, end and side apart, so what is behind you costs nothing: one batch, each group culled on its own
    const groups = [];
    for (const sx of [1, -1]) for (const sz of [1, -1]) for (const end of [true, false]) {
      const set = this.far.filter(p => Math.sign(p.x || 1) === sx && Math.sign(p.z || 1) === sz && Math.abs(p.x) - L > Math.abs(p.z) - W === end);
      if (!set.length) continue;
      const n = set.length * 4, g = new THREE.BufferGeometry(), index = [], box = new THREE.Box3();
      const pos = new Float32Array(n * 3 + 6), corner = new Float32Array(n * 2 + 4), r = new Float32Array(n * 4 + 8), t = new Float32Array(n * 3 + 6);
      set.forEach((p, i) => {
        const col = Math.floor(R() * CELL.cols), k = i * 4;
        for (let j = 0; j < 4; j++) {
          pos.set([p.x, p.y, p.z], (k + j) * 3); corner.set([(j & 1) - .5, j >> 1], (k + j) * 2);
          r.set([col, p.seed, p.role, p.light], (k + j) * 4); t.set([p.tint.r * .94 + .01, p.tint.g * .94 + .01, p.tint.b * .94 + .01], (k + j) * 3);
        }
        index.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
        box.expandByPoint(v.set(p.x, p.y, p.z));
      });
      // bounds come from the vertices and these are the cards' feet: one triangle of no area out where they reach
      box.expandByVector(v.set(CELL.w / 2, 0, CELL.w / 2)).max.y += CELL.h;
      box.min.toArray(pos, n * 3); box.max.toArray(pos, n * 3 + 3);
      index.push(n, n, n + 1);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('aCorner', new THREE.BufferAttribute(corner, 2));
      g.setAttribute('iR', new THREE.BufferAttribute(r, 4));
      g.setAttribute('iT', new THREE.BufferAttribute(t, 3));
      g.setIndex(index);
      groups.push(g);
      if (!await next()) return false;
    }
    const total = count => groups.reduce((a, g) => a + count(g), 0);
    const mesh = new THREE.BatchedMesh(groups.length, total(g => g.attributes.position.count), total(g => g.index.count), material);
    for (const g of groups) mesh.addInstance(mesh.addGeometry(g));
    mesh.name = 'impostors'; mesh.frustumCulled = false;
    this.group.add(mesh);
    return true;
  }

  dispose() {
    this.target?.dispose();
    this.u.uPose.value.dispose(); this.u.uHeads.value.dispose();
    this.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  }
}
