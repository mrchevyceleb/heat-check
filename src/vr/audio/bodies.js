// Feet and bodies, heard from how people actually move: squeaks from real slip, steps from real strides.
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const FAR = 18, STEPS = 9, BREATH = 1.9;

export class Bodies {
  constructor(au) { this.au = au; this.at = [0, 0, 0]; this.reset(); }

  reset() { this.mem = new Map(); }

  frame(dt, match, me) {
    if (!(dt > 0)) return;
    for (const h of match.on[0]) this.one(dt, h, h === me);
    for (const h of match.on[1]) this.one(dt, h, h === me);
  }

  one(dt, h, self) {
    let m = this.mem.get(h);
    if (!m || Math.hypot(h.x - m.x, h.z - m.z) > 1) { // new, or placed somewhere else between frames
      this.mem.set(h, { x: h.x, z: h.z, y: h.y, vx: 0, vz: 0, ax: 0, az: 0, run: 0, top: 0, cool: .3, breath: rand(0, 2) });
      return;
    }
    const k = Math.min(1, dt * 22), vx = m.vx + ((h.x - m.x) / dt - m.vx) * k, vz = m.vz + ((h.z - m.z) / dt - m.vz) * k, j = Math.min(1, dt * 14);
    m.ax += ((vx - m.vx) / dt - m.ax) * j; m.az += ((vz - m.vz) / dt - m.az) * j;
    m.x = h.x; m.z = h.z; m.vx = vx; m.vz = vz; m.cool -= dt; m.breath -= dt;
    const au = this.au, at = this.at, ear = au.space.pos, away = Math.hypot(h.x - ear[0], h.z - ear[2]);
    const speed = Math.hypot(vx, vz), grounded = h.y < .05;

    // coming down
    if (!grounded) m.top = Math.max(m.top, h.y);
    else if (m.top > .12) {
      const hard = clamp(m.top / .7, .25, 1);
      at[0] = h.x; at[1] = .05; at[2] = h.z;
      au.shot('land', 'sfx', { at, gain: .65 * hard, rate: rand(.9, 1.1), prio: 4, ref: 2, wet: .18 });
      au.shot('thud', 'sfx', { at, gain: .45 * hard, rate: rand(1, 1.25), prio: 3, ref: 2 });
      m.top = 0; m.run = 0;
    } else m.top = 0;
    if (!grounded || away > FAR || speed < .5) return;

    // shoes give when the ground force is across or against the way the body is going
    const ux = vx / speed, uz = vz / speed, along = m.ax * ux + m.az * uz, across = Math.abs(m.ax * uz - m.az * ux), slip = across + Math.max(0, -along) * .85;
    if (slip > 10.5 && speed > 1.3 && m.cool <= 0) {
      const a = Math.hypot(m.ax, m.az) || 1, hard = clamp((slip - 10.5) / 14, .25, 1);
      at[0] = h.x - m.ax / a * .35; at[1] = .03; at[2] = h.z - m.az / a * .35;     // the planted foot is outside the cut
      au.shot(-along > across ? 'skid' : 'squeak', 'sfx', { at, gain: (self ? .5 : .85) * (.4 + .6 * hard), rate: rand(.9, 1.13), prio: self ? 5 : 3, ref: 2, wet: .24 });
      m.cool = rand(.5, 1.3);
    }

    // one footfall per stride; strides lengthen with pace
    m.run += speed * dt;
    if (m.run < clamp(.42 + speed * .2, .5, 1.45)) return;
    m.run = 0;
    if (away > STEPS) return;
    at[0] = h.x; at[1] = .03; at[2] = h.z;
    au.shot('step', 'sfx', { at, gain: clamp(.09 + speed * .09, .14, .6) * (self ? .6 : 1), rate: rand(.88, 1.14), prio: 1, ref: 1.6, wet: .12 });
    if (h.it?.stance === 2 && Math.random() < .2 && m.cool <= 0) {   // defensive slide
      au.shot('squeak', 'sfx', { at, gain: .32, rate: rand(1, 1.2), prio: 2, ref: 2, wet: .2 });
      m.cool = rand(.3, .7);
    }
  }

  // other people breathing close by; never your own
  breathe(match, me) {
    for (let t = 0; t < 2; t++) for (const h of match.on[t]) {
      const m = this.mem.get(h);
      if (!m || h === me || m.breath > 0) continue;
      const at = this.at, ear = this.au.space.pos;
      at[0] = h.x; at[1] = h.y + 1.55 * h.sc; at[2] = h.z;
      if (Math.hypot(at[0] - ear[0], at[2] - ear[2]) > BREATH) continue;
      const tired = 1 - (h.sta ?? 1);
      m.breath = rand(1.3, 3.8) - tired;
      if (tired > .15 || Math.hypot(m.vx, m.vz) > 1.8) this.au.shot('breath', 'voice', { at, gain: .09 + .18 * tired, rate: rand(.9, 1.1), prio: 2, ref: .7, rolloff: 1.8 });
    }
  }
}
