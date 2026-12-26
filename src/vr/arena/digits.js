// Ticking clocks upload nothing: one atlas of digits, painted while loading, which the screens' own shaders draw
// from. The characters and where they stand go in as uniforms.
import * as THREE from 'three';
import {cv} from '../../kit.js';
import {OUTPUT} from './common.js';

const CHARS = '0123456789:.', WEIGHTS = [800, 700], SLOTS = 5;      // '12:00' is the longest clock
const CW = 128, CH = 192, PX = 160, PAD = 16, BASE = 168;           // a cell, its font size and its baseline
const font = w => `${w} ${PX}px "Saira Extra Condensed"`;

export const DIGITS = /* glsl */`
uniform sampler2D uDigits;
// coverage at pixel p (y down) of a line \`px\` tall standing on baseline y
float digits(vec2 p, vec2 at[${SLOTS}], float y, float px, float row) {
  float k = ${PX}. / px, c = 0.;                                    // atlas texels per screen pixel
  vec2 size = vec2(${CW * CHARS.length}., ${CH * WEIGHTS.length}.), flip = vec2(k, -k) / size;
  vec2 dx = dFdx(p) * flip, dy = dFdy(p) * flip;
  float qy = (p.y - y) * k + ${BASE}.;
  for (int i = 0; i < ${SLOTS}; i++) {
    float qx = (p.x - at[i].x) * k;
    if (at[i].y < 0. || qx < 0. || qx >= ${CW}. || qy < 0. || qy >= ${CH}.) continue;
    vec2 uv = vec2(at[i].y * ${CW}. + qx, row * ${CH}. + qy) / size;
    c = max(c, textureGrad(uDigits, vec2(uv.x, 1. - uv.y), dx, dy).a);
  }
  return c;
}
`;

export class Digits {
  constructor() {
    this.canvas = cv(CW * CHARS.length, CH * WEIGHTS.length);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.anisotropy = 8;
    this.lines = [];
    this.wide = null;                                                // each glyph's advance per weight, at PX
  }

  async paint() {
    await Promise.all(WEIGHTS.map(w => document.fonts.load(font(w))));   // painted once, so the font has to be in
    const g = this.canvas.getContext('2d');
    g.fillStyle = '#fff';
    this.wide = WEIGHTS.map((w, row) => {
      g.font = font(w);
      return [...CHARS].map((c, i) => { g.fillText(c, i * CW + PAD, row * CH + BASE); return g.measureText(c).width; });
    });
    this.texture.needsUpdate = true;
  }

  // text centred on x, on baseline y, `px` tall, in the pixels of the screen it is drawn on. Set `.text`.
  line(x, y, px, weight) {
    const l = {x, y, px, row: WEIGHTS.indexOf(weight), text: '', laid: '',
      at: {value: Array.from({length: SLOTS}, () => new THREE.Vector2(0, -1))}};
    this.lines.push(l);
    return l;
  }

  // lay out the lines whose text has changed
  sync() {
    if (!this.wide) return;
    for (const l of this.lines) {
      if (l.text === l.laid) continue;
      l.laid = l.text;
      const wide = this.wide[l.row], k = l.px / PX;
      let pen = l.x;
      for (let i = 0; i < l.text.length; i++) pen -= (wide[CHARS.indexOf(l.text[i])] ?? 0) * k / 2;
      for (let i = 0; i < SLOTS; i++) {
        const c = i < l.text.length ? CHARS.indexOf(l.text[i]) : -1;
        l.at.value[i].set(pen - PAD * k, c);
        if (c >= 0) pen += wide[c] * k;
      }
    }
  }
}

// the face of a shot clock: the game clock over the shot clock, laid out as the flat game's drawClock paints it
export function clockFace(digits) {
  const game = digits.line(128, 58, 62, 700), shot = digits.line(128, 180, 142, 800);
  const material = new THREE.ShaderMaterial({
    name: 'clock',
    uniforms: {uDigits: {value: digits.texture}, uGame: game.at, uShot: shot.at, uBack: {value: new THREE.Color('#060607')},
      uGameC: {value: new THREE.Color('#ffb01e')}, uShotC: {value: new THREE.Color('#ff2a1c')}},
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `
      uniform vec2 uGame[${SLOTS}], uShot[${SLOTS}];
      uniform vec3 uBack, uGameC, uShotC;
      varying vec2 vUv;
      ${DIGITS}
      void main() {
        vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(256., 192.);
        vec3 c = mix(uBack, uGameC, digits(p, uGame, ${game.y}., ${game.px}., ${game.row}.));
        c = mix(c, uShotC, digits(p, uShot, ${shot.y}., ${shot.px}., ${shot.row}.));
        gl_FragColor = vec4(c * 1.6, 1.);
        ${OUTPUT}
      }`,
  });
  return {material, game, shot};
}
