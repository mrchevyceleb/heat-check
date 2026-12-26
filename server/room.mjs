// HEAT CHECK room server. Rooms, slots and a strict relay: one player's headset runs the match, this never simulates.
// Holds display names and tokens in memory only. Logs room codes and counts, never names or addresses.
//   HC_PORT=8787 HC_HOST=0.0.0.0 HC_ORIGINS=https://game.example  [HC_TLS_CERT= HC_TLS_KEY= HC_TRUST_PROXY=1]  node server/room.mjs
import { createServer } from 'node:http';
import { createServer as createTls } from 'node:https';
import { readFileSync } from 'node:fs';
import { randomBytes, randomInt } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { decodeSnapshot, decodePose, cleanName, isLook, CODE_ABC, CODE_LEN, MAX_BIN, SNAP, POSE, SPOTS } from '../src/vr/net/wire.js';
import { STATS } from '../src/vr/net/shared.js';
import { TEAMS } from '../src/league.js';

const MAX_PLAYERS = 10, MAX_SPECTATORS = 10, GRACE = 60000, DEAD = 10000, HOST_STALL = 2500, JOIN_BY = 10000;
const START_BY = 60000;       // a headset building the arena sends nothing: over 40 s has been seen on a busy PC
const ORDER = [0, 5, 1, 6, 2, 7, 3, 8, 4, 9];
const now = () => Math.round(performance.now() * 10) / 10;

/* ---------- field checks: a message is accepted only if every field passes and there are no others ---------- */
const num = (lo, hi) => v => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
const int = (lo, hi) => v => Number.isInteger(v) && v >= lo && v <= hi;
const str = max => v => typeof v === 'string' && v.length <= max;
const bool = v => typeof v === 'boolean';
const one = (...a) => v => a.includes(v);
const vec = lim => v => Array.isArray(v) && v.length === 3 && v.every(num(-lim, lim));
const opt = f => Object.assign(v => v === undefined || f(v), { opt: true });
const shape = (o, s) => !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).every(k => Object.hasOwn(s, k)) && Object.keys(s).every(k => s[k](o[k]));
// game payloads from the authority: free-form, but small, shallow and free of prototype keys
function bounded(v, depth = 6) {
  if (v === null || typeof v === 'boolean') return true;
  if (typeof v === 'number') return num(-1e10, 1e10)(v);
  if (typeof v === 'string') return v.length <= 64;
  if (typeof v !== 'object' || depth <= 0) return false;
  if (Array.isArray(v)) return v.length <= 64 && v.every(x => bounded(x, depth - 1));
  const k = Object.keys(v);
  return k.length <= 48 && k.every(n => /^[$\w]{1,24}$/.test(n) && !['__proto__', 'constructor', 'prototype'].includes(n) && bounded(v[n], depth - 1));
}
const sliders = v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length <= 48 && Object.entries(v).every(([k, x]) => /^[a-zA-Z]\w{0,23}$/.test(k) && num(-1000, 1000)(x));
const team = int(0, TEAMS.length - 1);
const settings = v => shape(v, {
  mode: one('exhibition', 'practice'), coop: bool, size: opt(int(1, 5)), home: team, away: team, qmin: num(.5, 12),
  court: opt(x => str(16)(x) && /^[\w-]*$/.test(x)), diff: opt(one('rookie', 'pro', 'allstar', 'superstar', 'legend', 'sim')), sliders: opt(sliders)
});
/* ---------- the game's own payloads: what a guest's headset acts on, in the shapes an honest host sends ---------- */
const nil = f => v => v === null || v === undefined || f(v);
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const has = s => v => obj(v) && Object.keys(s).every(k => s[k](v[k]));     // anything more rides along, bounded like the rest
const list = (n, f) => v => Array.isArray(v) && v.length === n && v.every(f);
const side = int(0, 1), spotN = int(0, 9), real = num(-1e5, 1e5), word = v => str(64)(v) && !/[<>]/.test(v);      // some are shown on screen
const who = v => shape(v, { $: a => Array.isArray(a) && a.length === 2 && side(a[0]) && int(0, 9)(a[1]) });   // team, place in a squad of ten
// each event a guest reads into; one not named here is only ever heard, so bounded is enough
const EMIT = {
  sfx: has({ n: word, p: nil(vec(1e4)), v: nil(real) }), shot: has({ by: who }), pass: has({ by: who, to: who }), miss: has({ by: who }),
  score: has({ t: side, val: num(0, 99), h: nil(who), ast: nil(who), f: nil(obj) }),
  dunk: has({ h: who, s: real, kind: word, name: word, poster: nil(who) }), foul: has({ by: who, on: nil(who), n: nil(int(0, 3)) }),
  block: has({ o: who, h: who }), steal: has({ o: who, h: nil(who) }), ankle: has({ h: who, o: who }), deflect: has({ o: who }), screen: has({ S: who, H: who }),
  rebound: has({ h: who }), tipwon: has({ h: who }), gather: has({ h: who }), turnover: has({ h: who }), subask: has({ h: who }), stuffed: has({ h: who }), sub: has({ in: who }),
  violation: has({ k: word, t: nil(side) }), oob: has({ t: side }), timeout: has({ t: side }), poss: has({ t: side }), quarter: has({ q: int(1, 99) }),
  heat: who, cool: who, takeoff: who, fake: who, switch: who, call: word
};
// the replayed actions' arguments; an unknown move or jump, or options that rename the action, break a puppet for good
const n = nil(real), s = nil(word), o = nil(v => obj(v) && !('type' in v)), at = nil(v => who(v) || vec(1e4)(v) || obj(v));
const ARGS = {
  shoot: [o], layup: [o], dunk: [o], leap: [one('reb', 'block', 'contest', 'tip'), o], pass: [who, s], steal: [], fake: [],
  move: [one('cross', 'btl', 'behind', 'spin', 'hesi', 'inout', 'step'), n], emote: [word, n, o], stagger: [real, real, n], startDribble: [n],
  clear: [], callForBall: [n], pointAt: [at, n], contestAt: [at, n], bumped: [real, real, n], lurch: [real, real, n], brace: [n], fall: [real, real]
};
const byq = list(2, q => Array.isArray(q) && q.length <= 64 && q.every(nil(real)));
const box = list(10, row => Array.isArray(row) && (!row.length || row.length === STATS.length) && row.every(nil(real)));
const CHECKPOINT = {
  byq, box, tip: side, heat: list(10, num(0, 1000)),
  ft: nil(v => shape(v, { h: spotN, n: int(0, 9), i: int(0, 9) })), inb: nil(v => shape(v, { x: num(-40, 40), z: num(-40, 40) })),
  f: nil(v => shape(v, { by: spotN, val: nil(int(0, 9)), kind: nil(word), make: nil(bool), ft: bool, c: nil(real) }))
};
// an event that fails is left out rather than struck: a payload that changes in the game must not cost an honest host the room
export const fits = e => e.k === 'act' ? ARGS[e.n].every((f, i) => f(e.a[i]))
  : e.k === 'emit' ? !Object.hasOwn(EMIT, e.e) || EMIT[e.e](e.d)
  : e.k !== 'state' || shape(e.d, CHECKPOINT);
const EVENT = {
  act: { k: one('act'), at: num(0, 1e10), i: int(0, 9), n: v => Object.hasOwn(ARGS, v), a: v => Array.isArray(v) && v.length <= 4 && bounded(v, 4) },
  emit: { k: one('emit'), at: num(0, 1e10), e: v => str(16)(v) && /^[a-z]+$/.test(v), d: v => bounded(v, 5) },
  user: { k: one('user'), at: num(0, 1e10), i: int(0, 9), fn: one('onTake', 'onPass', 'onSetup', 'onPoss'), h: opt(int(0, 9)), how: opt(str(8)), x: opt(num(-40, 40)), z: opt(num(-40, 40)), yaw: opt(num(-7, 7)) },
  state: { k: one('state'), at: num(0, 1e10), d: v => bounded(v, 5) },
  verdict: { k: one('verdict'), at: num(0, 1e10), i: int(0, 9), ep: int(0, 65535), ok: bool }
};
export const MSG = {
  create: { name: str(64), look: opt(isLook) },
  join: { code: str(8), name: str(64), spec: opt(bool), look: opt(isLook) },
  resume: { code: str(8), token: str(32) },
  leave: {}, start: {}, lobby: {},
  slot: { slot: int(-1, 9) },
  ready: { on: bool },
  settings: { s: settings },
  ping: { c: num(0, 1e12) },
  claim: { k: one('catch', 'strip', 'tap', 'release', 'pause', 'resume'), ep: int(0, 65535), at: num(0, 1e10), p: opt(vec(40)), v: opt(vec(40)), w: opt(vec(400)), h: opt(int(0, 1)), kind: opt(one('shot', 'pass', 'lob', 'drop')) },
  ev: { l: v => Array.isArray(v) && v.length <= 64 && v.every(e => !!e && Object.hasOwn(EVENT, e.k) && shape(e, EVENT[e.k])) },
  over: { score: list(2, int(0, 999)), byq, box }
};

class Bucket {
  constructor(rate, cap) { this.rate = rate; this.cap = this.n = cap; this.t = now(); }
  take(n) { const t = now(); this.n = Math.min(this.cap, this.n + (t - this.t) / 1000 * this.rate); this.t = t; if (this.n < n) return false; this.n -= n; return true; }
}

export function startRoomServer(o = {}) {
  const env = process.env;
  const origins = o.origins ?? (env.HC_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const maxRooms = o.maxRooms ?? +(env.HC_MAX_ROOMS || 200), maxPerIp = o.maxPerIp ?? +(env.HC_MAX_PER_IP || 24), trustProxy = o.trustProxy ?? env.HC_TRUST_PROXY === '1';
  const log = o.log ?? ((...a) => console.log('[room]', ...a));
  const rooms = new Map(), conns = new Set(), perIp = new Map(), badJoins = new Map();
  let left = 0;      // events left out of what was relayed
  const allowed = origin => !!origin && (origins.length ? origins.includes(origin) : /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  const cert = env.HC_TLS_CERT, key = env.HC_TLS_KEY;
  const web = cert && key ? createTls({ cert: readFileSync(cert), key: readFileSync(key) }) : createServer();
  web.on('request', (q, s) => { s.writeHead(q.url === '/health' ? 200 : 404); s.end(q.url === '/health' ? 'ok' : ''); });
  const ipOf = q => (trustProxy && String(q.headers['x-forwarded-for'] ?? '').split(',').pop().trim()) || q.socket.remoteAddress;
  const wss = new WebSocketServer({
    server: web, maxPayload: 32768, perMessageDeflate: false,
    verifyClient: ({ origin, req }) => allowed(origin) && conns.size < 2000 && (perIp.get(ipOf(req)) ?? 0) < maxPerIp
  });

  const send = (c, data) => { if (c?.ws.readyState !== 1) return; if (c.ws.bufferedAmount > 1 << 20) return c.ws.terminate(); if (typeof data !== 'string' && c.ws.bufferedAmount > 1 << 17) return; c.ws.send(data); };
  const tell = (c, m) => send(c, JSON.stringify(m));
  const fail = (c, code) => tell(c, { t: 'error', code });
  const view = room => ({ code: room.code, phase: room.phase, host: room.host, he: room.he, settings: room.settings, seed: room.seed, members: [...room.members.values()].map(m => ({ id: m.id, name: m.name, look: m.look, slot: m.slot, ready: m.ready, on: !!m.conn })) });
  const cast = (room, data, but) => { for (const m of room.members.values()) if (m.conn && m !== but) send(m.conn, data); };
  const update = room => cast(room, JSON.stringify({ t: 'room', room: view(room) }));
  // a spot is open to people if its side takes them and its player is on the floor; a shootaround has all ten
  const playable = ({ coop, mode, size }, s) => s >= 0 && !(coop && s > 4) && (mode === 'practice' || SPOTS[size ?? 5].includes(s % 5));
  const freeSlot = (room, s, me) => playable(room.settings, s) && ![...room.members.values()].some(m => m !== me && m.slot === s);
  const autoSlot = room => ORDER.find(s => freeSlot(room, s)) ?? -1;

  function newCode() { let c; do c = Array.from({ length: CODE_LEN }, () => CODE_ABC[randomInt(CODE_ABC.length)]).join(''); while (rooms.has(c)); return c; }
  function enter(c, room, m) {
    c.room = room; c.member = m; m.conn = c; m.goneAt = 0; m.posed = false; m.token = randomBytes(16).toString('hex'); room.emptyAt = 0;
    const big = m.id === room.host;
    c.msgs = new Bucket(big ? 250 : 120, big ? 500 : 240); c.bytes = new Bucket(big ? 128e3 : 32e3, big ? 256e3 : 64e3);
    tell(c, { t: 'joined', you: m.id, token: m.token, room: view(room), now: now() });
    update(room);
  }
  function join(c, room, { name, spec, look = '' }) {
    const players = [...room.members.values()].filter(m => m.slot >= 0).length, watching = room.members.size - players;
    let slot = spec || players >= MAX_PLAYERS ? -1 : autoSlot(room);
    if ((slot < 0 && watching >= MAX_SPECTATORS) || room.members.size >= MAX_PLAYERS + MAX_SPECTATORS) return fail(c, 'full');
    let id = 1; while (room.members.has(id)) id++;
    const m = { id, name: cleanName(name), look, slot, ready: false, rtt: 100, conn: null };
    room.members.set(id, m);
    if (!room.host) room.host = id;
    enter(c, room, m);
  }
  // the authority moves to a connected player, one already in the game first, then the shortest round trip;
  // the match carries on from its last snapshot
  function migrate(room) {
    const old = room.members.get(room.host);
    const next = [...room.members.values()].filter(m => m.conn && m !== old).sort((a, b) => !a.posed - !b.posed || (a.slot < 0) - (b.slot < 0) || a.rtt - b.rtt)[0];
    if (!next) return;
    room.host = next.id; room.he = (room.he + 1) & 255; room.hostSince = now(); room.lastSnap = 0;
    next.conn.msgs = new Bucket(250, 500); next.conn.bytes = new Bucket(128e3, 256e3);
    if (old?.conn) { old.conn.msgs = new Bucket(120, 240); old.conn.bytes = new Bucket(32e3, 64e3); }
    log(room.code, 'host moved');
    cast(room, JSON.stringify({ t: 'host', id: next.id, he: room.he }));
    update(room);
  }
  function remove(room, m) {
    room.members.delete(m.id);
    if (room.host === m.id) { migrate(room); if (room.host === m.id) room.host = 0; }
    if (!room.members.size) return rooms.delete(room.code);
    if (!room.host) room.host = [...room.members.keys()][0];
    update(room);
  }

  function binary(c, data) {
    const { room, member: m } = c;
    if (!room || data.length > MAX_BIN) return strike(c, 10);
    const snap = data[0] === SNAP, frame = snap ? decodeSnapshot(data) : data[0] === POSE && decodePose(data);
    if (!frame) return strike(c, 10);
    // A well-formed frame from the wrong role is dropped, not struck: roles and phases change before a headset hears of it.
    if (room.phase !== 'game' || (snap ? room.host !== m.id || frame.he !== room.he : m.slot < 0)) return;
    data[1] = m.id;
    if (snap) room.lastSnap = now(); else m.posed = true;
    cast(room, data, m);          // a pose goes straight to everyone: friends are one hop apart, not a snapshot behind
  }

  function json(c, text) {
    let msg;
    try { msg = JSON.parse(text); } catch { return strike(c, 10); }
    const t = msg?.t;
    if (typeof t !== 'string' || !Object.hasOwn(MSG, t)) return strike(c, 10);
    delete msg.t;
    const { room, member: m } = c, host = !!room && room.host === m.id;
    if (text.length > (t === 'ev' || t === 'over' || t === 'settings' ? 16384 : 2048) || !shape(msg, MSG[t])) return strike(c, 10);
    if (t === 'ping') return tell(c, { t: 'pong', c: msg.c, s: now() });
    if (t === 'create' || t === 'join' || t === 'resume') {
      if (room) return fail(c, 'already in a room');
      if (t === 'create') {
        if (rooms.size >= maxRooms) return fail(c, 'server full');
        const code = newCode(), r = { code, members: new Map(), host: 0, he: 0, phase: 'lobby', settings: { mode: 'exhibition', coop: false, home: 0, away: 7, qmin: 3 }, seed: 0, lastSnap: 0, hostSince: 0, emptyAt: 0 };
        rooms.set(code, r); log(code, 'open;', rooms.size, 'room(s)');
        return join(c, r, msg);
      }
      const bad = badJoins.get(c.ip) ?? new Bucket(.2, 10); badJoins.set(c.ip, bad);
      bad.take(0);                                      // refill before looking
      if (bad.n < 1) return fail(c, 'slow down');
      const r = rooms.get(msg.code.toUpperCase());
      if (!r) { bad.take(1); return fail(c, 'no such room'); }
      if (t === 'join') return join(c, r, msg);
      const was = [...r.members.values()].find(x => x.token === msg.token);
      if (!was) { bad.take(1); return fail(c, 'expired'); }
      if (was.conn) { was.conn.room = null; was.conn.ws.terminate(); }
      return enter(c, r, was);
    }
    if (!room) return strike(c, 10);
    if (t === 'leave') { c.room = null; remove(room, m); return c.ws.close(1000); }
    if (t === 'slot') {
      if (room.phase === 'game') return fail(c, 'game running');   // a headset's spot is fixed for the game it built
      if (msg.slot >= 0 ? !freeSlot(room, msg.slot, m) : [...room.members.values()].filter(x => x.slot < 0 && x !== m).length >= MAX_SPECTATORS) return fail(c, 'slot taken');
      m.slot = msg.slot; return update(room);
    }
    if (t === 'ready') { m.ready = msg.on; return update(room); }
    if (t === 'claim') {
      if (host || m.slot < 0 || room.phase !== 'game') return;
      return tell(room.members.get(room.host)?.conn, { t: 'claim', from: m.id, lag: Math.round(m.rtt), ...msg });
    }
    if (!host) return;                                  // the authority's alone; a demoted host's last messages land here
    if (t === 'settings') {
      if (room.phase === 'game') return fail(c, 'game running');
      room.settings = msg.s;
      for (const x of room.members.values()) if (x.slot >= 0 && !playable(room.settings, x.slot)) x.slot = ORDER.find(s => (s < 5) === (x.slot < 5) && freeSlot(room, s)) ?? autoSlot(room);
      return update(room);
    }
    if (t === 'start') {
      if (room.phase === 'game') return;
      if ([...room.members.values()].some(x => x !== m && x.conn && x.slot >= 0 && !x.ready)) return fail(c, 'not ready');
      room.phase = 'game'; room.he = (room.he + 1) & 255;      // the last game's snapshots are not this one's
      room.seed = randomInt(1, 2 ** 31); room.hostSince = now(); room.lastSnap = 0;
      for (const x of room.members.values()) x.posed = false;
      return cast(room, JSON.stringify({ t: 'start', room: view(room) }));
    }
    if (t === 'lobby') { room.phase = 'lobby'; for (const x of room.members.values()) x.ready = false; return update(room); }
    if (room.phase !== 'game') return;
    if (t === 'ev') {
      const l = msg.l.filter(fits);
      if (l.length < msg.l.length) { left += msg.l.length - l.length; if (!room.noted) { room.noted = true; log(room.code, 'left out an event a guest could not play'); } }
      return cast(room, JSON.stringify({ t: 'ev', he: room.he, l }), m);
    }
    if (t === 'over') { room.phase = 'over'; for (const x of room.members.values()) x.ready = false; cast(room, JSON.stringify({ t: 'over', ...msg })); return update(room); }
  }

  function strike(c, n = 1) { if ((c.strikes += n) >= 50) c.ws.close(1008, 'bad traffic'); else if (n >= 10) fail(c, 'bad message'); }

  wss.on('connection', (ws, req) => {
    const ip = ipOf(req), c = { ws, ip, room: null, member: null, strikes: 0, seen: now(), born: now(), pinged: 0, msgs: new Bucket(20, 40), bytes: new Bucket(4e3, 8e3) };
    conns.add(c); perIp.set(ip, (perIp.get(ip) ?? 0) + 1);
    ws.on('message', (data, isBinary) => {
      c.seen = now();
      if (!c.msgs.take(1) || !c.bytes.take(data.length)) return strike(c);
      try { isBinary ? binary(c, data) : json(c, data.toString()); }
      catch (e) { log('handler error', e.message); strike(c, 10); }
    });
    ws.on('pong', () => { c.seen = now(); if (c.member && c.pinged) c.member.rtt = now() - c.pinged; c.pinged = 0; });
    ws.on('error', () => {});
    ws.on('close', () => {
      conns.delete(c); const n = (perIp.get(ip) ?? 1) - 1; n ? perIp.set(ip, n) : perIp.delete(ip);
      const { room, member: m } = c;
      if (!room || m.conn !== c) return;
      m.conn = null; m.goneAt = now();
      if (room.host === m.id) migrate(room);
      if (![...room.members.values()].some(x => x.conn)) room.emptyAt = now();
      update(room);
    });
  });

  const watch = setInterval(() => {
    const t = now();
    for (const room of rooms.values()) {
      if (room.emptyAt && t - room.emptyAt > GRACE) { rooms.delete(room.code); continue; }
      for (const m of room.members.values()) if (!m.conn && t - m.goneAt > GRACE) remove(room, m);
      // a sleeping headset keeps its socket but stops simulating
      if (room.phase === 'game' && room.members.get(room.host)?.conn && t - Math.max(room.lastSnap, room.hostSince) > (room.lastSnap ? HOST_STALL : START_BY)) migrate(room);
    }
  }, 250);
  let beat = 0;
  const heart = setInterval(() => {
    const t = now();
    for (const c of conns) {
      if (t - c.seen > DEAD || (!c.room && t - c.born > JOIN_BY)) c.ws.terminate();
      else { c.pinged = t; c.ws.ping(); }
    }
    if (++beat % 30 === 0) { badJoins.clear(); }
  }, 2000);

  return new Promise((ok, no) => {
    web.once('error', no);
    web.listen(o.port ?? +(env.HC_PORT || 8787), o.host ?? env.HC_HOST ?? '0.0.0.0', () => ok({
      port: web.address().port, rooms, get left() { return left; },
      close: () => new Promise(done => { clearInterval(watch); clearInterval(heart); for (const c of conns) c.ws.terminate(); wss.close(); web.close(done); })
    }));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const s = await startRoomServer();
  console.log('[room] listening on', s.port, process.env.HC_ORIGINS ? '' : '(HC_ORIGINS unset: localhost origins only)');
}
