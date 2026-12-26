// The building. An arena: a bed that breathes with the game from four sides, reactions, chants. A gym: room tone and distant play.
import { seamless } from './synth.js';

const SIDES = [[-14, 3, 0], [14, 3, 0], [0, 3.5, -11], [0, 3.5, 11]];
const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
const rand = (a, b) => a + Math.random() * (b - a);
const REACT = { big: ['cheer_big', .9], med: ['cheer_med', .56], ooh: ['ooh', .8], aww: ['aww', .66], boo: ['boo', .62] };

export class Crowd {
  constructor(au) {
    this.au = au; this.want = false; this.room = null; this.layers = {}; this.loops = new Map();
    this.exc = .2; this.heat = 0; this.air = 0; this.shooter = 0; this.chanting = false; this.last = {}; this.next = 3; this.at = [0, 0, 0];
  }

  // room: 'arena' | 'gym' | null
  venue(room) {
    if (room !== this.room) { this.room = room; this.stop(); }
    if (room) this.au.bank?.load(room === 'gym' ? 'gym' : 'crowd');     // memoised, and there may be no context yet
  }

  start() { this.want = true; this.venue(this.room ?? 'arena'); }

  stop() {
    for (const name of Object.keys(this.layers)) this.drop(name, .4);
    this.chanting = false;
  }

  loopBuffer(name) {
    let b = this.loops.get(name);
    const take = !b && this.au.bank.take(name);
    if (take) this.loops.set(name, b = seamless(this.au.ctx, take.b));
    return b;
  }

  // a looping layer, either spread round the bowl or straight into the bus
  layer(name, spread) {
    if (this.layers[name]) return this.layers[name];
    const buffer = this.loopBuffer(name);
    if (!buffer) return null;
    const au = this.au, c = au.ctx, bus = au.bus.crowd, gain = c.createGain(), sources = [];
    gain.gain.value = 0;
    const count = spread ? SIDES.length : 1;
    for (let i = 0; i < count; i++) {
      const src = c.createBufferSource();
      src.buffer = buffer; src.loop = true;
      if (spread) {
        const p = c.createPanner(), at = SIDES[i];
        p.panningModel = 'equalpower'; p.rolloffFactor = 0;
        if (p.positionX) { p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2]; } else p.setPosition(...at);
        const own = c.createGain(); own.gain.value = .55;
        src.connect(own); own.connect(p); p.connect(gain);
      } else src.connect(gain);
      src.start(0, buffer.duration * i / count);
      sources.push(src);
    }
    gain.connect(bus.in);
    return this.layers[name] = { gain, sources, target: 0 };
  }

  level(name, value, tau = .4) {
    const l = this.layers[name];
    if (!l || Math.abs(value - l.target) < .008) return;
    l.target = value;
    l.gain.gain.setTargetAtTime(value, this.au.ctx.currentTime, tau);
  }

  drop(name, fade = .9) {
    const l = this.layers[name];
    if (!l) return;
    delete this.layers[name];
    const t = this.au.ctx.currentTime;
    const g = l.gain.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade);
    for (const s of l.sources) s.stop(t + fade);
    l.sources[0].onended = () => l.gain.disconnect();
  }

  chant(on) { this.chanting = !!on; }

  hit(kind, v = 1) {
    const au = this.au;
    if (this.room === 'gym' || !au.ready()) return;
    const [set, base] = REACT[kind] ?? REACT.med, now = au.ctx.currentTime;
    if (now - (this.last[kind] ?? -9) < 1) return;
    this.last[kind] = now;
    this.heat = Math.max(this.heat, kind === 'big' ? .95 : kind === 'ooh' ? .7 : .5);
    // two sections of the stands, not quite together
    this.stands(set, base * v * .8, 6, 0);
    this.stands(set, base * v * .55, 5, rand(.04, .14));
    if (kind === 'big') this.stands('yeah', .4 * v, 3, .1);
    else if (kind === 'ooh') this.stands('wow', .4 * v, 3, .05);
  }

  stands(set, gain, prio = 4, delay = 0) {
    const at = this.at;
    at[0] = rand(-13, 13); at[1] = rand(2.5, 5); at[2] = (Math.random() < .5 ? -1 : 1) * rand(10, 13);
    return this.au.shot(set, 'crowd', { at, gain, rate: rand(.95, 1.05), prio, ref: 14, wet: .22, delay });
  }

  frame(dt, play) {
    const au = this.au, M = au.match;
    if (!au.ready()) return;
    if (this.room === 'gym') return this.gym(dt);
    if (this.room !== 'arena' || !this.want) return;
    const bed = this.layer('crowd_bed', true), hype = this.layer('crowd_hype', true);
    if (!bed || !hype) return;
    this.heat = Math.max(0, this.heat - dt * .22);
    this.air = Math.max(0, this.air - dt);
    let hush = 1, swell = 0;
    if (M) {
      const clutch = M.q >= 4 && M.clock < 60 && Math.abs(M.score[0] - M.score[1]) <= 5;
      if (this.air > 0) { if (clutch) hush = .22; else if (this.shooter === 0) swell = .3; }   // everyone holds their breath, or rises
      else if (clutch) swell = .2;
      if (M.phase === 'brk' || play?.brk) swell -= .2;
    }
    const x = Math.max(this.exc, this.heat) + swell;
    this.level('crowd_bed', (.32 + .22 * sat(x)) * hush, hush < 1 ? .12 : .5);
    this.level('crowd_hype', Math.pow(sat((x - .22) / .75), 1.5) * .5 * hush, x > hype.target ? .12 : .9);
    if (this.chanting) { if (this.layer('chant', true)) this.level('chant', .7 * hush, .5); }
    else if (this.layers.chant) this.drop('chant');
  }

  // practice and pick-up: the hum of a hall, and somebody else's ball two courts over
  gym(dt) {
    if (!this.layer('gym_tone', false)) return;
    this.level('gym_tone', .5, 1);
    if ((this.next -= dt) > 0) return;
    this.next = rand(3, 10);
    const at = this.at, far = () => (Math.random() < .5 ? -1 : 1) * rand(11, 17);
    at[0] = far(); at[1] = .1; at[2] = far();
    const set = Math.random() < .65 ? 'bounce' : 'squeak', n = set === 'bounce' ? 2 + Math.random() * 4 | 0 : 1;
    for (let i = 0; i < n; i++) this.au.shot(set, 'sfx', { at, gain: .28, rate: rand(.9, 1.05), prio: 1, ref: 3, wet: .7, delay: i * rand(.48, .56), lp: 2800 });
  }
}
