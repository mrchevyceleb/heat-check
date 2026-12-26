// HEAT CHECK VR audio: a drop-in for the flat game's mixer (src/audio.js) that also hears the match in 3D.
// buses (and the PA's horn speakers) -> master -> fade -> limiter -> ceiling -> out; each bus also feeds the hall.
import { Space } from './space.js';
import { Bank } from './bank.js';
import { HALLS, hall } from './synth.js';
import { BallSound } from './ball.js';
import { Bodies } from './bodies.js';
import { Crowd } from './crowd.js';
import { People } from './people.js';

const VOL = { master: .9, music: .55, crowd: .8, sfx: 1, voice: 1 };
const BUS = { sfx: 'sfx', ui: 'sfx', voice: 'voice', ann: 'voice', crowd: 'crowd', music: 'music' }; // bus -> slider
const LOOP = { music_hype: [6.866, 27.437], music_clutch: [0, 38.4], music_menu: [20, 72.174] };
const TRIM = .74;   // takes back the make-up gain the compressor adds by itself
const rand = (a, b) => a + Math.random() * (b - a);
const saved = () => { try { return JSON.parse(localStorage.getItem('hcvr_vol')); } catch { return null; } };

// straight to .7, then bends so nothing passes .84 (-1.5 dBFS)
function ceiling() {
  const c = new Float32Array(2049);
  for (let i = 0; i < c.length; i++) { const x = i / 1024 - 1, a = Math.abs(x); c[i] = Math.sign(x) * (a <= .7 ? a : .7 + .14 * Math.tanh((a - .7) / .14)); }
  return c;
}

export class Audio {
  constructor({ context = null, base = '', bank = null } = {}) {   // context and bank: the lab's offline renders
    this.base = base; this.shared = bank; this.vol = { ...VOL, ...saved() };
    this.ctx = this.app = this.session = this.game = this.match = this.want = this.mu = this.room = null;
    this.held = false; this.lp = [0, 1.7, 0]; this.lf = [0, 0, -1]; this.lu = [0, 1, 0];
    this.ballSound = new BallSound(this); this.bodies = new Bodies(this); this.crowd = new Crowd(this); this.people = new People(this);
    if (context) return void this.build(context);
    for (const type of ['pointerdown', 'keydown', 'touchend']) addEventListener(type, () => this.unlock(), { passive: true });
    document.addEventListener('visibilitychange', () => { if (!this.session) document.hidden ? this.suspend() : this.resume(); });
  }

  build(ctx) {
    this.ctx = ctx; this.offline = !!ctx.startRendering;
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    const filter = (type, f) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; return n; };
    const out = ctx.createWaveShaper();
    out.curve = ceiling(); out.oversample = '2x'; out.connect(ctx.destination);
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -6; limit.knee.value = 4; limit.ratio.value = 20; limit.attack.value = .002; limit.release.value = .14;
    limit.connect(gain(TRIM, out));
    this.pre = gain(0, limit);
    this.pre.gain.setValueAtTime(0, ctx.currentTime); this.pre.gain.linearRampToValueAtTime(1, ctx.currentTime + .12);
    this.master = gain(this.vol.master, this.pre);
    this.reverbIn = gain(1); this.wetOut = gain(.5, this.master); this.halls = {};
    this.bus = {};
    for (const [name, slider] of Object.entries(BUS)) this.bus[name] = { in: gain(this.vol[slider]), wet: gain(this.vol[slider], this.reverbIn) };
    for (const name of ['sfx', 'ui', 'voice', 'crowd', 'music']) this.bus[name].in.connect(this.master);
    // the PA: band-limited horns with a slap off the far wall
    const hp = filter('highpass', 170), lpf = filter('lowpass', 6500), delay = ctx.createDelay(.5), back = gain(.2, delay);
    delay.delayTime.value = .115;
    this.bus.ann.in.connect(hp); hp.connect(lpf); lpf.connect(this.master); lpf.connect(delay);
    delay.connect(back); delay.connect(gain(.3, this.master)); lpf.connect(gain(.3, this.reverbIn));
    this.hall('arena');
    this.space = new Space(ctx);
    this.bank = this.shared ?? new Bank(ctx, this.base);
    this.bank.load('court');
    if (this.want) this.playMusic(...this.want);
  }

  // call from a user gesture; safe to call again
  unlock() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      this.build(new C({ latencyHint: 'interactive' }));
    }
    if (!this.offline && !this.held && this.ctx.state !== 'running') this.ctx.resume();
  }

  ready() { return !!this.ctx && !this.held && (this.offline || this.ctx.state === 'running'); }

  setVol(k, v) {
    this.vol[k] = v;
    try { localStorage.setItem('hcvr_vol', JSON.stringify(this.vol)); } catch { /* private window */ }
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (k === 'master') return void this.master.gain.setTargetAtTime(v, t, .05);
    for (const [name, slider] of Object.entries(BUS)) if (slider === k) for (const g of [this.bus[name].in, this.bus[name].wet]) g.gain.setTargetAtTime(v, t, .05);
  }

  // a room from HALLS, or null for the open air
  hall(room) {
    if (room === this.room) return;
    this.room = room;
    this.reverbIn.disconnect();
    if (!room) return;
    let node = this.halls[room];
    if (!node) {
      node = this.halls[room] = this.ctx.createConvolver();
      node.normalize = false; node.buffer = hall(this.ctx, HALLS[room]); node.connect(this.wetOut);
    }
    this.reverbIn.connect(node);
  }

  // ---------------------------------------------------------------- headset on, headset off
  fade(to, secs) {
    const g = this.pre.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + secs);
  }
  suspend() {
    if (!this.ctx || this.offline || this.held) return;
    this.held = true; this.fade(0, .06);
    setTimeout(() => { if (this.held) this.ctx.suspend(); }, 90);   // after the fade, so it does not click
  }
  resume() {
    if (!this.ctx || this.offline) return;
    this.held = false; this.ctx.resume(); this.fade(1, .15);
  }
  xr(session) {
    if ((session ?? null) === this.session) return;
    this.session = session ?? null;
    if (!session) return this.resume();
    this.unlock();
    session.addEventListener('visibilitychange', () => {
      if (session.visibilityState === 'hidden') return this.suspend();
      this.resume();
      if (session.visibilityState === 'visible-blurred') this.fade(.25, .2);   // the system menu is up
    });
  }

  // tracker.head {p, q} in court space, or a camera
  listener(head) {
    if (!this.space || !head) return;
    const p = this.lp, f = this.lf, u = this.lu, m = head.matrixWorld?.elements;
    if (m) { for (let i = 0; i < 3; i++) { p[i] = m[12 + i]; f[i] = -m[8 + i]; u[i] = m[4 + i]; } }
    else {
      const { x, y, z, w } = head.q;
      p[0] = head.p.x; p[1] = head.p.y; p[2] = head.p.z;
      f[0] = -2 * (x * z + w * y); f[1] = -2 * (y * z - w * x); f[2] = 2 * (x * x + y * y) - 1;
      u[0] = 2 * (x * y - w * z); u[1] = 1 - 2 * (x * x + z * z); u[2] = 2 * (y * z + w * x);
    }
    this.space.listener(p, f, u);
  }

  // ---------------------------------------------------------------- one-shots
  shot(set, bus, opts) { return this.space.play(this.bank.take(set), this.bus[bus], opts); }
  voice(take, bus, opts) { return this.space.play(take, this.bus[bus], opts); }

  // by name: a set ('rim', 'ui_ok', 'thud') or a voice line ('coach.feet')
  play(name, { at = null, gain, v, rate = 1, delay = 0, prio = 6 } = {}) {
    if (!this.ready()) return null;
    const set = name === 'ui_back' ? 'ui_move' : name;
    const bus = set.startsWith('ui_') ? 'ui' : set.startsWith('ann.') ? 'ann' : /^(p\d|coach|ref)\./.test(set) ? 'voice' : 'sfx';
    return this.shot(set, bus, { at: at?.isVector3 ? [at.x, at.y, at.z] : at, gain: gain ?? v ?? 1, rate, delay, prio, ref: bus === 'ui' ? .6 : 2.5, wet: bus === 'ui' ? 0 : .12 });
  }
  ui(k) { this.play(k === 'ok' ? 'ui_ok' : 'ui_move', { gain: .5 }); }

  // the flat game's sound calls, which the match still makes
  fx(n, p, v = 1, x) {
    if (!this.ready()) return;
    const B = this.ballSound, at = p;
    switch (n) {
      case 'bounce': if (!B.hooked) B.contact('floor', p, v * 6); return;
      case 'dribble': return B.contact('floor', p, 6.5 * v);
      case 'rim': case 'board': if (!B.hooked) B.contact(n, p, v * 6); return;
      case 'swish': if (!B.hooked) B.contact('score', p, 5, x?.clean ?? true); return;
      case 'catch': case 'tap': return B.contact('catch', p, 7 * v);
      case 'pass': return B.contact('release', p, 9 * v);
      case 'strip': return B.contact('palm', p, 5.5 * v);
      case 'block': return void this.shot('block', 'sfx', { at, gain: .9 * v, rate: rand(.94, 1.06), prio: 7, ref: 3, wet: .28 });
      case 'bump': return void this.shot('bump', 'sfx', { at, gain: .4 * v, rate: rand(.9, 1.1), prio: 4, ref: 2, wet: .1 });
      case 'dunk':
        this.shot('dunk', 'sfx', { at, gain: v, rate: rand(.95, 1.05), prio: 9, ref: 4, wet: .4 });
        return void this.shot('clang', 'sfx', { at, gain: .45 * v, rate: rand(.9, 1), prio: 8, ref: 3, wet: .4 });
      case 'whistle': return void this.shot('whistle', 'sfx', { at, gain: .8 * v, rate: rand(.98, 1.03), prio: 9, ref: 5, wet: .34 });
      case 'horn': case 'shotclock': return void this.shot(n, 'sfx', { at, gain: .5 * v, prio: 10, ref: 14, wet: .34 });
      // with a match attached, feet are heard from how they move instead
      case 'squeak': case 'jump': case 'land':
        if (!this.match) this.shot(n === 'land' ? 'land' : 'squeak', 'sfx', { at, gain: .3 * v, rate: rand(.92, 1.1), prio: 3, ref: 2, wet: .2 });
    }
  }

  // ---------------------------------------------------------------- the match
  frame(app, dt) {
    this.app = app;
    this.xr(app.session);
    if (!this.ctx) return;
    this.listener(app.camera);
    if ((app.play ?? null) !== this.game) this.attach(app.play);
    if (!this.ready()) return;
    const M = this.match;
    if (M && !this.game.paused) {
      if (M.ball !== this.ballSound.ball) this.ballSound.hook(M.ball);
      const me = this.game.user?.cur;
      this.bodies.frame(dt, M, me); this.bodies.breathe(M, me); this.people.frame(dt);
      if (this.want?.[0] === 'music_organ' && M.phase === 'live') this.stopMusic(.4);
    }
    this.crowd.frame(dt, this.game);
  }

  attach(game) {
    this.game = game ?? null;
    const M = this.match = game?.M ?? null;
    this.ballSound.unhook(); this.bodies.reset(); this.people.reset(this.game);
    this.space.bodies = M ? M.on : [];
    if (!M) return this.crowd.venue(null);
    const court = game.opts?.rules?.court;   // meta's court ids
    const gym = M.practice || court === 'rec', open = court === 'blacktop' || court === 'boardwalk' || court === 'rooftop';
    this.hall(gym ? 'gym' : open ? null : 'arena'); this.crowd.venue(gym ? 'gym' : 'arena');
    this.bank.load('voices');
    if (!gym) this.bank.load('announcer').then(() => { if (this.game === game && game.intro) this.people.intro(); });
    game.on?.('*', (d, e) => { if (this.game === game) this.event(e, d); });
  }

  event(e, d) {
    if (!this.ready()) return;
    this.people.event(e, d);
    // the organ fills some of the dead balls
    if ((e === 'oob' || e === 'violation' || e === 'foul' && !d.and1) && this.crowd.room === 'arena' && !this.mu && Math.random() < .45) this.playMusic('music_organ', { loop: false, v: .3, fade: .8 });
  }

  // ---------------------------------------------------------------- crowd
  startBeds() { this.crowd.start(); }
  stopBeds() { this.crowd.want = false; if (this.ctx) this.crowd.stop(); }
  crowdHit(kind, v) { if (this.ctx) this.crowd.hit(kind, v); }
  chant(on) { this.crowd.chant(on); }
  update(exc) { this.crowd.exc = exc; }

  // ---------------------------------------------------------------- music
  playMusic(f, o = {}) {
    this.want = f ? [f, o] : null;
    if (!this.ctx || this.mu && this.mu.f === f) return;
    this.stopMusic(o.fade ?? .6, true);
    if (f) this.bank.file(`assets/audio/${f}.mp3`).then(b => {
      if (!b || this.want?.[0] !== f || this.mu?.f === f) return;
      const { loop = true, v = 1, fade = .6, off = 0 } = this.want[1], c = this.ctx, s = c.createBufferSource(), g = c.createGain();
      s.buffer = b; s.loop = loop;
      if (loop && LOOP[f]) [s.loopStart, s.loopEnd] = LOOP[f];
      g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(v, c.currentTime + Math.max(.02, fade));
      s.connect(g); g.connect(this.bus.music.in);
      s.onended = () => { g.disconnect(); if (this.mu?.s === s) this.mu = this.want = null; };
      s.start(0, off);
      this.mu = { f, s, g };
    });
  }
  stopMusic(fade = .8, keep) {
    if (!keep) this.want = null;
    const m = this.mu;
    if (!m) return;
    this.mu = null;
    const t = this.ctx.currentTime;
    m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(0, t + Math.max(.02, fade));
    m.s.stop(t + Math.max(.02, fade));
  }

  stats() { const s = this.space; return { ...s?.stats, voices: s?.voices.length ?? 0, missing: this.bank?.missing ?? [], bytes: this.bank?.bytes ?? 0, state: this.ctx?.state }; }
}
