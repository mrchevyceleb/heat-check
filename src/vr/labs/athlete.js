// athlete lane lab: lab.html?n=athlete. Views are built on demand by LAB.view(name, opts); the scene script drives the camera.
import * as THREE from 'three';
import { studio } from './studio.js';
import { loadCore } from '../../assets.js';
import { Athlete } from '../../athlete.js';
import { Body } from '../../rig.js';
import { TEAMS } from '../../league.js';
import { Face } from '../../face.js';
import { useVrAthletes } from '../body/player.js';
import { FirstBody, Avatar } from '../body/body.js';
import { encodeLook, decodeLook } from '../creator/look.js';
import { Hand } from '../input/tracker.js';
import { Arena, makeBall } from '../arena/index.js';
import { resolve } from '../body/variety.js';
import { warmBake } from '../body/bake.js';
import { morphed } from '../body/pack.js';
import { FACE_KEYS } from '../creator/options.js';

// test people: five as different as the creator allows
const R = { ins: 70, dnk: 70, mid: 70, thr: 70, ft: 70, hnd: 70, pas: 70, spd: 70, str: 70, vrt: 70, stl: 70, blk: 70, pd: 70, id: 70, reb: 70, iq: 70, sta: 90 };
const who = (last, num, cm, kg, look) => ({ name: last, last, num, pos: 'SF', cm, kg, hand: 'R', r: R, look: { custom: true, big: .2, lean: .3, ...look } });
export const PEOPLE = [
  who('Ashford', 7, 196, 92, { seed: 41, tone: 'd2', tex: 'dark', hair: 'curlfade', hairC: '#0d0a09', beard: 'goatee', age: 27, sl: 0, wb: 1, face: { cauc: 0 } }),
  who('Lindqvist', 14, 205, 101, { seed: 77, tone: 'l1', tex: 'light', hair: 'sidepart', hairC: '#6e4a26', beard: 'shadow', age: 31, freckles: .5, eyeC: '#55788c', face: { cauc: 1, long: .7, jaw: .5, nose: .4 } }),
  who('Okonkwo', 33, 211, 118, { seed: 5, tone: 'd1', tex: 'dark', hair: 'dreads', hairC: '#1c120c', beard: 'full', age: 29, big: .7, ink: { armL: 3, armR: 7, foreL: 5 }, face: { cauc: 0, wide: .7, flare: .6, lips: .5 } }),
  who('Tanaka', 2, 185, 80, { seed: 19, tone: 'm2', tex: 'tan', hair: 'crop', hairC: '#0d0a09', beard: 'none', age: 21, big: 0, lean: .6, hb: 1, face: { asian: 1, cauc: 0, round: .5, jawW: -.3 } }),
  who('Moreno', 22, 198, 97, { seed: 63, tone: 'm1', tex: 'tan', hair: 'cornrows', hairC: '#0d0a09', beard: 'short', age: 35, scar: 1, sl: 2, kn: 3, face: { cauc: .5, strong: .8, brow: .7, chin: .5 } }),
];

const st = studio(), { r, scene, camera } = st;
const LAB = window.LAB = { st, frames: 0, actors: [] };
let core;
const app = { renderer: r, head: new THREE.Vector3(), scene, rig: { position: { y: 0 } } };

const PQ = new Float32Array(88), PP = new Float32Array(3);
export function pose(body, clip, t) {
  const db = core.db, c = db.clips[clip];
  db.sample(Math.min(c.e - 1, c.s + t * db.fps), false, PQ, PP);
  body.fk({ q: PQ, pel: [0, PP[1], 0] });
}

const CLIP = { idle: ['102_22', .4], ready: ['102_22', .1] };
// one VR athlete standing at (x, z) facing yaw, looking at the camera
function person(spec, { x = 0, z = 0, yaw = 0, mode = 'hero', team = 0, sweat = .45, clip = 'idle', t, gfx, arms } = {}) {
  const g = gfx ?? core.athlete.vr.make(spec, TEAMS[team] ?? team, false, { mode });
  const body = new Body(core.rig, g.scale);
  if (g.v?.morph?.build) body.wide = g.v.morph.build.wide;
  const [c, at] = CLIP[clip] ?? [clip, .4];
  const db = core.db, cl = db.clips[c];
  db.sample(Math.min(cl.e - 1, cl.s + (t ?? at) * db.fps), false, PQ, PP);
  body.fk({ q: PQ, pel: [0, PP[1], 0] }); arms?.(body); body.finish(1 / 72);
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z), b = new THREE.Matrix4();
  for (let i = 0; i < body.mat.length; i += 16) b.fromArray(body.mat, i).premultiply(m).toArray(body.mat, i);
  scene.add(g.group); g.update(body); g.u.uSweat.value = sweat;
  const a = { g, body, p: spec, face: new Face(spec.look.seed) };
  LAB.actors.push(a);
  return a;
}
// arms at their worst, for shoulders and elbows: [where the hand goes from the shoulder, where the elbow points], +x side
const REACH = {
  down: [[.16, -1, .04], [.3, 0, -1]], fwd: [[.06, .06, 1], [.5, -1, 0]], up: [[.2, 1, .14], [1, 0, -.2]],
  side: [[1, .04, 0], [0, -.3, -1]], across: [[-.7, -.08, .7], [.3, -1, -.2]], back: [[.35, -.7, -.62], [.3, .2, -1]],
};
const reach = name => body => {
  const [d, p] = REACH[name], n = Math.hypot(...d);
  body.rig.side.forEach(S => { const A = body.pos(S.arm), len = (S.la + S.lb) * .97 / n; body.armIK(S === body.rig.side[0] ? 0 : 1, [A[0] + d[0] * S.sg * len, A[1] + d[1] * len, A[2] + d[2] * len], [p[0] * S.sg, p[1], p[2]]); });
};
const eyesOf = a => { const m = a.g.head.matrix.elements; return [m[12] + m[4] * .075 + m[8] * .09, m[13] + m[5] * .075 + m[9] * .09, m[14] + m[6] * .075 + m[10] * .09]; };

// your own body, as a headset would report you: facing -z at the origin, heights and reaches relative to your eyes
const BR = .1195, V3 = a => new THREE.Vector3(...a);
const held = (c, n, f) => { const N = V3(n).normalize(), F = V3(f).addScaledVector(N, -V3(f).dot(N)).normalize(); return { p: V3(c).addScaledVector(N, -(BR + .004)).addScaledVector(F, -.015).toArray(), n: N.toArray(), f: F.toArray() }; };
const free = (p, n, f) => ({ p, n: V3(n).normalize().toArray(), f: V3(f).normalize().toArray() });
const HOLD = [0, -.34, -.31], SHOT = [.13, .06, -.3], DRIB = [.33, -.82, -.34];
const FP = {
  // behind the ball's sides, fingers up over it, thumbs toward each other on your side
  hold: { pitch: -.72, ball: HOLD, hands: [held(HOLD, [.75, -.35, -.55], [.2, .41, -.89]), held(HOLD, [-.75, -.35, -.55], [-.2, .41, -.89])], state: 'held2' },
  shoot: { pitch: .05, ball: SHOT, hands: [held(SHOT, [1, 0, 0], [0, 1, -.15]), held(SHOT, [0, 1, -.3], [-.1, .3, 1])], state: 'held2' },
  dribble: { pitch: -.8, ball: DRIB, hands: [free([-.3, -.62, -.28], [.6, -.6, 0], [.1, -.2, -1]), held(DRIB, [0, -1, .1], [-.1, -.1, -1])], state: 'dribble' },
  down: { pitch: -1.3, hands: [free([-.3, -.66, -.12], [1, -.2, 0], [0, -.55, -1]), free([.3, -.66, -.12], [-1, -.2, 0], [0, -.55, -1])] },
  guard: { pitch: -.22, drop: .3, hands: [free([-.29, -.2, -.5], [.2, 0, -1], [-.45, 1, -.1]), free([.29, -.2, -.5], [-.2, 0, -1], [.45, 1, -.1])] },
  palms: { pitch: -.55, hands: [free([-.14, -.26, -.34], [0, 1, .45], [.1, .4, -1]), free([.14, -.26, -.34], [0, -1, -.45], [-.1, .4, -1])] },
};
// where a game takes your arms: the ball on one palm, a jump shot from the set to the follow-through, a pass, a layup, defence
const both = (p, n, f) => [-1, 1].map(s => free([p[0] * s, p[1], p[2]], [n[0] * s, n[1], n[2]], [f[0] * s, f[1], f[2]])), RISE = [.12, .26, -.4];
Object.assign(FP, {
  b_carry: { pitch: -.75, hands: [free([-.26, -.62, -.1], [1, -.2, 0], [0, -.6, -1]), free([.2, -.44, -.36], [0, 1, 0], [-.1, .1, -1])] },
  b_low: { pitch: -.75, hands: [free([-.3, -.62, -.2], [.8, -.6, 0], [0, -.4, -1]), free([.28, -.66, -.38], [0, -1, 0], [-.1, -.1, -1])] },
  b_side: { pitch: -.75, hands: [free([-.3, -.62, -.2], [.8, -.6, 0], [0, -.4, -1]), free([.42, -.7, -.1], [-.2, -1, 0], [0, -.2, -1])] },
  b_set: { pitch: .05, ball: SHOT, hands: [held(SHOT, [1, 0, 0], [0, 1, -.15]), held(SHOT, [0, 1, -.3], [-.1, .3, 1])], state: 'held2' },
  b_rise: { pitch: .25, ball: RISE, hands: [held(RISE, [1, 0, 0], [0, 1, -.15]), held(RISE, [0, .8, -.6], [0, .6, .8])], state: 'held2' },
  b_follow: { pitch: .3, hands: [free([-.12, .28, -.36], [1, 0, 0], [0, 1, -.2]), free([.13, .42, -.42], [0, -.95, .3], [0, -.3, -.95])] },
  b_pass: { pitch: -.25, hands: both([.13, -.3, -.6], [.4, -.4, -1], [-.1, .5, -1]) },
  b_layup: { pitch: .3, hands: [free([-.28, -.4, -.2], [.8, -.6, 0], [0, -.2, -1]), free([.15, .4, -.36], [0, 1, -.1], [0, .1, -1])] },
  b_guard: { pitch: -.3, drop: .3, hands: both([.55, -.35, -.3], [0, .2, -1], [.8, .6, -.1]) },
  b_reb: { pitch: .5, hands: both([.13, .36, -.2], [-1, 0, 0], [0, 1, -.1]) },
});
// hands turned as far as a controller can ask, both alike: [palm normal, fingers] of the left, mirrored for the right
for (const [k, [n, f]] of Object.entries({
  thumbs: [[1, 0, 0], [0, -.1, -1]], down: [[0, -1, 0], [0, 0, -1]], up: [[0, 1, 0], [0, 0, -1]], out: [[-1, 0, 0], [0, 0, -1]],
  flex: [[0, 0, 1], [0, -1, -.15]], ext: [[0, 0, -1], [0, 1, -.15]], in: [[0, -1, 0], [1, 0, -.25]], roll: [[-.4, .9, 0], [0, 0, -1]],
})) FP['w_' + k] = { pitch: -.75, hands: [-1, 1].map(s => free([s * .2, -.36, -.36], [n[0] * -s, n[1], n[2]], [f[0] * -s, f[1], f[2]])) };

// Real arms: where the upper arm and the forearm point [out, up, forward], how far the forearm is rolled palm down
// (- palm up) and how far the wrist is cocked back (- folded), in degrees. The body gets the hand alone, as from a
// controller, and has to find the elbow: LAB.elbows() says how many cm it is off, and how the wrist is then drawn.
const ARMS = {
  sides: [[.12, -.98, 0], [0, -.9, .4], 10, 0], low: [[.2, -.95, .1], [.15, -.45, .9], 75, 0], side: [[.35, -.9, -.3], [.2, -.5, .8], 75, 0],
  cross: [[.1, -.9, .4], [-.55, -.5, .65], 70, 0], palmUp: [[.25, -.95, 0], [-.3, .1, .95], -75, 0], hip: [[.5, -.8, -.3], [-.5, -.1, .85], 10, 30],
  chest: [[.45, -.85, .2], [-.6, .2, .75], 20, 35], set: [[.15, -.1, .98], [-.05, .97, -.2], 80, 65], guide: [[.25, .05, .95], [-.25, .95, -.1], 10, 5],
  rise: [[.1, .5, .85], [0, .95, .3], 75, 20], follow: [[.1, .65, .75], [.02, .85, .5], 75, -60], passOut: [[.6, -.75, 0], [-.5, .35, .8], 60, 45],
  passed: [[.2, -.2, .95], [-.1, .05, 1], 85, 10], scoop: [[.1, .5, .85], [0, .8, .6], -60, 30], board: [[.25, .7, .6], [-.1, .95, .2], 20, 0],
  wide: [[.75, -.5, .3], [.4, .5, .75], 70, 40], poke: [[.4, -.85, .3], [.5, 0, .85], -50, 10],
};
// tilt: the hand reported turned sideways in the wrist by this much, as another grip on the controller would
let elbowMan;
LAB.elbows = async (tilt = 0) => {
  if (!core.athlete.vr) await useVrAthletes(app, core);
  const fb = elbowMan ??= new FirstBody(app, PEOPLE[0], { team: TEAMS[0], home: false }), B = fb.body, out = {}, stand = fb.stand.head * fb.g.scale + .08;
  const world = v => { const a = [...B.toWorld([0, 0, 0])], b = B.toWorld(v); return V3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]).normalize(); }, spin = (v, n, a) => v.clone().applyAxisAngle(n, a / 57.2958);
  for (const [name, [u, d, roll, cock]] of Object.entries(ARMS)) {
    const hands = [0, 1].map(k => Object.assign(new Hand(k), { on: true })), head = { p: V3([0, stand, 0]), q: new THREE.Quaternion(), v: new THREE.Vector3(), stand }, tracker = { t: 0, hand: hands, head };
    const handball = { ball: { s: { x: 0, y: -9, z: 0 } }, state: 'free', holding: false, h: [{}, {}] }, truth = [];
    for (let n = 0; n < 60; n++) {
      if (n) for (const k of [0, 1]) {
        const S = B.rig.side[k], g = S.sg, U = V3([u[0] * g, u[1], u[2]]).normalize(), F = V3([d[0] * g, d[1], d[2]]).normalize(), A = V3([...B.pos(S.arm)]);
        // thumb up, the palm faces across the body: along the elbow's hinge
        const hinge = U.clone().cross(F).normalize().multiplyScalar(g);
        let N = spin(hinge, F, roll * g); const across = N.clone().cross(F).normalize();
        N = spin(N, across, cock); let Q = spin(F, across, cock); Q = spin(Q, N, tilt * g);
        const E = A.clone().addScaledVector(U, S.la), W = E.clone().addScaledVector(F, S.lb); truth[k] = E.clone().sub(A);
        const q = new THREE.Quaternion().fromArray(B.handQuat(k, Q.toArray(), N.toArray())), t = hands[k];
        t.f.copy(world(Q.toArray())); t.n.copy(world(N.toArray())); t.r.crossVectors(t.n, t.f); // palm x = -up x -fingers
        t.p.set(...B.toWorld(fb.hand[k].palm.clone().applyQuaternion(q).add(W).toArray())).addScaledVector(t.n, -.0045).addScaledVector(t.f, -.015);
      }
      tracker.t += 1 / 72; fb.update(tracker, handball);
    }
    out[name] = [0, 1].map(k => {
      const S = B.rig.side[k], A = V3([...B.pos(S.arm)]), E = V3([...B.pos(S.fore)]), H = V3([...B.pos(S.hand)]), fore = H.clone().sub(E).normalize();
      const gq = new THREE.Quaternion().fromArray(B.gq, S.hand * 4), fing = V3(S.d).applyQuaternion(gq), side = V3(S.d).cross(V3(S.pn)).normalize().applyQuaternion(gq);
      return { off: Math.round(E.sub(A).distanceTo(truth[k]) * B.scale * 100), bend: Math.round(fore.angleTo(fing) * 57.3), sideways: Math.round(Math.asin(THREE.MathUtils.clamp(fore.dot(side), -1, 1)) * 57.3) };
    });
  }
  return out;
};

LAB.views = {
  fp({ i = 0, at = 'hold', team = 0, lent, look } = {}) {
    const who = { ...PEOPLE[i], look: { ...PEOPLE[i].look, ...look } };
    // lent: as the match does it, your own view worn by an athlete already on the floor
    const mine = lent && core.athlete.vr.make(who, TEAMS[team], false, { mode: 'match' });
    if (mine) { scene.add(mine.group); mine.head.visible = false; }
    const c = FP[at], fb = new FirstBody(app, who, mine ? { gfx: mine } : { team: TEAMS[team], home: false });
    const stand = fb.stand.head * fb.g.scale + .08, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch, 0, 0));
    const eye = V3([0, .075, -.09]).multiplyScalar(fb.g.scale).applyQuaternion(q).add(V3([0, stand - .075 - (c.drop ?? 0), .09])).toArray(), near = v => [v[0] + eye[0], v[1] + eye[1], v[2] + eye[2]];
    const hands = [0, 1].map(k => {
      const h = new Hand(k), d = c.hands[k], n = V3(d.n), f = V3(d.f);
      h.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n.clone().cross(f), n.clone().negate(), f.clone().negate()));
      h.p.set(...near(d.p)); h.n.copy(n); h.f.copy(f); h.r.set(1, 0, 0).applyQuaternion(h.q); h.on = true;
      return h;
    });
    const tracker = { t: 0, hand: hands, head: { p: V3(eye), q, v: new THREE.Vector3(), stand } };
    const s = c.ball ? near(c.ball) : [0, -9, 0], state = c.state ?? 'free';
    const handball = { ball: { s: { x: s[0], y: s[1], z: s[2] } }, state, holding: state.startsWith('held'), h: [{ in: state === 'held2' }, { in: state === 'held2' }] };
    for (let n = 0; n < 40; n++) { tracker.t += 1 / 72; fb.update(tracker, handball); }
    const ball = makeBall(r); ball.position.set(...s); ball.rotation.set(.5, .8, .2); scene.add(ball);
    fb.g.u.uSweat.value = .45;
    LAB.fp = { fb, ball: s };
    // how far each elbow is out from its shoulder and below it, and how bent and rolled the wrist is drawn
    const B = fb.body, arms = B.rig.side.map((S, k) => {
      const A = [...B.pos(S.arm)], E = [...B.pos(S.fore)], Hn = [...B.pos(S.hand)], fore = V3(Hn).sub(V3(E)).normalize();
      const fing = V3(S.d).applyQuaternion(new THREE.Quaternion().fromArray(B.gq, S.hand * 4));
      return { out: +((E[0] - A[0]) * S.sg * 100).toFixed(0), up: +((E[1] - A[1]) * 100).toFixed(0), fwd: +((E[2] - A[2]) * 100).toFixed(0), bend: Math.round(fore.angleTo(fing) * 57.3), roll: Math.round(fb.roll[k] * 57.3) };
    });
    LAB.actors.push({ g: fb.g }, { g: { group: ball } });
    return { head: eye, at: [eye[0], eye[1] + Math.sin(c.pitch), eye[2] - Math.cos(c.pitch)], stats: { arms } };
  },
  one({ i = 0, look, ...o } = {}) { const t = performance.now(), a = person({ ...PEOPLE[i], look: { ...PEOPLE[i].look, ...look } }, o); return { head: eyesOf(a), h: a.g.scale, stats: { bakeMs: Math.round(performance.now() - t) } }; },
  // the two officials, side by side, as play.js makes them (its side and its plain black shorts)
  official({ fov = 34 } = {}) {
    const REF = { id: 'REF', city: '', name: '', full: '', c: ['#4a4f57', '#15171a', '#15171a', '#15171a'], style: { num: 'Saira Extra Condensed', pat: 'none' } };
    const black = document.createElement('canvas'); black.width = black.height = 8;
    const g = black.getContext('2d'); g.fillStyle = '#121316'; g.fillRect(0, 0, 8, 8);
    const shorts = new THREE.CanvasTexture(black); shorts.colorSpace = THREE.SRGBColorSpace;
    const a = [{ tone: 'l1', tex: 'light', hair: 'short', hairC: '#4a4038' }, { tone: 'd2', tex: 'dark', hair: 'bald', hairC: '#0d0a09' }].map((l, i) => {
      const spec = { num: [24, 61][i], pos: 'PG', last: '', name: 'Official', ovr: 50, look: { h: .925, big: .22, lean: .15, face: { f_age: .7 }, beard: i ? 'stubble' : 'none', sl: 3, lg: 3, kn: 0, hb: 0, tat: 0, tatR: 0, sock: .2, shoe: 2, seed: 771 + i * 31, ...l } };
      return person(spec, { x: i ? .5 : -.5, team: REF, gfx: core.athlete.vr.make(spec, REF, false, { mode: 'match', shorts }) });
    });
    camera.fov = fov; camera.updateProjectionMatrix(); app.head.set(...eyesOf(a[0])).z += 1;
    return { head: eyesOf(a[0]) };
  },
  reach({ i = 0, at = 'down', look, mode = 'match', fov = 34 } = {}) {
    const a = person({ ...PEOPLE[i], look: { ...PEOPLE[i].look, ...look } }, { mode, arms: reach(at) });
    camera.fov = fov; camera.updateProjectionMatrix(); app.head.set(...eyesOf(a)).z += 1;
    return { head: eyesOf(a), h: a.g.scale };
  },
  // triangles one match athlete puts in each eye at every level of detail, mesh by mesh, and in the shadow pass
  tris({ i = 0 } = {}) {
    const a = person(PEOPLE[i], { mode: 'match' }), g = a.g, n = m => m.geometry.index.count / 3;
    const near = Object.fromEntries(g.near.map((m, k) => [`${k}:${m.material.customProgramCacheKey?.() || m.material.type}`, n(m)]));
    return { head: eyesOf(a), stats: { near, lod0: g.near.reduce((s, m) => s + n(m), 0), lod1: n(g.far[0]), lod2: n(g.far[1]), lod3: n(g.far[2]), shadow: g.proxy.geometry.index.count / 3 } };
  },
  // one head with one face region swept, mouth and eyes at rest: judge a morph instead of guessing
  sweep({ i = 0, key = 'lips', values = [-.6, 0, .5, 1] }) {
    const p = PEOPLE[i];
    values.forEach((v, k) => person({ ...p, look: { ...p.look, hair: 'buzz', beard: 'none', face: { ...p.look.face, [key]: v } } }, { x: (k - (values.length - 1) / 2) * .21 }));
    LAB.hold = { face: new Array(9).fill(0) };
    return { head: [0, eyesOf(LAB.actors[0])[1], .09] };
  },
  // real league players side by side with their eyes level, to see that no two read as the same man
  league({ from = 0, n = 6 } = {}) {
    TEAMS.flatMap(t => t.players).slice(from, from + n).forEach((p, k) => {
      const a = person(p, { x: (k - (n - 1) / 2) * .27 });
      a.g.group.position.y = 1.8 - eyesOf(a)[1];
    });
    LAB.hold = { face: new Array(9).fill(0) };
    return { head: [0, 1.8, .09] };
  },
  // the same player at each level of detail side by side, d metres off: where would a cut show
  lods({ i = 0 } = {}) {
    for (let l = 0; l < 4; l++) { const a = person(PEOPLE[i], { x: (l - 1.5) * .8, mode: 'match' }); LAB.actors.push({ g: { group: new THREE.Group() }, tick: () => a.g.setLod(l) }); }
    return { head: [0, 1.75, 0] };
  },
  // one athlete to film: LAB.step moves it by hand, so a blink or a footfall can be caught frame by frame
  act({ i = 0, tag = 'idle', yaw = 0, look, mode } = {}) {
    const a = person({ ...PEOPLE[i], look: { ...PEOPLE[i].look, ...look } }, { yaw, mode }), c = core.db.list.find(c => c.tag === tag) ?? core.db.clips['102_22'], face = a.face;
    a.face = null;   // the render loop leaves it alone
    LAB.act = { a, face, c, t: 0, yaw };
    LAB.step(0);
    return { head: eyesOf(a), h: a.g.scale, stats: { clip: c.n, tag: c.tag, tags: [...new Set(core.db.list.map(c => c.tag))] } };
  },
  // as `core` builds a match: the paint shader warmed off the frame, then each athlete a piece at a time, a frame between
  async sliced() {
    let at = performance.now();
    await warmBake(r);
    const warm = Math.round(performance.now() - at), slices = [], frame = () => new Promise(done => requestAnimationFrame(done));
    // programs after the warm-up and after the first skin is painted: the two must match
    const programs = [r.info.programs.length];
    const lap = () => slices.push(Math.round(performance.now() - at)), step = async () => { lap(); if (programs.length < 2) programs.push(r.info.programs.length); await frame(); at = performance.now(); };
    let paint = 0;
    for (const [i, p] of PEOPLE.entries()) {
      await frame(); at = performance.now();
      const gfx = await core.athlete.vr.makeAsync(p, TEAMS[0], false, { mode: 'match' }, step);
      lap(); person(p, { gfx, mode: 'match', x: (i - 2) * .62, z: -Math.abs(i - 2) * .14, yaw: (2 - i) * .12 });
      // a checksum of the first man's painted skin, to compare two versions of the painter
      if (!i) { const px = new Uint8Array(1024 * 1024 * 4); r.readRenderTargetPixels(gfx.bake, 0, 0, 1024, 1024, px); for (let k = 0; k < px.length; k++) paint = (Math.imul(paint, 31) + px[k]) >>> 0; }
    }
    const each = slices.length / PEOPLE.length;
    return { head: [0, 1.78, .1], stats: { warm, programs, paint, each, first: slices.slice(0, each), longestLater: Math.max(...slices.slice(each)) } };
  },
  five(o = {}) { PEOPLE.forEach((p, i) => person(p, { x: (i - 2) * .62, z: -Math.abs(i - 2) * .14, yaw: (2 - i) * .12, ...o })); return { head: [0, 1.78, .1] }; },
  ten() {
    const spots = [[-.7, 0], [.8, -.5], [-2.2, -2], [1.9, -2.6], [-.3, -3.4], [3.4, -5], [-3.6, -6], [.9, -7.5], [-1.6, -9.5], [2.6, -11]];
    spots.forEach(([x, z], i) => person(PEOPLE[i % 5], { x, z, mode: 'match', team: i % 2, yaw: (i % 3 - 1) * .3 }));
    return { head: [0, 1.75, 0] };
  },
  // a bench across the floor (casts no shadow): one draw for all of them, or with batch off a draw each
  bench({ batch = true, n = 10 } = {}) {
    const B = core.athlete.vr.ctx.batch;
    if (batch) delete B.set; else B.set = () => {};
    for (let i = 0; i < n; i++) {
      const a = person(PEOPLE[i % 5], { x: (i - (n - 1) / 2) * .62, z: -8.6 - (i % 2) * .4, mode: 'match', team: i % 2, yaw: (i % 3 - 1) * .4, t: i * .13 });
      a.g.proxy.castShadow = false;
    }
    camera.fov = 26; camera.updateProjectionMatrix();
    return { head: [0, 1.7, 0], at: [0, 1.05, -8.8] };
  },
  // other people, as the net lane would hand them over: facing you, one with the ball, one guarding
  avatars({ d = 2.2 } = {}) {
    const eyeY = 1.82, ball = { s: { x: 0, y: -9, z: 0 } }; app.play = { M: { ball } };
    [['hold', 2, -.75], ['guard', 4, .75]].forEach(([name, i, x]) => {
      const av = new Avatar(app, PEOPLE[i], { team: TEAMS[1], home: true }), c = FP[name], turn = new THREE.Quaternion(0, 1, 0, 0);
      const eye = av.stand.head * av.g.scale + .08 - (c.drop ?? 0), at = v => V3(v).applyQuaternion(turn).add(V3([x, eye, -d])).toArray();
      const head = { p: [x, eye, -d], q: turn.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(c.pitch * .3, 0, 0))).toArray() };
      const hands = c.hands.map((h, k) => {
        const n = V3(h.n).applyQuaternion(turn), f = V3(h.f).applyQuaternion(turn);
        return { on: true, p: at(h.p), q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(n.clone().cross(f), n.clone().negate(), f.clone().negate())).toArray(), curl: 0, grip: 0, trig: 0 };
      });
      if (c.ball) { const s = at(c.ball); [ball.s.x, ball.s.y, ball.s.z] = s; const mesh = makeBall(r); mesh.position.set(...s); scene.add(mesh); LAB.actors.push({ g: { group: mesh } }); }
      const data = { head, hands, root: { x, y: 0, z: -d }, vel: [0, 0, 0] };
      for (let n = 0; n < 40; n++) { av.last -= 14; av.pose(data); }
      LAB.actors.push({ g: av.g, tick: () => av.pose(data) });
    });
    return { head: [0, eyeY, .1], at: [0, 1.25, -d] };
  },
  // a friend on a match athlete: their own created looks put on it, their head and hands driving it, and the match
  // still posing it every frame as if it were its own
  lent() {
    const mine = person(PEOPLE[0], { mode: 'match' }), g = mine.g, before = { shadow: g.proxy, scale: g.scale };
    const theirs = decodeLook(encodeLook({ ...PEOPLE[2], name: 'Rae Holloway', num: 23 }));
    const t = performance.now(); g.wear(theirs); const wearMs = Math.round(performance.now() - t);
    const d = 1.6, eye = 1.95, ball = { s: { x: 0, y: -9, z: 0 } }; app.play = { M: { ball } };
    const av = new Avatar(app, g.p, { gfx: g }), q = [0, 0, 0, 1];
    const hand = x => ({ on: true, p: [x, eye - .85, .02], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.45, 0, x > 0 ? -1.5 : 1.5)).toArray(), curl: 0, grip: 0, trig: 0 });
    const data = { head: { p: [0, eye, 0], q: new THREE.Quaternion(0, 1, 0, 0).toArray() }, hands: [hand(.3), hand(-.3)], root: { y: 0 }, vel: [0, 0, 0] };
    for (let n = 0; n < 40; n++) { av.last -= 14; av.pose(data); }
    LAB.actors.length = 0;
    const off = () => Math.max(...av.body.mat.map((v, i) => Math.abs(v - g.mat[i])));
    LAB.actors.push({ g, body: mine.body, tick: () => { g.update(mine.body); av.pose(data); g.update(mine.body); LAB.lent.off = Math.max(LAB.lent.off, off()); } });
    LAB.lent = { off: 0, wearMs, sameShadow: before.shadow === g.proxy, scale: [before.scale, g.scale], av, mine };
    return { head: [0, eye, d] };
  },
  // bare skulls in a grid, untextured, every league player or every creator slider at both ends: judged from the
  // side, back and top at each level of detail, with the sharpest crease on each cranium measured
  skulls({ who = 'league', lod = 0, from = 'side', heads = [4, 5, 13, 44] } = {}) {
    const pack = core.athlete.vr.ctx.pack, name = lod ? 'skin' + lod : 'skin', m = pack.meshes[name];
    // 'morphs': the untouched head, then every morph in the pack alone at full strength
    // 'drop': a row per league player: the head as it is, then with one of its strongest morphs taken out
    const drop = () => heads.flatMap(i => {
      const [p, t] = TEAMS.flatMap(t => t.players.map(p => [p, t]))[i], w = resolve(p, t, false).morph;
      const top = Object.keys(w).filter(k => w[k]).sort((a, b) => Math.abs(w[b]) - Math.abs(w[a])).slice(0, 9);
      return [[{ name: p.name }, null, w], ...top.map(k => [{ name: `${k} ${w[k].toFixed(2)}` }, null, { ...w, [k]: 0 }])];
    });
    const list = who === 'drop' ? drop() : who === 'morphs' ? [[{ name: 'none' }, null, {}], ...pack.man.morphs.map(k => [{ name: k }, null, { [k]: 1 }])] : who === 'league' ? TEAMS.flatMap(t => t.players.map(p => [p, t])) : [
      ...FACE_KEYS.flatMap(k => [-1, 1].map(v => [{ ...PEOPLE[0], name: k + (v > 0 ? '+' : '-'), look: { ...PEOPLE[0].look, face: { [k]: v } } }])),
      ...[['thin', 224, 72, {}], ['heavy', 178, 140, { big: 1 }], ['old', 196, 92, { age: 42 }], ['young', 196, 92, { age: 19 }]].map(([n, cm, kg, o]) => [{ ...PEOPLE[0], name: n, cm, kg, look: { ...PEOPLE[0].look, ...o } }]),
      ...['l1', 'd1'].map(tone => [{ ...PEOPLE[0], name: 'all+' + tone, look: { ...PEOPLE[0].look, tone, face: Object.fromEntries(FACE_KEYS.map(k => [k, 1])) } }]),
      ...['l1', 'd1'].map(tone => [{ ...PEOPLE[0], name: 'all-' + tone, look: { ...PEOPLE[0].look, tone, face: Object.fromEntries(FACE_KEYS.map(k => [k, -1])) } }]),
    ];
    const idx = [];
    for (let i = 0; i < m.idx.length; i += 3) if ([0, 1, 2].every(k => m.pos[m.idx[i + k] * 3 + 1] > 1.715 && Math.abs(m.pos[m.idx[i + k] * 3]) < .17)) idx.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]);
    const mat = new THREE.MeshStandardMaterial({ color: '#b9b4ae', roughness: .7 }), cols = 10, cell = .27, scores = [];
    const turn = { side: [0, Math.PI / 2, 0], back: [0, Math.PI, 0], top: [Math.PI / 2, 0, 0] }[from];
    list.forEach(([p, team, only], n) => {
      const sh = morphed(pack, name, only ?? resolve(p, team ?? TEAMS[0], false).morph);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(sh.pos.slice(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(sh.nrm, 3)); g.setIndex(idx);
      scores.push([p.name, crease(sh.pos, m, idx)]);
      g.translate(0, -1.865, -.02); g.rotateX(turn[0]); g.rotateY(turn[1]);
      const mesh = new THREE.Mesh(g, mat), rows = Math.ceil(list.length / cols);
      mesh.position.set((n % cols - (cols - 1) / 2) * cell, 1.9 + ((rows - 1) / 2 - Math.floor(n / cols)) * cell, 0);
      scene.add(mesh); LAB.actors.push({ g: { group: mesh, dispose: () => g.dispose() } });
    });
    camera.fov = 14; camera.updateProjectionMatrix();
    scores.sort((a, b) => b[1] - a[1]);
    return { head: [0, 1.9, 0], stats: { morphs: who === 'morphs' || who === 'drop' ? list.map(([p]) => p.name).join(' | ') : undefined, count: list.length, tris: idx.length / 3, sharpest: scores.slice(0, 6), median: scores[scores.length >> 1][1] } };
  },
  // the athlete as it is today, for the before picture
  baseline({ team = 0, i = 0, clip = '102_22' } = {}) {
    const T = TEAMS[team], p = T.players[i], g = new Athlete(core.athlete, p, T, false, {});
    const body = new Body(core.rig, p.look.h);
    pose(body, clip, .4); body.finish(1 / 72); g.update(body); scene.add(g.group);
    LAB.actors.push({ g, body, p });
    return { head: head(g), h: p.look.h };
  },
};
// the largest angle in degrees between two faces that share an edge on the cranium (above the brows or behind the ears)
function crease(pos, m, idx) {
  const edges = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), w = m.weld;
  let worst = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]];
    if (!v.every(i => m.pos[i * 3 + 1] > 1.915 || (m.pos[i * 3 + 2] < -.02 && m.pos[i * 3 + 1] > 1.84))) continue;
    a.fromArray(pos, v[0] * 3); b.fromArray(pos, v[1] * 3); c.fromArray(pos, v[2] * 3);
    const n = b.sub(a).cross(c.sub(a));
    if (n.lengthSq() < 1e-12) continue;
    n.normalize();
    for (let k = 0; k < 3; k++) {
      const i = w[v[k]], j = w[v[(k + 1) % 3]], key = i < j ? i * 65536 + j : j * 65536 + i, other = edges.get(key);
      if (other) worst = Math.max(worst, THREE.MathUtils.radToDeg(n.angleTo(other))); else edges.set(key, n.clone());
    }
  }
  return Math.round(worst);
}
function head(g) { g.group.updateMatrixWorld(); const m = g.head.matrix.elements; return [m[12], m[13], m[14]]; }

// finger contact with the ball, measured on the skinned hands as drawn, in cm: the deepest skin, the deepest finger
// joint and each fingertip's gap (thumb first; negative is inside the ball)
LAB.grip = () => {
  const { fb, ball } = LAB.fp, g = fb.g, geo = g.hands.geometry, A = geo.attributes, M = g.mat, rig = core.rig;
  const B = new THREE.Vector3(...ball), v = new THREE.Vector3(), out = new THREE.Vector3(), m = new THREE.Matrix4(), ji = new THREE.Vector4(), jw = new THREE.Vector4(), acc = new THREE.Vector3();
  const cm = x => +(x * 100).toFixed(2), at = (b, p) => out.copy(p).applyMatrix4(m.fromArray(M, b * 16));
  return rig.side.map(S => {
    const mine = new Set([S.hand, ...S.fingers.flatMap(F => F.b)]), tips = S.fingers.map(() => Infinity);
    let skin = 0, joint = 0;
    for (let i = 0; i < A.position.count; i++) {
      ji.fromBufferAttribute(A.skinIndex, i); jw.fromBufferAttribute(A.skinWeight, i);
      const w = jw.toArray(), top = ji.getComponent(w.indexOf(Math.max(...w)));
      if (!mine.has(top)) continue;
      v.fromBufferAttribute(A.position, i); acc.set(0, 0, 0);
      for (let j = 0; j < 4; j++) if (w[j]) acc.addScaledVector(at(ji.getComponent(j), v), w[j]);
      const d = acc.distanceTo(B) - BR;
      skin = Math.max(skin, -d);
      S.fingers.forEach((F, f) => { if (F.b[2] === top) tips[f] = Math.min(tips[f], d); });
    }
    for (const F of S.fingers) for (const b of F.b) joint = Math.max(joint, BR - at(b, v.fromArray(rig.head[b])).distanceTo(B));
    return { skin: cm(skin), joint: cm(joint), tips: tips.map(cm) };
  });
};
// the real venue in place of the bare floor, built once (the athletes' light is the stage's either way)
let venue = null;
LAB.view = async (name, o = {}) => {
  for (const a of LAB.actors) { scene.remove(a.g.group); a.g.dispose?.(); }
  if (o.venue && !venue) { venue = new Arena(scene, TEAMS[0], TEAMS[7], { renderer: r, camera, kind: o.venue }); await venue.ready; }
  if (venue) venue.g.visible = !!o.venue;
  st.floor.visible = !o.venue;
  if (name === 'baseline') delete core.athlete.vr;
  else if (!core.athlete.vr) await useVrAthletes(app, core);
  LAB.actors = []; app.play = null; LAB.hold = null; camera.fov = 72; camera.updateProjectionMatrix();
  return LAB.views[name](o);
};
// eye and target in world metres; works in the emulated headset and on the flat canvas
LAB.look = (eye, at) => {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...eye), new THREE.Vector3(...at), new THREE.Vector3(0, 1, 0)), q = new THREE.Quaternion().setFromRotationMatrix(m);
  if (window.XRD) { XRD.position.set(...eye); XRD.quaternion.set(q.x, q.y, q.z, q.w); }
  camera.position.set(...eye); camera.quaternion.copy(q);
};
LAB.enter = async () => { const x = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] }); await r.xr.setSession(x); };
LAB.tick = null;
// the filmed athlete, `dt` on: the clip plays in place, and the face does what it is told
LAB.step = (dt, { gaze, talk, blink, mood, still, speed = 0 } = {}) => {
  const A = LAB.act, { a, c, face } = A, db = core.db;
  A.t += still ? 0 : dt;   // still: the body holds, only the face moves
  db.sample(c.s + (A.t * db.fps) % (c.e - c.s - 1), false, PQ, PP);
  a.body.fk({ q: PQ, pel: [0, PP[1], 0] }); a.body.finish(dt || 1 / 72);
  const m = new THREE.Matrix4().makeRotationY(A.yaw), b = new THREE.Matrix4();
  for (let i = 0; i < a.body.mat.length; i += 16) b.fromArray(a.body.mat, i).premultiply(m).toArray(a.body.mat, i);
  a.g.update(a.body);
  a.g.sway.value.z = -speed * .045;   // as the match feeds it (play.js)
  if (talk) face.talk(talk);
  if (blink) face.bt = 0;
  if (mood) face.feel(mood);
  face.update(dt, a.g, null, gaze ?? app.head.toArray());
};
addEventListener('resize', () => { if (r.xr.isPresenting) return; r.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
let last = 0;
r.setAnimationLoop(t => {
  const dt = Math.min(.05, (t - last) / 1000 || 1 / 72); last = t;
  app.head.setFromMatrixPosition((r.xr.isPresenting ? r.xr.getCamera() : camera).matrixWorld);
  for (const a of LAB.actors) if (a.face) { a.face.update(dt, a.g, null, LAB.hold?.gaze ?? app.head.toArray()); if (a.g.mode === 'match') a.g.update(a.body); if (LAB.hold?.face) a.g.face(LAB.hold.face); }
  for (const a of LAB.actors) a.tick?.();
  LAB.tick?.(dt); venue?.update(dt, .25); r.info.reset(); r.render(scene, camera); LAB.frames++;
  LAB.info = { calls: r.info.render.calls, tris: r.info.render.triangles, textures: r.info.memory.textures, geometries: r.info.memory.geometries };
});
loadCore().then(c => { core = LAB.core = app.core = c; document.fonts.ready.then(() => { window.READY = true; }); });
