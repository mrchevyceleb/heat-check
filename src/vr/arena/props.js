// Furniture and dressing: chairs, the scorer's table, cameras, the finals trophy, the practice gym's ball
// rack. Chairs, table and cameras are Blender's (props.glb).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {L, W, BR} from '../../court.js';
import {bake, glbParts} from './common.js';

// material id rides in the vertex colour's alpha, as in arena.py
export function propMaterial(shared, padHex) {
  const m = new THREE.MeshStandardMaterial();
  m.onBeforeCompile = q => {
    q.uniforms.uPadC = {value: new THREE.Color(padHex)};
    q.uniforms.uPool = shared.uPool;
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aTint;\nvarying vec4 vTint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTint = aTint;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uPadC;\nuniform float uPool;\nvarying vec4 vTint;')
      .replace('#include <color_fragment>', `
  int id = int(vTint.a * 16. + .5);
  diffuseColor.rgb = (id == 9 ? uPadC : vTint.rgb) * mix(1., .14, uPool);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = id == 5 ? .34 : id == 9 || id == 3 ? .48 : .72;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = id == 5 ? .65 : 0.;')
      .replace('#include <emissivemap_fragment>', 'if (id == 12) totalEmissiveRadiance = vTint.rgb * 2.4;');
  };
  return m;
}

export function propGeometries(glb) {
  const out = {};
  for (const {name, mesh} of glbParts(glb)) {
    const g = bake(mesh);
    g.setAttribute('aTint', g.attributes.color);
    g.deleteAttribute('color');
    out[name] = g;
  }
  return out;
}

function instances(g, material, places, name) {
  const mesh = new THREE.InstancedMesh(g, material, places.length);
  const o = new THREE.Object3D();
  places.forEach(([x, y, z, yaw, tall = 1], i) => {
    o.position.set(x, y, z); o.rotation.y = yaw; o.scale.y = tall; o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.computeBoundingSphere();
  mesh.receiveShadow = true; mesh.name = name;
  return mesh;
}

// the whole chair within reach of the eye, a 40-triangle one beyond; returns the sorter
function chairs(root, parts, material, places) {
  const near = instances(parts.chair, material, places, 'chairs'), far = instances(parts.chair_lo, material, places, 'chairs-far');
  const matrices = places.map((_, i) => far.instanceMatrix.array.slice(i * 16, i * 16 + 16));
  root.add(near, far);
  const sort = eye => {
    let n = 0, f = 0;
    for (let i = 0; i < places.length; i++) {
      const dx = places[i][0] - eye.x, dz = places[i][2] - eye.z;
      if (dx * dx + dz * dz < 36) near.instanceMatrix.array.set(matrices[i], n++ * 16);
      else far.instanceMatrix.array.set(matrices[i], f++ * 16);
    }
    near.count = n; far.count = f;
    near.instanceMatrix.needsUpdate = far.instanceMatrix.needsUpdate = true;
  };
  sort({x: 0, z: 0});
  return sort;
}

export function placeProps(root, parts, shared, padHex, meta, {gym, photographers}) {
  // one material for the instanced meshes and one for the plain: shared, three looks the program up again at every switch
  const many = propMaterial(shared, padHex), one = propMaterial(shared, padHex);
  // the chairs people from the crowd sit on are a real seat's height (.45); the benches keep the players' .51
  const sort = chairs(root, parts, many, meta.chairs.filter(c => !gym || c[3] === 0).map(([x, z, yaw, k]) => [x, 0, z, yaw, k ? .89 : 1]));
  if (gym) return sort;
  root.add(new THREE.Mesh(parts.table, one));
  const tripods = [[L + .9, -(W + 1.3)], [-(L + .9), -(W + 1.3)], [L + 2.1, 6.9], [-(L + 2.1), 6.9], [L + 2.1, -6.9], [-(L + 2.1), -6.9]]
    .map(([x, z]) => [x, 0, z, Math.atan2(-x, -z)]);
  root.add(instances(parts.camera, many, tripods, 'cameras'));
  // held at the eye of each kneeling photographer
  const held = photographers.map(p => [p.x + Math.sin(p.yaw) * .34 * p.scale, 1.06 * p.scale, p.z + Math.cos(p.yaw) * .34 * p.scale, p.yaw]);
  if (held.length) root.add(instances(parts.handcam, many, held, 'handcams'));
  return sort;
}

// our own trophy: a gold ball held up by three twisting flames
export function trophy() {
  const gold = new THREE.MeshStandardMaterial({color: '#e8bb55', roughness: .22, metalness: 1, envMapIntensity: 1.6});
  const black = new THREE.MeshStandardMaterial({color: '#0b0b0d', roughness: .3});
  const parts = [new THREE.CylinderGeometry(.14, .17, .06, 32).translate(0, 1.03, 0), new THREE.SphereGeometry(.13, 32, 24).translate(0, 1.55, 0)];
  for (let k = 0; k < 3; k++) {
    const points = Array.from({length: 12}, (_, i) => {
      const t = i / 11, a = k * 2.094 + t * 2.6, r = .10 - .065 * Math.sin(t * Math.PI) + .05 * t * t;
      return new THREE.Vector3(Math.cos(a) * r, 1.05 + t * .43, Math.sin(a) * r);
    });
    parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, .024, 8));
  }
  for (const rx of [0, Math.PI / 2]) parts.push(new THREE.TorusGeometry(.131, .003, 6, 40).rotateX(rx).translate(0, 1.55, 0));
  const g = new THREE.Group();
  const cup = new THREE.Mesh(mergeGeometries(parts.map(p => p.toNonIndexed())), gold);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(.46, 1.0, .46).translate(0, .5, 0), black);
  g.add(cup, plinth);
  g.position.set(0, 0, -(W + .95));
  g.name = 'trophy';
  return g;
}

// a wheeled rack of game balls; `ball` is the THREE.LOD from makeBall
export function ballRack(root, ball) {
  const steel = new THREE.MeshStandardMaterial({color: '#4a4f59', roughness: .35, metalness: .8});
  const x = 7.2, z = -(W + .85), tubes = [];
  const bar = (w, h, d, px, py, pz) => tubes.push(new THREE.BoxGeometry(w, h, d).translate(px, py, pz));
  for (const y of [.55, .98]) for (const dz of [-.09, .09]) bar(1.16, .025, .025, 0, y, dz);
  for (const dx of [-.57, .57]) for (const dz of [-.16, .16]) bar(.03, 1.0, .03, dx, .54, dz);
  for (const dx of [-.57, .57]) bar(.03, .03, .35, dx, .12, 0);
  const rack = new THREE.Mesh(mergeGeometries(tubes), steel);
  rack.position.set(x, 0, z); rack.name = 'rack';
  const far = ball.levels[1].object;
  const leather = far.material.clone();                       // its own, as above; clone() leaves the shader patch behind
  leather.onBeforeCompile = far.material.onBeforeCompile;
  const balls = new THREE.InstancedMesh(far.geometry, leather, 8);
  const o = new THREE.Object3D();
  for (let i = 0; i < 8; i++) {
    o.position.set(x - .39 + (i % 4) * .26, (i < 4 ? .55 : .98) + BR * .86, z);
    o.rotation.set(i * 2.1, i * 1.3, i * .7); o.updateMatrix();
    balls.setMatrixAt(i, o.matrix);
  }
  balls.computeBoundingSphere();
  root.add(rack, balls);
}
