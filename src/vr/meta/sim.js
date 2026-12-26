// A fast possession-by-possession game, used for every game you do not play. Shot odds are match.js's own;
// pace, turnovers, boards, assists, blocks and fouls are fitted to headless runs of the real engine (engine.mjs).
import { rng, clamp } from '../../math.js';

export const blankLine = () => ({ pts: 0, reb: 0, oreb: 0, ast: 0, stl: 0, blk: 0, to: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0, pf: 0, pm: 0, sec: 0, dnk: 0, grn: 0 });
export const NEUTRAL = { shoot: 1, safe: 1, def: 1, reb: 1, usage: 1, pass: 1 };
const USE = [1.05, 1.1, 1, .95, .9];

export function simGame({ teams, qmin = 4, seed = 1, rules = {}, tuning = null, human = null }) {
  const R = rng(seed), gauss = () => Math.sqrt(-2 * Math.log(R() || 1e-9)) * Math.cos(6.283185307 * R());
  const val3 = rules.val3 || 3, foulRate = rules.fouls === false ? 0 : (tuning ? tuning.foul : 1);
  const subs = rules.subs !== false, tire = rules.fatigue === false ? 0 : (tuning?.rules.stamina ?? 1);
  const box = teams.map(t => t.players.map(p => ({ id: p.id, name: p.name, num: p.num, pos: p.pos, ...blankLine() })));
  const score = [0, 0], quarters = [[], []], events = { rimFg: 0, midFg: 0, deep: 0, clutch: 0, poster: 0, ankle: 0 };
  const sk = human ? { ...NEUTRAL, ...human.skill } : null, help = tuning && human ? tuning : null;
  const avgSpd = teams.reduce((s, t) => s + t.players.slice(0, 5).reduce((a, p) => a + p.r.spd, 0) / 5, 0) / 2;
  const pace = 2.37 * (1 + (avgSpd - 75) * .003) * Math.sqrt(24 / (rules.shotClock || 24));
  const on = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];
  const isMe = (t, i) => human && t === human.side && i === human.index;

  function rotate(q, f) { // f: how far through the game
    for (const t of [0, 1]) for (let s = 0; s < 5; s++) {
      const a = .18 + (s % 3) * .07, bench = subs && ((f > a && f < a + .17) || (f > a + .48 && f < a + .62));
      let i = bench ? s + 5 : s;
      if (human && t === human.side && human.index % 5 === s) { // your minutes are your role, not the bench pattern
        const me = human.quarters ? human.quarters.includes(Math.min(q, 4)) : (f * 4) % 1 < (human.share ?? 1);
        i = me ? human.index : human.index === s ? s + 5 : s;
      }
      on[t][s] = i;
    }
  }
  const P = (t, s) => teams[t].players[on[t][s]], L = (t, s) => box[t][on[t][s]];
  const pick = (t, weight, not = -1) => {
    const w = [0, 0, 0, 0, 0]; let sum = 0;
    for (let s = 0; s < 5; s++) if (s !== not) sum += w[s] = Math.max(1e-6, weight(P(t, s).r, s, on[t][s]));
    let x = R() * sum; for (let s = 0; s < 5; s++) if ((x -= w[s]) <= 0 && w[s]) return s;
    return not === 4 ? 3 : 4;
  };
  const avg = (t, k) => { let s = 0; for (let i = 0; i < 5; i++) s += P(t, i).r[k]; return s / 5; };
  const points = (t, n) => { score[t] += n; for (let s = 0; s < 5; s++) { L(t, s).pm += n; L(1 - t, s).pm -= n; } };
  const freeThrows = (t, s, n) => {
    const p = .42 + .55 * Math.pow(P(t, s).r.ft / 99, 1.25), me = isMe(t, on[t][s]);
    for (let i = 0; i < n; i++) { L(t, s).fta++; if (R() < p * (me ? Math.min(1.1, sk.shoot + (help?.shot || 0) * .08) : 1)) { L(t, s).ftm++; L(t, s).pts++; points(t, 1); } }
  };

  function possession(t, q, f, late) {
    const d = 1 - t;
    // turnover
    const s0 = pick(t, (r, s, i) => Math.pow(r.hnd / 75, 4) * (isMe(t, i) ? sk.usage : 1));
    let pto = .09 + (avg(d, 'stl') - (avg(t, 'hnd') + avg(t, 'pas')) / 2) * .0015;
    if (isMe(t, on[t][s0])) pto *= (1 / sk.safe) * (1 - (help?.dribble || 0) * .25);
    if (R() < clamp(pto, .03, .3)) {
      L(t, s0).to++;
      const thief = pick(d, (r, s, i) => Math.pow(r.stl / 75, 4) * (isMe(d, i) ? sk.def * (1 + (help?.steal || 0) * .5) : 1));
      if (R() < .9) L(d, thief).stl++;
      return;
    }
    for (let tries = 0; tries < 4; tries++) {
      const s = pick(t, (r, s2, i) => Math.pow(Math.max(r.ins, r.mid, r.thr) / 75, 5) * USE[s2] * (isMe(t, i) ? sk.usage : 1));
      const p = P(t, s), r = p.r, line = L(t, s), me = isMe(t, on[t][s]);
      const w3 = Math.pow(r.thr / 75, 4) * .42 * (val3 > 3 ? 1.7 : 1), wm = Math.pow(r.mid / 75, 3) * .25, wr = Math.pow((r.ins + r.dnk * .5) / 112, 3) * .55;
      const x = R() * (w3 + wm + wr), kind = x < w3 ? 'three' : x < w3 + wm ? 'mid' : 'rim';
      const mate = pick(t, (m, s2, i) => Math.pow(m.pas / 75, 6) * (isMe(t, i) ? sk.pass * (1 + (help?.pass || 0) * .3) : 1), s);
      const assisted = R() < .355 * P(t, mate).r.pas / 75;
      const guard = P(d, s).r, dv = kind === 'rim' ? guard.id : guard.pd;
      let c = .585 + (dv - 70) * .007 + gauss() * .15 - (assisted ? .07 : 0) + (isMe(d, on[d][s]) ? (1 - sk.def) * -.12 : 0);
      c = clamp(c, 0, .95);
      const dunk = kind === 'rim' && R() < clamp((r.dnk - 55) / 125, 0, .3);
      // block
      const rb = pick(d, (m, s2) => Math.pow(m.blk / 75, 4) * (s2 === s ? 2 : 1)), bm = P(d, rb).r.blk;
      const bp = (kind === 'rim' ? .053 : kind === 'mid' ? .016 : .004) * Math.pow(bm / 75, 3) * (isMe(d, on[d][rb]) ? sk.def * (1 + (help?.block || 0) * .5) : 1);
      const blocked = !dunk && R() < bp;
      // foul on the shot
      const fouled = !blocked && R() < (kind === 'rim' ? .155 : kind === 'mid' ? .055 : .025) * foulRate * (.5 + c);
      let pm = kind === 'three' ? .19 + .33 * Math.pow(r.thr / 99, 1.7) - c * .21 - (val3 > 3 ? .02 : 0)
        : kind === 'mid' ? .265 + .33 * Math.pow(r.mid / 99, 1.45) - c * .2
          : dunk ? .985 - .3 * c * c : .53 + .36 * r.ins / 99 - c * (.5 - .14 * r.ins / 99);
      if (me) pm *= sk.shoot + (help?.shot || 0) * (help ? clamp(1.25 - sk.shoot, .08, .5) * .55 : 0);
      else if (help && t !== human.side) pm *= help.diff.acc * (late ? help.clutch : 1);
      pm *= 1 - tire * f * (subs ? .035 : .09) * (1 - r.sta / 160);
      const make = !blocked && R() < clamp(pm, .02, .985);
      const val = kind === 'three' ? val3 : 2;
      const foulBy = fouled ? pick(d, (m, s2) => (s2 === s ? 4 : 1)) : -1;
      if (fouled) L(d, foulBy).pf++;
      if (make || !fouled) { line.fga++; if (kind === 'three') line.tpa++; }
      if (make) {
        line.fgm++; line.pts += val; if (kind === 'three') line.tpm++; if (dunk) line.dnk++;
        if (assisted) L(t, mate).ast++;
        points(t, val);
        if (me) { if (kind === 'rim') events.rimFg++; else if (kind === 'mid') events.midFg++; else if (R() < .18) events.deep++; if (late) events.clutch++; if (dunk && R() < .12) events.poster++; if (kind !== 'three' && R() < .05) events.ankle++; }
        if (fouled) freeThrows(t, s, 1);
        return;
      }
      if (blocked) L(d, rb).blk++;
      if (fouled) { freeThrows(t, s, kind === 'three' ? 3 : 2); return; }
      // rebound
      const off = R() < clamp(.32 + (avg(t, 'reb') - avg(d, 'reb')) * .006, .12, .5), rt = off ? t : d;
      const who = pick(rt, (m, s2, i) => Math.pow(m.reb / 75, 4) * (isMe(rt, i) ? sk.reb * (1 + (help?.catch || 0) * .25) : 1));
      L(rt, who).reb++; if (off) L(t, who).oreb++; else return;
    }
  }

  const period = (q, mins, game) => {
    const before = [score[0], score[1]], n = Math.max(2, Math.round(mins * pace + gauss() * .6)), dt = mins * 60 / (n * 2), first = R() < .5 ? 0 : 1;
    for (let k = 0; k < n * 2; k++) {
      const f = Math.min(1, (Math.min(q, 4) - 1 + k / (n * 2)) / 4);
      rotate(q, game ? f : .99);
      for (const t of [0, 1]) for (let s = 0; s < 5; s++) L(t, s).sec += dt;
      possession((k + first) % 2, q, f, q >= 4 && k > n * 2 * .65);
      if (foulRate && R() < .016 * foulRate) L(R() < .5 ? 0 : 1, Math.floor(R() * 5)).pf++; // away from the ball
    }
    for (const t of [0, 1]) quarters[t].push(score[t] - before[t]);
  };
  for (let q = 1; q <= 4; q++) period(q, qmin, true);
  let ot = 0;
  while (score[0] === score[1] && ot < 6) period(5 + ot++, Math.max(1, qmin * .4), false);
  if (score[0] === score[1]) { const t = R() < .5 ? 0 : 1; L(t, 0).pts += 2; L(t, 0).fgm++; L(t, 0).fga++; points(t, 2); quarters[t][quarters[t].length - 1] += 2; }
  for (const side of box) for (const l of side) l.sec = Math.round(l.sec);
  return { score, quarters, box, events, ot, me: human ? box[human.side][human.index] : null };
}
