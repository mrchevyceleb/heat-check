// End-to-end automated playtest on a real USB-connected Meta Quest 3 (works in BOTH default Quest+IWER mode and --native Quest WebXR mode).
// Usage:
//   node tools/vr/quest.mjs tools/vr/scenes/quest-playtest.mjs
//   node tools/vr/quest.mjs tools/vr/scenes/quest-playtest.mjs --native --url https://velvet-puffin-2300.vercel.app/
import { writeFileSync } from 'node:fs';
import path from 'node:path';

export const share = true;

export default async ({ page, go, shot, sleep, log, xr, perf, quest, out = '_tmp/quest' }) => {
  const isNative = !!quest?.native;
  await xr({ stereo: true, eye: 1.7 });
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 90000 });

  const run = (f, ...a) => page.evaluate(f, ...a);
  let bad = 0;
  const ok = (name, pass, info = '') => {
    log(`${pass ? 'PASS' : 'FAIL'} ${name}`, typeof info === 'string' ? info : JSON.stringify(info));
    if (!pass) bad++;
  };

  const boot = await run(() => ({ gpu: VR.gpu, software: VR.software, ua: navigator.userAgent }));
  ok('running on real Quest hardware GPU', /Adreno/i.test(boot.gpu) && !boot.software, boot.gpu);

  // Enter VR via trusted CDP click
  await page.click('#enter');
  await page.waitForFunction('!!VR.session', { timeout: 25000 });
  if (isNative) await run(() => window.XRD?.attach?.(VR));
  await page.waitForFunction('VR.renderer.xr.isPresenting && !!VR.ui.screen', { timeout: 20000 });
  await sleep(1200);

  // Install clean hand/head pose helpers driving XRD (works identically on IWER and --native pilot!)
  await run(() => {
    const T = Math.PI / 180;
    const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
    const ax = (i, d) => { const o = [0, 0, 0, Math.cos(d * T / 2)]; o[i] = Math.sin(d * T / 2); return o; };
    window._qHead = (p = 0, yaw = 0) => { XRD.position.set(0, 1.7, 0); XRD.quaternion.set(...mul(ax(1, yaw), ax(0, p))); };
    window._qHand = (k, x, y, z, up = 0, left = 0, roll = 0) => {
      const c = XRD.controllers[k], s = k === 'right' ? 1 : -1;
      c.position.set(x, y, z);
      c.quaternion.set(...mul(mul(ax(1, left), ax(0, up)), ax(2, roll * s)));
    };
    window._qBtn = (k, trig, grip = 0) => { XRD.controllers[k].updateButtonValue('trigger', trig); XRD.controllers[k].updateButtonValue('squeeze', grip); };
    window._qRaf = () => new Promise(r => (VR.session ? VR.session.requestAnimationFrame(r) : requestAnimationFrame(r)));
  });

  const session = await run(() => ({ vis: VR.session?.visibilityState, screen: VR.ui.screen, draws: VR.renderer.info.render.calls, tris: VR.renderer.info.render.triangles }));
  ok('entered VR cleanly on Quest', session.vis === 'visible' && !!session.screen, session);
  await shot('qp-title');

  // 1) Practice Free Shooting: hold -> dribble -> crossover -> jump shot -> R3 pause/resume
  await run(() => { VR.ui.close(); return VR.go('practice', { drill: 'free' }); });
  await run(() => { _qHead(-25); _qHand('right', 0.16, 1.18, -0.36, 10, 10, 0); _qHand('left', -0.18, 1.15, -0.38, 10, -10, 0); _qBtn('right', 1); });
  await sleep(1600);
  const held = await run(() => ({ state: VR.play.user.hands.state, hand: VR.play.user.hands.hand, mine: VR.play.M.ball.holder === VR.play.user.cur }));
  ok('practice hold: ball owned in right hand', held.mine && held.hand === 1 && held.state.startsWith('held'), held);
  await shot('qp-hold');

  // Dribble + crossover
  await run(async () => {
    _qHead(-35); _qHand('right', 0.24, 1.04, -0.36, -10, 0, 55); _qHand('left', -0.24, 1.0, -0.36, -10, 0, 55);
    for (let i = 0; i < 8; i++) { _qHand('right', 0.24, 1.04 - i * 0.025, -0.36, -10, 0, 55); if (i === 4) _qBtn('right', 0); await _qRaf(); }
    _qHand('right', 0.24, 0.98, -0.36, -10, 0, 55);
  });
  await sleep(1200);
  // Flick right hand across toward left hand to trigger crossover
  await run(async () => {
    for (let i = 0; i < 12; i++) {
      const s = Math.sin((i / 11) * Math.PI);
      _qHand('right', 0.24 - 0.26 * s, 0.96 - 0.08 * s, -0.36, -10, 0, 55);
      await _qRaf();
    }
  });
  await sleep(700);
  const drib = await run(() => ({ state: VR.play.user.hands.state, hand: VR.play.user.hands.hand, mine: VR.play.M.ball.holder === VR.play.user.cur }));
  ok('practice dribble & crossover alive', drib.mine && drib.state === 'dribble', drib);

  // Gather with active hand, move to right hand if needed, and take a real jump shot at the hoop
  await run(() => {
    _qHead(8);
    _qHand('right', 0.14, 1.25, -0.32, 30, 0, 0);
    _qHand('left', -0.18, 1.2, -0.32, 20, 0, 0);
    _qBtn('right', 1);
  });
  await sleep(600);
  await run(async () => {
    // Ensure ball is in right hand for clean jump-shot test even if crossover moved it to left
    if (!VR.play.user.hands.holding || VR.play.user.hands.hand !== 1) VR.play.user.hands.give(1);
    window._qShot = null;
    const prev = VR.play.user.hands.onRelease;
    VR.play.user.hands.onRelease = r => { window._qShot = { kind: r.kind, arc: +(r.quality.arc * 57.3).toFixed(1), speed: +r.quality.speed.toFixed(2) }; prev?.(r); };
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      _qHand('right', 0.14, 1.25 + 0.52 * u, -0.32 - 0.28 * u, 30 + 45 * u, 0, 0);
      if (i === 12) _qBtn('right', 0);
      await _qRaf();
    }
  });
  await sleep(300);
  await shot('qp-shot');
  const shotRes = await run(() => window._qShot);
  ok('practice jump shot releases cleanly', shotRes?.kind === 'shot' && shotRes.arc > 30, shotRes);

  // R3 Pause + Resume
  await run(() => XRD.controllers.right.updateButtonValue('thumbstick', 1));
  await sleep(160);
  await run(() => XRD.controllers.right.updateButtonValue('thumbstick', 0));
  await sleep(300);
  const pOn = await run(() => ({ open: VR.ui.isOpen, screen: VR.ui.screen, paused: !!VR.play?.paused }));
  await run(() => XRD.controllers.right.updateButtonValue('thumbstick', 1));
  await sleep(160);
  await run(() => XRD.controllers.right.updateButtonValue('thumbstick', 0));
  await sleep(300);
  const pOff = await run(() => ({ open: VR.ui.isOpen, paused: !!VR.play?.paused }));
  ok('R3 pause & resume work on Quest', pOn.open && pOn.screen === 'pause' && pOn.paused && !pOff.open && !pOff.paused, { pOn, pOff });

  // 2) Live 5v5 Exhibition Match on real Quest 3 GPU (10 players, refs, crowd, shadows, jumbotron)
  await run(() => { _qHead(-6); return VR.go('exhibition', { pick: { team: 0, index: 0 }, skipIntro: true }); });
  await sleep(4500);
  const match = await run(() => ({
    phase: VR.play?.M?.phase,
    players: VR.play?.M?.all?.length,
    score: VR.play?.M?.score,
    draws: VR.renderer.info.render.calls,
    tris: VR.renderer.info.render.triangles,
  }));
  ok('5v5 exhibition match runs live on Quest 3', match.players === 10 && !!match.phase, match);
  await shot('qp-match');

  // 3) Real Quest 3 performance report
  const report = await perf();
  if (report) {
    const outFile = path.join(out, 'perf-report.json');
    writeFileSync(outFile, JSON.stringify(report, null, 2));
    log('[quest-perf]', JSON.stringify({ gpu: report.gpu, tier: report.tier, foveation: report.foveation, scenes: report.scenes }));
  }

  if (bad) throw new Error(`${bad} checks failed`);
};
