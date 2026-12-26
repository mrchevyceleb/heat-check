// A net of real cords: verlet nodes hung from the rim's twelve hooks, drawn as round strands and knots
// that are never thinner than a pixel (they fade by coverage instead, so they cannot shimmer).
import * as THREE from 'three';
import {HX, RIM_Y, RIM_R, BBX} from '../../court.js';
import {OUTPUT} from './common.js';

const N = 12, ROWS = 8, TOP = RIM_Y - .026, LEN = .41, STEP = 1 / 240;
const size = new THREE.Vector2();

export function netMaterial(shared) {
  const m = new THREE.ShaderMaterial({
    name: 'net', alphaToCoverage: true,
    uniforms: {uCourtC: shared.uCourtC, uHouseC: shared.uHouseC, uRes: {value: 1800}},
    vertexShader: `
      attribute vec3 aA, aB; attribute float aR;
      uniform float uRes;
      varying vec3 vN; varying float vCov, vTwist;
      void main() {
        vec3 d = aB - aA; float len = max(length(d), 1e-5); d /= len;
        vec3 u = normalize(cross(d, abs(d.y) < .9 ? vec3(0, 1, 0) : vec3(1, 0, 0))), v = cross(d, u);
        vec3 c = mix(aA, aB, position.y);
        float px = 2. / (projectionMatrix[1][1] * uRes) * length(cameraPosition - c);
        float r = max(aR, px * .65);
        vCov = aR / r;
        vN = u * position.x + v * position.z;
        vTwist = position.y * len * 260. + atan(position.z, position.x);
        gl_Position = projectionMatrix * viewMatrix * vec4(c + vN * r, 1.);
      }`,
    fragmentShader: `
      uniform vec3 uCourtC, uHouseC;
      varying vec3 vN; varying float vCov, vTwist;
      void main() {
        float key = .42 + .58 * max(dot(normalize(vN), normalize(vec3(.1, 1., .35))), 0.);
        float braid = 1. - .22 * smoothstep(.2, 1., sin(vTwist * 3.)) * step(.9, vCov);
        gl_FragColor = vec4(vec3(.82, .81, .77) * braid * (uCourtC * key * .72 + uHouseC), clamp(vCov * 1.15, .3, 1.));
        ${OUTPUT}
      }`,
  });
  return m;
}

export class Net {
  constructor(parent, s, material) {
    this.s = s;
    const n = N * ROWS;
    this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.rest = new Float32Array(n * 3);
    for (let r = 0; r < ROWS; r++) for (let i = 0; i < N; i++) {
      const t = r / (ROWS - 1), rad = (RIM_R + .006) * (1 - .40 * t ** .75), a = (i + .5 + (r % 2) * .5) / N * Math.PI * 2;
      this.rest.set([s * HX + Math.cos(a) * rad, TOP - LEN * t, Math.sin(a) * rad], (r * N + i) * 3);
    }
    this.p.set(this.rest); this.o.set(this.rest);
    const id = (r, i) => r * N + ((i % N) + N) % N;
    const cord = [], ring = [];                       // [a, b, rest length]
    const link = (list, a, b, slack) => {
      const q = this.rest;
      list.push(a, b, Math.hypot(q[a * 3] - q[b * 3], q[a * 3 + 1] - q[b * 3 + 1], q[a * 3 + 2] - q[b * 3 + 2]) * slack);
    };
    for (let r = 0; r < ROWS - 1; r++) for (let i = 0; i < N; i++) {
      link(cord, id(r, i), id(r + 1, i - 1 + r % 2), 1.02);
      link(cord, id(r, i), id(r + 1, i + r % 2), 1.02);
    }
    for (let r = 1; r < ROWS; r++) for (let i = 0; i < N; i++) link(ring, id(r, i), id(r, i + 1), 1);
    this.cord = cord; this.ring = ring;

    // what is drawn: every cord, the bottom loop, and a knot at each crossing
    const seg = [];
    for (let k = 0; k < cord.length; k += 3) seg.push(cord[k], cord[k + 1], .0026, 0);
    for (let i = 0; i < N; i++) seg.push(id(ROWS - 1, i), id(ROWS - 1, i + 1), .0026, 0);
    for (let r = 1; r < ROWS; r++) for (let i = 0; i < N; i++) seg.push(id(r, i), id(r, i), .0048, .0055);
    this.seg = seg;
    const count = seg.length / 4, tube = new THREE.CylinderGeometry(1, 1, 1, 5, 1, true).translate(0, .5, 0);
    const g = this.geo = new THREE.InstancedBufferGeometry();
    g.index = tube.index; g.setAttribute('position', tube.attributes.position);
    this.aA = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aB = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aA', this.aA); g.setAttribute('aB', this.aB);
    g.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from({length: count}, (_, i) => seg[i * 4 + 2]), 1));
    g.instanceCount = count;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(s * HX, TOP - LEN / 2, 0), .6);
    const mesh = this.mesh = new THREE.Mesh(g, material);
    mesh.name = 'net';
    mesh.onBeforeRender = (renderer, scene, camera) => {
      const rt = renderer.getRenderTarget();
      material.uniforms.uRes.value = camera.viewport?.w ?? rt?.height ?? renderer.getDrawingBufferSize(size).y;
    };
    parent.add(mesh);
    this.awake = 1; this.flexed = 0;
    this.write();
  }

  // the ball passing through: shove nodes out of its sphere and drag them along
  push(x, y, z, vx, vy, vz, r) {
    const p = this.p, o = this.o, reach = r + .008;
    if (Math.abs(x - this.s * HX) > .6 || y > RIM_Y + .1 || y < TOP - LEN - reach || Math.abs(z) > .6) return false;
    let hit = false;
    for (let k = N * 3; k < p.length; k += 3) {
      const dx = p[k] - x, dy = p[k + 1] - y, dz = p[k + 2] - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d >= reach) continue;
      const f = (reach - d) / (d || 1e-4);
      p[k] += dx * f; p[k + 1] += dy * f * .4; p[k + 2] += dz * f;
      o[k] = p[k] - vx * .0040; o[k + 1] = p[k + 1] - vy * .0028; o[k + 2] = p[k + 2] - vz * .0040;
      hit = true;
    }
    if (hit) this.awake = 3;
    return hit;
  }

  kick(vx, vy, vz) {
    this.awake = 3;
    for (let k = N * 3; k < this.p.length; k += 3) {
      const t = (TOP - this.rest[k + 1]) / LEN;
      this.o[k] -= vx * t * .01; this.o[k + 1] -= vy * t * .01; this.o[k + 2] -= vz * t * .01;
    }
  }

  update(dt, flex = 0) {
    if (this.awake <= 0 && Math.abs(flex - this.flexed) < 1e-4) return;
    this.awake -= dt; this.flexed = flex;
    const p = this.p, o = this.o, q = this.rest;
    const steps = Math.min(4, Math.max(1, Math.round(dt / STEP)));
    for (let s = 0; s < steps; s++) {
      for (let k = 0; k < N * 3; k += 3) p[k + 1] = q[k + 1] - Math.max(0, BBX - Math.abs(q[k])) * flex;   // the hooks ride the rim
      for (let k = N * 3; k < p.length; k += 3) {
        const x = p[k], y = p[k + 1], z = p[k + 2];
        p[k] += (x - o[k]) * .988 + (q[k] - x) * .0016;
        p[k + 1] += (y - o[k + 1]) * .988 - 9.8 * STEP * STEP;
        p[k + 2] += (z - o[k + 2]) * .988 + (q[k + 2] - z) * .0016;
        o[k] = x; o[k + 1] = y; o[k + 2] = z;
      }
      for (let it = 0; it < 3; it++) {
        this.satisfy(this.cord, 1);
        this.satisfy(this.ring, .12);
      }
    }
    this.write();
  }

  satisfy(list, k) {
    const p = this.p;
    for (let j = 0; j < list.length; j += 3) {
      const a = list[j] * 3, b = list[j + 1] * 3, l = list[j + 2];
      const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-5;
      if (k === 1 && d < l) continue;                  // cords pull, they never push
      const freeA = a >= N * 3, freeB = b >= N * 3, f = (d - l) / d * k * (freeA && freeB ? .5 : 1);
      if (freeA) { p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f; }
      if (freeB) { p[b] -= dx * f; p[b + 1] -= dy * f; p[b + 2] -= dz * f; }
    }
  }

  write() {
    const seg = this.seg, p = this.p, A = this.aA.array, B = this.aB.array;
    for (let i = 0, j = 0; i < seg.length; i += 4, j += 3) {
      const a = seg[i] * 3, b = seg[i + 1] * 3, lift = seg[i + 3];
      A[j] = p[a]; A[j + 1] = p[a + 1] - lift; A[j + 2] = p[a + 2];
      B[j] = p[b]; B[j + 1] = p[b + 1] + lift; B[j + 2] = p[b + 2];
    }
    this.aA.needsUpdate = this.aB.needsUpdate = true;
  }

  dispose() { this.geo.dispose(); }
}
