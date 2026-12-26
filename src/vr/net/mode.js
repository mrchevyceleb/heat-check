// The `online` mode, so core needs one call at boot: useNet(app). The room starts a game; this builds the VR match
// for it and keeps the net wired to it. Menus talk to app.net.
import { Avatar } from '../body/body.js';
import { decodeLook, encodeLook } from '../creator/look.js';
import { Career } from '../meta/index.js';
import { TEAMS } from '../../league.js';
import { floor } from './shared.js';
import { net } from './net.js';

// a roster player with the looks, name and number of the one their owner made; the ratings stay the roster's
function dressed(p, look) {
  const d = decodeLook(look);
  return d ? { ...p, ...d, lefty: d.hand === 'L', look: { ...p.look, ...d.look, h: d.cm ? d.cm / 200 : p.look.h } } : p;
}

export function useNet(app, link = net) {
  app.net = link;
  // the player you made (the career last played, else any), as friends will see you
  link.look = () => app.save && encodeLook((Career.open(app.save) ?? [0, 1, 2].map(i => Career.open(app.save, i)).find(Boolean))?.me());
  link.on('start', info => app.go('online', info));
  link.on('closed', () => { app.ui?.toast('Lost the room'); if (app.modeName === 'online') app.go('title'); });

  let M = null, roster = null, worn = null, changed = false;
  link.on('players', () => changed = true);
  const lookOf = i => link.room?.members.find(m => m.slot === i)?.look ?? '';
  // the room changed mid-game: whoever took a spot wears their own looks, and a spot given back gets its own again
  function redress() {
    for (let i = 0; i < 10; i++) {
      const look = lookOf(i); if (look === worn[i]) continue;
      if (M.phase === 'live' && !M.practice) return;       // a new body is a hitch: wait for a dead ball
      const h = floor(M, i);
      worn[i] = look; h.p = dressed(roster[i], look); h.gfx?.wear?.(h.p);
      return;                                              // one body a frame
    }
    changed = false;
  }

  const leave = () => { M = null; app.go('title').then(() => app.ui?.open('lobby')); };

  app.modes.online = {
    async enter(app, { settings: s, slot, seed }) {
      if (!s) return app.ui?.open('online');              // jumped here with no room, from the title or the debug menu
      const practice = s.mode === 'practice', sides = [TEAMS[s.home], TEAMS[s.away]];
      roster = Array.from({ length: 10 }, (_, i) => sides[i / 5 | 0].players[i % 5]);
      worn = roster.map((_, i) => lookOf(i));
      const play = await app.startMatch({
        home: s.home, away: s.away, sliders: s.sliders ?? s.diff, rules: { qmin: s.qmin, court: s.court || undefined }, seed, net: link, skipIntro: practice, size: practice ? undefined : s.size,
        teams: sides.map((t, side) => ({ ...t, players: t.players.map((p, k) => k < 5 ? dressed(p, worn[side * 5 + k]) : p) })),
        pick: slot >= 0 ? { team: slot / 5 | 0, index: slot % 5 } : null,
        onOver: () => { if (link.isHost) link.lobby(); leave(); }
      });
      M = play.M;
      const bodies = !!app.core?.athlete?.vr;              // friends' bodies need the athlete pack, which the test bots skip
      if (practice) { Object.assign(M, { practice: { team: 0 }, pracTeam: 0, rules: { ...M.rules, fouls: 0, fatigue: 0 } }); M.startPractice(); }
      link.attach(M, {
        tracker: app.tracker, handball: play.user?.hands, lineup: () => play.resub = true,
        avatar: bodies ? (i, h) => new Avatar(app, h.p, { gfx: h.gfx }) : null     // their pose drives the body the match already has
      });
      changed = true;
    },
    frame() {
      if (M && link.room?.phase === 'lobby') leave();   // the buzzer went by while this headset was away, or still building
      if (M && changed) redress();
      link.frame();
    },
    exit() { link.detach(); M = null; }
  };
}
