// The performance recorder. It runs from boot, so one headset session is enough: frame times, late frames, script time by
// part, draws, triangles, resolution and refresh rate, kept per scene in fixed arrays. Nothing leaves the device.
import {Coach} from '../../ai.js';
import {Animator} from '../../motion.js';
import {Body} from '../../rig.js';
import {Ball} from '../../ball.js';
import {Play} from '../../play.js';
import {Net} from '../arena/net.js';
import {HandBall} from '../phys/handball.js';
import * as throwlog from '../phys/throwlog.js';
import {HZ} from '../render/quality.js';

export const SCENES = ['title', 'tip-off', 'half court', 'replay', 'menu', 'stoppage', 'practice', 'loading'];
export const PARTS = ['AI', 'motion', 'physics', 'game', 'draw', 'UI', 'audio', 'submit'];
const KEY = 'hcvr_perf', BINS = 1000;                              // 0.1 ms a bin; the last one is "100 ms or more"
const EVERY = 31;          // parts are timed on one frame in this many: a timed frame is slower, so fewer than 1 in 20 keeps them out of the p95. Odd, so the jumbotron's every other frame is sampled fairly
const bin = ms => Math.min(BINS - 1, ms * 10 | 0);
const at = (h, n, p) => { for (let i = 0, k = 0; i < BINS; i++) if ((k += h[i]) >= p * n) return (i + .5) / 10; return 0; };
const fresh = () => ({ n: 0, late: 0, time: 0, worst: 0, frame: new Uint32Array(BINS), cpu: new Uint32Array(BINS), cpuSum: 0,
  parts: new Float64Array(PARTS.length), timed: 0, timedSum: 0, draws: 0, drawsMax: 0, tris: 0, trisMax: 0, scale: 0, scaleMin: 1, hz: 0 });

export class Recorder {
  constructor(app) {
    this.app = app; this.worn = false; this.inner = 0; this.t0 = 0; this.skip = false;
    this.frames = 0; this.timing = false;
    this.now = new Float64Array(PARTS.length);                     // this frame, ms by part
    this.live = { n: 0, cpu: 0, timed: 0, parts: new Float64Array(PARTS.length) };
    this.last = { draws: 0, triangles: 0 };
    this.clear();
    this.wrap(Coach.prototype, 'think', 'AI');
    for (const f of ['match', 'advance']) this.wrap(Animator.prototype, f, 'motion');
    for (const f of ['fk', 'armIK', 'legIK', 'plant', 'finish']) this.wrap(Body.prototype, f, 'motion');
    this.wrap(Ball.prototype, 'update', 'physics');
    this.wrap(HandBall.prototype, 'step', 'physics');
    this.wrap(Net.prototype, 'update', 'physics');
    this.wrap(Play.prototype, 'tickAll', 'game');
    this.wrap(Play.prototype, 'draw', 'draw');
    this.wrap(app.ui, 'frame', 'UI');
    this.wrap(app.audio, 'frame', 'audio');
    this.wrap(app.renderer, 'render', 'submit');
    app.renderer.info.autoReset = false;                           // one count per frame: eyes, shadow and jumbotron together
  }

  // each part's time is its own: what it spends inside another part is counted there
  wrap(target, name, part) {
    const fn = target?.[name], i = PARTS.indexOf(part), rec = this;
    if (!fn) return;
    target[name] = function () {
      if (!rec.timing) return fn.apply(this, arguments);
      const t = performance.now(), held = rec.inner;
      rec.inner = 0;
      try { return fn.apply(this, arguments); } finally {
        const d = performance.now() - t;
        rec.now[i] += d - rec.inner; rec.inner = held + d;
      }
    };
  }

  clear() { this.scenes = Object.fromEntries(SCENES.map(n => [n, fresh()])); }

  where() {
    const a = this.app, p = a.play;
    if (a.loading) return 'loading';
    if (a.modeName === 'title') return 'title';
    if (a.ui?.isOpen || !p || p.paused) return 'menu';
    if (p.rp) return 'replay';
    if (p.M.practice) return 'practice';
    const ph = p.M.phase;
    return ph === 'pre' || ph === 'tip' ? 'tip-off' : ph === 'live' || ph === 'inb' ? 'half court' : 'stoppage';
  }

  begin() {
    this.timing = this.frames++ % (this.app.debug.panel?.open ? 5 : EVERY) === 0;    // open panel: a live readout, and those frames are not recorded
    this.t0 = performance.now(); this.now.fill(0);
    this.app.renderer.info.reset();
  }

  // real is the time since the last frame, in seconds
  end(real, xrFrame) {
    const a = this.app, cpu = performance.now() - this.t0, r = a.renderer.info.render, live = this.live;
    this.last.draws = r.calls; this.last.triangles = r.triangles;
    live.n++; live.cpu += cpu;
    if (this.timing) { live.timed++; for (let i = 0; i < PARTS.length; i++) live.parts[i] += this.now[i]; }

    if (xrFrame && !this.worn) { this.worn = true; this.clear(); }
    if (!!xrFrame !== this.worn) return;                           // once a headset has been on, the flat preview is not the record
    // reading the numbers, a system menu over the game and the first frame back from either are not the game
    const away = a.debug.panel?.open || xrFrame && xrFrame.session.visibilityState !== 'visible' || real > 1 || real <= 0;    // XR and window frames are on different clocks
    if (away || this.skip) { this.skip = !!away; return; }

    const s = this.scenes[this.where()], q = a.quality, hz = xrFrame?.session.frameRate || HZ, ms = real * 1000;
    s.n++; s.time += real; s.frame[bin(ms)]++; s.cpu[bin(cpu)]++; s.cpuSum += cpu; s.hz = hz;
    if (xrFrame && real > 1.4 / hz) s.late++;
    if (ms > s.worst) s.worst = ms;
    if (this.timing) { s.timed++; s.timedSum += cpu; for (let i = 0; i < PARTS.length; i++) s.parts[i] += this.now[i]; }
    s.draws += r.calls; s.tris += r.triangles; s.scale += q.scale;
    if (r.calls > s.drawsMax) s.drawsMax = r.calls;
    if (r.triangles > s.trisMax) s.trisMax = r.triangles;
    if (q.scale < s.scaleMin) s.scaleMin = q.scale;
  }

  // average ms per frame since the last call, for the live readout
  read() {
    const l = this.live, n = l.n || 1, out = { script: l.cpu / n };
    PARTS.forEach((p, i) => out[p] = l.parts[i] / (l.timed || 1));
    l.n = l.cpu = l.timed = 0; l.parts.fill(0);
    return out;
  }

  report() {
    const a = this.app, round = (v, d = 2) => +v.toFixed(d), scenes = {};
    for (const name of SCENES) {
      const s = this.scenes[name];
      if (!s.n) continue;
      const k = s.timed || 1, parts = Object.fromEntries(PARTS.map((p, i) => [p, round(s.parts[i] / k)]));
      scenes[name] = {
        frames: s.n, seconds: round(s.time, 1), hz: s.hz, late: s.late,
        frameMs: { p50: at(s.frame, s.n, .5), p95: at(s.frame, s.n, .95), p99: at(s.frame, s.n, .99), worst: round(s.worst, 1) },
        scriptMs: { mean: round(s.cpuSum / s.n), p95: at(s.cpu, s.n, .95), ...parts, other: round(Math.max(0, s.timedSum - s.parts.reduce((x, y) => x + y)) / k) },
        draws: { mean: Math.round(s.draws / s.n), max: s.drawsMax }, triangles: { mean: Math.round(s.tris / s.n), max: s.trisMax },
        scale: { mean: round(s.scale / s.n), min: round(s.scaleMin) },
      };
    }
    return {
      game: 'heat-check-vr', at: new Date().toISOString(), headset: this.worn, agent: navigator.userAgent, gpu: a.gpu,
      tier: a.quality.tier, foveation: a.quality.fov, note: `script = time inside the frame callback (not GPU time). Its parts exclude each other and are timed on 1 frame in ${EVERY}`, scenes,
    };
  }

  // kept on the device so a closed session or a killed tab does not lose it
  store() {
    throwlog.flush();
    const r = this.report();
    if (Object.keys(r.scenes).length) try { localStorage.setItem(KEY, JSON.stringify(r, null, 1)); } catch {}
  }

  get stored() { return localStorage.getItem(KEY); }

  // one file for one button: the frame times, then the real throws kept (phys/throwlog.js), one a line
  text() {
    this.store();
    const kept = throwlog.throws(), perf = this.stored || (kept.length ? JSON.stringify(this.report(), null, 1) : '');
    return perf && `${perf.slice(0, -2)},\n "throws": [\n${kept.map(t => JSON.stringify(t)).join(',\n')}\n ]\n}`;
  }

  // downloads the record as a small file; after a reload it is the last one kept
  file() {
    const text = this.text();
    if (!text) return false;
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `heatcheck-perf-${JSON.parse(text).at.slice(0, 19).replace(/[:T]/g, '-')}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    return true;
  }
}

// bytes the textures and render targets in a scene take on the GPU (compressed ones counted as stored)
export function textureBytes(scene, extra = []) {
  const seen = new Set();
  let total = 0;
  const add = t => {
    if (!t?.isTexture || seen.has(t)) return;
    seen.add(t);
    if (t.isCompressedTexture) { for (const m of t.mipmaps) total += m.data.byteLength; return; }
    const img = t.image;
    if (!img?.width) return;
    const texel = t.type === 1015 ? 16 : t.type === 1016 ? 8 : 4;                 // float, half float, byte
    total += img.width * img.height * (img.depth || 1) * texel * (t.generateMipmaps ? 4 / 3 : 1);
  };
  scene.traverse(o => {
    add(o.skeleton?.boneTexture);
    for (const m of [].concat(o.material || [])) {
      for (const v of Object.values(m)) add(v);
      for (const u of Object.values(m.uniforms ?? {})) add(u.value);
    }
    if (o.shadow?.map) add(o.shadow.map.texture);
  });
  add(scene.environment);
  extra.forEach(add);
  return total;
}
