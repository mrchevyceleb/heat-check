// The real vr.html played in hands only by src/vr/labs/hands-bot.js: from a new save, calibrate, then shots, free throws,
// layups, passes and catches as several kinds of player. The page runs on its own 72 Hz clock, so a busy GPU changes
// nothing. node tools/vr/build.mjs vr lab:hands-bot && node tools/vr/play.mjs tools/vr/scenes/hands-game.mjs --cap 900
//   who=average,beginner   which players (all)     do=cal,shots,pass,catch     n=1 (scale the number of attempts)
//   how=up-side,down   only these ways of catching
//   patch=1   try a seat.catchPoint that passes to a raised hand, without editing the seat
//   do=cal,jump cond=open,contest,move,set,three,live count=40 seed=1   jump shots by condition; each throw as it left the hand, before
//                                                        any help, goes to _tmp/raw/ for tools to replay
//   do=cal,jump,log,replay   save the file the headset's Save log button would, to _tmp/log/<who>.json, then on a fresh page
//                            replay its throws through the robot and compare.   file=path  replay somebody's saved file
//   do=menu shot=1          the debug menu's Shot help page, in the headset
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

export const share = true;
export default async ({ page, go, shot, log, xr, args, base }) => {
  const who = (args.who || 'average,tallLefty,smallQuick,wideHands,beginner').split(','), parts = (args.do || 'cal,shots,pass,catch').split(','), N = +(args.n || 1);
  await page.evaluateOnNewDocument(() => {
    const real = performance.now.bind(performance); let q = new Map(), id = 0, virt = null, auto = 0;
    window.requestAnimationFrame = cb => (q.set(++id, cb), id); window.cancelAnimationFrame = i => q.delete(i);
    performance.now = () => virt ?? real();
    const pump = t => { const run = q; q = new Map(); for (const cb of run.values()) cb(t); };
    window.CLOCK = {
      step(ms = 1000 / 72) { virt += ms; pump(virt); },
      manual() { clearInterval(auto); auto = 0; virt ??= real(); },
      auto() { virt = null; auto ||= setInterval(() => pump(real()), 14); },
    };
    window.CLOCK.auto();
  });
  await xr({ stereo: false });
  await page.exposeFunction('hbSay', line => log(line)); // every line as it happens, so a dropped run still tells
  const all = {};
  const enter = async name => {
    await go('vr.html');
    await page.evaluate(() => localStorage.clear());        // a new save for every player
    await go('vr.html?log');                                // ?log: throws are only kept for a tester
    await page.waitForFunction('window.READY', { timeout: 180000, polling: 100 });
    await page.addScriptTag({ url: base + '_tmp/lab-hands-bot.js' });
    await page.evaluate(n => XRD.position.set(0, BOT.PEOPLE[n].eye, 0), name);
    await page.click('#enter');
    await page.waitForFunction('VR.session && VR.ui.screen && !VR.loading', { timeout: 90000, polling: 100 });
  };
  for (const name of who) {
    await enter(name);
    log(`\n===== ${name} =====`);
    all[name] = await page.evaluate(session, name, parts, N, !!args.why, !!args.patch, args.how?.split(','), { cond: (args.cond || 'open').split(','), count: +(args.count || 40), seed: +(args.seed || 1) });
    if (all[name].raws.length) { mkdirSync('_tmp/raw', { recursive: true }); writeFileSync(`_tmp/raw/${name}-${(args.cond || 'open').replaceAll(',', '+')}-${args.seed || 1}.json`, JSON.stringify(all[name].raws)); }
    if (parts.includes('log')) {
      const text = await page.evaluate(() => VR.perf.text());
      mkdirSync('_tmp/log', { recursive: true }); writeFileSync(`_tmp/log/${name}.json`, text);
      const kept = JSON.parse(text).throws;
      log(`saved _tmp/log/${name}.json: ${(text.length / 1024).toFixed(0)} KB, ${kept.length} records (${kept.filter(t => t.type === 'throw').length} throws), ${(kept.reduce((n, t) => n + JSON.stringify(t).length, 0) / kept.length / 1024).toFixed(1)} KB each`);
    }
    if (parts.includes('replay')) {
      const saved = JSON.parse(readFileSync(args.file || `_tmp/log/${name}.json`, 'utf8'));
      await enter(name);
      const r = await page.evaluate(session, name, ['replay'], N, false, false, undefined, { throws: saved.throws });
      all[name].totals.replay = r.totals.replay;
    }
    if (args.shot) await shot(`hands-game-${name}`);
  }
  log('\n===== totals =====');
  for (const [name, r] of Object.entries(all)) log(name.padEnd(11), JSON.stringify(r.totals));
};

// runs in the page
async function session(who, parts, N, WHY, PATCH, HOW, J) {
  const B = BOT, F = B.frame(), lines = [], totals = {}, raws = [], say = (...a) => { const s = a.join(' '); lines.push(s); window.hbSay(s); };
  const render = VR.stage.render, feed = []; VR.stage.render = () => { VR.stage.part = null; };   // nothing drawn, so loading must not wait for a picture
  const go = async (mode, o) => { CLOCK.auto(); await VR.go(mode, o); CLOCK.manual(); if (VR.play) VR.play.renderFeed = () => {}; };
  const me = () => VR.play.user.cur, seat = () => VR.play.user, hb = () => VR.play.user.hands;
  const wait = (secs = 8, grip = 1) => B.run(F, secs, B.holdScript(who, B.hoop, grip), () => hb().holding);
  const why = location.search.includes('why') || WHY;
  const settle = () => B.run(F, .9, B.holdScript(who, B.hoop));
  VR.ui.close(); CLOCK.manual();
  B.run(F, .5, B.holdScript(who, () => ({ x: 14, y: 1.3, z: 0 }), 0));

  // one attempt's verdict: what went wrong with it, if anything did
  const verdict = (a, want) => {
    const r = a.releases[0];
    if (!r) return a.stillHeld ? 'NEVER LEFT THE HANDS' : 'NO RELEASE';
    if (a.releases.length > 1) return `RELEASED ${a.releases.length} TIMES (${a.releases.map(x => x.kind)})`;
    if (r.kind !== want) return `READ AS A ${r.kind.toUpperCase()}`;
    if (a.caughtAfter) return `TAKEN STRAIGHT BACK (${a.back})`;
    if (want === 'shot' && a.flight !== 'shot') return `THE MATCH CALLED IT ${a.flight}`;
    if (want === 'pass' && a.flight !== 'pass') return `THE MATCH CALLED IT ${a.flight}`;
    return '';
  };
  const tally = (kind, ok, made) => { const t = totals[kind] ??= { n: 0, made: 0, odd: 0 }; t.n++; if (made) t.made++; if (!ok) t.odd++; };
  const describe = a => a.releases.map(r => `${r.kind} ${r.speed} m/s ${r.arc}deg long ${r.depth} side ${r.side} assist ${r.assist}${r.jump ? ` jump ${r.jump}` : ''}`).join(' + ') + ` rim ${a.rim} board ${a.board}${a.near < 9 ? ` closest to mate ${Math.round(a.near * 100)} cm` : ''}${a.calls.length ? ' call:' + a.calls.join(',') : ''}`;
  const record = (kind, i, a, want = 'shot') => {
    const bad = verdict(a, want), made = want === 'pass' ? a.got : a.score;
    tally(kind, !bad, made);
    say(`  ${kind} ${i + 1}: ${made ? (want === 'pass' ? 'caught' : 'IN') : 'miss'}${bad ? '  <<< ' + bad : ''} | ${describe(a)}${why && a.err ? ` | speed asked ${a.err[0].toFixed(1)}% got ${a.err[1].toFixed(1)}%` : ''}${why && !made ? ' | ' + a.why : ''}`);
  };

  if (parts.includes('cal')) {
    await go('practice', { drill: 'calibrate' });
    let n = 0;
    for (; n < 30 && !seat().calibrated; n++) {
      if (wait(10) == null) { say('  calibration: the ball never came back, state', hb().state); break; }
      settle();
      record('calibration', n, B.attempt(F, who, 'shot'));
      B.run(F, .2, null);
    }
    say(`calibration: ${seat().calibrated ? 'done' : 'NOT DONE'} after ${n} throws`, JSON.stringify(hb().cal && { gain: +hb().cal.gain.toFixed(3), yaw: +((hb().cal.yaw || 0) * 57.3).toFixed(1), truth: B.PEOPLE[who].gain }));
    totals.calThrows = n;
  }

  await go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 12, fouls: false }, skipIntro: true });
  VR.ui.close();
  if (PATCH) {
    const u = seat(), chest = u.catchPoint.bind(u);
    u.catchPoint = () => { let up = null; for (const t of VR.tracker.hand) if (t.on && t.p.y > VR.tracker.head.p.y - .25 && (!up || t.p.y > up.y)) up = t.p; return up ? { x: up.x, y: up.y, z: up.z } : chest(); };
  }
  B.run(F, 40, B.holdScript(who, B.hoop, 0), () => VR.play.M.phase === 'live');
  say(`in the game: eyes ${seat().eye.toFixed(2)} m, calibrated ${seat().calibrated}, assist ${JSON.stringify(hb().tuning.cone)}, catch ${hb().tuning.catch} radius ${hb().tuning.catchRadius.toFixed(3)}`);
  // get the ball, hold it until it is steady, then do the thing
  const shoot = (kind, i, dist, angle, o) => {
    B.stand(dist, angle); B.run(F, .3, B.holdScript(who, B.hoop, 0)); B.giveMe();
    if (wait(3) == null) { say(`  ${kind} ${i + 1}: never got the ball (${hb().state})`); return; }
    settle(); const a = B.attempt(F, who, 'shot', { trace: why, ...o }); record(kind, i, a);
    if (why && a.releases[0]?.kind !== 'shot') for (const l of a.trace) say('      ' + l);
  };
  if (parts.includes('shots')) {
    const spread = i => [-.6, 0, .5, -.25, .8][i % 5];
    for (let i = 0; i < 10 * N; i++) shoot('set shot', i, [4.4, 5.2, 3.2, 4.8, 2.4][i % 5], spread(i));
    for (let i = 0; i < 6 * N; i++) shoot('three', i, 7.35, spread(i));
    for (let i = 0; i < 10 * N; i++) shoot('jump shot', i, [4.6, 5.4, 3.4][i % 3], spread(i), { jump: true });
    for (let i = 0; i < 10 * N; i++) {
      VR.play.M.setFT(me(), 1);
      if (wait(4) == null) { say(`  free throw ${i + 1}: never got the ball (${hb().state}, ${VR.play.M.phase})`); continue; }
      settle(); record('free throw', i, B.attempt(F, who, 'shot'));
    }
    for (let i = 0; i < 6 * N; i++) shoot('layup', i, 3.8, [.7, -.7, 0][i % 3], { walk: .4, jump: true });
  }
  if (parts.includes('jump')) {
    B.seed(J.seed);
    for (const cond of J.cond) {
      const t = totals['jump ' + cond] = { n: 0, made: 0, blocked: 0, lost: 0, odd: 0, contest: 0 };
      for (let i = 0; i < J.count; i++) {
        // live: the other nine stay where the game has them and come to guard you, as in a real possession
        B.stand(cond === 'three' ? 7.35 : [4.6, 5.4, 3.4][i % 3], [-.6, 0, .5, -.25, .8][i % 5], cond !== 'live'); B.run(F, .3, B.holdScript(who, B.hoop, 0));
        // after a move: run sideways on the stick (the ball would be a travel), take the feed and go straight up
        if (cond === 'move') { const hold = B.holdScript(who, B.hoop, 0); B.run(F, .45, (s, F) => { hold(s, F); F.stick = [i % 2 ? 1 : -1, 0]; }); }
        B.giveMe();
        if (wait(3) == null) { t.lost++; continue; }
        if (cond === 'move') B.run(F, .15, B.holdScript(who, B.hoop)); else settle();
        const a = B.attempt(F, who, 'shot', { jump: cond !== 'set' && cond !== 'live', contest: cond === 'contest' ? 1.1 : 0 });
        if (!a.releases.length) { t.lost++; continue; }
        t.n++; t.shoved = (t.shoved || 0) + (a.raw.off > .15); if (a.score) t.made++; if (a.blocked) t.blocked++; if (verdict(a, 'shot')) t.odd++; t.contest += a.raw.c;
        if (why && verdict(a, 'shot')) say(`  ${cond} ${i + 1}: ${verdict(a, 'shot')} | ${describe(a)} | ${a.why}`);
        raws.push({ cond, made: a.score, blocked: a.blocked, assist: a.releases[0].assist, cone: hb().tuning.cone, ...a.raw });
      }
      t.contest = +(t.contest / (t.n || 1)).toFixed(2);
      say(`jumpers, ${cond}: ${t.made}/${t.n}  blocked ${t.blocked}, contest ${t.contest}, never left ${t.lost}, odd ${t.odd}, shoved off the plan ${t.shoved || 0}`);
    }
  }
  if (parts.includes('replay') && J.throws) { // the second pass, once the file is written
    // every measured throw in the file, but not the calibration ones (no help there to repeat)
    const list = J.throws.filter(t => t.type === 'throw' && t.measured && !t.calibrating && t.f), t = totals.replay = { throws: list.length, sameRead: 0, sameResult: 0, worstSpeedPct: 0, worstOffCm: 0, worstRawPct: 0, worstPlaceCm: 0 };
    list.forEach((rec, i) => {
      const got = B.replay(F, rec), r = got.releases[0], speed = v => Math.hypot(...v);
      const pct = r ? Math.abs(speed(r.v) / speed(rec.v) - 1) * 100 : 100, cm = r?.off && rec.off ? Math.hypot(r.off[0] - rec.off[0], r.off[1] - rec.off[1]) : 0;
      if (r?.read === rec.read) t.sameRead++; if (got.made === rec.made) t.sameResult++;
      t.worstSpeedPct = Math.max(t.worstSpeedPct, +pct.toFixed(2)); t.worstOffCm = Math.max(t.worstOffCm, Math.round(cm));
      // as the hands did it, before any help: where it left and how fast (all three components)
      const raw = r ? speed(r.raw.map((x, k) => x - rec.raw[k])) / speed(rec.raw) * 100 : 100, place = r ? speed(r.p.map((x, k) => x - rec.p[k])) * 100 : 100;
      t.worstRawPct = Math.max(t.worstRawPct, +raw.toFixed(1)); t.worstPlaceCm = Math.max(t.worstPlaceCm, +place.toFixed(1));
      if (i < 4 || raw > 2 || r?.read !== rec.read || got.made !== rec.made) say(`  replay ${i + 1}: read ${rec.read}/${r?.read ?? 'none'}, ${speed(rec.v).toFixed(2)}/${r ? speed(r.v).toFixed(2) : '-'} m/s, off long,right cm ${rec.off}/${r?.off}, ${rec.made ? 'IN' : 'miss'}/${got.made ? 'IN' : 'miss'}, raw differs ${raw.toFixed(1)}%, released ${place.toFixed(1)} cm away, ${got.after ?? '?'} frames before the end (was ${rec.after})${got.strayed ? ', hands differ from ' + got.strayed : ''}`);
    });
    say('replay, saved/now:', JSON.stringify(t));
  }
  if (parts.includes('pass')) {
    const M = VR.play.M;
    for (let i = 0; i < 8 * N; i++) {
      B.stand(7, 0); const mate = M.on[seat().team].find(h => h !== me()), s = me().side, a = [-.7, -.3, .12, .3, .7][i % 5], d = [4, 5.5, 7][i % 3]; // never dead under the rim: a layup from that exact spot is NaN (hooper.js)
      mate.place(me().x + s * Math.cos(a) * d, me().z + Math.sin(a) * d, Math.atan2(-s, 0));
      B.run(F, .3, B.holdScript(who, () => mate, 0)); B.giveMe();
      if (wait(3) == null) { say(`  pass ${i + 1}: never got the ball`); continue; }
      B.run(F, .9, B.holdScript(who, () => mate));
      record('pass', i, B.attempt(F, who, 'pass', { mate }), 'pass');
    }
  }
  if (parts.includes('catch')) {
    const M = VR.play.M;
    let whistle = ''; VR.play.on('*', (d, type) => { if (type === 'violation' || type === 'foul' || type === 'oob') whistle = `${type} ${d.k ?? ''}, ball at ${M.ball.s.x.toFixed(1)}/${M.ball.s.z.toFixed(1)}, you at ${me().x.toFixed(1)}/${me().z.toFixed(1)}`; });   // the robot is put down anywhere, so the referee may object
    for (const how of ['up-open', 'up-side', 'up-fist', 'up-reach', 'chest-open', 'chest-squeeze', 'reach', 'down'].filter(h => !HOW || HOW.includes(h))) {
      let got = 0; const tries = 8 * N, notes = [];
      for (let i = 0; i < tries; i++) {
        whistle = ''; B.stand(6, 0); const mate = M.on[seat().team].find(h => h !== me()), s = me().side, a = [-.8, -.4, 0, .4, .8, -.6, .2, .6][i % 8], d = [4.5, 6, 7.5][i % 3];
        hb().reset(); M.ball.holder = null; M.flt = null; M.phase = 'live';
        mate.place(me().x + s * Math.cos(a) * d, me().z + Math.sin(a) * d, Math.atan2(-s * Math.cos(a), -Math.sin(a)));
        const script = B.catchScript(who, how, mate);
        Object.assign(M.ball.s, { x: 0, y: -5, z: 0 }); B.run(F, .9, script);   // put away in bounds, or it is a whistle
        M.take(mate, 'loose'); M.ball.holder = mate; M.sc = 24; mate.cool = 0; mate.stun = 0;
        if (!mate.pass(seat().cur, 'chest')) { notes.push('passer could not'); continue; }
        let near = 9, at = null, sent = false;
        B.run(F, 2.2, script, () => {
          const s0 = M.ball.s; sent ||= M.flt?.type === 'pass';
          for (const t of VR.tracker.hand) { const d0 = Math.hypot(s0.x - t.p.x, s0.y - t.p.y, s0.z - t.p.z); if (sent && d0 < near) { near = d0; at = +(s0.y - VR.tracker.head.p.y).toFixed(2); } }
          return M.ball.holder === me() && hb().holding;
        });
        const ok = M.ball.holder === me() && hb().holding;
        if (ok) got++; else notes.push((sent ? `${Math.round(near * 100)}cm@${at}` : 'never thrown') + ` (${M.phase}, ${M.flt?.type || 'no flight'}, hands ${hb().state}${hb().h.some(h => h.blocked) ? ' blocked' : ''}, holder ${M.ball.holder?.p?.last || 'none'}${whistle && ', whistle: ' + whistle})`);
      }
      totals['catch ' + how] = `${got}/${tries}`;
      say(`catch, ${how}: ${got}/${tries}${notes.length ? '  missed, ball to nearest hand @ height below eyes: ' + notes.join(' ') : ''}`);
    }
  }
  VR.stage.render = render; B.run(F, .1, null); CLOCK.auto();
  if (parts.includes('menu')) { await VR.toggleDebug(); VR.debug.panel.tab = 'Shot help'; VR.debug.panel.refresh(); } // with shot=1, a picture of the knobs
  return { lines, totals, raws };
}
