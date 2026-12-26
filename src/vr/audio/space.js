// Voices in space. The few near ones that matter get HRTF, the rest equal-power panning; one cap, by priority.
export const MAX_VOICES = 28, MAX_HRTF = 8;
const NEAR = 10, FADE = .012, KEPT = 3; // HRTF places held back for priority 5 and up

export class Space {
  constructor(ctx) {
    this.ctx = ctx; this.voices = []; this.pos = [0, 1.7, 0];
    this.bodies = [];                        // arrays of athletes that can stand between a sound and the ears
    this.stats = { played: 0, peak: 0, peakHrtf: 0, hrtf: 0, dropped: 0, stolen: 0 };
  }

  listener(p, f, u) {
    const L = this.ctx.listener, t = this.ctx.currentTime, o = this.pos;
    o[0] = p[0]; o[1] = p[1]; o[2] = p[2];
    if (!L.positionX) { L.setPosition(p[0], p[1], p[2]); L.setOrientation(f[0], f[1], f[2], u[0], u[1], u[2]); return; }
    L.positionX.setTargetAtTime(p[0], t, .012); L.positionY.setTargetAtTime(p[1], t, .012); L.positionZ.setTargetAtTime(p[2], t, .012);
    L.forwardX.setTargetAtTime(f[0], t, .012); L.forwardY.setTargetAtTime(f[1], t, .012); L.forwardZ.setTargetAtTime(f[2], t, .012);
    L.upX.setTargetAtTime(u[0], t, .012); L.upY.setTargetAtTime(u[1], t, .012); L.upZ.setTargetAtTime(u[2], t, .012);
  }

  dist(at) { const o = this.pos; return Math.hypot(at[0] - o[0], at[1] - o[1], at[2] - o[2]); }

  // a torso close to the line between source and ear takes the edge off
  blocked(at) {
    const o = this.pos, dx = at[0] - o[0], dz = at[2] - o[2], l2 = dx * dx + dz * dz;
    if (l2 < .6) return false;
    for (const list of this.bodies) for (const h of list) {
      const k = ((h.x - o[0]) * dx + (h.z - o[2]) * dz) / l2;
      if (k <= .12 || k >= .88 || Math.hypot(h.x - o[0] - dx * k, h.z - o[2] - dz * k) > .28) continue;
      const y = o[1] + (at[1] - o[1]) * k;
      if (y > h.y && y < h.y + 1.75 * h.sc) return true;
    }
    return false;
  }

  // take = {b, o, d}; bus = {in, wet}. Returns the voice, or null when something louder or more urgent holds every place.
  play(take, bus, { at = null, gain = 1, rate = 1, prio = 3, ref = 2, rolloff = 1, wet = 0, delay = 0, lp = 0, travel = false } = {}) {
    if (!take || !(gain > .001)) return null;
    const c = this.ctx, now = c.currentTime, S = this.stats;
    this.prune(now);
    const d = at ? this.dist(at) : 0, reach = gain * ref / (ref + rolloff * Math.max(0, d - ref));
    if (this.voices.length >= MAX_VOICES && !this.steal(prio, reach)) { S.dropped++; return null; }
    if (at && this.blocked(at)) { gain *= .7; lp = lp ? Math.min(lp, 2600) : 2600; }
    if (d > 8) lp = Math.min(lp || 20000, 128000 / d);        // air soaks up the top end
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = take.b; src.playbackRate.value = rate; src.connect(g);
    let tail = g;
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .4; tail.connect(f); tail = f; }
    // the room falls off far more slowly than the direct sound, so distance turns things wet by itself
    if (wet) { const w = c.createGain(); w.gain.value = wet / (1 + d * .035); tail.connect(w); w.connect(bus.wet); }
    const hrtf = !!at && d < NEAR && S.hrtf < (prio >= 5 ? MAX_HRTF : MAX_HRTF - KEPT);
    if (at) {
      const p = c.createPanner();
      p.panningModel = hrtf ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = rolloff;
      if (p.positionX) { p.positionX.value = at[0]; p.positionY.value = at[1]; p.positionZ.value = at[2]; } else p.setPosition(at[0], at[1], at[2]);
      tail.connect(p); tail = p;
    }
    tail.connect(bus.in);
    const t = now + delay + (travel && d > 3 ? d / 343 : 0);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .0015);   // some recordings open mid-swing
    src.start(t, take.o, take.d);
    const v = { src, g, prio, reach, hrtf, start: t, end: t + take.d / rate };
    const last = tail;
    src.onended = () => { g.disconnect(); last.disconnect(); };
    this.voices.push(v);
    S.played++; if (hrtf) S.hrtf++;
    S.peak = Math.max(S.peak, this.voices.length); S.peakHrtf = Math.max(S.peakHrtf, S.hrtf);
    return v;
  }

  prune(now) {
    const a = this.voices; let n = 0;
    for (let i = 0; i < a.length; i++) if (a[i].end > now) a[n++] = a[i]; else if (a[i].hrtf) this.stats.hrtf--;
    a.length = n;
  }

  steal(prio, reach) {
    let low = null;
    for (const v of this.voices) if (!low || v.prio < low.prio || v.prio === low.prio && v.reach < low.reach) low = v;
    if (!low || low.prio > prio || low.prio === prio && low.reach > reach) return false;
    this.stop(low); this.stats.stolen++;
    return true;
  }

  stop(v, fade = FADE) {
    const i = this.voices.indexOf(v);
    if (i < 0) return;
    const t = this.ctx.currentTime;
    v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + fade);   // all the way to zero, or it clicks
    v.src.stop(t + fade);
    if (v.hrtf) this.stats.hrtf--;
    this.voices.splice(i, 1);
  }
}
