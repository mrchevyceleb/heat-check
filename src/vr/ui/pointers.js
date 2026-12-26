// What the UI needs from each hand: an aim ray, a poking tip, a trigger/pinch, a stick and a back button,
// all in court space. The contract's tracker gives palm poses, so these come straight from the XR frame.
import * as THREE from 'three';
import { C } from './theme.js';

const newPointer = (i) => ({
  i, on: false, hand: false, o: new THREE.Vector3(), d: new THREE.Vector3(), tip: new THREE.Vector3(),
  down: false, pressed: false, released: false, stickX: 0, stickY: 0, back: false, backPressed: false,
  near: false, hit: false, point: new THREE.Vector3(),
});
const q = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), cam = new THREE.Vector3();

export class Pointers {
  constructor(app) {
    this.app = app; this.p = [newPointer(0), newPointer(1)];
    this.mesh = cursorMesh(); app.scene.add(this.mesh);
  }
  update() {
    const xr = this.app.renderer.xr, session = xr.getSession(), frame = session && xr.getFrame(), ref = frame && xr.getReferenceSpace();
    for (const p of this.p) { p.on = false; p.pressed = p.released = p.backPressed = false; }
    if (this.app.tracker?.pilot) {
      for (const h of this.app.tracker.hand) {
        if (!h.on) continue;
        const p = this.p[h.i], v = h.trig, was = p.down, back = !!h.now.b;
        p.on = true; p.hand = false; p.o.copy(h.p); p.d.copy(h.f); p.tip.copy(h.p);
        p.down = was ? v > .35 : v > .65; p.pressed = p.down && !was; p.released = !p.down && was;
        p.stickX = h.stick.x; p.stickY = h.stick.y; p.backPressed = back && !p.back; p.back = back;
      }
      for (const p of this.p) if (!p.on && p.down) { p.down = false; p.released = true; }
      return;
    }
    if (ref) {
      const rig = this.app.rig; rig.updateWorldMatrix(true, false);
      const sources = session.inputSources;
      for (let k = 0; k < sources.length; k++) {
        const s = sources[k], i = s.handedness === 'left' ? 0 : s.handedness === 'right' ? 1 : -1;
        const pose = i >= 0 && frame.getPose(s.targetRaySpace, ref);
        if (!pose) continue;
        const p = this.p[i], t = pose.transform, o = t.orientation;
        p.on = true; p.hand = !!s.hand;
        p.o.set(t.position.x, t.position.y, t.position.z).applyMatrix4(rig.matrixWorld);
        q.set(o.x, o.y, o.z, o.w); p.d.set(0, 0, -1).applyQuaternion(q).transformDirection(rig.matrixWorld);
        const joint = s.hand && frame.getJointPose(s.hand.get('index-finger-tip'), ref);
        if (joint) { const j = joint.transform.position; p.tip.set(j.x, j.y, j.z).applyMatrix4(rig.matrixWorld); } else p.tip.copy(p.o);
        const pad = s.gamepad, v = pad?.buttons[0]?.value ?? 0, was = p.down;
        p.down = was ? v > .35 : v > .65; p.pressed = p.down && !was; p.released = !p.down && was;
        p.stickX = pad?.axes[2] ?? 0; p.stickY = pad?.axes[3] ?? 0;
        const back = !p.hand && !!pad?.buttons[5]?.pressed; // B / Y
        p.backPressed = back && !p.back; p.back = back;
      }
    }
    for (const p of this.p) if (!p.on && p.down) { p.down = false; p.released = true; }
  }
  pulse(i, strength, ms) { this.app.tracker?.hand[i].pulse(strength, ms); }

  // Rays and dots share one draw call. In play (onlyHits) a ray shows only while it points at your wrist.
  draw(show, onlyHits) {
    this.mesh.visible = show; if (!show) return;
    const pos = this.mesh.geometry.attributes.position, al = this.mesh.geometry.attributes.alpha;
    this.app.camera.getWorldPosition(cam);
    for (const p of this.p) {
      const base = p.i * 12, ray = p.on && !p.near && (p.hit || !onlyHits);
      // ray: a camera-facing ribbon that fades at both ends
      const len = p.hit ? p.point.distanceTo(p.o) : .35;
      a.copy(p.o).addScaledVector(p.d, .03); b.copy(p.o).addScaledVector(p.d, Math.max(.04, len - .006));
      side.copy(cam).sub(a).cross(p.d).normalize().multiplyScalar(.0017);
      pos.setXYZ(base, a.x - side.x, a.y - side.y, a.z - side.z); pos.setXYZ(base + 1, a.x + side.x, a.y + side.y, a.z + side.z);
      pos.setXYZ(base + 2, b.x - side.x, b.y - side.y, b.z - side.z); pos.setXYZ(base + 3, b.x + side.x, b.y + side.y, b.z + side.z);
      const near = ray ? (p.hit ? .15 : .55) : 0, far = ray ? (p.hit ? .85 : 0) : 0;
      al.setX(base, near); al.setX(base + 1, near); al.setX(base + 2, far); al.setX(base + 3, far);
      this.dot(pos, al, base + 4, p.point, ray && p.hit ? (p.down ? .008 : .012) : 0, p.down ? .95 : .8);
      this.dot(pos, al, base + 8, p.tip, p.on && p.near ? .006 : 0, .75);
    }
    pos.needsUpdate = al.needsUpdate = true;
  }
  dot(pos, al, base, at, r, alpha) {
    const e = this.app.camera.matrixWorld.elements;
    side.set(e[0], e[1], e[2]).multiplyScalar(r); up.set(e[4], e[5], e[6]).multiplyScalar(r);
    for (let k = 0; k < 4; k++) {
      const x = k & 1 ? 1 : -1, y = k & 2 ? 1 : -1;
      pos.setXYZ(base + k, at.x + side.x * x + up.x * y, at.y + side.y * x + up.y * y, at.z + side.z * x + up.z * y);
      al.setX(base + k, r > 0 ? alpha : 0);
    }
  }
}

function cursorMesh() {
  const g = new THREE.BufferGeometry(), n = 24, uv = new Float32Array(n * 3), index = [];
  for (let quad = 0; quad < 6; quad++) {
    const base = quad * 4, round = quad % 3 ? 1 : 0;
    for (let k = 0; k < 4; k++) uv.set([k & 1, k >> 1, round], (base + k) * 3);
    index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
  }
  g.setIndex(index);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('alpha', new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('shape', new THREE.BufferAttribute(uv, 3));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,   // as the menus it points at
    uniforms: { uColor: { value: new THREE.Color(C.paper) }, uRim: { value: new THREE.Color(C.hot) } },
    vertexShader: `attribute float alpha; attribute vec3 shape; varying float vA; varying vec3 vS;
      void main(){ vA = alpha; vS = shape; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform vec3 uColor, uRim; varying float vA; varying vec3 vS;
      void main(){
        vec3 c = uColor; float a = vA;
        if (vS.z > .5) { float d = length(vS.xy - .5) * 2., w = fwidth(d); a *= 1. - smoothstep(1. - w, 1., d); c = mix(uColor, uRim, smoothstep(.55 - w, .55 + w, d)); }
        if (a < .01) discard;
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 30; m.visible = false;
  return m;
}
