// Holds the frame rate in the headset. Under load it first adds foveation, then lowers resolution (never past FLOOR),
// then gives both back once frames stop being missed.
export const HZ = 72;   // nothing has been measured on a real Quest yet, so it asks for 72 and stays there
export const TIERS = {
  high: { shadow: 2048, jersey: 512, foveation: .5, floor: .75 },
  low: { shadow: 1024, jersey: 512, foveation: 1, floor: .7 },
};

export class Quality {
  constructor(stage, tier) {
    this.stage = stage;
    this.locked = tier === 'low';      // a tier forced at boot (software GPU) outranks the settings menu
    this.set(tier);
    this.scale = 1; this.t = 0; this.n = 0; this.missed = 0; this.calm = 0;
  }

  set(name) {
    if (this.locked) name = 'low';
    if (name === this.tier) return;
    this.tier = name;
    this.q = TIERS[name];
    this.fov = this.q.foveation;
    this.stage.q.jersey = this.q.jersey;
    this.stage.setShadow(this.q.shadow);
    this.stage.r.xr.setFoveation(this.fov);
  }

  start(session) {
    this.scale = 1; this.t = this.n = this.missed = this.calm = 0;
    this.stage.r.xr.setFoveation(this.fov);
    if (Array.from(session.supportedFrameRates || []).includes(HZ)) session.updateTargetFrameRate?.(HZ).catch(() => {});
  }

  // dt is the real time between two XR frames; views come from the viewer pose
  frame(dt, views) {
    if (dt <= 0 || dt > .5) return;                 // tab switches and loading stalls say nothing about the GPU
    this.n++; this.t += dt;
    if (dt > 1.4 / HZ) this.missed++;
    if (this.t >= 1) {
      const bad = this.missed > this.n * .08;
      this.calm = this.missed > 1 ? 0 : this.calm + 1;
      if (bad) {
        if (this.fov < 1) this.stage.r.xr.setFoveation(this.fov = 1);
        else this.scale = Math.max(this.q.floor, this.scale - .08);
      } else if (this.calm >= 4) {
        this.calm = 0;
        if (this.scale < 1) this.scale = Math.min(1, this.scale + .05);
        else if (this.fov > this.q.foveation) this.stage.r.xr.setFoveation(this.fov = this.q.foveation);
      }
      this.t = this.n = this.missed = 0;
    }
    if (views) for (const v of views) v.requestViewportScale?.(this.scale);
  }
}
