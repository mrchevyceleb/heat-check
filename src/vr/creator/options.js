// The creator's whole option list, as plain data: `ui` draws controls from OPTIONS, the Creator applies them,
// `meta` stores the result. No three.js here, so anyone may import it.
// The league's eight skin tones as lit skin really is: the flat game's own TONES are about twice as saturated.
export const SKIN = { d1: '#583d30', d2: '#6c4c3c', d3: '#835e4a', d4: '#986f58', m1: '#b0846a', m2: '#c4977c', l1: '#cfa68e', l2: '#dcb8a2' };

const list = a => a.map(x => Array.isArray(x) ? { v: x[0], label: x[1], color: x[2] } : x);
const slider = (key, label, group, min = -1, max = 1, def = 0, step = .05) => ({ key, label, group, type: 'slider', min, max, step, def });
const choice = (key, label, group, options, def) => ({ key, label, group, type: 'choice', options: list(options), def: def ?? list(options)[0].v });
const toggle = (key, label, group, def = 0) => ({ key, label, group, type: 'toggle', def });

export const GROUPS = ['Identity', 'Body', 'Face', 'Skin', 'Eyes & brows', 'Hair', 'Beard', 'Ink', 'Gear', 'Shoes'];

// Face presets: blends of the head morphs below. All adults; none is modelled on a real person.
const P = (cauc, asian, o) => ({ cauc, asian, ...o });
export const PRESETS = {
  atlas: P(0, 0, { wide: .25, strong: .45, jaw: .4, nose: .2, lips: .3, cheek: .2, chin: .2 }),
  baker: P(0, 0, { long: .4, lean: .3, noseLen: .3, lips: .45, eyeGap: .2, chin: -.2 }),
  cole: P(0, 0, { round: .5, nose: .35, mouthW: .3, eyeSize: -.2, jawW: .3 }),
  diaz: P(.55, .1, { strong: .3, noseBridge: .4, brow: .4, jaw: .25, eyeGap: -.2 }),
  ezra: P(1, 0, { long: .3, noseLen: .35, noseBridge: .3, lips: -.3, chin: .35, cheek: .3 }),
  finn: P(1, 0, { wide: .3, round: .25, noseLen: -.3, brow: .2, mouthW: .2, forehead: .3 }),
  gray: P(.95, 0, { lean: .5, cheek: .45, jaw: .35, eyeTilt: -.3, noseBridge: -.2, lips: -.2 }),
  haru: P(.1, 1, { wide: .2, cheek: .25, noseBridge: -.2, eyeTilt: .2, lips: .1 }),
  ito: P(.2, .85, { long: .35, lean: .35, jawW: -.3, eyeGap: .25, chin: .2 }),
  jovan: P(.8, 0, { strong: .6, brow: .6, wide: .15, nose: .25, jawW: .4, eyeSize: -.25 }),
  kofi: P(0, 0, { tri: .45, cheek: .4, forehead: .25, eyeSize: .25, noseLen: -.2, lips: .5 }),
  luca: P(.7, .15, { tri: .3, noseLen: .2, mouthW: -.25, eyeTilt: .3, lean: .2 }),
};
// The photographed heads (assets/vr/athlete/faces, fictional men): skin group, age and the swatch each was photographed at.
export const FACES = { f01: ['d', 26, 'd3'], f02: ['d', 23, 'd2'], f03: ['d', 31, 'd4'], f04: ['m', 26, 'm1'], f05: ['m', 34, 'm1'], f06: ['m', 22, 'm1'], f07: ['m', 29, 'm1'], f08: ['l', 20, 'l1'], f09: ['l', 33, 'l1'], f10: ['l', 26, 'l1'], f11: ['d', 40, 'd3'], f12: ['m', 25, 'm1'], f13: ['m', 27, 'm1'], f14: ['d', 27, 'd2'] };
export const FACE_IDS = Object.keys(FACES);
export const FACE_KEYS = ['wide', 'long', 'strong', 'round', 'tri', 'lean', 'jaw', 'jawW', 'chin', 'cheek', 'brow', 'forehead', 'eyeSize', 'eyeGap', 'eyeTilt', 'sleepy', 'nose', 'noseLen', 'noseBridge', 'flare', 'mouthW', 'lips', 'ears'];

export const HAIR = [['bald', 'Bald'], ['buzz', 'Buzz'], ['waves', '360 waves'], ['short', 'Short'], ['crop', 'Textured crop'], ['sidepart', 'Side part'], ['slick', 'Slicked back'], ['curlfade', 'Curl fade'], ['afro', 'Afro'], ['hightop', 'High top'], ['frohawk', 'Frohawk'], ['twists', 'Twists'], ['dreads', 'Locs'], ['braids', 'Box braids'], ['cornrows', 'Cornrows'], ['bun', 'Bun']];
export const BEARDS = [['none', 'Clean'], ['stubble', 'Stubble'], ['shadow', 'Heavy stubble'], ['mustache', 'Moustache'], ['chinstrap', 'Chin strap'], ['goatee', 'Goatee'], ['short', 'Short boxed'], ['full', 'Full'], ['long', 'Long']];
export const HAIR_COLOURS = [['#0d0a09', 'Black'], ['#1c120c', 'Soft black'], ['#2e1c10', 'Dark brown'], ['#4a2e18', 'Brown'], ['#6e4a26', 'Light brown'], ['#9a6c38', 'Honey'], ['#c4a066', 'Blonde'], ['#d8c9a4', 'Bleached'], ['#7a2e14', 'Auburn'], ['#8b8a88', 'Grey'], ['#c23a2a', 'Dyed red'], ['#2a4fb0', 'Dyed blue']].map(([v, l]) => [v, l, v]);
export const EYE_COLOURS = [['#1d0f08', 'Deep brown'], ['#3a2010', 'Brown'], ['#5c3a1c', 'Hazel'], ['#6b6a34', 'Amber green'], ['#4a6a4c', 'Green'], ['#55788c', 'Blue'], ['#7894a8', 'Pale blue'], ['#5b6a72', 'Grey']].map(([v, l]) => [v, l, v]);
export const INKS = [[0, 'None'], [1, 'Geometric'], [2, 'Waves'], [3, 'Compass'], [4, 'Mountains'], [5, 'Wings'], [6, 'Tallies'], [7, 'Vines']];
export const INK_SPOTS = [['armL', 'Left arm'], ['armR', 'Right arm'], ['foreL', 'Left forearm'], ['foreR', 'Right forearm'], ['chest', 'Chest'], ['neck', 'Neck'], ['calfL', 'Left calf'], ['calfR', 'Right calf']];
export const SHOES = [[0, 'Low court'], [1, 'Mid strap'], [2, 'High top'], [3, 'Knit runner'], [4, 'Retro panel']];
const kick = (label, A, B, M, O, k) => ({ v: { A, B, M, O, T: A, L: B, k }, label, color: A, color2: B });
export const KICKS = [null, kick('Chalk', '#f1f1ee', '#3a3d44', '#f7f7f4', '#a8743f', 0), kick('Midnight', '#131417', '#e8c36a', '#202227', '#e8c36a', 1), kick('Ember', '#202227', '#ff7a2f', '#f7f7f4', '#202227', 2), kick('Reef', '#28c7e8', '#ffffff', '#ffffff', '#1667d9', 4), kick('Coral', '#ff5a4d', '#ffd9c7', '#fff6ee', '#8fe3e0', 3), kick('Volt', '#c9ff3c', '#131417', '#f7f7f4', '#131417', 1), kick('Crimson', '#a3121f', '#ffffff', '#ffffff', '#3a0a0e', 0), kick('Stone', '#8d8a82', '#2b2a27', '#e8e2d4', '#6b4a2e', 2)];

const sides = [[0, 'None'], [1, 'Left'], [2, 'Right'], [3, 'Both']];
const GEAR_COLOURS = [['#101114', 'Black', '#101114'], ['#f2f2f2', 'White', '#f2f2f2'], ['team', 'Team', null], ['trim', 'Trim', null]];
const SOCK_COLOURS = [['#f4f4f4', 'White', '#f4f4f4'], ['#141518', 'Black', '#141518'], ['team', 'Team', null]];

export const OPTIONS = [
  { key: 'name', label: 'Name', group: 'Identity', type: 'text', max: 22, def: 'New Player' },
  { key: 'num', label: 'Number', group: 'Identity', type: 'number', min: 0, max: 99, step: 1, def: 1 },
  choice('hand', 'Shooting hand', 'Identity', [['R', 'Right'], ['L', 'Left']]),

  slider('cm', 'Height (cm)', 'Body', 178, 224, 196, 1),
  slider('kg', 'Weight (kg)', 'Body', 72, 140, 92, 1),
  slider('look.big', 'Muscle', 'Body', 0, 1, .25),
  slider('look.lean', 'Definition', 'Body', 0, 1, .3),
  slider('look.wing', 'Wingspan', 'Body'),
  slider('look.age', 'Age', 'Body', 19, 42, 25, 1),

  choice('look.photo', 'Face', 'Face', [...FACE_IDS.map((k, i) => [k, `Face ${i + 1}`]), ['', 'Sculpted']]),
  { ...choice('look.preset', 'Shape', 'Face', Object.keys(PRESETS).map((k, i) => [k, `Shape ${i + 1}`])), type: 'preset' },
  { ...choice('look.preset2', 'Blend with', 'Face', Object.keys(PRESETS).map((k, i) => [k, `Shape ${i + 1}`])), type: 'preset' },
  slider('look.blend', 'Blend', 'Face', 0, 1, 0),
  ...[['wide', 'Head width'], ['long', 'Head length'], ['forehead', 'Forehead'], ['brow', 'Brow ridge'], ['cheek', 'Cheekbones'], ['lean', 'Hollow cheeks'], ['jawW', 'Jaw width'], ['jaw', 'Jaw angle'], ['chin', 'Chin'], ['strong', 'Strong'], ['round', 'Round'], ['tri', 'Tapered'],
    ['noseLen', 'Nose length'], ['flare', 'Nose width'], ['noseBridge', 'Nose bridge'], ['nose', 'Nose size'], ['mouthW', 'Mouth width'], ['lips', 'Lip fullness'], ['ears', 'Ears']].map(([k, l]) => slider('look.face.' + k, l, 'Face')),

  choice('look.tone', 'Skin tone', 'Skin', Object.entries(SKIN).map(([k, c], i) => [k, `Tone ${i + 1}`, c]), 'd3'),
  slider('look.shade', 'Lighter / darker', 'Skin'),
  slider('look.under', 'Undertone (cool / warm)', 'Skin'),
  slider('look.freckles', 'Freckles', 'Skin', 0, 1, 0),
  slider('look.moles', 'Moles', 'Skin', 0, 1, .2),
  choice('look.scar', 'Scar', 'Skin', [[0, 'None'], [1, 'Eyebrow'], [2, 'Cheek'], [3, 'Chin'], [4, 'Lip']]),

  choice('look.eyeC', 'Eye colour', 'Eyes & brows', EYE_COLOURS, '#3a2010'),
  ...[['eyeSize', 'Eye size'], ['eyeGap', 'Eye spacing'], ['eyeTilt', 'Eye tilt'], ['sleepy', 'Heavy lids']].map(([k, l]) => slider('look.face.' + k, l, 'Eyes & brows')),
  choice('look.browS', 'Brow shape', 'Eyes & brows', [[0, 'Natural'], [1, 'Straight'], [2, 'Arched'], [3, 'Heavy'], [4, 'Thin']]),
  slider('look.browY', 'Brow height', 'Eyes & brows'),

  choice('look.hair', 'Hairstyle', 'Hair', HAIR, 'curlfade'),
  choice('look.hairC', 'Hair colour', 'Hair', HAIR_COLOURS),
  slider('look.hl', 'Hairline', 'Hair', -1, 4, .5, .25),

  choice('look.beard', 'Facial hair', 'Beard', BEARDS, 'stubble'),
  choice('look.beardC', 'Beard colour', 'Beard', [['hair', 'Match hair', null], ...HAIR_COLOURS], 'hair'),

  ...INK_SPOTS.map(([k, l]) => choice('look.ink.' + k, l, 'Ink', INKS, 0)),

  toggle('look.hb', 'Headband', 'Gear'),
  choice('look.bandC', 'Headband colour', 'Gear', GEAR_COLOURS, '#f2f2f2'),
  choice('look.gog', 'Goggles', 'Gear', [[0, 'None'], [1, 'Clear'], [2, 'Smoke']]),
  choice('look.sl', 'Arm sleeve', 'Gear', sides),
  choice('look.slC', 'Sleeve colour', 'Gear', GEAR_COLOURS, '#101114'),
  choice('look.wb', 'Wristbands', 'Gear', sides),
  choice('look.lg', 'Leg sleeve', 'Gear', sides),
  choice('look.kn', 'Knee pads', 'Gear', sides),
  slider('look.sock', 'Sock height', 'Gear', .16, .36, .24, .01),
  choice('look.sockC', 'Sock colour', 'Gear', SOCK_COLOURS),

  choice('look.shoe', 'Shoe model', 'Shoes', SHOES),
  { key: 'look.kicks', label: 'Colourway', group: 'Shoes', type: 'choice', def: null, options: KICKS.map(k => k || { v: null, label: 'Team' }) },
];

export const BY_KEY = Object.fromEntries(OPTIONS.map(o => [o.key, o]));
export const getPath = (o, path) => path.split('.').reduce((a, k) => a?.[k], o);
export const setPath = (o, path, v) => {
  const ks = path.split('.'), last = ks.pop();
  ks.reduce((a, k) => a[k] ??= {}, o)[last] = v;
  return o;
};
