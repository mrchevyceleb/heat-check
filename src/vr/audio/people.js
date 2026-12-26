// People who talk: players on the floor, the bench, the referee and the announcer.
import { W } from '../../court.js';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const chance = p => Math.random() < p;
const hash = s => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
const digits = n => n < 20 ? [`n${n}`] : [`t${n / 10 | 0}0`, ...n % 10 ? [`n${n % 10}`] : []];
const number = n => ['number', ...digits(n)];
const VIOLATION = [[/SHOT CLOCK/, 'shotclock'], [/8/, 'eight'], [/BACKCOURT/, 'backcourt'], [/TRAVEL/, 'travel'], [/DOUBLE/, 'double'], [/GOAL/, 'goaltend']];
const QUARTER = ['endq1', 'half', 'endq3'];

export class People {
  constructor(au) { this.au = au; this.at = [0, 0, 0]; this.reset(null); }

  reset(play) {
    this.play = play; this.calls = []; this.quiet = new Map(); this.helped = [null, null];
    this.annFree = 0; this.coachNext = 0; this.chatter = 2; this.chanting = false; this.chantCall = 0;
  }

  get M() { return this.play?.M; }
  get gym() { return this.au.crowd.room === 'gym'; }
  get me() { return this.play?.user?.cur ?? null; }
  get side() { return this.me?.team ?? 0; }   // whose bench and whose coach the player is with

  // one player's voice at their head. Returns false when they stay quiet.
  call(h, key, { prio = 4, delay = 0, gain = 1 } = {}) {
    const au = this.au;
    if (!h || h === this.me || !au.ready()) return false;
    const now = au.ctx.currentTime;
    this.calls = this.calls.filter(t => t > now);
    if (this.calls.length >= (prio >= 5 ? 3 : 2) || (this.quiet.get(h) ?? 0) > now) return false;
    const n = hash(h.p.name), at = this.at;
    at[0] = h.x; at[1] = h.y + 1.68 * h.sc; at[2] = h.z;
    const v = au.shot(`p${1 + n % 4}.${key}`, 'voice', { at, gain: .95 * gain, rate: 1 + ((n >>> 3) % 9 - 4) * .012 + rand(-.012, .012), prio, ref: 2.6, wet: .16, delay });
    if (!v) return false;
    this.calls.push(v.end);
    this.quiet.set(h, v.end + rand(1.2, 2.5));
    return true;
  }

  coach(key, team = this.side, delay = 0, force = false) {
    const au = this.au;
    if (!au.ready() || !this.M) return;
    const now = au.ctx.currentTime;
    if (!force && now < this.coachNext) return;
    this.coachNext = now + rand(5, 11);
    const at = this.at;
    at[0] = (team ? -1 : 1) * 4.6; at[1] = 1.65; at[2] = W + 1.3;
    au.shot(`coach.${key}`, 'voice', { at, gain: team === this.side ? 1 : .7, rate: (team ? .93 : 1) * rand(.98, 1.03), prio: 5, ref: 3.5, wet: .2, delay });
  }

  bench(set, team, gain = .7, delay = 0) {
    if (this.gym) return;
    const at = this.at;
    at[0] = (team ? -1 : 1) * rand(6, 10); at[1] = 1.2; at[2] = W + 2.2;
    this.au.shot(set, 'voice', { at, gain, rate: rand(.95, 1.06), prio: 3, ref: 4, wet: .22, delay });
  }

  // referee lines in a row, after the whistle
  ref(keys, delay = .45) {
    const au = this.au;
    if (!au.ready()) return;
    const h = this.play?.refs?.[1], at = this.at;
    for (const key of keys) {
      const take = au.bank.take(`ref.${key}`);
      if (!take) continue;
      at[0] = h?.x ?? 0; at[1] = 1.7; at[2] = h?.z ?? W;
      au.voice(take, 'voice', { at, gain: 1, rate: rand(.98, 1.02), prio: 8, ref: 4, wet: .24, delay });
      delay += take.d + .2;
    }
  }

  // the PA: a sentence built from parts, one after another
  announce(keys, { prio = 3, gain = .72, delay = .15 } = {}) {
    const au = this.au;
    if (!au.ready() || this.gym) return;
    const now = au.ctx.currentTime;
    if (this.annFree - now > 3 && prio < 6) return;
    let t = Math.max(now + delay, this.annFree);
    for (const key of keys) {
      const take = au.bank.take(`ann.${key}`);
      if (!take) continue;
      au.voice(take, 'ann', { gain, prio: Math.max(prio, 6), delay: t - now });
      t += take.d - .04;
    }
    this.annFree = t + .35;
  }

  intro() {
    const T = this.play.T;
    this.announce(['visitors', T[1].id], { prio: 8, gain: .65 });
    this.announce(['home', T[0].id], { prio: 8, gain: .85 });
  }

  guardOf(h) {   // coach.manOf answers the other way round: whom a defender is guarding
    const coach = this.M.coach[1 - h.team];
    return this.M.on[1 - h.team].find(d => coach.manOf(d) === h) ?? null;
  }

  // ---------------------------------------------------------------- the match tells us what happened
  event(e, d) {
    const M = this.M, me = this.me, mine = this.side;
    if (!M) return;
    const crowd = this.au.crowd;
    switch (e) {
      case 'tip': this.ref(['jumpball'], .2); break;
      case 'shot': {
        crowd.air = 2; crowd.shooter = d.by.team;
        if (d.ft) { if (d.by.team === 1 && !this.gym) crowd.stands('heckle', .5, 3, rand(0, .2)); break; }   // the home stands let the visitor hear it
        const man = this.guardOf(d.by);
        if (man && chance(.65)) this.call(man, 'shot', { prio: 5 });
        if (chance(.35)) this.call(pick(M.on[1 - d.by.team].filter(h => h !== man)), 'boxout', { delay: .45 });
        break;
      }
      case 'screen': {
        const def = this.guardOf(d.H), sd = this.guardOf(d.S);
        if (!def || !sd) break;
        const right = -(d.S.x - def.x) * Math.cos(def.yaw) + (d.S.z - def.z) * Math.sin(def.yaw);
        this.call(sd, right > 0 ? 'screenR' : 'screenL', { prio: def === me ? 7 : 4 });
        break;
      }
      case 'score': {
        crowd.air = 0;
        if (d.f?.ft) break;
        const home = d.t === 0, big = d.val === 3 || d.f?.kind === 'dunk';
        if (d.h && chance(home ? .7 : .35)) this.announce([...d.f?.kind === 'dunk' ? ['slam'] : [], ...number(d.h.p.num), ...home ? [d.val === 3 ? pick(['forthree', 'downtown']) : 'two'] : []], { gain: home ? .76 : .54, delay: .9 });
        if (big) this.bench('yeah', d.t, .75, .15);
        if (d.t === mine) this.coach(d.ast && d.ast === me ? 'nicepass' : 'thatsit', mine, 1.1);
        else if (chance(.4)) this.coach(pick(['talk', 'lockin']), mine, 1);
        break;
      }
      case 'miss':
        crowd.air = 0;
        if (d.by.team !== mine) { if (chance(.35)) this.coach('boxout', mine, .2); }
        else if (d.grade === 'PERFECT' || d.c < .25) this.coach('goodlook', mine, .7);
        break;
      case 'rebound': crowd.air = 0; if (chance(.3)) this.call(d.h, 'gotball'); break;
      case 'poss': {
        const offence = d.t === mine;
        if (chance(.45)) this.coach(pick(offence ? ['push', 'run', 'time', 'hands'] : ['back', 'feet', 'talk', 'lockin']), mine, .4);
        break;
      }
      case 'foul': {
        const charge = d.charge, shots = d.n ? [['one', 'two', 'three'][d.n - 1]] : [];
        this.ref([charge ? 'charge' : d.shot ? 'shooting' : pick(['foul', 'blocking']), ...shots]);
        if (chance(.6)) this.announce(['foulon', ...number(d.by.p.num)], { delay: 2 });
        if (d.and1) this.call(d.on, 'andone', { prio: 6, delay: .25 });
        break;
      }
      case 'violation': this.ref([VIOLATION.find(v => v[0].test(d.k))?.[1] ?? 'foul']); break;
      case 'oob': this.ref(['oob']); break;
      case 'timeout': this.ref(['timeout']); this.announce(['timeout', this.play.T[d.t].id], { prio: 6, delay: 1.4 }); this.coach('bringin', mine, 2.6, true); break;
      case 'sub': this.announce(['checkin', ...number(d.in.p.num)], { prio: 2 }); break;
      case 'block': this.bench('wow', d.o.team, .8, .1); break;
      case 'dunk': this.bench('wow', 1 - d.h.team, .6, .1); this.bench('yeah', d.h.team, .9, .25); break;
      case 'steal': if (chance(.4)) this.call(d.o, 'letsgo', { delay: .3 }); break;
      case 'heat': this.announce(['noise'], { prio: 5, delay: .8 }); break;
      case 'takeoff': this.call(this.guardOf(d), 'help', { prio: 5 }); break;
      case 'quarter': this.announce([QUARTER[d.q - 1] ?? 'ot'], { prio: 8, delay: 1 }); break;
      case 'over': this.announce(['final', this.play.T[M.score[0] > M.score[1] ? 0 : 1].id], { prio: 9, gain: 1, delay: 1.2 }); break;
    }
  }

  // ---------------------------------------------------------------- what has to be watched for
  frame(dt) {
    const M = this.M;
    if (!M || M.phase !== 'live') return;
    const me = this.me, mine = this.side;

    // help arriving: the helper says they have it, the beaten one asks
    for (let t = 0; t < 2; t++) {
      const help = M.coach[t].helper?.h ?? null;
      if (help === this.helped[t]) continue;
      this.helped[t] = help;
      if (!help) continue;
      const handler = M.ball.holder;
      if (chance(.5)) this.call(help, 'gothelp', { prio: 5 });
      else if (handler) this.call(this.guardOf(handler), 'help', { prio: 5 });
    }

    // team-mates asking for it
    const holder = M.ball.holder;
    if (holder && holder.team === mine && (this.chatter -= dt) <= 0) {
      this.chatter = holder === me ? rand(1.3, 2.6) : rand(2, 4);
      let best = null, room = 1.6;
      for (const h of M.on[mine]) {
        if (h === holder || h === me) continue;
        let gap = 9;
        for (const o of M.on[1 - mine]) gap = Math.min(gap, Math.hypot(o.x - h.x, o.z - h.z));
        if (gap > room) { room = gap * rand(.8, 1.2); best = h; }
      }
      if (best) this.call(best, pick(['ball', 'here', 'open', 'open', 'swing']), { prio: holder === me ? 6 : 3 });
    }

    // the PA leads the defence chant
    const chant = this.au.crowd.chanting;
    if (chant && !this.chanting && this.au.ctx.currentTime > this.chantCall && chance(.4)) {
      this.chantCall = this.au.ctx.currentTime + 30;
      this.announce(['defense'], { prio: 4, gain: .7 });
    }
    this.chanting = chant;
  }
}
