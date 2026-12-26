// One answer to "what does this player look like": every screen (creator, match, cards, your own arms) reads it
// from here, so they agree. Anything a saved look does not say is filled from its seed, the same way every time.
import * as THREE from 'three';
import { rng, clamp } from '../../math.js';
import { kitColors } from '../../kit.js';
import { FACE_KEYS, INK_SPOTS, SKIN, FACES, FACE_IDS } from '../creator/options.js';

// the team a player wears when they have none yet: the creator, your own locker
export const HOUSE = { id: 'HC', city: 'Heat Check', name: 'Heat Check', c: ['#e4572e', '#14151a', '#f4f1ea'], style: { num: 'Saira Extra Condensed', pat: 'none' } };

const F = { wide: 'f_wide', long: 'f_long', strong: 'f_strong', round: 'f_round', tri: 'f_tri', lean: 'f_lean', jaw: 'f_jaw', brow: 'f_brow', sleepy: 'f_sleepy', nose: 'f_nose', flare: 'f_flare', lips: 'f_lips', ears: 'f_ears' };
const SIGNED = FACE_KEYS.filter(k => !F[k]);

// MakeHuman's targets are uneven: full lips overshoot into a pout, eye shape barely shows at arm's length, and a
// lowered forehead takes the crown down with it, leaving a flat skull with a corner at the back
const GAIN = { lips: .55, eyeSize: 1.4, eyeTilt: 1.5, forehead: .4 };
// the designs that still read as ink once baked (waves, compass, mountains, tallies): what other players are dealt
const CLEAN = [2, 3, 4, 6];
// by position, as factors on the one professional frame: chest, waist, hip, arm, thigh, neck; then that position's usual
// muscle, and how far out the shoulders sit (what a silhouette is read by under loose kit)
const BUILDS = {
  PG: [.90, .86, .91, .86, .87, .91, .12, .94], SG: [.95, .91, .94, .95, .93, .95, .12, .98], SF: [1.14, .96, .97, 1.15, 1.04, 1.09, .12, 1.09],
  PF: [1.13, 1.10, 1.07, 1.08, 1.11, 1.13, .55, 1.05], C: [1.20, 1.24, 1.15, 1.08, 1.21, 1.22, .85, 1.05],
};
// The photographed heads are close to one average skull, so each gets bones of its own on top: this is what tells two
// faces of one complexion apart across a bench. f02 and f06 are left as they are. (No `f_strong`: MakeHuman's square
// head takes the crown flat with it.)
const SHAPE = {
  f01: { f_jaw: .2, '+chin': .3 }, f03: { f_wide: .3, f_brow: .4, '+jawW': .3 }, f04: { f_round: .45 },
  f05: { f_jaw: .3, '+jawW': .35 }, f07: { f_long: .4, '+noseLen': .35 },
  f08: { f_long: .5, '-jawW': .5, '-cheek': .3, f_ears: .5, '+noseLen': .35, f_lips: .15 },
  f09: { f_wide: .3, f_jaw: .3, '+jawW': .4, '+chin': .3, f_brow: .45, f_flare: .4, '-eyeSize': .2 },
  f10: { f_tri: .35, f_lean: .45, '+cheek': .3, '+noseBridge': .7, '-mouthW': .35, '+eyeGap': .25, '-chin': .15 },
  f11: { f_lean: .35, f_brow: .3 }, f12: { f_wide: .35, '+cheek': .35 }, f13: { f_lean: .45, f_tri: .3 }, f14: { f_round: .4, '-noseLen': .35 },
};
// real black hair is a dark grey-brown under arena light: an albedo of next to nothing renders as a hole
const lit = hex => { const c = new THREE.Color(hex); c.r += .015 * (1 - c.r); c.g += .0105 * (1 - c.g); c.b += .008 * (1 - c.b); return '#' + c.getHexString(); };
// morphs add up, so a league face with every region pushed hard is a caricature: past .5 a value counts for a third
const tame = v => Math.abs(v) > .5 ? Math.sign(v) * (.5 + (Math.abs(v) - .5) / 3) : v;

export function resolve(p, team, home) {
  const L = p.look || {}, seed = L.seed ?? 1, R = rng(seed * 7 + 311), face = L.face || {};
  const tone = L.tone || 'd3', light = tone[0] === 'l', mid = tone[0] === 'm';
  const custom = L.custom ?? face.wide !== undefined;   // a look from the creator names every face region itself
  const heavy = custom && p.kg && p.cm ? (p.kg - 23.5 * (p.cm / 100) ** 2) / 55 : 0;
  const morph = { big: clamp((L.big ?? .2) + heavy, 0, 1), lean: L.lean ?? .25 };
  // every player here is a professional: arms to match, the bigger man the more
  morph.arms = clamp(1.4 + .2 * morph.big + (seed % 17 - 8) / 30, 1.05, 1.6);      // more than this and a raised arm is as wide as the head
  // the frame a player is read by across a floor: a lean guard, a strong wing, a heavy big man
  const [chest, waist, hip, arm, thigh, neck, usual, shoulder] = BUILDS[p.pos] ?? [1, 1, 1, 1, 1, 1, .25, 1];
  const more = (morph.big - usual) * .2 + (seed % 13 - 6) / 200 - (morph.lean - .3) * .04;
  const ch = clamp(chest + more, .84, 1.26), wa = clamp(waist + more * 1.3, .82, 1.30), hi = clamp(hip + more * .8, .86, 1.24), ar = clamp(arm + more, .84, 1.22);
  morph.build = { chest: ch, wide: clamp(ch * shoulder, .84, 1.28), waist: wa, hip: hi, arm: ar, fore: clamp(1 + (ar - 1) * .8, .86, 1.18), thigh: clamp(thigh + more * .8, .85, 1.26), calf: clamp(1 + (thigh - 1) * .7 + more * .5, .86, 1.20), neck: clamp(neck + more, .86, 1.24), delt: .1 };
  const age = L.age ?? clamp(Math.round(20 + (face.f_age || 0) * 18 + R() * 9), 19, 42);
  // A league player wears a photographed head of their own skin group and about their age, its bones drawn a quarter
  // of the way towards a second one: fourteen photographs, eighty different faces.
  let photo = L.photo || null, mix = null;
  const dealt = L.photo === undefined && !custom;
  if (dealt) {
    const group = FACE_IDS.filter(k => FACES[k][0] === tone[0]), near = group.filter(k => Math.abs(FACES[k][1] - age) < 8);
    const from = face.asian > .5 ? ['f06'] : near.length > 1 ? near : group;
    photo = from[Math.floor(R() * from.length)];
    mix = group[Math.floor(R() * group.length)];
  }
  // a photographed face brings its own shape: the seeded variations only nudge it
  if (photo) morph[photo] = 1;
  if (mix && mix !== photo) { morph[photo] = .72; morph[mix] = .28; }
  morph.cauc = dealt ? 0 : face.cauc ?? (photo ? 0 : light ? .85 : mid ? .35 + R() * .3 : 0);
  morph.asian = dealt ? 0 : face.asian ?? 0;
  morph.f_asA = face.f_asA ?? (photo ? 0 : (R() - .5) * 2);
  morph.f_asB = face.f_asB ?? (photo ? 0 : (R() - .5) * 2);
  for (const k of FACE_KEYS) {
    // creator looks name every region; league players get a seeded face on top of their own numbers
    const own = face[k] ?? (F[k] ? face[F[k]] : undefined);
    const spread = (R() - .5) * .8 * (dealt ? .5 : photo ? .3 : 1);
    const v = (custom ? own ?? 0 : tame(own * (dealt ? .6 : 1) || (F[k] ? Math.max(-.25, spread) : spread))) * (GAIN[k] ?? 1);
    if (F[k]) morph[F[k]] = v < 0 ? v * .6 : v;
    else if (v) morph[(v > 0 ? '+' : '-') + k] = Math.abs(v);
  }
  for (const id of [photo, mix !== photo && mix]) {
    if (!id) continue;
    const share = mix && mix !== photo ? id === photo ? .72 : .28 : 1;
    for (const [k, w] of Object.entries(SHAPE[id] ?? {})) morph[k] = (morph[k] ?? 0) + w * share;
  }
  // a portrait already shows its own age: only the years beyond it are added
  morph.f_age = clamp((age - (photo ? FACES[photo][1] : 26)) / 16, -.15, 1);

  const c = new THREE.Color(SKIN[tone]);
  const jitter = custom ? 1 : .9 + R() * .2;
  c.multiplyScalar(jitter * Math.pow(1.45, L.shade || 0));
  const under = L.under ?? (R() - .5) * .8;
  c.r *= 1 + under * .07; c.b *= 1 - under * .11;

  const K = team ? kitColors(team, home) : null;
  const gear = (v, d) => v === 'team' ? team?.c[0] ?? d : v === 'trim' ? K?.trim ?? d : v ?? d;
  const sleeveC = gear(L.slC, ['#101114', '#f2f2f2', team?.c[0] ?? '#101114', K?.trim ?? '#f2f2f2'][Math.floor(R() * 4)]);
  const ink = {};
  for (const [spot] of INK_SPOTS) {
    ink[spot] = L.ink?.[spot] ?? 0;
    if (!L.ink) {
      if (spot === 'armL' && L.tat) ink[spot] = CLEAN[L.tat % 4];
      if (spot === 'armR' && L.tatR) ink[spot] = CLEAN[(L.tatR + 3) % 4];
      if ((spot === 'foreL' && L.tat) || (spot === 'foreR' && L.tatR)) ink[spot] = R() < .6 ? CLEAN[Math.floor(R() * 4)] : 0;
    }
  }
  const eyes = light ? ['#55788c', '#5c3a1c', '#4a6a4c', '#3a2010', '#7894a8'] : ['#1d0f08', '#3a2010', '#3a2010', '#5c3a1c'];
  return {
    seed, tone, custom, photo, tex: L.tex || (tone[0] === 'd' ? 'dark' : mid ? 'tan' : 'light'), skin: c,
    height: (p.cm ? p.cm / 200 : L.h) || 1, wing: L.wing ?? (R() - .4) * .8, age, morph,
    freckles: L.freckles ?? (light && R() < .35 ? .3 + R() * .5 : 0), moles: L.moles ?? R() * .5,
    scar: L.scar ?? (R() < .14 ? 1 + Math.floor(R() * 4) : 0),
    eyeC: L.eyeC ?? eyes[Math.floor(R() * eyes.length)],
    browS: L.browS ?? (photo ? 0 : Math.floor(R() * 5)), browY: L.browY ?? (photo ? 0 : (R() - .5) * 1.4),
    hair: L.hair || 'short', hairC: lit(L.hairC || '#0d0a09'), hl: L.hl ?? .5,
    beard: L.beard || 'none', beardC: !L.beardC || L.beardC === 'hair' ? L.hairC || '#0d0a09' : L.beardC,
    ink, hb: L.hb ? 1 : 0, bandC: gear(L.bandC, R() < .5 ? team?.c[0] ?? '#f2f2f2' : '#f2f2f2'), gog: L.gog || 0,
    sl: L.sl || 0, slC: sleeveC, wb: L.wb ?? (custom ? 0 : R() < .25 ? 1 + Math.floor(R() * 2) : 0),
    wbC: K?.trim ?? '#f2f2f2', lg: L.lg || 0, kn: L.kn || 0, legC: R() < .6 ? '#101114' : K?.base ?? '#f2f2f2',
    sock: L.sock ?? .24, sockC: gear(L.sockC, home ? '#f4f4f4' : R() < .5 ? '#f4f4f4' : team?.c[0] ?? '#141518'),
    shoe: L.shoe ?? 0, kicks: L.kicks || null,
  };
}
