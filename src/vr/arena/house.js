// What a building wears: floor art and paint, seats and pads, banners and LED signs. A home game wears the
// home team; the two cup venues have their own, so neither reads as the home building.
import {cv, drawMark, mixc} from '../../kit.js';
import {TAU} from '../../math.js';
import {BRANDS, bannerCanvas} from '../../arena.js';

// multiplies the maple scan, per building
const MAPLE = {FRG: [.95, .92, .89], TMB: [1.02, 1.0, .96], GLC: [1.0, 1.02, 1.04], MID: [.90, .86, .82]};
const DARK_LINE = '#15161a';

// a crucible pouring into an ingot mould, inside a hex nut
function crucible(g, c1, c2) {
  g.strokeStyle = c1; g.lineWidth = 11; g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < 6; i++) g[i ? 'lineTo' : 'moveTo'](Math.cos(i * TAU / 6) * 92, Math.sin(i * TAU / 6) * 92);
  g.closePath(); g.stroke();
  const shape = (fill, ...p) => { g.fillStyle = fill; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.fill(); };
  shape(c1, [-60, -30], [6, -58], [24, -14], [8, 8], [-30, 16]);
  shape(c2, [2, -52], [24, -44], [36, -6], [34, 34], [20, 34], [20, -2], [10, -26]);
  shape(c1, [-18, 36], [58, 36], [72, 62], [-32, 62]);
}

// a vault door's locking wheel around a crown
function crownDoor(g, c1, c2) {
  g.strokeStyle = c1;
  for (const [r, w] of [[94, 9], [72, 4]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  g.fillStyle = c1;
  for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(Math.cos(i * TAU / 12) * 83, Math.sin(i * TAU / 12) * 83, 4.5, 0, TAU); g.fill(); }
  g.fillStyle = c2;
  g.beginPath();
  [[-48, 30], [-56, -34], [-24, -6], [0, -52], [24, -6], [56, -34], [48, 30]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p));
  g.closePath(); g.fill();
  g.fillRect(-48, 38, 96, 12);
}

// eight hanging banners in one strip, the layout bannerCanvas uses
function banners(mark, field, ink, trim, words) {
  const c = cv(1024, 512), g = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    const x = i * 128;
    g.fillStyle = field; g.fillRect(x + 4, 0, 120, 500);
    g.strokeStyle = trim; g.lineWidth = 5; g.strokeRect(x + 10, 6, 108, 488);
    g.save(); g.translate(x + 64, 112); g.scale(.46, .46); mark(g, trim, ink); g.restore();
    g.fillStyle = ink; g.textAlign = 'center';
    g.font = '800 34px "Saira Extra Condensed"'; g.fillText(words[0], x + 64, 232);
    g.fillText(words[1], x + 64, 274);
    g.font = '800 60px "Saira Extra Condensed"'; g.fillText(String(2003 + i * 3), x + 64, 350);
  }
  return c;
}

// `inlay` colours the emblem on the maple; `ink` letters the dark apron
function cup({mark, inlay, name, under, ink, trim, paint, apron, seat, line, wood, sign}) {
  const emblem = (g, x, y, r) => { g.save(); g.translate(x, y); g.scale(r / 100, r / 100); mark(g, inlay, trim); g.restore(); };
  const a = [name, apron, trim], b = [under, trim, apron], c = sign;
  return {
    words: [name, under, name], font: 'Saira Extra Condensed', ink, mark: emblem,
    paint, apron, trim, pad: apron, seat, line, wood, case: apron,
    banners: () => banners(mark, apron, ink, trim, under.split(' ').slice(-2)),
    led: [[a, b, c, a, b, c], [b, c, a, b, c, a]],
  };
}

export function house(venue, T) {
  if (venue === 'foundry') return cup({
    mark: crucible, inlay: '#f3eee6', name: 'THE FOUNDRY', under: 'IRON GAUNTLET', ink: '#f3eee6', trim: '#f0701f', paint: '#2c3036',
    apron: '#17181b', seat: '#3b3f46', line: '#f3eee6', wood: [.58, .48, .42], sign: ['FIVE ROUNDS  TWO LIVES', '#2c3036', '#f3eee6'],
  });
  if (venue === 'vault') return cup({
    mark: crownDoor, inlay: '#141117', name: 'THE VAULT', under: 'THE IMMORTAL CROWN', ink: '#f6dc97', trim: '#c9992f', paint: '#141117',
    apron: '#0c0b0d', seat: '#2a2214', line: DARK_LINE, wood: [1.0, .98, .94], sign: ['UNITED BALL LEAGUE', '#2a2007', '#fff0c2'],
  });
  const team = [T.full.toUpperCase(), T.c[0], T.c[1], T, T.c[2]];
  const home = {
    words: [T.name.toUpperCase(), T.arena.toUpperCase(), 'UNITED BALL LEAGUE'], font: T.style.num, ink: T.c[1],
    mark: (g, x, y, r) => drawMark(g, T, x, y, r, T.c[0], T.c[2] === '#ffffff' ? T.c[1] : T.c[2]),
    // the court keeps the team's colour; everything round it takes it greyed down, as a lit bowl photographs
    paint: T.c[3], apron: mixc(mixc(T.c[3], '#23262d', .65), '#000000', .3), trim: null,
    pad: mixc(T.c[0], '#30343b', .5), seat: mixc(mixc(T.c[0], '#666a72', .6), '#101116', .45),
    line: DARK_LINE, wood: MAPLE[T.id] ?? [.98, .95, .91], case: '#08090d',
    banners: () => bannerCanvas(T),
    led: [[team, BRANDS[0], BRANDS[3], team, BRANDS[4], BRANDS[6]], [BRANDS[1], team, BRANDS[2], BRANDS[5], team, BRANDS[7]]],
  };
  // the driveway court the Driveway Cup is named for: raw blacktop, keys painted once, one name at each end
  if (venue === 'blacktop') return {...home, words: [T.name.toUpperCase(), '', ''], ink: '#bdb8a9', paint: '#6f3426', apron: '#232326', line: '#cdc9bd', pad: '#1d3b2c', wood: [.040, .040, .044]};
  // the boardwalk: beach colours, teal court, coral keys, a sand apron
  if (venue === 'boardwalk') return {...home, words: ['BOARDWALK', 'SPLASH WEEKEND', T.name.toUpperCase()], ink: '#123c48', paint: '#b9482f', apron: '#c9a160', line: '#f6f2e6', pad: '#155e78', wood: [.022, .15, .17]};
  // the rooftop: the home team's keys and apron on a slate-blue acrylic court, white lines
  if (venue === 'rooftop') return {...home, paint: T.c[0], apron: mixc(T.c[0], '#14161a', .55), line: '#e9e6de', ink: '#f2efe8', wood: [.055, .085, .125]};
  return home;
}
