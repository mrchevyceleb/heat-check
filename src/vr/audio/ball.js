// The ball is heard from its contacts: what it touched, how hard, and how far away.
const KINDS = ['floor', 'rim', 'board', 'net', 'palm', 'body', 'catch', 'release', 'score'];
// one contact reported twice inside this window is one sound
const GAP = { floor: .045, rim: .024, board: .08, net: .14, score: .5, palm: .06, catch: .12, body: .1, release: .1 };
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const near = (a = .94, b = 1.07) => a + Math.random() * (b - a);

export class BallSound {
  constructor(au) { this.au = au; this.at = [0, 0, 0]; this.off = []; this.ball = null; this.reset(); }

  reset() { this.last = {}; this.rimT = -9; this.touched = false; }

  // listens to a PhysBall; a plain Ball has no events and the match's own calls cover it
  hook(ball) {
    this.unhook();
    this.ball = ball;
    if (ball?.on) this.off = KINDS.map(k => ball.on(k, e => this.contact(k, e.p, e.v ?? Math.abs(e.impulse) / 1.1, e.clean)));
    this.hooked = !!ball?.on;
  }

  unhook() { for (const f of this.off) f?.(); this.off = []; this.ball = null; this.hooked = false; this.reset(); }

  // p: array or Vector3 in court space, s: approach speed m/s
  contact(kind, p, s, clean) {
    const au = this.au;
    if (!au.ready()) return;
    const now = au.ctx.currentTime;
    if (now - (this.last[kind] ?? -9) < GAP[kind]) return;
    this.last[kind] = now;
    const at = this.at;
    if (p.isVector3) { at[0] = p.x; at[1] = p.y; at[2] = p.z; } else { at[0] = p[0]; at[1] = p[1]; at[2] = p[2]; }
    this[kind](at, s, clean, now);
  }

  floor(at, s) {
    if (s < .4) return;
    this.touched = false;
    const au = this.au, k = clamp01(s / 7) ** 1.15, o = { at, travel: true };
    au.shot('bounce', 'sfx', { ...o, gain: 1.35 * k, rate: near(), lp: 1400 + s * 2000, prio: 6, ref: 2, wet: .2 });
    au.shot('thud', 'sfx', { ...o, gain: .65 * k, rate: near(.92, 1.08), prio: 4, ref: 2, wet: .1 });
    if (au.space.dist(at) < 6) au.shot('ping', 'sfx', { at, gain: .24 * k, rate: near(.97, 1.03), prio: 4, ref: .9, rolloff: 1.6 });
  }

  rim(at, s, clean, now) {
    this.touched = true;
    const au = this.au, k = clamp01(s / 6), since = now - this.rimT, o = { at, ref: 3, wet: .34, prio: 7, travel: true };
    this.rimT = now;
    if (since < .2 && s < 1.3) au.shot('roll', 'sfx', { ...o, gain: .26 + .35 * k, rate: near(.9, 1.12) });
    else if (since < .22 || s < 1.6) au.shot('tick', 'sfx', { ...o, gain: .35 + .8 * k, rate: near(.95, 1.06) });
    else {
      au.shot('rim', 'sfx', { ...o, gain: .5 + 1.2 * k, rate: near() });
      au.shot('clang', 'sfx', { ...o, gain: .65 * k, rate: near(.97, 1.03) });
    }
  }

  board(at, s) {
    this.touched = true;
    const k = clamp01(s / 7), o = { at, ref: 3, wet: .28, prio: 7, travel: true };
    this.au.shot('board', 'sfx', { ...o, gain: .36 + 1.05 * k, rate: near() });
    this.au.shot('glass', 'sfx', { ...o, gain: .65 * k, rate: near(.95, 1.05) });
  }

  net(at, s) { this.au.shot('rustle', 'sfx', { at, gain: .28 * clamp01(s / 5), rate: near(.9, 1.1), prio: 5, ref: 3, wet: .15 }); }

  // clean: nothing but cords. A ball that came in off the iron only brushes them.
  score(at, s, clean = !this.touched) {
    this.touched = false;
    const o = { at, ref: 3.5, prio: 8, wet: .26, travel: true };
    if (clean) this.au.shot('swish', 'sfx', { ...o, gain: 1.4, rate: near(.95, 1.06) });
    else {
      this.au.shot('rustle', 'sfx', { ...o, gain: .8, rate: near(.85, 1) });
      this.au.shot('swish', 'sfx', { ...o, gain: .55, rate: near(.85, .95), lp: 3200 });
    }
  }

  palm(at, s) {
    this.touched = false;
    const k = clamp01(s / 5);
    this.au.shot('slap', 'sfx', { at, gain: .24 + .75 * k, rate: near(), prio: 7, ref: 1, wet: .06 });
    this.au.shot('catch', 'sfx', { at, gain: .4 * k, rate: near(.96, 1.1), lp: 4500, prio: 5, ref: 1 });
  }

  catch(at, s) {
    this.touched = false;
    const k = clamp01(s / 8);
    this.au.shot('catch', 'sfx', { at, gain: .3 + .85 * k, rate: near(), prio: 6, ref: 1.2, wet: .12 });
    this.au.shot('slap', 'sfx', { at, gain: .45 * k, rate: near(.85, 1), prio: 4, ref: 1.2 });
  }

  release(at, s) {
    this.touched = false;
    if (this.au.space.dist(at) < 4) this.au.shot('swoosh', 'sfx', { at, gain: .04 + .1 * clamp01(s / 9), rate: near(.9, 1.15), prio: 2, ref: 1 });
  }

  body(at, s) {
    const k = clamp01(s / 6), o = { at, ref: 1.5, prio: 4, wet: .08 };
    this.au.shot('bump', 'sfx', { ...o, gain: .12 + .4 * k, rate: near(.9, 1.1) });
    this.au.shot('thud', 'sfx', { ...o, gain: .25 * k, rate: near(1.1, 1.3) });
  }
}
