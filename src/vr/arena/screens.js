// Everything that glows: the centre-hung board, the LED boards and ribbon (one mesh, one atlas) and the
// banners. The art is the flat game's (src/arena.js).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {L, W} from '../../court.js';
import {cv} from '../../kit.js';
import {ledTex, drawScores} from '../../arena.js';
import {OUTPUT} from './common.js';
import {DIGITS} from './digits.js';

const PER = 19;                       // metres of LED wall that one width of the atlas covers

// row A (top half) is the table and baselines, row B the far side and the ribbon
function atlas(look) {
  const c = cv(4096, 192), g = c.getContext('2d');
  look.led.forEach((items, i) => { const t = ledTex(4096, 96, items); g.drawImage(t.image, 0, i * 96); t.dispose(); });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping;
  return t;
}

// a flat strip through points [x, z] from y0 to y1, its u running `u(i)` and its v inside one atlas row
function strip(points, y0, y1, u, row) {
  const pos = [], uv = [], idx = [];
  points.forEach(([x, z], i) => {
    pos.push(x, y0, z, x, y1, z);
    uv.push(u(i), row ? .004 : .504, u(i), row ? .496 : .996);
    if (i) { const k = i * 2 - 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

const ledMaterial = (map, shared, gain) => new THREE.ShaderMaterial({
  name: 'led', side: THREE.DoubleSide, uniforms: {map: {value: map}, uT: shared.uT, uK: gain},
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `
    uniform sampler2D map; uniform float uT, uK; varying vec2 vUv;
    void main() {
      float scroll = floor(uT / 7.) * .25 + smoothstep(6.2, 7., mod(uT, 7.)) * .25;
      vec3 c = texture2D(map, vUv + vec2(scroll, 0.)).rgb;
      vec2 d = vUv * vec2(${PER}., 1.44) / .012;                       // diodes on a 12 mm pitch
      float near = clamp(1.6 - max(fwidth(d.x), fwidth(d.y)) * 1.6, 0., 1.);
      c *= mix(1., .45 + 1.25 * (1. - smoothstep(.15, .55, length(fract(d) - .5))), near);
      gl_FragColor = vec4(c * uK, 1.);
      ${OUTPUT}
    }`,
});

export class Screens {
  constructor(shared, root, home, away, {kind, look, digits}) {
    this.shared = shared; this.home = home; this.away = away; this.kind = kind; this.look = look;
    const gym = kind === 'gym', hall = kind === 'hall', open = this.open = kind === 'roof' || kind === 'street' || kind === 'pier';
    this.gain = {value: 1.35};
    this.jg = new THREE.Group(); root.add(this.jg);
    this.feed = {value: null};
    this.jc = cv(1024, 576);
    this.jt = new THREE.CanvasTexture(this.jc);
    this.jt.colorSpace = THREE.SRGBColorSpace; this.jt.anisotropy = 8;
    this.group = new THREE.Group(); root.add(this.group);
    const time = this.time = digits.line(512, 576 * .765 + 76, 84, 800);      // where drawScores puts the game clock
    this.painted = '';

    const screen = new THREE.ShaderMaterial({
      name: 'jumbo', uniforms: {map: {value: this.jt}, uFeed: this.feed, uK: {value: 1}, uDigits: {value: digits.texture}, uTime: time.at,
        uTimeC: {value: new THREE.Color('#ffc23d')}},
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `
        uniform sampler2D map, uFeed; uniform float uK; uniform vec2 uTime[5]; uniform vec3 uTimeC; varying vec2 vUv;
        ${DIGITS}
        void main() {
          vec4 t = texture2D(map, vUv);
          vec3 live = texture2D(uFeed, vec2(vUv.x, (vUv.y - .235) / .765)).rgb;
          vec3 c = mix(min(live, vec3(1.6)) * 1.1, t.rgb * 1.25, t.a);
          c = mix(c, uTimeC * 1.25, digits(vec2(vUv.x, 1. - vUv.y) * vec2(1024., 576.), uTime, ${time.y.toFixed(2)}, ${time.px}., ${time.row}.));
          gl_FragColor = vec4(c * uK, 1.);
          ${OUTPUT}
        }`,
    });
    const dark = new THREE.MeshBasicMaterial({color: look.case});
    if (gym) {
      // one wall scoreboard, off to the side so it never sits behind the basket
      const board = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.02).rotateY(-Math.PI / 2), screen);
      board.position.set(19.42, 4.3, -6); this.jg.add(board);
    } else if (open) {
      // a scoreboard on two posts inside the fence, clear of the basket
      const board = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.52).rotateY(-Math.PI / 2), screen);
      board.position.set(19.0, 3.05, -7.9); this.jg.add(board);
      this.jg.add(new THREE.Mesh(mergeGeometries([new THREE.BoxGeometry(.08, 1.62, 2.8).translate(19.05, 3.05, -7.9),
        ...[-1, 1].map(s => new THREE.BoxGeometry(.07, 2.3, .07).translate(19.08, 1.15, -7.9 + s))]), dark));
    } else {
      this.jg.position.y = hall ? 8.6 : 11.2;
      const k = hall ? .7 : 1;
      this.jg.scale.setScalar(k);
      const side = (w, h, d, yaw) => new THREE.PlaneGeometry(w, h).rotateX(.14).translate(0, 0, d).rotateY(yaw);
      // underneath: two halves, so whoever looks up from the floor reads one the right way up facing either basket
      const under = s => new THREE.PlaneGeometry(3.9, 2.2).rotateX(Math.PI / 2).rotateY(-s * Math.PI / 2).translate(-s * 1.2, -2.17, 0);
      this.jg.add(new THREE.Mesh(mergeGeometries([side(6.6, 3.7, 2.35, 0), side(6.6, 3.7, 2.35, Math.PI),
        side(4.5, 3.7, 3.4, Math.PI / 2), side(4.5, 3.7, 3.4, -Math.PI / 2), under(1), under(-1)]), screen));
      const body = [new THREE.BoxGeometry(6.9, .35, 4.9).translate(0, 2.05, 0), new THREE.BoxGeometry(6.5, .3, 4.4).translate(0, -2, 0),
        new THREE.BoxGeometry(6.0, 3.6, 3.9)];
      const rise = hall ? 5 : 14;
      for (const [x, z] of [[2, 1.4], [-2, 1.4], [2, -1.4], [-2, -1.4]]) body.push(new THREE.CylinderGeometry(.03, .03, rise, 5).translate(x, 2.2 + rise / 2, z));
      this.jg.add(new THREE.Mesh(mergeGeometries(body), dark));
      this.ring = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.3, .85, 48, 1, true),
        new THREE.MeshBasicMaterial({side: THREE.DoubleSide, color: new THREE.Color(1.3, 1.3, 1.3)}));
      this.ring.position.y = 2.75; this.jg.add(this.ring);
    }

    // out of doors they are tied to the ball fence behind each basket; the boardwalk has only a rail
    const hang = [], far = gym ? 19.4 : open ? 19.2 : hall ? 20 : 22, high = gym ? 6.6 : open ? 2.25 : hall ? 9.2 : 16.8;
    const n = gym ? 4 : kind === 'pier' || kind === 'street' ? 0 : open ? 5 : 8;
    const [bw, bh] = open ? [.85, 1.9] : [1.7, 3.4];
    for (const s of [1, -1]) for (let i = 0; i < n; i++) {
      if (gym && s > 0) continue;
      const p = new THREE.PlaneGeometry(bw, bh), u = p.attributes.uv;
      for (let k = 0; k < 4; k++) u.setX(k, (i + u.getX(k)) / 8);
      hang.push(p.rotateY(-s * Math.PI / 2).translate(s * far, high, (i - (n - 1) / 2) * (open ? 2.4 : 2.6)));
    }
    if (!hang.length) return;
    this.banners = new THREE.Mesh(mergeGeometries(hang), new THREE.MeshBasicMaterial({color: '#666666', side: THREE.DoubleSide}));
    this.group.add(this.banners);
  }

  // the painted art, after the constructor: the LED atlas is one block, banners and names another
  async paint(next) {
    this.atlas = atlas(this.look);
    if (!await next()) return false;
    if (this.banners) {
      const banner = new THREE.CanvasTexture(this.look.banners());
      banner.colorSpace = THREE.SRGBColorSpace; banner.anisotropy = 8;
      this.banners.material.map = banner; this.banners.material.needsUpdate = true;
    }
    if (this.ring) {
      const names = ledTex(2048, 96, [this.home, this.away].map(t => [t.name.toUpperCase(), t.c[0], t.c[1], t, t.c[2]]));
      names.repeat.set(2, 1);
      this.ring.material.map = names; this.ring.material.needsUpdate = true;
    }
    return next();
  }

  // the LED boards, plus the ribbon once the bowl's own outline is known
  boards(meta) {
    if (this.kind === 'gym' || this.open) return;
    const flatU = f => pts => i => f(...pts[i]);
    const parts = [];
    const add = (pts, y0, y1, f, row) => parts.push(strip(pts, y0, y1, flatU(f)(pts), row));
    add([[4.75, W + 1.745], [-4.75, W + 1.745]], .03, .75, x => (.5 - x / 9.5) * .5, 0);            // scorer's table
    add([[-10.8, -W - 3.1], [10.8, -W - 3.1]], .05, .67, x => x / PER + .5, 1);                     // far sideline
    for (const s of [1, -1]) for (const [z0, z1] of [[-7.4, -2.8], [2.8, 7.4]])
      add(s > 0 ? [[s * (L + 3.1), z0], [s * (L + 3.1), z1]] : [[s * (L + 3.1), z1], [s * (L + 3.1), z0]], .05, .67, (x, z) => s * z / PER, 0);
    if (meta?.ribbon) {
      const q = meta.ribbon, loop = [], out = this.kind === 'hall' ? .28 : .03;   // the hall's ribbon hangs on its pilasters
      const push = (sx, sz, back) => { const a = back ? [...q].reverse() : q; for (const [x, z, nx, nz] of a) loop.push([(x - nx * out) * sx, (z - nz * out) * sz]); };
      push(1, 1, false); push(-1, 1, true); push(-1, -1, false); push(1, -1, true);
      let at = 0;
      const run = loop.map((p, i) => (at += i ? Math.hypot(p[0] - loop[i - 1][0], p[1] - loop[i - 1][1]) : 0));
      const turns = Math.round(at / (PER * 1.3));                       // whole repeats, or the art is cut where the loop closes
      parts.push(strip(loop, meta.ribbonY[0] + .10, meta.ribbonY[1] - .10, i => run[i] / at * turns, 1));
    }
    const mesh = new THREE.Mesh(mergeGeometries(parts), ledMaterial(this.atlas, this.shared, this.gain));
    mesh.name = 'led';
    this.group.add(mesh);
  }

  drawJumbo(d) {
    this.time.text = d.clock;
    const k = `${d.as}|${d.hs}|${d.q}|${d.msg}`;
    if (k === this.painted) return;
    this.painted = k;
    drawScores(this.jc, this.home, this.away, {...d, clock: ''});
    this.jt.needsUpdate = true;
  }

  update(t) { if (this.ring) this.ring.rotation.y = t * .12; }
}
