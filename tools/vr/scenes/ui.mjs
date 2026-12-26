// The ui lane, driven for real: controllers and a tracked hand in the emulated Quest, aimed at and pushed into
// the widgets' own positions. Only match state is forced (end a quarter, win); every button is worked by hand.
//   node tools/vr/build.mjs lab:ui && node tools/vr/play.mjs tools/vr/scenes/ui.mjs --w 1920 --h 1440 --cap 120 part=menus|screens|more|play|net|practice|drills|career|save|rest|legibility|gate|look|options (--cap 900)|role (--cap 300)|lights|go|cold|throws (--cap 900, who=average|beginner)|loading (--cap 400)|offline (no room server)
// cold, loading and offline build the real game first: node tools/vr/build.mjs vr; throws and drive need: build.mjs vr lab:hands-bot
// drills takes ids=ft,mid,… and again=<id>; site=1 plays any part from the finished folder (after build.mjs site)
import { once } from 'node:events';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const share = true;                                 // a second scene may run beside this one

export default async ({ page, browser, go, shot, film, sleep, log, xr, args, base, expects }) => {
  const part = args.part || 'menus';
  let server, friend, url = 'lab.html?n=ui';
  if (part === 'net' || part === 'options' || part === 'loading') {
    const { startRoomServer } = await import('../../../server/room.mjs');
    server = await startRoomServer({ port: 0, log: () => {} });
    url += `&net=ws://localhost:${server.port}`;
  }
  const born = Date.now(), age = () => `${((Date.now() - born) / 1000).toFixed(1)}s`;
  if (part === 'cold' || part === 'throws' || part === 'drive') url = 'vr.html';   // the page a player opens
  if (part === 'loading') url = `vr.html?net=ws://localhost:${server.port}`;
  if (part === 'offline') { url = `vr.html?net=${base.replace('http', 'ws')}room`; expects(/^WebSocket connection to .* failed/); }   // a plain web host: it answers, with a 404
  // throws steps the page's own 72 Hz clock by hand (as hands-game.mjs does), so a slow GPU cannot spoil a throw
  if (part === 'throws' || part === 'drive') await page.evaluateOnNewDocument(() => {
    const real = performance.now.bind(performance); let q = new Map(), id = 0, virt = null, off = 0, timer = 0, spent = 0, last = 0;
    window.requestAnimationFrame = (cb) => (q.set(++id, cb), id); window.cancelAnimationFrame = (i) => q.delete(i);
    performance.now = () => virt ?? real() + off;
    const pump = () => { const due = q; q = new Map(); const t = performance.now(); for (const cb of due.values()) cb(t); };
    window.CLOCK = {
      step() { virt += 1000 / 72; spent += 1000 / 72; pump(); },
      manual() { clearInterval(timer); timer = 0; virt ??= performance.now(); },
      auto() { if (virt != null) { off = Math.max(off, virt - real()); virt = null; } if (!timer) { last = real(); timer = setInterval(() => { const t = real(); spent += t - last; last = t; pump(); }, 14); } },
      get secs() { return spent / 1000; },                   // what the player has lived through since the page opened
    };
    window.CLOCK.auto();
  });
  await xr({ stereo: false, eye: 1.65 });
  if (args.site) url = url.replace(/^(vr|lab)\.html/, 'dist-vr/index.html');   // the finished folder, after build.mjs site
  await go(url);
  await page.waitForFunction('window.READY', { timeout: 60000 });
  if (part === 'cold') { await sleep(800); await shot('c00-first-page'); log('[cold ready]', age()); }
  if (part === 'throws' || part === 'drive') {
    await page.addScriptTag({ url: base + '_tmp/lab-hands-bot.js' });
    await page.evaluate((n) => XRD.position.set(0, BOT.PEOPLE[n].eye, 0), args.who || 'average');
  }
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.ui.screen', { timeout: 15000, polling: 100 });
  // Quest 3 is about 25 pixels per degree; `fov()` widens it for layout pictures
  await page.evaluate(() => {
    window.fov = (deg) => { XRD.fovy = deg ? deg * Math.PI / 180 : 2 * Math.atan(innerHeight / 2 / 1432.39); };
    fov();
    const V = VR.camera.position.constructor, Q = VR.camera.quaternion.constructor;
    const frames = window.frames_ = async (n = 3) => { for (let i = 0; i < n; i++) await new Promise((r) => VR.session.requestAnimationFrame(() => r())); };
    const local = (v) => { VR.rig.updateMatrixWorld(); return VR.rig.worldToLocal(v); };
    const find = (id) => {
      const ui = VR.ui, panels = [...ui.visible]; if (ui.wrist.active) panels.push(ui.wrist.panel);
      for (const p of panels) { const w = p.widgets.find((k) => k.id === id); if (w) return { p, w }; }
      throw new Error(`no widget ${id} on ${ui.screen}: ${panels.flatMap((p) => p.widgets.map((k) => k.id)).join(' ')}`);
    };
    // a point on a widget: fx across, fy up (0..1), z metres out of its face, in the headset's own space.
    // spot() remembers where it is, so a push can finish after the press has already changed the screen.
    const spot = (id, fx = .5, fy = .5) => {
      const { p, w } = find(id); p.updateMatrixWorld();
      const s = p.scale.x, m = p.matrixWorld.clone(), x = w.x0 + (w.x1 - w.x0) * fx, y = w.y0 + (w.y1 - w.y0) * fy;
      return (z = 0) => local(new V(x, y, z / s).applyMatrix4(m));
    };
    const at = (id, fx, fy) => spot(id, fx, fy)();
    const pad = (hand) => XRD.controllers[hand];
    const put = (d, v) => d.position.set(v.x, v.y, v.z);
    const idle = () => { for (const [h, x] of [['left', -.3], ['right', .3]]) { put(pad(h), new V(x, .85, -.1)); pad(h).quaternion.set(0, 0, 0, 1); } };
    const aim = async (id, fx, fy, hand = 'right') => {
      const from = new V(hand === 'right' ? .17 : -.17, 1.28, -.08), q = new Q().setFromUnitVectors(new V(0, 0, -1), at(id, fx, fy).sub(from).normalize());
      put(pad(hand), from); pad(hand).quaternion.set(q.x, q.y, q.z, q.w); await frames(3);
    };
    const trigger = async (v, hand = 'right') => { pad(hand).updateButtonValue('trigger', v); await frames(4); };
    const click = async (id, fx, fy) => { await aim(id, fx, fy); await trigger(1); await trigger(0); await frames(8); };
    const drag = async (id, from, to) => { await aim(id, from, .5); await trigger(1); for (let i = 1; i <= 6; i++) await aim(id, from + (to - from) * i / 6, .5); await trigger(0); await frames(4); };
    // poking: the tip is the controller's aim origin, or a tracked hand's index finger
    let off = null;
    const touch = async (where, z, hand = 'right', bare = false) => {
      const d = bare ? XRD.hands[hand] : pad(hand), i = hand === 'left' ? 0 : 1;
      if (!bare) d.quaternion.set(0, 0, 0, 1);
      if (!off || off.bare !== bare || off.i !== i) {
        put(d, new V(i ? .2 : -.2, 1.1, -.25)); await frames(3);
        off = { bare, i, v: local(VR.ui.pointers.p[i].tip.clone()).sub(new V(d.position.x, d.position.y, d.position.z)) };
      }
      put(d, where(z).sub(off.v)); await frames(2);
    };
    const poke = async (id, fx, fy, hand, bare) => {
      const where = spot(id, fx, fy);
      for (const z of [.045, .014, .006, .001]) await touch(where, z, hand, bare);
      await frames(3); await touch(where, .045, hand, bare); await frames(8);
    };
    const panels = () => { let n = 0; VR.scene.traverseVisible((o) => { if (o.constructor.name === 'Panel') n++; }); return n; };
    // observers only: what was felt and heard, and what the UI costs
    const heard = window.heard = { pulse: 0, sounds: {}, ms: [] };
    for (const h of VR.tracker.hand) { const f = h.pulse.bind(h); h.pulse = (...a) => { heard.pulse++; return f(...a); }; }
    const play = VR.audio.play.bind(VR.audio); VR.audio.play = (n, o) => { if (String(n).startsWith('ui_')) heard.sounds[n] = (heard.sounds[n] || 0) + 1; return play(n, o); };
    const frame = VR.ui.frame.bind(VR.ui); VR.ui.frame = (dt) => { const t = performance.now(); frame(dt); heard.ms.push(performance.now() - t); };
    window.T = { at, spot, aim, trigger, click, drag, touch, poke, idle, frames, pad, put, V, Q, local, find };
    window.stats = () => ({ screen: VR.ui.screen, panels: panels(), uiDraws: panels() + (VR.ui.pointers.mesh.visible ? 1 : 0), sceneCalls: VR.renderer.info.render.calls, tris: VR.renderer.info.render.triangles });
    idle();
  });
  const run = (fn, ...a) => page.evaluate(fn, ...a);
  const click = async (id, fx, fy) => { await run((i, x, y) => T.click(i, x, y), id, fx, fy); log('[ray]', id, '->', await run(() => VR.ui.screen ?? 'closed')); };
  const poke = async (id, o = {}) => { await run((i, o) => T.poke(i, o.fx, o.fy, o.hand, o.bare), id, o); log(o.bare ? '[finger]' : '[poke]', id, '->', await run(() => VR.ui.screen ?? 'closed')); };
  const idle = () => run(async () => { T.idle(); await T.frames(4); });
  const stats = async (tag) => log(`[stats ${tag}]`, JSON.stringify(await run(() => stats())));
  const still = async (name) => { await idle(); await sleep(700); await shot(name); await stats(name); };
  // a whole board and its side card do not fit a headset's view in one picture: widen it and look their way
  const wide = async (name, yaw = 0, pitch = -.2) => {
    await run((y, p) => { const E = VR.camera.rotation.constructor, q = new T.Q().setFromEuler(new E(p, y, 0, 'YXZ')); fov(88); XRD.quaternion.set(q.x, q.y, q.z, q.w); }, yaw, pitch);
    await still(name); await run(() => { fov(); XRD.quaternion.set(0, 0, 0, 1); });
  };
  const firstrun = async () => { await sleep(2000); await click('stand'); await click('measure'); await click('done'); await click('skip'); await sleep(500); };
  const newCareer = async () => {
    await click('slot:0');
    await page.waitForFunction('VR.modeName === "creator" && VR.ui.screen === "creator"', { timeout: 60000 }); await sleep(2000);
    await click('done'); await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 60000 }); await sleep(800);
  };
  const newCareerBoards = async () => { await click('slot:0'); await page.waitForFunction('VR.modeName === "creator" && VR.ui.screen === "creator"', { timeout: 60000 }); await sleep(2500); };
  const glance = () => run(async () => {                // let go of everything, glance down and turn the left wrist up
    for (const c of ['left', 'right']) for (const b of ['squeeze', 'trigger']) T.pad(c).updateButtonValue(b, 0);
    XRD.controllers.left.updateAxes('thumbstick', 0, 0);
    CLOCK.auto();
    const E = VR.camera.rotation.constructor, q = XRD.quaternion, yaw = new E().setFromQuaternion(new T.Q(q.x, q.y, q.z, q.w), 'YXZ').y;
    const turn = new T.Q().setFromEuler(new E(0, yaw, 0, 'YXZ')), down = new T.Q().setFromEuler(new E(-.7, yaw, 0, 'YXZ'));
    q.set(down.x, down.y, down.z, down.w);
    const L = T.pad('left'); T.put(L, new T.V(-.08, -.27, -.3).applyQuaternion(turn).add(new T.V(XRD.position.x, XRD.position.y, XRD.position.z))); const flat = turn.clone().multiply(new T.Q(.7071, -.7071, 0, 0)); L.quaternion.set(flat.x, flat.y, flat.z, flat.w);
    window.YAW = yaw; await T.frames(30);
    return VR.ui.wrist.active;
  });
  const open = (name) => run(async (n) => { VR.ui.open(n); await T.frames(20); }, name);   // jump between screens, as the debug menu does
  const robots = () => run(() => {
    // one competent-enough player, working the controllers each frame. speed runs the game's own clock faster.
    window.robot = (id) => new Promise((done) => {
      const L = XRD.controllers.left, R = XRD.controllers.right, press = (c, b, v) => c.updateButtonValue(b, v);
      const chest = () => { T.put(L, new T.V(-.2, 1.25, -.36)); T.put(R, new T.V(.2, 1.25, -.36)); };
      const shooting = ['spot3', 'mid', 'ft', 'dunk', 'finish', 'post', 'onevone'];
      VR.speed = id === 'calibrate' ? 1 : id === 'scrimmage' ? 8 : shooting.includes(id) || id === 'pass' || id === 'handles' ? 3 : 5;
      chest();
      let at = 0, next = 0, last = 0, throwing = 0, drilling = false, how = { shots: 0, passes: 0, jumps: 0, throws: 0 };
      if (id === 'handles') Object.defineProperty(VR.play.user.hands, 'state', { configurable: true, get: () => 'dribble', set() {} });
      const step = (now) => {
        // done at a practice card, or back in the career
        drilling ||= VR.modeName === 'practice';
        if (VR.ui.screen === 'drillscore' || VR.ui.screen === 'career' || drilling && VR.modeName !== 'practice') { VR.speed = 1; T.idle(); return done(how); }
        const play = VR.play, M = play?.M, seat = play?.user;
        if (!seat) return VR.session.requestAnimationFrame(step);
        const me = seat.cur, t = M.time, held = M.ball.holder === me;
        if (shooting.includes(id)) {
          if (!at && held && seat.hands.holding && t > next) { press(R, 'b-button', 1); at = t; }
          else if (at && t - at >= .5) { press(R, 'b-button', 0); at = 0; next = t + 1; how.shots++; }
        } else if (id === 'pass') {
          if (!at && held && t > next) { press(L, 'y-button', 1); at = t; }
          else if (at && t - at >= .1) { press(L, 'y-button', 0); at = 0; next = t + 1.2; how.passes++; }
        } else if (id === 'vertical') {
          if (!at && t > (next || (next = t + 5))) { press(R, 'a-button', 1); at = t; }
          else if (at && t - at >= .15) { press(R, 'a-button', 0); at = 0; next = t + 3; how.jumps++; }
        } else if (id === 'handles') {
          // the stick walks you to the ringed spot; the dribble itself is held on
          const g = seat.job.spot, c = VR.camera, f = new T.V(0, 0, -1).applyQuaternion(c.getWorldQuaternion(new T.Q())).setY(0).normalize();
          const dx = g ? g[0] - me.x : 0, dz = g ? g[1] - me.z : 0, d = Math.hypot(dx, dz) || 1, k = Math.min(1, d * 2);
          L.updateAxes('thumbstick', (-dx * f.z + dz * f.x) / d * k, -(dx * f.x + dz * f.z) / d * k);
        } else if (id === 'calibrate') {
          // gather at the chest, squeeze, drive up and forward, open the hand
          if (!at && held && t > next) { chest(); press(R, 'squeeze', 1); at = t; throwing = 0; }
          else if (at && t - at >= .5) {
            const was = throwing, k = Math.min(7, throwing = was ? was + (now - last) * .072 : 1);   // by the clock: an arm is as fast on a slow frame rate
            T.put(R, new T.V(.2 - k * .0018, 1.25 + k * .062, -.36 - k * .042));
            if (was < 6 && throwing >= 6) press(R, 'squeeze', 0);
            if (throwing > 12) { at = 0; next = t + 1.2; how.throws++; chest(); }
          }
          last = now; how.learnt = seat.hands.calib?.n ?? how.learnt;
          if (how.throws > 24) { VR.speed = 1; return done(how); }
        }
        VR.session.requestAnimationFrame(step);
      };
      VR.session.requestAnimationFrame(step);
    });
  });

  if (part === 'menus') {
    await sleep(2500);
    await still('01-firstrun');
    await poke('stand'); await still('02-height');
    await poke('measure'); await still('03-hands');
    await poke('turn:smooth'); await poke('turn:snap');
    await click('done'); await sleep(600); await still('04-tutorial');
    await click('next'); await still('04b-tutorial-shoot'); await click('next'); await still('05-tutorial-pass');
    await click('skip'); await sleep(800);
    await still('06-title');
    await run(() => fov(88)); await still('07-title-wide'); await run(() => fov());
    // the ball on its rack: look down at it, squeeze it up, throw it, watch it come back
    await run(async () => {
      const E = VR.camera.rotation.constructor, q = new T.Q().setFromEuler(new E(-.72, -.5, 0, 'YXZ'));
      T.idle(); XRD.quaternion.set(q.x, q.y, q.z, q.w); await T.frames(8);
    });
    await sleep(400); await shot('08a-rack');
    const took = await run(async () => {
      const m = VR.mode, c = T.pad('right'), ball = () => T.local(VR.stage.ball.position.clone());
      c.quaternion.set(0, 0, 0, 1); T.put(c, ball().add(new T.V(.2, .12, .12)));
      for (let i = 0; i < 4; i++) { await T.frames(3); const gap = ball().sub(T.local(m.hands.pocket(1, new T.V()))); T.put(c, new T.V(c.position.x, c.position.y, c.position.z).add(gap)); }
      await T.frames(3); c.updateButtonValue('squeeze', 1); await T.frames(8);
      return { holding: m.hands.holding, state: m.hands.state };
    });
    log('[ball]', JSON.stringify(took));
    await run(async () => { const c = T.pad('right'); for (let i = 1; i <= 8; i++) { T.put(c, new T.V(c.position.x - .02, c.position.y + .03, c.position.z)); await T.frames(2); } XRD.quaternion.set(0, 0, 0, 1); await T.frames(20); });
    await shot('08b-holding'); log('[menus faded]', await run(() => +VR.ui.fade.toFixed(2)));
    await run(async () => {
      const c = T.pad('right');
      for (let i = 0; i < 6; i++) { T.put(c, new T.V(c.position.x, c.position.y + .025, c.position.z - .06)); await T.frames(1); }
      c.updateButtonValue('squeeze', 0); await T.frames(14); T.idle();
    });
    await shot('08c-thrown'); log('[thrown]', await run(() => JSON.stringify({ state: VR.mode.hands.state, x: +VR.stage.ball.position.x.toFixed(2), y: +VR.stage.ball.position.y.toFixed(2) })));
    await sleep(5000);
    log('[back on rack]', await run(() => VR.mode.resting));
    // hover, then a finger pushing a button in, frame by frame
    await run(() => T.aim('exhibition')); await sleep(400); await shot('08-hover');
    await run(() => { T.idle(); });
    const depth = [.045, .012, .008, .004, .001, .001, .02, .045];
    await run(() => { window.press_ = T.spot('career'); });
    await film('09-press', depth.length, (i) => run(async (z) => { await T.touch(window.press_, z); await T.frames(2); }, depth[i]), 4, 640);
    await sleep(600); await still('10-after-press');
    // put the controllers down: a bare fingertip pushes a button, then point and pinch
    await run(async () => { VR.ui.open('title'); XRD.primaryInputMode = 'hand'; await T.frames(30); });
    await poke('tournament', { bare: true }); await still('10b-finger');
    await poke('back', { bare: true }); await sleep(400);
    await run(async () => {
      const d = XRD.hands.right, from = new T.V(.17, 1.28, -.08);
      const q = new T.Q().setFromUnitVectors(new T.V(0, 0, -1), T.at('practice', .5, .5).sub(from).normalize());
      d.position.set(from.x, from.y, from.z); d.quaternion.set(q.x, q.y, q.z, q.w); await T.frames(8);
      d.updatePinchValue(1); await T.frames(8); d.updatePinchValue(0); await T.frames(10);
    });
    log('[pinch] practice ->', await run(() => JSON.stringify({ screen: VR.ui.screen, hand: VR.ui.pointers.p[1].hand })));
  }

  if (part === 'screens') {
    await firstrun();
    const tryClick = (id, fx) => click(id, fx).catch((e) => log('[miss]', String(e.message).split('\n')[0]));
    const firstId = (prefix) => run((p) => VR.ui.visible.flatMap((q) => q.widgets.map((w) => w.id)).find((i) => i.startsWith(p)), prefix);
    await click('exhibition'); await sleep(400); await click('next:away'); await still('11-exhibition-teams');
    await click('tab:player'); await click('p:2'); await still('12-exhibition-player'); await wide('12b-exhibition-wide', 0, -.45);
    await click('tab:game'); await tryClick('court:1'); await tryClick('qmin:1'); await still('13-exhibition-game');
    await click('tab:sliders'); await run((id) => T.drag(id, .45, .85), await firstId('sl:')); await still('14-exhibition-sliders');
    await click('back'); await click('career'); await still('15-slots');
    await newCareer(); await still('19b-career');
    await click('tab:skills'); await still('19c-skills');
    await click('tab:locker'); await click('kind:accessories'); await click('wear:headband'); await still('19d-locker');
    await click('kind:shoes'); await click('wear:chalk'); await still('19e-locker-shoes');
    await click('kind:titles'); await click('wear:prospect'); await still('19f-locker-titles');
    log('[equipped]', await run(() => JSON.stringify(VR.save.data.rewards.on)));
    await click('tab:next'); await click('skip'); await click('go');
    for (let i = 0; i < 4; i++) { const opt = await firstId('opt:'); if (!opt) break; await click(opt); }
    await run(() => {
      const d = VR.save.data, st = d.careers[d.slot], opp = st.table.findIndex((_, t) => t !== st.team);
      st.phase = 'playoffs'; st.playoffs = { seeds: [st.team, opp], series: [{ a: st.team, b: opp, wa: 2, wb: 1, need: 3 }], champ: null };
      VR.ui.redraw();
    });
    await sleep(2600); await run(() => fov(80)); await still('19g-clincher'); await run(() => fov());
  }

  if (part === 'more') {
    await firstrun();
    await click('tournament'); await still('50-cups');
    await click('cup:driveway'); await still('51-entry'); await click('start'); await still('52-bracket');
    await click('sim'); await sleep(300); await still('53-bracket-after');
    await run(() => {
      const r = VR.save.data.tourney.runs.driveway;
      Object.assign(r, { done: false, won: false, round: 1, rounds: [r.rounds[0], [{ a: r.team, b: r.rounds[0][1].a, wa: 0, wb: 0, need: 1 }]] });
      VR.ui.redraw();
    });
    await run(() => fov(80)); await still('53b-decider');
    await click('sim'); await sleep(300); await still('53c-after-sim'); await run(() => fov());
    log('[cup after sim]', await run(() => JSON.stringify({ run: VR.save.data.tourney.runs.driveway.won, counted: VR.save.data.tourney.won.driveway ?? 0, shoes: !!VR.save.data.rewards.owned['shoes:blacktop'] })));
    await click('back'); await click('custom'); await still('54-custom'); await click('format:groups'); await click('create'); await click('start'); await still('55-groups');
    await open('practice'); await still('56-practice');
    await open('settings'); await still('57-settings');
    await click('tab:audio'); await run(() => T.drag('vol:crowd', .7, .25)); await still('58-audio');
    log('[saved crowd volume]', await run(() => VR.save.data.settings.crowd));
    await click('tab:assists'); await still('59-assists'); await click('tab:display'); await still('59b-display');
  }

  if (part === 'play') {
    await firstrun();
    await click('exhibition'); await sleep(400);
    await click('tipoff');
    await page.waitForFunction('VR.play?.M && !VR.ui.screen', { timeout: 30000 });
    await idle(); await sleep(2500); await shot('20-playing'); await stats('playing');
    // raise the left wrist and look down at it
    await run(async () => {
      const h = XRD.controllers.left; h.position.set(-.06, 1.38, -.32); h.quaternion.set(.7071, -.7071, 0, 0); XRD.quaternion.set(Math.sin(-.3), 0, 0, Math.cos(-.3)); await T.frames(20);
    });
    log('[wrist]', await run(() => JSON.stringify({ active: VR.ui.wrist.active })));
    await sleep(500); await shot('21-wrist'); await stats('wrist');
    await poke('pause'); await run(() => { XRD.quaternion.set(0, 0, 0, 1); }); await sleep(900); await still('22-pause');
    log('[paused]', await run(() => VR.play.paused));
    await click('timeout').catch((e) => log(String(e.message).split('\n')[0]));
    await still('23-timeout');
    await click('go').catch(() => click('resume')); await sleep(600);
    await run(() => VR.play.endQuarter()); await page.waitForFunction('VR.ui.screen === "break"', { timeout: 15000 }); await still('24-quarter');
    await click('go'); await sleep(800);
    await run(() => VR.play.win()); await page.waitForFunction('VR.ui.screen === "gameover"', { timeout: 25000 }); await sleep(600); await still('25-gameover');
    await click('next'); await sleep(2500); await still('26-back');
  }

  if (part === 'net') {
    await firstrun();
    // a line that can be made slow or silent: only what the room sends us is held back
    await run(() => {
      const Real = WebSocket; window.LAG = 0;
      window.WebSocket = class extends Real { set onmessage(f) { super.onmessage = (e) => { if (window.LAG >= 0) window.LAG ? setTimeout(() => f(e), window.LAG) : f(e); }; } };
    });
    await click('online'); await still('30-online');
    await click('host'); await click('skip');
    await page.waitForFunction('VR.ui.screen === "lobby"', { timeout: 10000 });
    const code = await run(() => VR.net.code);
    const { WebSocket } = await import('ws');
    friend = new WebSocket(`ws://localhost:${server.port}`, { origin: 'http://localhost:1' });
    let theirs = null;
    friend.on('message', (d, binary) => { if (!binary) theirs = JSON.parse(d).room?.settings ?? theirs; });
    await once(friend, 'open');
    friend.send(JSON.stringify({ t: 'join', code, name: 'Sam', spec: false }));
    await sleep(400);
    friend.send(JSON.stringify({ t: 'ready', on: true }));
    await sleep(600); await run(() => fov(88)); await still('31-lobby');
    const seen = async (tag) => { await sleep(300); log(`[guest sees ${tag}]`, JSON.stringify(theirs && { ...theirs, sliders: theirs.sliders && { aShot: theirs.sliders.aShot, cShoot: theirs.sliders.cShoot } })); };
    await click('mode:practice'); await click('court:1'); await click('diff:1'); await seen('practice'); await still('32-lobby-practice');
    await click('sliders'); await run(() => T.drag('sl:aShot', .5, .9)); await seen('a dragged slider'); await still('33-host-sliders');
    await click('group:cpu'); await still('33b-host-cpu'); await click('back');
    await click('mode:exhibition'); await click('team:away'); await click('qmin:1'); await click('court:1'); await seen('exhibition');
    await still('34-lobby-exhibition'); await run(() => fov());
    friend.send(JSON.stringify({ t: 'ready', on: true }));
    await sleep(500); await click('start');
    await page.waitForFunction('VR.play?.M && VR.mode === VR.modes.online && !VR.ui.screen', { timeout: 40000 }); await idle(); await sleep(1500);
    // the host's menu, then the pause for everyone
    const raise = () => run(async () => { T.idle(); const h = XRD.controllers.left; h.position.set(-.06, 1.38, -.32); h.quaternion.set(.7071, -.7071, 0, 0); XRD.quaternion.set(Math.sin(-.3), 0, 0, Math.cos(-.3)); await T.frames(20); });
    const level = () => run(async () => { XRD.quaternion.set(0, 0, 0, 1); T.idle(); await T.frames(8); });
    const offers = async (tag) => {
      await raise(); const wrist = await run(() => VR.ui.wrist.panel.widgets.map((w) => w.id).join(' '));
      await poke('pause'); await level(); await sleep(700);
      log(`[${tag}] wrist: ${wrist} | menu: ${await run(() => VR.ui.visible.flatMap((p) => p.widgets.map((w) => w.id)).join(' '))}`);
    };
    await offers('host'); await still('35-host-menu');
    await poke('pauseall'); await page.waitForFunction('VR.ui.screen === "netpause"', { timeout: 8000 }); await sleep(1200); await still('36-paused');
    log('[paused]', await run(async () => { const M = VR.play.M, c = M.clock, t = M.time; await new Promise((r) => setTimeout(r, 800)); return JSON.stringify({ net: VR.net.paused, clockMoved: c !== M.clock }); }));
    await click('resume'); await still('36b-resuming');
    await page.waitForFunction('!VR.ui.screen && !VR.net.paused', { timeout: 8000 }); log('[resumed by button]');
    // a slow line, then a silent one
    await run(() => { window.LAG = 420; }); await page.waitForFunction('VR.ui.world.link.left > 0', { timeout: 15000 }); await sleep(2200);
    await run(() => fov(88)); await shot('37-weak'); log('[rtt]', await run(() => Math.round(VR.net.rtt)));
    await run(() => { window.LAG = -1; }); await sleep(5000); await shot('38-silent'); log('[sign]', await run(() => VR.ui.world.said));
    await run(() => { window.LAG = 0; }); await sleep(7000); log('[sign gone]', await run(() => !VR.ui.world.link.p.visible)); await run(() => fov());
    await raise(); await poke('pause'); await level(); await sleep(700);
    await click('quit'); await click('quit'); await sleep(2500);
    log('[left]', await run(() => JSON.stringify({ mode: VR.modeName, screen: VR.ui.screen, room: VR.net.code })));
    friend.close();
    // a shootaround with nobody else: two on a side cannot inbound, so no timeout anywhere
    await click('online'); await click('host');
    await page.waitForFunction('VR.ui.screen === "lobby"', { timeout: 10000 });
    await click('mode:practice'); await click('start');
    await page.waitForFunction('VR.play?.M?.practice && VR.mode === VR.modes.online && !VR.ui.screen', { timeout: 40000 }); await sleep(1500);
    await offers('shootaround'); await still('38b-shootaround-menu'); await click('quit'); await click('quit'); await sleep(2500);

    // now the other way round: a second headset hosts, and this one is the guest
    const other = await (await browser.createBrowserContext()).newPage();
    await other.evaluateOnNewDocument(() => {
      Element.prototype.requestPointerLock = async () => {}; Document.prototype.exitPointerLock = () => {}; Element.prototype.requestFullscreen = async () => {};
      if (navigator.keyboard) navigator.keyboard.lock = async () => {};
    });
    await other.evaluateOnNewDocument(readFileSync('node_modules/iwer/build/iwer.min.js', 'utf8'));
    await other.evaluateOnNewDocument(() => { const d = new IWER.XRDevice(IWER.metaQuest3, { stereoEnabled: false }); d.installRuntime({ forceInstall: true }); d.position.set(0, 1.65, 0); window.XRD = d; });
    other.on('pageerror', (e) => log('[pageerror host]', String(e.stack ?? e).slice(0, 600)));
    await other.goto(base + url, { waitUntil: 'load', timeout: 60000 });
    await other.waitForFunction('window.READY', { timeout: 60000 }); await other.click('#enter'); await other.waitForFunction('VR.session', { timeout: 10000 });
    const ada = await other.evaluate(() => VR.net.host({ name: 'Ada', settings: { mode: 'exhibition', coop: false, home: 2, away: 5, qmin: 3 } }));
    await page.bringToFront();
    await click('online'); await click('join');
    for (const k of ada) await click('code:' + k);
    await still('39-keypad');
    await click('code:done');
    await page.waitForFunction('VR.ui.screen === "lobby"', { timeout: 10000 }); await sleep(500); await run(() => fov(88)); await still('40-guest-lobby');
    await other.evaluate(() => VR.net.settings({ ...VR.net.room.settings, qmin: 5, court: 'rec' })); await sleep(600); await still('41-guest-lobby-changed');
    await click('sliders'); await still('42-guest-sliders'); await click('back'); await run(() => fov());
    await click('ready'); await sleep(500);
    await other.evaluate(() => VR.net.start());
    await page.waitForFunction('VR.play?.M && VR.mode === VR.modes.online && !VR.ui.screen', { timeout: 40000 });
    await other.waitForFunction("VR.play?.M?.phase === 'live'", { timeout: 60000, polling: 250 });
    await sleep(1000);
    await offers('guest'); await still('43-guest-menu');
    await click('pauseall'); await sleep(500); log('[asked while live]', await run(() => JSON.stringify({ screen: VR.ui.screen, paused: VR.net.paused }))); await still('44-guest-asked');
    await other.evaluate(() => { VR.play.M.phase = 'dead'; });
    await page.waitForFunction('VR.ui.screen === "netpause"', { timeout: 20000 }); await sleep(800); await still('45-guest-paused');
    log('[host screen]', await other.evaluate(() => VR.ui.screen));
    await click('resume');
    await page.waitForFunction('!VR.ui.screen && !VR.net.paused', { timeout: 12000 }); log('[guest resumed it]');
    await other.close();
  }

  if (part === 'practice') {
    await firstrun();
    await click('practice'); await click('drill:free');
    await page.waitForFunction('VR.modeName === "practice" && VR.play?.user && !VR.ui.screen', { timeout: 40000 }); await sleep(2500);
    // hands where a shooter holds the ball, then the shot button: down, up
    await run(async () => {
      for (const [h, x] of [['left', -.2], ['right', .2]]) { T.put(T.pad(h), new T.V(x, 1.25, -.36)); T.pad(h).quaternion.set(0, 0, 0, 1); }
      await T.frames(10);
      const P = VR.play, M = P.M, me = P.user.cur;          // hand it over the way a rebound would
      M.flt = null; M.ball.dribbling = false; M.take(me, 'loose'); M.ball.holder = me;
      await T.frames(40);
    });
    log('[holding]', await run(() => VR.play.user.hands.state));
    await run(() => fov(80)); await sleep(400); await shot('59c-wide-open'); await run(() => fov());
    log('[wide open]', await run(() => VR.ui.world.open));
    await run(() => T.pad('right').updateButtonValue('b-button', 1)); await sleep(500);
    await run(() => T.pad('right').updateButtonValue('b-button', 0)); await sleep(700);
    log('[thrown]', await run(() => JSON.stringify({ kind: VR.play.user.hands.r.kind, card: VR.ui.world.card.left > 0 })));
    await run(() => fov(80)); await shot('60-shot-card'); await stats('shot-card'); await run(() => fov());
    // out again: check the wrist, poke PAUSE, go back to the drill list
    await run(async () => {
      T.idle(); const h = XRD.controllers.left; h.position.set(-.06, 1.38, -.32); h.quaternion.set(.7071, -.7071, 0, 0); XRD.quaternion.set(Math.sin(-.3), 0, 0, Math.cos(-.3)); await T.frames(20);
    });
    await sleep(500); await shot('61-drill-wrist');
    await poke('pause'); await run(() => { XRD.quaternion.set(0, 0, 0, 1); }); await sleep(900); await still('62-drill-pause');
    await click('drills'); await sleep(2000);
    log('[left drill]', await run(() => JSON.stringify({ mode: VR.modeName, screen: VR.ui.screen })));
    await still('63-drill-list');
  }

  if (part === 'drills') {                                // every drill, from the list to its card
    await firstrun();
    await robots();
    const open = ['free', 'calibrate', 'dunk', 'post', 'onevone', 'closeout', 'rebound', 'scrimmage'];
    await click('practice');
    let tab = 'open';
    for (const id of (args.ids || 'ft').split(',')) {
      tab = open.includes(id) ? 'open' : 'drills';
      await click('set:' + tab); await click('drill:' + id);
      await page.waitForFunction('VR.modeName === "practice" && VR.play?.user && !VR.ui.screen', { timeout: 40000 }); await sleep(1500);
      const t0 = Date.now(), how = await run((i) => robot(i), id);
      await sleep(900); await still('d-' + id);
      log(`[drill ${id}]`, `${((Date.now() - t0) / 1000).toFixed(0)}s`, JSON.stringify(how), JSON.stringify(await run((i) => {
        const q = VR.ui.stack[0]?.props ?? {}, kept = JSON.parse(localStorage.getItem('hcvr_save') ?? '{}').rewards?.best ?? {};
        return { screen: VR.ui.screen, score: q.score, prev: q.prev, fresh: q.fresh, saved: kept['drill:' + i] };
      }, id)));
      if (await run(() => VR.ui.screen !== 'drillscore')) break;
      if (args.again === id) {
        await click('again');
        await page.waitForFunction('VR.modeName === "practice" && VR.play?.user && !VR.ui.screen', { timeout: 40000 }); await sleep(1500);
        await run((i) => robot(i), id); await sleep(900); await still(`d-${id}-again`);
        log(`[again ${id}]`, await run(() => JSON.stringify({ score: VR.ui.stack[0].props.score, prev: VR.ui.stack[0].props.prev, fresh: VR.ui.stack[0].props.fresh })));
      }
      await click('drills');
    }
    await still('d-list-' + tab);
  }

  if (part === 'career') {                                // title, Career, an empty slot, the life-size creator, the combine
    await firstrun(); await robots();
    const inside = () => page.waitForFunction('VR.modeName === "creator" && VR.ui.screen === "creator" && VR.modes.creator.c?.fig', { timeout: 60000 });
    const where = () => run(() => JSON.stringify({ mode: VR.modeName, screen: VR.ui.screen, saved: VR.save.data.careers.map((c) => c?.player?.name ?? null) }));
    const has = (id) => run((i) => VR.ui.visible.some((p) => p.widgets.some((w) => w.id === i)), id);
    const onPage = async (id) => { for (let i = 0; i < 4 && !(await has(id)); i++) await click('more'); };
    await still('70-title'); await click('career'); await still('71-slots');
    await click('slot:0'); await inside(); await sleep(3000); await run(() => fov(88)); await still('72-creator'); await run(() => fov());
    await still('72b-creator-headset');
    await click('cancel'); await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 30000 }); await sleep(800);
    log('[back button]', await where()); await still('73-back-to-slots');
    await click('slot:0'); await inside(); await sleep(1500);
    await run(async () => { XRD.controllers.right.updateButtonValue('b-button', 1); await T.frames(4); XRD.controllers.right.updateButtonValue('b-button', 0); });
    await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 30000 }); await sleep(800);
    log('[B button]', await where());
    await click('slot:0'); await inside(); await sleep(2000);
    await onPage('o:name'); await click('o:name'); for (let i = 0; i < 24; i++) await click('kb:del');
    for (const k of 'JO VALE') await click(k === ' ' ? 'kb:space' : 'kb:' + k);
    await click('kb:done');
    await onPage('o:num:1'); await poke('o:num:1'); await onPage('o:hand:1'); await click('o:hand:1');
    await onPage('o:pos:1'); await click('o:pos:1');
    await click('group:Body'); await sleep(1800); await run((i) => T.drag(i, .5, .8), 'o:cm').catch((e) => log('[miss]', String(e.message).split('\n')[0]));
    await click('group:Hair'); await sleep(1800); await run(() => fov(88)); await still('74-creator-hair'); await run(() => fov());
    await click('group:Shoes'); await sleep(1800); await run(() => fov(88)); await still('75-creator-shoes'); await run(() => fov());
    await click('group:Scouting'); await sleep(1800); await run(() => fov(88)); await still('76-creator-scouting'); await run(() => fov());
    await poke('done'); await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 60000 }); await sleep(1200);
    log('[done]', await run(() => { const d = VR.save.data, st = d.careers[d.slot], q = st.player; return JSON.stringify({ slot: d.slot, phase: st.phase, name: q.name, num: q.num, hand: q.hand, pos: q.pos, cm: q.cm, custom: q.look?.custom, hair: q.look?.hair }); }));
    await run(() => fov(88)); await still('77-combine'); await run(() => fov());
    const order = ['spot3', 'mid', 'ft', 'finish', 'handles', 'pass', 'lockdown', 'vertical'];
    for (let n = 0; n < order.length && await has('drill'); n++) {
      const id = await run((o) => { const d = VR.save.data, c = d.careers[d.slot].combine; return o.find((k) => c[k] === undefined); }, order);
      await click('drill');
      await page.waitForFunction('VR.modeName === "practice" && VR.play?.user && !VR.ui.screen', { timeout: 40000 }); await sleep(1200);
      const t0 = Date.now(), how = await run((i) => robot(i), id);
      await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 30000 }); await sleep(1200);
      log(`[combine ${id}]`, `${((Date.now() - t0) / 1000).toFixed(0)}s`, JSON.stringify(how), await run((i) => { const d = VR.save.data; return JSON.stringify({ score: d.careers[d.slot].combine[i], mode: VR.modeName }); }, id));
      if (n === 0) { await run(() => fov(88)); await still('78-combine-next'); await run(() => fov()); }
    }
    await run(() => fov(88)); await still('79-draft'); await run(() => fov());
    if (await has('go')) await click('go');
    for (let i = 0; i < 4; i++) { const opt = await run(() => VR.ui.visible.flatMap((q) => q.widgets.map((w) => w.id)).find((w) => w.startsWith('opt:'))); if (!opt) break; await click(opt); }
    await run(() => fov(88)); await still('79b-first-game'); await run(() => fov());
    log('[end]', await where());
  }

  if (part === 'save') {                                  // back up, change something, bring the backup back
    const out = path.resolve('_tmp/out'), cdp = await browser.target().createCDPSession();
    await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: out });
    for (const f of readdirSync(out)) if (f.startsWith('heat-check-save')) rmSync(path.join(out, f));
    await firstrun();
    await click('career'); await newCareer();
    await run(() => VR.ui.open('title')); await sleep(400);
    await click('settings'); await click('tab:save'); await still('80-save-tab');
    await click('export'); await sleep(900); await still('80b-exported');
    const file = readdirSync(out).find((f) => f.startsWith('heat-check-save'));
    log('[downloaded]', file, file ? readFileSync(path.join(out, file), 'utf8').slice(0, 14) : '');
    const names = () => run(() => VR.save.data.careers.map((c) => c?.player.name ?? '-').join(', '));
    // lose the career, so there is something for the backup to bring back
    await run(() => { VR.save.data.careers[0] = null; VR.save.write(); });
    const pick = async (path_) => {
      await run(() => T.aim('import')); await run(() => T.trigger(1));
      await run(() => XRD.controllers.right.updateButtonValue('trigger', 0));
      await page.waitForSelector('#hc-import input[type=file]', { timeout: 8000 });
      await shot('81-pick-sheet');
      await (await page.$('#hc-import input[type=file]')).uploadFile(path_);
      await sleep(800);
    };
    const back = async () => {
      await shot('82-got-it'); await page.click('#enter');
      await page.waitForFunction('VR.session && VR.ui.screen === "importsave"', { timeout: 10000 }); await run(() => T.frames(20)); await sleep(500);
    };
    const bad = path.join(out, 'not-a-save.txt'); writeFileSync(bad, 'hello');
    await pick(bad);
    log('[bad file]', await page.$eval('#hc-import [role=status]', (e) => e.textContent), await names());
    await shot('81b-bad-file'); await page.click('#hc-import button[type=button]');
    log('[cancelled]', await run(() => !document.getElementById('hc-import')));
    await page.click('#enter'); await page.waitForFunction('VR.session && VR.ui.screen', { timeout: 10000 }); await run(() => T.frames(20));
    await run(() => VR.ui.open('settings', { tab: 'save' })); await run(() => T.frames(20));
    await pick(path.join(out, file)); await back(); await still('83-confirm');
    log('[before confirm]', await names());
    await poke('keep'); log('[kept]', await names());
    await pick(path.join(out, file)); await back(); await click('replace'); await sleep(600); await still('84-replaced');
    log('[replaced]', await names());
    log('[sheet gone]', await run(() => !document.getElementById('hc-import')));
  }

  if (part === 'rest') {                                  // everything the other parts walk past
    await firstrun();
    await click('settings'); await click('tab:body'); await still('70-settings-body');
    await click('height'); await still('71-height-again'); await run(() => VR.ui.open('title')); await sleep(500);
    await click('career'); await newCareer();
    await click('tab:next'); await click('skip'); await click('go'); await sleep(500);
    for (const t of ['next', 'schedule', 'standings', 'goals']) { await click('tab:' + t); await still('72-career-' + t); }
    await click('tab:next'); await click('train'); await still('73-training');
    await run(() => VR.ui.open('title')); await sleep(500);
    await click('tournament'); await click('custom'); await click('format:ladder'); await click('create'); await click('start'); await still('74-ladder');
    await run(() => VR.ui.open('title')); await sleep(500);
    await click('exhibition'); await sleep(400); await click('tipoff');
    await page.waitForFunction('VR.play?.M && !VR.ui.screen', { timeout: 30000 }); await idle(); await sleep(2000);
    await run(async () => { const h = XRD.controllers.left; h.position.set(-.06, 1.38, -.32); h.quaternion.set(.7071, -.7071, 0, 0); XRD.quaternion.set(Math.sin(-.3), 0, 0, Math.cos(-.3)); await T.frames(20); });
    await poke('pause'); await run(() => { XRD.quaternion.set(0, 0, 0, 1); }); await sleep(900);
    await click('box'); await still('75-pause-box'); await click('back');
    await click('settings'); await still('76-pause-settings'); await click('back');
    await click('resume'); await sleep(500);
    log('[resumed]', await run(() => JSON.stringify({ screen: VR.ui.screen, paused: VR.play.paused })));
    // the big board is the match's own: give it a score and look up
    await run(async () => {
      const M = VR.play.M, me = VR.play.user.cur; M.score[0] = 12; M.score[1] = 7;
      me.place(me.side * 12.5, 0, me.side > 0 ? Math.PI / 2 : -Math.PI / 2);   // by the baseline, then turn round and look up
      await T.frames(30);
      const q = new T.Q().setFromEuler(new (VR.camera.rotation.constructor)(.66, Math.PI, 0, 'YXZ')); XRD.quaternion.set(q.x, q.y, q.z, q.w); await T.frames(40);
    });
    await sleep(800); await run(() => fov(75)); await shot('77-jumbo'); await run(() => fov());
  }

  // z -.32: the emulator's grip sits 6 cm behind the controller and turned, so farther out reads as past arm's length
  const wristUp = () => run(async () => { const h = XRD.controllers.left; h.position.set(-.06, 1.38, -.32); h.quaternion.set(.7071, -.7071, 0, 0); XRD.quaternion.set(Math.sin(-.3), 0, 0, Math.cos(-.3)); await T.frames(20); });
  const level = () => run(() => { XRD.quaternion.set(0, 0, 0, 1); });
  const playing = () => page.waitForFunction('VR.modeName !== "practice" && VR.modeName !== "title" && VR.play?.M && !VR.ui.screen', { timeout: 60000 });
  const drilling = () => page.waitForFunction('VR.modeName === "practice" && VR.play?.user && !VR.ui.screen', { timeout: 60000 });
  const signs = () => run(() => { const w = VR.ui.world; return JSON.stringify({ screen: VR.ui.screen ?? null, toast: w.ticker.p.visible, call: w.call.p.visible, note: !!w.noted }); });
  const ids = () => run(() => VR.ui.visible.flatMap((p) => p.widgets.map((w) => w.id)).join(' '));
  const throwItIn = () => run(() => robot('calibrate'));
  const learnt = () => run(() => !!localStorage.getItem('hcvr_throw'));

  if (part === 'gate') {                                  // the shot offer, quiet menus, the wrist job, recalibrate
    await firstrun(); await robots();
    await click('exhibition'); await sleep(400); await click('tipoff'); await still('90-shotcheck');
    await click('back'); await click('tipoff'); await playing(); await idle(); await sleep(3000);   // offered once, however you leave it
    log('[in play]', await signs(), await run(() => VR.play.user.job?.text));
    await wristUp(); await page.waitForFunction('VR.play.user.job?.text && VR.play.M.phase === "live"', { timeout: 20000 }); await run(() => T.frames(3)); await shot('91-wrist-job');
    log('[job on wrist]', await run(() => JSON.stringify({ job: VR.play.user.job?.text, active: VR.ui.wrist.active })));
    await run(() => VR.ui.toast('This one must not sit on the menu', 8000)); await run(() => T.frames(10));
    log('[toast in play]', await signs());
    await poke('pause'); await level(); await sleep(900); await still('92-paused-quiet');
    log('[toast in pause]', await signs());
    await click('settings'); await click('tab:body'); await still('93-recal-in-game'); await click('back');
    await click('quit'); await click('quit'); await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "title"', { timeout: 30000 }); await sleep(600);
    await click('settings'); await click('tab:body'); await still('94-recal-home');
    await click('recal'); await drilling(); await sleep(1500);
    let t0 = Date.now(); log('[recal throws]', JSON.stringify(await throwItIn()), `${((Date.now() - t0) / 1000).toFixed(0)}s`);
    await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "settings"', { timeout: 30000 }); await sleep(900);
    await shot('95-recal-done'); log('[learnt]', await learnt(), await signs());
    // a second new player, who takes the offer
    await run(() => { localStorage.removeItem('hcvr_throw'); localStorage.removeItem('hcvr_learn'); VR.save.data.settings.armAsked = false; VR.ui.open('title'); return T.frames(20); });
    await click('exhibition'); await sleep(400); await click('tipoff'); await click('learn'); await drilling(); await sleep(1500);
    await wristUp(); await poke('pause'); await level(); await sleep(700); await still('96-pause-in-offer'); log('[pause buttons]', await ids());
    await click('resume');
    t0 = Date.now(); log('[offer throws]', JSON.stringify(await throwItIn()), `${((Date.now() - t0) / 1000).toFixed(0)}s`);
    await playing(); await sleep(1500); await shot('97-into-the-game'); log('[after offer]', await learnt(), await run(() => VR.modeName), await signs());
  }

  if (part === 'look') {                                  // restyle the player you have; studio buttons on every tab
    await firstrun();
    await click('career'); await newCareer();
    const me = () => run(() => { const q = VR.save.data.careers[VR.save.data.slot].player; return JSON.stringify({ name: q.name, num: q.num, pos: q.pos, cm: q.cm, kg: q.kg, ovr: q.ovr, hair: q.look.hair, tone: q.look.tone, seed: q.look.seed }); });
    const inside = () => page.waitForFunction('VR.modeName === "creator" && VR.ui.screen === "creator" && VR.modes.creator.c?.fig', { timeout: 60000 });
    await still('a0-career'); log('[before]', await me());
    await click('restyle'); await inside(); await sleep(2500);
    await run(() => fov(88)); await still('a1-restyle'); await run(() => fov()); log('[edit buttons]', await ids());
    await click('roll'); await sleep(1500); await click('group:Hair'); await sleep(1200);
    await click('roll'); await sleep(1500); await click('undo'); await sleep(1200); await click('roll'); await sleep(1500);
    await click('before'); await sleep(900); await run(() => fov(88)); await still('a2-before-on-hair'); await run(() => fov());
    await click('before'); await poke('mirror'); await sleep(900); await run(() => fov(88)); await still('a3-mirror-on-hair'); await run(() => fov());
    await click('mirror'); await click('group:Body'); await sleep(900); log('[body tab]', await ids());
    await click('done'); await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 60000 }); await sleep(900);
    await shot('a4-saved'); log('[after]', await me(), await signs());
    log('[stored]', await run(() => { const q = JSON.parse(localStorage.getItem('hcvr_save')).careers[0].player; return JSON.stringify({ name: q.name, hair: q.look.hair, seed: q.look.seed, cm: q.cm }); }));
    // and the new-player creator still has its scouting report
    await run(() => VR.ui.open('slots')); await run(() => T.frames(20)); await click('slot:1'); await inside(); await sleep(2000);
    await run(() => fov(88)); await still('a5-new-player'); await run(() => fov()); log('[new buttons]', await ids());
  }

  if (part === 'cold') {                                  // a brand-new player: page to first basket, real inputs only
    let presses = 0;
    const press = async (id) => { presses++; await click(id); };
    const look = async (name) => { await run(() => fov(80)); await sleep(350); await shot(name); await run(() => fov()); log('[at]', age(), name, `${presses} presses`); };
    await robots();
    await run(() => {                                     // observers: everything the game tells the player
      window.said = []; const w = VR.ui.world, t = w.toast.bind(w), s = w.say.bind(w), born = performance.now();
      const note = (k, x) => said.push(`${((performance.now() - born) / 1000).toFixed(0)}s ${k}: ${x}`);
      w.toast = (x, ms, n) => { note(VR.ui.isOpen && !n ? 'toast(hidden)' : 'toast', x); return t(x, ms, n); };
      w.say = (x, y) => { note('call', `${x} ${y ?? ''}`); return s(x, y); };
      const attach = w.attach.bind(w); w.attach = (p) => { attach(p); note('attach', `${p ? VR.modeName : 'none'}, ticker ${w.ticker.left.toFixed(1)}`); };
    });
    await sleep(1500); await look('c01-first-look');
    await press('stand'); await look('c02-height');
    await press('measure'); await look('c03-hands');
    await press('done'); await sleep(500); await look('c04-tutorial');
    for (let i = 0; i < 5; i++) await press('next');       // a first-timer reads the cards
    await look('c05-last-card'); await press('next'); await sleep(900); await look('c06-title');
    await press('exhibition'); await sleep(600); await look('c07-exhibition');
    await press('tipoff'); await sleep(600); await look('c08-shot-offer');
    let t = Date.now();
    await press('learn');
    await page.waitForFunction('VR.modeName === "practice" && VR.play?.user && !VR.ui.screen', { timeout: 60000 });
    log('[drill load]', `${((Date.now() - t) / 1000).toFixed(1)}s`); await sleep(900); await look('c09-calibrate-start');
    t = Date.now(); log('[throws]', JSON.stringify(await run(() => robot('calibrate'))), `${((Date.now() - t) / 1000).toFixed(0)}s`);
    t = Date.now();
    await page.waitForFunction('VR.modeName === "exhibition" && VR.play?.M && !VR.ui.screen', { timeout: 60000 });
    log('[game load]', `${((Date.now() - t) / 1000).toFixed(1)}s`); await sleep(400); await look('c10-tip-off');
    log('[note at tip-off]', await run(() => { const w = VR.ui.world; return JSON.stringify({ noted: w.noted, left: +w.ticker.left.toFixed(2), visible: w.ticker.p.visible, sameGame: w.play === VR.play }); }));
    // then play it: get near the basket, raise a hand for the ball, catch it, turn to the rim, shoot
    await run(() => {
      const HX = 12.725, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), Y = new T.V(0, 1, 0);
      window.run_ = { yaw: 0, at: 0, next: 0, frame: 0, shots: 0, passes: 0, catches: 0, calls: 0, jobs: [], events: [] };
      const G = window.run_, L = XRD.controllers.left, R = XRD.controllers.right;
      const note = (x) => G.events.push(`${VR.play.M.time.toFixed(1)} ${x}`);
      // hands are given relative to where your head is turned
      const hand = (c, x, y, z, far = .035) => {
        const was = new T.V(c.position.x, c.position.y, c.position.z);
        T.put(c, new T.V(x, y, z).applyAxisAngle(Y, G.yaw).sub(was).clampLength(0, far).add(was)); c.quaternion.set(0, Math.sin(G.yaw / 2), 0, Math.cos(G.yaw / 2));
      };
      const chest = (far) => { hand(L, -.2, 1.25, -.36, far); hand(R, .2, 1.25, -.36, far); };
      let had = false, grip = 0, pass = 0, watch = 0;
      VR.play.on('*', (d, type) => { if (watch && VR.play.M.time < watch && !['sfx', 'bounce', 'dribble', 'squeak', 'step', 'net'].includes(type)) note(`event ${type}${d?.k ? ' ' + d.k : ''}${d?.by?.p ? ' ' + d.by.p.last : ''}`); });
      const squeeze = (v) => { if (v !== grip) { grip = v; L.updateButtonValue('squeeze', v); R.updateButtonValue('squeeze', v); } };
      G.step = () => {
        const play = VR.play, M = play?.M, seat = play?.user;
        if (!seat || VR.ui.screen || G.stop) { L.updateAxes('thumbstick', 0, 0); G.done = VR.ui.screen ?? 'stopped'; return; }
        const me = seat.cur, ball = M.ball.s, mine = M.ball.holder === me, rimX = me.side * HX;
        const cam = VR.camera.getWorldPosition(new T.V()), f = new T.V(0, 0, -1).applyQuaternion(VR.camera.getWorldQuaternion(new T.Q())).setY(0).normalize();
        const facing = Math.atan2(-f.x, -f.z);
        const turn = (x, z, k = .12) => { const err = wrap(Math.atan2(-(x - cam.x), -(z - cam.z)) - facing); G.yaw += err * k; XRD.quaternion.set(0, Math.sin(G.yaw / 2), 0, Math.cos(G.yaw / 2)); return Math.abs(err); };
        const walk = (x, z) => { const dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz), k = d < .35 ? 0 : Math.min(1, d); L.updateAxes('thumbstick', k ? (-dx * f.z + dz * f.x) / d * k : 0, k ? -(dx * f.x + dz * f.z) / d * k : 0); return d; };
        if (M.flt?.type === 'pass' && M.flt.to === me && G.seen !== M.flt) { G.seen = M.flt; watch = M.time + 2; note('pass coming to me'); }
        if (seat.job.key !== G.key) { G.key = seat.job.key; if (seat.job.text) G.jobs.push(seat.job.text); }
        if (me.st.pts > 0) { note(`SCORED ${me.st.pts}`); G.done = 'basket'; return; }
        if (!G.spied) {                                    // why the ball leaves: log what takes it
          G.spied = true;
          const spy = (o, k, say) => { const was = o[k].bind(o); o[k] = (...a) => { const x = say(...a); if (x) note(x); return was(...a); }; };
          spy(seat.hands, 'launch', () => 'hands let go'); spy(seat.hands, 'strip', () => 'stripped');
          spy(M, 'turn', (h, why) => h === seat.cur && `turnover: ${why}`);
        }
        if (mine !== had) {
          had = mine; watch = M.time + 2;
          if (mine) { G.calling = false; G.catches++; G.next = M.time + .15; note(`have the ball, ${Math.hypot(rimX - me.x, me.z).toFixed(1)} m out, ${M.phase}`); }
          else note(`ball gone to ${M.ball.holder?.p.last ?? 'nobody'}, ${M.phase}, hands ${seat.hands.state}`);
        }
        if (G.check && M.time > G.check) { G.check = 0; const r = seat.hands.r; note(`released as ${r?.kind}${r?.quality ? ` depth ${r.quality.depth.toFixed(2)} side ${r.quality.side.toFixed(2)}` : ''}`); }
        if (G.at) {                                        // mid-shot: the B button, held and let go (a real input, no throwing motion)
          L.updateAxes('thumbstick', 0, 0); chest();
          if (M.time - G.at >= G.hold) { R.updateButtonValue('b-button', 0); G.at = 0; G.next = M.time + 1; G.check = M.time + .15; G.shots++; watch = M.time + 2.5; note(`shot from ${Math.hypot(rimX - me.x, me.z).toFixed(1)} m`); }
        } else if (pass) {                                 // chest pass: both hands out, then open
          hand(L, -.2, 1.25, -.36 - pass * .07, 1); hand(R, .2, 1.25, -.36 - pass * .07, 1);
          if (++pass === 5) { squeeze(0); G.passes++; note('passed it on'); }
          if (pass > 8) { pass = 0; G.next = M.time + 1; chest(); }
        } else if (mine && seat.hands.holding) {
          const far = Math.hypot(rimX - me.x, me.z), err = turn(rimX, 0);
          L.updateAxes('thumbstick', 0, 0); chest(); squeeze(1);
          if (M.time > G.next && err < .08 && M.phase !== 'tip') {
            if (far < 8) { G.at = M.time; G.hold = .42 + Math.random() * .16; R.updateButtonValue('b-button', 1); } else pass = 1;
          }
        } else if (mine) {                                 // dribbling or at my feet: pick it up
          chest(); G.pick = (G.pick ?? 0) + 1; squeeze(G.pick % 40 < 20 ? 1 : 0);
          hand(R, .1, Math.max(.3, ball.y - cam.y + 1.65), -.3);
        } else if (seat.job.key === 'catch' || M.flt?.type === 'pass' && M.flt.to === me) {
          L.updateAxes('thumbstick', 0, 0); turn(ball.x, ball.z, .3);
          const near = Math.hypot(ball.x - me.x, ball.z - me.z) < 1.3;
          if (near) for (const [c, x] of [[L, -.1], [R, .1]]) { const at = T.local(new T.V(ball.x, ball.y, ball.z)), was = new T.V(c.position.x, c.position.y, c.position.z); T.put(c, at.add(new T.V(x, 0, 0).applyAxisAngle(Y, G.yaw)).sub(was).clampLength(0, .07).add(was)); }
          else if (!G.calling) chest();                    // a raised hand stays up as the target
          squeeze(near ? 1 : 0);
        } else if (M.poss === me.team && M.phase !== 'tip') {
          // my side has it: stand 4 m from their rim and put a hand up
          const d = walk(rimX - me.side * 4.1, me.z < 0 ? -1.6 : 1.6);
          turn(M.ball.holder?.x ?? ball.x, M.ball.holder?.z ?? ball.z); squeeze(0);
          if (d >= 2.5) { chest(); G.calling = false; }
          else { hand(L, -.2, 1.25, -.36); hand(R, .28, 2.0, -.25); if (!G.calling) { G.calling = true; G.calls++; } }
        } else {                                           // defending, or a loose ball nearby
          const loose = !M.ball.holder && Math.hypot(ball.x - me.x, ball.z - me.z) < 3;
          const m = seat.job.mark, s = seat.job.spot;
          walk(loose ? ball.x : s ? s[0] : m ? m.x + (m.side * HX - m.x) * .12 : me.x, loose ? ball.z : s ? s[1] : m ? m.z * .9 : me.z);
          turn(ball.x, ball.z); squeeze(loose && Math.hypot(ball.x - me.x, ball.z - me.z) < .8 ? 1 : 0);
          hand(L, -.35, 1.7, -.3); hand(R, .35, 1.7, -.3);
        }
        VR.session.requestAnimationFrame(G.step);
      };
      VR.session.requestAnimationFrame(G.step);
    });
    // quick=1 is a probe, not a cold run: it shortens the quarter to look at the card between quarters
    if (args.quick) await run(() => {
      VR.play.M.clock = 20; window.opens = []; const o = VR.ui.open.bind(VR.ui); VR.ui.open = (n, props) => { opens.push(`${n}@${VR.play.M.time.toFixed(1)}`); return o(n, props); };
    });
    t = Date.now();
    const snaps = { ball: false, shot: false };
    while (Date.now() - t < 420000) {
      const now = await run(() => ({ done: run_.done, ball: VR.play?.M.ball.holder === VR.play?.user?.cur, shots: run_.shots }));
      if (now.done && ['break', 'timeout'].includes(now.done)) {      // a card between quarters: press on, as anyone would
        await sleep(900); await shot('c-' + now.done); log('[at]', age(), 'card', now.done);
        const card = () => run(() => {
          const u = VR.ui, c = VR.camera, at = c.getWorldPosition(new T.V()), f = c.getWorldDirection(new T.V()), r = u.pointers.p[1];
          return JSON.stringify({ screen: u.screen, brk: VR.play.brk?.t?.toFixed(1) ?? null, fade: +u.fade.toFixed(2), ray: { on: r.on, hit: r.hit, near: r.near }, rig: VR.rig.position.toArray().map((x) => +x.toFixed(1)),
            panels: u.visible.map((p) => { const d = p.getWorldPosition(new T.V()).sub(at); return { pop: +p.pop.toFixed(2), far: +d.length().toFixed(2), off: +(d.angleTo(f) * 57.3).toFixed(0) }; }) });
        });
        log('[card]', await card());
        await press('go').catch((e) => log('[card gone]', String(e.message).split('\n')[0]));
        if (await run(() => VR.ui.screen === 'break')) log('[card stayed]', await card());
        if (args.quick) break;
        await run(() => { run_.done = undefined; VR.session.requestAnimationFrame(run_.step); }); continue;
      }
      if (now.done) break;
      if (now.ball && !snaps.ball) { snaps.ball = true; await shot('c11-my-first-ball'); log('[at]', age(), 'first ball'); }
      if (now.shots && !snaps.shot) { snaps.shot = true; await shot('c12-first-shot'); log('[at]', age(), 'first shot'); }
      await sleep(400);
    }
    await sleep(600); await shot('c13-end'); log('[at]', age(), 'end', `${presses} presses`);
    const g = await run(() => { run_.stop = true; const u = VR.play.user.cur; return { done: run_.done, shots: run_.shots, passes: run_.passes, catches: run_.catches, calls: run_.calls, jobs: run_.jobs, events: run_.events, pts: u.st.pts, score: VR.play.M.score, clock: VR.play.M.clock, screen: VR.ui.screen ?? null }; });
    log('[game]', JSON.stringify({ done: g.done, pts: g.pts, shots: g.shots, passes: g.passes, catches: g.catches, calls: g.calls, score: g.score, clock: +g.clock.toFixed(0), screen: g.screen }));
    log('[events]', g.events.join(' | ')); log('[jobs]', g.jobs.join(' > '));
    log('[told]', '\n  ' + (await run(() => said)).join('\n  '));
  }

  if (part === 'throws') {                                // a brand-new player who only points and throws
    const who = args.who || 'average', started = Date.now(), poll = { timeout: 90000, polling: 100 };
    let presses = 0;
    const secs = () => run(() => +CLOCK.secs.toFixed(1));
    const press = async (id) => { presses++; await click(id); };
    const look = async (name, why = '') => { await shot(`t-${who}-${name}`); log('[at]', `${await secs()}s`, name, `${presses} presses`, why); };
    await run((who) => {
      fov(88);
      const G = window.TG = { F: BOT.frame(), who, told: [], throws: [], passes: [], deads: [], n: 0, used: 0, shots: 0, thrown: 0, got: 0, balls: 0, lastBall: 0 };
      const at = () => CLOCK.secs.toFixed(1);
      G.note = (x) => { G.told.push(`${at()} ${x}`); if (x.includes('your wrist')) G.cue = CLOCK.secs; };
      const w = VR.ui.world, toast = w.toast.bind(w), say = w.say.bind(w);
      w.toast = (x, ms, n) => { G.note(`${n ? 'note' : VR.ui.isOpen && VR.ui.screen !== 'loading' ? 'toast(hidden)' : 'toast'}: ${x}`); return toast(x, ms, n); };
      w.say = (x, y) => { G.note(`call: ${x} ${y ?? ''}`); return say(x, y); };
      // the wrist menu coming up when nobody asked for it is worth knowing about
      const wr = VR.ui.wrist, wf = wr.frame.bind(wr);
      wr.frame = (dt) => { const was = wr.active; wf(dt); if (wr.active && !was) G.note('WRIST MENU UP'); };
    }, who);

    await sleep(1500); await look('01-first-page');
    await press('stand'); await look('02-height');
    await press('measure'); await look('03-hands');
    await press('done'); await sleep(500); await look('04-tutorial');
    for (let i = 0; i < 5; i++) await press('next');
    await sleep(400); await look('04b-wrist-card');
    await press('next'); await sleep(900); await look('05-title');
    await press('exhibition'); await sleep(600); await look('06-exhibition');
    await press('tab:player'); await press('p:1'); await look('07-picked');
    await press('tipoff'); await sleep(600); await look('08-shot-offer');
    let t = Date.now();
    await press('learn');
    await page.waitForFunction('VR.modeName === "practice" && VR.play?.user && !VR.ui.screen', poll);
    log('[drill load]', `${((Date.now() - t) / 1000).toFixed(1)}s`); await sleep(1200); await look('09-calibrate');

    // calibrate by throwing
    await run(() => CLOCK.manual());
    let firstThrow = null;
    for (let i = 0; i < 24; i++) {
      const r = await run(() => {
        const G = TG, B = BOT, F = G.F, t0 = CLOCK.secs;
        if (B.run(F, 12, B.holdScript(G.who, B.hoop), () => VR.play.user.hands.holding) == null) return { stuck: `no ball in 12 s, hands ${VR.play.user.hands.state}, job ${VR.play.user.job.text}` };
        B.run(F, .9, B.holdScript(G.who, B.hoop));
        const wait = CLOCK.secs - t0, when = CLOCK.secs, a = B.attempt(F, G.who, 'shot');
        B.run(F, .2, null);
        const q = VR.play.user.hands.r.quality;
        return { gain: VR.play.user.hands.cal?.gain, arc: +(q.arc * 57.3).toFixed(0), speed: +q.speed.toFixed(2), depth: +q.depth.toFixed(2), side: +q.side.toFixed(2), wait: +wait.toFixed(1), when: +when.toFixed(1), kind: a.releases.map((x) => x.kind).join('+') || (a.stillHeld ? 'never left' : 'none'), made: a.score, flight: a.flight, job: VR.play.user.job.text, done: VR.play.user.calibrated };
      });
      if (r.stuck) { log('[calibrate STUCK]', r.stuck); await look('10-calibrate-stuck'); break; }
      firstThrow ??= { s: r.when, presses };
      log(`[calibrate ${i + 1}]`, JSON.stringify(r));
      if (i === 0) await look('10-first-throw');
      if (i === 4) await look('11-fifth-throw');
      if (r.done) break;
    }
    await look('12-calibrated');
    t = Date.now(); await run(() => CLOCK.auto());
    for (let i = 0; i < 40; i++) {
      if (await run(() => VR.modeName === 'exhibition' && !!VR.play?.M && !VR.ui.screen)) break;
      await sleep(1000); if (i % 3 === 1) await look(`13-wait-${i}`, await run(() => `mode ${VR.modeName} screen ${VR.ui.screen}`));
    }
    await page.waitForFunction('VR.modeName === "exhibition" && !!VR.play?.M && !VR.ui.screen', poll);
    log('[game load]', `${((Date.now() - t) / 1000).toFixed(1)}s`); await sleep(400); await look('14-tip-off');

    // the game: take what it gives. Catch, shoot and pass with the hands; the stick walks
    await run(() => {
      CLOCK.manual();
      const G = TG, B = BOT, F = G.F, HX = 12.725, V = VR.camera.position.constructor, Q = VR.camera.quaternion.constructor;
      G.lastBall = CLOCK.secs; G.began = CLOCK.secs;
      const mateFor = (me) => {                              // the most open team mate within a comfortable pass
        const M = VR.play.M, foes = M.on[1 - me.team];
        return M.on[me.team].filter((h) => h !== me).map((h) => { const d = Math.hypot(h.x - me.x, h.z - me.z); return { h, k: Math.min(3, ...foes.map((o) => Math.hypot(o.x - h.x, o.z - h.z))) - (d < 2.5 || d > 9 ? 3 : 0) }; }).sort((a, b) => b.k - a.k)[0].h;
      };
      const reach = (s) => {                                 // both hands to the ball and squeeze
        const at = T.local(new V(s.x, s.y, s.z)), R = new V(1, 0, 0).applyQuaternion(F.head.q).setY(0).normalize();
        for (const i of [0, 1]) { const h = F.hands[i], d = at.clone().addScaledVector(R, i ? .13 : -.13).sub(h.p).clampLength(0, 2.4 / 72); h.p.add(d); h.grip = h.p.distanceTo(at) < .3 ? 1 : 0; }
      };
      G.game = (max) => {
        const from = CLOCK.secs;
        while (CLOCK.secs - from < max) {
          if (VR.ui.screen) return { ev: 'screen', screen: VR.ui.screen };
          const play = VR.play, M = play.M, seat = play.user, me = seat.cur, hb = seat.hands, ball = M.ball.s, mine = M.ball.holder === me, now = CLOCK.secs;
          if (G.q === M.q) G.used += Math.max(0, G.clock - M.clock); G.q = M.q; G.clock = M.clock;
          if (seat.job.text !== G.job) { G.job = seat.job.text; if (G.job) G.note(`wrist: ${G.job}`); }
          if (M.msg !== G.msg) { G.msg = M.msg; }
          if (mine !== G.had) { G.had = mine; if (mine) { G.balls++; G.note(`HAVE THE BALL ${Math.hypot(me.side * HX - me.x, me.z).toFixed(1)} m out, ${M.phase}`); } else G.note(`ball gone to ${M.ball.holder?.p.last ?? 'nobody'}`); }
          if (mine) G.lastBall = now;
          if (me.st.pts > 0 && !G.basket) { G.basket = +now.toFixed(1); return { ev: 'first-basket' }; }
          const coming = M.flt?.type === 'pass' && M.flt.to === me;
          if (coming && !G.inbound) { const f = M.flt; G.inbound = { t: +now.toFixed(1), from: f.by?.p?.last ?? '?', T: +f.T.toFixed(2), far: +Math.hypot(ball.x - me.x, ball.z - me.z).toFixed(1), aim: [f.x, f.y, f.z], speed: +Math.hypot(me.vx, me.vz).toFixed(1), led: +Math.hypot(f.x - me.x, f.z - me.z).toFixed(1) }; G.note(`pass coming from ${G.inbound.from}`); }
          if (coming) {                                      // how near did it come to a hand, and to the body
            const c = G.inbound, d = (p) => Math.hypot(p.x - ball.x, p.y - ball.y, p.z - ball.z);
            c.hand = Math.min(c.hand ?? 9, +Math.min(...VR.tracker.hand.filter((h) => h.on).map((h) => d(h.p))).toFixed(2));
            c.body = Math.min(c.body ?? 9, +Math.hypot(ball.x - me.x, ball.z - me.z).toFixed(2));
            c.y = +ball.y.toFixed(1); c.walking = +Math.hypot(me.vx, me.vz).toFixed(1);
            c.miss = Math.min(c.miss ?? 9, +Math.hypot(ball.x - c.aim[0], ball.y - c.aim[1], ball.z - c.aim[2]).toFixed(2));   // how near the ball got to where it was meant
          }
          if (!coming && G.inbound) {
            const c = G.inbound, h = M.ball.holder; G.inbound = null; c.got = h === me; if (c.got) G.got++; G.passes.push(c);
            c.secs = +(now - c.t).toFixed(1); delete c.aim; if (!c.got && M.flt?.type === 'loose' && M.flt.by) c.hit = M.flt.by.p.last; c.end = h ? (h === me ? 'me' : `${h.team === me.team ? 'mate' : 'THEM'} ${h.p.last}`) : `${M.flt?.type ?? 'nothing'} ${M.phase}`;
            return { ev: c.got ? 'caught' : 'dropped' };
          }
          // nothing for this player: the ball is dead and it is not theirs to put back
          const idle = M.phase !== 'live' && !(M.phase === 'ft' && M.ft?.h === me) && !(M.phase === 'inb' && M.inb?.by === me);
          if (idle) { G.dead ??= { at: now, phases: new Set() }; G.dead.phases.add(M.phase); }
          else if (G.dead) { if (now - G.dead.at > 3) G.deads.push(`${G.dead.at.toFixed(1)}s for ${(now - G.dead.at).toFixed(1)}s (${[...G.dead.phases]})`); G.dead = null; }
          if (G.dead && now - G.dead.at > 5 && !G.dead.told) { G.dead.told = true; return { ev: 'dead', why: `${M.phase}, wrist "${seat.job.text}"` }; }
          if (now - G.lastBall > 20 && G.dry !== G.lastBall) { G.dry = G.lastBall; return { ev: 'dry', why: `20 s without the ball, wrist "${seat.job.text}"` }; }
          if (G.cue && now - G.cue > .6) { G.cue = 0; return { ev: 'cue' }; }
          if (G.used >= 420 || G.basket && (G.used >= 170 || G.used >= 90 && G.shots >= 3 && G.thrown >= 2 && G.got >= 2)) return { ev: 'done' };
          if (!mine) G.plan = null;

          let walk = null;
          if (mine && hb.holding && M.phase !== 'tip') {
            const far = Math.hypot(me.side * HX - me.x, me.z);
            G.plan ??= { kind: M.phase === 'inb' ? 'pass' : M.phase === 'ft' ? 'shot' : far > 8.2 || ++G.n % 3 === 0 ? 'pass' : 'shot', at: now };
            const mate = G.plan.kind === 'pass' ? mateFor(me) : null;
            B.holdScript(G.who, mate ? () => new V(mate.x, 1.3, mate.z) : B.hoop)(0, F); B.step(F);
            if (CLOCK.secs - G.plan.at < .9 || !hb.holding) continue;
            const want = G.plan.kind, phase = M.phase, when = CLOCK.secs, a = B.attempt(F, G.who, want, { mate });
            G.plan = null;
            const got = a.releases[0]?.kind, ok = want === 'shot' ? got === 'shot' : got === 'pass' || got === 'lob';
            G.firstThrow ??= +when.toFixed(1);
            if (want === 'shot') G.shots++; else G.thrown++;
            const line = { t: +when.toFixed(1), want, read: a.releases.map((x) => x.kind).join('+') || (a.stillHeld ? 'never left' : 'none'), match: a.flight, phase, far: +far.toFixed(1), made: want === 'shot' ? a.score : a.got, to: mate?.p.last, back: a.back, off: want === 'shot' ? { gain: hb.cal?.gain, arc: +(hb.r.quality.arc * 57.3).toFixed(0), speed: +hb.r.quality.speed.toFixed(2), depth: +hb.r.quality.depth.toFixed(2), side: +hb.r.quality.side.toFixed(2), bent: +(hb.r.quality.assist || 0).toFixed(3) } : undefined };
            G.throws.push(line);
            return { ev: 'threw', ok: ok && a.releases.length === 1 && !a.caughtAfter, line };
          }
          if (coming) B.catchScript(G.who, 'up-reach', M.flt.by ?? ball)(0, F);
          else if (mine) { B.holdScript(G.who, B.hoop, 0)(0, F); reach(ball); if (Math.floor(now * 2) % 2) F.hands.forEach((h) => { h.grip = 0; }); }
          else if (!M.ball.holder && M.phase === 'live' && M.flt?.type !== 'shot' && ball.y < 2.4 && Math.hypot(ball.x - me.x, ball.z - me.z) < 3) {
            B.holdScript(G.who, () => new V(ball.x, 1, ball.z), 0)(0, F); walk = [ball.x, ball.z]; reach(ball);
          } else if (M.poss === me.team && M.phase !== 'tip') {   // ours: get to a spot and put a hand up
            walk = [me.side * HX - me.side * 4.1, me.z < 0 ? -1.6 : 1.6];
            B.catchScript(G.who, 'up-open', M.ball.holder ?? ball)(0, F);
          } else {                                           // theirs: stay with your man, a hand up
            const m = seat.job.mark, s = seat.job.spot;
            walk = s ? [s[0], s[1]] : m ? [m.x + (m.side * HX - m.x) * .12, m.z * .9] : null;
            B.catchScript(G.who, 'up-open', { x: ball.x, z: ball.z })(0, F);
          }
          if (walk) {
            const f = new V(0, 0, -1).applyQuaternion(VR.camera.getWorldQuaternion(new Q())).setY(0).normalize();
            const dx = walk[0] - me.x, dz = walk[1] - me.z, d = Math.hypot(dx, dz), k = d < .35 ? 0 : Math.min(1, d);
            F.stick = k ? [(-dx * f.z + dz * f.x) / d * k, -(dx * f.x + dz * f.z) / d * k] : [0, 0];
          }
          B.step(F);
        }
        return { ev: 'time' };
      };
    });
    const count = {};
    while (Date.now() - started < 780000) {
      const r = await run(() => TG.game(5));
      if (r.ev === 'done') break;
      const n = count[r.ev] = (count[r.ev] ?? 0) + 1;
      if (r.ev === 'screen') {
        await look(`card-${r.screen}-${n}`);
        await run(() => { BOT.run(TG.F, .1, (t, F) => F.hands.forEach((h) => { h.grip = 0; })); CLOCK.auto(); });
        await press('go'); await run(() => CLOCK.manual()); continue;
      }
      if (r.ev === 'threw') { log('[threw]', JSON.stringify(r.line)); if (!r.ok || n <= 3) await look(`throw-${n}`, r.ok ? '' : 'ODD ' + JSON.stringify(r.line)); }
      else if (r.ev === 'cue') await look('cue');
      else if (r.ev === 'first-basket') await look('first-basket', `game clock ${await run(() => VR.play.M.clock.toFixed(0))}`);
      else if (r.ev === 'dead' || r.ev === 'dry') await look(`${r.ev}-${n}`, r.why);
      else if ((r.ev === 'caught' || r.ev === 'dropped') && n <= 2) await look(`${r.ev}-${n}`);
      else if (r.ev === 'time' && n % 4 === 1) await look(`play-${n}`);
    }
    await look('20-before-pause');

    // pause from the wrist, as the last tutorial card says; read the box score; quit
    const active = await glance();
    log('[wrist up]', active); await look('21-wrist');
    presses++; await poke('pause');
    await run(() => { XRD.quaternion.set(0, Math.sin(YAW / 2), 0, Math.cos(YAW / 2)); }); await sleep(900); await look('22-paused');
    await press('box'); await sleep(700); await look('23-box');
    log('[box]', await run(() => { const p = VR.play.pick; return JSON.stringify(VR.play.box()[p.team][p.index]); }));
    await press('back'); await press('quit'); await look('24-really-quit'); await press('quit');
    await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "title"', poll); await sleep(900); await look('25-title-again');

    const g = await run(() => ({ firstThrow: TG.firstThrow, basket: TG.basket, began: +TG.began.toFixed(1), used: +TG.used.toFixed(0), balls: TG.balls, shots: TG.shots, thrown: TG.thrown, got: TG.got, passes: TG.passes, deads: TG.deads, throws: TG.throws, told: TG.told }));
    log('[first throw]', JSON.stringify(firstThrow), '[tip-off]', g.began, '[first throw in game]', g.firstThrow, '[first basket]', g.basket ?? 'none');
    log('[totals]', JSON.stringify({ who, gameSeconds: g.used, balls: g.balls, shots: g.shots, passesThrown: g.thrown, passesCame: g.passes.length, caught: g.got, made: g.throws.filter((x) => x.want === 'shot' && x.made).length, presses }));
    log('[passes to me]', JSON.stringify(g.passes));
    log('[dead spells]', g.deads.join(' | '));
    log('[told]', '\n  ' + g.told.join('\n  '));
  }

  if (part === 'drive') {                                 // someone else plays: one plain command per web request on port=…; time stands still between them
    const http = await import('node:http'); let left; const over = new Promise((r) => { left = r; });
    const see = () => run(() => {
      const ui = VR.ui, panels = [...ui.visible]; if (ui.wrist.active) panels.push(ui.wrist.panel);
      const M = VR.play?.M, me = VR.play?.user?.cur, r = (n) => +n.toFixed(1);
      return { at: VR.modeName, menu: ui.screen, buttons: panels.flatMap((p) => p.widgets.map((w) => w.id)), message: window.SAID?.splice(0),
        game: M && { phase: M.phase, quarter: M.q, clock: r(M.clock ?? 0), score: M.score, ball: M.ball.holder === me ? 'YOU' : M.ball.holder ? (M.ball.holder.team === me?.team ? 'team mate' : 'opponent') : 'loose', ballAt: [r(M.ball.s.x), r(M.ball.s.z)] },
        you: me && { at: [r(me.x), r(me.z)], hoopYouAttack: [me.side * 12.7, 0], wristSays: VR.play.user.job?.text } };
    });
    await run(() => {
      window.SAID = []; window.F = BOT.frame(); const w = VR.ui.world;
      for (const k of ['toast', 'say']) { const f = w[k].bind(w); w[k] = (x, ...a) => { SAID.push([x, typeof a[0] === 'string' ? a[0] : ''].join(' ').trim()); return f(x, ...a); }; }
      fov(80); CLOCK.manual();
    });
    const look = (yaw, pitch) => run((y, p) => { const q = new T.Q().setFromEuler(new (VR.camera.rotation.constructor)(p, y, 0, 'YXZ')); XRD.quaternion.set(q.x, q.y, q.z, q.w); }, yaw * Math.PI / 180, pitch * Math.PI / 180);
    const stick = (hand, x, y) => run((h, x, y) => XRD.controllers[h].updateAxes('thumbstick', x, y), hand, x, y);
    const does = {
      see: () => 0, press: (id) => run((i) => T.click(i), id), poke: (id) => run((i) => T.poke(i), id), rest: () => run(() => T.idle()),
      look: (yaw = 0, pitch = 0) => look(+yaw, +pitch), wait: (secs = 1) => sleep(Math.min(30, +secs) * 1000),
      walk: async (x, y, secs = 1) => { await stick('left', +x, -y); await sleep(Math.min(10, +secs) * 1000); await stick('left', 0, 0); },
      turn: async (x) => { await stick('right', +x, 0); await sleep(250); await stick('right', 0, 0); await sleep(250); },
      button: async (hand, name, secs = .15) => { const set = (v) => run((h, b, v) => XRD.controllers[h].updateButtonValue(b, v), hand, /trigger|squeeze/.test(name) ? name : `${name}-button`, v); await set(1); await sleep(+secs * 1000); await set(0); },
      hands: (where) => run((w) => { const [y, z] = { chest: [1.25, -.36], up: [2, -.25], down: [.85, -.1] }[w]; for (const [h, x] of [['left', -.2], ['right', .2]]) T.put(T.pad(h), new T.V(x, y, z)); }, where),
      wrist: () => glance(),
      // a real arm motion, stepped by hand: get the ball up, look at the target, throw
      throw: (kind = 'shot') => run((kind) => {
        CLOCK.manual(); const M = VR.play.M, me = VR.play.user.cur, mates = M.on[me.team].filter((h) => h !== me), mate = kind === 'pass' ? mates.sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[1] ?? mates[0] : null;
        const target = mate ? () => new T.V(mate.x, 1.3, mate.z) : BOT.hoop;
        if (BOT.run(F, 6, BOT.holdScript('average', target), () => VR.play.user.hands.holding) == null) throw new Error('you do not have the ball in your hands');
        BOT.run(F, .9, BOT.holdScript('average', target)); const a = BOT.attempt(F, 'average', kind, { mate }); BOT.run(F, .3, null);
        return { gameReadItAs: a.releases.map((x) => x.kind), wentIn: a.score, caught: a.got };
      }, kind),
      // push it down, let go, and keep pushing with an open hand
      dribble: (secs = 3) => run((secs) => {
        CLOCK.manual(); const b = VR.play.M.ball, hb = VR.play.user.hands; let bounces = 0;
        if (BOT.run(F, 6, BOT.holdScript('average', BOT.hoop), () => hb.holding) == null) throw new Error('you do not have the ball in your hands');
        const off = b.on('floor', () => bounces++); BOT.run(F, secs, BOT.dribbleScript('average')); off?.();
        return { bounces, now: hb.state };
      }, Math.min(20, +secs)),
      photo: async (name, deg = 80) => { await run((d) => fov(d), +deg); await sleep(300); await run(() => CLOCK.manual()); await shot(name); },
      // sixteen pictures from `secs` of the game, on one sheet; the clock is stepped, so the motion is the player's 72 a second
      film: async (name, secs = 1.6, deg = 60) => { await run((d) => { fov(d); CLOCK.manual(); }, +deg); await film(name, 16, () => run((n) => { for (let i = 0; i < n; i++) CLOCK.step(); }, Math.max(1, Math.round(+secs * 72 / 16))), 4, 480); },
      quit: () => left(),
    };
    const server = http.createServer(async (q, r) => {
      const [verb, ...a] = decodeURIComponent(q.url.slice(1)).split(/[ /]/).filter(Boolean);
      try {
        if (!does[verb]) throw new Error(`commands: ${Object.keys(does).join(' ')}`);
        await run(() => CLOCK.auto()); const did = await does[verb](...a); if (!/photo|film/.test(verb)) await sleep(150); await run(() => CLOCK.manual());
        r.end(`${JSON.stringify({ did, ...await see() })}\n`);
      } catch (e) { r.statusCode = 400; r.end(`${e.message.split('\n')[0]}\n`); }
    }).listen(+args.port, '127.0.0.1');
    log('[drive] ready on', args.port); await over; server.close();
  }
  if (part === 'offline') {                               // online with no server to reach says so, and the rest still plays
    await firstrun(); await click('online'); await click('host');
    await run(() => { const { ui } = VR, note = ui.note; ui.note = (...a) => { window.NOTE = a[0]; note.apply(ui, a); }; });
    await click('skip');                                    // skip: teaching it your shot
    await page.waitForFunction('window.NOTE', { timeout: 15000 }); await sleep(400);
    await shot('offline');
    const said = await run(() => [VR.ui.screen, window.NOTE]); log('[offline]', ...said);
    if (said[0] !== 'online' || said[1] !== 'Online play is not available right now') throw new Error('offline: ' + said);
    await click('back'); await click('exhibition'); await click('tipoff');
    await page.waitForFunction("VR.play?.M && !VR.loading && VR.ui.screen !== 'loading'", { timeout: 90000 });
    log('[after offline]', await run(() => VR.modeName));
    return;
  }
  if (part === 'loading') {                               // the card before every kind of game, held part way for its picture
    await firstrun();
    await run(() => { VR.save.data.settings.armAsked = true; });
    // a gate in the loading itself: the match is built and waits there, frames still coming, while the picture is taken
    const gate = (pg = page) => pg.evaluate(() => {
      const st = VR.stage, warm = st.warm; let open; const gate = new Promise((r) => { open = r; });
      st.warm = async (...a) => { window.AT_GATE = true; await gate; return warm.apply(st, a); };
      window.OPEN = () => { st.warm = warm; window.AT_GATE = false; open(); };
      // what every frame drew while loading, and whether the card was ever sent to the GPU again
      const render = st.render; window.LOAD = { calls: [], versions: new Set() };
      st.render = (...a) => { render.apply(st, a); if (VR.loading && VR.ui.screen === 'loading') { LOAD.calls.push(VR.renderer.info.render.calls); LOAD.versions.add(VR.ui.panels.main.buf.version); } };
      window.UNWRAP = () => { st.render = render; };
    });
    const card = async (name) => {
      await page.waitForFunction("window.AT_GATE && VR.ui.screen === 'loading'", { timeout: 90000 }); await idle(); await sleep(2000);
      await run(() => { LOAD.calls.length = 0; LOAD.versions.clear(); }); await sleep(1200);
      log(`[${name}]`, JSON.stringify(await run(() => ({ frames: LOAD.calls.length, draws: [...new Set(LOAD.calls)], uploads: LOAD.versions.size - 1, instances: VR.ui.panels.main.n, bar: +VR.loadScreen.done.toFixed(2) }))));
      await shot(`l-${name}`); await run(() => fov(88)); await sleep(300); await shot(`l-${name}-wide`);
      // head down far enough to have the card and the near ring in view together: everything there is to draw
      await run(() => { XRD.quaternion.set(Math.sin(-.28), 0, 0, Math.cos(-.28)); }); await sleep(600);
      await run(() => { LOAD.calls.length = 0; }); await sleep(600);
      log(`[${name} looking down]`, JSON.stringify(await run(() => { const views = VR.renderer.xr.getCamera().cameras.length; return { views, perEye: [...new Set(LOAD.calls.map((c) => c / views))] }; })));
      if (name === 'exhibition') await shot('l-floor');
      await run(() => { fov(); XRD.quaternion.set(0, 0, 0, 1); });
    };
    const open = async () => { await run(() => { OPEN(); UNWRAP(); }); await page.waitForFunction("VR.play?.M && !VR.loading && VR.ui.screen !== 'loading'", { timeout: 90000 }); await sleep(800); };
    const home = async () => { await run(() => VR.go('title')); await run(() => VR.ui.open('title')); await sleep(1200); };

    await click('exhibition'); await gate(); await click('tipoff'); await card('exhibition'); await open();
    await run(() => VR.play.win()); await page.waitForFunction('VR.ui.screen === "gameover"', { timeout: 30000 }); await sleep(800);
    await gate(); await click('again'); await card('rematch'); await open(); await home();

    await click('tournament'); await click('cup:driveway'); await click('start'); await gate(); await click('play'); await card('tournament'); await open(); await home();

    await click('practice'); await gate(); await click('drill:free'); await card('practice'); await open(); await home();

    await click('career'); await click('slot:0');
    await page.waitForFunction('VR.modeName === "creator" && VR.ui.screen === "creator"', { timeout: 60000 }); await sleep(2000);
    await click('done'); await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 60000 }); await sleep(800);
    await click('skip');
    for (let i = 0; i < 6; i++) {
      const next = await run(() => { const ids = VR.ui.visible.flatMap((q) => q.widgets.map((w) => w.id)); return ids.find((w) => w === 'play') ? null : ids.find((w) => w === 'go' || w.startsWith('opt:')); });
      if (!next) break;
      await click(next); await sleep(400);
    }
    await gate(); await click('play'); await card('career'); await open(); await home();

    // online, as the guest: a second headset hosts, and is still loading when this one is ready
    const other = await (await browser.createBrowserContext()).newPage();
    await other.evaluateOnNewDocument(() => {
      Element.prototype.requestPointerLock = async () => {}; Document.prototype.exitPointerLock = () => {}; Element.prototype.requestFullscreen = async () => {};
      if (navigator.keyboard) navigator.keyboard.lock = async () => {};
    });
    await other.evaluateOnNewDocument(readFileSync('node_modules/iwer/build/iwer.min.js', 'utf8'));
    await other.evaluateOnNewDocument(() => { const d = new IWER.XRDevice(IWER.metaQuest3, { stereoEnabled: false }); d.installRuntime({ forceInstall: true }); d.position.set(0, 1.65, 0); window.XRD = d; });
    other.on('pageerror', (e) => log('[pageerror host]', String(e.stack ?? e).slice(0, 600)));
    await other.goto(base + url, { waitUntil: 'load', timeout: 60000 });
    await other.waitForFunction('window.READY', { timeout: 60000 }); await other.click('#enter'); await other.waitForFunction('VR.session', { timeout: 10000 });
    const code = await other.evaluate(() => VR.net.host({ name: 'Ada', settings: { mode: 'exhibition', coop: false, home: 2, away: 5, qmin: 3, court: 'rooftop' } }));
    await page.bringToFront();
    await click('online'); await click('join');
    for (const k of code) await click('code:' + k);
    await click('code:done');
    await page.waitForFunction('VR.ui.screen === "lobby"', { timeout: 10000 }); await sleep(500);
    await click('ready'); await sleep(500);
    await gate(other); await gate();
    await other.evaluate(() => VR.net.start());
    await card('online');
    await run(() => OPEN());
    await page.waitForFunction("!VR.loading && VR.mode === VR.modes.online", { timeout: 90000 }); await sleep(1500);
    log('[online waiting]', JSON.stringify(await run(() => ({ screen: VR.ui.screen, widgets: VR.ui.visible.flatMap((q) => q.widgets.map((w) => w.id)) }))));
    await idle(); await shot('l-online-waiting'); await run(() => fov(88)); await sleep(300); await shot('l-online-waiting-wide'); await run(() => fov()); await run(() => UNWRAP());
    await other.bringToFront(); await other.evaluate(() => OPEN());
    await other.waitForFunction("VR.play?.M && !VR.loading", { timeout: 90000 });
    await page.bringToFront();
    await page.waitForFunction("VR.ui.screen !== 'loading'", { timeout: 30000 });
    log('[online tipped off]', JSON.stringify(await run(() => ({ screen: VR.ui.screen ?? 'closed', snap: !!VR.net.role?.handover().snap }))));
    // the same again from the lobby: the short card, until the host keeps you waiting
    await other.evaluate(() => VR.net.lobby()); await sleep(600);
    await run(() => VR.go('title')); await run(() => VR.ui.open('lobby')); await sleep(800);
    await click('ready'); await sleep(500);
    await gate(other); await gate();
    await other.evaluate(() => VR.net.start());
    await card('online-rematch');
    await run(() => OPEN());
    await page.waitForFunction("!VR.loading && VR.mode === VR.modes.online", { timeout: 90000 }); await sleep(1500);
    log('[online rematch waiting]', JSON.stringify(await run(() => ({ screen: VR.ui.screen, host: VR.net.isHost, widgets: VR.ui.visible.flatMap((q) => q.widgets.map((w) => w.id)) }))));
    await idle(); await run(() => fov(88)); await sleep(300); await shot('l-online-rematch-waiting-wide'); await run(() => fov());
    await click('go'); log('[looked around]', await run(() => JSON.stringify({ screen: VR.ui.screen ?? 'closed' })));
    await run(() => UNWRAP());
    await other.bringToFront(); await other.evaluate(() => OPEN());
    await other.waitForFunction("VR.play?.M && !VR.loading", { timeout: 90000 }); await page.bringToFront();
    await other.close();
  }

  if (part === 'mirror') {                                // step aside in front of the mirror: is all of you still there?
    await firstrun();
    await click('career'); await newCareerBoards();
    await click('mirror'); await sleep(1500);
    for (const x of [-.4, 0, .4]) {
      await run((x) => {
        XRD.position.set(x, 1.65, 0); XRD.quaternion.set(0, 0, 0, 1);
        for (const [h, dx] of [['left', -.3], ['right', .3]]) { T.put(T.pad(h), new T.V(x + dx, .95, -.12)); T.pad(h).quaternion.set(0, 0, 0, 1); }
      }, x);
      await sleep(1500);
      // the reflection stands 2.2 m off, beside whoever it copies: can the eyes see each end of it past every board?
      const hidden = await run((x) => {
        const V = VR.camera.position.constructor, eye = VR.camera.getWorldPosition(new V()), out = [];
        const spots = { head: [0, 1.8], lshoulder: [-.3, 1.45], rshoulder: [.3, 1.45], lhand: [-.45, .95], rhand: [.45, .95], lfoot: [-.2, .03], rfoot: [.2, .03] };
        for (const [name, [dx, y]] of Object.entries(spots)) for (const p of VR.ui.visible) {
          const a = eye.clone().applyMatrix4(p.inverse), b = new V(x + dx, y, -2.2).applyMatrix4(p.inverse), t = a.z / (a.z - b.z), q = a.clone().lerp(b, t);
          if (t > 0 && t < 1 && Math.abs(q.x) < p.wmm / 2000 && Math.abs(q.y) < p.hmm / 2000) out.push(`${name} behind ${p.name}`);
        }
        return { out, boards: VR.ui.visible.map((p) => p.name), seen: +eye.x.toFixed(2) };
      }, x);
      log(`[mirror ${x}] ${hidden.out.length ? 'WRONG' : 'ok'}`, JSON.stringify(hidden));
      await run(() => { fov(88); XRD.quaternion.set(-.1, 0, 0, .995); }); await sleep(500); await shot(`m-mirror-${x < 0 ? 'left' : x > 0 ? 'right' : 'middle'}`); await run(() => { fov(); XRD.quaternion.set(0, 0, 0, 1); });
    }
    // still stepped aside: look round at the button and press it
    await run(() => { fov(88); XRD.quaternion.set(0, Math.sin(.55), 0, Math.cos(.55)); }); await sleep(500); await shot('m-mirror-turned-to-button'); await run(() => fov());
    await click('mirror'); await sleep(800);
    log('[mirror off]', await run(() => JSON.stringify({ show: VR.mode.spec?.view.show, boards: VR.ui.visible.map((p) => p.name) })));
    await click('mirror'); await sleep(800);
    await run(() => T.pad('right').updateButtonValue('b-button', 1)); await sleep(300); await run(() => T.pad('right').updateButtonValue('b-button', 0)); await sleep(800);
    log('[mirror, then B]', await run(() => JSON.stringify({ mode: VR.modeName, screen: VR.ui.screen, show: VR.mode.spec?.view.show, boards: VR.ui.visible.map((p) => p.name) })));
  }

  if (part === 'lights') {                                // the title with house lights down, then up
    await page.evaluate(() => { VR.ui.open('title'); fov(80); });
    for (const [name, down] of [['down', true], ['up', false]]) {
      await page.evaluate((d) => { XRD.quaternion.set(0, 0, 0, 1); VR.modes.title.arena.title(d); }, down);
      await sleep(3500); await shot(`l-${name}-front`);
      await page.evaluate(() => XRD.quaternion.set(0, Math.sin(.9), 0, Math.cos(.9)));
      await sleep(800); await shot(`l-${name}-side`);
    }
  }

  if (part === 'go') {                                    // GO between quarters: many ways of standing and pressing
    await firstrun(); await run(() => { VR.save.data.settings.armAsked = true; });
    await click('exhibition'); await sleep(400); await click('tipoff'); await playing(); await sleep(2500);
    await run(() => { let seed = 11; window.rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647; });
    const rows = [], n = +(args.n ?? 50);
    for (let i = 0; i < n; i++) rows.push(await run(async (i) => {
      const pick = (a) => a[Math.floor(rnd() * a.length)], wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
      const L = XRD.controllers.left, R = T.pad('right'), M = VR.play.M;
      // the stick still held at the buzzer, when you press, how long the trigger stays in, and where the hand is
      const push = pick([0, 0, .15, .3, .5]), dir = pick([[0, -1], [0, 1], [-1, 0], [1, 0]]), pause = rnd() * 2.5, hold = 1 + Math.floor(rnd() * 24), reach = pick([0, 0, .055, .03]);
      T.idle(); XRD.quaternion.set(0, 0, 0, 1); await T.frames(3);
      if (push) L.updateAxes('thumbstick', dir[0], dir[1]);
      M.q = 1; VR.play.endQuarter(); await T.frames(3);
      if (push) await wait(push);
      L.updateAxes('thumbstick', 0, 0); await wait(pause);
      const row = { i, push, dir: push ? dir.join() : '', pause: +pause.toFixed(1), hold, reach, ok: false };
      try {
        if (reach) {                                       // arm out: the hand itself is just short of the button
          T.put(R, new T.V(.2, 1.1, -.25)); await T.frames(3);
          const off = T.local(VR.ui.pointers.p[1].tip.clone()).sub(new T.V(R.position.x, R.position.y, R.position.z));
          T.put(R, T.spot('go')(reach).sub(off)); await T.frames(3);
        } else await T.aim('go');
        const before = VR.play.brk?.t ?? 0, p = VR.ui.visible[0], head = VR.camera.getWorldPosition(new T.V()), r = VR.ui.pointers.p[1];
        row.far = +p.getWorldPosition(new T.V()).distanceTo(head).toFixed(2); row.near = r.near; row.hit = r.hit;
        R.updateButtonValue('trigger', 1); await T.frames(hold); R.updateButtonValue('trigger', 0); await T.frames(8);
        row.ok = VR.ui.screen !== 'break' && before > 1;
      } catch (e) { row.err = String(e.message).slice(0, 60); }
      if (!row.ok) { VR.play.brk?.go(); VR.ui.close(); }
      T.idle(); await T.frames(20);
      return row;
    }, i));
    const bad = rows.filter((r) => !r.ok);
    log('[go]', `${rows.length - bad.length} of ${rows.length} answered`);
    log('[go by case]', JSON.stringify(rows.reduce((o, r) => { const k = `push${r.push ? 'ed' : ' none'}/reach ${r.reach}`; o[k] ??= [0, 0]; o[k][r.ok ? 0 : 1]++; return o; }, {})));
    for (const r of bad) log('[go ignored]', JSON.stringify(r));
  }

  if (part === 'once') {                                  // one push is one press, however trigger and fingertip are mixed
    await firstrun();
    const rows = await run(async () => {
      const R = T.pad('right'), out = {}, trig = (v) => R.updateButtonValue('trigger', v), click = VR.ui.click.bind(VR.ui);
      let n = 0, early = 1; VR.ui.click = (...a) => { n++; return click(...a); };
      const steps = [.045, .03, .014, .006, .001], go = async (where, zs) => { for (const z of zs) { await T.touch(where, z); await T.frames(4); } };
      const ways = {
        'touch only': [1, async (w) => go(w, steps)],
        'trigger held, then through': [1, async (w) => { trig(1); await T.frames(3); await go(w, steps); trig(0); await T.frames(4); }],
        'trigger tapped on the way in': [1, async (w) => { trig(1); await T.frames(3); trig(0); await go(w, steps); }],
        'ray press, let go up close': [1, async (w) => { await T.touch(w, .085); trig(1); await T.frames(4); await go(w, [.06, .045]); trig(0); await T.frames(2); early = n; await go(w, steps.slice(1)); }],
        'ray press, pushed through, let go behind': [1, async (w) => { await T.touch(w, .085); trig(1); await T.frames(4); await go(w, [.045, .014, .001, -.01]); trig(0); await T.frames(4); }],
        'trigger, back off, touch': [2, async (w) => { trig(1); await T.frames(3); trig(0); await T.frames(14); await go(w, [.075, .06, ...steps]); }],
        'touch, then a squeeze on top of it': [1, async (w) => { await go(w, steps); trig(1); await T.frames(3); trig(0); }],
        'touch, rest there, squeeze later': [1, async (w) => { await go(w, steps); await T.frames(60); trig(1); await T.frames(3); trig(0); }],
        'two trigger pulls up close': [2, async () => { trig(1); await T.frames(3); trig(0); await T.frames(14); trig(1); await T.frames(3); trig(0); }],
      };
      for (const [screen, id] of [['settings', 'tunnel'], ['tutorial', 'next']]) for (const [name, [want, act]] of Object.entries(ways)) {
        VR.ui.open(screen); await T.frames(40);
        const where = T.spot(id); await T.touch(where, .2); await T.touch(where, .055); await T.frames(6);
        n = 0; early = 1; await act(where); await T.frames(14); const got = early ? n : 'no ray press';
        await T.touch(where, .2); T.idle(); await T.frames(20);
        out[`${screen}: ${name}`] = got === want ? 'ok' : `WRONG ${got}, wanted ${want}`;
      }
      // a push that opens the next screen, squeezing as it lands: whatever is now under the fingertip is not pressed
      VR.ui.open('title'); await T.frames(40);
      { const where = T.spot('settings'); await T.touch(where, .2); await T.touch(where, .055); await T.frames(6); n = 0; await go(where, steps); trig(1); await T.frames(3); trig(0); await T.frames(14);
        out['title: pushed into the next screen, squeeze on top'] = n === 1 && VR.ui.screen === 'settings' ? 'ok' : `WRONG ${n} on ${VR.ui.screen}`; await T.touch(where, .2); T.idle(); await T.frames(20); }
      // a slider held by the trigger from 5 cm out follows the hand to where it stops
      VR.ui.open('settings', { tab: 'audio' }); await T.frames(40);
      const bar = VR.ui.visible.flatMap((p) => p.widgets).find((w) => w.drag).id, ends = [];
      for (const to of [.8, .3]) {
        await T.touch(T.spot(bar, .5), .055); trig(1); await T.frames(4);
        for (let i = 1; i <= 6; i++) await T.touch(T.spot(bar, .5 + (to - .5) * i / 6), .055);
        trig(0); await T.frames(4); ends.push(JSON.stringify(VR.save.data.settings)); await T.touch(T.spot(bar, .5), .2);
      }
      const [a, b] = ends.map(JSON.parse), k = Object.keys(a).find((k) => a[k] !== b[k]);
      out[`slider ${bar} by trigger up close, dragged to 80% then 30%: ${k} ${a[k]} then ${b[k]}`] = k && a[k] > b[k] ? 'ok' : 'WRONG did not follow';
      return out;
    });
    for (const [k, r] of Object.entries(rows)) log('[once]', r, '|', k);
    // both hands on the ball put a controller beside the wrist board: it must stay out of the way
    await run(() => { VR.save.data.settings.armAsked = true; }); await open('title');
    await click('exhibition'); await sleep(400); await click('tipoff'); await playing(); await sleep(2500);
    const holds = await run(async () => {
      const L = T.pad('left'), R = T.pad('right'), out = [], ui = VR.ui, H = VR.play.user.hands;
      const poses = { chest: [[-.13, 1.25, -.34], [.13, 1.25, -.34]], 'set point': [[-.11, 1.66, -.3], [.06, 1.6, -.2]], 'triple threat': [[-.02, 1.12, -.36], [.18, 1.05, -.22]], 'close together': [[-.09, 1.35, -.32], [.09, 1.33, -.28]] };
      for (const [name, [l, r]] of Object.entries(poses)) for (const pitch of [0, -.35, -.7]) {
        XRD.quaternion.set(Math.sin(pitch / 2), 0, 0, Math.cos(pitch / 2));
        T.put(L, new T.V(...l)); T.put(R, new T.V(...r)); for (const c of [L, R]) c.quaternion.set(Math.sin(.4), 0, 0, Math.cos(.4));
        await T.frames(6); H.give(1); for (const c of [L, R]) c.updateButtonValue('squeeze', 1);
        let shown = 0, near = 0; for (let i = 0; i < 20; i++) { await T.frames(1); shown += ui.wrist.active; near += ui.pointers.p[1].near; }
        out.push([name, pitch, H.state, shown, near].join(' '));
        for (const c of [L, R]) c.updateButtonValue('squeeze', 0); await T.frames(10);
      }
      return out;
    });
    for (const h of holds) log('[hold: pose, head pitch, state, frames board shown of 20, frames right hand on it]', h);
  }

  if (part === 'options') {                               // players a side, small games, finish drill, career minutes
    const { teamCopy } = await import('../../../src/vr/meta/players.js');
    await firstrun(); await run(() => { VR.save.data.settings.armAsked = true; });
    const home = () => page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "title"', { timeout: 60000 });
    const quit = async () => { await wristUp(); await poke('pause'); await level(); await sleep(500); await click('quit'); await click('quit'); await home(); await sleep(600); };
    const court = (team) => run((t) => {
      const P = VR.play, M = P.M, me = P.user.cur, on = M.on.map((o) => o.length);
      return { on, half: M.half, you: me.p.name, onCourt: M.on[t].includes(me), sits: !!me.sits, holderOnCourt: !M.ball.holder || M.on.flat().includes(M.ball.holder), phase: M.phase, q: M.q };
    }, team);
    // a bench player whose slot the smaller line-ups leave out, and one starter who is left out too
    const cases = [[1, 5], [1, 4], [2, 6], [3, 8], [4, 8], [5, 9]];
    for (const [n, idx] of cases) {
      await click('exhibition'); await click('tab:game');
      for (let i = 0; i < 4; i++) await click('size:-1');
      for (let i = 1; i < n; i++) await click('size:1');
      if (n === 3) { await wide('o1-game-tab'); await wide('o1b-tonight', .45); }
      await click('tab:player'); await click('p:' + idx);
      if (n === 3) await still('o2-player-tab');
      await click('tipoff'); await playing(); await idle(); await sleep(1500);
      const want = teamCopy(0).players[idx].name, got = await court(0);
      await run(() => { VR.speed = 8; }); await sleep(3000); await run(() => { VR.speed = 1; });
      const later = await court(0), ok = [got, later].every((c) => c.on[0] === n && c.on[1] === n && c.onCourt && c.you === want && c.holderOnCourt && c.half === n < 4);
      log(`[size ${n}] ${ok ? 'ok' : 'WRONG'} picked p:${idx} ${want} |`, JSON.stringify(got), '| 3 s at 8x later', JSON.stringify(later));
      if (n === 2) await shot('o3-two-a-side');
      await quit();
    }
    // the drill's first line, seen on the first frames: the repeat in practice.js only comes at .3 s of drill time
    await run(() => {
      const w = VR.ui.world, frame = w.frame.bind(w), toast = w.toast.bind(w);
      window.lines = []; window.seen = [];
      w.toast = (text, ms, note) => { lines.push(text); return toast(text, ms, note); };
      w.frame = (dt) => { frame(dt); const d = VR.play?.drill; if (d && !VR.ui.screen && seen.length < 3) seen.push({ t: +d.t.toFixed(3), shown: w.ticker.p.visible, text: lines.at(-1) }); };
    });
    for (const id of ['twos', 'threes', 'fours']) {
      await click('practice'); await click('set:games');
      if (id === 'twos') await wide('o4-small-games');
      await run(() => { seen.length = lines.length = 0; });
      await click('drill:' + id); await drilling(); await idle(); await sleep(1500);
      const got = await court(0), n = { twos: 2, threes: 3, fours: 4 }[id];
      log(`[${id}] ${got.on[0] === n && got.on[1] === n && got.onCourt ? 'ok' : 'WRONG'}`, JSON.stringify(got), '| first frames', JSON.stringify(await run(() => seen)));
      await quit();
    }
    // finish a drill from the pause menu. free shooting and the stopper have no score to keep
    for (const [tab, id] of [['open', 'free'], ['drills', 'lockdown'], ['drills', 'pass'], ['open', 'calibrate']]) {
      await click('practice'); await click('set:' + tab);
      await run(() => { seen.length = lines.length = 0; });
      await click('drill:' + id); await drilling(); await idle(); await sleep(1200);
      log(`[${id} first frames]`, JSON.stringify(await run(() => seen)));
      await wristUp(); await poke('pause'); await level(); await sleep(600);
      const offered = (await ids()).includes('finish');
      log(`[${id} pause] ${offered === (id === 'pass' || id === 'calibrate') ? 'ok' : 'WRONG'}`, await ids());
      if (id === 'pass') await still('o5-pause-finish');
      if (!offered) { await click('drills'); await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "practice"', { timeout: 60000 }); await idle(); await sleep(2000); await click('back'); await home(); continue; }
      await click('finish'); await page.waitForFunction('VR.ui.screen === "drillscore"', { timeout: 20000 }); await sleep(700);
      await still(`o6-finished-${id}`);
      const best = await run(() => VR.save.data.rewards.best);
      log(`[${id} finished] ${Object.values(best).includes(0) ? 'WRONG a zero was kept' : 'ok'}`, JSON.stringify({ last: await run(() => lines.at(-1)), best }));
      await click('home'); await home(); await sleep(400);
    }
    // the same early finish from Settings says so in words
    await click('settings'); await click('tab:body'); await click('recal'); await drilling(); await idle(); await sleep(1200);
    await wristUp(); await poke('pause'); await level(); await sleep(500); await click('finish');
    await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "settings"', { timeout: 30000 }); await sleep(900);
    await shot('o7-recal-not-learnt'); log('[recal cut short]', await run(() => lines.at(-1)));
    await click('tab:assists'); await wide('o8-minutes'); await click('minutes:role');
    log('[minutes]', await run(() => VR.save.data.settings.minutes)); await wide('o9-minutes-role'); await click('minutes:full');
    log('[minutes]', await run(() => VR.save.data.settings.minutes)); await click('back');
    // the host picks two a side; a friend who had a spot that closes is moved to an open one
    await click('online'); await click('host');
    await page.waitForFunction('VR.ui.screen === "lobby"', { timeout: 10000 });
    const { WebSocket } = await import('ws');
    const open_ = async () => { const s = new WebSocket(`ws://localhost:${server.port}`, { origin: 'http://localhost:1' }); s.on('message', (d, bin) => { if (!bin) s.room = JSON.parse(d).room ?? s.room; }); await once(s, 'open'); return s; };
    friend = await open_(); friend.send(JSON.stringify({ t: 'join', code: await run(() => VR.net.code), name: 'Sam', spec: false }));
    await sleep(500); friend.send(JSON.stringify({ t: 'slot', slot: 7 })); await sleep(400);
    for (let i = 0; i < 3; i++) await click('size:-1');
    await sleep(500); await wide('o10-lobby-two', -.45);
    log('[lobby 2]', await run(() => JSON.stringify({ size: VR.net.room.settings.size, players: VR.net.players.map((p) => [p.name, p.team, p.index]) })));
    const before = await run(() => VR.net.players.find((p) => p.me).index);
    await run(async () => { await T.click('slot:0:2'); });
    log('[closed spot]', (await run(() => VR.net.players.find((p) => p.me).index)) === before ? 'ok, not claimable' : 'WRONG claimed');
    friend.send(JSON.stringify({ t: 'ready', on: true })); await sleep(500); await click('start');
    await page.waitForFunction('VR.play?.M && VR.mode === VR.modes.online && !VR.ui.screen', { timeout: 60000 }); await idle(); await sleep(2500);
    log('[online 2]', JSON.stringify(await court(await run(() => VR.play.pick.team))));
    await wristUp(); await poke('pause'); await level(); await sleep(600); await click('quit'); await click('quit'); await home(); friend.close();
    // as a guest: what the host chose is on the card
    const ada = await open_(); ada.send(JSON.stringify({ t: 'create', name: 'Ada' })); await sleep(500);
    ada.send(JSON.stringify({ t: 'settings', s: { mode: 'exhibition', coop: false, home: 2, away: 5, qmin: 3, size: 3 } })); await sleep(300);
    await click('online'); await click('join');
    for (const k of ada.room.code) await click('code:' + k);
    await click('code:done'); await page.waitForFunction('VR.ui.screen === "lobby"', { timeout: 10000 }); await sleep(600);
    await wide('o11-guest-three', -.45);
    ada.close();
  }

  if (part === 'role') {                                  // a rookie on "my role": a combine drill cut short, then which quarters you play
    await firstrun(); await robots(); await run(() => { VR.save.data.settings.armAsked = true; });
    const has = (id) => run((i) => VR.ui.visible.some((p) => p.widgets.some((w) => w.id === i)), id);
    const hub = async () => { await page.waitForFunction('VR.modeName === "title" && VR.ui.screen === "career"', { timeout: 60000 }); await idle(); await sleep(900); };
    const state = () => run(() => { const d = VR.save.data, s = d.careers[d.slot]; return { phase: s.phase, combine: s.combine, ovr: s.player.ovr, round: s.round, xp: s.lxp, level: s.level }; });
    await click('settings'); await click('tab:assists'); await click('minutes:role'); await click('back');
    await click('career'); await newCareer();
    log('[before drill]', JSON.stringify(await state()));
    await click('drill'); await drilling(); await sleep(1200);
    await run(() => { robot('spot3'); }); await sleep(9000); await run(() => { VR.speed = 1; });
    await wristUp(); await poke('pause'); await level(); await idle(); await sleep(600);
    const sofar = await run(() => ({ tries: VR.play.drill.tries, made: VR.play.drill.made, score: VR.play.drill.drill.sofar?.() }));
    log('[pause]', await ids()); await click('finish'); await hub();
    const cut = await state(); log(`[drill cut short] ${cut.combine.spot3 === sofar.score ? 'ok' : 'WRONG'}`, JSON.stringify({ sofar, ...cut }));
    await still('r1-after-cut-drill');
    await click('skip'); await sleep(600); await still('r2-draft'); await click('go'); await sleep(500);
    for (let i = 0; i < 4; i++) { const opt = await run(() => VR.ui.visible.flatMap((q) => q.widgets.map((w) => w.id)).find((w) => w.startsWith('opt:'))); if (!opt) break; await click(opt); }
    const signed = await state(); await still('r3-first-game');
    if (!(await has('play'))) return log('[role] WRONG no game to play', await ids());
    await click('play'); await playing(); await idle(); await sleep(1200);
    await run(() => VR.play.tipOff());
    const look = () => run(() => {
      const P = VR.play, M = P.M, me = P.user.cur, t = P.pick.team;
      return { q: M.q, role: P.opts.role.quarters, sits: !!me.sits, onCourt: M.on[t].includes(me), five: M.on.map((o) => o.length), at: [+me.x.toFixed(1), +me.z.toFixed(1)], job: P.user.job.text, clock: +M.clock.toFixed(0), sec: +(me.st?.sec ?? 0).toFixed(0), phase: M.phase };
    });
    for (let q = 1; q <= 4; q++) {
      await sleep(1500); const a = await look(); await shot(`r4-q${q}`);
      await run(() => { VR.speed = 6; }); await sleep(6000); await run(() => { VR.speed = 1; });
      const b = await look(), plays = a.role.includes(q);
      log(`[Q${q}] ${[a, b].every((c) => c.q === q && c.onCourt === plays && c.sits !== plays && c.five.every((n) => n === 5)) ? 'ok' : 'WRONG'} should ${plays ? 'play' : 'sit'}`, JSON.stringify(a), '| later', JSON.stringify(b));
      if (q === 4) await run(() => { const M = VR.play.M; if (M.score[0] === M.score[1]) M.score[0]++; });
      await run(() => VR.play.endQuarter());
      if (q < 4) { await page.waitForFunction('VR.ui.screen === "break"', { timeout: 20000 }); await sleep(1300); await click('go'); await idle(); }
    }
    await page.waitForFunction('VR.ui.screen === "gameover"', { timeout: 60000 }); await sleep(900); await still('r5-game-over'); await run(() => fov(88)); await still('r5b-game-over-wide'); await run(() => fov());
    log('[game over]', await ids(), JSON.stringify(await state()));
    const next = await run(() => VR.ui.visible.flatMap((p) => p.widgets.map((w) => w.id)).find((w) => /^(go|next|continue|done|home)$/.test(w)));
    await click(next); await hub(); const end = await state();
    log(`[career moved on] ${end.round === signed.round + 1 ? 'ok' : 'WRONG'}`, JSON.stringify({ from: signed.round, ...end })); await still('r6-back-in-career');
  }

  if (part === 'legibility') {
    await run(async () => { T.idle(); await VR.go('legibility'); await T.frames(20); });
    await sleep(800); await shot('40-legibility');
    await run(() => fov(18)); await sleep(500); await shot('41-legibility-zoom');
  }

  log('[felt/heard]', JSON.stringify(await run(() => {
    const m = heard.ms.slice().sort((a, b) => a - b);
    return { pulses: heard.pulse, sounds: heard.sounds, uiMsP50: +m[m.length >> 1]?.toFixed(3), uiMsP99: +m[Math.floor(m.length * .99)]?.toFixed(2), missing: VR.audio.stats().missing };
  })));
  friend?.close();
  await server?.close();
};
