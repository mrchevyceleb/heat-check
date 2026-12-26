// Takes are loaded by group when first needed. A set remembers its last take so nothing repeats back to back.
import { bin } from '../../assets.js';
import SPRITES from './sprites.js';
import { synthSets } from './synth.js';

const run = (stem, n) => Array.from({ length: n }, (_, i) => stem + (i + 1));
const one = names => Object.fromEntries(names.map(n => [n, [n]]));
// recordings shared with the flat game
const MP3 = {
  court: {
    bounce: run('bounce', 4), rim: run('rim', 4), board: run('board', 3), swish: run('swish', 3), dunk: run('dunk', 2),
    catch: run('catch', 3), squeak: run('squeak', 7), squeak3: ['squeak3'], block: run('block', 2), bump: run('bump', 2),
    ...one(['land', 'whistle', 'horn', 'shotclock', 'ui_move', 'ui_ok', 'wipe', 'perfect', 'heat']),
  },
  crowd: {
    cheer_big: ['cheer_big', 'cheer_big2'], cheer_med: ['cheer_med', 'cheer_med2', 'cheer_med3'], ooh: ['ooh', 'ooh2'],
    ...one(['aww', 'boo', 'crowd_bed', 'crowd_hype']), chant: ['chant_d'],
  },
};
const OGG = { court: ['court'], voices: ['p1', 'p2', 'p3', 'p4', 'coach', 'ref'], announcer: ['ann'], crowd: ['stands'], gym: ['gym_tone'] };
const BARE = new Set(['court', 'stands']); // their sprite keys are set names; the others become file.key

export class Bank {
  constructor(ctx, base = '') { this.ctx = ctx; this.base = base; this.sets = {}; this.files = new Map(); this.groups = {}; this.missing = []; this.bytes = 0; }

  load(group) { return this.groups[group] ||= this.fetch(group); }

  async fetch(group) {
    if (group === 'court') for (const [set, buffers] of Object.entries(synthSets(this.ctx))) for (const b of buffers) this.add(set, b);
    const jobs = [];
    for (const [set, names] of Object.entries(MP3[group] ?? {}))
      for (const n of names) jobs.push(this.file(`assets/audio/${n}.mp3`).then(b => b && this.add(set, b)));
    for (const f of OGG[group] ?? []) jobs.push(this.file(`assets/vr/audio/${f}.ogg`).then(b => {
      if (!b) return;
      if (!SPRITES[f]) return this.add(f, b);
      for (const [key, takes] of Object.entries(SPRITES[f]))
        for (const [o, d] of takes) this.add(BARE.has(f) ? key : `${f}.${key}`, b, o, d);
    }));
    await Promise.all(jobs);
  }

  file(url) {
    let p = this.files.get(url);
    if (!p) this.files.set(url, p = bin(this.base + url).then(a => { this.bytes += a.byteLength; return this.ctx.decodeAudioData(a); })
      .catch(e => { this.missing.push(url); console.warn('audio', url, e.message); return null; }));
    return p;
  }

  add(set, b, o = 0, d = b.duration) { (this.sets[set] ||= []).push({ b, o, d }); }

  take(set) {
    const a = this.sets[set];
    if (!a) return null;
    let i = Math.random() * a.length | 0;
    if (a.length > 1 && i === a.last) i = (i + 1) % a.length;
    a.last = i;
    return a[i];
  }
}
