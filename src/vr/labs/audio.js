// Audio lab: nobody on the farm can hear, so everything here is measured. Driven by tools/vr/scenes/audio.mjs.
import * as THREE from 'three';
import { Audio } from '../audio/audio.js';
import { Bank } from '../audio/bank.js';
import { PhysBall } from '../phys/ball.js';
import { loadCore } from '../../assets.js';
import { Match } from '../../match.js';
import { clipEvents } from '../../hooper.js';
import { TEAMS } from '../../league.js';

const SR = 48000, DT = 1 / 60;
const HEAD = { p: { x: 0, y: 1.7, z: 0 }, q: { x: 0, y: 0, z: 0, w: 1 } };
const dB = x => 20 * Math.log10(Math.max(x, 1e-9));
const r1 = x => Math.round(x * 10) / 10;
let bank;

// ---------------------------------------------------------------- meters
const K = [[1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585], [1, -2, 1, -1.99004745483398, .99007225036621]];
function kweight(src) {
  const y = Float64Array.from(src);
  for (const [b0, b1, b2, a1, a2] of K) for (let i = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; i < y.length; i++) {
    const x = y[i], o = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = o; y[i] = o;
  }
  return y;
}
// BS.1770: loudest 400 ms (M) and gated whole (I), LUFS
function loudness(buf, from = 0) {
  const ch = [0, 1].map(c => kweight(buf.getChannelData(c))), win = .4 * SR, hop = .1 * SR, blocks = [];
  for (let s = from * SR | 0; s === (from * SR | 0) || s + win <= buf.length; s += hop) {
    let e = 0;
    for (const d of ch) for (let i = s; i < Math.min(s + win, d.length); i++) e += d[i] * d[i];
    blocks.push(e / win);
  }
  const L = e => -.691 + 10 * Math.log10(e + 1e-12), mean = a => a.reduce((s, e) => s + e, 0) / (a.length || 1);
  const abs = blocks.filter(e => L(e) > -70), rel = L(mean(abs)) - 10;
  return { M: r1(L(Math.max(...blocks))), I: r1(L(mean(abs.filter(e => L(e) > rel)))) };
}
const SINC = [1, 2, 3].map(p => Array.from({ length: 32 }, (_, k) => { const t = p / 4 - (k - 15), w = .5 + .5 * Math.cos(Math.PI * t / 16); return Math.sin(Math.PI * t) / (Math.PI * t) * w; }));
// 4x oversampled, dBTP
function truePeak(buf) {
  let peak = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    let sp = 0; for (const x of d) sp = Math.max(sp, Math.abs(x));
    peak = Math.max(peak, sp);
    for (let i = 15; i < d.length - 17; i++) {
      if (Math.abs(d[i]) < sp * .6 && Math.abs(d[i + 1]) < sp * .6) continue;
      for (const h of SINC) { let v = 0; for (let k = 0; k < 32; k++) v += d[i + k - 15] * h[k]; peak = Math.max(peak, Math.abs(v)); }
    }
  }
  return r1(dB(peak));
}
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = -2 * Math.PI / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(a * k), s = Math.sin(a * k), x = i + k, y = x + len / 2, tr = re[y] * c - im[y] * s, ti = re[y] * s + im[y] * c;
      re[y] = re[x] - tr; im[y] = im[x] - ti; re[x] += tr; im[x] += ti;
    }
  }
}
// third-octave band energies of one channel, 200 Hz to 16 kHz
function bands(d, from) {
  const n = 16384, re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = d[from + i] ?? 0;
  fft(re, im);
  const out = [];
  for (let f = 200; f < 16000; f *= 2 ** (1 / 3)) { let e = 0; for (let k = f * n / SR | 0; k < f * 2 ** (1 / 3) * n / SR; k++) e += re[k] ** 2 + im[k] ** 2; out.push(e); }
  return out;
}
// biggest second difference in [a, b) seconds: a click is a spike in it
function jerk(buf, a, b) {
  let m = 0;
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = Math.max(2, a * SR | 0); i < Math.min(d.length, b * SR); i++) m = Math.max(m, Math.abs(d[i] - 2 * d[i - 1] + d[i - 2])); }
  return m;
}

// ---------------------------------------------------------------- offline rig
// events: [seconds, fn(au)]
async function render(seconds, events, head = HEAD) {
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * seconds), SR), au = new Audio({ context: ctx, bank });
  au.listener(head);
  const at = new Map();
  for (const [t, fn] of events.filter(e => e[0] < seconds - .01)) { const q = Math.round(t * SR / 128) * 128 / SR; at.set(q, [...at.get(q) ?? [], fn]); }
  for (const [t, fns] of at) ctx.suspend(t).then(() => { for (const f of fns) f(au); ctx.resume(); });
  const t0 = performance.now(), buf = await ctx.startRendering();
  return { buf, au, ms: performance.now() - t0 };
}
const arena = (exc, secs) => [[.02, au => { au.crowd.venue('arena'); au.crowd.want = true; }], ...Array.from({ length: secs * 20 }, (_, i) => [.05 + i * .05, au => { au.crowd.exc = exc; au.crowd.frame(.05); }])];
const who = (name, x, z) => ({ p: { name }, x, y: 0, z, sc: 1, team: 0 });
const shot = (set, bus, o) => au => au.shot(set, bus, o);
const ball = (kind, p, s, clean) => au => au.ballSound.contact(kind, p, s, clean);

const CLASSES = {
  'dribble, own hand': ball('floor', [.35, .12, -.45], 5),
  'floor bounce 5 m': ball('floor', [0, .12, -5], 6),
  'palm slap': ball('palm', [.3, 1.15, -.35], 4),
  'rim clang 3 m': ball('rim', [0, 3.05, -2.6], 5),
  'rim tick 3 m': ball('rim', [0, 3.05, -2.6], 1),
  'backboard 3 m': ball('board', [0, 3.2, -2.6], 5),
  'swish 6 m': ball('score', [0, 3, -6], 5, true),
  'rim-in 6 m': ball('score', [0, 3, -6], 5, false),
  'squeak 4 m': shot('squeak', 'sfx', { at: [1, .03, -4], gain: .68, ref: 2, wet: .24 }),
  'footstep 3 m': shot('step', 'sfx', { at: [0, .03, -3], gain: .4, ref: 1.6, wet: .12 }),
  'breath 1 m': shot('breath', 'voice', { at: [.6, 1.6, -.8], gain: .18, ref: .7, rolloff: 1.8 }),
  'whistle 8 m': au => au.fx('whistle', [0, 2, -8], 1),
  'horn': au => au.fx('horn', [0, 8, 0], 1),
  'team-mate call 4 m': au => au.people.call(who('Ace Calder', 1, -4), 'ball'),
  'coach 6 m': shot('coach.boxout', 'voice', { at: [4.6, 1.65, -4], gain: 1, ref: 3.5, wet: .2 }),
  'referee 6 m': shot('ref.shooting', 'voice', { at: [0, 1.7, -6], gain: 1, ref: 4, wet: .24 }),
  'announcer': au => au.people.announce(['number', 'n12', 'forthree'], { prio: 8, gain: .76 }),
  'bench 8 m': shot('yeah', 'voice', { at: [7, 1.2, -4], gain: .75, ref: 4, wet: .22 }),
  'big cheer': au => au.crowd.hit('big', 1),
  'organ': au => au.playMusic('music_organ', { loop: false, v: .3, fade: .02 }),
  'break music': au => au.playMusic('music_hype', { v: .65, off: 6.9, fade: .02 }),
};

export async function load() {
  const ctx = new OfflineAudioContext(2, SR, SR);
  bank = new Bank(ctx);
  await Promise.all(['court', 'crowd', 'voices', 'announcer', 'gym'].map(g => bank.load(g)));
  await Promise.all(['intro', 'menu', 'hype', 'organ', 'clutch'].map(n => bank.file(`assets/audio/music_${n}.mp3`)));
  // every slice must start and end near silence, or it clicks
  const edges = [], sizes = {};
  for (const [set, takes] of Object.entries(bank.sets)) {
    sizes[set.split('.')[0]] = (sizes[set.split('.')[0]] ?? 0) + takes.length;
    if (/^crowd_|^gym_|^chant/.test(set)) continue;     // loops, folded seamless at run time
    for (const t of takes) {
      const d = t.b.getChannelData(0), a = t.o * SR | 0, z = Math.min(d.length, (t.o + t.d) * SR | 0) - 1;
      const first = Math.abs(d[a]), last = Math.abs(d[z]);
      if (first > .03 || last > .03) edges.push({ set, first: r1(first * 100) / 100, last: r1(last * 100) / 100 });
    }
  }
  return { missing: bank.missing, bytesMB: r1(bank.bytes / 1e6), takes: sizes, hardEdges: edges };
}

export async function classes() {
  const out = [];
  // does the limiter leave a quiet signal at unity? (master sits at .9, so -20.9 dB in gives this)
  const tone = new OfflineAudioContext(1, SR, SR).createBuffer(1, SR, SR), td = tone.getChannelData(0);
  for (let i = 0; i < td.length; i++) td[i] = .1 * Math.sin(2 * Math.PI * 440 * i / SR);
  const u = await render(1.2, [[.2, au => au.space.play({ b: tone, o: 0, d: 1 }, au.bus.sfx, { prio: 9 })]]);
  let e = 0; for (let i = .5 * SR; i < SR; i++) e += u.buf.getChannelData(0)[i] ** 2;
  out.push({ name: 'chain gain at low level, dB', value: r1(dB(Math.sqrt(e / (.5 * SR) * 2) / .09)) });
  for (const [name, fn] of Object.entries(CLASSES)) {
    const { buf } = await render(name === 'announcer' ? 3.5 : 2.5, [[.25, fn]]);
    out.push({ name, lufsM: loudness(buf, .25).M, dBTP: truePeak(buf) });
  }
  for (const [name, exc] of [['crowd, quiet moment', .2], ['crowd, roaring', 1]]) {
    const { buf } = await render(8, arena(exc, 8));
    out.push({ name, lufsM: loudness(buf, 4).M, lufsI: loudness(buf, 4).I, dBTP: truePeak(buf) });
  }
  const { buf } = await render(8, [[.02, au => au.crowd.venue('gym')], ...Array.from({ length: 150 }, (_, i) => [.05 + i * .05, au => { au.crowd.next = 99; au.crowd.frame(.05); }])]);
  out.push({ name: 'gym room tone', lufsI: loudness(buf, 4).I, dBTP: truePeak(buf) });
  return out;
}

// everything at once, then a flood far past the voice cap
export async function busiest() {
  const pile = au => {
    for (const k of ['big', 'ooh']) au.crowd.hit(k, 1);
    au.fx('horn', [0, 8, 0], 1); au.fx('whistle', [1, 2, -2], 1); au.fx('dunk', [0, 3, -1.5], 1.2);
    au.ballSound.contact('floor', [.3, .12, -.4], 8); au.ballSound.contact('board', [0, 3, -1.5], 7); au.ballSound.contact('palm', [.2, 1.2, -.3], 5);
    au.people.announce(['number', 'n12', 'slam'], { prio: 9, gain: 1 });
    ['Ace Calder', 'Bo Ferris', 'Cy Marlow'].forEach((n, i) => au.people.call(who(n, i - 1, -1.5), 'ball', { prio: 7 }));
    for (let i = 0; i < 6; i++) au.shot('squeak', 'sfx', { at: [i - 3, .03, -2], gain: .4, ref: 2, wet: .2 });
    au.shot('coach.push', 'voice', { at: [3, 1.6, -3], gain: 1, ref: 3.5 });
  };
  const setup = [...arena(1, 6), [.03, au => { au.chant(true); au.playMusic('music_hype', { v: .8, off: 6.9, fade: .02 }); }]];
  const a = await render(6, [...setup, [3, pile]]);
  const sets = ['rim', 'clang', 'bounce', 'thud', 'whistle', 'dunk', 'cheer_big', 'slap', 'squeak'];
  const flood = au => { for (let i = 0; i < 90; i++) au.shot(sets[i % sets.length], 'sfx', { at: [Math.sin(i) * (1 + i % 9), 1, -Math.cos(i) * (1 + i % 9)], gain: 1.3, prio: 1 + i % 8, ref: 3, wet: .3 }); };
  const b = await render(6, [...setup, [3, pile], [3.05, flood]]);
  return {
    busy: { dBTP: truePeak(a.buf), ...loudness(a.buf, 2.9), voices: a.au.space.stats.peak, hrtf: a.au.space.stats.peakHrtf },
    flood: { dBTP: truePeak(b.buf), voices: b.au.space.stats.peak, hrtf: b.au.space.stats.peakHrtf, stolen: b.au.space.stats.stolen, dropped: b.au.space.stats.dropped },
  };
}

// a noise burst walked round the head
export async function spatial() {
  const noise = new OfflineAudioContext(1, SR * .3, SR).createBuffer(1, SR * .3, SR), d = noise.getChannelData(0);
  let seed = 1; for (let i = 0; i < d.length; i++) { seed = seed * 48271 % 2147483647; d[i] = (seed / 1073741823.5 - 1) * .3 * Math.min(1, i / 480, (d.length - i) / 480); }
  const take = { b: noise, o: 0, d: .3 };
  const at = async (deg, dist, head = HEAD) => {
    const a = deg * Math.PI / 180;
    const { buf } = await render(.8, [[.25, au => au.space.play(take, au.bus.sfx, { at: [Math.sin(a) * dist, 1.7, -Math.cos(a) * dist], ref: 2, prio: 9 })]], head);
    const L = buf.getChannelData(0), R = buf.getChannelData(1), from = .25 * SR | 0;
    let el = 0, er = 0; for (let i = from; i < from + .32 * SR; i++) { el += L[i] * L[i]; er += R[i] * R[i]; }
    let best = 0, lag = 0; for (let k = -48; k <= 48; k++) { let s = 0; for (let i = from; i < from + 8000; i++) s += L[i] * R[i + k]; if (s > best) { best = s; lag = k; } }
    const l = bands(L, from), r = bands(R, from);
    return { deg, dist, ildDb: r1(10 * Math.log10(er / el)), itdMs: Math.round(-lag / SR * 1e5) / 100, spec: l.map((e, i) => 10 * Math.log10(e + r[i] + 1e-12)) };
  };
  const apart = (a, b) => r1(a.spec.reduce((s, v, i) => s + Math.abs(v - b.spec[i]), 0) / a.spec.length);
  const near = [];
  for (let deg = 0; deg < 360; deg += 45) near.push(await at(deg, 2));
  const far0 = await at(0, 14), far180 = await at(180, 14);
  // head turned to face +x: something dead ahead of the old pose is now on the left
  const turned = await at(0, 2, { p: HEAD.p, q: { x: 0, y: -Math.SQRT1_2, z: 0, w: Math.SQRT1_2 } });
  return {
    circle: near.map(({ deg, ildDb, itdMs }) => ({ deg, rightMinusLeftDb: ildDb, leftEarLagMs: itdMs })),
    frontBackSpectralDb: { 'HRTF 2 m, 0 vs 180': apart(near[0], near[4]), 'HRTF 2 m, 45 vs 135': apart(near[1], near[3]), 'equal-power 14 m, 0 vs 180': apart(far0, far180) },
    headTurnedRight90_frontSourceIs: { rightMinusLeftDb: turned.ildDb },
  };
}

export async function clicks() {
  const sine = new OfflineAudioContext(1, SR * 3, SR).createBuffer(1, SR * 3, SR), d = sine.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = .35 * Math.sin(2 * Math.PI * 220 * i / SR);
  let v;
  const start = au => { v = au.space.play({ b: sine, o: 0, d: 3 }, au.bus.sfx, { prio: 9 }); };
  const { buf } = await render(2.4, [[0, start], [.8, au => au.fade(0, .06)], [1.2, au => au.fade(1, .15)], [1.8, au => au.space.stop(v)]]);
  const steady = jerk(buf, .5, .75), x = (a, b) => r1(jerk(buf, a, b) / steady);
  return { timesSteadyState: { 'start (fade in)': x(0, .14), 'suspend fade': x(.79, .9), 'resume fade': x(1.19, 1.4), 'voice stop or steal': x(1.79, 1.85) } };
}

export async function cpu() {
  const full = au => { for (let i = 0; i < 28; i++) au.shot('clang', 'sfx', { at: [Math.sin(i) * 3, 1, -Math.cos(i) * 3], gain: .2, prio: 9, ref: 3, wet: .3, rate: .2 }); };
  const beds = arena(1, 5);
  const idle = await render(5, beds), loaded = await render(5, [...beds, [.3, au => au.chant(true)], [.4, full]]);
  // where it goes: each part alone
  const long = (n, dist, wet) => au => { for (let i = 0; i < n; i++) au.shot('clang', 'sfx', { at: [Math.sin(i) * dist, 1, -Math.cos(i) * dist], gain: .2, prio: 9, wet, rate: .2 }); };
  const part = async events => r1((await render(5, events)).ms / 50);
  const parts = { nothing: await part([]), '8 HRTF dry': await part([[.3, long(8, 3, 0)]]), '8 HRTF + hall': await part([[.3, long(8, 3, .3)]]), '20 equal-power dry': await part([[.3, long(20, 15, 0)]]) };
  return { bedsAndHall_pctOfOneCore: r1(idle.ms / 50), plus28VoicesAnd8Hrtf_pct: r1(loaded.ms / 50), hrtf: loaded.au.space.stats.peakHrtf, voices: loaded.au.space.stats.peak, ...parts };
}

// ---------------------------------------------------------------- the real match, heard from a player's head
export async function match(seconds) {
  const C = await loadCore(), ev = clipEvents(C.rig, C.db);
  const ctx = new OfflineAudioContext(2, SR * seconds, SR), au = new Audio({ context: ctx, bank });
  const subs = [], counts = {}, events = {}, marks = [];
  const space = au.space, shotFn = au.shot.bind(au), voiceFn = au.voice.bind(au);
  au.shot = (set, bus, o) => { const v = shotFn(set, bus, o); if (v) counts[set] = (counts[set] ?? 0) + 1; return v; };
  au.voice = (take, bus, o) => { const v = voiceFn(take, bus, o); if (v) counts[`(${bus} line)`] = (counts[`(${bus} line)`] ?? 0) + 1; return v; };
  const game = { T: [TEAMS[0], TEAMS[1]], opts: { rules: { court: 'home' } }, user: null, paused: false, intro: { t: 4 }, refs: [null, { x: -3, z: 8.4 }], on: (_, fn) => subs.push(fn) };
  let exc = .25, now = 0;
  const on = (e, d) => {
    if (e === 'sfx') return au.fx(d.n, d.p, d.v, d.x);
    events[e] = (events[e] ?? 0) + 1;
    for (const f of subs) f(d, e);
    // the reactions play.js asks for
    if (e === 'score') { marks.push([now, e]); exc = Math.min(1, exc + .4); au.crowdHit(d.t === 0 ? d.val === 3 ? 'big' : 'med' : 'aww', .8); }
    if (e === 'block' || e === 'steal') au.crowdHit(d.o.team === 0 ? 'med' : 'aww', .8);
    if (e === 'foul' || e === 'violation') marks.push([now, e]);
  };
  const M = game.M = new Match({ rig: C.rig, db: C.db, ev, teams: game.T, qlen: 120, diff: 'pro', on, rules: { fouls: true, fatigue: true, subs: true } });
  M.ball = new PhysBall();
  M.start();
  const me = M.on[0][0];
  game.user = { cur: me, team: 0 };
  const camera = new THREE.PerspectiveCamera(), app = { camera, play: game, session: null };
  const step = () => {
    M.tick(DT);
    camera.position.set(me.x, 1.7 * me.sc, me.z); camera.lookAt(M.ball.s.x, 1.5, M.ball.s.z); camera.updateMatrixWorld();
    exc = Math.max(.2, exc - DT * .09);
    au.update(exc); au.startBeds(); au.chant(M.phase === 'live' && M.poss === 1 && exc > .42);
    au.frame(app, DT);
  };
  let next = ctx.suspend(DT), ticks = 0, tickMs = 0, voiceSum = 0;
  const t0 = performance.now(), done = ctx.startRendering();
  for (let i = 1; next; i++) {
    await next;
    now = i * DT;
    const a = performance.now(); step(); tickMs += performance.now() - a;
    space.prune(ctx.currentTime); voiceSum += space.voices.length; ticks++;
    next = (i + 1) * DT < seconds - DT ? ctx.suspend((i + 1) * DT) : null;
    ctx.resume();
  }
  const buf = await done, ms = performance.now() - t0;
  picture(buf, marks, `real match, ${seconds} s, heard from ${me.p.name} on the floor`);
  return {
    seconds, score: M.score, events, sounds: Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1])),
    voices: { peak: space.stats.peak, mean: r1(voiceSum / ticks), peakHrtf: space.stats.peakHrtf, stolen: space.stats.stolen, dropped: space.stats.dropped },
    mix: { ...loudness(buf, 1), dBTP: truePeak(buf) },
    hooked: au.ballSound.hooked, renderXRealtime: r1(seconds * 1000 / ms), gameAndAudioJsMsPerFrame: r1(tickMs / ticks * 100) / 100,
  };
}

// every match event once, with every dice roll going its way, then the practice gym
export async function events() {
  const C = await loadCore(), ev = clipEvents(C.rig, C.db), T = [TEAMS[0], TEAMS[1]];
  const M = new Match({ rig: C.rig, db: C.db, ev, teams: T, qlen: 120, diff: 'pro', on: () => {}, rules: { fouls: true } });
  M.start();
  const h = M.on[0][1], o = M.on[1][1], game = { M, T, opts: { rules: { court: 'home' } }, user: { cur: M.on[0][0], team: 0 }, refs: [null, { x: -3, z: 8.4 }], on: () => {} };
  const LIST = [['tip', {}], ['shot', { by: o }], ['shot', { by: o, ft: true }], ['screen', { S: M.on[0][4], H: M.on[0][0] }], ['score', { t: 0, h, val: 3, f: { kind: 'shot' } }],
    ['score', { t: 1, h: o, val: 2, f: { kind: 'dunk' } }], ['score', { t: 0, h: null, val: 2, f: null }], ['miss', { by: o, c: .5 }], ['rebound', { h }], ['poss', { t: 0 }], ['foul', { by: o, on: h, shot: true, and1: true, n: 1 }],
    ['foul', { by: h, on: o, charge: true, n: 0 }], ['violation', { k: 'SHOT CLOCK VIOLATION' }], ['violation', { k: '8-SECOND VIOLATION' }], ['violation', { k: 'BACKCOURT VIOLATION' }],
    ['oob', { t: 1 }], ['timeout', { t: 0 }], ['sub', { in: h, out: o }], ['block', { o: h, h: o }], ['dunk', { h }], ['steal', { o: h }], ['heat', h], ['takeoff', o], ['quarter', { q: 2 }], ['over', {}]];
  const heard = {}, random = Math.random;
  let now = [];
  const spy = au => {
    const shot = au.shot.bind(au), voice = au.voice.bind(au);
    au.shot = (set, bus, opts) => { now.push(set); return shot(set, bus, opts); };
    au.voice = (take, bus, opts) => { now.push(bus === 'ann' ? 'PA' : 'ref'); return voice(take, bus, opts); };
    au.attach(game);
  };
  const steps = LIST.map(([e, d], i) => [.5 + i * 3, au => {
    now = heard[`${i} ${e}${d.k ? ' ' + d.k : ''}`] = [];
    au.people.annFree = au.people.coachNext = 0; au.people.quiet.clear(); au.people.calls.length = 0;
    Math.random = () => .01; au.event(e, d); Math.random = random;
  }]);
  const { au, buf } = await render(.5 + LIST.length * 3, [[.1, spy], ...steps]);
  const silent = Object.keys(heard).filter(k => !heard[k].length);
  for (const k of Object.keys(heard)) heard[k] = heard[k].join(' ');

  // practice: a gym, not an arena
  const gym = { ...game, M: Object.assign(Object.create(M), { practice: { team: 0 } }), user: null };
  let room;
  const g = await render(8, [[.05, au => { au.startBeds(); au.attach(gym); }], ...Array.from({ length: 140 }, (_, i) => [.1 + i * .05, au => { au.crowd.next = Math.min(au.crowd.next, 1); au.crowd.frame(.05, gym); au.crowdHit('big', 1); }]),
    [7.5, au => { room = { room: au.crowd.room, layers: Object.keys(au.crowd.layers), hall: au.room }; }]]);
  return { ...heard, silent, mixAllEvents: { dBTP: truePeak(buf) }, gym: { ...room, ...loudness(g.buf, 2), dBTP: truePeak(g.buf) } };
}

function picture(buf, marks, title) {
  const c = document.getElementById('pic') ?? document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'pic' }));
  c.width = innerWidth; c.height = innerHeight;
  const g = c.getContext('2d'), W = c.width, H = c.height, d = [0, 1].map(i => buf.getChannelData(i)), per = buf.length / W;
  g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, W, H);
  const lane = H * .2;
  for (let ch = 0; ch < 2; ch++) for (let x = 0; x < W; x++) {
    let p = 0; for (let i = x * per | 0; i < (x + 1) * per; i++) p = Math.max(p, Math.abs(d[ch][i]));
    g.fillStyle = p > .89 ? '#f44' : '#5ad'; const y = 40 + lane * ch + lane / 2; g.fillRect(x, y - p * lane / 2, 1, p * lane + 1);
  }
  // spectrogram of the mono sum, log frequency
  const n = 2048, top = 40 + lane * 2 + 10, sh = H - top - 4, img = g.createImageData(W, sh);
  for (let x = 0; x < W; x++) {
    const re = new Float64Array(n), im = new Float64Array(n), s = x * per | 0;
    for (let i = 0; i < n; i++) re[i] = ((d[0][s + i] ?? 0) + (d[1][s + i] ?? 0)) / 2 * (.5 - .5 * Math.cos(2 * Math.PI * i / n));
    fft(re, im);
    for (let y = 0; y < sh; y++) {
      const f = 60 * (16000 / 60) ** (1 - y / sh), k = f * n / SR | 0, v = Math.max(0, Math.min(1, (dB(Math.hypot(re[k], im[k]) / n * 4) + 96) / 80)), o = (y * W + x) * 4;
      img.data[o] = 255 * Math.min(1, v * 1.7); img.data[o + 1] = 255 * v ** 2; img.data[o + 2] = 255 * (v < .5 ? v : 1 - v); img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, top);
  g.font = '12px sans-serif';
  for (const [t, e] of marks) { const x = t * SR / per; g.fillStyle = e === 'score' ? '#6f6' : '#ff0'; g.fillRect(x, 26, 2, 14); g.fillText(e, x + 4, 37); }
  g.fillStyle = '#eee'; g.fillText(`${title}. Left, right, spectrogram (60 Hz to 16 kHz). Red = above -1 dBFS.`, 8, 16);
}

// a real, running context (muted by the headless flag): unlock, XR session, headset off and on
export async function live() {
  const au = new Audio(), errs = [];
  const app = { camera: new THREE.PerspectiveCamera(), play: null, session: null };
  au.unlock();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(1200);
  au.startBeds(); au.playMusic('music_menu', { v: .5 });
  for (let i = 0; i < 60; i++) { au.frame(app, DT); await wait(16); }
  au.play('ui_ok', { at: new THREE.Vector3(.2, 1.4, -.4) });
  const out = { unlocked: au.ctx.state, voicesAfterClick: au.stats().voices, layers: Object.keys(au.crowd.layers), music: au.mu?.f };
  const session = app.session = await navigator.xr.requestSession('immersive-vr', {});
  const gl = document.createElement('canvas').getContext('webgl2', { xrCompatible: true });
  await gl.makeXRCompatible();
  session.updateRenderState({ baseLayer: new XRWebGLLayer(session, gl) });
  const loop = () => { au.frame(app, DT); session.requestAnimationFrame(loop); };
  session.requestAnimationFrame(loop);
  await wait(300);
  for (const state of ['hidden', 'visible', 'visible-blurred', 'visible']) {
    window.XRD.updateVisibilityState(state); await wait(500);
    out[`${Object.keys(out).length}: headset ${state}`] = `context ${au.ctx.state}, fade ${r1(au.pre.gain.value * 100) / 100}`;
  }
  await session.end(); app.session = null; au.frame(app, DT); await wait(300);
  out.afterSessionEnd = `context ${au.ctx.state}`;
  await au.ctx.close();
  return { ...out, errs };
}

window.LAB = { load, classes, busiest, spatial, clicks, cpu, match, events, live };
window.READY = true;
