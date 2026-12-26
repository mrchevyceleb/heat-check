// Cuts the generated takes into one Opus file per group and writes sprites.js (offsets). Build tool only:
//   node src/vr/audio/make.mjs <rawTakesDir> <outDir> [--probe]
// Takes were generated with ElevenLabs (eleven_v4 speech, sound_effect); see assets/vr/SOURCES.md.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const [raw, out, mode] = process.argv.slice(2), SR = 48000, HOP = 240;
const ff = (args, input) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', ...args], { input, maxBuffer: 1 << 28 });
  if (r.status) throw new Error(String(r.stderr));
  return r.stdout;
};
// The router's sound_effect WAVs hold stereo frames behind a mono header (speech is truly mono), so effects are read as
// raw stereo and downmixed; read by the header they would play at half speed, an octave low.
const load = (n, channels = 2) => {
  const wav = readFileSync(path.join(raw, `${n}.wav`)), pcm = wav.subarray(wav.indexOf('data') + 8);
  return new Float32Array(new Uint8Array(ff(['-f', 's16le', '-ar', String(SR), '-ac', String(channels), '-i', '-', '-ac', '1', '-f', 'f32le', '-'], pcm)).buffer);
};

const envelope = x => Array.from({ length: x.length / HOP | 0 }, (_, i) => { let s = 0; for (let k = i * HOP; k < i * HOP + HOP; k++) s += x[k] * x[k]; return Math.sqrt(s / HOP); });
// Spoken lines and breaths: runs above `floor` dB under the take's loud level, joined across gaps shorter than `gap`.
function split(x, { gap, floor = -36, min = .09 }) {
  const env = envelope(x), top = [...env].sort((a, b) => a - b)[env.length * .995 | 0], thr = top * 10 ** (floor / 20), seg = [];
  env.forEach((e, i) => {
    if (e < thr) return;
    const t = i * HOP / SR, last = seg[seg.length - 1];
    if (last && t - last[1] < gap) last[1] = t + HOP / SR; else seg.push([t, t + HOP / SR]);
  });
  return seg.filter(([a, b]) => b - a >= min);
}
// Impacts ring into each other's room tails, so they are cut at sharp rises instead.
function onsets(x, { len, rel = .2, space = .2 }) {
  const env = envelope(x), top = Math.max(...env), at = [];
  env.forEach((e, i) => {
    const before = env.slice(Math.max(0, i - 14), Math.max(1, i - 2)).sort((a, b) => a - b);
    if (e > top * rel && e > 2.2 * before[before.length >> 1] && (!at.length || (i - at.at(-1)) * HOP / SR > space)) at.push(i);
  });
  return at.map((i, k) => { const a = Math.max(0, (i - 1) * HOP / SR); return [a, Math.min(a + len, k + 1 < at.length ? at[k + 1] * HOP / SR - .02 : x.length / SR)]; });
}
function clip(x, [a, b], { speech = false, tail = .09, hp = 70, fade = .035 } = {}) {
  const y = x.slice(Math.max(0, (a - .012) * SR | 0), Math.min(x.length, (b + tail) * SR | 0));
  const c = Math.exp(-2 * Math.PI * hp / SR);
  for (let i = 0, px = 0, py = 0; i < y.length; i++) { const v = y[i]; py = c * (py + v - px); px = v; y[i] = py; }
  let peak = 0, sum = 0, n = 0;
  for (const v of y) peak = Math.max(peak, Math.abs(v));
  for (const v of y) if (Math.abs(v) > peak * .06) { sum += v * v; n++; }
  // speech is levelled by loudness so every voice sits the same, effects by peak so their transients stay
  const g = speech ? .14 / Math.sqrt(sum / (n || 1)) : .86 / (peak || 1);
  const fi = SR * .004, fo = Math.min(y.length / 2, SR * fade);
  for (let i = 0; i < y.length; i++) {
    let v = y[i] * g;
    if (Math.abs(v) > .7) v = Math.sign(v) * (.7 + .18 * Math.tanh((Math.abs(v) - .7) / .18));
    y[i] = v * Math.min(1, i / fi, (y.length - 1 - i) / fo);
  }
  return y;
}
const encode = (name, x, kbps) => ff(['-y', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', `${kbps}k`, path.join(out, `${name}.ogg`)], Buffer.from(x.buffer, x.byteOffset, x.byteLength));

const PLAYER = 'ball here open swing screenL screenR help gothelp shot andone boxout switch gotball letsgo';
const SPEECH = {
  p1: { p1: PLAYER }, p2: { p2: PLAYER }, p3: { p3: PLAYER }, p4: { p4: PLAYER },
  coach: { coach: 'feet back run goodlook boxout lockin time push hands talk nicepass thatsit bringin openman' },
  ref: { ref: 'foul blocking charge shooting travel double oob shotclock eight backcourt goaltend jumpball one two three timeout' },
  ann: {
    ann_a: Array.from({ length: 20 }, (_, i) => `n${i}`).join(' '),
    ann_b: 't20 t30 t40 t50 t60 t70 t80 t90 number pos_PG pos_SG pos_SF pos_PF pos_C at_PG at_SG at_SF at_PF at_C',
    ann_c: 'two forthree downtown slam line foulon checkin noise defense timeout endq1 half endq3 ot final',
    ann_t: 'HBR FRG VLT MON GLC TMB HRN MID home visitors',
  },
};
// key: [take, how to cut it, max takes kept]. No cut: the whole take, trimmed, is one sound.
const FX = {
  court: {
    squeak: ['squeak_short', { len: .32 }, 8], skid: ['squeak_long', { len: .55 }, 6], step: ['steps', { len: .22 }, 10],
    catch: ['catches', { len: .26 }, 6], bump: ['bodies', { len: .42 }, 4], breath: ['breaths', { gap: .12, floor: -15 }, 8],
    swish: ['swish'], whistle: ['whistles', { gap: 99, floor: -19 }],
  },
  stands: { wow: ['bench_wow'], yeah: ['bench_yeah'], heckle: ['heckle'] },
};

mkdirSync(out, { recursive: true });
const manifest = {}; let bad = 0;
const sprite = (name, items, kbps) => {
  const pad = SR * .08 | 0, all = new Float32Array(items.reduce((n, [, y]) => n + y.length + pad, pad)), map = {};
  let at = pad;
  for (const [key, y] of items) { all.set(y, at); (map[key] ??= []).push([+(at / SR).toFixed(3), +(y.length / SR).toFixed(3)]); at += y.length + pad; }
  encode(name, all, kbps); manifest[name] = map;
  console.log(`${name}.ogg ${(all.length / SR).toFixed(1)} s, ${items.length} clips`);
};
for (const [group, takes] of Object.entries(SPEECH)) {
  const items = [];
  for (const [take, keys] of Object.entries(takes)) {
    const x = load(take, 1), names = keys.split(' '), seg = split(x, { gap: take === 'ann_a' ? .26 : .34 });
    if (mode === '--probe' || seg.length !== names.length) console.log(take, `want ${names.length} got ${seg.length}:`, seg.map(([a, b]) => `${a.toFixed(2)}+${(b - a).toFixed(2)}`).join(' '));
    if (seg.length !== names.length) { bad++; continue; }
    seg.forEach((s, i) => items.push([names[i], clip(x, s, { speech: true, hp: 90 })]));
  }
  if (mode !== '--probe') sprite(group, items, 40);
}
for (const [group, keys] of Object.entries(FX)) {
  const items = [];
  for (const [key, [take, cut, max]] of Object.entries(keys)) {
    const x = load(take), all = !cut && split(x, { gap: 99, floor: -42 });
    const seg = cut ? (cut.len ? onsets(x, cut) : split(x, cut)) : all;
    if (mode === '--probe') console.log(take, seg.length, seg.map(([a, b]) => `${a.toFixed(2)}+${(b - a).toFixed(2)}`).join(' '));
    // the loudest takes are the cleanest ones; keep them in playing order
    const peak = ([a, b]) => { let p = 0; for (let i = a * SR | 0; i < b * SR; i++) p = Math.max(p, Math.abs(x[i])); return p; };
    const keep = max ? seg.map(s => [s, peak(s)]).sort((a, b) => b[1] - a[1]).slice(0, max).map(a => a[0]).sort((a, b) => a[0] - b[0]) : seg;
    for (const s of keep) items.push([key, clip(x, s, cut?.len ? { tail: 0, fade: cut.len * .5 } : { fade: .12 })]);
  }
  if (mode !== '--probe') sprite(group, items, 64);
}
if (mode !== '--probe') {
  encode('gym_tone', load('gym_tone'), 48);
  writeFileSync(path.join(out, 'sprites.js'), `// generated by make.mjs: file -> key -> takes as [start, length] in seconds\nexport default ${JSON.stringify(manifest)};\n`);
}
if (bad) { console.error(`${bad} speech take(s) did not split into the expected lines`); process.exit(1); }
