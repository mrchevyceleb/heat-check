// The scoreboard on your wrist: raise it like checking a watch. The other hand pokes PAUSE or TIMEOUT.
import * as THREE from 'three';
import { Panel } from './panel.js';
import { C, T } from './theme.js';
import { badge } from './screens/chrome.js';
import { pauseGame } from './screens/match.js';
import { settings, set, meIn } from './data.js';
import { clockStr, qName } from '../../hud.js';

const head = new THREE.Vector3(), eyes = new THREE.Vector3(), wrist = new THREE.Vector3(), to = new THREE.Vector3();
const W = 300, H = 256, SIZE = .55;   // .55: 16.5 x 14 cm, body text about 1.2 degrees held like a watch

export class Wrist {
  constructor(ui) {
    this.ui = ui; this.active = false; this.hand = 0; this.pop = 0; this.guarding = 0;
    this.panel = new Panel(ui.atlas, 700);
    this.panel.name = 'wrist'; this.panel.visible = false; this.panel.renderOrder = 24; this.panel.inverse = new THREE.Matrix4();
    ui.root.add(this.panel);
    this.shown = new Array(14).fill(null);
  }

  // redraw only when a number on it moves
  changed(play, M, team) {
    const me = meIn(play), job = play.user?.job, s = this.shown;
    const next = [play, M.score[0], M.score[1], M.q, Math.ceil(M.clock), Math.ceil(M.sc), M.to[team], M.fouls[team], me?.st.pts, me?.st.reb, me?.st.ast, job?.text, this.sure, M.phase === 'live'];
    let moved = false;
    for (let i = 0; i < next.length; i++) if (s[i] !== next[i]) { s[i] = next[i]; moved = true; }
    return moved;
  }

  draw(play, M, team) {
    const p = this.panel.begin(W, H), me = meIn(play);
    p.rect(0, 0, W, H, C.ink, { r: 26, a: .97 });
    p.rect(0, 0, W, H, C.amber, { r: 26, ring: 3, z: .001 });
    [1, 0].forEach((side, i) => {                          // away on the left
      const t = play.T[side], x = i ? 156 : 14;
      p.rect(x, 14, 130, 66, t.c[0], { r: 12, z: .001 });
      badge(p, t, x + 6, 27, 40);
      p.text(M.score[side], x + 122, 48, 54, C.white, { face: 'num', align: 'right', outline: C.black, z: .003 });
    });
    p.text(qName(M.q).toUpperCase(), 18, 104, T.head, C.mute, { face: 'head' });
    p.text(clockStr(M.clock), 150, 104, 42, C.paper, { face: 'num', align: 'center' });
    p.pill(String(Math.ceil(M.sc)), 284, 104, { bg: M.sc < 5 ? C.hot : C.ink3, color: C.amber, size: T.head, face: 'num', align: 'right' });
    // your job right now is the one line here meant to be read in a glance
    const job = play.user?.job?.text.split('\n')[0];
    p.rect(14, 126, 272, 48, job ? C.amber : C.ink2, { r: 10, z: .001 });
    if (job) p.text(job.toUpperCase(), 150, 150, 36, C.ink, { face: 'big', align: 'center', maxW: 256, z: .003 });
    else p.text(`TIMEOUTS ${M.to[team]} · TEAM FOULS ${M.fouls[team]}`, 150, 150, T.body, C.amber, { align: 'center', maxW: 256, z: .003 });
    p.text(me ? `${me.st.pts} PTS · ${me.st.reb} REB · ${me.st.ast} AST` : `${play.T[1].id} AT ${play.T[0].id}`, 150, 188, T.body, C.paper, { align: 'center', maxW: 276 });
    // none in a drill or shootaround (too few players to inbound), and online only the host can call one
    const alone = this.ui.app.modeName === 'practice' || !!M.practice || (!!play.opts?.net && !this.ui.app.net?.isHost);
    p.button('pause', 14, 204, alone ? 272 : 130, 40, { label: 'PAUSE', size: T.label, style: 'hot', on: () => pauseGame(this.ui) });
    if (!alone) p.button('timeout', 156, 204, 130, 40, {
      label: `TIMEOUT ${M.to[team]}`, size: T.label, disabled: !M.to[team], on: () => {
        if (!play.timeout?.()) return this.ui.note('No timeout right now');
        pauseGame(this.ui);
        if (this.ui.isOpen) this.ui.replace('timeout');
      },
    });
    this.panel.end();
  }

  // once ever, on your first defence: who your man is and where, in plain words
  cue(dt) {
    const play = this.ui.app.play, job = play?.user?.job, man = job?.mark;
    const guarding = !!man && (job.key === 'guard' || job.key === 'onball') && play.M.phase === 'live' && !this.ui.isOpen;
    this.guarding = guarding ? this.guarding + dt : 0;
    if (this.guarding < 2 || settings().guardTold) return;
    set('guardTold', true);
    const a = this.ui.world.off(man.x, man.z), way = Math.abs(a) < .6 ? 'in front of you' : Math.abs(a) > 2.4 ? 'behind you' : a > 0 ? 'to your left' : 'to your right';
    this.ui.toast(`Guard number ${man.p.num}, ${man.p.last}\n${settings().cues ? 'The one with the orange ring, ' : ''}${way}`, 6500);
  }

  look(dt) {
    const app = this.ui.app, play = app.play, hand = this.hand = settings().wrist === 'right' ? 1 : 0, h = app.tracker?.hand[hand];
    if (!play?.M || !h?.on || this.ui.isOpen) return false;
    // back of the forearm, a palm's length behind the hand
    wrist.copy(h.p).addScaledVector(h.f, -.085).addScaledVector(h.n, -.035);
    // never opens between you and the ball in your hands; once open, the hand reaching for it may hold the ball
    const b = play.M.ball.s, hb = play.user?.hands;
    if (!this.active && hb && (hb.holding || hb.state === 'dribble') && Math.hypot(b.x - wrist.x, b.y - wrist.y, b.z - wrist.z) < .45) return false;
    app.camera.getWorldPosition(head); app.camera.getWorldDirection(eyes);
    const far = to.subVectors(wrist, head).length();
    const off = eyes.angleTo(to);
    // the watch is on the back of your wrist: a guide hand going past your nose shows you its side, not that
    const face = to.dot(h.n) / (far || 1);
    return this.active ? far < .75 && off < .8 && face > 0 : far < .58 && off < .55 && face > .3 && wrist.y > head.y - .5;
  }

  frame(dt) {
    const app = this.ui.app, p = this.panel, was = this.active;
    // the headset menu or a lifted headset pauses a solo game
    const session = app.renderer.xr.getSession?.();
    if (session && session.visibilityState !== 'visible' && app.play && !this.ui.isOpen) pauseGame(this.ui);
    this.cue(dt);
    this.active = this.look(dt);
    if (!this.active) { p.visible = false; this.pop = 0; return; }
    const play = app.play, team = play.pick?.team ?? 0;
    if (this.changed(play, play.M, team) || !was) this.draw(play, play.M, team);
    this.pop = Math.min(1, this.pop + dt * 7);
    p.visible = true;
    p.position.copy(wrist).addScaledVector(to.subVectors(head, wrist).normalize(), .05);
    p.position.y += .06;                                   // clear of your own hand, whichever way your fingers point
    p.lookAt(head);
    const k = SIZE * (.7 + .3 * this.pop);
    p.scale.setScalar(k);
    p.material.uniforms.uOpacity.value = this.pop;
    p.updateMatrixWorld(); p.inverse.copy(p.matrixWorld).invert();
  }
}
