// The flat game's broadcast brand, sized for a headset. All panel units are millimetres at the default
// 0.62 m menu distance, where 1 degree of view is about 10.9 mm.
export const C = {
  ink: '#16130f', ink2: '#2b251e', ink3: '#3d352b', paper: '#f6f0e4', paper2: '#e6dcc8',
  mute: '#c9bea6', mute2: '#574f42', hot: '#ff4a1c', hotDeep: '#9d2305', amber: '#ffb11b', amberDeep: '#9a6500',
  ok: '#12b76a', okDeep: '#06703d', bad: '#d23b2b', white: '#ffffff', black: '#000000',
};
// Font sizes in mm (em). Body is 19 mm: capitals 13 mm = 1.2 degrees. Tiny captions are 16.5 mm (capitals 1.05).
export const T = { tiny: 16.5, body: 19, label: 23, head: 30, title: 42, hero: 70 };
export const DIST = .62;          // metres from the head to a menu panel
export const LIFT = .010;         // how far a button face stands off its panel, metres
export const FACES = {            // key: [file, atlas pixel size]
  big: ['Anton-400', 64], num: ['SairaExtraCondensed-800', 56], head: ['SairaExtraCondensed-700', 52], body: ['BarlowCondensed-600', 48],
};
