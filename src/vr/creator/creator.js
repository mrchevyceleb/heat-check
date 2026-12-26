// The character creator: your player, life size, in your own corner of the locker room. The `ui` lane draws the
// controls; this file owns the room, the figure, what it does, and the history of the spec being edited.
import * as THREE from 'three';
import { Avatar } from '../body/body.js';
import { HOUSE } from '../body/variety.js';
import { makeBall } from '../arena/ball.js';
import { R_BALL } from '../../rig.js';
import { rng, clamp } from '../../math.js';
import { TONES } from '../../league.js';
import { createPlayer, POS, ARCHETYPES, ARCH_FOR, BUILD, defaultKg } from '../meta/players.js';
import { freshSpec } from '../ui/screens/creator.js';
import { buildRoom } from './room.js';
import { OPTIONS, PRESETS, FACE_KEYS, FACES, FACE_IDS, HAIR, BEARDS, HAIR_COLOURS, EYE_COLOURS, INK_SPOTS, KICKS, getPath, setPath } from './options.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion();
const ease = (dt, tau) => 1 - Math.exp(-dt / tau), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const UP = V(0, 1, 0), clone = structuredClone, ZM = -1.1;          // the mirror stands this far in front of you

// poses in the figure's own headset frame (+x its right, -z its front), metres from its eyes, for 1.96 m.
// A hand with no position is on the ball, palm facing n, fingers along f.
const P = (p, n, f) => ({ p: p && V(...p), n: V(...n).normalize(), f: V(...f).normalize() });
const POSE = {
  rest: { hand: [P([-.27, -.86, -.02], [1, 0, 0], [0, -1, -.1]), P([.27, -.86, -.02], [-1, 0, 0], [0, -1, -.1])] },
  hip: { ball: V(.31, -.74, -.04), hand: [P([-.27, -.86, 0], [1, 0, 0], [0, -1, -.1]), P(null, [-1, .12, 0], [0, -.4, -1])] },
  chest: { ball: V(0, -.52, -.3), hand: [P(null, [.75, -.35, -.55], [.2, .41, -.89]), P(null, [-.75, -.35, -.55], [-.2, .41, -.89])] },
  arms: { hand: [P([-.2, -.44, -.33], [0, 1, 0], [.12, .18, -1]), P([.2, -.44, -.33], [0, 1, 0], [-.12, .18, -1])] },
  spread: { hand: [P([-.86, -.33, -.03], [0, -1, 0], [-1, 0, -.05]), P([.86, -.33, -.03], [0, -1, 0], [1, 0, -.05])] },
};
// what each tab wants to see: distance, pose, how far it turns itself to show a profile
const FOCUS = {
  Identity: [1.7, 'hip', 0], Body: [2.5, 'spread', .5], Face: [.75, 'rest', .8], Skin: [.75, 'rest', .6], 'Eyes & brows': [.65, 'rest', .15], Hair: [.9, 'rest', 1.3],
  Beard: [.75, 'rest', .9], Ink: [1.25, 'arms', .5], Gear: [1.6, 'arms', .5], Shoes: [1.5, 'hip', .7], Scouting: [2.1, 'chest', .3],
};
// the screen's list: ours, and the position and play style the game adds
function controls(spec) {
  const list = OPTIONS.filter(o => o.group === 'Identity');
  if (spec.pos) list.push({ key: 'pos', label: 'Position', group: 'Identity', type: 'choice', cols: 5, options: POS.map(k => ({ v: k, label: k })) },
    { key: 'arch', label: 'Play style', group: 'Identity', type: 'choice', options: ARCH_FOR[spec.pos].map(k => ({ v: k, label: ARCHETYPES[k][0] })) });
  return list.concat(OPTIONS.filter(o => o.group !== 'Identity'));
}

const blend = (a, b, t) => Object.fromEntries(['cauc', 'asian', ...FACE_KEYS].map(k => [k, (PRESETS[a][k] ?? 0) * (1 - t) + (PRESETS[b][k] ?? 0) * t]));
const sculpt = () => Object.fromEntries(['cauc', 'asian', ...FACE_KEYS].map(k => [k, 0]));

let ball;
const tmp = V(), tn = V(), tf = V(), tq = Q(), bq = Q(), mat = new THREE.Matrix4(), eu = new THREE.Euler(), mx = V(), my = V(), mz = V(), at = V();
// the palm pose a headset would report: it looks down -z of the hand, the palm down -y (f is squared to n in place)
const palm = (n, f, out) => { f.addScaledVector(n, -f.dot(n)).normalize(); return out.setFromRotationMatrix(mat.makeBasis(mx.crossVectors(n, f), my.copy(n).negate(), mz.copy(f).negate())); };
const flip = v => (v.z = -v.z, v);

export class Creator {
  constructor(app, spec) {
    this.app = app;
    const s = spec ? clone(spec) : freshSpec();
    s.look ??= {};
    for (const o of OPTIONS) if (o.def != null && getPath(s, o.key) === undefined) setPath(s, o.key, o.def);
    Object.assign(s.look, { custom: true, seed: s.look.seed ?? Math.floor(Math.random() * 1e6) });
    this.spec = s; s.view = { show: 'live' };
    this.first = clone(s); this.last = clone(s); this.past = []; this.lastKey = ''; this.lastAt = 0;
    this.t = 0; this.due = 0; this.reacted = 0; this.nod = 0; this.back = 0;
    this.group = 'Identity'; [this.dist, this.pose, this.sway] = FOCUS.Identity; this.at = this.dist; this.turn = 0; this.psi = 0; this.roll = 0;
    this.hand = [0, 1].map(k => ({ p: V(k ? .27 : -.27, -.86, 0), n: V(k ? -1 : 1, 0, 0), f: V(0, -1, 0) }));
    this.ball = { s: V(0, -9, 0) }; this.local = V(.31, -.74, -.04);
    this.data = { head: { p: [0, 0, 0], q: [0, 0, 0, 1] }, hands: [0, 1].map(() => ({ on: true, p: [0, 0, 0], q: [0, 0, 0, 1], curl: 0, grip: 0, trig: 0 })), root: { y: 0 }, vel: [0, 0, 0] };
    this.shadow = { core: app.core, scene: app.scene, head: app.head, play: { M: { ball: this.ball } } };
  }

  async enter() {
    const app = this.app;
    this.room = buildRoom(HOUSE);
    this.ballMesh = ball ??= makeBall(app.renderer);
    const bars = [[1.32, .012, 0, 2.34], [1.32, .012, 0, .006], [.012, 2.34, -.655, 1.17], [.012, 2.34, .655, 1.17]];
    this.mirrorFrame = new THREE.Group();
    const trim = new THREE.MeshBasicMaterial({ color: new THREE.Color(.16, .4, .85) });
    for (const [w, h, x, y] of bars) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, 1.32), h, .012), trim); m.position.set(x, y, ZM); this.mirrorFrame.add(m); }
    this.mirrorFrame.visible = false;
    app.scene.add(this.room.group, this.ballMesh, this.mirrorFrame);
    // the arena and its ball step out while you are in here
    const mine = new Set([this.room.group, this.ballMesh, this.mirrorFrame, app.rig, app.ui?.root, app.ui?.pointers?.mesh]);
    this.hidden = app.scene.children.filter(o => o.visible && !o.isLight && !mine.has(o));
    for (const o of this.hidden) o.visible = false;
    if (app.rig.rotation) this.rig = [app.rig.position.clone(), app.rig.rotation.clone()];
    this.xr = null;
    // a portrait fill from the front while you are looking at a face; the court gets its own light back after
    const fill = app.stage?.fill;
    if (fill) { this.fill = fill.position.clone(); fill.position.set(.5, .3, 1).setLength(18); }
    this.fig = this.make(this.spec);
  }

  exit() {
    const app = this.app;
    this.fig?.remove(); this.before?.remove(); this.fig = this.before = null;
    app.scene.remove(this.room.group, this.ballMesh, this.mirrorFrame);
    this.room.dispose(); this.mirrorFrame.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); });
    for (const o of this.hidden) o.visible = true;
    if (this.fill) app.stage.fill.position.copy(this.fill);
    if (this.rig) { app.rig.position.copy(this.rig[0]); app.rig.rotation.copy(this.rig[1]); }
  }

  // the figure is built from the same player the match will be handed
  make(spec) {
    this.room.label(spec.name, spec.num);
    const t = performance.now(), fig = new Avatar(this.shadow, createPlayer({ ...spec, r: null }), { team: HOUSE, home: true, stance: ['flex', 0] }, 'hero');
    this.buildMs = performance.now() - t;
    return fig;
  }

  // ---------------------------------------------------------------- the spec
  get(key) { return getPath(this.spec, key); }
  set(key, v) { setPath(this.spec, key, v); this.changed(key, v); }

  // one step of history; a slider held down is one step
  record(key) {
    if (key !== this.lastKey || this.t - this.lastAt > 1) { this.past.push(this.last); if (this.past.length > 60) this.past.shift(); }
    this.lastKey = key; this.lastAt = this.t;
  }

  commit() {
    this.last = clone(this.spec); this.due = this.t + .22;
    if (this.t - this.reacted > 2.5) { this.reacted = this.t; this.nod = 1; this.fig?.face.feel(Math.random() < .5 ? 'smirk' : 'smile', 1.5, .3, .8); }
    if (this.screen) this.screen.props.options = controls(this.spec);     // play styles follow the position, undo included
    this.app.ui?.redraw();
  }

  // called after the value is already in the spec
  changed(key, v) {
    if (key === 'view.do') { this.spec.view.do = ''; return v === 'roll' ? this.randomize() : this.undo(); }
    if (key === 'view.show') return this.show(v);
    this.record(key);
    const L = this.spec.look;
    if (key === 'look.preset' || key === 'look.preset2' || key === 'look.blend') {
      const a = L.preset ?? L.preset2 ?? 'atlas';
      L.face = blend(a, L.preset2 ?? a, L.blend ?? 0);
      if (L.photo) L.face.cauc = L.face.asian = 0;         // the shapes move the photographed bones, not their origin
    }
    if (key === 'look.photo') {                            // a photographed head starts exactly as photographed
      L.face = v ? sculpt() : blend(L.preset ?? 'atlas', L.preset2 ?? L.preset ?? 'atlas', L.blend ?? 0);
      if (v) { L.tone = FACES[v][2]; L.age = FACES[v][1]; }
    }
    if (key === 'num') this.back = this.t + 2.6;
    const near = /ink\.calf/.test(key) ? 1.4 : /ink\.(neck|chest)/.test(key) ? 1.1 : /look\.(hb|gog)$/.test(key) ? .95 : 0;
    if (near) this.dist = near;
    this.commit();
  }

  undo() {
    const s = this.past.pop();
    if (!s) return;
    const view = this.spec.view;
    for (const k of Object.keys(this.spec)) delete this.spec[k];
    Object.assign(this.spec, clone(s), { view });
    this.lastKey = '';
    this.commit();
  }

  randomize() {
    this.record('randomize'); this.lastKey = '';
    const R = rng(Math.floor(Math.random() * 1e9)), r = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)], maybe = (p, n) => R() < p ? 1 + Math.floor(R() * n) : 0;
    const s = this.spec, L = s.look, faces = Object.keys(PRESETS), tone = pick(Object.keys(TONES)), dark = tone[0] === 'd', blendT = r(0, .7), a = pick(faces), b = pick(faces);
    s.cm = clamp(Math.round((BUILD[s.pos]?.cm ?? 197) + r(-8, 8)), 178, 224); s.kg = clamp(Math.round(defaultKg(s.cm) + r(-8, 10)), 72, 140);
    const photo = pick(FACE_IDS.filter(k => FACES[k][0] === tone[0]));
    Object.assign(L, {
      seed: Math.floor(R() * 1e6), big: r(0, .6), lean: r(.1, .8), wing: r(-.6, .6), age: clamp(FACES[photo][1] + Math.round(r(-3, 7)), 19, 42), preset: a, preset2: b, blend: blendT, photo, face: sculpt(),
      tone, shade: r(-.3, .3), under: r(-.5, .5), freckles: R() < (dark ? .04 : .2) ? r(.3, .9) : 0, moles: r(0, .5), scar: maybe(.12, 4),
      eyeC: pick(dark ? EYE_COLOURS.slice(0, 3) : EYE_COLOURS)[0], browS: R() < .7 ? 0 : Math.floor(R() * 5), browY: r(-.3, .3),
      hair: pick(HAIR)[0], hairC: pick(HAIR_COLOURS.slice(0, dark ? 3 : 10))[0], hl: r(0, .8), beard: pick(BEARDS)[0], beardC: 'hair',
      ink: Object.fromEntries(INK_SPOTS.map(([k]) => [k, 0])),
      hb: maybe(.2, 1), bandC: pick(['#101114', '#f2f2f2', 'team', 'trim']), gog: maybe(.08, 2), sl: maybe(.3, 3), slC: pick(['#101114', '#f2f2f2', 'team']),
      wb: maybe(.25, 3), lg: maybe(.12, 3), kn: maybe(.15, 3), sock: r(.18, .34), sockC: pick(['#f4f4f4', '#141518', 'team']), shoe: Math.floor(R() * 5), kicks: pick(KICKS)?.v ?? null,
    });
    for (let i = 0; i < 6; i++) { const k = pick(FACE_KEYS); L.face[k] = clamp(L.face[k] + r(-.3, .3), -1, 1); }
    if (R() < .35) for (let i = maybe(1, 3); i > 0; i--) L.ink[pick(INK_SPOTS)[0]] = 1 + Math.floor(R() * 7);
    this.commit();
  }

  show(v) {
    this.spec.view.show = v;
    if (v === 'before') this.before ??= this.make(this.first);
    this.fig.visible = v !== 'before';
    if (this.before) this.before.visible = v === 'before';
    this.mirrorFrame.visible = v === 'mirror';
    this.room.label(this.spec.name, this.spec.num);
    this.app.ui?.redraw();
  }

  result() {
    const s = clone(this.spec);
    delete s.view;
    return s;
  }

  focus(group) {
    this.group = group;
    [this.dist, this.pose, this.sway] = FOCUS[group] ?? FOCUS.Identity;
    this.turn = 0;
  }

  // ---------------------------------------------------------------- every frame
  get screen() { return this.app.ui?.stack.find(x => x.name === 'creator'); }

  frame(dt) {
    const app = this.app; this.t += dt;
    const s = this.screen?.s;
    if (s?.group && s.group !== this.group) this.focus(s.group);
    if (!!app.session !== this.xr) { this.xr = !!app.session; this.wait = .3; }
    if (this.wait > 0 && (this.wait -= dt) <= 0) this.recentre();
    if (!app.session) this.peek();
    this.grab();
    if (this.due && this.t > this.due) {
      this.due = 0;
      const old = this.fig;
      this.fig = this.make(this.spec); old.remove();
      this.fig.visible = this.spec.view.show !== 'before';
    }
    this.drive(dt);
  }

  // you stand at the room's origin looking down -z, whichever way you happen to face at home
  recentre() {
    const { rig, camera, head } = this.app;
    if (!rig.rotation) return;
    if (!this.app.session) { rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); return; }
    camera.getWorldDirection(tmp);
    const yaw = Math.atan2(-tmp.x, -tmp.z) - rig.rotation.y, mine = rig.worldToLocal(tmp.copy(head));
    const y = mine.y;
    mine.applyAxisAngle(UP, -yaw);
    rig.rotation.set(0, -yaw, 0); rig.position.set(-mine.x, 0, -mine.z); rig.updateMatrixWorld(true);
    head.set(0, y, 0);
    this.app.ui?.recentre();
  }

  // without a headset: stand where you would and drag to look around
  peek() {
    const { camera, drag } = this.app;
    if (!drag) return;
    camera.position.set(0, 1.66, 0); camera.rotation.set(drag.y - .12, drag.x, 0, 'YXZ');
  }

  // hold a grip: sideways turns your player, pulling brings them closer
  grab() {
    let h = null;
    for (const x of this.app.tracker?.hand ?? []) if (x.on && x.grip > .6) h = x;
    if (h && h === this.gripped) {
      this.turn += (h.p.x - this.hx) * 3.2; this.dist = clamp(this.dist - (h.p.z - this.hz) * 2.5, .65, 3.2); this.sway = 0;
    }
    this.gripped = h;
    if (h) { this.hx = h.p.x; this.hz = h.p.z; }
  }

  drive(dt) {
    const app = this.app, show = this.spec.view.show, fig = show === 'before' ? this.before : this.fig, me = app.tracker?.head;
    if (!fig) return;
    const eye = fig.stand.head * fig.g.scale + .08, size = fig.g.scale / .98, lefty = this.spec.hand === 'L';
    if (show === 'mirror' && app.session && me) return this.copy(fig, me, eye);

    const z0 = -this.at, step = (this.gripped ? 3 : .8) * dt;
    this.at += clamp(this.dist - this.at, -step, step);
    const z = -this.at, turned = this.t < this.back;
    this.psi += wrap(this.turn + (turned ? Math.PI : Math.sin(this.t * .55) * .55 * this.sway) - this.psi) * ease(dt, .18);
    const theta = this.psi + Math.PI;
    bq.setFromAxisAngle(UP, theta);

    // it looks at you, breathes and nods when you change something
    const d = this.data;
    this.nod = Math.max(0, this.nod - dt * 1.4);
    const to = wrap(Math.atan2(app.head.x, app.head.z - z) - this.psi), lookAt = Math.abs(to) < 1.9 ? clamp(to, -.65, .65) : 0;
    const pitch = clamp(Math.atan2(app.head.y - eye, Math.hypot(app.head.x, app.head.z - z)), -.3, .3) * .8 - Math.sin(this.nod * Math.PI) * .1;
    tq.setFromEuler(eu.set(pitch, theta + lookAt, Math.sin(this.t * .37) * .025, 'YXZ')).toArray(d.head.q);
    tmp.set(0, 0, -.09 * size).applyQuaternion(bq).add(tn.set(0, eye + Math.sin(this.t * 1.5) * .004, z)).toArray(d.head.p);
    d.vel[2] = dt > 0 ? (z - z0) / dt : 0;

    // ball first, then the hands: the ones on the ball ride it; wider/heavier builds hold their hands and ball clear of chest and hips
    const pose = POSE[this.pose], m = lefty && this.pose === 'hip' ? -1 : 1, e = ease(dt, .18);
    const B = fig.g.v?.morph?.build, big = fig.g.v?.morph?.big ?? 0;
    const bulkX = (B ? Math.max(0, Math.max(B.wide, B.chest, B.waist, B.hip) - 1) * .24 : 0) + Math.max(0, big - .2) * .045;
    const bulkZ = (B ? Math.max(0, Math.max(B.chest, B.waist) - 1) * .18 : 0) + Math.max(0, big - .2) * .04;
    if (pose.ball) {
      tmp.copy(pose.ball).multiplyScalar(size).setX(pose.ball.x * size * m);
      if (this.pose === 'hip') tmp.x += Math.sign(tmp.x || m) * bulkX * size;
      if (this.pose === 'chest') tmp.z -= bulkZ * size;
    } else tmp.set(.52 * (lefty ? -1 : 1), R_BALL - eye, -.12);
    this.local.lerp(tmp, e);
    this.roll += ((Math.sin(this.t * 1.15) > 0 ? 0 : Math.PI) - this.roll) * ease(dt, .3);
    for (const k of [0, 1]) {
      const want = pose.hand[m < 0 ? 1 - k : k], h = this.hand[k], out = d.hands[k];
      tn.copy(want.n).x *= m; tf.copy(want.f).x *= m;
      if (this.pose === 'arms') tn.set(Math.sin(this.roll) * (k ? -1 : 1), Math.cos(this.roll), 0);
      h.n.lerp(tn, e).normalize(); h.f.lerp(tf, e).normalize();
      if (want.p) {
        tmp.copy(want.p).multiplyScalar(size).setX(want.p.x * size * m);
        if (this.pose === 'rest' || this.pose === 'hip') tmp.x += Math.sign(tmp.x) * bulkX * size;
        else if (this.pose === 'arms') { tmp.x += Math.sign(tmp.x) * bulkX * .6 * size; tmp.z -= bulkZ * size; }
      } else tmp.copy(this.local).addScaledVector(tn, -(R_BALL + .004)).addScaledVector(tf.addScaledVector(tn, -tf.dot(tn)).normalize(), -.015);
      h.p.lerp(tmp, e);
      tn.copy(h.n).applyQuaternion(bq); tf.copy(h.f).applyQuaternion(bq);
      palm(tn, tf, tq).toArray(out.q);
      tmp.copy(h.p).applyQuaternion(bq).add(tn.set(0, eye, z)).toArray(out.p);
      out.on = true; out.grip = out.trig = 0;
    }
    this.ball.s.copy(this.local).applyQuaternion(bq).add(tn.set(0, eye, z));
    this.ballMesh.visible = true; this.ballMesh.position.copy(this.ball.s); this.ballMesh.rotation.set(.5, this.psi + .8, .2);
    fig.yaw = this.psi; fig.work = 0;
    fig.pose(d);
  }

  // the mirror: your head and hands, the other way round, on your player's frame
  copy(fig, me, eye) {
    const d = this.data, stand = me.stand || 1.7, size = eye / stand;
    at.set(me.p.x, eye + (me.p.y - stand) * size, 2 * ZM - me.p.z);
    const f = flip(tf.set(0, 0, -1).applyQuaternion(me.q)), u = flip(tn.set(0, 1, 0).applyQuaternion(me.q));
    tq.setFromRotationMatrix(mat.makeBasis(mx.crossVectors(f, u), u, mz.copy(f).negate())).toArray(d.head.q);
    at.toArray(d.head.p); d.vel[2] = 0;
    for (const k of [0, 1]) {
      const h = this.app.tracker.hand[1 - k], out = d.hands[k];
      out.on = h.on; out.grip = h.grip; out.trig = h.trig;
      if (!h.on) continue;
      flip(tmp.copy(h.p).sub(me.p)).multiplyScalar(size).add(at).toArray(out.p);
      palm(flip(tn.copy(h.n)), flip(tf.copy(h.f)), tq).toArray(out.q);
    }
    this.ball.s.set(0, -9, 0); this.ballMesh.visible = false;
    fig.pose(d);
  }
}

// app.go('creator', { spec?, onDone? })
export const creatorMode = {
  async enter(app, o = {}) {
    const c = this.c = new Creator(app, o.spec);
    this.app = app; this.leaving = false;
    await c.enter();
    app.ui.open('creator', {
      values: c.spec, options: controls(c.spec),
      onChange: (key, v, values) => { c.spec = values; c.changed(key, v); },
      onDone: async () => { const out = c.result(); this.leaving = true; await app.go('title'); o.onDone?.(out); },
    });
    c.spec = c.screen.s.values ??= c.spec;      // the screen edits this very object
  },
  frame(dt) {
    this.c.frame(dt);
    if (!this.leaving && !this.c.screen) { this.leaving = true; this.app.go('title'); }
  },
  exit() { this.c?.exit(); this.c = null; },
};
