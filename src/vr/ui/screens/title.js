import { C, T } from '../theme.js';
import { board, card } from './chrome.js';
import { settings, set } from '../data.js';

const MODES = [
  ['exhibition', 'EXHIBITION', 'One game. Any player.', 'ball'], ['career', 'CAREER', 'Rookie to legend.', 'star'],
  ['tournament', 'TOURNAMENT', 'Win the bracket.', 'trophy'], ['practice', 'PRACTICE', 'Groove your jumper.', 'cone'],
  ['online', 'MULTIPLAYER', 'Run it with friends.', 'people'], ['settings', 'SETTINGS', 'Make it yours.', 'gear'],
];

export function title(ui) {
  const p = board(ui, 'main', 760, 438, { title: 'PICK YOUR GAME', kicker: 'CENTRE COURT · TIP-OFF CAN WAIT' });
  MODES.forEach(([key, name, sub, icon], i) => {
    const x = 24 + (i % 3) * 242, y = 98 + Math.floor(i / 3) * 164;
    p.button(key, x, y, 228, 146, {
      r: 14, on: () => ui.push(key), draw: (ink, z) => {
        p.rect(x + 152, y + 14, 60, 10, C.hot, { z, skew: .6 }); p.rect(x + 170, y + 30, 42, 10, C.amber, { z, skew: .6 });
        p.image('icon:' + icon, x + 10, y + 8, 74, 74, { color: C.ink, z });
        p.text(name, x + 16, y + 102, 32, ink, { face: 'big', z, maxW: 200 });
        p.text(sub, x + 16, y + 130, T.tiny, C.mute2, { z, maxW: 200 });
      },
    });
  });

  const l = board(ui, 'left', 340, 400);
  l.text('HEAT', 170, 78, 110, C.hot, { face: 'big', align: 'center' });
  l.text('CHECK', 170, 176, 110, C.paper, { face: 'big', align: 'center' });
  l.rect(44, 236, 252, 9, C.amber, { skew: .6, z: .001 });
  l.text('5 ON 5 · FIRST PERSON', 170, 272, T.label, C.mute, { face: 'head', align: 'center', track: .06 });
  l.button('howto', 40, 308, 260, 62, { label: 'HOW TO PLAY', style: 'amber', on: () => ui.push('tutorial') });

  const r = board(ui, 'right', 340, 400, { title: 'YOUR SETUP' }), s = settings(), stand = ui.app.tracker?.head.stand;
  card(r, 20, 98, 300, 76);
  r.text('STANDING EYE HEIGHT', 34, 121, T.tiny, C.mute);
  r.text(stand ? `${stand.toFixed(2)} m` : 'Not set', 34, 151, T.head, C.paper, { face: 'head' });
  r.button('height', 214, 112, 94, 44, { label: 'SET', size: T.label, on: () => ui.push('height') });
  r.text('SHOOTING HAND', 22, 202, T.tiny, C.mute);
  r.tabs('hand', 20, 216, 300, 50, [['L', 'LEFT'], ['R', 'RIGHT']], s.hand, (v) => set('hand', v));
  r.text('TURNING', 22, 292, T.tiny, C.mute);
  r.tabs('turn', 20, 306, 300, 50, [['snap', 'SNAP'], ['smooth', 'SMOOTH'], ['off', 'OFF']], s.turn, (v) => set('turn', v));
  r.text('Grab the ball on your right.', 170, 381, T.tiny, C.amber, { align: 'center' });
}
