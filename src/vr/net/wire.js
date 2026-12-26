// Wire format shared by the headsets and the room server: binary frames for what moves, names and codes for the lobby.
// Every binary field is a bounded integer, so a decoded frame can never hold NaN or an unbounded value.
export const PHASES = ['pre', 'tip', 'live', 'dead', 'inb', 'ft', 'brk', 'over'];
export const HOLD = ['free', 'dribble', 'held1', 'held2'];
export const SNAP = 1, POSE = 2;          // byte 0; byte 1 is the sender id, stamped by the server
export const MAX_BIN = 1024, CODE_LEN = 5;
export const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L
export const cleanName = s => String(s ?? '').slice(0, 64).normalize('NFKC').replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'PLAYER';

// places in the starting five that are on the floor with fewer than five a side; mirrors match.js
export const SPOTS = { 1: [2], 2: [0, 4], 3: [0, 2, 4], 4: [0, 1, 2, 4], 5: [0, 1, 2, 3, 4] };
// a created player's looks as creator/look.js writes them: base64, a bar, the player's name
export const isLook = s => typeof s === 'string' && s.length <= 200 && /^[A-Za-z0-9+/]+={0,2}\|[\p{L}\p{M}\p{N} .'-]*$/u.test(s);

const dv = new DataView(new ArrayBuffer(MAX_BIN));
let o = 0, r = null;
const w8 = v => dv.setUint8(o++, v), w16 = v => { dv.setUint16(o, v); o += 2; }, w32 = v => { dv.setUint32(o, v >>> 0); o += 4; };
const wf = (v, k) => { dv.setInt16(o, Math.max(-32767, Math.min(32767, Math.round((v || 0) * k)))); o += 2; };
const wu = (v, k) => w8(Math.max(0, Math.min(255, Math.round((v || 0) * k))));
const r8 = () => r.getUint8(o++), rs8 = () => r.getInt8(o++), r16 = () => { const v = r.getUint16(o); o += 2; return v; }, r32 = () => { const v = r.getUint32(o); o += 4; return v; };
const rf = k => { const v = r.getInt16(o) / k; o += 2; return v; };

const S2 = Math.SQRT2;
function wq(q) { // smallest-three, 10 bits each
  let m = 0; for (let i = 1; i < 4; i++) if (Math.abs(q[i]) > Math.abs(q[m])) m = i;
  const s = q[m] < 0 ? -1 : 1; let v = m;
  for (let i = 0; i < 4; i++) if (i !== m) v = v * 1024 + Math.max(0, Math.min(1023, Math.round((q[i] * s * S2 + 1) * 511.5)));
  w32(v);
}
function rq() {
  const v = r32(), m = v >>> 30, c = [(v >>> 20) & 1023, (v >>> 10) & 1023, v & 1023], q = [0, 0, 0, 0];
  let sum = 0, k = 0;
  for (let i = 0; i < 4; i++) if (i !== m) { q[i] = (c[k++] / 511.5 - 1) / S2; sum += q[i] * q[i]; }
  q[m] = Math.sqrt(Math.max(0, 1 - sum));
  return q;
}
const w3 = (a, k) => { wf(a[0], k); wf(a[1], k); wf(a[2], k); };
const r3 = k => [rf(k), rf(k), rf(k)];

// head (relative to the root) and two hands (relative to the head): pose, five curls, grip, trigger
function wHuman(h, x, y, z) {
  const hp = h.head.p;
  wf(hp[0] - x, 1000); wf(hp[1] - y, 1000); wf(hp[2] - z, 1000); wq(h.head.q);
  for (const a of h.hands) {
    const c = a.curl, n = i => Math.max(0, Math.min(15, Math.round((Array.isArray(c) ? c[i] : c || 0) * 15)));
    w8((a.on ? 1 : 0) | Math.max(0, Math.min(15, Math.round((a.trig || 0) * 15))) << 4);
    wf(a.p[0] - hp[0], 1000); wf(a.p[1] - hp[1], 1000); wf(a.p[2] - hp[2], 1000); wq(a.q);
    w8(n(0) | n(1) << 4); w8(n(2) | n(3) << 4); w8(n(4) | Math.max(0, Math.min(15, Math.round((a.grip || 0) * 15))) << 4);
  }
}
function rHuman(x, y, z) {
  const d = r3(1000), head = { p: [x + d[0], y + d[1], z + d[2]], q: rq() };
  const hands = [0, 1].map(() => {
    const f = r8(), p = r3(1000), q = rq(), a = r8(), b = r8(), c = r8();
    return { on: !!(f & 1), trig: (f >> 4) / 15, p: [head.p[0] + p[0], head.p[1] + p[1], head.p[2] + p[2]], q, curl: [a & 15, a >> 4, b & 15, b >> 4, c & 15].map(v => v / 15), grip: (c >> 4) / 15 };
  });
  return { head, hands };
}

/* snapshot: authority -> everyone */
export function encodeSnapshot(s) {
  o = 0; w8(SNAP); w8(0); w16(s.seq & 65535); w32(s.t); w8(s.he & 255);
  w8(PHASES.indexOf(s.phase)); w8(s.q); w16(Math.round(s.clock * 50)); w16(Math.round(s.sc * 100)); w16(s.score[0]); w16(s.score[1]);
  w8(s.poss); w8(s.fouls[0]); w8(s.fouls[1]); w8(s.to[0]); w8(s.to[1]); w8((s.paused ? 1 : 0) | (s.dir0 > 0 ? 2 : 0) | (s.mustClear ? 4 : 0));
  dv.setInt8(o++, s.inbBy); dv.setInt8(o++, s.ftBy);
  let mask = 0; for (const p of s.players) mask |= 1 << p.i; w16(mask);
  const b = s.ball; w3(b.p, 1000); w3(b.v, 500); w3(b.w, 50); wq(b.q); wf(b.bs, 100);
  dv.setInt8(o++, b.holder); w8(b.state); w8(b.hand); w16(b.ep & 65535); wu(b.ph, 255); w8((b.inn ? 1 : 0) | (b.made ? 2 : 0));
  for (const p of s.players) {
    w8((p.human ? 1 : 0) | p.stance << 1 | (p.sprint ? 8 : 0) | (p.live ? 16 : 0) | p.hand << 5);
    wf(p.x, 1000); wf(p.z, 1000); wf(p.y, 1000); w16(Math.round((p.yaw / (Math.PI * 2) + 2) % 1 * 65535)); wf(p.vx, 1000); wf(p.vz, 1000); wu(p.sta, 255);
  }
  return new Uint8Array(dv.buffer.slice(0, o));
}
export function decodeSnapshot(u) {
  try {
    r = new DataView(u.buffer, u.byteOffset, u.byteLength); o = 0;
    if (r8() !== SNAP) return null;
    const s = { from: r8(), seq: r16(), t: r32(), he: r8(), phase: PHASES[r8()], q: r8(), clock: r16() / 50, sc: r16() / 100, score: [r16(), r16()], poss: r8() & 1, fouls: [r8(), r8()], to: [r8(), r8()] };
    const f = r8(); s.paused = !!(f & 1); s.dir0 = f & 2 ? 1 : -1; s.mustClear = !!(f & 4); s.inbBy = rs8(); s.ftBy = rs8();
    const mask = r16();
    s.ball = { p: r3(1000), v: r3(500), w: r3(50), q: rq(), bs: rf(100), holder: rs8(), state: r8() & 3, hand: r8() & 1, ep: r16(), ph: r8() / 255 };
    const bf = r8(); s.ball.inn = bf & 1; s.ball.made = bf >> 1 & 1;
    if (!s.phase || [s.ball.holder, s.inbBy, s.ftBy].some(i => i < -1 || i > 9) || mask > 1023) return null;
    s.players = [];
    for (let i = 0; i < 10; i++) if (mask >> i & 1) {
      const fl = r8(), x = rf(1000), z = rf(1000), y = rf(1000), yaw = r16() / 65535 * Math.PI * 2, vx = rf(1000), vz = rf(1000), sta = r8() / 255;
      s.players.push({ i, x, y, z, yaw, vx, vz, sta, stance: fl >> 1 & 3, sprint: !!(fl & 8), live: !!(fl & 16), hand: fl >> 5 & 1, human: !!(fl & 1) });
    }
    return o === u.byteLength ? s : null;
  } catch { return null; }
}

/* pose: a player -> everyone else. Head and hands are the player's own; `ball` rides along while they own it */
export function encodePose(s) {
  o = 0; w8(POSE); w8(0); w16(s.seq & 65535); w32(s.t); w16(s.ep & 65535); w8((s.ball ? 1 : 0) | s.state << 1 | s.hand << 3);
  const p = s.root; wf(p.x, 1000); wf(p.y, 1000); wf(p.z, 1000); w16(Math.round((p.yaw / (Math.PI * 2) + 2) % 1 * 65535)); wf(p.vx, 1000); wf(p.vz, 1000);
  wHuman(s.human, p.x, p.y, p.z);
  if (s.ball) { w3(s.ball.p, 1000); w3(s.ball.v, 500); w3(s.ball.w, 50); }
  return new Uint8Array(dv.buffer.slice(0, o));
}
export function decodePose(u) {
  try {
    r = new DataView(u.buffer, u.byteOffset, u.byteLength); o = 0;
    if (r8() !== POSE) return null;
    const s = { from: r8(), seq: r16(), t: r32(), ep: r16() }, f = r8();
    s.state = f >> 1 & 3; s.hand = f >> 3 & 1;
    const x = rf(1000), y = rf(1000), z = rf(1000);
    s.root = { x, y, z, yaw: r16() / 65535 * Math.PI * 2, vx: rf(1000), vz: rf(1000) };
    s.human = rHuman(x, y, z);
    s.ball = f & 1 ? { p: r3(1000), v: r3(500), w: r3(50) } : null;
    return o === u.byteLength ? s : null;
  } catch { return null; }
}
