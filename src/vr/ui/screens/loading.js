// The card you see while the arena builds: who is playing, who you are, one thing to try with your hands and how far
// along it is. One panel, so one draw: what moves is a slot uniform, and nothing is uploaded from one frame to the next.
import { C, T } from '../theme.js';
import { board, card } from './chrome.js';
import { ball } from './intro.js';
import { ALL_TEAMS, CATALOG, DRILLS, POS_JOB, POS_NAME, store } from '../data.js';
import { EXTRAS, GAMES } from '../../game/practice.js';
import { decodeLook } from '../../creator/look.js';
import { inkOn } from '../../../hud.js';

// every one is something the seat really does
const TIPS = [
  (bare) => `${bare ? 'Grab the ball' : 'Hold the trigger'}, push up at the hoop and let go to shoot.`,
  (bare) => `Raise a hand above your eyes${bare ? '' : ' or press Y'} to call for the ball.`,
  () => 'Turn the back of your wrist to you: the score, and your job.',
  () => 'Push the ball down with an open hand to dribble.',
  () => 'Look at a team mate and push the ball their way to pass.',
  () => 'Swipe at the ball, not the body, to steal it.',
  () => 'Hit their shot while it is still rising to block it.',
];
const PIPS = 32;
let last = '';   // the same again is up in a couple of seconds: too short to read a tip

const venue = (home, court) => (court && court !== 'home' && CATALOG.courts.find((c) => c.id === court)?.name) || ALL_TEAMS[home].arena;

// where a game someone else started has got to: the host's first snapshot is its tip-off
function phase(ui) {
  const net = ui.app.net;
  if (!net.code) return 'gone';
  if (ui.app.mode !== ui.app.modes.online) return 'loading';
  return net.isHost || net.role?.handover().snap ? 'go' : 'waiting';
}

// what the card says, from whichever of the three ways in
function read(ui, { cfg, drill, online }) {
  if (drill) {
    const saved = store().data, d = [...EXTRAS, ...GAMES, ...DRILLS].find((x) => x.id === drill) ?? EXTRAS[0], team = ALL_TEAMS[0];
    return { key: `drill:${drill}`, title: 'PRACTICE', drill: d, team, me: saved.careers[saved.slot]?.player ?? team.players[0], right: ['THE GYM', team.arena] };
  }
  let room = null, shoot = false;
  if (online) {
    const net = ui.app.net, set = net.room.settings, seat = net.players.find((m) => m.me), others = net.players.filter((m) => !m.me);
    const me = seat?.team >= 0 ? { ...ALL_TEAMS[[set.home, set.away][seat.team]].players[seat.index], ...decodeLook(seat.look) } : null;
    shoot = set.mode === 'practice';
    room = { host: net.players.find((m) => m.host)?.name, with: others.map((m) => m.name).join(', ') || 'Just you' };
    cfg = { home: set.home, away: set.away, size: set.size, rules: { court: set.court, qmin: set.qmin }, pick: me && { team: seat.team }, me };
  }
  const { mode, title, sub } = cfg.meta ?? {}, n = cfg.size ?? 5, court = cfg.rules?.court;
  const teams = cfg.teams ?? [ALL_TEAMS[cfg.home], ALL_TEAMS[cfg.away]], side = cfg.pick?.team;
  const me = cfg.me ?? (cfg.pick ? teams[side].players[cfg.pick.index] : null), goal = cfg.goals?.[0];
  return {
    key: `${cfg.home}:${cfg.away}:${court ?? 'home'}`, title: shoot ? 'PRACTICE' : 'TIP OFF', teams, side, team: teams[side], me,
    venue: venue(cfg.home, court),
    comp: online ? (shoot ? 'ONLINE SHOOTAROUND' : 'ONLINE') : mode === 'tournament' ? `${title} · ${sub}` : mode === 'career' ? title : 'EXHIBITION',
    format: !shoot && cfg.rules?.qmin ? `${n} on ${n} · ${cfg.rules.qmin} minute quarters` : '',
    right: room ? ['WITH', room.with] : goal ? ['TONIGHT', goal.label] : me && ['YOUR JOB', POS_JOB[me.pos]], room,
  };
}

// in from its own side as the card opens
const slide = (s, from) => (t, a) => {
  const u = Math.max(0, Math.min(1, (t - s.born) / .35)), e = 1 - (1 - u) ** 3;
  a.dx = from * (1 - e) * .09; a.alpha = e;
};

function side(p, s, t, x, from, yours) {
  p.motion(`team${from}`, x + 178, 192, slide(s, from));
  p.rect(x, 94, 356, 198, t.c[0], { r: 18, z: .0006 });
  p.rect(x, 218, 356, 74, C.ink, { r: 18, z: .0012, a: .9 });
  p.rect(x, 216, 356, 6, t.c[1], { z: .0014 });
  p.rect(x, 94, 356, 198, C.paper, { r: 18, ring: 2.5, a: .3, z: .0015 });
  p.image('mark:' + t.id, x + 114, 92, 128, 128, { z: .0016 });
  p.text(t.city.toUpperCase(), x + 178, 233, T.tiny, C.mute, { face: 'head', align: 'center', track: .08, maxW: 330, z: .0018 });
  p.text(t.name.toUpperCase(), x + 178, 266, 46, C.white, { face: 'big', align: 'center', maxW: 330, z: .0018 });
  if (yours) p.pill('YOUR TEAM', x + 14, 112, { bg: C.amber, color: C.ink, size: T.tiny, z: .002 });
  p.unslot();
}

function matchup(p, s, v) {
  side(p, s, v.teams[1], 16, -1, v.side === 1);
  side(p, s, v.teams[0], 388, 1, v.side === 0);
  p.motion('vs', 380, 156, (t, a) => { a.k = 1 + .08 * Math.max(0, Math.sin(t * 4)) ** 4; });   // a heartbeat
  p.circle(380, 156, 88, C.ink, { z: .0022 });
  p.circle(380, 156, 88, C.amber, { z: .0024, ring: 4 });
  p.text('VS', 380, 156, 38, C.white, { face: 'big', align: 'center', z: .0026 });
  p.unslot();
  const w = p.text(v.venue.toUpperCase(), 380, 312, T.head, C.paper, { face: 'head', align: 'center', track: .08, maxW: 560 });
  for (const x of [380 - w / 2 - 58, 380 + w / 2 + 20]) p.rect(x, 310, 38, 4, C.amber, { skew: .6, z: .001 });
}

function drillCard(p, s, d) {
  p.motion('drill', 380, 206, slide(s, -1));
  card(p, 16, 94, 728, 224);
  p.image('icon:ball', 44, 146, 120, 120, { color: C.amber });
  p.text(d.name.toUpperCase(), 196, 172, 60, C.white, { face: 'big', maxW: 530, z: .0015 });
  p.para(d.hint, 196, 226, 520, T.head, C.mute, { z: .0015 });
  p.unslot();
}

function you(p, { me, team, right }, y, narrow) {
  card(p, 16, y, 728, 68);
  if (me) {
    p.rect(24, y + 6, 66, 56, team.c[0], { r: 10, z: .001 });
    p.text(String(me.num), 57, y + 34, 42, inkOn(team), { face: 'num', align: 'center', z: .0015 });
    p.text(me.name.toUpperCase(), 104, y + 23, T.head, C.paper, { face: 'head', maxW: 266, z: .0015 });
    p.text(`${POS_NAME[me.pos]} · you`, 104, y + 50, T.tiny, C.mute, { maxW: 266, z: .0015 });
  } else p.text('COURTSIDE SEAT', 40, y + 34, T.head, C.paper, { face: 'head', z: .0015 });
  if (!right) return;
  p.rect(386, y + 12, 2.5, 44, C.mute2, { z: .001 });
  p.text(right[0], 406, y + 21, T.tiny, C.amber, { face: 'head', track: .08, z: .0015 });
  p.text(right[1], 406, y + 47, T.label, C.paper, { maxW: narrow ? 140 : 326, z: .0015 });
}

// the bar is core's load progress, lit pip by pip, with a ball dribbling along the front of it
function progress(p, ui, y) {
  const done = () => (ui.app.loading ? ui.app.loadScreen.done : 1);
  for (let i = 0; i < PIPS; i++) {
    const x = 24 + i * 22.25;
    p.rect(x, y, 17, 9, C.ink3, { r: 3, z: .001 });
    p.motion(`pip${i}`, x, y, (t, a) => { a.alpha = Math.max(0, Math.min(1, done() * PIPS - i)); });
    p.rect(x, y, 17, 9, C.amber, { r: 3, z: .0012 });
    p.unslot();
  }
  p.motion('ball', 24, y - 10, (t, a) => { a.dx = done() * .712; a.dy = Math.abs(Math.sin(t * 7)) * .012; });
  ball(p, 24, y - 10, 24);
  p.unslot();
}

export function loading(ui, s, props) {
  const now = props.online ? phase(ui) : null;
  if (now === 'gone' || now === 'go') return ui.close();
  const v = read(ui, props), waiting = now === 'waiting';
  s.again ??= v.key === last; last = v.key; s.born ??= ui.t;
  const short = s.again && !waiting;   // a guest kept waiting has time to read, and needs the button
  if (!short && s.tip === undefined) {
    const d = store().data;
    s.tip = d.tip = ((d.tip ?? -1) + 1) % TIPS.length;   // in turn, so never the same twice running
    store().write();
  }
  const p = board(ui, 'main', 760, short ? 388 : 500, { title: s.again && !v.drill ? 'REMATCH' : v.title });
  if (v.drill) drillCard(p, s, v.drill);
  else {
    p.text(v.comp.toUpperCase(), 736, 34, T.head, C.amber, { face: 'head', align: 'right', maxW: 440 });
    p.text(v.format, 736, 66, T.tiny, C.mute, { align: 'right', maxW: 440 });
    matchup(p, s, v);
  }
  if (!short) {
    you(p, waiting ? { ...v, right: ['WAITING FOR', `${v.room.host}…`] } : v, 330, waiting);
    // the host has not tipped off yet: you may go and look at the arena meanwhile
    if (waiting) p.button('go', 556, 341, 176, 46, { label: 'LOOK AROUND', size: T.body, style: 'ink', on: () => ui.close() });
    p.image('icon:hand', 24, 406, 40, 40, { color: C.amber });
    p.text(TIPS[s.tip](ui.app.tracker?.hand.some((h) => h.src === 'hand')), 76, 426, T.label, C.paper, { maxW: 668 });
  }
  progress(p, ui, short ? 364 : 478);
  if (now) p.motion('watch', 0, 0, () => { if (phase(ui) !== now) ui.redraw(); });
}
