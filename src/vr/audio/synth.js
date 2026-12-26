// The layers that are honestly better made than recorded: rim modes, the ball's own ring, glass, net, hall responses.
const TAU = Math.PI * 2;
export const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// decaying partials: [hz, seconds to fall 60 dB, level]
const ring = (d, sr, partials, detune = 1, at = 0) => {
  for (const [f, t60, a] of partials) {
    const w = TAU * f * detune / sr, k = Math.exp(-6.91 / (t60 * sr));
    for (let i = at * sr | 0, e = a, n = 0; i < d.length && e > 1e-4; i++, n++, e *= k) d[i] += Math.sin(w * n) * e;
  }
};
// band of noise with an envelope env(t)
const noise = (d, sr, r, lo, hi, env) => {
  const a = Math.exp(-TAU * hi / sr), b = Math.exp(-TAU * lo / sr);
  for (let i = 0, x = 0, y = 0; i < d.length; i++) { x += (1 - a) * (r() * 2 - 1 - x); y += (1 - b) * (x - y); d[i] += (x - y) * env(i / sr); }
};
const fall = (tau, a = 1) => t => a * Math.exp(-t / tau);

function make(ctx, secs, seed, draw) {
  const sr = ctx.sampleRate, b = ctx.createBuffer(1, secs * sr | 0, sr), d = b.getChannelData(0);
  draw(d, sr, rng(seed));
  let peak = 1e-6; for (const x of d) peak = Math.max(peak, Math.abs(x));
  const inN = sr * .0008 | 0, outN = sr * .008 | 0, k = .8 / peak;
  for (let i = 0; i < d.length; i++) d[i] *= k * Math.min(1, i / inN, (d.length - 1 - i) / outN);
  return b;
}
const takes = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, 1 + (i - (n - 1) / 2) * .025));

const RIM = [[431, .9, .5], [689, .75, 1], [1127, .55, .8], [1693, .4, .55], [2351, .28, .4], [3178, .2, .25]];

export function synthSets(ctx) {
  return {
    // weight of a floor bounce
    thud: takes(3, (i, k) => make(ctx, .2, 11 + i, (d, sr, r) => {
      for (let n = 0, ph = 0; n < d.length; n++) { const t = n / sr; ph += TAU * k * (55 + 75 * Math.exp(-t / .025)) / sr; d[n] = Math.sin(ph) * Math.exp(-t / .045); }
      noise(d, sr, r, 120, 900, fall(.006, 1.5));
    })),
    // the air inside the ball ringing, only worth hearing close up
    ping: takes(3, (i, k) => make(ctx, .16, 21 + i, (d, sr) => ring(d, sr, [[940, .12, 1], [1430, .08, .5], [2210, .05, .3]], k))),
    slap: takes(4, (i, k) => make(ctx, .11, 31 + i, (d, sr, r) => {
      noise(d, sr, r, 700 * k, 3600 * k, t => Math.exp(-t / .014) + (t > .006 ? .35 * Math.exp(-(t - .006) / .01) : 0));
      ring(d, sr, [[175 * k, .07, .35]]);
    })),
    tick: takes(4, (i, k) => make(ctx, .22, 41 + i, (d, sr, r) => { ring(d, sr, RIM.map(([f, t, a]) => [f, t * .18, a]), k); noise(d, sr, r, 1500, 6000, fall(.002, 2)); })),
    clang: takes(3, (i, k) => make(ctx, .95, 51 + i, (d, sr, r) => { ring(d, sr, RIM, k); noise(d, sr, r, 900, 5000, fall(.004, 3)); })),
    // the soft roll round the iron
    roll: takes(2, (i, k) => make(ctx, .55, 61 + i, (d, sr, r) => {
      const hum = t => Math.sin(Math.PI * Math.min(1, t / .55)) * (.55 + .45 * Math.sin(TAU * (19 + 5 * i) * t));
      noise(d, sr, r, 600, 2400, hum);
      for (const [f, , a] of RIM.slice(0, 4)) for (let n = 0; n < d.length; n++) d[n] += Math.sin(TAU * f * k * n / sr) * a * .035 * hum(n / sr);
    })),
    glass: takes(3, (i, k) => make(ctx, .3, 71 + i, (d, sr, r) => {
      ring(d, sr, [[158, .16, 1], [1240, .2, .35], [2630, .11, .2], [4100, .06, .1]], k); noise(d, sr, r, 300, 3000, fall(.008, 2.5));
    })),
    // cords: a shower of tiny grains
    rustle: takes(3, (i) => make(ctx, .34, 81 + i, (d, sr, r) => {
      const env = new Float32Array(d.length);
      for (let g = 0; g < 70; g++) { const t = Math.pow(r(), 1.6) * .26, a = r() * Math.exp(-t / .12); for (let n = t * sr | 0, e = a; n < d.length && e > .002; n++, e *= .992) env[n] += e; }
      noise(d, sr, r, 2200, 9000, t => env[t * sr + .5 | 0] ?? 0);
    })),
    // something leaving the hand
    swoosh: takes(2, (i, k) => make(ctx, .2, 91 + i, (d, sr, r) => noise(d, sr, r, 350 * k, 1800 * k, t => Math.sin(Math.PI * t / .2) ** 2))),
  };
}

// hall response: early reflections then a tail that darkens as it dies. Unit energy, so wet levels mean the same in every room.
export function hall(ctx, { rt60, len, pre, early }) {
  const sr = ctx.sampleRate, n = len * sr | 0, b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c), r = rng(101 + c);
    for (let i = pre * sr | 0, lp = 0; i < n; i++) {
      const t = i / sr;
      lp += (.62 - .47 * Math.min(1, t / rt60)) * (r() * 2 - 1 - lp);
      d[i] = lp * Math.exp(-6.91 * t / rt60) * Math.min(1, (t - pre) / .03) * Math.min(1, (len - t) / .1);
    }
    for (const [t, a] of early) { const i = (t + c * .0017) * sr | 0; for (let k = 0; k < 24; k++) d[i + k] += a * .25 * (r() * 2 - 1) * (1 - k / 24); }
    let e = 0; for (const x of d) e += x * x;
    const k = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= k;
  }
  return b;
}
export const HALLS = {
  arena: { rt60: 2.1, len: 2.4, pre: .022, early: [[.031, .5], [.047, .35], [.063, .3], [.089, .22], [.118, .18]] },
  gym: { rt60: 1.5, len: 1.7, pre: .006, early: [[.009, .6], [.018, .45], [.027, .35], [.036, .28], [.055, .2]] },
};

// a buffer that loops without a seam: the last `x` seconds are folded over the first
export function seamless(ctx, src, x = 1.2) {
  const sr = src.sampleRate, X = x * sr | 0, L = src.length - X, out = ctx.createBuffer(src.numberOfChannels, L, sr);
  for (let c = 0; c < src.numberOfChannels; c++) {
    const a = src.getChannelData(c), d = out.getChannelData(c);
    d.set(a.subarray(0, L));
    for (let i = 0; i < X; i++) { const u = i / X * Math.PI / 2; d[i] = a[i] * Math.sin(u) + a[L + i] * Math.cos(u); }
  }
  return out;
}
