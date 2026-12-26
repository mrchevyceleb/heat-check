// The hardwood: single maple boards, court paint and lines from src/court.js, a stereo-correct clear coat
// (box-projected probe for the building, ray tests for the rig, the hoops and the LED boards) and foot contact.
import * as THREE from 'three';
import {L, W, HX, RIM_Y, RIM_R, BBX, BB_W, BB_B, BB_T, KEY, FT_X, ARC, CORNER, CORNER_X, RA} from '../../court.js';
import {cv} from '../../kit.js';
import {rng, TAU} from '../../math.js';
import {LIGHT, REFLECT, OUTPUT, flat} from './common.js';

const PX = 2048 / 32;       // wear map: the flat game's 32 x 19 m sheet

function canvasTexture(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
}

function logoCanvas(look) {
  const c = cv(1024, 1024);
  look.mark(c.getContext('2d'), 512, 512, 2.75 * 1024 / 5.6);
  return c;
}

// the baselines' word on top; the two sideline words under it
function wordCanvas(look) {
  const c = cv(2048, 512), g = c.getContext('2d');
  const put = (text, x, y, size, font, max) => {
    g.save(); g.translate(x, y); g.font = `${size}px "${font}"`;
    const w = g.measureText(text).width;
    if (w > max) g.scale(max / w, 1);
    g.fillStyle = look.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 0); g.restore();
  };
  put(look.words[0], 1024, 136, 236, look.font, 2000);
  put(look.words[1], 512, 356, 112, 'Saira Extra Condensed', 1000);
  put(look.words[2], 1536, 356, 112, 'Saira Extra Condensed', 1000);
  return c;
}

// red: black sole marks; green: where the finish has dulled
function wearCanvas() {
  const c = cv(2048, 1216), g = c.getContext('2d'), R = rng(41);
  g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1216);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  const at = (x, z) => [1024 + x * PX, 608 + z * PX];
  const spots = [[HX - 1.5, 0, 2.6, 260], [FT_X + .3, 0, 1.6, 90], [HX - 6.8, 3.6, 2.2, 90], [HX - 6.8, -3.6, 2.2, 90], [0, 0, 3.5, 110], [HX - .3, 5.9, 1.4, 50], [HX - .3, -5.9, 1.4, 50]];
  for (const s of [1, -1]) for (const [x, z, r, n] of spots) {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, d = Math.sqrt(R()) * r, [px, py] = at(s * x + Math.cos(a) * d, z + Math.sin(a) * d);
      g.strokeStyle = `rgba(255,0,0,${.05 + R() * .22})`; g.lineWidth = .8 + R() * 2.2;
      g.beginPath(); g.arc(px + (R() - .5) * 30, py + (R() - .5) * 30, 8 + R() * 34, a, a + .2 + R() * .9); g.stroke();
    }
    const [px, py] = at(s * x, z), q = g.createRadialGradient(px, py, 0, px, py, r * PX * 1.3);
    q.addColorStop(0, 'rgba(0,150,0,.75)'); q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q; g.fillRect(px - r * PX * 1.3, py - r * PX * 1.3, r * PX * 2.6, r * PX * 2.6);
  }
  for (let i = 0; i < 700; i++) {
    const [px, py] = at((R() - .5) * 30, (R() - .5) * 17);
    g.strokeStyle = `rgba(${R() < .5 ? '255,0' : '0,255'},0,${.04 + R() * .1})`; g.lineWidth = .7 + R();
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + (R() - .5) * 46, py + (R() - .5) * 20); g.stroke();
  }
  return c;
}

const vertex = /* glsl */`
#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vW;
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <worldpos_vertex>
  vW = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
  #include <shadowmap_vertex>
}`;

const fragment = /* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${LIGHT}
${REFLECT}
uniform sampler2D uMaple, uLm, uLogo, uWords, uWear, uAds;
uniform vec3 uTint, uPaint, uBase, uPad, uLine;
uniform vec4 uTrim;
uniform float uPractice, uAdsK, uT;
uniform vec2 uLmSize;                                  // metres the floor's lightmap spans
#ifdef PIER
uniform sampler2D uPlank;
#endif
varying vec3 vW;

float h11(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y);
}
// box-filtered coverage of a line of half width w at signed distance d: stays right at any distance, no shimmer
float ln(float d, float w) {
  float f = max(fwidth(d), 1e-5);
  return clamp((min(d + f * .5, w) - max(d - f * .5, -w)) / f, 0., 1.);
}
float fill(float d) { float f = max(fwidth(d), 1e-5); return clamp(.5 - d / f, 0., 1.); }   // d < 0 inside

float lines(vec2 p) {
  float x = abs(p.x), z = abs(p.y), h = .0254, m = 0.;
  vec2 q = vec2(x - ${HX}, p.y);
  float r = length(q), r0 = length(p);
  float inx = step(x, ${L} + .0508), inz = step(z, ${W} + .0508);
  m = max(m, ln(x - ${L} - .0254, h) * inz);
  m = max(m, ln(z - ${W} - .0254, h) * inx);
  m = max(m, ln(p.x, h) * inz);
  m = max(m, ln(r0 - 1.829, h));
  m = max(m, ln(r0 - .61, h));
  m = max(m, ln(z - ${KEY}, h) * step(${FT_X}, x) * inx);
  m = max(m, ln(x - ${FT_X}, h) * step(z, ${KEY}));
  m = max(m, ln(length(vec2(x - ${FT_X}, p.y)) - 1.829, h) * max(step(x, ${FT_X}), step(.5, fract(atan(p.y, x - ${FT_X}) * 2.6))));
  m = max(m, ln(r - ${ARC - .0254}, h) * step(x, ${CORNER_X}));
  m = max(m, ln(z - ${CORNER - .0254}, h) * step(${CORNER_X}, x) * inx);
  m = max(m, ln(r - ${RA}, h) * step(x, ${HX}));
  m = max(m, ln(z - ${RA}, h) * step(${HX}, x) * step(x, ${BBX}));
  for (int i = 0; i < 4; i++) {                       // lane space marks
    float bx = ${L} - 2.13 - float(i) * .915 - (i > 0 ? .31 : 0.);
    m = max(m, ln(x - bx, i == 0 ? .15 : .0254) * step(${KEY}, z) * step(z, ${KEY} + .16));
  }
  m = max(m, ln(x - ${L} + 8.53, h) * step(${W} - .91, z) * inz);
  return m;
}

// how much of a thing blurred by the varnish covers the ray: d is the distance outside it, w its half width
float cover(float d, float w, float soft) { return (1. - smoothstep(-soft, soft, d)) * min(1., w / soft + .25); }
// distance from the ray to the segment a-b (stanchion post and arms)
float beside(vec3 p, vec3 r, vec3 a, vec3 b, out float t) {
  vec3 u = b - a, w = p - a;
  float c = dot(r, u), d = dot(r, w), s = clamp((dot(u, w) - c * d) / (dot(u, u) - c * c), 0., 1.);
  t = max(s * c - d, 0.);
  return length(w + r * t - u * s);
}

#ifndef OUTDOOR
// the light rows as a lacquered floor shows them: no lamp by lamp, which wood this worn never resolves, but a long
// soft smear under each bank, drawn out towards whoever is looking. Wear widens and dims it
vec3 smear(vec3 p, vec3 r, float rough) {
  if (r.y < .05) return vec3(0);
  float t = (uRig - p.y) / r.y;
  vec2 h = p.xz + r.xz * t, e = normalize(r.xz + 1e-5), e2 = vec2(-e.y, e.x);
  float sa = 1.5 + t * .2, sc = .35 + t * (.008 + rough * .24), sum = 0.;
  // straight down there is no direction to be drawn out in (and e spins round that point): a round glow instead
  float drawn = smoothstep(.15, .75, length(r.xz)), round_ = sqrt(sa * sc);
  float la = mix(round_, sa, drawn), lc = mix(round_, sc, drawn);
  for (int i = 0; i < 8; i++) {
    vec2 d = h - vec2((float(i / 2) - 1.5) * uRigX.y * .47, (uRigZ.x + uRigZ.y) * (mod(float(i), 2.) < .5 ? .5 : -.5));
    float a = dot(d, e) / la, c = dot(d, e2) / lc;
    sum += exp(-(a * a + c * c * mix(1., sqrt(1. + c * c), drawn)));
  }
  return uLampC * sum * min(1.1, 3.2 / (sa * sc));
}
#endif

// the nearer hoop and the boards as the floor would mirror them: ray tests, so each eye gets its own
void objects(vec3 p, vec3 r, float rough, inout vec3 col) {
  float s = sign(r.x), t = (s * ${BBX} - p.x) / r.x;
  float reach = (s * 15. - p.x) / r.x;                 // is the ray anywhere near this basket at all
  if (reach > 0. && abs(p.z + r.z * reach) < 3.) {
    float ta;
#if defined(STREET) || defined(PIER)                     // one post in the ground and its goosenecks
    float d = beside(p, r, vec3(s * 15.55, 0, 0), vec3(s * 15.55, 1.95, 0), ta);
    col = mix(col, uPad * .30, cover(d - .18, .18, .03 + ta * rough * .14));
    d = beside(p, r, vec3(s * 15.2, 3.62, 0), vec3(s * 13.46, 3.44, 0), ta);
    col = mix(col, vec3(.03, .035, .045), .6 * cover(d - .12, .12, .03 + ta * rough * .14));
#else
    float d = beside(p, r, vec3(s * 16.62, .45, 0), vec3(s * 16.34, 2.05, 0), ta);
    col = mix(col, uPad * .30, cover(d - .28, .28, .03 + ta * rough * .14));
    d = beside(p, r, vec3(s * 16.30, 2.02, 0), vec3(s * 13.46, 3.44, 0), ta);
    col = mix(col, vec3(.03, .035, .045), .6 * cover(d - .20, .20, .03 + ta * rough * .14));
#endif
    if (t > 0.) {
      vec3 h = p + r * t;
      float soft = .012 + t * rough * .12, y = h.y - ${(BB_B + BB_T) / 2};
      vec2 q = vec2(abs(h.z) - ${BB_W}, abs(y) - ${(BB_T - BB_B) / 2});
      float in_ = (1. - smoothstep(-soft, soft, max(q.x, q.y)));
      if (in_ > 0.) {
        col = mix(col, col * .82 + vec3(.012, .016, .018), in_);
        col = mix(col, vec3(.62) * uCourtC.g, in_ * cover(abs(max(q.x, q.y) + .035) - .03, .03, soft));
        vec2 sq = vec2(abs(h.z) - .30, abs(h.y - ${RIM_Y + .21}) - .22);      // the shooter's square
        col = mix(col, vec3(.55) * uCourtC.g, cover(abs(max(sq.x, sq.y)) - .025, .025, soft));
        col = mix(col, uPad * .5, (1. - smoothstep(-soft, soft, h.y - ${BB_B + .06})) * in_);
      }
      vec2 clock = vec2(abs(h.z) - .31, abs(h.y - ${BB_T + .31}) - .23);
      float cm = (1. - smoothstep(-soft, soft, max(clock.x, clock.y)));
      col = mix(col, vec3(.004) + vec3(.5, .02, .01) * (1. - smoothstep(.05, .2, length(h.zy - vec2(0, ${BB_T + .27})))), cm);
    }
    if (r.y > .02) {                                    // rim and net, seen from underneath
      float ty = (${RIM_Y} - p.y) / r.y, soft = .008 + ty * rough * .10;
      vec2 h = p.xz + r.xz * ty - vec2(s * ${HX}, 0);
      col = mix(col, vec3(.55, .09, .02) * uCourtC.g, cover(abs(length(h) - ${RIM_R}) - .012, .012, soft));
      float tn = (${RIM_Y - .2} - p.y) / r.y;
      h = p.xz + r.xz * tn - vec2(s * ${HX}, 0);
      col = mix(col, vec3(.34) * uCourtC.g, .5 * cover(length(h) - .17, .17, .02 + tn * rough * .12));
    }
  }
#ifndef OUTDOOR
  if (r.z > 0. && p.z < ${W + 1.745}) {                  // behind the table there is no board to mirror
    float t3 = (${W + 1.745} - p.z) / r.z;
    vec3 h = p + r * t3;
    float soft = .02 + t3 * rough * .35;                  // varnish, not a mirror: the lettering only just survives
    float m = (1. - smoothstep(-soft, soft, abs(h.x) - 4.75)) * (1. - smoothstep(-soft, soft, abs(h.y - .39) - .36));
    if (m > 0.) col = mix(col, textureLod(uAds, vec2((.5 - h.x / 9.5) * .5 + floor(uT / 7.) * .25 + smoothstep(6.2, 7., mod(uT, 7.)) * .25, (h.y - .03) / .72 * .5 + .5), 3.6 + t3 * rough * 4.).rgb * uAdsK, m * .8);
  }
#endif
}

void main() {
  vec2 p = vW.xz, ap = abs(p);
  vec2 dpx = dFdx(p), dpy = dFdy(p);

#ifdef OUTDOOR
  // ---- paint or nothing over asphalt: the scan's grain under flat colour
  const vec2 k = vec2(1. / 1.3);
  vec4 tx = textureGrad(uMaple, p * k, dpx * k, dpy * k);
  vec3 wood = uTint * (.4 + 1.2 * tx.g);
  float seam = 0., id = .5;
  float fine = clamp(1. - max(length(dpx), length(dpy)) * 8., 0., 1.);       // ragged detail goes before it can shimmer
  float bare = fill(-max(ap.x - ${L + 2.2}, ap.y - ${W + 2.1}));         // past the paint
#ifdef ROOF
  wood = mix(wood, vec3(.17, .165, .155) * (.3 + 1.4 * tx.g), bare);      // the deck itself
#endif
#ifdef STREET
  // old blacktop: three settled cracks and the oil a car left
  float c1 = p.y + 3.4 - 1.5 * vnoise(vec2(p.x * .55, 1.)) - .16 * vnoise(vec2(p.x * 3.7, 2.));
  float c2 = p.x - 6.1 - 1.3 * vnoise(vec2(p.y * .6, 3.)) - .14 * vnoise(vec2(p.y * 4.1, 4.));
  float c3 = p.y - 4.9 + .22 * p.x - .9 * vnoise(vec2(p.x * .7, 5.)) - .12 * vnoise(vec2(p.x * 4.3, 6.));
  float crack = max(max(ln(c1, .006) * (1. - smoothstep(-3., 1., p.x)), ln(c2, .005) * smoothstep(-2., 2., p.y)),
                    ln(c3, .005) * (1. - smoothstep(1.5, 4., abs(p.x + 7.))));
  float oil = 1. - smoothstep(.5, 1.35, min(length((p - vec2(-10.5, 3.2)) / vec2(.85, .55)), length((p - vec2(12.4, -5.6)) / vec2(.5, .7)))
                                        + .7 * (vnoise(p * 2.6) - .5));
  wood *= (.9 + .2 * vnoise(p * .23)) * (1. - .55 * crack) * (1. - .34 * oil);
  // past the cage: a concrete walk with its joints, then thin grass
  float past = max(ap.x - 19.2, ap.y - 12.4), along = ap.x - 19.2 > ap.y - 12.4 ? p.y : p.x;
  vec3 walk = vec3(.21, .20, .18) * (.55 + .9 * tx.g) * (1. - .5 * ln((fract(along / 1.5) - .5) * 1.5, .009));
  vec3 grass = mix(vec3(.045, .062, .020), vec3(.11, .095, .048), smoothstep(.35, .75, vnoise(p * .8))) * (1. + .7 * (vnoise(p * 9.) - .5) * fine);
  wood = mix(wood, mix(walk, grass, step(1.9, past)), fill(-past));
#endif
#ifdef PIER
  // past the paint, the boardwalk: planks along the court, cut at odd lengths, greyed by salt and sun
  float pw = .165, row = floor(p.y / pw), r1 = h11(row), len = 2.1 + r1 * 1.4, cx = p.x / len + r1 * 13.;
  float id2 = h21(vec2(floor(cx), row));
  vec2 pk = vec2(1. / 2.4, 1. / 1.2);
  vec3 plank = textureGrad(uPlank, vec2(p.x / 2.4 + id2 * 5.7, (fract(p.y / pw) * pw + floor(id2 * 9.) * pw) * pk.y), dpx * pk, dpy * pk).rgb;
  plank = mix(vec3(dot(plank, vec3(.2126, .7152, .0722))), plank, .4) * (.8 + .45 * id2);
  float gap = max(ln((.5 - abs(fract(p.y / pw) - .5)) * pw, .004), ln((.5 - abs(fract(cx) - .5)) * len, .003));
  wood = mix(wood, plank * (1. - .85 * gap), bare);
#endif
#else
  // ---- boards: 57 mm maple strips along the court, random lengths, each cut from another part of the scan
  float bw = .0572, row = floor(p.y / bw), r1 = h11(row);
  float len = 1.15 + r1 * .95, cx = p.x / len + r1 * 37.;
  vec2 bid = vec2(floor(cx), row);
  float id = h21(bid), id2 = h21(bid.yx + 7.3);
  vec2 k = vec2(1. / 2.4, 1. / 1.2);
  vec2 guv = vec2(p.x / 2.4 + id * 7.13, (fract(p.y / bw) * bw + floor(id2 * 21.) * bw) * k.y);
  vec4 tx = textureGrad(uMaple, guv, dpx * k, dpy * k);
  vec3 wood = tx.rgb * uTint;
  // sealed maple is far paler and quieter than the scan: keep its figure, lose half its colour
  wood = mix(vec3(dot(wood, vec3(.2126, .7152, .0722))), wood, .55) * 1.45;
  wood *= .86 + id * .28;
  wood = mix(wood, wood * vec3(.86, .74, .62), smoothstep(.80, 1., id2));       // the odd dark heartwood strip
  wood = mix(wood, wood * vec3(1.07, 1.09, 1.12), (1. - smoothstep(0., .14, id2)));    // pale sapwood
  float ey = (.5 - abs(fract(p.y / bw) - .5)) * bw, ex = (.5 - abs(fract(cx) - .5)) * len;
  float seam = max(ln(ey, .0007), ln(ex, .0006) * .8);
  wood *= 1. - .55 * seam;
  float bare = 0.;
#endif

  // ---- paint: apron, keys, a shade inside the arc, centre mark, words
  float lum = dot(tx.rgb, vec3(.3, .5, .2));
  float apron = fill(-max(ap.x - ${L + .05}, ap.y - ${W + .05}));
  float key = fill(max(max(${FT_X} - ap.x, ap.x - ${L}), ap.y - ${KEY}));
  float inside = fill(min(length(vec2(ap.x - ${HX}, p.y)) - ${ARC}, max(${CORNER_X} - ap.x, ap.y - ${CORNER}))) * (1. - apron);
  vec3 col = mix(wood, wood * vec3(.91, .89, .87), inside * (1. - key));
  float painted = max(apron, key) * (1. - uPractice) * (1. - bare);
#ifdef STREET
  // only the keys were ever painted, and feet have worn that through
  painted = key * (.55 + .35 * smoothstep(.3, .7, vnoise(p * 1.7) * .6 + .4 * mix(.5, vnoise(p * 9.), fine)));
#endif
  vec3 paintCol = (apron > .5 ? uBase : uPaint) * (.88 + .24 * lum) * (1. - .2 * seam);
#ifdef PIER
  // salt, sun and feet: the asphalt's grain comes through the paint, which has bleached in drifts and worn thin
  float flaked = smoothstep(.6, .76, vnoise(p * .9) * .45 + .3 * vnoise(p * 3.1) + .25 * mix(.5, vnoise(p * 13.), fine));
  // down to the concrete, mostly out on the apron: the keys are repainted more often
  paintCol = mix(paintCol * (.84 + .3 * vnoise(p * .45)), vec3(.30, .27, .22), (apron > .5 ? .72 : .38) * flaked);
  paintCol *= (.45 + 1.1 * tx.g) * (1. - .16 * smoothstep(.55, .8, vnoise(p * 2.3)));
#endif
  col = mix(col, paintCol, painted * .96);
#ifdef PIER
  float c1 = p.x + 8.2 - 1.4 * vnoise(vec2(p.y * .6, 11.)) - .15 * vnoise(vec2(p.y * 4., 12.));
  float c2 = p.y - 5.6 - 1.2 * vnoise(vec2(p.x * .5, 13.)) - .12 * vnoise(vec2(p.x * 4.2, 14.));
  col *= 1. - .45 * max(ln(c1, .006), ln(c2, .006) * smoothstep(-4., 1., p.x)) * (1. - bare);
#endif
  if (uPractice < .5) {
    if (max(ap.x, ap.y) < 2.8) {
      vec4 m = textureGrad(uLogo, vec2(p.x / 5.6 + .5, .5 - p.y / 5.6), dpx / 5.6, dpy / 5.6);
      col = mix(col, m.rgb * (.9 + .2 * lum) * (1. - .25 * seam), m.a * .97);
    }
    vec4 wm = vec4(0);
    if (ap.x > ${L + .2} && ap.x < ${L + 1.5} && ap.y < 4.8) {
      vec2 uv = vec2(sign(p.x) * p.y / 9.6 + .5, (.5 - (ap.x - ${L + .86}) / 1.2) * .5);
      wm = textureGrad(uWords, vec2(uv.x, 1. - uv.y), dpx.yx / vec2(9.6, 2.4), dpy.yx / vec2(9.6, 2.4));
    } else if (ap.y > ${W + .36} && ap.y < ${W + 1.48} && abs(ap.x - 7.1) < 3.) {
      // letters stand with their tops away from the court, on both sidelines
      vec2 uv = vec2(p.x - sign(p.x) * 7.1, p.y - sign(p.y) * ${W + .92}) * -sign(p.y) / vec2(6., 1.125) + .5;
      float cell = (p.x < 0.) == (p.y > 0.) ? 0. : .5;
      wm = textureGrad(uWords, vec2(cell + uv.x * .5, 1. - (.5 + uv.y * .375)), dpx / vec2(12., 3.), dpy / vec2(12., 3.));
    }
    col = mix(col, wm.rgb * (.9 + .2 * lum), wm.a * .95);
  }
  if (uTrim.a > 0.) {                                                       // the cup venues' inlaid stripe
    float t = max(ln(max(ap.x - ${L}, ap.y - ${W}) - .24, .04),
                  ln(max(max(${FT_X} - ap.x, ap.x - ${L}), ap.y - ${KEY}) + .14, .025));
    col = mix(col, uTrim.rgb * (.9 + .2 * lum), t * uTrim.a);
  }
  float li = lines(p);
#ifdef STREET
  li *= .5 + .5 * smoothstep(.2, .6, vnoise(p * 2.3) * .7 + .3 * mix(.5, vnoise(p * 11.), fine));
#endif
  col = mix(col, uLine * (.93 + .12 * lum), li * .97);

  // ---- wear
  vec2 wv = textureGrad(uWear, vec2(p.x / 32. + .5, .5 - p.y / 19.), dpx / vec2(32., -19.), dpy / vec2(32., -19.)).rg;
  col *= 1. - wv.r * .62;
#ifdef OUTDOOR
  float rough = .5 + (tx.a - .5) * .3;
#else
  // the boards under each basket are buffed glossiest
  float gloss = 1. - smoothstep(2.5, 8., length(vec2(abs(p.x) - ${HX}, p.y)));
  // where the finish has dulled it has done so in blotches and drag marks, along the boards
  float dull = wv.g * (.35 + 1.3 * mix(.5, vnoise(p * vec2(2.3, 11.)) * vnoise(p * 6.1 + 5.) * 2., clamp(1. - max(length(dpx), length(dpy)) * 8., 0., 1.)));
  float rough = (.05 + dull * .11 + wv.r * .12 + seam * .2 + painted * .014 + (tx.a - .5) * .05) * (.9 - .24 * gloss);
  col = mix(col, col * .9 + .035, clamp(dull - .15, 0., 1.) * .55);                   // and reads chalky there
#endif

  // ---- light
  vec2 lm = lmLight(texture2D(uLm, p / uLmSize + .5).rg);
  float sh = getShadowMask(), pool = pooled(vW);
  vec3 light = (uCourtC * lm.x * (.52 + .48 * sh) + uHouseC * lm.y * 1.4) * pool;
  vec3 diffuse = col * light;

  // ---- clear coat
  vec3 V = normalize(cameraPosition - vW);
  vec2 wave = (vec2(vnoise(p * vec2(9., 31.)), vnoise(p * vec2(13., 37.) + 9.)) - .5) * .006
            + vec2(0., (id - .5) * .004);                          // boards never sit perfectly level
  float fade = clamp(1. - max(length(dpx), length(dpy)) * 12., 0., 1.);
#ifdef OUTDOOR
  wave *= 7.;                                             // grit scatters what a coat of lacquer would mirror
#endif
  vec3 N = normalize(vec3(wave.x * fade, 1., wave.y * fade));
  vec3 R = reflect(-V, N);
  R.y = max(R.y, .012);
  float F = .035 + .965 * pow(1. - max(dot(N, V), 0.), 5.);
  vec3 refl = vec3(0);
  if (uProbeOn > .5) {
    float lod = .5 + rough * 9.;
    float st = rough * .9;
    refl = probe(vW, normalize(R + vec3(0, st, 0)), lod + .6) * .25
         + probe(vW, R, lod) * .5
         + probe(vW, normalize(vec3(R.x, max(R.y - st, .004), R.z)), lod + .6) * .25;
    objects(vW, R, rough, refl);
#ifdef OUTDOOR
    refl += rig(vW, R, rough) * (1. - uPool);
#else
    // broken up board by board (each took the lacquer its own way), and weaker off paint than off bare wood
    refl += smear(vW, R, rough) * (.45 + 1.1 * fract(id * 7.7)) * (1. - .85 * seam) * (1. - .55 * painted)
      * (1. - .6 * clamp(dull, 0., 1.)) * (1. - uPool);
#endif
  }
#ifdef OUTDOOR
  float coat = F * .14;
#else
  float coat = F * (1. - .45 * wv.r) * (1. - .5 * seam) * (1.25 + .25 * gloss);
#endif
  vec3 c = diffuse * (1. - F) + refl * coat * (.75 + .25 * sh) * mix(1., pool * .6 + .4, uPool);
  gl_FragColor = vec4(c, 1.);
  ${OUTPUT}
}`;

export class Floor {
  // open: which of the courts out of doors this is ('roof', 'street', 'pier'), if any
  constructor(shared, look, practice, open) {
    const u = this.u = {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...shared,
      uMaple: {value: flat(200, 150, 100)}, uLm: {value: flat(190, 60, 0)},
      uLogo: {value: flat(0, 0, 0, 0)}, uWords: {value: flat(0, 0, 0, 0)},                 // until paint()
      uWear: {value: flat(0, 0, 0)}, uAds: {value: flat(20, 20, 30)}, uAdsK: {value: 1.3},
      uTint: {value: new THREE.Vector3(...look.wood)}, uLine: {value: new THREE.Color(look.line)},
      uTrim: {value: new THREE.Vector4(...new THREE.Color(look.trim ?? '#000').toArray(), look.trim ? 1 : 0)},
      uPaint: {value: new THREE.Color(look.paint)}, uBase: {value: new THREE.Color(look.apron)},
      uPad: {value: new THREE.Color(look.pad)}, uPractice: {value: practice ? 1 : 0},
      uLmSize: {value: new THREE.Vector2(36, 24)}, uPlank: {value: null},
    };
    const m = this.material = new THREE.ShaderMaterial({uniforms: u, vertexShader: vertex, fragmentShader: fragment, lights: true,
      defines: open ? {OUTDOOR: 1, [open.toUpperCase()]: 1} : {}});
    m.name = 'floor';
    // on the roof it ends at the parapet: past that is the photographed city. The day courts run on past their fences
    const size = open === 'roof' ? [38.4, 24.8] : open ? [56, 40] : [40, 27];
    const mesh = this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(...size).rotateX(-Math.PI / 2), m);
    mesh.receiveShadow = true;
    mesh.name = 'floor';
  }

  // the painted layers: canvases of megapixels, so one a block and not in the constructor
  async paint(look, next) {
    for (const [key, draw, srgb] of [['uLogo', logoCanvas, true], ['uWords', wordCanvas, true], ['uWear', wearCanvas, false]]) {
      this.u[key].value.dispose();
      this.u[key].value = canvasTexture(draw(look), srgb);
      if (!await next()) return false;
    }
    return true;
  }

  dispose() {
    for (const k of ['uLogo', 'uWords', 'uWear']) this.u[k].value.dispose();
    this.mesh.geometry.dispose(); this.material.dispose();
  }
}

// ---------------------------------------------------------------- contact under feet
// Two quads per foot: the soft shadow, and the dim smear its reflection leaves toward whoever is looking.
export function contacts(uFeet, shared) {
  const n = uFeet.value.length, g = new THREE.InstancedBufferGeometry();
  const q = new THREE.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute('position', q.attributes.position);
  const id = new Float32Array(n * 2);
  for (let i = 0; i < n * 2; i++) id[i] = i;
  g.setAttribute('aI', new THREE.InstancedBufferAttribute(id, 1));
  g.instanceCount = n * 2;
  const m = new THREE.ShaderMaterial({
    uniforms: {uFeet, uEye: shared.uEye},
    transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    vertexShader: `
      attribute float aI; uniform vec3 uFeet[${n}], uEye; varying vec2 vQ; varying float vH, vKind;
      void main() {
        int i = int(aI);
        vKind = i < ${n} ? 0. : 1.;
        vec3 f = uFeet[i < ${n} ? i : i - ${n}];
        vH = max(f.y - .03, 0.);
        vQ = position.xy;
        vec3 w = vec3(f.x, .002, f.z);
        if (vKind < .5) { float s = .72 + vH * 1.1; w.x += position.x * s; w.z += position.y * s; }
        else {
          vec2 d = normalize(uEye.xz - f.xz + 1e-4);
          float along = position.y + .5;
          w.xz += d * (along * .85) + vec2(-d.y, d.x) * position.x * (.17 + along * .16);
          w.y = .0025;
        }
        gl_Position = f.y > 1.6 ? vec4(2, 2, 2, 1) : projectionMatrix * viewMatrix * vec4(w, 1.);
      }`,
    // no tonemapping_fragment or colorspace_fragment here, on purpose: this multiplies the finished frame
    // (naming them in the source also keeps XRStage.toScreen from appending them)
    fragmentShader: `
      // colorspace_fragment left out
      varying vec2 vQ; varying float vH, vKind;
      void main() {
        float o;
        if (vKind < .5) {
          float s = .72 + vH * 1.1;
          float d2 = dot(vQ, vQ) * s * s, r = .10 + vH * .5, r2 = .27 + vH * .4;
          o = exp(-d2 / (r * r)) * .62 / (1. + vH * 6.) + exp(-d2 / (r2 * r2)) * .22 / (1. + vH * 1.5);
          o *= (1. - smoothstep(.36, .5, length(vQ)));
        } else {
          float a = vQ.y + .5;
          o = .20 * (1. - a) * (1. - a) * (1. - smoothstep(.1, .5, abs(vQ.x))) / (1. + vH * 5.);
        }
        gl_FragColor = vec4(vec3(1. - o), 1.);
      }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false; mesh.renderOrder = 1; mesh.name = 'contacts';
  return mesh;
}

// The same soft shadow for people who stay where they are: courtside seats, coaches, photographers.
// Each is [x, z, yaw, width, length, how far in front of them it sits]. A seventh number makes it the
// shadow the sun throws of somebody on their feet: yaw and length are then the shadow's own.
export function underfoot(spots) {
  const material = new THREE.ShaderMaterial({
    name: 'underfoot', transparent: true, depthWrite: false, blending: THREE.CustomBlending,
    blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    vertexShader: `
      varying vec2 vQ; varying float vTall;
      void main() { vQ = position.xz; vTall = instanceMatrix[1].y; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      // colorspace_fragment left out: this multiplies the finished frame
      varying vec2 vQ; varying float vTall;
      float limb(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)) - r; }
      void main() {
        float dark = .55 * (1. - smoothstep(.1, .5, length(vQ)));
        if (vTall > 0.) {
          vec2 p = vec2(abs(vQ.x), (vQ.y + .5) * 1.8);      // a body 1.8 tall, soft-edged, softer the further it falls
          float d = min(limb(p, vec2(.1, .04), vec2(.09, .85), .075), limb(p, vec2(.04, .95), vec2(.07, 1.36), .15));
          d = min(min(d, limb(p, vec2(.23, 1.36), vec2(.27, 1.02), .05)), limb(p, vec2(0., 1.46), vec2(0., 1.6), .1));
          float soft = .02 + .035 * p.y;
          dark = .4 * (1. - smoothstep(-soft, soft, d));
        }
        gl_FragColor = vec4(vec3(1. - dark), 1.);
      }`,
  });
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material, spots.length);
  const at = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion(), m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  spots.forEach(([x, z, yaw, width, length, ahead, tall = 0], i) => mesh.setMatrixAt(i, m.compose(
    at.set(x + Math.sin(yaw) * ahead, .003, z + Math.cos(yaw) * ahead), turn.setFromAxisAngle(up, yaw), size.set(width, tall, length))));
  mesh.renderOrder = 1; mesh.name = 'underfoot';
  return mesh;
}
