// The local human: what their hands just did to the ball, as claims for the authority, and the pose others see.
// Listens to the PhysBall's events (release, palm), so neither seat nor HandBall needs a net hook.
import { HOLD } from './wire.js';
import { v3, q4, dist } from './shared.js';

export function createPlayer(M, { tracker, handball }) {
  let prev = handball?.state ?? 'free', thrown = null, hit = null, swiped = false, tap = null, cool = 0;
  const human = { head: { p: [0, 1.7, 0], q: [0, 0, 0, 1] }, hands: [0, 1].map(() => ({ on: false, p: [0, 1, 0], q: [0, 0, 0, 1], curl: 0, grip: 0, trig: 0 })) };
  const ball = () => { const s = M.ball.s; return { p: [s.x, s.y, s.z], v: [s.vx, s.vy, s.vz], w: [s.wx, s.wy, s.wz] }; };
  const off = handball ? [
    M.ball.on('release', () => { const r = handball.r; if (r.kind !== 'dribble') thrown = { p: v3(r.p), v: v3(r.v), w: v3(r.w), kind: r.kind }; }),
    M.ball.on('palm', e => { if (e.hand === null) swiped = true; else hit = { ...ball(), h: e.hand }; })
  ] : [];
  function nearest() {
    let best = 0, gap = 9;
    tracker?.hand.forEach((h, i) => { const d = dist(v3(h.p), ball().p); if (h.on && d < gap) { gap = d; best = i; } });
    return best;
  }

  return {
    get holding() { return !!handball && handball.state !== 'free'; },
    get state() { return Math.max(0, HOLD.indexOf(handball?.state ?? 'free')); },
    get hand() { return handball?.hand ?? 1; },
    human() {
      if (!tracker) return null;
      human.head.p = v3(tracker.head.p); human.head.q = q4(tracker.head.q);
      tracker.hand.forEach((h, i) => { const a = human.hands[i]; a.on = !!h.on; a.p = v3(h.p); a.q = q4(h.q); a.curl = h.curl ?? 0; a.grip = +h.grip || 0; a.trig = +h.trig || 0; });
      return human;
    },
    get touching() { return !!tap; },
    // the authority says it is not yours: let go without moving the ball, which is wherever the authority has it
    revoke() {
      if (this.holding) { handball.reset(); M.ball.dribbling = false; tracker?.hand[handball.hand].pulse?.(.8, 60); }
      prev = 'free'; thrown = tap = null;
    },
    give() { if (!handball) return; if (handball.state === 'free') handball.give(handball.hand); prev = handball.state; thrown = tap = null; },
    stop() { off.forEach(f => f()); },

    /* view: { mine, holder, foe, ep, at }   `at` = the server time of the ball this player is looking at */
    frame(now, view, claim) {
      const st = handball?.state ?? 'free', was = prev; prev = st;
      const touch = hit, swipe = swiped; hit = null; swiped = false;
      if (view.mine) {
        if (st === 'free' && was !== 'free') { claim({ k: 'release', at: now, ep: view.ep, ...(thrown ?? ball()) }); cool = now + 350; }
        thrown = tap = null; return;
      }
      if (now < cool) return;
      // the jump ball cannot be held or dribbled: any palm on it is the tap
      if (M.phase === 'tip') { if (touch) { claim({ k: 'tap', at: view.at, ep: view.ep, ...touch }); cool = now + 300; } return; }
      const i = st !== 'free' ? handball.hand : nearest(), hv = tracker?.hand[i]?.v;
      const touching = k => ({ k, at: view.at, ep: view.ep, p: ball().p, v: hv ? v3(hv) : [0, 0, 0], h: i });
      if (st !== 'free') { if (was === 'free') claim(touching('catch')); tap = null; return; }
      if (swipe && view.foe && M.phase === 'live') { claim(touching('strip')); cool = now + 600; return; }
      // a palm contact that does not turn into a catch within a few frames was a tap or a block
      if (touch && view.holder < 0) tap ??= { seen: now, c: { k: 'tap', at: view.at, ep: view.ep, ...touch } };
      if (tap && now - tap.seen > 80) { claim(tap.c); tap = null; cool = now + 300; }
    }
  };
}
