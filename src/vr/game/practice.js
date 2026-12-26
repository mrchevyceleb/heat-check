// Practice. Each drill is a few lines run inside the match tick, so it plays the same headless as on the headset.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {HX, RIM_Y, FT_X, KEY, ARC, BR} from '../../court.js';
import {Match} from '../../match.js';
import {clamp, lerp} from '../../math.js';

const PATIENCE = 60;                             // seconds of nothing before a waiting drill wraps itself up
const PI = Math.PI, G = 9.81, POS = ['PG', 'SG', 'SF', 'PF', 'C'];
const facing = (x, z, tx = HX, tz = 0) => Math.atan2(tx - x, tz - z);
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const rimDist = p => Math.hypot(HX - p.x, p.z);
const rand = (a, b) => lerp(a, b, Math.random());

// 50 is an ordinary player, 100 is excellent
export const grade = (x, ordinary, excellent) =>
  Math.round(clamp(x < ordinary ? 50 * x / ordinary : 50 + 50 * (x - ordinary) / (excellent - ordinary), 0, 100));

// the drills career does not grade; the eight it does are listed with it, in meta/career.js
export const EXTRAS = [
  {id: 'free', name: 'Free Shooting', hint: 'Shoot from anywhere. The ball comes back.'},
  {id: 'calibrate', name: 'Calibrate Your Shot', hint: 'A few shots teach the game how you throw.'},
  {id: 'dunk', name: 'Dunking', hint: 'Five tries to dunk it.'},
  {id: 'post', name: 'Back to the Basket', hint: 'Score with a defender right behind you.'},
  {id: 'onevone', name: 'One on One', hint: 'First to five baskets.'},
  {id: 'closeout', name: 'Stop the Shooter', hint: 'Rush them with a hand up.'},
  {id: 'rebound', name: 'Grab the Miss', hint: 'Catch it before it hits the floor.'},
  {id: 'scrimmage', name: 'Practice Game', hint: 'Five on five, first to eleven points.'},
];
// fewer a side, for their own tab in the menu (the list above fills it); two and three a side play half court
export const GAMES = [
  {id: 'twos', name: 'Twos', hint: 'Two on two, half court, first to eleven.'},
  {id: 'threes', name: 'Threes', hint: 'Three on three, half court, first to eleven.'},
  {id: 'fours', name: 'Fours', hint: 'Four on four, full court, first to eleven.'},
];
const SIDES = {twos: 2, threes: 3, fours: 4, scrimmage: 5};

export class Practice {
  constructor(M, seat, id, {done, say, scene} = {}) {
    Object.assign(this, {M, seat, me: seat.cur, id, done, note: say, scene});
    this.t = this.tries = this.made = this.wait = this.later = this.idle = 0;
    this.pending = this.score = null;
    this.over = false; this.rack = false; this.lost = 0; this.props = [];
    if (SIDES[id] < 5) M.resize(SIDES[id]);          // before anything listens: setting the floor up sends events
    const emit = M.emit;
    M.emit = (e, d) => { emit(e, d); this.hear(e, d); };
    if (SIDES[id]) {                                 // a real game: only the clock is borrowed, to run the drill
      const clocks = M.clocks;
      M.clocks = dt => { clocks.call(M, dt); this.tick(dt); };
    } else this.clear();
    this.drill = (DRILL[id] ?? DRILL.free)(this);
  }

  // the floor to yourself
  clear() {
    const {M, me} = this, t = me.team;
    M.practice = {team: t}; M.pracTeam = t; M.rules = {fouls: 0, fatigue: 0, subs: 0}; M.fk = 1e-6;
    M.on[t] = [me]; M.on[1 - t] = [];
    M.startPractice();
    M.pracTick = dt => this.tick(dt);
  }

  // one CPU player of your position to work against
  foe() {
    const {M, me} = this, t = 1 - me.team;
    const o = M.squad[t].find(h => h.p.pos === me.p.pos) ?? M.squad[t][0];
    o.clear(); o.ai.reset(); o.seat = null; M.on[t] = [o];
    return o;
  }

  tick(dt) {
    const {M, me} = this;
    this.t += dt;
    if (M.practice) {
      M.sc = 24; M.clock = M.qlen; me.sta = Math.min(1, me.sta + dt * .25);
      if (me.dr.dead && !me.act && M.ball.holder === me) me.dr.dead = false;
    }
    if (this.later && (this.later -= dt) <= 0) { this.later = 0; this.done?.(this.score); }
    if (this.over) { if (M.practice) this.base(dt); return; }
    const f = this.pending;
    if (f && (f.floor || f.missed || M.flt !== f)) this.resolve(false);
    if (this.wait > 0 && (this.wait -= dt) <= 0) this.give();
    // a ball you fumbled or threw away is not an attempt: have it back, at once if you squeeze for one out of reach
    this.lost = this.rack && !this.pending && !this.wait && M.ball.holder !== me ? this.lost + dt : 0;
    if (this.lost > 1.5 || this.lost && this.asked()) this.give();
    this.drill.step?.(dt);
    // only a drill that would wait for you for ever has a score so far
    if (!this.over && this.drill.sofar && (this.idle += dt) > PATIENCE) {
      if (this.idle > PATIENCE + 10) this.end();
      else if (this.idle - dt <= PATIENCE) { const at = this.idle; this.say('Still there? Wrapping up in 10 seconds'); this.idle = at; }
    }
  }

  // stop here and take what you have: for the menu's finish button
  end() { this.finish(this.drill.sofar?.() ?? 0); }

  // the match's own shootaround: the ball finds you again
  base(dt) { Match.prototype.pracTick.call(this.M, dt); }

  hear(e, d) {
    if (this.over) return;
    if ((e === 'shot' && d.by === this.me) || (e === 'dunk' && d.h === this.me)) {
      this.idle = 0;
      this.pending = this.M.flt; this.from = {x: this.me.x, z: this.me.z}; this.dunked = e === 'dunk';
    } else if (e === 'score' && this.pending && d.f === this.pending) this.resolve(true, d);
    this.drill.hear?.(e, d);
  }

  resolve(made, d) {
    this.pending = null; this.tries++;
    if (made) this.made++;
    this.drill.shot?.(made, d);
  }

  asked() {
    const s = this.M.ball.s;
    return this.seat.tracker.hand.some(h => (h.hit('grip') || h.hit('trig')) && Math.hypot(h.p.x - s.x, h.p.y - s.y, h.p.z - s.z) > .6);
  }

  give() {
    const {M, me} = this;
    this.wait = 0; this.seat.ref.reset();
    M.ball.holder = me; M.flt = null;
  }

  feed(after = 1) { this.wait = after; }

  stand(x, z, tx, tz) { this.me.place(x, z, facing(x, z, tx, tz)); }

  // the wrist display and the floor ring are the seat's
  say(text, spot = null) {
    this.idle = 0;
    const job = this.seat.job;
    Object.assign(job, {key: this.id, text, spot, mark: null});
    this.note?.(text);
  }

  finish(score) {
    if (this.over) return;
    this.over = true; this.score = score; this.wait = 0; this.seat.aimAt = null;
    this.say(this.drill.last?.(score) ?? `Score ${score}`);
    this.later = 2.5;                                // long enough to watch the last one drop
  }

  prop(geometry, color, x, y, z) {
    const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({color, toneMapped: false}));
    m.position.set(x, y, z);
    this.scene?.add(m); this.props.push(m);
    return m;
  }

  dispose() {
    this.seat.aimAt = null;
    for (const m of this.props) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
    this.props.length = 0;
  }
}

// ---------------------------------------------------------------- shooting from spots
// `count` balls, `per` at each spot in turn; worth(made, event, ball number) is what one is good for
function spots(p, name, at, per, count, worth, result) {
  let n = 0, points = 0;
  const next = () => {
    const [x, z] = at[Math.floor(n / per) % at.length];
    if (n % per === 0) p.stand(x, z);
    p.feed(.5);
    p.say(`${name} ${n + 1}/${count}: ${points}`, [x, z]);
  };
  p.rack = true; next();
  return {
    sofar: () => result(points),
    shot(made, d) {
      points += worth(made, d, n);
      if (++n === count) p.finish(result(points)); else next();
    },
  };
}

// drive, score, get back out, against the clock or a number of tries
// a hand seen from behind: palm, four fingers up, thumb toward the other hand (inward: -1 or 1 along z)
function mitt(inward) {
  const box = (h, w, y, z) => new THREE.BoxGeometry(.022, h, w).translate(0, y, z);
  return mergeGeometries([box(.08, .084, 0, 0), ...[-.032, -.011, .011, .032].map(z => box(.068, .018, .075, z)),
    new THREE.BoxGeometry(.022, .062, .022).rotateX(-inward * .7).translate(0, .012, inward * .06)]);
}

// A ghost takes the shot first, just to your right: two hands push a ball up at the hoop and let go of it.
function ghostShot(p) {
  const x = FT_X + .9, z = .65, out = x + .25, low = p.seat.eye - .65, high = p.seat.eye + .05;
  const faint = (geometry, color, opacity) => {
    const m = p.prop(geometry, color, x, low, z);
    Object.assign(m.material, {transparent: true, opacity, depthWrite: false});
    return m;
  };
  const fly = (m, u) => m.position.set(out + (HX - out) * u, high + (RIM_Y - high) * u + 4.4 * u * (1 - u), z * (1 - u));
  const dot = (r, color, opacity) => faint(new THREE.SphereGeometry(r, 16, 12), color, opacity);
  const ball = dot(BR, '#ff9d2e', .65), hands = [faint(mitt(-1), '#bff2ff', .6), faint(mitt(1), '#bff2ff', .6)];
  const arc = Array.from({length: 9}, (_, i) => dot(.022, '#ffe08a', .75));
  for (let i = 0; i < arc.length; i++) fly(arc[i], (i + 1) / 10);
  return (t, on) => {
    const k = t % 2.4, s = clamp((k - .2) / .7, 0, 1), push = s * s * (3 - 2 * s), hx = x + (out - x) * push, hy = low + (high - low) * push;
    const flick = clamp((k - .8) / .2, 0, 1) * 1.1;                  // the wrists tip forward as the ball leaves
    for (let i = 0; i < 2; i++) { const h = hands[i]; h.position.set(hx - BR, hy - .05, z + (i ? -.09 : .09)); h.rotation.z = -flick; h.visible = on; }
    if (k < .9) ball.position.set(hx, hy, z); else fly(ball, Math.min(1, k - .9));
    ball.visible = on && k < 1.9;
    for (const m of arc) m.visible = on;
  };
}

function attack(p, name, {counts, tries = 1e9, time = 1e9, ordinary, excellent}) {
  let good = 0, clear = true, left = time, n = 0;
  p.rack = true; p.stand(HX - 6, 2.2); p.give(); p.say(`${name}: drive to the hoop`);
  return {
    sofar: () => grade(good, ordinary, excellent),
    step(dt) {
      if ((left -= dt) <= 0) return p.finish(grade(good, ordinary, excellent));
      if (!clear && rimDist(p.me) > 4) { clear = true; p.say(`${name}: ${good}. Go!`); }
    },
    shot(made) {
      if (made && clear && counts()) good++;
      clear = false;
      if (++n === tries) return p.finish(grade(good, ordinary, excellent));
      p.feed(.4);
      p.say(`${name}: ${good}. Back past the 3-point line`, [HX - ARC, 0]);
    },
  };
}

// keeps the helper between you and the basket, with a hand up when you rise
function guard(p, o) {
  const {M, me} = p, dx = HX - me.x, dz = -me.z, d = Math.hypot(dx, dz) || 1, gap = Math.min(d, .95);
  M.coach[o.team].go(o, me.x + dx / d * gap, me.z + dz / d * gap, {r: .12, sprint: dist(o, me) > 2.5, face: facing(o.x, o.z, me.x, me.z)});
  if (M.ball.holder === me && M.ball.s.y > p.seat.eyes(tmp).y && dist(o, me) < 2) o.hup = .2;
}
const tmp = new THREE.Vector3();
const contest = (p, o) => p.seat.on('jump', () => { if (!p.over && dist(o, p.me) < 1.8) o.leap('contest', {face: facing(o.x, o.z, p.me.x, p.me.z)}); });

// the helper brings it at your basket: dribble, then a jumper or a layup
function attacker(p, o) {
  const {M} = p, hx = -HX;
  let t = 0, when = 0, side = 0, turn = 0;
  return {
    start(x, z, wait) {
      o.clear(); o.stun = 0; o.place(x, z, facing(x, z, hx, 0));
      M.ball.holder = o; M.flt = null; o.dr.live = false; o.dr.dead = false;
      t = 0; when = wait; side = z; turn = 0;
    },
    step(dt, drive = true) {
      if (M.ball.holder !== o || o.act) return;
      t += dt;
      o.dr.dead = false;
      if (!o.dr.live && drive && t > .4) { o.dr.live = true; o.hand = 1; o.dr.ph = .05; }
      if ((turn -= dt) <= 0) {
        turn = rand(.8, 1.6); side = side > 0 ? rand(-2.8, -.8) : rand(.8, 2.8);
        if (o.dr.live) o.move(Math.random() < .7 ? 'cross' : 'hesi');
      }
      const d = Math.hypot(hx - o.x, o.z);
      if (when && (t > when || d < 2 && t > 1)) {
        if (d < 2.6) o.layup({}); else o.shoot({});
        return;
      }
      const x = drive ? Math.max(hx + 1.6, o.x - 1.2) : o.x;
      M.coach[o.team].go(o, x, drive ? side : o.z, {r: .2, face: facing(o.x, o.z, hx, 0)});
    },
  };
}

// ---------------------------------------------------------------- the drills
const DRILL = {
  free(p) {
    let run = 0;
    const tips = ['', 'Squeeze to call the ball back. Swing open hands to dribble & cross over', 'To shoot: squeeze to gather, push UP at the rim and release at the top'];
    p.rack = true;
    p.say(`Shoot from anywhere\n${p.seat.howToShoot}`);
    return {
      step: dt => p.base(dt),
      shot(made) {
        run = made ? run + 1 : 0;
        p.say(`${p.made} of ${p.tries}${run > 2 ? `, ${run} in a row` : ''}${tips[p.tries] ? `\n${tips[p.tries]}` : ''}`);
      },
    };
  },

  // twenty-five from the arc, the last ball of each rack counts double: 30 possible
  spot3: p => spots(p, 'Threes', [[HX - 1.1, -7.1], [HX - 5.3, -5.3], [HX - 7.5, 0], [HX - 5.3, 5.3], [HX - 1.1, 7.1]], 5, 25,
    (made, d, n) => made && d.val >= 3 ? n % 5 === 4 ? 2 : 1 : 0, x => grade(x, 9, 22)),

  mid: p => spots(p, 'Closer shots', [[FT_X - .1, -KEY], [FT_X - .1, KEY]], 5, 10,
    made => made && rimDist(p.from) > 3 && rimDist(p.from) < ARC ? 1 : 0, x => grade(x, 4, 8)),

  ft: p => spots(p, 'Free throws', [[FT_X - .2, 0]], 10, 10,
    made => made && p.from.x < FT_X + .15 ? 1 : 0, x => grade(x, 5, 9)),

  finish: p => attack(p, 'At the hoop', {time: 45, counts: () => p.dunked || rimDist(p.from) < 2.6, ordinary: 4, excellent: 8}),

  dunk: p => attack(p, 'Dunks', {tries: 5, counts: () => p.dunked, ordinary: 2, excellent: 5}),

  // five cones out and back, the ball alive the whole way
  handles(p) {
    const at = [0, 1, 2, 3, 4].map(i => HX - 9 + 1.6 * i), gates = [0, 1, 2, 3, 4, 3, 2, 1, 0];
    for (const x of at) p.prop(new THREE.ConeGeometry(.13, .45, 12), 0xff7a1a, x, .225, 0);
    let k = 0, t = 0, live = 0;
    const side = () => k % 2 ? -1 : 1, show = () => p.say(`Cone ${k + 1}/${gates.length}`, [at[gates[k]], side() * .9]);
    p.rack = true; p.stand(at[0] - 1.6, 0); p.give(); show();
    return {
      sofar: () => Math.round(30 * k / gates.length),
      step(dt) {
        live = p.seat.hands.state === 'dribble' ? .8 : live - dt;
        if (k) t += dt;
        if (t > 30) return p.finish(Math.round(30 * k / gates.length));
        if (!p.wait && p.M.ball.holder !== p.me && p.M.flt?.t > .8) p.give();
        if (live <= 0 || Math.abs(p.me.x - at[gates[k]]) > .55 || p.me.z * side() < .3) return;
        if (++k === gates.length) return p.finish(grade(30 - t, 16, 22));     // 14 s is ordinary, 8 s excellent
        show();
      },
    };
  },

  // ten passes through lit rings, behind and beside you
  pass(p) {
    const x = FT_X - 1, where = [[-4.5, 0], [-3.5, 3.2], [-3.5, -3.2], [-.5, 4.6], [-.5, -4.6]];
    p.rack = false; p.stand(x, 0, 0, 0); p.give();
    const ring = p.prop(new THREE.TorusGeometry(.4, .035, 8, 36), 0x5dffa0, 0, 1.35, 0), aim = {x: 0, y: 1.35, z: 0, vx: 0, vz: 0};
    let n = 0, hits = 0, best = 9, flying = 0, last = -1;
    const next = () => {
      let i = Math.floor(Math.random() * where.length);
      if (i === last) i = (i + 1) % where.length;
      last = i; aim.x = x + where[i][0]; aim.z = where[i][1];
      ring.position.set(aim.x, aim.y, aim.z); ring.lookAt(x, aim.y, 0);
      p.seat.aimAt = [aim]; best = 9; flying = 0;
      p.say(`Pass ${n + 1}/10: ${hits} on target`);
    };
    next();
    return {
      sofar: () => grade(hits, 5, 9),
      step(dt) {
        if (p.wait) return;
        const b = p.M.ball, s = b.s;
        if (b.holder === p.me) { flying = 0; return; }
        flying += dt;
        best = Math.min(best, Math.hypot(s.x - aim.x, s.y - aim.y, s.z - aim.z));
        if (best > .4 && flying < 1.4 && !p.M.flt?.floor) return;
        if (best <= .4) hits++;
        if (++n === 10) return p.finish(grade(hits, 5, 9));
        p.feed(.6); next();
      },
    };
  },

  // thirty seconds in front of a ball handler; every clean poke is a bonus
  lockdown(p) {
    const o = p.foe(), a = attacker(p, o), hx = -HX;
    let t = 0, good = 0, pokes = 0, back = 0;
    p.stand(hx + 4.6, 0, 0, 0); a.start(hx + 6.8, 0, 0); p.say('Stay in front. Tap the ball away');
    return {
      step(dt) {
        t += dt;
        const dx = p.me.x - o.x, dz = p.me.z - o.z, d = Math.hypot(dx, dz) || 1, ux = hx - o.x, uz = -o.z, u = Math.hypot(ux, uz) || 1;
        if (d < 1.7 && (dx * ux + dz * uz) / (d * u) > .75) good += dt;       // close, and on his line to the rim
        if (back && (back -= dt) <= 0) { back = 0; a.start(hx + 6.8, rand(-1, 1), 0); }
        else if (o.x < hx + 3.2) a.start(hx + 6.8, o.z, 0);
        else if (!back && p.M.ball.holder !== o && p.M.flt?.t > 1.5) back = .1;
        a.step(dt);
        if (t >= 30) p.finish(grade(100 * good / t + 8 * pokes, 55, 100));
      },
      hear(e, d) { if (e === 'steal' && d.o === p.me) { pokes++; back = 1.2; p.say(`Got it! ${pokes}`); } },
    };
  },

  // how high above your own standing reach can you take the ball
  vertical(p) {
    const {M, me, seat} = p, x = HX - 4, rise = lerp(.28, .75, clamp(me.r.vrt / 99, 0, 1));
    let reach = 0, measure = 3, level = 0, misses = 0, best = 0, hung = false, rest = 0, grabbed = false, t = 0;
    const height = () => reach + .1 + .08 * level;
    p.stand(x, 0); M.ball.holder = null; M.flt = null; p.say('Stand tall and reach up as high as you can');
    const hang = () => {
      const s = M.ball.s, h = me.fwd;
      s.x = x + h[0] * .4; s.y = height(); s.z = h[1] * .4; s.vx = s.vy = s.vz = s.wx = s.wy = s.wz = 0;
    };
    seat.on('land', () => {
      if (p.over || !hung) return;
      if (grabbed) { grabbed = false; return; }
      if (++misses === 2) p.finish(best ? grade((best - reach) / rise, .55, .95) : 0);
      else p.say('So close. One more try');
    });
    return {
      step(dt) {
        t += dt;
        if (measure > 0) {
          seat.hands.reset(); M.ball.holder = null; M.flt = null;
          for (const h of seat.tracker.hand) if (h.on) reach = Math.max(reach, h.p.y);
          const s = M.ball.s; s.x = x - 2; s.y = .12; s.z = 3; s.vx = s.vy = s.vz = 0;
          if ((measure -= dt) <= 0) { reach ||= seat.eye * 1.3; hung = true; hang(); p.say('Jump and grab it'); }
          return;
        }
        if (t > 90) return p.finish(best ? grade((best - reach) / rise, .55, .95) : 0);
        if (hung) {
          if (M.ball.holder === me) {
            best = height(); level++; misses = 0; hung = false; grabbed = seat.jumpY > .02; rest = 1;
            p.say(`Got it: ${Math.round((best - reach) * 100)} cm over your reach`);
          } else if (!seat.hands.holding) { M.flt = null; hang(); }
        } else if (seat.jumpY < .02 && (rest -= dt) <= 0) {
          seat.hands.reset(); M.ball.holder = null; seat.had = false; hung = true; hang();
        }
      },
    };
  },

  // eight possessions on the block with a man on your back
  post(p) {
    const o = p.foe(), block = [HX - 2.6, 2.6];
    let n = 0, good = 0, lost = 0;
    const next = () => {
      p.stand(block[0], block[1], 0, block[1]);
      o.clear(); o.stun = 0; o.place(HX - 1.7, 2, facing(HX - 1.7, 2, ...block));
      p.feed(.5); p.say(`Try ${n + 1} of 8: ${good} scored`, block);
    };
    p.rack = false; contest(p, o); next();
    const end = made => { if (made) good++; lost = 0; if (++n === 8) p.finish(grade(good, 3, 6)); else next(); };
    return {
      sofar: () => grade(good, 3, 6),
      step(dt) {
        guard(p, o);
        if (p.wait || p.pending || p.M.ball.holder === p.me) { lost = 0; return; }
        if ((lost += dt) > 2) end(false);
      },
      shot: end,
    };
  },

  // your ball, then theirs, first to five
  onevone(p) {
    const o = p.foe(), a = attacker(p, o), {M, me} = p;
    let mine = 0, theirs = 0, my = true, lost = 0, their = null, pause = 0;
    const next = () => {
      lost = 0; their = null; p.pending = null; pause = 0;
      const score = `You ${mine}, ${o.p.last} ${theirs}`;
      if (my) {
        p.stand(HX - 7.5, 0); o.clear(); o.stun = 0; o.place(HX - 6, 0, -PI / 2); p.feed(.5); p.say(`${score}. Your ball`);
      } else {
        p.stand(-HX + 5, 0, 0, 0); a.start(-HX + 7, 0, rand(2.2, 4.5)); p.wait = 0; p.say(`${score}. Stop them`);
      }
    };
    const end = (who) => {
      if (who === 'me') mine++; else if (who === 'them') theirs++;
      if (mine === 5 || theirs === 5) return p.finish(clamp(50 + 10 * (mine - theirs), 0, 100));
      my = !my; pause = 1.4; p.wait = 0;
    };
    p.rack = false; contest(p, o); next();
    return {
      sofar: () => mine + theirs ? clamp(50 + 10 * (mine - theirs), 0, 100) : 0,
      step(dt) {
        if (pause) { if ((pause -= dt) <= 0) next(); return; }
        const f = M.flt;
        if (my) {
          guard(p, o);
          if (!p.wait && !p.pending && M.ball.holder !== me && (lost += dt) > 2) end();
          return;
        }
        a.step(dt);
        if (their && (their.floor || their.missed || f !== their)) return end();
        if (!their && !o.act && M.ball.holder !== o && (lost += dt) > 2) end();
      },
      shot(made) { if (my && !pause) end(made ? 'me' : null); },
      hear(e, d) {
        if (pause) return;
        if ((e === 'shot' && d.by === o) || (e === 'dunk' && d.h === o)) their = M.flt;
        else if (e === 'score' && their && d.f === their) end('them');
      },
    };
  },

  // eight catch-and-shoots from the wing while you start in the paint: graded on the contest they felt
  closeout(p) {
    const o = p.foe(), a = attacker(p, o), {M} = p, hx = -HX;
    let n = 0, sum = 0, pause = 0, shot = null;
    const next = () => {
      const z = n % 2 ? -5.2 : 5.2;
      p.stand(hx + 2, 0, hx + 5.3, z); a.start(hx + 5.3, z, rand(1.2, 2.2)); shot = null; pause = 0;
      p.say(`Shot ${n + 1} of 8: rush them, hand up`);
    };
    next();
    return {
      step(dt) {
        if (pause) { if ((pause -= dt) <= 0) next(); return; }
        a.step(dt, false);
        if (!shot || !(shot.floor || shot.missed || M.flt !== shot || shot.done)) return;
        if (++n === 8) p.finish(grade(sum / 8, .2, .45)); else pause = .8;
      },
      hear(e, d) { if (e === 'shot' && d.by === o) { shot = M.flt; const c = M.contest(o).c; sum += c; p.say(`You bothered that shot ${Math.round(c * 100)}%`); } },
    };
  },

  // ten misses off the iron: take each one before it lands
  rebound(p) {
    const {M, me} = p;
    let n = 0, got = 0, pause = 1.2, f = null;
    p.stand(HX - 1.8, 1); M.ball.holder = null; M.flt = null; p.say('Watch the hoop, grab the miss');
    const launch = () => {
      p.seat.hands.reset();
      const s = M.ball.s, T = rand(1, 1.3);
      s.x = HX - 6; s.y = 2.2; s.z = rand(-4, 4);
      M.ball.holder = null;
      M.ball.free([(HX + rand(-.3, .1) - s.x) / T, (RIM_Y + .2 - s.y) / T + G * T / 2, (rand(-.3, .3) - s.z) / T], 0);
      f = M.flt = {type: 'loose', t: 0, by: me, reb: true};
    };
    return {
      step(dt) {
        if (pause) { if ((pause -= dt) <= 0) { pause = 0; launch(); } return; }
        const have = M.ball.holder === me;
        if (!have && !f.floor && f.t < 4) return;
        if (have) got++;
        if (++n === 10) return p.finish(grade(got, 4, 8));
        pause = 1.2; p.say(`${got} of ${n}`);
      },
    };
  },

  // thirty free throws at most: the hands keep what they learn. Then one more to try it, if you want one
  calibrate(p) {
    const c = p.seat.listen(), how = p.seat.howToShoot, ghost = ghostShot(p);
    let seen = -1, counted = c.n, missed = false, t = 0, learnt = false, left = 12, tried = null;
    p.rack = true; p.stand(FT_X - .2, 0); p.give();
    return {
      sofar: () => learnt ? 100 : Math.min(99, Math.round(100 * c.n / c.need)),     // 100 only ever means learnt
      last: score => score === 100 ? 'Got your shot. It is saved' : 'Not learnt yet. Good throws are saved',
      // it takes 8 to 12 good throws, so no total is promised
      step(dt) {
        if (!learnt) {
          if (c.n !== seen) { seen = c.n; missed = false; p.seat.remember(c); p.say(!c.n ? how : c.n < c.need ? `Got it! About ${c.need - c.n} to go` : 'Nearly there. Same again'); }
          learnt = p.seat.hands.calib !== c;
          if (learnt) {
            const card = p.seat.app.ui?.world?.card;    // it marks the last throw by the old setting: a lie beside this
            if (card) card.left = 0;
            ghost(0, false); p.say('Got your shot! Try one now');
          }
        }
        if (!learnt) ghost(t += dt, c.n < 2 || missed);
        else if (tried ? tried.floor || tried.missed || tried.done || p.M.flt !== tried : (left -= dt) <= 0) return p.finish(100);
        if (!p.pending && !p.wait && p.M.ball.holder !== p.me && p.M.flt?.t > .9) p.give();
      },
      hear(e, d) { if (learnt && e === 'shot' && d.by === p.me) tried = p.M.flt; },
      shot() {
        if (!learnt && c.n === counted) { missed = true; p.say(`Didn't count. ${how}`); }
        counted = c.n; p.feed(.5);
      },
    };
  },

  scrimmage(p) {
    const {M, me} = p, t = me.team;
    p.say('First to eleven');
    return {
      hear(e) {
        if (e !== 'score') return;
        const mine = M.score[t], theirs = M.score[1 - t];
        if (mine >= 11 || theirs >= 11) p.finish(clamp(Math.round(50 + 50 * (mine - theirs) / 11), 0, 100));
      },
    };
  },
};
DRILL.twos = DRILL.threes = DRILL.fours = DRILL.scrimmage;

// ---------------------------------------------------------------- the app mode: app.go('practice', {drill, onDone})
export function usePractice(app) {
  let run = null;
  app.modes.practice = {
    async enter(app, {drill = 'free', onDone, custom, pick} = {}) {
      // your career player if you have one, so his legs and his shot are the ones being trained
      const saved = app.save?.data, mine = custom ?? saved?.careers?.[saved.slot]?.player ?? undefined;
      const play = await app.startMatch({
        home: 0, away: 7, custom: mine,
        pick: pick ?? {team: 0, index: Math.max(0, POS.indexOf(mine?.pos))},
        sliders: saved?.settings.sliders || saved?.settings.preset || 'pro',
        rules: {qmin: 12, fatigue: false, subs: false}, skipIntro: true,
      });
      if (!play.user) return app.ui?.toast('Practice needs a player');
      run = play.drill = new Practice(play.M, play.user, drill, {done: onDone, say: text => play.say(text), scene: app.scene});
      play.resub = true;                             // everyone else takes a seat
    },
    exit() { run?.dispose(); run = null; },
  };
}
