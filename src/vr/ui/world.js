// Things said in the world during play: referee calls, the announcer's ticker, the wide-open cue, the
// practice shot card, the way to turn and the online warning about a poor line. Nothing is stuck to your nose: calls
// keep the bearing they were raised on. In play everything hangs below eye level, so it can never cover a rim or a net,
// and it draws over the bodies down there, from near enough that few of them stand in front of it.
import * as THREE from 'three';
import { Panel } from './panel.js';
import { C, DIST, T } from './theme.js';
import { settings, meIn } from './data.js';
import { HX, BB_T } from '../../court.js';

const head = new THREE.Vector3(), dir = new THREE.Vector3();
const RAD = 180 / Math.PI;

function makeSign(ui, name, capacity) {
  const p = new Panel(ui.atlas, capacity);
  p.name = name; p.visible = false; p.renderOrder = 18; p.material.depthTest = false; ui.root.add(p);
  return { p, left: 0, age: 0, yaw: 0, dist: 2, dy: 0 };
}
function draw(sign, w, h, paint) {
  sign.p.anims.clear(); paint(sign.p.begin(w, h)); sign.p.end();
}
function raise(sign, secs, dist, dy, yaw, play = null) {
  Object.assign(sign, { left: secs, age: 0, dist, dy, yaw, play });
  sign.p.visible = true;
}

export class World {
  constructor(ui) {
    this.ui = ui; this.play = null; this.t = 0; this.called = -1; this.open = false; this.look = 0;
    this.call = makeSign(ui, 'call', 500); this.ticker = makeSign(ui, 'ticker', 260);
    this.card = makeSign(ui, 'shot', 600); this.cue = makeSign(ui, 'cue', 80);
    this.link = makeSign(ui, 'link', 160); this.turn = makeSign(ui, 'turn', 80); this.turnAt = this.next = null; this.away = this.side = 0; this.line = ''; this.net = null; this.rtt = this.ponged = this.poor = this.slowFor = 0; this.lostLine = false; this.said = '';
    draw(this.cue, 330, 104, (p) => {
      p.rect(8, 8, 314, 66, C.ok, { r: 33 });
      p.rect(8, 8, 314, 66, C.white, { r: 33, ring: 4, z: .001 });
      p.text('WIDE OPEN', 165, 41, 40, C.ink, { face: 'big', align: 'center', z: .002 });
      p.tri(165, 88, 34, 24, 'down', C.ok);
    });
  }

  // a fresh match: hear its events and its ball
  attach(play) {
    this.play = play; this.called = -1; this.open = false;       // the cue must not read the match that just ended
    // A game runs a frame before we see it, so only drop what was said for another one.
    for (const s of [this.call, this.card, this.ticker]) {
      if (s.play !== play && !(s === this.ticker && !play && this.noted)) s.left = 0;   // a menu's note stays with the menu
    }
    this.next = null;
    if (!play) return;
    play.on?.('*', (d, type) => { if (this.play === play) this.event(type, d); });
    const ball = play.M?.ball;
    ball?.on?.('release', () => {
      // the ball has already left the grip here, so ask your own hands what they just threw
      const r = this.play === play && this.ui.app.modeName === 'practice' && play.user?.hands?.r;
      if (r && r.kind === 'shot') this.shot(r.quality);
    });
  }

  yawNow() {
    this.ui.app.camera.getWorldDirection(dir);
    return Math.atan2(-dir.x, -dir.z);
  }

  event(type, d) {
    const team = (i) => this.play?.T?.[i]?.name ?? '';
    if (type === 'foul') this.say(d.charge ? 'CHARGE' : d.and1 ? 'AND ONE' : 'FOUL', d.charge || !d.and1 ? d.by?.p.name : d.on?.p.name);
    else if (type === 'violation') this.say(String(d.k).replace(' VIOLATION', ''), `${team(d.t)} violation`);
    else if (type === 'oob') this.say('OUT OF BOUNDS', `${team(d.t)} ball`);
    else if (type === 'dunk' && d.h === meIn(this.play)) this.say(d.kind === 'two' ? 'TWO-HAND SLAM!' : 'SLAM DUNK!');
  }

  // referee call: big, short, gone in two seconds
  say(title, sub = '') {
    if (!settings().calls || this.ui.isOpen) return;
    this.called = this.t; this.title = title; this.paintCall(sub);
    this.ticker.left = 0; this.next = null;                          // a call speaks alone
    raise(this.call, 2.3, 1.8, -.29, this.yawNow(), this.ui.app.play ?? null);
  }
  paintCall(sub) {
    draw(this.call, 520, 160, (p) => {
      p.rect(14, 22, 500, 130, C.black, { r: 16, a: .45, soft: 14, z: -.006 });
      p.rect(8, 10, 504, 92, C.hot, { r: 10, skew: .12, z: -.001 });
      for (let i = 0; i < 5; i++) { p.rect(14 + i * 18, 10, 9, 92, C.white, { skew: .12, z: 0 }); p.rect(416 + i * 18, 10, 9, 92, C.white, { skew: .12, z: 0 }); }
      p.text(this.title, 260, 57, T.hero, C.white, { face: 'big', align: 'center', maxW: 290, z: .002, outline: C.hotDeep });
      if (!sub) return;
      p.rect(40, 106, 440, 44, C.ink, { r: 8, a: .95 });
      p.text(sub, 260, 128, T.head, C.paper, { face: 'head', align: 'center', maxW: 420 });
    });
  }

  // Toasts are the announcer, and never talk over a menu. A note is a menu answering a button press.
  // One message at a time, and never the same words twice.
  toast(text, ms = 2600, note = false) {
    if (!text) return;
    if (!note && this.call.left > 0) {
      // the line that goes with a call raised this instant is its second row; anything later waits for the call to end
      if (this.t !== this.called) this.next = [text, ms];
      else if (text.toUpperCase() !== this.title) this.paintCall(text);
      return;
    }
    const menu = this.ui.isOpen && this.ui.screen !== 'loading';   // a drill says its first line under the loading card
    if (!note && (menu || !settings().calls)) return;
    this.noted = note;
    if (!note && this.ui.app.modeName === 'practice') ms = Math.max(ms, 6000);   // the coach's line is a drill's only instruction
    if (this.ticker.left > 0 && text === this.line) { this.ticker.left = ms / 1000; return; }
    this.line = text;
    const [first, more] = text.split('\n'), h = more ? 98 : 64;
    draw(this.ticker, 560, h, (p) => {
      p.rect(0, 6, 560, h - 12, C.ink, { r: 26, a: .94 });
      p.rect(0, 6, 560, h - 12, C.amber, { r: 26, ring: 2.5, z: .001 });
      p.circle(30, 32, 18, C.hot, { z: .001 });
      p.text(first, 292, 32, T.label, C.paper, { face: 'head', align: 'center', maxW: 488, z: .002 });
      if (more) p.text(more, 292, 68, T.body, C.amber, { face: 'head', align: 'center', maxW: 510, z: .002 });
    });
    // beside the shot card, never across it
    const yaw = this.yawNow(), by = this.card.yaw + .5;
    raise(this.ticker, ms / 1000, 2, -.6, this.card.left > 0 && Math.abs(Math.atan2(Math.sin(by - yaw), Math.cos(by - yaw))) < .8 ? by : yaw, this.ui.app.play ?? null);
  }

  // the shot you just took, from HandBall's release quality
  shot(q) {
    if (!settings().shotCard) return;
    const arc = q.arc * RAD, off = (m) => Math.round(Math.abs(m) * 100);
    const grade = (bad, fine) => bad < fine ? '#5ff0ac' : bad < fine * 2.5 ? C.amber : '#ff8d7e';
    const rows = [
      ['ARC', `${Math.round(arc)}°`, grade(Math.abs(arc - 50), 6)],
      ['SPIN', `${q.spin.back.toFixed(1)} rps`, grade(Math.abs(q.spin.back - 2.5), 1)],
      ['DEPTH', off(q.depth) < 5 ? 'PERFECT' : `${off(q.depth)} cm ${q.depth > 0 ? 'long' : 'short'}`, grade(Math.abs(q.depth), .08)],
      ['LINE', off(q.side) < 4 ? 'DEAD ON' : `${off(q.side)} cm ${q.side > 0 ? 'right' : 'left'}`, grade(Math.abs(q.side), .07)],
    ];
    draw(this.card, 320, 270, (p) => {
      p.rect(0, 0, 320, 270, C.ink, { r: 18, a: .95 });
      p.rect(0, 0, 320, 270, C.paper, { r: 18, ring: 2.5, a: .25, z: .001 });
      p.rect(-6, 12, 214, 44, C.hot, { skew: .22 });
      p.text('YOUR SHOT', 20, 34, T.head, C.white, { face: 'big', z: .002 });
      rows.forEach(([k, v, color], i) => {
        const y = 92 + i * 46;
        p.rect(14, y - 20, 292, 40, C.ink2, { r: 9, z: .0005 });
        p.text(k, 28, y, T.tiny, C.mute, { face: 'head', z: .001 });
        p.text(v, 292, y, T.head, color, { face: 'num', align: 'right', z: .001 });
      });
    });
    this.ticker.left = 0;                            // the old count: the new one comes when the ball lands
    raise(this.card, 4, 2.2, -.58, this.yawNow() - .5, this.ui.app.play ?? null);   // just to the right of the basket you are looking at
  }

  // Online: a slow or silent line gets a small sign low on your left, and it stays a few seconds after it clears.
  connection(dt) {
    const net = this.ui.app.net, s = this.link;
    if (!net?.code) { s.left = this.poor = this.rtt = 0; this.ponged = this.t; this.lostLine = false; return; }
    if (net !== this.net) {
      this.net = net;
      net.on('lost', () => { this.lostLine = true; });
      net.on('pong', (rtt) => { this.rtt = rtt; this.ponged = this.t; this.lostLine = false; });
    }
    const silent = this.t - this.ponged > 3, slow = this.rtt > 220;                                 // pings go every second
    this.slowFor = slow ? this.slowFor + dt : 0;
    if (this.lostLine || silent || this.slowFor > 1.5) this.poor = 4;
    else this.poor = Math.max(0, this.poor - dt);
    if (!this.poor) return;
    const head = this.lostLine ? 'RECONNECTING' : silent ? 'NO SIGNAL' : 'WEAK CONNECTION';
    const sub = this.lostLine ? 'Your spot is being held' : silent ? 'Waiting for the room' : slow ? `${Math.round(this.rtt / 10) * 10} ms · you may see lag` : 'Settling down';
    if (head + sub !== this.said) { this.said = head + sub; this.paintLink(head, sub); }
    const yaw = this.yawNow() + .6;
    if (s.left <= 0 || Math.abs(Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw))) > 1.8) raise(s, 1, 2, -.72, yaw);
    s.left = 1;
  }
  paintLink(head, sub) {
    draw(this.link, 270, 74, (p) => {
      p.rect(0, 0, 270, 74, C.ink, { r: 14, a: .94 });
      p.rect(0, 0, 270, 74, C.amber, { r: 14, ring: 2.5, z: .001 });
      [14, 24, 36].forEach((h, i) => p.rect(18 + i * 13, 55 - h, 9, h, i ? C.mute2 : C.hot, { r: 2, z: .001 }));
      p.text(head, 68, 26, T.body, C.amber, { face: 'big', maxW: 190, z: .002 });
      p.text(sub, 68, 52, T.tiny, C.paper, { maxW: 192, z: .002 });
    });
  }

  // signed angle from where you look to a spot on the floor: + is your left
  off(x, z) {
    const a = Math.atan2(head.x - x, head.z - z) - this.yawNow();
    return Math.atan2(Math.sin(a), Math.cos(a));
  }

  // your man, or the ball, has left your view: one quiet arrow at that edge of your sight says which way to turn.
  // It waits while anything is being said.
  turnTo(dt) {
    const s = this.turn, play = this.play, M = play?.M;
    let what = null, a = 0;
    if (M?.phase === 'live' && !M.practice && play.user && !this.ui.isOpen && settings().cues && this.call.left <= 0 && this.ticker.left <= 0) {
      const man = play.user.job?.mark, b = M.ball, limit = s.p.visible ? .8 : 1.05;   // it holds on until you are nearly there
      if (man && Math.abs(a = this.off(man.x, man.z)) > limit) what = man;
      else if (b.holder !== meIn(play)) {
        const at = b.holder ?? b.s;
        if (Math.hypot(at.x - head.x, at.z - head.z) > 1.2 && Math.abs(a = this.off(at.x, at.z)) > limit) what = b;
      }
    }
    this.away = what ? this.away + dt : 0;
    if (this.away < .5) { s.p.visible = false; return; }
    const side = a > 0 ? 1 : -1, yaw = this.yawNow() + side * .6;
    if (what !== this.turnAt || side !== this.side || !s.p.visible) {
      this.turnAt = what; this.side = side; s.yaw = yaw; s.age = 0; s.p.visible = true;
      const ball = what === M.ball, left = side > 0, color = ball ? C.amber : '#ff6a3c';   // your man's floor ring
      draw(s, 236, 60, (p) => {
        p.rect(0, 0, 236, 60, C.ink, { r: 30, a: .9 });
        p.tri(left ? 26 : 210, 30, 22, 30, left ? 'left' : 'right', color, { z: .002 });
        if (ball) p.image('icon:ball', left ? 50 : 16, 14, 32, 32, { color, z: .002 });
        else p.circle(left ? 66 : 32, 30, 26, color, { ring: 5, z: .002 });
        p.text(ball ? 'BALL' : `YOUR MAN #${what.p.num}`, left ? 156 : 122, 30, T.head, C.paper, { face: 'big', align: 'center', maxW: 140, z: .002 });
      });
    }
    s.yaw += Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw)) * Math.min(1, dt * 10);
    s.left = 1; s.dist = 1.6; s.dy = -.32;
    this.hold(s, dt);
  }

  // is the man with the ball, you, left alone in range?
  wideOpen() {
    const play = this.play, M = play?.M, pick = play?.pick;
    if (!M || !pick || M.phase !== 'live' || this.ui.app.modeName === 'practice' || !settings().openCue) return false;
    const me = meIn(play);
    if (!me || M.ball.holder !== me) return false;
    const rim = M.dir[pick.team] * HX, range = Math.hypot(rim - me.x, me.z);
    if (range < 1.5 || range > 8.5) return false;
    const them = M.on[1 - pick.team];
    for (let i = 0; i < them.length; i++) if (Math.hypot(them[i].x - me.x, them[i].z - me.z) < 1.9) return false;
    return true;
  }

  // world sign: keeps its bearing and travels with you
  hold(s, dt) {
    const p = s.p;
    if (s.left <= 0) { p.visible = false; return; }
    s.left -= dt; s.age += dt;
    p.position.set(head.x - Math.sin(s.yaw) * s.dist, head.y + s.dy, head.z - Math.cos(s.yaw) * s.dist);
    p.lookAt(head);
    const pop = 1 + Math.exp(-s.age * 11) * Math.sin(s.age * 19) * .34 - Math.max(0, .08 - s.age) * 5;
    p.scale.setScalar(s.dist / DIST * pop);
    p.material.uniforms.uOpacity.value = Math.max(0, Math.min(1, s.age * 12, s.left * 4));
  }

  frame(dt) {
    this.t += dt;
    const app = this.ui.app;
    if ((app.play ?? null) !== this.play) this.attach(app.play ?? null);
    app.camera.getWorldPosition(head);
    this.connection(dt);
    if (this.ui.isOpen) {                                          // a menu or score card has the floor
      this.card.left = this.call.left = 0; this.next = null;
      if (!this.noted) this.ticker.left = 0;
      // a note sits just over its menu, which may only have been placed this frame: measured from the menu's own eye
      // line and scaled as the menu is, so it clears the tallest board at every menu distance
      else if (this.ui.anchor) {
        const A = this.ui.anchor, at = this.ui.at, far = settings().menuDistance * at.far;
        Object.assign(this.ticker, { yaw: A.yaw, dist: DIST * far * .97, dy: A.eye - A.dip - head.y + (.15 + at.dy) * far * at.size });
      }
    }
    // the low signs stand behind whatever is nearer, the ball in your hands above all; a note on a menu does not
    this.ticker.p.material.depthTest = this.card.p.material.depthTest = !this.ui.isOpen;
    this.hold(this.call, dt); this.hold(this.ticker, dt); this.hold(this.card, dt); this.hold(this.link, dt);
    if (this.next && this.call.left <= 0) { const [text, ms] = this.next; this.next = null; this.toast(text, ms); }
    this.turnTo(dt);
    if ((this.look -= dt) <= 0) {
      this.look = .12;
      const open = !this.ui.isOpen && this.wideOpen();
      if (open && !this.open) this.cue.age = 0;
      this.open = open;
    }
    const c = this.cue, p = c.p;
    p.visible = this.open;
    if (!this.open) return;
    const M = this.play.M, x = M.dir[this.play.pick.team] * HX;
    c.age += dt;
    // above the shot clock housing, which you need to see exactly when you are open
    p.position.set(x, BB_T, 0);
    const d = p.position.distanceTo(head);
    p.position.y += .68 + d * .055 + Math.sin(c.age * 6) * .05;
    p.lookAt(head);
    p.scale.setScalar(d / DIST * (.62 + Math.exp(-c.age * 9) * .3));
  }
}
