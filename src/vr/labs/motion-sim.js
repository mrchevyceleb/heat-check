// Motion audit: repeatable scenarios on a real Match at a fixed step, plus measurements. Game modules are
// passed in, so the same file drives the lab, runs in node, and runs against an older copy for before/after.
export const DT = 1 / 60;
const PI = Math.PI, R = .1195;
const AI_LEAD = .38; // ai.js contests(): seconds before the release that a defender goes up at a jumper

export function makeScenes({ HX, FT_X }) {
  const run = (h, x, z, o = {}) => { h.it.x = x; h.it.z = z; h.it.sprint = !!o.sprint; h.it.stance = o.stance || 0; h.it.face = o.face ?? null; };
  const S = {};
  const add = (name, dur, cast, setup, cam) => S[name] = { name, dur, cast, setup, cam: cam || {} };
  const one = (x = 0, z = 0, yaw = 0) => [[0, 0, x, z, yaw]];
  const two = (d = 2, ya = 0, yb = PI) => [[0, 0, 0, 0, ya], [1, 0, 0, d, yb]];
  const attack = (z = 1.1, d = 5.6) => [[0, 2, HX - d, z, PI / 2]];
  // ---- standing and moving
  add('idle', 8, one(), () => {});
  add('hold', 4, one(), W => W.give(W.P[0]));
  add('stance', 4, two(2.6), W => { W.give(W.P[1]); W.P[0].it.stance = 2; });
  add('walk', 4, one(0, -2), W => { run(W.P[0], 0, .4); W.at(2.6, () => run(W.P[0], 0, 0)); });
  add('run', 3.4, one(0, -4), W => { run(W.P[0], 0, 1); W.at(2.2, () => run(W.P[0], 0, 0)); });
  add('sprint', 3.4, one(0, -6), W => { run(W.P[0], 0, 1, { sprint: true }); W.at(2.0, () => run(W.P[0], 0, 0)); });
  add('cut', 3, one(-3, -3), W => { run(W.P[0], 0, 1, { sprint: true }); W.at(1.2, () => run(W.P[0], 1, 0, { sprint: true })); W.at(2.3, () => run(W.P[0], 0, 0)); });
  add('backpedal', 3, one(0, 2), W => { run(W.P[0], 0, -1, { face: 0 }); W.at(2.2, () => run(W.P[0], 0, 0, { face: 0 })); });
  add('slide', 3.6, two(3.2), W => { W.give(W.P[1]); const h = W.P[0], o = { stance: 2, face: 0 }; run(h, 0, 0, o); W.at(.6, () => run(h, 1, 0, o)); W.at(1.6, () => run(h, -1, 0, o)); W.at(2.9, () => run(h, 0, 0, o)); });
  add('turn', 4, one(), W => { const h = W.P[0]; h.it.face = 0; W.at(.8, () => h.it.face = PI / 2); W.at(2, () => h.it.face = -PI / 2); W.at(3.1, () => h.it.face = PI); });
  add('closeout', 3, two(5.5), W => { W.give(W.P[1]); const h = W.P[0]; run(h, 0, 1, { sprint: true, face: 0 }); W.when(() => Math.abs(h.z - W.P[1].z) < 1.6, () => run(h, 0, 0, { stance: 2, face: 0 })); });
  // standing with the ball then going up from there, and turning with it
  add('triple', 3.6, one(HX - 6.5, 0, PI / 2), W => { const h = W.P[0]; W.give(h); W.at(2.2, () => h.shoot({})); });
  add('turnball', 4, one(), W => { const h = W.P[0]; W.give(h); h.it.face = 0; W.at(.8, () => h.it.face = PI / 2); W.at(2, () => h.it.face = -PI / 2); W.at(3.1, () => h.it.face = PI); });
  // ---- ball handling
  add('dribble', 3.5, one(), W => W.dribble(W.P[0]));
  add('dribbleWalk', 3, one(0, -3), W => { W.dribble(W.P[0]); run(W.P[0], 0, .45); });
  add('dribbleL', 3.5, one(), W => W.dribble(W.P[0], 0));
  add('dribbleWalkL', 3, one(0, -3), W => { W.dribble(W.P[0], 0); run(W.P[0], 0, .45); });
  add('dribbleGuarded', 3, two(1.6), W => { W.P[1].it.stance = 2; W.dribble(W.P[0]); });
  add('dribbleRun', 2.6, one(0, -6), W => { W.dribble(W.P[0]); run(W.P[0], 0, 1, { sprint: true }); });
  for (const kind of ['cross', 'btl', 'behind', 'hesi', 'inout', 'step', 'spin'])
    add(kind, 2.2, one(0, -1), W => { W.dribble(W.P[0]); run(W.P[0], 0, .3, { face: 0 }); W.at(.8, () => W.P[0].move(kind)); });
  // ---- shooting and finishing
  const jumper = (name, dur, x, opt) => add(name, dur, one(x, 0, PI / 2), W => { const h = W.P[0]; W.give(h); W.at(.5, () => h.shoot(opt)); });
  jumper('jumper', 2.8, HX - 6.5, {});
  jumper('freethrow', 3.2, FT_X, { ft: true });
  jumper('fadeaway', 2.8, HX - 4.5, { kind: 'fade', dx: -1, dz: 0 });
  add('pumpfake', 2.6, one(HX - 6, 0, PI / 2), W => { const h = W.P[0]; W.give(h); W.at(.4, () => h.fake()); W.at(1.5, () => h.fake()); });
  const finish = (name, z, d, at, fn, dur = 2.6) => add(name, dur, attack(z, d), W => {
    const h = W.P[0]; W.dribble(h); const dx = HX - h.x, dz = -h.z, l = Math.hypot(dx, dz);
    run(h, dx / l, dz / l, { sprint: true }); W.when(() => h.rim < at, () => { run(h, 0, 0); fn(h, W); });
  });
  finish('layup', 1.6, 6, 3.0, h => h.layup({}));
  finish('eurostep', .4, 6, 3.4, h => h.layup({ euro: 1 }));
  finish('floater', .3, 6.5, 4.0, h => h.layup({ kind: 'floater' }));
  finish('hook', 2.2, 4.6, 2.9, h => h.layup({ kind: 'hook' }));
  for (const kind of ['one', 'two', 'windmill', 'cradle', 'reverse']) finish('dunk_' + kind, .5, 6, 2.7, h => h.dunk({ kind }), 3.2);
  add('alleyoop', 3.2, [[0, 2, HX - 5, 1.5, PI / 2], [0, 0, HX - 6, -3.5, PI / 3]], W => {
    const [d, p] = W.P; W.dribble(p); run(d, .9, -.3, { sprint: true });
    W.when(() => d.rim < 3.4, () => { run(d, 0, 0); d.dunk({ kind: 'lob', lob: true }); p.pass(d, 'oop'); });
  });
  // ---- passing, rebounding, defence
  for (const kind of ['chest', 'bounce', 'lob'])
    add('pass_' + kind, 2.6, two(5), W => { const [a, b] = W.P; W.give(a); W.at(.5, () => a.pass(b, kind)); });
  add('rebound', 2.4, one(), W => { const h = W.P[0]; W.ballOn = true; W.M.ball.set([0, 3.9, .35]); W.M.ball.free([0, 1.2, 0]); W.M.flt = { type: 'loose', t: 0, reb: true }; W.at(.35, () => h.leap('reb')); });
  add('block', 2.6, two(1.25), W => { const [a, b] = W.P; W.give(b); W.at(.5, () => b.shoot({})); W.at(.95, () => a.leap('block', { face: 0 })); });
  add('contest', 2.6, two(1.15), W => { const [a, b] = W.P; W.give(b); a.it.stance = 2; W.at(.4, () => a.hup = 1.0); W.at(1.2, () => b.shoot({})); W.at(1.65, () => a.leap('contest', { face: 0 })); });
  add('steal', 2.4, two(1.15), W => { const [a, b] = W.P; W.dribble(b); a.it.stance = 2; W.at(.8, () => a.steal()); });
  add('screen', 3, [[0, 3, 0, 1.6, PI], [1, 0, 0, -1.2, 0]], W => {
    const [s, d] = W.P; s.scr = true; run(d, .05, 1, { face: 0 }); W.at(2, () => run(d, 0, 0));
  });
  add('bump', 3, two(3.4), W => { const [a, b] = W.P; W.dribble(a); run(a, 0, 1, { sprint: true }); run(b, 0, -.5, { stance: 2, face: PI }); W.at(2, () => { run(a, 0, 0); run(b, 0, 0, { stance: 2 }); }); });
  add('boxout', 3, two(.75, PI, PI), W => { const [a, b] = W.P; W.M.reb = null; a.boxing = b; run(b, 0, -.35, { face: PI }); a.it.stance = 2; });
  add('stagger', 2.6, one(), W => W.at(.4, () => W.P[0].stagger(1, -.4, 1.1)));
  // ---- people
  for (const n of ['happy', 'flex', 'highfive']) add('emote_' + n, 3, one(), W => W.at(.2, () => W.P[0].emote(n, 3)));
  add('ftline', 3, [[0, 0, FT_X, 0, PI / 2], [1, 3, HX - 2.55, 2.99, PI], [1, 4, HX - 2.55, -2.99, 0]], W => { W.M.phase = 'ft'; W.M.ft = { h: W.P[0], s: 1, st: 'set' }; W.give(W.P[0]); });
  // ---- additions for a human nearby (skipped on builds without them)
  const me = () => [0, 1.75, 1.6];
  const need = (name, dur, cast, fnName, setup) => { add(name, dur, cast, setup); S[name].needs = fnName; };
  need('look', 3.5, one(0, 0, -.9), 'lookAt', W => W.at(.6, () => W.P[0].lookAt(me(), 2.4)));
  need('callball', 3, one(), 'callForBall', W => W.at(.4, () => W.P[0].callForBall(2)));
  need('point', 3, one(), 'pointAt', W => W.at(.4, () => W.P[0].pointAt([2.5, 1.2, 1.5], 1.8)));
  need('handInFace', 3, two(1.2), 'contestAt', W => { const [a] = W.P; a.it.stance = 2; W.at(.5, () => a.contestAt([0, 1.85, 1.2], 1.6)); });
  need('bumped', 2.4, one(), 'bumped', W => W.at(.5, () => W.P[0].bumped(-1, 0, 1)));
  need('lurch', 2.4, one(), 'lurch', W => { W.P[0].it.stance = 2; W.at(.5, () => W.P[0].lurch(1, 0, 1)); });
  need('five', 4, one(0, 0, 0), 'greet', W => W.at(.4, () => W.P[0].greet('five', () => [.25, 1.85, .95])));
  need('fistbump', 4, one(0, 0, 0), 'greet', W => W.at(.4, () => W.P[0].greet('bump', () => [-.2, 1.35, .9])));
  need('fall', 5, one(), 'fall', W => W.at(.4, () => W.P[0].fall(0, -1)));
  need('helpup', 7, [[0, 0, 0, 0, 0], [0, 1, 0, 2.2, PI]], 'helpUp', W => { const [a, b] = W.P; W.at(.3, () => a.fall(0, -1)); W.at(1.0, () => b.helpUp(a)); });
  need('bench', 4, one(), 'bench', W => { const h = W.P[0]; h.update = dt => h.bench(0, 0, 0, dt, W.t > 2 ? 1 : 0); }); // seated life: caller drives it, no seat mesh here
  // ---- long looks at players doing "nothing", and jumps at a shot timed the way the AI times them
  const faceOff = (d, x = HX - 6) => [[1, 0, x + d, 0, -PI / 2], [0, 0, x, 0, PI / 2]]; // defender, then the shooter attacking +x
  add('threat', 6, faceOff(1.5), W => { const [d, a] = W.P, o = { stance: 2, face: -PI / 2 }; W.give(a); run(d, 0, 0, o); for (const [t, z] of [[2, .5], [2.6, 0], [4, -.5], [4.6, 0]]) W.at(t, () => run(d, 0, z, o)); });
  add('followthrough', 4.5, one(HX - 6.5, 0, PI / 2), W => { const h = W.P[0]; W.give(h); W.at(.5, () => h.shoot({})); });
  add('deadball', 5, [[0, 0, 0, 0, 0], [1, 0, 1.6, .8, -2]], W => { W.M.phase = 'dead'; W.give(W.P[0]); });
  for (const [name, kind, gap] of [['blockAI', 'block', 1.15], ['contestAI', 'contest', 1.3]]) add(name, 3, faceOff(gap), W => { const [d, a] = W.P; W.give(a); d.it.stance = 2; run(d, 0, 0, { stance: 2, face: -PI / 2 }); W.at(.3, () => d.hup = .5); W.at(.6, () => a.shoot({})); W.when(() => a.act?.type == 'shot' && a.act.tR - a.act.t < AI_LEAD, () => d.leap(kind, { face: -PI / 2, vx: -.3 })); });
  // ---- standing about: what a headset sees for most of a game, several together so copies would show
  const ref = W => { const h = W.P[W.P.length - 1]; h.isRef = true; return h; };
  add('tipwait', 8, [[0, 0, -.6, 0, PI / 2], [1, 0, .6, 0, -PI / 2], ...[[0, 1, 40], [1, 1, 80], [0, 2, 130], [1, 2, 170], [0, 3, 215], [1, 3, 260], [0, 4, 305], [1, 4, 345]].map(([t, i, a]) => [t, i, 2.1 * Math.cos(a * PI / 180), 2.1 * Math.sin(a * PI / 180), Math.atan2(-Math.cos(a * PI / 180), -Math.sin(a * PI / 180))]), [0, 5, 0, -.62, 0]],
    W => { W.M.phase = 'pre'; W.M.ball.set([0, 1.1, -.62]); ref(W); });
  add('offball', 9, [[0, 1, -1.5, 0, 0], [0, 3, 1.5, 0, 0], [0, 2, 0, 0, 0]], W => { W.M.ball.set([0, 1.2, 7]); });
  add('guardstill', 9, faceOff(1.4), W => { const [d, a] = W.P; W.give(a); run(d, 0, 0, { stance: 2, face: -PI / 2 }); });
  add('deadwait', 9, [[0, 1, -1.8, 0, 0], [1, 1, 1.8, 0, 0], [0, 2, -.6, 0, 0], [1, 2, .6, 0, 0]], W => { W.M.phase = 'dead'; W.M.ball.set([0, .12, 7]); });
  // down both lane lines facing in, the shooter last with the ball
  add('lineup', 9, [...[3, 1.6, 4.4].flatMap((d, i) => [[0, i + 1, HX - d, -2.75, 0], [1, i + 1, HX - d, 2.75, PI]]), [0, 4, FT_X, 0, PI / 2]],
    W => { const h = W.P[6]; W.M.phase = 'ft'; W.M.ft = { h, s: 1, st: 'set' }; W.give(h); });
  return S;
}

export function makeSim({ Match, Hooper, TEAMS, rng, rig, db, clipEvents, HX, FT_X, mesh }) {
  const scenes = makeScenes({ HX, FT_X });
  let EV = null;
  function world(name, seed = 7) {
    const sc = scenes[name];
    Math.random = rng(1); EV ||= clipEvents(rig, db);
    Math.random = rng(seed);
    const M = new Match({ rig, db, teams: [TEAMS[0], TEAMS[1]], ev: EV });
    M.on = [[], []];
    M.coach = [0, 1].map(() => ({ reset() {}, think() {} })); // casts are too small for team play
    const P = sc.cast.map(([t, i, x, z, yaw = 0]) => { const h = M.squad[t][i]; M.on[t].push(h); h.place(x, z, yaw); return h; });
    if (mesh) for (const h of P) h.body.measure?.(mesh); // older trees have no solver to feed
    Object.assign(M, { phase: 'live', clock: 999, sc: 24, poss: sc.cast[0][0], fc: true, practice: true });
    M.ball.set([0, 1.2, 6]);
    const W = {
      sc, M, P, t: 0, ev: [], ballOn: false,
      at(t, fn) { this.ev.push({ test: () => this.t >= t - 1e-6, fn }); },
      when(test, fn) { this.ev.push({ test, fn }); },
      give(h) { M.ball.holder = h; h.bal = [-.2, 1.1, .32]; h.dr.live = false; h.dr.dead = false; h.hand = 1; this.ballOn = true; },
      dribble(h, hand = 1) { this.give(h); h.startDribble(hand); },
      step() {
        for (const e of this.ev) if (!e.done && e.test()) { e.done = true; e.fn(); }
        M.time += DT; M.gameT += DT; if (M.flt) M.flt.t += DT;
        M.collide(DT);
        const b = M.ball, H = b.holder;
        if (H) H.update(DT);
        for (const h of M.all) if (h !== H) h.update(DT);
        if (this.ballOn) { b.update(DT, (k, v, s) => M.ballEv(k, v, s)); if (!b.holder && M.flt) M.loose(DT); }
        this.t += DT;
      },
    };
    sc.setup(W);
    return W;
  }
  const supported = name => !scenes[name].needs || typeof Hooper.prototype[scenes[name].needs] === 'function';
  const skin = mesh && handSkin(mesh, rig);
  return { scenes, world, supported, meter: W => meter(W, rig, skin) };
}

// ------------------------------------------------------------------ measurements
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(a[0], a[1], a[2]), crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], nm3 = a => { const l = len(a) || 1; return a.map(v => v / l); };
const rot = (q, i, [x, y, z]) => { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx]; };
// the hand's own skin, from the player mesh: per hand, the vertices each finger's end segment owns and all of them
function handSkin(mesh, rig) {
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes, P = position.array, I = skinIndex.array, W = skinWeight.array;
  return rig.side.map(S => {
    const of = new Map([[S.hand, -1]]); S.fingers.forEach((F, f) => F.b.forEach((b, i) => of.set(b, f * 3 + i)));
    const out = [];
    for (let v = 0; v < P.length / 3; v++) {
      let best = 0; for (let j = 1; j < 4; j++) if (W[v * 4 + j] > W[v * 4 + best]) best = j;
      const tag = of.get(I[v * 4 + best]);
      if (tag === undefined) continue;
      let sum = 0; for (let j = 0; j < 4; j++) sum += W[v * 4 + j];
      out.push({ tag, p: [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], b: [0, 1, 2, 3].map(j => I[v * 4 + j]), w: [0, 1, 2, 3].map(j => W[v * 4 + j] / sum) });
    }
    return out;
  });
}
// how deep the deepest skin of one hand is in the ball, and how far each fingertip segment (index to pinky) stands off it
function touchOf(skin, M, ball) {
  let deep = 0, at = -1; const off = [1, 1, 1, 1];
  for (const v of skin) {
    let x = 0, y = 0, z = 0;
    for (let j = 0; j < 4; j++) {
      const w = v.w[j]; if (!w) continue;
      const o = v.b[j] * 16, [a, b, c] = v.p;
      x += w * (M[o] * a + M[o + 4] * b + M[o + 8] * c + M[o + 12]); y += w * (M[o + 1] * a + M[o + 5] * b + M[o + 9] * c + M[o + 13]); z += w * (M[o + 2] * a + M[o + 6] * b + M[o + 10] * c + M[o + 14]);
    }
    const d = Math.hypot(x - ball[0], y - ball[1], z - ball[2]) - R;
    if (-d > deep) { deep = -d; at = v.tag; }
    const f = Math.floor(v.tag / 3); if (f > 0 && v.tag % 3 === 2 && d < off[f - 1]) off[f - 1] = d;
  }
  return { deep, at, off };
}
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ptSeg = (p, a, b) => { const d = sub(b, a), t = clamp01(dot(sub(p, a), d) / (dot(d, d) || 1)); return len(sub(p, lerp3(a, b, t))); };
function segSeg(p1, q1, p2, q2) {
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2), den = a * e - b * b;
  let s = den > 1e-9 ? clamp01((b * f - c * e) / den) : 0, t = (b * s + f) / (e || 1);
  if (t < 0) { t = 0; s = clamp01(-c / (a || 1)); } else if (t > 1) { t = 1; s = clamp01((b - c) / (a || 1)); }
  return len(sub(lerp3(p1, q1, s), lerp3(p2, q2, t)));
}
const NAMES = ['pelvis', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r', 'spine_01'];
const ACC = { hand: [['hand_l', 'hand_r'], 250], elbow: [['lowerarm_l', 'lowerarm_r'], 160], knee: [['calf_l', 'calf_r'], 160], foot: [['foot_l', 'foot_r'], 250], head: [['head'], 60], pelvis: [['pelvis'], 60] };

function meter(W, rig, skin) {
  const ix = rig.ix;
  const st = W.P.map(() => ({ p: [], q: null, n: {}, stance: [0, 0], cyc: 9, frozen: 0 }));
  const m = {
    slide: 0, stance: 0, slideMax: 0, fast: 0, foot: 0, acc: {}, pops: 0, popPeak: 0, flipE: 0, flipK: 0, backK: 0,
    popBy: {}, gapN: 0, gap: 0, gapMax: 0, fingerIn: 0, skinIn: 0, tipGap: 0, tipSum: 0, tipN: 0, deepF: 0, farF: 0, handF: 0, deepBy: {}, ballPen: 0, ballPenF: 0, limbPen: 0, limbPenF: 0, pairPen: 0, floor: 0, frozen: 0, frames: 0, touch: [], worst: {},
  };
  for (const k in ACC) m.acc[k] = [0, 0];
  const note = (k, v, t) => { if (!m.worst[k] || v > m.worst[k][0]) m.worst[k] = [Math.round(v * 100) / 100, Math.round(t * 100) / 100]; };
  return {
    m,
    sample() {
      if (W.t < .3) { W.P.forEach((h, i) => { st[i].lastPh = h.dr.ph; }); return; } // hands are still arriving after the set-up
      m.frames++;
      const b = W.M.ball, ball = [b.s.x, b.s.y, b.s.z], caps = [];
      W.P.forEach((h, pi) => {
        const S = st[pi], B = h.body, sc = h.sc, J = {};
        for (const n of NAMES) J[n] = B.wpos(ix[n]);
        const t = W.t, airborne = h.y > .02 || !!(h.act && h.act.nofoot);
        // planted-foot sliding: horizontal travel of whatever part of the foot is on the floor
        const [p1, p2] = S.p;
        if (p1) for (let k = 0; k < 2; k++) {
          const s = k ? 'r' : 'l', a = J['foot_' + s], toe = J['ball_' + s], a1 = p1['foot_' + s], toe1 = p1['ball_' + s];
          const down = [], vel = (x, y) => Math.hypot(x[0] - y[0], x[2] - y[2]) / DT;
          if (!airborne && toe[1] < .055 * sc) down.push(vel(toe, toe1));
          if (!airborne && a[1] < .118 * sc) down.push(vel(a, a1));
          if (down.length) { const v = Math.min(...down); m.slide += v * DT; m.stance += DT; S.stance[k] += v * DT; m.foot++; if (v > .25) m.fast++; }
          else S.stance[k] = 0;
          if (S.stance[k] > m.slideMax) { m.slideMax = S.stance[k]; note('slide', S.stance[k] * 100, t); }
          const low = Math.max(.03 * sc - toe[1], .098 * sc - a[1], 0);
          if (low > m.floor) { m.floor = low; note('floor', low * 100, t); }
        }
        // acceleration spikes
        if (p2) for (const k in ACC) for (const n of ACC[k][0]) {
          const a = len([0, 1, 2].map(i => J[n][i] - 2 * p1[n][i] + p2[n][i])) / (DT * DT);
          if (a > m.acc[k][1]) { m.acc[k][1] = a; note('acc_' + k, a, t); }
          if (a > ACC[k][1]) m.acc[k][0]++;
        }
        // local rotation pops and frozen poses (core joints)
        const q = [];
        for (let j = 0; j < 22; j++) {
          const c = rig.core[j], p = rig.par[c], g = B.gq, i = c * 4, o = p * 4;
          if (p < 0) { q.push([g[i], g[i + 1], g[i + 2], g[i + 3]]); continue; }
          const ax = -g[o], ay = -g[o + 1], az = -g[o + 2], aw = g[o + 3], bx = g[i], by = g[i + 1], bz = g[i + 2], bw = g[i + 3];
          q.push([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz]);
        }
        if (S.q) {
          let sum = 0;
          for (let j = 1; j < 22; j++) {
            const d = Math.min(1, Math.abs(q[j][0] * S.q[j][0] + q[j][1] * S.q[j][1] + q[j][2] * S.q[j][2] + q[j][3] * S.q[j][3])), deg = 2 * Math.acos(d) * 57.2958;
            sum += deg;
            if (deg > 20) { m.pops++; m.popBy[NAMES_CORE[j]] = (m.popBy[NAMES_CORE[j]] || 0) + 1; note('pop_' + NAMES_CORE[j], deg / DT, t); }
            if (deg / DT > m.popPeak) { m.popPeak = deg / DT; m.peakAt = NAMES_CORE[j] + '@' + t.toFixed(2); }
          }
          S.frozen = sum / 21 < .004 ? S.frozen + DT : 0; if (S.frozen > m.frozen) m.frozen = S.frozen;
        }
        S.q = q;
        // elbow / knee bend planes, in the body frame
        const c = Math.cos(h.yaw), sn = Math.sin(h.yaw), loc = v => [c * v[0] - sn * v[2], v[1], sn * v[0] + c * v[2]];
        const leftHip = sub(J.thigh_l, J.thigh_r), ll = len(leftHip);
        for (const [key, a, e, w] of [['eL', 'upperarm_l', 'lowerarm_l', 'hand_l'], ['eR', 'upperarm_r', 'lowerarm_r', 'hand_r'], ['kL', 'thigh_l', 'calf_l', 'foot_l'], ['kR', 'thigh_r', 'calf_r', 'foot_r']]) {
          const u = sub(J[e], J[a]), l = sub(J[w], J[e]), n = crs(u, l), L = len(n), bend = Math.asin(Math.min(1, L / (len(u) * len(l) || 1)));
          const nl = L > 1e-6 ? loc([n[0] / L, n[1] / L, n[2] / L]) : null, prev = S.n[key];
          if (nl && prev && bend > .35 && prev.bend > .35) {
            const ang = Math.acos(Math.max(-1, Math.min(1, dot(nl, prev.n)))) * 57.2958;
            if (ang > 30) { if (key[0] == 'e') m.flipE++; else m.flipK++; note('flip_' + key, ang, t); }
          }
          if (key[0] == 'k' && L > 1e-6 && bend > .4 && dot(n, leftHip) / (L * ll) < -.45) { m.backK++; note('backknee', bend * 57, t); }
          S.n[key] = nl ? { n: nl, bend } : null;
        }
        // hands on the ball
        const A = h.act, mine = b.holder === h;
        const gapOf = k => len(sub(B.toWorld(B.palmLocal(k)), ball)) - R;
        let hands = [];
        if (mine && !h.pas) {
          if (!A && !h.dr.live) hands = [0, 1];
          else if (A && A.type == 'shot' && !A.done && A.t > .15) hands = [h.shotHand];
          else if (A && A.type == 'layup' && !A.done && A.t > .15) hands = [A.hand];
          else if (A && A.type == 'dunk' && A.t > .15 && A.stage <= 1) hands = A.two ? [0, 1] : [A.hand];
        } else if (mine && h.pas && h.pas.t / h.pas.T < .9) hands = [0, 1];
        for (const k of hands) { const g = gapOf(k); m.gapN++; m.gap += Math.abs(g); if (Math.abs(g) > m.gapMax) { m.gapMax = Math.abs(g); note('gap', g * 100, t); } }
        if (mine && !A && !h.pas && h.dr.live && !h.dr.mv) { // did the hand really meet the ball this bounce?
          if (h.dr.ph < S.lastPh) { if (S.cyc < 9) m.touch.push(S.cyc); S.cyc = 9; }
          S.cyc = Math.min(S.cyc, gapOf(h.hand)); S.lastPh = h.dr.ph;
        }
        if (mine) for (const side of rig.side) for (const f of side.fingers) for (const bone of [f.b[1], f.b[2]]) {
          const d = R - len(sub(B.wpos(bone), ball));
          if (d > m.fingerIn) { m.fingerIn = d; note('finger', d * 100, t); }
        }
        // skin against leather, for every hand that owns the ball this frame
        const owns = mine ? (hands.length ? hands : !A && !h.pas && h.dr.live && !h.dr.mv && gapOf(h.hand) < .012 ? [h.hand] : []) : [];
        for (const k of skin ? owns : []) {
          const hit = touchOf(skin[k], B.mat, ball); let gap = 0;
          for (const d of hit.off) { const g = Math.max(0, d); m.tipSum += g; m.tipN++; gap = Math.max(gap, g); }
          const deep = hit.deep;
          if (deep > .005) { const part = hit.at < 0 ? 'palm' : `${'timrp'[Math.floor(hit.at / 3)]}${hit.at % 3 + 1}`; m.deepBy[part] = (m.deepBy[part] || 0) + 1; }
          m.handF++; if (deep > .005) m.deepF++; if (gap > .01) m.farF++;
          if (deep > m.skinIn) { m.skinIn = deep; note('skin', deep * 100, t); }
          if (gap > m.tipGap) { m.tipGap = gap; note('tip', gap * 100, t); }
        }
        // ball through the body
        const big = 1 + h.p.look.big * .12, head = lerp3(J.neck_01, J.head, 1.55);
        const torso = [['torso', J.pelvis, J.spine_02, .125 * big], ['chest', J.spine_02, J.neck_01, .135 * big], ['head', J.head, head, .095]];
        const legs = [];
        for (const s of ['l', 'r']) legs.push(['thigh_' + s, J['thigh_' + s], J['calf_' + s], .072 * big], ['shin_' + s, J['calf_' + s], J['foot_' + s], .05]);
        const arms = [];
        for (const s of ['l', 'r']) arms.push(['fore_' + s, J['lowerarm_' + s], J['hand_' + s], .035], ['hand_' + s, J['hand_' + s], B.wpos(ix['middle_01_' + s]), .03]);
        if (W.ballOn && (mine || (W.M.flt && W.M.flt.by === h && W.M.flt.t < .25))) {
          let worst = 0, what = '';
          for (const [n, a, e, r] of [...torso, ...legs]) { const d = r * sc + R - ptSeg(ball, a, e); if (d > worst) { worst = d; what = n; } }
          if (worst > .02) m.ballPenF++;
          if (worst > m.ballPen) { m.ballPen = worst; note('ball_' + what, worst * 100, t); }
        }
        // arms through the body, legs through each other
        let worst = 0, what = '';
        for (const [n, a, e, r] of arms) for (const [n2, a2, e2, r2] of [...torso, ...legs]) {
          const d = (r + r2 * .9) * sc - segSeg(a, e, a2, e2); if (d > worst) { worst = d; what = n + '~' + n2; }
        }
        for (const i of [0, 1]) for (const j of [2, 3]) { const d = (legs[i][3] + legs[j][3]) * .85 * sc - segSeg(legs[i][1], legs[i][2], legs[j][1], legs[j][2]); if (d > worst) { worst = d; what = legs[i][0] + '~' + legs[j][0]; } }
        if (worst > .02) m.limbPenF++;
        if (worst > m.limbPen) { m.limbPen = worst; note('limb_' + what, worst * 100, t); }
        caps[pi] = [...torso, ...legs, ...arms].map(([n, a, e, r]) => [n, a, e, r * sc]);
        S.p = [J, p1];
      });
      for (let i = 0; i < caps.length; i++) for (let j = i + 1; j < caps.length; j++) {
        let worst = 0, what = '';
        for (const [n, a, e, r] of caps[i]) for (const [n2, a2, e2, r2] of caps[j]) { const d = r + r2 - segSeg(a, e, a2, e2); if (d > worst) { worst = d; what = n + '~' + n2; } }
        if (worst > m.pairPen) { m.pairPen = worst; note('pair_' + what, worst * 100, W.t); }
      }
    },
    report() {
      const cm = v => Math.round(v * 1000) / 10, ft = m.foot || 1;
      return {
        slideCmPerS: m.stance ? cm(m.slide / m.stance) : 0, slideMaxCm: cm(m.slideMax), slidingPct: Math.round(m.fast / ft * 100),
        spikes: Object.fromEntries(Object.entries(m.acc).map(([k, [n, p]]) => [k, [n, Math.round(p)]])),
        pops: m.pops, popBy: m.popBy, popPeakDegS: Math.round(m.popPeak), peakAt: m.peakAt, flipElbow: m.flipE, flipKnee: m.flipK, backKnee: m.backK,
        gapCm: m.gapN ? cm(m.gap / m.gapN) : null, gapMaxCm: m.gapN ? cm(m.gapMax) : null,
        dribbleTouchCm: m.touch.length ? cm(m.touch.reduce((a, b) => a + Math.max(0, b), 0) / m.touch.length) : null,
        fingerInCm: cm(m.fingerIn), skinInCm: cm(m.skinIn), tipGapMaxCm: cm(m.tipGap), tipGapCm: m.tipN ? cm(m.tipSum / m.tipN) : null, deepFrames: m.deepF, deepBy: m.deepBy, farFrames: m.farF, handFrames: m.handF, ballPenCm: cm(m.ballPen), ballPenFrames: m.ballPenF, limbPenCm: cm(m.limbPen), limbPenFrames: m.limbPenF,
        pairPenCm: cm(m.pairPen), floorCm: cm(m.floor), frozenS: Math.round(m.frozen * 10) / 10, frames: m.frames, worst: m.worst,
      };
    },
  };
}
const NAMES_CORE = ['pelvis', 'spine1', 'spine2', 'spine3', 'neck', 'head', 'clavL', 'armL', 'foreL', 'handL', 'clavR', 'armR', 'foreR', 'handR', 'thighL', 'calfL', 'footL', 'toeL', 'thighR', 'calfR', 'footR', 'toeR'];
