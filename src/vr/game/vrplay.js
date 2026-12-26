// A match seen from inside it. Play supplies the whole game (athletes, officials, bench, events, highlight memory);
// this swaps the screen parts: no camera ever moves the head, replays go to the jumbotron, results go to the caller.
import * as THREE from 'three';
import {Play, footAt} from '../../play.js';
import {qName} from '../../hud.js';
import {TEAMS} from '../../league.js';
import {L, W} from '../../court.js';
import {clamp, lerp} from '../../math.js';
import {toScreen} from '../render/stage.js';
import {PhysBall} from '../phys/ball.js';
import {FirstBody} from '../body/body.js';
import {benchSit} from '../body/bench.js';

const NOOP = () => {};
const STILL = { mode: 0, fw: [0, 0, 1], shot: null, kick: NOOP, play: NOOP, snap: NOOP, update: NOOP };
const teamIndex = x => typeof x === 'string' ? TEAMS.findIndex(t => t.id === x) : x;
const DIFFS = { rookie: 'rookie', pro: 'pro', allstar: 'allstar', superstar: 'allstar', legend: 'legend', sim: 'pro' };
const look = new THREE.Vector3(), eyes = [0, 1.7, 0], rim = [0, 0], board = [0, 0];
const at = new THREE.Vector3(), turn = new THREE.Quaternion(), seen = new THREE.Frustum(), clip = new THREE.Matrix4();   // the jumbotron camera's scratch

// The last match's bodies: home, away and officials. Painting them is most of a load, so a side that comes back
// unchanged (a rematch, your own team again) keeps its own. A side goes as a whole: its shorts are one texture.
const kept = [];

// the flat game talks to its App; this is that App as far as Play cares
function flatApp(vr) {
  const pulse = (lo, hi, ms) => { for (const i of [0, 1]) vr.tracker?.hand[i].pulse(Math.max(lo, hi), ms); };
  return {
    stage: vr.stage, core: vr.core, audio: vr.audio, W: 1, H: 1,
    get ev() { return vr.clips; }, set ev(v) { vr.clips = v; },
    set: { cam: 0, meter: 1, assist: true, replay: true, tips: false },
    input: { kind: 'pad', rumble: pulse, flush: NOOP, hit: () => false },
    ui: { pause: NOOP, close: NOOP, box: NOOP }, wipe: NOOP, save: NOOP,
  };
}

function hudFor(play) {
  return {
    show: NOOP, size: NOOP, lower: NOOP, lowerOff: NOOP, lineup: NOOP, tip: NOOP, update: NOOP, world: NOOP, destroy: NOOP,
    skip: { hidden: true, innerHTML: '' }, rp: { hidden: true }, tipE: { classList: { add: NOOP, remove: NOOP } },
    big: title => play.banner(title),
    toast: (text, ms) => play.pick && play.vr.ui?.toast(text.replace(/<[^>]+>/g, ''), ms),
    release: d => play.send('release', d),
  };
}

// Hollinger game score per 36 minutes, on a school scale
function grade(b) {
  if (!b || b.sec < 30) return null;
  const gs = b.pts + .4 * b.fgm - .7 * b.fga - .4 * (b.fta - b.ftm) + .7 * b.oreb + .3 * (b.reb - b.oreb) + b.stl + .7 * b.ast + .7 * b.blk - .4 * b.pf - b.to;
  const per = gs * 2160 / Math.max(b.sec, 240);
  return per >= 22 ? 'A+' : per >= 17 ? 'A' : per >= 12 ? 'B' : per >= 7 ? 'C' : per >= 2 ? 'D' : 'F';
}

export class VRMatch extends Play {
  constructor(vr, o) {
    super(flatApp(vr), { home: teamIndex(o.home), away: teamIndex(o.away), user: -1, qlen: (o.rules?.qmin ?? 3) * 60, diff: DIFFS[o.tuning?.diff ?? o.sliders?.diff] ?? 'pro', fouls: o.rules?.fouls, fatigue: o.rules?.fatigue, rules: o.rules, match: { ball: new PhysBall(), ...(o.size && { size: o.size }) }, skipIntro: o.skipIntro });
    this.vr = vr; this.opts = o; this.subs = {}; this.counts = {}; this.idle = 'HEAT CHECK'; this.msg = this.idle; this.msgT = 0;
    this.pick = o.pick ? { team: o.pick.team, index: o.pick.index } : null;
    if (o.teams) this.T = o.teams;            // meta's configs arrive with the player already in his five
    else if (this.pick) this.seatPlayer(o.custom);
  }

  // puts the picked (or created) player into the starting five
  seatPlayer(custom) {
    const { team, index } = this.pick, T = this.T[team], players = T.players.slice(), base = players[index];
    if (custom) players[index] = { ...base, ...custom, last: custom.last ?? custom.name.split(' ').pop(), r: { ...base.r, ...custom.r }, look: { ...base.look, ...custom.look, h: custom.cm ? custom.cm / 200 : base.look.h } };
    if (index > 4) {
      const want = players[index].pos, at = Math.max(0, players.findIndex((p, i) => i < 5 && p.pos === want));
      [players[at], players[index]] = [players[index], players[at]];
      this.pick.index = at;
    }
    this.T[team] = { ...T, players };
  }

  async build(progress = NOOP) {
    for (const side of [0, 1, 2]) {
      const key = side < 2 ? JSON.stringify([this.T[side], this.app.stage.q.jersey]) : '';
      // wear() (somebody joined or left mid-game) leaves a body that is no longer the one the key describes. A side goes
      // as a whole: its bodies share one shorts texture.
      if (kept[side] && (kept[side].key !== key || kept[side].bodies.some(g => g.p !== g.built))) { for (const g of kept[side].bodies) g.dispose(); kept[side] = null; }
      (kept[side] ??= { key, bodies: [] }).next = 0;
    }
    await super.build(progress);
    this.ar.bind(this.M.ball);                // rim, glass and net answer the real ball
    const me = this.user?.cur;
    if (me) me.place(me.x, me.z, me.yaw);     // the tip-off turns players after placing them; your view turns too
    const S = this.S;
    S.scene.remove(this.rmesh);              // a marker under your own feet is no use from inside
    toScreen(S.scene);                       // particle shaders
    this.benchN = 1;
    // Athletes are drawn whether in view or not. One sphere per body lets the renderer skip the unseen ones.
    this.bodies = [...this.M.squad.flat(), ...this.refs];
    for (const h of this.bodies) {
      const sphere = h.sphere = new THREE.Sphere(new THREE.Vector3(), 1.5);
      for (const m of h.gfx.meshes) { m.boundingSphere = sphere; m.frustumCulled = true; }
      h.casts = true;
    }
    this.place();
    // the far bodies' shared mesh comes with the first ranking: have it now, so warm() builds its shader and not the tip-off
    await this.vr.breathe(true);              // ranking is once a frame
    this.bodies[0].gfx.update(this.bodies[0].body);
    this.cast = new Set([S.ball, ...this.bodies.map(h => h.gfx.group)]);   // what moves in the jumbotron picture
    this.feedCam = new THREE.PerspectiveCamera(33, 2.33, .3, 90);   // the jumbotron picture is 2.33 wide
    this.feedCam.position.set(0, 4, W + 5); this.feedCam.lookAt(0, 1, 0);
  }

  step() { return this.vr.breathe(); }

  async athlete(p, team, home, opts) {
    const side = kept[team === this.T[0] && home ? 0 : team === this.T[1] ? 1 : 2];
    const i = side.next++;                  // by roster place: two teammates can share a name and a number
    let g = side.bodies[i];
    if (g) g.reset();
    else {
      g = side.bodies[i] = await this.vr.core.athlete.vr.makeAsync(p, team, home, opts, () => this.step()); g.built = g.p;
      // One upload per piece: left to the far mesh's first paint, every bench jersey goes to the GPU at once.
      for (const t of g.farMaps ?? []) { await this.step(); this.vr.renderer.initTexture(t); }
    }
    return g;
  }
  release() {}                                // kept, see above
  sit(h, dt) { benchSit(this, h, dt); }

  crew() {
    this.dir = STILL; this.hud = hudFor(this); this.user = null;
    const { Seat, HandBall, toTuning, applyToMatch } = this.vr.lanes;
    const p = this.pick && this.T[this.pick.team].players[this.pick.index];
    const tuning = this.opts.tuning ?? (this.opts.sliders && toTuning(this.opts.sliders, p?.r ?? {}));
    if (tuning) applyToMatch(this.M, tuning);
    if (p) {
      const handball = new HandBall(this.vr.tracker, this.M.ball, tuning);
      const me = this.user = new Seat(this.vr, this.M, { ...this.pick, tuning, handball });   // joins match.users itself
      me.on('teleport', () => this.vr.loading || this.vr.stage.blink());   // the loading screen has nothing to hide
      this.body = new FirstBody(this.vr, me.cur.p, { gfx: me.cur.gfx });   // the match's own athlete, not a second body
      me.cur.gfx.head.visible = false;                                     // no eyes, hair or mouth in your own view
    }
  }

  // a referee across the floor (far: what hooper.js calls over 7 m from your eyes) moves on every other frame,
  // with the time for both. Players cannot: their movement is the game.
  refUpd(r, dt) {
    if (r.body.far && (this.fr + (r === this.refs[0])) & 1) { r.owed = (r.owed ?? 0) + dt; return; }
    super.refUpd(r, dt + (r.owed ?? 0));
    r.owed = 0;
  }

  // ---------------------------------------------------------------- events out
  on(type, fn) { (this.subs[type] ||= []).push(fn); }
  send(type, d) { this.tell(this.subs[type], type, d); this.tell(this.subs['*'], type, d); }
  // these are other lanes' listeners: one that throws must not unwind into the match in the middle of a score
  tell(list, type, d) { if (list) for (const f of list) try { f(d, type); } catch (e) { console.error(e); } }
  ev(e, d) {
    if (e !== 'sfx') { this.counts[e] = (this.counts[e] ?? 0) + 1; this.send(e, d); }
    // you are standing at the jump ball: a line saying who won it would only cover the ball
    if (e === 'tipwon') return this.app.audio.crowdHit(this.fav(d.h.team) ? 'med' : 'aww', .7);
    super.ev(e, d);
  }
  banner(text, secs = 3) { this.msg = text; this.msgT = secs; this.jk = ''; }
  cutTo() {}

  // ---------------------------------------------------------------- flow
  startIntro() {
    this.intro = { t: 4 };
    this.vr.audio.playMusic('music_intro', { loop: false, v: .9, fade: .2 });
    this.vr.audio.crowdHit('med', .8);
    this.banner(`${this.T[1].id} AT ${this.T[0].id}`, 4);
  }
  tipOff() {
    if (this.tipped) return;
    this.tipped = true; this.intro = null;
    const M = this.M;
    if (M.half) M.check(M.tipW);                 // a half court has no jump ball: it is checked at the top
    else { M.phase = 'tip'; M.pt = 0; }
    this.vr.audio.stopMusic(1.5);
    this.banner(M.half ? 'CHECK BALL' : 'TIP-OFF', 2);
  }
  timeout(team = this.pick?.team ?? 0) { return this.M.timeout(team); }

  onQuarter(d) {
    const M = this.M, title = d.tie && d.q >= 4 ? 'OVERTIME' : d.q === 2 ? 'HALFTIME' : `END ${qName(d.q).toUpperCase()}`;
    const ui = this.pick && this.vr.ui;      // a game you only watch must not take over your menus
    const go = () => { if (!this.brk) return; this.brk = null; ui?.close(); this.vr.audio.stopMusic(.8); M.nextQ(); this.seats(); };
    this.brk = { t: d.q === 2 ? 14 : 8, go };
    this.banner(title, this.brk.t);
    this.vr.audio.playMusic(d.q === 2 ? 'music_menu' : 'music_hype', { v: .65, off: d.q === 2 ? 20 : 5.4 });
    ui?.open('break', { title, score: [...M.score], box: this.box(), ok: go });
  }

  onOver() {
    const M = this.M, w = M.score[0] > M.score[1] ? 0 : 1;
    this.done = true; M.exc = 1;
    for (const h of M.squad[w]) h.face.feel(h.face.loud ? 'yell' : 'smile', 600, .1);
    for (const h of M.squad[1 - w]) h.face.feel('down', 600, .2, .9);
    this.vr.audio.crowdHit(w === 0 ? 'big' : 'aww', 1);
    this.vr.audio.playMusic('music_intro', { loop: false, v: .8 });
    this.banner(`${this.T[w].id} WIN ${M.score[w]}-${M.score[1 - w]}`, 999);
    this.queueRp = null;
    if (this.best) this.startReplay(this.best, this.best.clip);
    this.end = { t: 8 };
  }

  box() { return [0, 1].map(t => this.M.squad[t].map(h => ({ name: h.p.name, num: h.p.num, pos: h.p.pos, on: this.M.on[t].includes(h), ...h.st }))); }
  result() {
    const box = this.box(), me = this.user ? box[this.pick.team][this.pick.index] : null;
    return { score: [...this.M.score], box, me, grade: grade(me), events: { ...this.counts } };
  }

  // ---------------------------------------------------------------- per frame
  frame(dt) {
    const M = this.M;
    this.fr++;
    if (this.paused || this.held) { this.S.ball.visible = false; this.wear(); return; }   // no ball over the menu; your hands stay yours
    this.vr.head.toArray(eyes); M.eyes = eyes; M.lod = true;      // players glance at you and call for the ball
    if (this.intro && (this.intro.t -= dt) <= 0) this.tipOff();
    if (this.brk && (this.brk.t -= dt) <= 0) this.brk.go();
    if (this.end && (this.end.t -= dt) <= 0) { this.end = null; this.opts.onOver?.(this.result()); if (this.dead) return; }
    const n = dt > 1 / 48 ? 2 : 1;
    for (let i = 0; i < n; i++) this.tickAll(dt / n);
    if (this.resub) { this.resub = false; this.seats(); }
    if (M.phase !== 'pre') this.rec.rec(dt, M.time, M.all, M.ball.s, M.ball.q, this.ar.hoops);
    this.keep();
    this.highlights(dt);
    this.draw(dt);
  }

  draw(dt) {
    this.place();
    if (this.msgT > 0 && (this.msgT -= dt) <= 0) this.jk = '';
    if (this.rp !== this.shown) { this.shown = this.rp; this.jk = ''; }
    this.jmsg = this.msgT > 0 ? this.msg : this.rp ? '' : this.idle;
    super.draw(dt);
    this.wear();
  }

  // your own body, from the headset and your hands; the floor shadows under your feet follow it. The match has
  // already posed its meshes this frame, so yours takes the new pose here (and keeps moving while paused).
  wear() {
    const b = this.body;
    if (!b) return;
    b.update(this.vr.tracker, this.user.hands);
    const mine = this.user.cur, on = this.M.on, i = on[0].indexOf(mine), j = on[1].indexOf(mine);
    mine.gfx.update(mine.body);
    if (i < 0 && j < 0) return;                 // sitting a quarter out: that floor shadow is the substitute's now
    const k = i >= 0 ? i : on[0].length + j, F = this.ar.u.uFeet.value, ix = b.body.rig.ix;
    footAt(F[k * 2], b.body, ix.ball_l); footAt(F[k * 2 + 1], b.body, ix.ball_r);
  }

  // culling spheres follow the bodies; the bench and the officials cast no shadow
  place() {
    for (const h of this.bodies ?? []) {          // not there yet while Play warms up during build
      const s = h.seat, c = h.sphere.center, cast = !s && !h.isRef;
      if (s) c.set(s.x, .8, s.z); else c.set(h.x, h.y + h.sc, h.z);
      if (cast !== h.casts) { h.casts = cast; for (const m of h.gfx.meshes) m.castShadow = cast; }
    }
  }

  present() { this.vr.audio.update(this.M.exc); }

  // ---------------------------------------------------------------- jumbotron replays
  highlights(dt) {
    const M = this.M, q = this.queueRp;
    if (q && !this.rp && M.time >= q.at) {
      if (M.phase === 'inb' || M.phase === 'dead' || M.phase === 'brk') { this.queueRp = null; this.startReplay(q, this.rec.clip(q.t - 2.2, q.t + 1)); }
      else if (M.time > q.at + 1.2) this.queueRp = null;
    }
    const r = this.rp;
    if (!r) return;
    const d = r.t - r.e.t;
    r.t += dt * (d < -1 ? .95 : d < -.45 ? .55 : d < .35 ? .27 : .55);
    if (r.t >= r.to) this.rp = null;
  }

  startReplay(e, src) {
    const at = src.at(e.t), from = Math.max(src.start + .03, e.t - (e.k === 'buzzer' ? 2.6 : 2));
    const k = at && src.len >= 40 ? src.who[at.a].indexOf(e.h) : -1;
    if (k < 0) return;
    this.lastRp = this.M.time;
    const p = src.posAt(at, k);
    this.rp = { src, e, k, t: from, from, to: e.t + .8, sx: Math.sign(p[0]) || 1, sz: Math.sign(p[2]) || 1, around: Math.random() * 6.28 };
    this.send('replay', e);
  }

  // Called after the eyes are drawn. A jumbotron picture is made over two frames, so neither pays for all of it: the
  // set first (camera and hoops), then the players and ball posed as they were at that same moment.
  renderFeed() {
    const r = this.rp;
    if (!r || this.paused || this.held) return;
    const second = r.filmed !== undefined, t = second ? r.filmed : r.t, q = r.src.at(t);
    if (!q) return;
    r.filmed = second ? undefined : t;
    this.ar.jg.visible = false;                          // the screen cannot show itself
    if (second) this.filmPlayers(r, q); else this.filmSet(r, q);
    this.ar.jg.visible = true;
  }

  filmSet(r, q) {
    const H = r.src.hoop, o = q.a * 4, cam = this.feedCam, p = r.src.posAt(q, r.k), b = at, u = (r.filmed - r.from) / (r.to - r.from);
    r.src.ballAt(q, b, turn);
    look.set(lerp(p[0], b.x, .35), lerp(p[1] + 1.25, b.y, .4), lerp(p[2], b.z, .35));
    if (r.e.k === 'dunk' || r.e.k === 'block') cam.position.set(r.sx * (L + .9), 1.2 + u * .5, r.sz * lerp(3.4, 2.2, u));
    else { const a = r.around + u * .7, R = lerp(6.2, 4.8, u); cam.position.set(clamp(look.x + Math.cos(a) * R, -L - 1.5, L + 1.5), 1.3 + .5 * u, clamp(look.z + Math.sin(a) * R, -W - 2, W + 1.6)); }
    cam.lookAt(look);
    for (let i = 0; i < 2; i++) { const h = this.ar.hoops[i]; rim[i] = h.R.rotation.z; board[i] = h.B.position.y; h.R.rotation.z = h.s * H[o + i * 2]; h.B.position.y = H[o + i * 2 + 1] * .5; }
    this.S.feed(cam, this.cast, false);
    for (let i = 0; i < 2; i++) { const h = this.ar.hoops[i]; h.R.rotation.z = rim[i]; h.B.position.y = board[i]; }
  }

  filmPlayers(r, q) {
    const cam = this.feedCam, ball = this.S.ball, who = r.src.who[q.a];
    seen.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (let k = 0; k < who.length; k++) {
      const h = who[k], g = h.gfx, p = r.src.posAt(q, k);
      h.sphere.center.set(p[0], p[1] + h.sc, p[2]);
      if (!(h.inShot = seen.intersectsSphere(h.sphere))) continue;       // posing the rest is wasted work
      r.src.pose(q, k, g.mat); g.update(g); g.face(r.src.face(q, k));
    }
    at.copy(ball.position); turn.copy(ball.quaternion);
    r.src.ballAt(q, ball.position, ball.quaternion);
    // a screen seen from the floor needs one draw a player, with a little more for the one it is about
    for (const h of this.bodies) { h.lod = h.gfx.lod; h.gfx.setLod(h === r.e.h ? 1 : 2); }
    this.S.feed(cam, this.cast, true);
    // the live match goes back at once: a pause skips the draw that would otherwise restore it
    for (const h of who) if (h.inShot) h.gfx.update(h.body);
    for (const h of this.bodies) h.gfx.setLod(h.lod);
    ball.position.copy(at); ball.quaternion.copy(turn);
    this.place();
  }

  // ---------------------------------------------------------------- debug hooks
  endQuarter() { const M = this.M; if (M.phase === 'brk' || M.phase === 'over') return; this.tipOff(); M.clock = 0; M.endQ(); }
  win(team = this.pick?.team ?? 0) { const M = this.M; M.score[team] = Math.max(M.score[team], M.score[1 - team] + 2); M.q = Math.max(M.q, 4); this.endQuarter(); }
  dispose() {
    this.user?.leave(); this.body?.dispose(); super.dispose(); this.msgT = 0;
    this.vr.core.athlete.vr.ctx.batch.clear();   // kept bodies are out of the scene but would stay drawn in the shared far mesh
  }
}
