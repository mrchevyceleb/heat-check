// Arena lane's lab: the headset arena under core's XR stage, from fixed floor positions, in stereo.
// lab.html?n=arena&venue=home|rec|vault|foundry
// LAB.view(name) stands the player somewhere, LAB.measure() reports the arena's own draws and triangles,
// LAB.reflect('planar'|'probe') swaps the floor's building reflection for a per-eye mirror pass.
import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {XRStage} from '../render/stage.js';
import {Arena, makeBall, VENUES} from '../arena/index.js';
import {IDLE} from '../arena/poses.js';
import {TEAMS} from '../../league.js';
import {L, W, HX, BR, BBX} from '../../court.js';

// name: [player x, z, eye height, look-at x, y, z]
const VIEWS = {
  centre: [0, 0, 1.7, HX, 2.2, 0],
  arc: [HX - 7.9, 2.6, 1.7, HX, 2.4, 0],
  paint: [HX - 2.9, 1.3, 1.7, HX, 2.8, 0],
  corner: [L - .9, W - .8, 1.7, HX - 6, 1.1, -4],
  under: [HX + .25, .35, 1.7, HX - .25, 3.0, 0],
  rim: [HX - .50, .16, 3.22, HX, 2.98, 0],
  glass: [HX - 1.35, .75, 2.6, BBX, 3.3, 0],
  bench: [6.6, W - .5, 1.7, 7.6, .9, W + 2.2],
  baseline: [L - .1, .9, 1.0, L + 1.3, .45, 3.6],   // the photographers, side on
  table: [-1.5, W - 1.6, 1.7, .5, .8, W + 2.4],
  far: [0, 2, 1.7, -3, 2.6, -20],
  stands: [HX - 5, -4, 1.7, 8, 1.6, -13],
  faces: [3, -(W - .4), 1.5, 3.7, 1.05, -(W + 1.7)],
  left: [0, 0, 1.7, -20, 1.8, 0],
  behind: [0, 0, 1.7, 1, 2.0, 20],
  up: [2, 0, 1.7, 5, 16, 6],
  floor: [2.6, 1.6, 1.7, 6.4, 0, -.4],
  drive: [HX + .9, -1.4, 1.7, HX - 7, -.2, .6],    // from under the basket down the paint: the lacquer's reflections
  hands: [2.2, .6, 1.65, 3.3, 0, .1],                // looking down past one's own hands
  ball: [3, 1, 1.7, 8, .9, -.5],
  title: [0, 0, 1.7, HX, 1.5, 0],
  tunnel: [L - 1.4, 3.6, 1.7, L + 6, 1.5, 5.6],     // into a player tunnel, over the end's courtside row
  endE: [L - 6, .4, 1.7, L + 8, 1.4, 0],            // both player tunnels of one end at once
  endW: [-(L - 6), -.4, 1.7, -(L + 8), 1.4, 0],
  three: [2.6, -(W - 1.2), 1.7, 3.2, .9, -(W + 1.8)],   // the courtside row from three metres
  coach: [3.3, W - .9, 1.7, 4.9, 1.0, W + 1.45],    // the coach from two and a half
  fence: [2.4, -(W + 1.0), 1.7, 3.0, 1.0, -(W + 4.1)],   // out of doors: the people along the far fence
};

const style = document.createElement('style');
style.textContent = 'canvas{width:100vw;height:100vh}';
document.head.append(style);
const link = document.createElement('link');
link.rel = 'stylesheet'; link.href = 'assets/fonts/fonts.css';
document.head.append(link);

// Does everyone touch what is under them? Skins each person on the CPU the way crowd.js does on the GPU.
// triangles a mesh asks for: a batch only what survived its own culling
function submitted(o) {
  const g = o.geometry;
  if (o.isBatchedMesh) return o._multiDrawCounts.subarray(0, o._multiDrawCount).reduce((a, c) => a + c, 0) / 3;
  return (g.index ?? g.attributes.position).count / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1);
}

function contact(arena) {
  const people = arena.people, pose = people.u.uPose.value.image;
  // the lowest point of the vertices mostly on `bones`, placed under their middle (a toe may overhang a step)
  const sole = (outfit, shape, pi, bones) => {
    const g = people.sets[outfit][0].g, P = g.attributes[['position', 'aPos1', 'aPos2'][shape % 3]], S = g.attributes.aSkin;
    const row = (pi * 6 + shape) * pose.width, d = pose.data, mid = new THREE.Vector3(), at = new THREE.Vector3();
    let y = Infinity, n = 0;
    for (let i = 0; i < P.count; i++) {
      const w = S.getZ(i) / 255, bone = w >= .5 ? S.getX(i) : S.getY(i);
      if (!bones.includes(bone)) continue;
      at.fromArray([0, 1, 2].map(k => [[S.getX(i), w], [S.getY(i), 1 - w]].reduce((sum, [b, f]) => {
        const t = (row + b * 3 + k) * 4;
        return sum + f * (d[t] * P.getX(i) + d[t + 1] * P.getY(i) + d[t + 2] * P.getZ(i) + d[t + 3]);
      }, 0)));
      y = Math.min(y, at.y); mid.add(at); n++;
    }
    return mid.divideScalar(n).setY(y);
  };
  const SUPPORTS = {feet: [[16], [19]], kneel: [[16], [19], [17, 18]]};
  // per pose over the six builds: [lowest, highest] height of each support, metres
  const poses = {};
  for (let pi = 0; pi < pose.height / 6; pi++) {
    poses[pi] = SUPPORTS[pi === 15 ? 'kneel' : 'feet'].map(bones => {
      const y = [0, 1, 2, 3, 4, 5].map(shape => sole(shape < 3 ? 0 : 5, shape, pi, bones).y);
      return [+Math.min(...y).toFixed(3), +Math.max(...y).toFixed(3)];
    });
  }
  // per person: from each support straight down to the first surface of the building
  const solid = arena.g.children.filter(o => o !== people.group && o !== arena.shadows);
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), from = new THREE.Vector3();
  const roles = ['fan', 'home', 'away', 'crew', 'coach', 'photo'], seen = new Map(), floating = {}, sunk = {};
  const round = v => +v.toFixed(2);
  const note = (into, p, gap, pose, foot) => {
    const b = into[roles[p.role]] ??= {count: 0, worst: 0, poses: {}};
    b.count++; b.poses[pose] = (b.poses[pose] ?? 0) + 1;
    if (Math.abs(gap) > Math.abs(b.worst)) Object.assign(b, {worst: round(gap), at: [p.x, p.y, p.z].map(round), foot: foot.map(round)});
  };
  arena.g.updateMatrixWorld(true);
  for (const p of people.near) {
    const idle = IDLE[Math.floor((p.seed * 7.13 % 1) * IDLE.length)][0];
    const pi = p.role === 5 ? 15 : p.role === 4 ? (p.seed < .34 ? 13 : p.seed < .67 ? 14 : 17) : idle;
    const key = p.outfit * 1000 + p.shape * 100 + pi;
    if (!seen.has(key)) seen.set(key, SUPPORTS[pi === 15 ? 'kneel' : 'feet'].map(bones => sole(p.outfit, p.shape, pi, bones)));
    const c = Math.cos(p.yaw), n = Math.sin(p.yaw), k = p.scale;
    const feet = seen.get(key).map(v => {
      from.set(p.x + (c * v.x + n * v.z) * k, p.y + v.y * k + .2, p.z + (-n * v.x + c * v.z) * k);
      ray.set(from, down);
      const hit = ray.intersectObjects(solid, true)[0];
      return {gap: hit ? hit.distance - .2 : 9, at: [from.x, from.y - .2, from.z]};
    });
    const {gap, at} = feet.reduce((a, b) => b.gap < a.gap ? b : a);
    if (gap > .03) note(floating, p, gap, pi, at);                   // nothing of theirs touches
    else if (gap < -.05) note(sunk, p, gap, pi, at);
  }
  return {checked: people.near.length, floating, sunk, poses};
}

async function start() {
  await new Promise(r => { link.onload = r; link.onerror = r; });
  await Promise.all([500, 700, 800].map(w => document.fonts.load(`${w} 40px "Saira Extra Condensed"`)));
  const court = new URLSearchParams(location.search).get('venue') ?? 'home';
  const canvas = document.createElement('canvas');
  document.body.append(canvas);
  const stage = new XRStage(canvas);
  stage.resize(innerWidth, innerHeight);
  const renderer = stage.r;
  stage.scene.remove(stage.ball);
  const t0 = performance.now();
  const ball = stage.ball = makeBall(renderer);
  stage.scene.add(ball);
  const ballMs = performance.now() - t0;

  const arena = new Arena(stage.scene, TEAMS[0], TEAMS[7], {renderer, camera: stage.cam, kind: VENUES[court]});
  await arena.ready;
  const loadMs = performance.now() - t0;
  arena.drawJumbo({as: 61, hs: 64, clock: '4:12', q: 'Q4', msg: ''});
  arena.clock('14', '4:12');

  // &stand=1: five scale figures to judge the contact shadows with (athletes are another lane's). Lab only.
  if (new URLSearchParams(location.search).has('stand')) {
    const stand = [[HX - 4.2, 2.4], [HX - 1.6, -1.9], [3.4, -2.6], [HX - 6.6, -4.2], [-3.2, 2.1]];
    const feet = arena.u.uFeet.value;
    const rows = stand.flatMap(([x, z], i) => {
      feet[i * 2].set(x, .03, z - .13); feet[i * 2 + 1].set(x, .03, z + .13);
      const c = new THREE.Color(TEAMS[i % 2 ? 7 : 0].c[0]);
      return [x, 0, z, -Math.PI / 2, 0, i % 4, .1 + i * .19, 1.08, c.r, c.g, c.b, 4, .02, .012, .01, 1];
    });
    const body = arena.people.sets[0][0], figures = new THREE.InstancedBufferGeometry();
    figures.index = body.g.index;
    for (const k of ['position', 'normal', 'aPos1', 'aNor1', 'aPos2', 'aNor2', 'aSkin', 'uv']) figures.setAttribute(k, body.g.attributes[k]);
    const inst = new THREE.InstancedInterleavedBuffer(new Float32Array(rows), 16);
    ['iA', 'iB', 'iC', 'iD'].forEach((k, i) => figures.setAttribute(k, new THREE.InterleavedBufferAttribute(inst, 4, i * 4)));
    figures.instanceCount = stand.length;
    const standIns = new THREE.Mesh(figures, body.mesh.material);
    standIns.name = 'stand-ins'; standIns.frustumCulled = false;
    stage.scene.add(standIns);
  }

  // the broadcast view for the jumbotron, once
  const tv = new THREE.PerspectiveCamera(30, 16 / 9, .5, 120);
  tv.position.set(2, 8, 22); tv.lookAt(6, 1.5, 0); tv.updateMatrixWorld();
  arena.people.update(null);
  stage.feed(tv);
  arena.feed.value = stage.post.feed.texture;

  let exc = .2, pending = null, last = performance.now(), cpu = 0;
  const frame = () => {
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const a = performance.now();
    arena.update(dt, exc);
    cpu = cpu * .9 + (performance.now() - a) * .1;
    stage.focus(stage.rig.position.x, stage.rig.position.z);
    stage.render();
    if (pending) {
      const {calls, triangles} = renderer.info.render, eyes = renderer.xr.isPresenting ? renderer.xr.getCamera().cameras.length : 1;
      pending({eyes, calls, triangles, callsPerEye: Math.round(calls / eyes), trisPerEye: Math.round(triangles / eyes), updateMs: +cpu.toFixed(2)});
      pending = null;
    }
  };
  renderer.setAnimationLoop(frame);

  const lookAt = (x, y, z, tx, ty, tz) => {
    const yaw = Math.atan2(x - tx, z - tz), pitch = Math.atan2(ty - y, Math.hypot(tx - x, tz - z));
    stage.rig.position.set(x, 0, z);
    if (window.XRD && renderer.xr.isPresenting) {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
      XRD.position.set(0, y, 0);
      XRD.quaternion.set(q.x, q.y, q.z, q.w);
    } else {
      stage.cam.position.set(0, y, 0);
      stage.cam.rotation.set(pitch, yaw, 0, 'YXZ');
    }
  };

  // a per-eye mirror, to weigh against the baked probe (lab only)
  let mirror = null;
  const planar = () => {
    const uniforms = {uPlanar: {value: null}, uPlanarM: {value: new THREE.Matrix4()}, uPlanarOn: {value: 0}};
    mirror = new Reflector(new THREE.PlaneGeometry(40, 27), {textureWidth: 1024, textureHeight: 1024, multisample: 0, clipBias: .003});
    mirror.rotation.x = -Math.PI / 2;
    mirror.renderOrder = -10;
    mirror.material.colorWrite = false; mirror.material.depthWrite = false;
    const target = mirror.getRenderTarget();
    target.texture.generateMipmaps = true; target.texture.minFilter = THREE.LinearMipmapLinearFilter;
    uniforms.uPlanar.value = target.texture;
    const draw = mirror.onBeforeRender;
    mirror.onBeforeRender = function (r, scene, camera) {
      arena.floor.mesh.visible = false;
      draw.call(this, r, scene, camera);
      arena.floor.mesh.visible = true;
      uniforms.uPlanarM.value.copy(this.material.uniforms.textureMatrix.value).multiply(this.matrixWorld.clone().invert());
    };
    stage.scene.add(mirror);
    const m = arena.floor.material;
    Object.assign(m.uniforms, uniforms);
    m.fragmentShader = m.fragmentShader
      .replace('void main() {\n  vec2 p = vW.xz', 'uniform sampler2D uPlanar; uniform mat4 uPlanarM; uniform float uPlanarOn;\nvoid main() {\n  vec2 p = vW.xz')
      .replace('if (uProbeOn > .5) {', `if (uPlanarOn > .5) {
    vec4 pr = uPlanarM * vec4(vW, 1.);
    refl = textureLod(uPlanar, pr.xy / pr.w + wave * 2., 1.2 + rough * 16.).rgb;
  } else if (uProbeOn > .5) {`);
    m.needsUpdate = true;
    return uniforms;
  };
  let planarU = null;

  window.LAB = {
    r: renderer, arena, stage, ball, ballMs, loadMs,
    async enter() {
      const session = await navigator.xr.requestSession('immersive-vr', {optionalFeatures: ['local-floor']});
      await renderer.xr.setSession(session);
    },
    view(name) {
      const [x, z, y, tx, ty, tz] = VIEWS[name];
      lookAt(x, y, z, tx, ty, tz);
      arena.title(name === 'title');
      exc = name === 'far' || name === 'behind' ? .75 : .2;
      const s = ball.position;
      if (name === 'ball') {                                 // at 40 cm, as held
        const eye = new THREE.Vector3(x, y, z), d = new THREE.Vector3(tx, ty, tz).sub(eye).normalize();
        s.copy(eye).addScaledVector(d, .42);
      } else if (name === 'title') s.set(1.1, BR, .25);
      else if (name === 'rim') s.set(HX - .02, 3.2, -.02);
      else s.set(x + (HX - x) * .12 + .2, BR, z * .8 - .3);
      ball.quaternion.setFromEuler(new THREE.Euler(.5, -.9, .35));
    },
    // triangles submitted by each named thing, to see what a view over budget is spending on
    breakdown() {
      const by = {};
      stage.scene.traverseVisible(o => {
        if (!o.isMesh) return;
        const key = o.name || o.parent?.name || o.material.name || o.type;
        by[key] = (by[key] ?? 0) + submitted(o);
      });
      return Object.fromEntries(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 14));
    },
    contact() { return contact(arena); },
    // what is really drawn, both eyes, by part: three calls onBeforeRender per eye for all it does not cull
    parts() {
      const names = [[/^bowl/, 'bowl'], [/^crowd.*-0$/, 'crowd lod0'], [/^crowd.*-1$/, 'crowd lod1'], [/^crowd.*-2$/, 'crowd lod2'], [/^impostors/, 'impostors'], [/^chairs/, 'chairs'],
        [/^(hoop|net)/, 'hoops and nets'], [/^(floor|contacts|underfoot)/, 'floor and shadows']];
      const by = {}, undo = [], materials = new Set();
      let lookups = 0;                                   // three asks for this key each time it has to look a program up again
      arena.g.traverse(o => {
        if (!o.isMesh) return;
        const m = o.material;
        if (!materials.has(m)) {
          materials.add(m);
          const had = Object.hasOwn(m, 'customProgramCacheKey'), key = m.customProgramCacheKey;
          m.customProgramCacheKey = function () { lookups++; return key.call(this); };
          undo.push(() => { if (had) m.customProgramCacheKey = key; else delete m.customProgramCacheKey; });
        }
        const key = names.find(([re]) => re.test(o.name))?.[1] ?? 'screens, table, cameras';
        const own = Object.hasOwn(o, 'onBeforeRender'), before = o.onBeforeRender;
        o.onBeforeRender = function (...a) {
          before.apply(this, a);                                            // a batch decides here what it draws
          const n = submitted(o), part = by[key] ??= {tris: 0, draws: 0};
          part.tris += n;
          part.draws += n > 0;
        };
        undo.push(() => { if (own) o.onBeforeRender = before; else delete o.onBeforeRender; });
      });
      return new Promise(resolve => { pending = () => { for (const f of undo) f(); resolve({...by, 'program lookups': lookups}); }; });
    },
    // the arena's per-frame work n times over, for the heap sampler: net kept moving, head kept turning
    churn(n) {
      for (let i = 0; i < n; i++) {
        if (i % 60 === 0) for (const h of arena.hoops) h.net.kick(.4, -1.5, .3);
        stage.cam.rotation.y = i * .01;
        arena.update(1 / 72, .5);
      }
    },
    measure() {
      ball.visible = false;
      return new Promise(resolve => { pending = v => { ball.visible = true; resolve(v); }; });
    },
    reflect(kind) {
      planarU ??= planar();
      planarU.uPlanarOn.value = kind === 'planar' ? 1 : 0;
      mirror.visible = kind === 'planar';
    },
    mood(v) { exc = v; },
  };
  window.READY = true;
}
start().catch(e => console.error(e.stack ?? e));
