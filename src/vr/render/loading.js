// What the headset shows while something is built: the menus (the loading card carries the progress bar) and the floor
// under your feet. The stage draws nothing else meanwhile, so no frame meets anything half built.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { C } from '../ui/theme.js';

// flat on the floor, its colour and strength in the vertices so that several rings can be one draw
function ring(r, color, opacity) {
  const g = new THREE.RingGeometry(r - .03, r, 96).rotateX(-Math.PI / 2), c = new THREE.Color(color);
  return g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [c.r, c.g, c.b, opacity]).flat(), 4));
}

export class LoadScreen {
  constructor(app) {
    this.app = app; this.done = 0; this.t = 0;
    const group = this.group = new THREE.Group();
    const floor = geo => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
      m.position.y = .003; group.add(m); return m;
    };
    this.pulse = floor(ring(1.1, C.amber, 1));
    floor(mergeGeometries([ring(3, C.hot, .55), ring(6, C.hot, .35)]));
    group.visible = false;
    app.scene.add(group);
    this.keep = new Set([app.rig, app.ui.root, app.ui.pointers.mesh, group]);
  }

  // what the stage is to hold everything else back for, or null
  frame(dt) {
    const app = this.app, on = app.loading > 0;
    this.group.visible = on;
    if (!on) { this.done = 0; return null; }
    this.done += (app.loadP - this.done) * Math.min(1, dt * 8);
    this.group.position.set(app.rig.position.x, 0, app.rig.position.z);
    this.pulse.material.opacity = .6 + .3 * Math.sin((this.t += dt) * 3);
    return this.keep;
  }
}
