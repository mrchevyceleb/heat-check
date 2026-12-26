// A headset with nobody in it: the game's own Match, Seat, HandBall, Tracker, net and mode, fed by a fake WebXR frame.
// The bot only moves a head, two controllers, sticks and buttons.
import * as THREE from 'three';
import { Match } from '../../src/match.js';
import { TEAMS } from '../../src/league.js';
import { HX, BR } from '../../src/court.js';
import { PhysBall } from '../../src/vr/phys/ball.js';
import { HandBall } from '../../src/vr/phys/handball.js';
import { Tracker, GRIP_TO_PALM, OFFSET } from '../../src/vr/input/tracker.js';
import { Seat } from '../../src/vr/game/seat.js';
import { createNet } from '../../src/vr/net/net.js';
import { useNet } from '../../src/vr/net/mode.js';
import { spot } from '../../src/vr/net/shared.js';
import { lagged } from './lag.mjs';

const UP = new THREE.Vector3(0, 1, 0), REST = [[-.22, -.55, .18], [.22, -.55, .18]];
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = new THREE.Vector3(), vb = new THREE.Vector3();

export function headset(url, name, line, core, look) {
  const tally = { up: 0, down: 0, upN: 0, downN: 0, lost: 0, bad: 0 }, claims = [], verdicts = [], scores = [], stale = { n: 0, of: 0, lag: [] };
  tally.said = d => { const m = JSON.parse(d); if (m.t === 'claim' && m.k !== 'pause' && m.k !== 'resume') claims.push({ ...m, slot: net.slot, sent: performance.now() }); };
  tally.heard = d => { const m = JSON.parse(d); if (m.t === 'ev') for (const e of m.l) if (e.k === 'verdict' && e.i === net.slot) verdicts.push(e); if (m.code === 'bad message') tally.bad++; };
  const net = createNet({ url, name, WebSocket: lagged(line, tally) });
  // where this headset draws each friend's right hand: what the bodies would be given
  const attach = net.attach.bind(net);
  net.attach = (M, o) => attach(M, { ...o, avatar: i => ({ pose: p => bot.drawn[i] = [...p.hands[1].p], remove: () => delete bot.drawn[i] }) });

  const rig = new THREE.Object3D(), tracker = new Tracker();
  const head = { position: new THREE.Vector3(0, 1.7, 0), orientation: new THREE.Quaternion() };
  const grips = { L: { position: new THREE.Vector3(), orientation: new THREE.Quaternion() }, R: { position: new THREE.Vector3(), orientation: new THREE.Quaternion() } };
  const pads = [0, 1].map(() => ({ buttons: Array.from({ length: 6 }, () => ({ value: 0, pressed: false })), axes: [0, 0, 0, 0] }));
  const frame = {
    getViewerPose: () => ({ transform: head }), getPose: space => ({ transform: grips[space] }),
    session: { inputSources: [0, 1].map(i => ({ handedness: i ? 'right' : 'left', gripSpace: 'LR'[i], gamepad: pads[i] })) }
  };
  let play = null, brk = 0, face = Math.PI, held = 0, act = null, swipe = 0, cool = 1, watched = null, newest = 0;
  const rel = REST.map(r => new THREE.Vector3(...r)), want = REST.map(r => new THREE.Vector3(...r));

  const app = {
    rig, tracker, scene: null, lanes: {}, modes: {}, modeName: 'title', renderer: { xr: { getReferenceSpace: () => 'room' } },
    async go(to, opts) { await this.mode?.exit(); this.mode = null; this.modeName = to; const m = this.modes[to]; if (!m) { play = null; return; } await m.enter(this, opts); this.mode = m; },
    async startMatch(o) {
      const T = o.teams ?? [TEAMS[o.home], TEAMS[o.away]];
      const M = new Match({ ...core, teams: T, qlen: o.rules.qmin * 60, diff: 'pro', size: o.size, ball: new PhysBall() });
      const emit = M.emit;
      M.emit = function (e, d) { if (e === 'score') scores.push(`${spot(this, d.h)}+${d.val}`); else if (e === 'sfx' && d.n === 'swish') bot.swishes++;
        // vrplay's result card: a moment on the court, then the mode's onOver, with the score as it reads by then
        else if (e === 'over') setTimeout(() => { bot.final = this.score.join('-'); o.onOver?.(); }, 500);
        return emit.call(this, e, d); };
      const user = o.pick && new Seat(app, M, { ...o.pick, handball: new HandBall(tracker, M.ball) });
      M.start();
      return play = { M, user, T, opts: o };
    }
  };
  useNet(app, net);
  net.look = () => look;

  // court point -> the palm's place relative to the head: right, up, forward
  const relative = (out, p, eye) => {
    const dx = p.x - eye.x, dz = p.z - eye.z, sn = Math.sin(face), cs = Math.cos(face);
    return out.set(dz * sn - dx * cs, p.y - eye.y, dx * sn + dz * cs);
  };

  function think(dt) {
    const M = play?.M, seat = play?.user, eye = va.set(rig.position.x, rig.position.y + 1.7, rig.position.z);
    let walk = false, speed = 3, squeeze = false, pass = false, shoot = false;
    REST.forEach((r, i) => want[i].set(...r));
    if (M && seat && bot.wave !== undefined) {
      // busy hands, and feet walking a circle unless they hold the ball: motion to measure how friends are seen
      const t = performance.now() / 1000 * 2 * Math.PI * 1.2 + bot.wave;
      for (const i of [0, 1]) want[i].set((i ? .25 : -.25) + .2 * Math.sin(t + i * 2), -.35 + .18 * Math.cos(t), .4 + .12 * Math.sin(2 * t + i));
      squeeze = bot.grip; speed = 6; walk = !bot.grip;
      if (walk) face += dt * 1.1;
    } else if (M && seat && !bot.still) {
      const h = seat.cur, s = M.ball.s, hb = seat.hands, holder = M.ball.holder;
      const look = (x, z) => { face = Math.atan2(x - eye.x, z - eye.z); return Math.hypot(x - eye.x, z - eye.z); };
      cool -= dt;
      if (hb.holding) {
        look(h.side * HX, 0);
        want[1].set(.1, -.15, .32); squeeze = true;
        held += dt;
        if (held > .4 && !act) act = { pass: !bot.shooter && (M.phase === 'inb' || Math.random() < .25), t: 0 };
        if (act) {
          if (act.pass) pass = act.t === 0; else shoot = act.t < .45;
          act.t += dt;
          if (act.t > .9) { act = null; held = 0; }
        }
      } else {
        held = 0; act = null;
        if (holder && holder.team !== h.team) {
          walk = look(s.x, s.z) > .65;
          if (Math.hypot(s.x - eye.x, s.z - eye.z) < 1.1 && cool <= 0) { swipe = .3; cool = .8 + Math.random(); }
        } else if (holder) walk = look(h.side * (HX - 5), (M.squad[h.team].indexOf(h) - 2) * 2.6) > .8;
        else {
          const flat = Math.hypot(s.x - eye.x, s.z - eye.z);
          walk = look(s.x + s.vx * .25, s.z + s.vz * .25) > .45;
          if (flat < 1.3 && s.y < eye.y + .7) {
            relative(want[1], s, eye).y += BR; speed = 6;
            squeeze = M.phase !== 'tip' && tracker.hand[1].p.distanceTo(vb.set(s.x, s.y + BR, s.z)) < .3;   // a jump ball is tapped
          }
        }
        if (swipe > 0) { swipe -= dt; relative(want[1], s, eye).x += swipe > .15 ? .4 : -.4; speed = 6; }
      }
    }
    pads[0].axes[3] = walk ? -1 : 0;
    pads[0].buttons[5].pressed = pass;
    pads[1].buttons[5].pressed = shoot;
    pads[1].buttons[1].value = squeeze ? 1 : 0;

    head.orientation.setFromAxisAngle(UP, face - rig.rotation.y - Math.PI);
    qb.copy(rig.quaternion).invert();
    const sn = Math.sin(face), cs = Math.cos(face);
    for (const i of [0, 1]) {
      const d = vb.copy(want[i]).sub(rel[i]), far = d.length();
      if (far > speed * dt) d.multiplyScalar(speed * dt / far);
      rel[i].add(d);
      const g = grips['LR'[i]], r = rel[i], q = qa.setFromAxisAngle(UP, face - Math.PI).multiply(g.orientation.copy(GRIP_TO_PALM[i]).invert());
      g.position.set(-r.x * cs + r.z * sn, 1.7 + r.y, r.x * sn + r.z * cs).add(rig.position).sub(vb.copy(OFFSET[i]).applyQuaternion(q));
      g.position.sub(rig.position).applyQuaternion(qb);
      g.orientation.copy(qb).multiply(q);
    }
  }

  const bot = {
    name, net, app, tally, claims, verdicts, scores, stale, swishes: 0, still: false, shooter: false, asleep: false, grip: false, drawn: {}, rec: null, final: '',
    get M() { return play?.M ?? null; }, get play() { return play; },
    tick(dt) {
      think(dt);
      tracker.update(dt, frame, app);
      const M = play?.M; if (!M) return;
      const role = net.role;
      if (role?.kind === 'replica' && role !== watched) {             // measure what the guest actually renders from
        watched = role; newest = 0;
        const snapshot = role.snapshot.bind(role);
        role.snapshot = s => { newest = Math.max(newest, s.t); stale.lag.push(net.now() - s.t); snapshot(s); };
      }
      M.tick(dt);
      if (M.phase === 'brk' && (brk += dt) > 3) { brk = 0; M.nextQ(); }
      app.mode?.frame(dt);
      const s = M.ball.s;
      bot.rec?.push({ t: performance.now(), hand: tracker.hand[1].p.toArray(), ball: [s.x, s.y, s.z], drawn: { ...bot.drawn } });
      if (role?.kind === 'replica' && newest) { stale.of++; if (net.now() - role.delay > newest) stale.n++; }
    }
  };
  return bot;
}
