// The contract's `net`: a room connection, a shared clock, and whichever role this headset has in the match.
//   await net.host({ name, settings }) -> code      await net.join(code, { name, spectate })
//   net.claim(side, index)  net.ready(on)  net.settings(s)  net.start()  net.pause(on)  net.leave()
//   net.on('players'|'start'|'host'|'over'|'pause'|'pong'|'error'|'lost'|'closed', fn)
//   net.attach(match, { tracker, handball, avatar, lineup })   once the Match is built; then net.frame() after match.tick
import { decodeSnapshot, decodePose, isLook, SNAP, POSE } from './wire.js';
import { createPlayer } from './player.js';
import { createAuthority } from './authority.js';
import { createReplica } from './replica.js';
import { STATS, floor } from './shared.js';

// A secure page is the real site: its room server is behind the same host at /room, and no link may point a player
// elsewhere. A development page takes ?net=ws://…
function defaultUrl() {
  const l = globalThis.location;
  if (l?.protocol === 'https:') return `wss://${l.host}/room`;
  const q = l && new URLSearchParams(l.search).get('net');
  return /^wss?:\/\//i.test(q ?? '') ? q : `ws://${l?.hostname || 'localhost'}:8787`;
}

export function createNet({ url, name = 'PLAYER', WebSocket, now = () => performance.now() } = {}) {
  const subs = {}, pings = [];
  let ws = null, you = 0, token = '', room = null, waiting = null, offset = 0, rtt = 0, pinger = 0, retry = 0, giveUp = 0, again = 0, closing = false;
  let game = null, role = null;
  const emit = (type, d) => { for (const f of subs[type] ?? []) f(d); };
  const serverNow = () => now() + offset;
  const hosting = () => !!room && room.host === you;
  const member = id => room?.members.find(m => m.id === id);
  const send = m => { if (ws?.readyState === 1) ws.send(m instanceof Uint8Array ? m : JSON.stringify(m)); };
  const ping = () => send({ t: 'ping', c: now() });

  function open(hello) {
    const s = ws = new (WebSocket ?? globalThis.WebSocket)(url ?? defaultUrl());
    s.binaryType = 'arraybuffer';
    s.onopen = () => { send(hello); ping(); pinger = setInterval(ping, 1000); };
    s.onmessage = e => { if (s !== ws) return; if (typeof e.data === 'string') message(JSON.parse(e.data)); else binary(new Uint8Array(e.data)); };
    s.onclose = () => { if (s === ws) dropped(); };
    s.onerror = () => {};
  }
  const connect = hello => new Promise((ok, no) => { reset(); closing = false; waiting = { ok, no }; open(hello); });
  // a lost connection keeps its seat for a minute: try to take it back before giving up
  function dropped() {
    clearInterval(pinger);
    if (closing || !token) return reset(new Error('connection closed'));
    giveUp ||= now() + 45000;
    if (now() > giveUp) { reset(); return emit('closed'); }
    emit('lost');
    again = setTimeout(() => open({ t: 'resume', code: room.code, token }), Math.min(4000, 400 << retry++));
  }
  function reset(error) {
    clearInterval(pinger); clearTimeout(again);
    const s = ws; ws = null; s?.close();
    if (error) waiting?.no(error);
    detach();
    waiting = room = null; you = 0; token = ''; rtt = 0; retry = giveUp = 0; pings.length = 0;
  }

  function message(m) {
    if (m.t === 'joined') {
      const first = !token;
      you = m.you; token = m.token; room = m.room; retry = giveUp = 0; offset = m.now - now();
      waiting?.ok(room.code); waiting = null;
      roles(); emit('players', room);
      if (first && room.phase === 'game') setTimeout(() => emit('start', startInfo()));   // arriving late: after join() has resolved
    } else if (m.t === 'room') { room = m.room; roles(); role?.sync?.(room.members); emit('players', room); }
    else if (m.t === 'start') { detach(); room = m.room; emit('start', startInfo()); }
    else if (m.t === 'pong') {
      rtt = now() - m.c;
      pings.push({ rtt, offset: m.s + rtt / 2 - now() }); if (pings.length > 15) pings.shift();
      offset = pings.reduce((a, b) => b.rtt < a.rtt ? b : a).offset;       // the quickest round trip is the truest
      emit('pong', rtt);
    } else if (m.t === 'ev') role?.events?.(m.l);
    else if (m.t === 'claim') { const from = member(m.from); if (from && role?.kind === 'authority') role.claim(from.slot, m, m.lag); }
    else if (m.t === 'host') { if (room) { room.host = m.id; room.he = m.he; roles(); emit('host', m.id === you); } }
    else if (m.t === 'over') finish(m);
    else if (m.t === 'error') {
      if (waiting || giveUp) { const e = new Error(m.code); e.code = m.code; const was = !waiting; reset(e); if (was) emit('closed'); }
      emit('error', m.code);
    }
  }
  function binary(u) {
    if (u[0] === SNAP && role?.kind === 'replica') { const s = decodeSnapshot(u); if (s && s.he === room.he) role.snapshot(s); }
    else if (u[0] === POSE && role) { const p = decodePose(u), m = p && member(p.from); if (m && m.slot >= 0) role.pose(p, m.slot); }
  }
  const startInfo = () => ({ seed: room.seed, settings: room.settings, members: room.members, slot: member(you)?.slot ?? -1, code: room.code });
  // game over is the host's word: every headset ends on the same score and box, and a guest's match ends on this alone
  function finish(m) {
    if (game && !hosting()) {
      const M = game.M;
      for (const t of [0, 1]) M.score[t] = m.score[t];
      M.byq = m.byq;
      m.box.forEach((row, i) => { const h = floor(M, i); if (h) row.forEach((v, k) => h.st[STATS[k]] = v); });
      role.over(m.score);
    }
    emit('over', { score: m.score, byq: m.byq, box: m.box });
  }

  function roles() {
    if (!game) return;
    const want = hosting() ? 'authority' : 'replica';
    if (role?.kind === want) return;
    const from = role?.kind === 'replica' ? role.handover() : null;
    role?.stop();
    const common = { M: game.M, player: game.player, me: game.me, now: serverNow, avatar: game.avatar, lineup: game.lineup, name: i => room?.members.find(m => m.slot === i)?.name ?? '', onPause: on => emit('pause', on), send, sendPose: send };
    if (want === 'replica') role = createReplica(common);
    else {
      role = createAuthority({ ...common, he: () => room.he, sendSnapshot: send, onOver: r => { send({ t: 'over', ...r }); emit('over', r); } });
      role.sync(room.members);
      if (from) role.resume(from);
    }
  }
  function detach() { role?.stop(); game?.player.stop(); role = game = null; }

  // how your own player looks, if the app can say (mode.js sets api.look)
  const look = () => { const s = api.look?.(); return isLook(s) ? s : undefined; };

  const api = {
    on(type, fn) { (subs[type] ||= new Set()).add(fn); return () => subs[type].delete(fn); },
    get code() { return room?.code ?? ''; },
    get id() { return you; },
    get room() { return room; },
    get players() { return room?.members.map(m => ({ ...m, me: m.id === you, host: m.id === room.host, team: m.slot < 0 ? -1 : m.slot / 5 | 0, index: m.slot % 5 })) ?? []; },
    get teams() { return room && [room.settings.home, room.settings.away]; },
    get slot() { return member(you)?.slot ?? -1; },
    get isHost() { return hosting(); },
    get paused() { return !!role?.paused; },
    get rtt() { return rtt; },
    get role() { return role; },
    now: serverNow,
    // is this hooper a person in another headset? (drawn by their avatar, not as a CPU player)
    remote: h => !!role?.remote(h),

    async host(opts = {}) {
      name = opts.name ?? name;
      const code = await connect({ t: 'create', name, look: look() });
      if (opts.settings) send({ t: 'settings', s: opts.settings });
      return code;
    },
    join(code, opts = {}) {
      name = opts.name ?? name;
      return connect({ t: 'join', code: String(code).toUpperCase(), name, spec: !!opts.spectate, look: look() });
    },
    leave() { closing = true; send({ t: 'leave' }); reset(); },
    claim: (side, index) => send({ t: 'slot', slot: side < 0 ? -1 : side * 5 + index }),   // side -1: watch
    ready: (on = true) => send({ t: 'ready', on }),
    settings: s => send({ t: 'settings', s }),
    start: () => send({ t: 'start' }),
    lobby: () => send({ t: 'lobby' }),
    pause(on = true) {
      const c = { k: on ? 'pause' : 'resume', ep: 0, at: serverNow() };
      if (role?.kind === 'authority') role.claim(game.me, c); else send({ t: 'claim', ...c });
    },

    attach(match, o = {}) {
      detach();
      const me = o.me ?? member(you)?.slot ?? -1;
      game = { M: match, me, player: createPlayer(match, o), avatar: o.avatar, lineup: o.lineup };
      roles();
    },
    detach,
    frame() { role?.frame(); }
  };
  return api;
}

export const net = createNet();
