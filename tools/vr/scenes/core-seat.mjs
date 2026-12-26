// Playing, not watching: the seat wired into the shell. Own body, walking, snap turn, ball in hand, a button shot,
// the bench never taking you, comfort tunnel, and the box score that comes back.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core-seat.mjs --cap 150
export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, go, shot, sleep, log, xr }) => {
  let traced = 0, gl = 0;
  page.on('console', async m => {      // the emulator catches frame errors and logs them, so the count alone says nothing
    if (/GL_INVALID|Feedback loop/.test(m.text())) gl++;      // D3D11 reports these, Metal keeps quiet
    if (m.type() === 'error' && !traced++) log('[first stack]', await m.args()[0]?.evaluate(x => x?.stack ?? String(x)).catch(() => null));
  });
  await xr({ stereo: false });
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.ui.screen', { timeout: 10000 });
  await sleep(800);
  await page.evaluate(async () => {
    const hands = (y = 1.15, z = -.34) => { for (const [k, x] of [['left', -.2], ['right', .2]]) { XRD.controllers[k].position.set(x, y, z); XRD.controllers[k].quaternion.set(0, 0, 0, 1); } };
    window.hands = hands;
    window.look = (pitch, y = 1.65) => { XRD.position.set(0, y, 0); XRD.quaternion.set(Math.sin(pitch / 2), 0, 0, Math.cos(pitch / 2)); };
    look(0); hands();
    VR.ui.close();
    window.over = null;
    await VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3, fouls: false }, onOver: r => window.over = r });
  });
  const seen = tag => page.evaluate(() => {
    const p = VR.play, me = p.user.cur, h = VR.head, m = VR.camera.matrixWorld.elements;
    const f = v => +v.toFixed(2);
    return JSON.stringify({ phase: p.M.phase, me: [f(me.x), f(me.z), f(me.y)], head: [f(h.x), f(h.y), f(h.z)], look: [f(-m[8]), f(-m[10])], sc: f(me.sc), bodyScale: f(me.body.scale), eye: f(p.user.eye), ball: p.user.hands.state, holder: p.M.ball.holder?.p.last ?? null, onCourt: p.M.on[0].includes(me), job: p.user.job.text, draws: VR.renderer.info.render.calls, tris: VR.renderer.info.render.triangles });
  }).then(s => log(`[${tag}]`, s));

  // where things land on screen, -1..1; z > 1 means behind you
  const onScreen = tag => page.evaluate(() => {
    const V = VR.camera.position.constructor, T = VR.tracker, b = VR.stage.ball, f = v => +v.toFixed(2);
    const at = p => { const n = new V().copy(p).project(VR.camera); return [f(n.x), f(n.y), f(n.z)]; };
    const world = p => [f(p.x), f(p.y), f(p.z)];
    return JSON.stringify({ head: world(T.head.p), L: at(T.hand[0].p), R: at(T.hand[1].p), Rworld: world(T.hand[1].p), ball: at(b.position), ballWorld: world(b.position), sim: VR.play.M.ball.p.map(f), visible: b.visible, parent: !!b.parent, state: VR.play.user.hands.state });
  }).then(s => log(`[${tag} on screen]`, s));

  await sleep(1200);
  await seen('intro');
  // your body is the match's own athlete: none extra was built, and its mesh holds the pose solved this frame
  log('[one body]', await page.evaluate(() => {
    const p = VR.play, g = p.user.cur.gfx;
    return JSON.stringify({ borrowed: p.body.g === g, built: VR.core.athlete.vr.ctx.all.size, athletes: p.bodies.length, headHidden: !g.head.visible, shown: g.group.visible, poseBehind: g.mat.some((v, i) => v !== p.body.body.mat[i]) });
  }));
  await shot('seat-intro');
  await page.evaluate(() => look(-1.0));
  await sleep(500);
  await shot('seat-down');
  await page.evaluate(() => { look(-.9, 1.15); hands(.85); });
  await sleep(900);
  await onScreen('crouch');
  await shot('seat-crouch');
  await page.evaluate(() => { look(-.25); hands(1.25, -.42); });
  await sleep(600);
  await shot('seat-hands');

  await page.waitForFunction('VR.play.M.phase === "live"', { timeout: 30000 });
  await seen('live');
  await page.evaluate(() => XRD.controllers.left.updateAxes('thumbstick', 0, -1));
  await sleep(1200);
  await page.evaluate(() => XRD.controllers.left.updateAxes('thumbstick', 0, 0));
  await sleep(300);
  await seen('walked');
  await page.evaluate(() => XRD.controllers.right.updateAxes('thumbstick', 1, 0));
  await sleep(300);
  await page.evaluate(() => XRD.controllers.right.updateAxes('thumbstick', 0, 0));
  await sleep(300);
  await seen('snap turned');

  // hand me the ball the way a rebound would, somewhere open, facing my hoop
  await page.evaluate(() => {
    const p = VR.play, M = p.M, me = p.user.cur;
    if (M.phase !== 'live') M.phase = 'live';
    me.place(me.side * 7.5, .4, me.side > 0 ? Math.PI / 2 : -Math.PI / 2);
    M.flt = null; M.ball.dribbling = false; M.take(me, 'loose'); M.ball.holder = me; M.sc = 24;
    look(-.35); hands(1.25, -.36);
  });
  await sleep(700);
  await seen('got it');
  await onScreen('got it');
  await shot('seat-ball');
  await page.evaluate(() => look(.1));
  await sleep(500);
  const trace = tag => page.evaluate(() => { const p = VR.play, me = p.user.cur, t = VR.tracker.hand[1]; return JSON.stringify({ state: p.user.hands.state, holder: p.M.ball.holder?.p.last ?? null, b: t.now.b, charge: p.user.charge ?? null, time: +p.M.time.toFixed(2), phase: p.M.phase, flt: p.M.flt?.type ?? null, had: p.user.had, call: p.msg, counts: p.counts, pos: [+me.x.toFixed(1), +me.z.toFixed(1)] }); }).then(s => log(`[${tag}]`, s));
  await trace('before B');
  await page.evaluate(() => XRD.controllers.right.updateButtonValue('b-button', 1));
  await sleep(450);
  await trace('B down');
  await page.evaluate(() => XRD.controllers.right.updateButtonValue('b-button', 0));
  await sleep(450);
  log('[shot]', await page.evaluate(() => { const p = VR.play, f = p.M.flt; return JSON.stringify({ type: f?.type, mine: f?.by === p.user.cur, val: f?.val, fga: p.user.cur.st.fga, releases: p.counts.shot }); }));
  await shot('seat-shot');
  // the dribble button, with a new ball once the hands have let the last one go
  await page.evaluate(() => { const p = VR.play, M = p.M, me = p.user.cur; M.phase = 'live'; M.flt = null; M.ball.holder = null; p.user.hands.reset(); });
  await sleep(300);
  await page.evaluate(() => { const p = VR.play, M = p.M, me = p.user.cur; M.take(me, 'loose'); M.ball.holder = me; M.sc = 24; look(-.35); });
  await sleep(500);
  await page.evaluate(() => { window.trail = []; const p = VR.play; window.probe = setInterval(() => trail.push(`${p.user.hands.state}:${p.M.ball.s.y.toFixed(2)}:${p.M.ball.holder?.p.last ?? '-'}`), 60); XRD.controllers.left.updateButtonValue('x-button', 1); });
  await sleep(150);
  await page.evaluate(() => XRD.controllers.left.updateButtonValue('x-button', 0));
  await sleep(100);
  await page.evaluate(() => XRD.controllers.right.updateButtonValue('squeeze', 1));     // take it back on the way up
  await sleep(800);
  await page.evaluate(() => XRD.controllers.right.updateButtonValue('squeeze', 0));
  log('[dribble]', await page.evaluate(() => { clearInterval(probe); return trail.join(' '); }));

  log('[bench]', await page.evaluate(() => {
    const p = VR.play, M = p.M, me = p.user.cur;
    me.sta = .03; me.st.pf = 6; me.out = true;
    M.subs();
    const on = M.on[0].includes(me);
    me.st.pf = 0; me.sta = 1;
    return JSON.stringify({ stillOn: on, five: M.on[0].length, unique: new Set(M.on[0]).size, out: me.out });
  }));

  // a quarter on the bench (career role): you are off the floor list, so your feet must not take a team-mate's shadow
  log('[sitting out]', await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const p = VR.play, me = p.user.cur, set = VR.save.data.settings, had = set.minutes;
    const role = quarters => { p.opts.role = { quarters }; p.user.minutesQ = null; return wait(1500); };
    set.minutes = 'role';
    await role([2, 3, 4]);
    const F = VR.stage.arena.u.uFeet.value, mate = p.M.on[0][4];
    const out = { sits: !!me.sits, onFloor: p.M.on[0].includes(me), shadowFromMate: +Math.hypot(F[8].x - mate.x, F[8].z - mate.z).toFixed(2) };
    await role([1, 2, 3, 4]);
    out.back = !me.sits && p.M.on[0].includes(me);
    delete p.opts.role; set.minutes = had;
    return JSON.stringify(out);
  }));

  await page.evaluate(() => { VR.applySettings({ tunnel: true }); look(0); XRD.controllers.left.updateAxes('thumbstick', 0, -1); });
  await sleep(500);
  await shot('seat-tunnel');
  await page.evaluate(() => { XRD.controllers.left.updateAxes('thumbstick', 0, 0); VR.applySettings({ tunnel: false }); });
  log('[blink]', await page.evaluate(() => { const me = VR.play.user.cur; me.place(0, 3, 0); return VR.stage.veil.material.opacity; }));

  await page.evaluate(() => VR.play.win());
  await page.waitForFunction('window.over', { timeout: 30000 });
  log('[result]', await page.evaluate(() => JSON.stringify({ score: over.score, grade: over.grade, me: over.me && { name: over.me.name, pts: over.me.pts, fga: over.me.fga, sec: Math.round(over.me.sec) }, gameover: VR.ui.screen ?? null })));
  // a second game on the same page: nothing of the first seat may be left behind
  // every drill starts from the menus' own call, with you in it
  log('[practice]', await page.evaluate(async () => {
    const out = [];
    for (const drill of ['free', 'calibrate', 'spot3', 'mid', 'ft', 'finish', 'handles', 'pass', 'lockdown', 'vertical', 'dunk', 'post', 'onevone', 'closeout', 'rebound', 'scrimmage']) {
      await VR.go('practice', { drill });
      await new Promise(r => setTimeout(r, 1200));
      const p = VR.play;
      out.push(`${drill} ${p?.user ? p.M.all.length + ' on floor, ' + p.M.phase : 'NO SEAT'}`);
    }
    return out.join(' | ');
  }));
  await page.evaluate(async () => { await VR.go('practice', { drill: 'free' }); look(-.3); hands(1.25, -.4); });
  await sleep(1500);
  await shot('seat-practice');
  await page.evaluate(() => VR.go('match', { home: 0, away: 7, rules: { qmin: 3 } }));
  await sleep(600);
  // one whole possession, then a whole replay on the jumbotron: the screens must never sample what is being filmed
  const before = gl;
  log('[possession + replay]', await page.evaluate(async () => {
    const P = VR.play, M = P.M, ctx = VR.renderer.getContext(), wait = ms => new Promise(r => setTimeout(r, ms));
    let errors = 0;
    const watch = async (on, limit) => { let n = 0; for (; n < limit && on(); n++) { await wait(100); if (ctx.getError()) errors++; } return n / 10; };
    await watch(() => M.phase !== 'live', 300);        // nothing is recorded before the tip
    while (ctx.getError());
    const had = M.poss, t0 = M.time;
    await watch(() => M.poss === had, 600);
    const possession = { changedHands: M.poss !== had, gameSeconds: +(M.time - t0).toFixed(1) };
    await watch(() => true, 15);
    const e = { t: M.time - 1.5, h: M.all[0], k: 'dunk' };
    P.startReplay(e, P.rec.clip(e.t - 2.2, e.t + 1));
    const started = !!P.rp, seconds = await watch(() => P.rp, 300);
    return JSON.stringify({ ...possession, replay: { started, ended: !P.rp, seconds }, getError: errors, screensBackOn: VR.stage.arena.feed.value === VR.stage.post.feed.texture });
  }));
  await sleep(200);
  log('[feedback loop warnings in that window]', gl - before);
  // paused with the menu up, the ball must not hang in front of it
  log('[paused]', await page.evaluate(async () => {
    VR.play.paused = true; await new Promise(r => setTimeout(r, 300));
    const hidden = !VR.stage.ball.visible;
    VR.play.paused = false; await new Promise(r => setTimeout(r, 300));
    return JSON.stringify({ hiddenWhilePaused: hidden, backAfter: VR.stage.ball.visible });
  }));
  // every venue id the rules can ask for builds, warms and plays
  log('[venues]', await page.evaluate(async () => {
    const out = [];
    for (const court of ['rec', 'vault', 'foundry', 'rooftop', 'home']) {
      await VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3, court } });
      await new Promise(r => setTimeout(r, 1200));
      out.push(`${court} ${VR.stage.arena.kind.bowl} draws ${VR.renderer.info.render.calls} tris ${(VR.renderer.info.render.triangles / 1000).toFixed(0)}k`);
    }
    return out.join(' | ');
  }));
  // pause in the middle of a replay: the court behind the menu must be the live one, not the film's
  log('[paused in a replay]', await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    await VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3 } });
    const P = VR.play, M = P.M;
    P.tipOff(); await wait(5000);
    const e = { t: M.time - 1.5, h: M.all[0], k: 'dunk' };
    P.startReplay(e, P.rec.clip(e.t - 2.2, e.t + 1));
    await wait(600);
    const replaying = !!P.rp; P.paused = true; await wait(400);
    const off = M.all.filter(h => h.gfx.mat.some((v, i) => v !== (h.gfx.driver ?? h.body).mat[i])).length;
    P.paused = false;
    return JSON.stringify({ replaying, athletesInTheFilmPose: off, built: VR.core.athlete.vr.ctx.all.size, athletes: P.bodies.length });
  }));
  log('[gl errors]', gl);
  log('[watching again]', await page.evaluate(() => JSON.stringify({ seat: !!VR.play.user, users: VR.play.M.users.length, rig: VR.rig.position.toArray().map(v => +v.toFixed(2)), textures: VR.renderer.info.memory.textures, geometries: VR.renderer.info.memory.geometries })));
};
