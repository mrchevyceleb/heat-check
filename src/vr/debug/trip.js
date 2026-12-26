// One line about the last time in the headset, on the flat page of a tester's link (?log). Written while it happens, so
// a session that hangs still leaves the part it was drawing behind. Kept on the device.
const KEY = 'hcvr_trip', SIDE = 64;

export class Trip {
  constructor(app) {
    this.app = app; this.r = null;
    const fail = e => this.fail((e.reason ?? e.error)?.message ?? e.message);
    addEventListener('error', fail); addEventListener('unhandledrejection', fail);
    app.stage.note = part => this.step(part);
  }

  start() {
    this.r = { simple: this.app.stage.simple, step: 'setting up the headset', frames: 0, secs: 0, worst: 0, lit: null, gl: 0, error: '' };
    this.t0 = this.last = this.kept = performance.now(); this.full = 0;
    this.save();
  }
  step(what) { if (this.r) { this.r.step = what; this.save(); } }
  fail(what) { if (this.r && !this.r.error) { this.r.error = String(what).slice(0, 160); this.save(); } }

  // right after the headset's picture is drawn
  frame() {
    const r = this.r, now = performance.now();
    if (!r) return;
    r.frames++; r.worst = Math.max(r.worst, Math.round(now - this.last)); r.secs = Math.round((now - this.t0) / 1000); this.last = now;
    if (!this.app.loading && this.app.renderer.getRenderTarget() && ++this.full === 60) this.look();     // no target: the headset has not found itself yet
    if (now - this.kept > 1000) { this.kept = now; this.save(); }
  }

  // is there a picture in the middle of the left eye?
  look() {
    this.step('checking the picture');
    const g = this.app.renderer, gl = g.getContext(), t = g.getRenderTarget(), px = new Uint8Array(SIDE * SIDE * 4);
    const before = gl.getError();
    px[3] = 1;                                           // still there afterwards: this kind of layer cannot be read
    g.readRenderTargetPixels(t, (t.width / 4 | 0) - SIDE / 2, (t.height - SIDE) >> 1, SIDE, SIDE, px);
    if (gl.getError() === 0 && px[3] !== 1) { let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 45) n++; this.r.lit = Math.round(n / SIDE / SIDE * 100); }
    this.r.gl = before; this.step('playing');
  }

  end() { this.save(); this.r = null; }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.r)); } catch {} }

  line() {
    let r = null;
    try { r = JSON.parse(localStorage.getItem(KEY)); } catch {}
    return !r ? '' : `Last time in VR${r.simple ? ' (simple graphics)' : ''}: ${r.frames} frames in ${r.secs} s, slowest ${r.worst} ms. Last step: ${r.step}. `
      + `Picture: ${r.lit === null ? 'not checked' : r.lit + '% lit'}. Errors: ${[r.gl && `GL ${r.gl}`, r.error].filter(Boolean).join(', ') || 'none'}. ${this.app.gpu}`;
  }
}
