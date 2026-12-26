// The locker room the creator stands your player in. Walls and lockers carry their light in vertex colour and
// paint (no new lights, so no shader is rebuilt); only the floor takes the figure's real shadow.
// Local space: you at the origin looking down -z, floor at y 0.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { jerseyCanvas, tex } from '../../kit.js';
import { rng } from '../../math.js';

const W = 3, FRONT = 2.6, BACK = -4, H = 3.1;

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
const speckle = (g, w, h, n, a, seed) => {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${a * R()})`; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
};
const wood = () => canvas(512, 512, (g, w, h) => {
  const R = rng(11);
  g.fillStyle = '#6a4228'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) {
    const x = R() * w, k = R();
    g.strokeStyle = k < .5 ? `rgba(38,20,10,${.06 + R() * .22})` : `rgba(190,128,78,${.04 + R() * .13})`;
    g.lineWidth = .6 + R() * R() * 5; g.beginPath(); g.moveTo(x, -20);
    g.bezierCurveTo(x + (R() - .5) * 18, h * .33, x + (R() - .5) * 18, h * .66, x + (R() - .5) * 14, h + 20); g.stroke();
  }
});
const plaster = () => canvas(512, 512, (g, w, h) => { g.fillStyle = '#262a31'; g.fillRect(0, 0, w, h); speckle(g, w, h, 9000, .09, 5); });
const carpet = () => canvas(512, 512, (g, w, h) => { g.fillStyle = '#23252b'; g.fillRect(0, 0, w, h); speckle(g, w, h, 26000, .22, 9); });

// vertex colour as baked light: brighter up under the strips, dim in corners and toward the floor
function lit(geo, k) {
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.fill(k(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)), i * 3, i * 3 + 3);
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return geo;
}
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d, 1, Math.max(1, Math.round(h * 4)), 1).translate(x, y, z);
const plane = (w, h, x, y, z) => new THREE.PlaneGeometry(w, h, 1, 8).translate(x, y, z);

export function buildRoom(team) {
  const g = new THREE.Group(), owned = [];
  const mesh = (geo, mat, shadow) => { const m = new THREE.Mesh(geo, mat); m.receiveShadow = !!shadow; g.add(m); owned.push(geo, mat, mat.map); return m; };
  const wd = [], glow = [], trim = [], jerseys = [];
  // a locker: built facing +z with its back on z 0, then stood against a wall
  const locker = (x, z, turn, own) => {
    const at = new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0, z);
    const put = (list, geo, k) => { if (k) lit(geo, k); list.push(geo.applyMatrix4(at)); };
    const high = y => .35 + .65 * THREE.MathUtils.smoothstep(y, .4, 2.2);
    put(wd, plane(.86, 1.75, 0, 1.38, .02), (x, y) => (.22 + .55 * Math.max(0, y - 1.1)) * (1 - .5 * Math.abs(x)) * (own ? 1.35 : 1));
    for (const s of [-1, 1]) put(wd, box(.035, 2.3, .55, s * .4475, 1.15, .275), (x, y, z, nx, ny, nz) => high(y) * (nz > .5 ? 1.05 : .55));
    put(wd, box(.86, .035, .5, 0, 1.93, .25), (x, y, z, nx, ny) => ny < -.5 ? 1.1 : .55);
    put(wd, box(.93, .16, .58, 0, 2.32, .29), (x, y, z, nx, ny, nz) => nz > .5 ? .8 : .35);
    put(wd, box(.86, .40, .50, 0, .20, .25), (x, y, z, nx, ny, nz) => nz > .5 ? .25 + y : .2);
    put(wd, box(.90, .06, .46, 0, .47, .52), (x, y, z, nx, ny) => ny > .5 ? .95 : .4);
    put(glow, box(.78, .012, .02, 0, 2.235, .50));
    put(trim, box(.93, .018, .012, 0, 2.245, .586));
    put(jerseys, plane(.52, .70, 0, 1.47, own ? .27 : .2));
    jerseys[jerseys.length - 1].userData.own = own;
  };
  for (let i = -2; i <= 2; i++) locker(i * .93, BACK, 0, i === 0);
  for (let i = 0; i < 4; i++) { locker(-W, BACK + 1.1 + i * .93, Math.PI / 2); locker(W, BACK + 1.1 + i * .93, -Math.PI / 2); }

  const basic = (o) => new THREE.MeshBasicMaterial(o);
  const woodT = tex(wood(), true, true);
  mesh(mergeGeometries(wd), basic({ map: woodT, vertexColors: true }));
  mesh(mergeGeometries(glow), basic({ color: new THREE.Color(5.2, 3.9, 2.5) }));
  mesh(mergeGeometries(trim), basic({ color: team.c[0] }));

  const wall = (w, x, z, turn) => lit(plane(w, H, 0, H / 2, 0), (x, y) => .28 + .9 * THREE.MathUtils.smoothstep(y, 1.7, 2.75) * (1 - .45 * THREE.MathUtils.smoothstep(y, 2.75, H))).rotateY(turn).translate(x, 0, z);
  const wallT = tex(plaster(), true, true); wallT.repeat.set(3, 2);
  mesh(mergeGeometries([wall(2 * W, 0, BACK - .01, 0), wall(2 * W, 0, FRONT, Math.PI), wall(FRONT - BACK, -W - .01, (FRONT + BACK) / 2, Math.PI / 2), wall(FRONT - BACK, W + .01, (FRONT + BACK) / 2, -Math.PI / 2)]), basic({ map: wallT, vertexColors: true }));
  mesh(new THREE.PlaneGeometry(2 * W, FRONT - BACK).rotateX(Math.PI / 2).translate(0, H, (FRONT + BACK) / 2), basic({ color: '#0d0f13' }));
  mesh(mergeGeometries([-2.4, -.6, 1.2].map(z => new THREE.PlaneGeometry(1.5, .28).rotateX(Math.PI / 2).translate(0, H - .005, z))), basic({ color: new THREE.Color(1.05, 1.1, 1.25) }));
  // louvres, so a lamp reads as a lamp and not as a hole in the ceiling
  mesh(mergeGeometries([-2.4, -.6, 1.2].flatMap(z => [-.5, -.25, 0, .25, .5].map(x => new THREE.PlaneGeometry(.014, .28).rotateX(Math.PI / 2).translate(x, H - .008, z)))), basic({ color: '#23262d' }));

  const floorT = tex(carpet(), true, true); floorT.repeat.set(5, 5);
  mesh(new THREE.PlaneGeometry(2 * W, FRONT - BACK).rotateX(-Math.PI / 2).translate(0, .002, (FRONT + BACK) / 2), new THREE.MeshStandardMaterial({ map: floorT, roughness: .94 }), true);
  // the team's ring woven into the carpet where your player stands
  mesh(new THREE.RingGeometry(.86, .93, 72).rotateX(-Math.PI / 2).translate(0, .004, -2.1), new THREE.MeshStandardMaterial({ color: team.c[0], roughness: .9 }), true);

  // jerseys: the back of the real kit, cut to shape, so yours carries your name and number
  const shirt = (player) => {
    const kit = jerseyCanvas(team, false, player, 1024);
    return canvas(390, 525, (c, w, h) => {
      c.beginPath();
      c.moveTo(w * .27, 0); c.quadraticCurveTo(w * .5, h * .12, w * .73, 0); c.lineTo(w * .87, h * .02);
      c.quadraticCurveTo(w * .80, h * .25, w, h * .33); c.quadraticCurveTo(w * .93, h * .7, w * .97, h); c.lineTo(w * .03, h);
      c.quadraticCurveTo(w * .07, h * .7, 0, h * .33); c.quadraticCurveTo(w * .20, h * .25, w * .13, h * .02); c.closePath();
      c.clip();
      c.drawImage(kit, 615, 60, 310, 820, 0, 0, w, h);
      const shade = c.createLinearGradient(0, 0, w, 0);
      for (const [at, a] of [[0, .6], [.18, .1], [.34, .32], [.5, .05], [.68, .28], [.84, .08], [1, .62]]) shade.addColorStop(at, `rgba(0,0,0,${a})`);
      c.fillStyle = shade; c.fillRect(0, 0, w, h);
    });
  };
  const cloth = (canvasEl, dim) => basic({ map: tex(canvasEl), transparent: true, alphaTest: .5, color: new THREE.Color(dim, dim, dim) });
  // team mates' shirts: four numbers on one sheet, so twelve lockers are one draw
  const numbers = [4, 11, 23, 30], sheet = canvas(390 * 4, 525, c => numbers.forEach((num, i) => c.drawImage(shirt({ num, last: '' }), i * 390, 0)));
  const others = jerseys.filter(j => !j.userData.own);
  others.forEach((j, i) => { const uv = j.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + i * 3 % 4) / 4); });
  mesh(mergeGeometries(others), cloth(sheet, .46));
  const mine = mesh(jerseys.find(j => j.userData.own), cloth(shirt({ num: '', last: '' }), .82));
  const plate = canvas(512, 96, () => {}), plateT = tex(plate);
  mesh(plane(.66, .124, 0, 2.32, BACK + .586), basic({ map: plateT }));

  let shown = '';
  return {
    group: g,
    // the nameplate and your shirt follow what you type
    label(name, num) {
      const key = `${name}|${num}`;
      if (key === shown) return;
      shown = key;
      const c = plate.getContext('2d'), last = String(name).trim().split(/\s+/).pop() || '';
      c.fillStyle = '#101216'; c.fillRect(0, 0, 512, 96);
      c.fillStyle = team.c[0]; c.fillRect(0, 84, 512, 12);
      c.fillStyle = '#f4f1ea'; c.font = '56px "Anton", "Saira Extra Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(name).toUpperCase(), 256, 44, 480);
      plateT.needsUpdate = true;
      mine.material.map.image = shirt({ num, last }); mine.material.map.needsUpdate = true;
    },
    dispose() { for (const x of owned) x?.dispose(); },
  };
}
