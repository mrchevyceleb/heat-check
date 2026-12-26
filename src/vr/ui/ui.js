// World-space UI: screens, placement around the player, poke and ray interaction, sound and haptics.
//   ui = new UI(app); await ui.ready; each frame: ui.frame(dt)
import * as THREE from 'three';
import { loadAtlas } from './atlas.js';
import { Panel } from './panel.js';
import { Pointers } from './pointers.js';
import { DIST, LIFT } from './theme.js';
import { SCREENS } from './screens/index.js';
import { World } from './world.js';
import { Wrist } from './wrist.js';
import { settings, bind } from './data.js';
import { titleMode } from './title.js';

const JUMPS = ['title', 'exhibition', 'career', 'slots', 'tournament', 'custom', 'practice', 'online', 'join', 'settings', 'firstrun', 'height', 'tutorial', 'creator'];
// where each panel sits around you: yaw (rad, + is left), height from your eyes (m)
const PLACE = { main: [0, -.17], left: [.86, -.17], right: [-.86, -.17], top: [0, .2], low: [0, -.47],
  beside: [-.94, -.17],   // a right board tall and wide enough to cross the main one's corner at the usual angle
  wingL: [.62, -.17], wingR: [-.62, -.17],     // wings: nothing in the middle but what you are looking at
  farL: [1.25, -.17], farR: [-1.25, -.17] };   // the mirror: your reflection stays clear with a 0.4 m step either way
// A menu over a game stands farther off, a little smaller and lower, and lower again if you are looking down when
// it opens, as you are at your wrist: its title is in view without lifting your head.
const AT = { far: 1, size: 1, dy: 0 }, OVER = { far: 1.25, size: .9, dy: -.08 };
const v = new THREE.Vector3(), d = new THREE.Vector3(), t = new THREE.Vector3(), moved = new THREE.Matrix4();
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const newHand = () => ({ key: null, press: null, drag: null, armed: false, fired: false, spent: null, z: {}, stick: 0 });

export class UI {
  constructor(app, { fonts } = {}) {
    this.app = app; this.root = new THREE.Group(); this.root.name = 'ui'; app.scene.add(this.root);
    this.stack = []; this.panels = {}; this.visible = []; this.busy = [false, false]; this.hands = [newHand(), newHand()];
    this.pending = []; this.touch = []; this.every = this.since = this.fade = 0; this.aside = false; this.t = 0; this.anchor = null; this.lost = 0; this.settle = 0; this.wasXR = false; this.used = new Set();
    this.pointers = new Pointers(app); this.rode = new THREE.Matrix4(); this.rodeYaw = 0;   // the rig your menus were last placed against
    this.at = AT;
    bind(app);
    // core's mode table is the plug: centre court for the title, and a way to start a game that ends this one first
    if (app.modes) Object.assign(app.modes, { title: titleMode, match: { enter: (a, cfg) => a.startMatch(cfg) } });
    const jump = async (name) => {
      if (name === 'creator') return app.go('creator');          // a place, not just a panel
      if (app.modeName === 'creator') await app.go('title');
      this.open(name);
    };
    app.debug?.add?.({ group: 'UI', label: 'Open screen', kind: 'pick', options: JUMPS, get: () => this.screen, set: jump });
    this.ready = loadAtlas(fonts).then((atlas) => { this.atlas = atlas; this.world = new World(this); this.wrist = new Wrist(this); });
  }
  get isOpen() { return this.stack.length > 0; }
  get screen() { return this.stack[this.stack.length - 1]?.name ?? null; }
  open(name, props = {}) { if (!this.isOpen) this.anchor = null; this.stack = [{ name, props, s: {} }]; this.dirty = this.fresh = true; }
  push(name, props = {}) { this.stack.push({ name, props, s: {} }); this.dirty = this.fresh = true; }
  replace(name, props = {}) { this.stack[this.stack.length - 1] = { name, props, s: {} }; this.dirty = this.fresh = true; }
  // backing out of the last menu at the title lands on the front page, never on nothing
  back() { this.stack.pop(); this.dirty = this.fresh = true; if (!this.stack.length && this.app.modeName === 'title') this.open('title'); }
  close() { this.stack.length = 0; this.dirty = true; }
  redraw() { this.dirty = true; }
  toast(text, ms) { this.world?.toast(text, ms); }
  note(text, ms) { this.world?.toast(text, ms, true); }
  event(name, data) { this.world?.event(name, data); }           // match events: calls and cues
  sound(name, at, gain = 1) {
    if (name) this.app.audio?.play(name, { at, gain: .55 * gain, rate: name === 'ui_back' ? .75 : 1 });
  }
  pulse(i, strength, ms) { this.pointers.pulse(i, strength, ms); }

  // ---- building (only when something changed)
  panel(slot, w, h) {
    let p = this.panels[slot];
    if (!p) {
      p = this.panels[slot] = new Panel(this.atlas, slot === 'main' ? 2400 : 1100); p.name = slot; p.visible = false; this.root.add(p);
      p.material.depthTest = false;                  // a menu in use is never hidden by your own arm, or anybody else's
    }
    if (!p.visible || this.fresh) { p.pop = 0; p.popV = 0; p.anims.clear(); }
    p.snap = !p.visible; p.visible = true; this.used.add(p);
    return p.begin(w, h);
  }
  build() {
    this.dirty = false; this.used.clear(); this.onBack = null; this.onStick = null; this.every = this.since = 0;
    const top = this.stack[this.stack.length - 1];
    this.at = this.app.play && top?.name !== 'loading' ? OVER : AT;
    if (top) {
      if (!this.anchor) this.recentre();
      const screen = SCREENS[top.name];
      if (!screen) throw new Error(`no screen "${top.name}"`);
      screen(this, top.s, top.props);
    }
    this.visible.length = 0;
    for (const p of Object.values(this.panels)) {
      if (!this.used.has(p)) { p.visible = false; continue; }
      p.end(); this.visible.push(p);
    }
    if (this.fresh) for (const h of this.hands) { h.key = null; h.press = h.drag = null; h.armed = false; }
    this.fresh = false;
  }

  // ---- placement
  head() {
    const c = this.app.camera; c.getWorldPosition(v); c.getWorldDirection(d);
    return Math.atan2(-d.x, -d.z);
  }
  recentre() {
    const yaw = this.head(), dip = this.app.play ? Math.max(0, Math.min(.16, (-d.y - .3) * .5)) : 0;
    this.anchor = { x: v.x, z: v.z, yaw, dip, eye: Math.max(.9, Math.min(2.3, v.y)) }; this.lost = 0; this.mark();
  }
  mark() { const rig = this.app.rig; this.rode.copy(rig.matrixWorld).invert(); this.rodeYaw = rig.rotation.y; }
  // the game runs on behind some cards: the stick and the snap turn carry your menus with you, or you walk past them
  ride() {
    const rig = this.app.rig, A = this.anchor;
    rig.updateWorldMatrix(true, false);
    if (A) {
      moved.multiplyMatrices(rig.matrixWorld, this.rode);
      v.set(A.x, A.eye, A.z).applyMatrix4(moved); A.x = v.x; A.eye = v.y; A.z = v.z;
      A.yaw = wrap(A.yaw + rig.rotation.y - this.rodeYaw);
      for (const p of this.visible) p.position.applyMatrix4(moved);
    }
    this.mark();
  }
  follow(dt) {
    const yaw = this.head(), A = this.anchor, title = this.screen === 'title';
    const away = Math.abs(wrap(yaw - A.yaw)) > (title ? 2.3 : 1.45) || Math.hypot(v.x - A.x, v.z - A.z) > (title ? 1.2 : .75) || Math.abs(v.y - A.eye) > .4;
    this.lost = away ? this.lost + dt : 0;
    if (this.lost > 1.1) this.recentre();
  }
  place(dt) {
    const A = this.anchor, at = this.at, D = DIST * settings().menuDistance * at.far, k = D / DIST * at.size, glide = 1 - Math.exp(-dt * 9);
    for (const p of this.visible) {
      const [yawOff, dy] = PLACE[p.name], yaw = A.yaw + yawOff;
      t.set(A.x - Math.sin(yaw) * D, A.eye + (dy + at.dy) * k - A.dip, A.z - Math.cos(yaw) * D);
      if (p.snap) { p.position.copy(t); p.snap = false; } else p.position.lerp(t, glide);
      p.lookAt(A.x, A.eye, A.z);
      p.popV += ((1 - p.pop) * 340 - p.popV * 25) * dt; p.pop += p.popV * dt;
      p.scale.setScalar(k * (.86 + .14 * p.pop) * (1 - .12 * this.fade));
      p.material.uniforms.uOpacity.value = Math.min(1, p.pop * 1.6) * (1 - this.fade);
      p.updateMatrixWorld(); (p.inverse ??= new THREE.Matrix4()).copy(p.matrixWorld).invert();
    }
  }

  // ---- interaction
  hit(p, x, y) {
    for (let i = p.widgets.length - 1; i >= 0; i--) { const w = p.widgets[i]; if (x >= w.x0 && x <= w.x1 && y >= w.y0 && y <= w.y1) return w; }
    return null;
  }
  find(p, id) { for (let i = 0; i < p.widgets.length; i++) if (p.widgets[i].id === id) return p.widgets[i]; return null; }
  hover(ptr, w) { if (w.quiet) return; this.pulse(ptr.i, .12, 8); this.sound('ui_move', ptr.near ? ptr.tip : ptr.point, .35); }
  click(ptr, w) { this.pulse(ptr.i, .65, 18); this.sound(w.sound, ptr.near ? ptr.tip : ptr.point); if (w.on) this.pending.push(w.on); }
  drag(ptr, p, w, x) { if (w.drag(p.mmx(x))) { this.pulse(ptr.i, .22, 7); this.sound('ui_move', ptr.tip, .3); this.redraw(); } }

  interact() {
    const touch = this.touch; touch.length = 0;
    if (this.fade < .5) for (const p of this.visible) touch.push(p);
    if (this.wrist.active) touch.push(this.wrist.panel);
    for (const p of touch) for (let i = 0; i < p.widgets.length; i++) { const a = p.widgets[i].a; a.hover = a.down = false; a.poke = -1; }
    for (const ptr of this.pointers.p) {
      const h = this.hands[ptr.i];
      ptr.near = ptr.hit = false; this.busy[ptr.i] = false;
      if (!ptr.on) { h.press = h.drag = h.key = null; h.z = {}; continue; }
      // poke: is the fingertip at a panel?
      let best = null, bz = 0, bx = 0, by = 0;
      for (const p of touch) {
        if (p === this.wrist.panel && ptr.i === this.wrist.hand) continue;
        t.copy(ptr.tip).applyMatrix4(p.inverse);
        const z = t.z * p.scale.x, was = h.z[p.name] ?? -1;
        h.z[p.name] = z;
        if (Math.abs(t.x) < p.wmm / 2000 + .015 && Math.abs(t.y) < p.hmm / 2000 + .015 && z < .075 && z > -.07 && (!best || Math.abs(z) < Math.abs(bz))) { best = p; bz = z; bx = t.x; by = t.y; h.was = was; }
      }
      // a trigger press keeps the pointer until it lets go, or until the fingertip reaches the button first
      if (best && (!h.press || bz < .0036)) this.poke(ptr, h, best, bx, by, bz); else this.ray(ptr, h);
      this.sticks(ptr, h);
    }
    if (this.pending.length) this.dirty = true;       // a handler ran: show what it changed
    while (this.pending.length) this.pending.shift()();
  }
  poke(ptr, h, p, x, y, z) {
    ptr.near = true; this.busy[ptr.i] = true;
    if (h.press) { h.press = null; h.armed = true; h.fired = false; }
    if (h.drag) {
      const w = h.drag.p === p && (ptr.down || z < .035) && this.find(p, h.drag.id);
      if (w) { w.a.hover = true; w.a.poke = Math.max(.0012, Math.min(LIFT, z)); this.drag(ptr, p, w, x); return; }
      h.drag = null;
    }
    // the trigger already took this push: touching needs a new one, begun a centimetre further out
    if (h.spent !== null) { h.spent = Math.min(h.spent, z); if (!ptr.down && z > h.spent + .01) h.spent = null; }
    const w = this.hit(p, x, y), key = w && p.name + '/' + w.id;
    if (key !== h.key) { h.key = key; h.armed = h.was > LIFT * .7; h.fired &&= z < LIFT; if (w && !w.disabled) this.hover(ptr, w); }
    if (!w || w.disabled) return;
    w.a.hover = true;
    // an arm held out puts your hand in poking range of the card: the trigger has to work there too
    if (!ptr.pressed) {
      if (h.spent !== null) return;
      if (z > LIFT + .005) { h.armed = true; h.fired = false; return; }
      if (!h.armed || z >= LIFT) return;
      w.a.poke = Math.max(.0012, z);
      if (h.fired || z >= .0036) return;
    } else if (h.fired && z < LIFT) return;   // your fingertip already pressed this: a squeeze on top is the same press
    h.fired = !ptr.pressed; if (ptr.pressed) h.spent = z;
    if (w.drag) { h.drag = { p, id: w.id }; this.pulse(ptr.i, .5, 14); this.drag(ptr, p, w, x); } else this.click(ptr, w);
  }
  ray(ptr, h) {
    h.drag = h.spent = null;
    let best = null, bd = 6, bx = 0, by = 0;
    for (const p of this.touch) {
      if (p === this.wrist.panel && ptr.i === this.wrist.hand) continue;
      t.copy(ptr.o).applyMatrix4(p.inverse); d.copy(ptr.d).transformDirection(p.inverse);
      if (d.z > -.08 || t.z <= 0) continue;
      const s = -t.z / d.z, x = t.x + d.x * s, y = t.y + d.y * s, held = h.press?.p === p && this.find(p, h.press.id)?.drag;
      if (held) { best = p; bd = s * p.scale.x; bx = x; by = y; break; } // a slider keeps following off its edge
      if (Math.abs(x) <= p.wmm / 2000 && Math.abs(y) <= p.hmm / 2000 && s * p.scale.x < bd) { best = p; bd = s * p.scale.x; bx = x; by = y; }
    }
    if (best) { ptr.hit = true; ptr.point.copy(ptr.o).addScaledVector(ptr.d, bd); this.busy[ptr.i] = true; }
    const w = best && this.hit(best, bx, by), key = w ? best.name + '/' + w.id : null;
    if (h.press) {
      const pw = this.find(h.press.p, h.press.id);
      if (pw && ptr.down) { if (pw.drag && best === h.press.p) this.drag(ptr, best, pw, bx); pw.a.hover = true; pw.a.down = !!pw.drag || key === h.press.key; }
      else { if (pw && !pw.drag && !pw.disabled && key === h.press.key) { this.click(ptr, pw); h.spent = h.z[best.name]; } h.press = null; this.busy[ptr.i] = true; }
    } else if (w && !w.disabled) {
      if (key !== h.key) this.hover(ptr, w);
      w.a.hover = true;
      if (ptr.pressed) {
        h.press = { p: best, id: w.id, key }; w.a.down = true; this.pulse(ptr.i, .35, 10);
        if (w.drag) this.drag(ptr, best, w, bx);
      }
    }
    h.key = key;
  }
  sticks(ptr, h) {
    const dir = ptr.stickY > .7 ? 1 : ptr.stickY < -.7 ? -1 : 0;
    if (dir && !h.stick && this.busy[ptr.i] && this.onStick) this.onStick(dir);
    h.stick = dir;
    if (ptr.backPressed && this.isOpen) {
      if (this.onBack) { this.sound('ui_back', ptr.o); this.pending.push(this.onBack); }
    }
  }

  frame(dt) {
    if (!this.atlas) return;
    dt = Math.min(dt, 1 / 30); this.t += dt;
    const xr = this.app.renderer.xr.isPresenting;
    if (xr && !this.wasXR) this.settle = 4;           // head pose is real a few frames after the session starts
    this.wasXR = xr;
    if (this.settle && !--this.settle) { this.anchor = null; this.dirty = this.fresh = true; }
    this.pointers.update();
    this.ride();
    if (this.every && (this.since += dt) > this.every) this.dirty = true;   // live readouts
    if (this.dirty) this.build();
    this.fade += ((this.aside ? 1 : 0) - this.fade) * Math.min(1, dt * 9);   // menus step aside for the ball
    if (this.visible.length) { this.follow(dt); this.place(dt); }
    this.wrist.frame(dt);
    this.interact();
    for (const p of this.touch) p.animate(dt, this.t);
    this.world.frame(dt);
    // no beams over the loading card: nothing on it to press, and it keeps to three draws with the floor
    const menus = this.visible.length > 0 && this.fade < .5 && !(this.screen === 'loading' && !this.visible[0].widgets.length);
    this.pointers.draw(menus || this.wrist.active, !menus);
  }
}
