// The first real player's session again: free shooting with the controllers simply pointed ahead, the trigger as the only
// button, the left hand open beside the ball. Pictures from the eyes, and checks that the ball does what it should.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/first-player.mjs --w 1920 --h 1080 --cap 80
export const share = true;
export default async ({ page, go, shot, film, sleep, log, xr }) => {
  await xr({ stereo: true, eye: 1.7 });
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.ui.screen', { timeout: 20000 });
  await page.evaluate(() => {
    const T = Math.PI / 180;
    // pitch the head; put a controller at x, y, z pointing ahead: up and left in degrees, rolled palm down (+) or up (-)
    window.head = p => { XRD.position.set(0, 1.7, 0); XRD.quaternion.set(Math.sin(p * T / 2), 0, 0, Math.cos(p * T / 2)); };
    window.hand = (k, x, y, z, up = 0, left = 0, roll = 0) => {
      const c = XRD.controllers[k], s = k === 'right' ? 1 : -1;
      c.position.set(x, y, z);
      const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
      const ax = (i, d) => { const o = [0, 0, 0, Math.cos(d * T / 2)]; o[i] = Math.sin(d * T / 2); return o; };
      c.quaternion.set(...mul(mul(ax(1, left), ax(0, up)), ax(2, roll * s)));
    };
    window.squeeze = (k, trig, grip = 0) => { XRD.controllers[k].updateButtonValue('trigger', trig); XRD.controllers[k].updateButtonValue('squeeze', grip); };
    VR.ui.close();
  });
  const run = f => page.evaluate(f), size = page.viewport(), clip = { x: 0, y: 0, width: size.width / 2, height: size.height };
  const snap = async (name, ms = 500) => { await sleep(ms); await shot('fp1-' + name, { type: 'jpeg', clip }); };
  const state = () => run(() => { const h = VR.play.user.hands, s = VR.play.M.ball.s, t = VR.tracker.hand; return { state: h.state, hand: h.hand, main: h.main, mine: VR.play.M.ball.holder === VR.play.user.cur, y: +s.y.toFixed(2), gap: t.map(t => +Math.hypot(t.p.x - s.x, t.p.y - s.y, t.p.z - s.z).toFixed(2)), text: VR.play.user.job.text }; });
  let bad = 0; const ok = (what, good, more) => { log(`${good ? 'PASS' : 'FAIL'} ${what}`, typeof more === 'string' ? more : JSON.stringify(more)); if (!good) bad++; };

  await run(() => { head(-40); hand('left', -.2, 1.15, -.35); hand('right', .2, 1.15, -.35); });
  await run(() => VR.go('practice', { drill: 'free' }));
  await run(() => squeeze('right', 1)); await sleep(1500);
  await run(() => { head(-12); }); await snap('line');
  await run(() => { head(-45); });
  let s = await state(); ok('the ball is in the right hand', s.mine && s.hand === 1, s);
  await run(() => { hand('right', .14, 1.18, -.36, 10, 15, 0); hand('left', -.12, 1.18, -.4, 10, -15, 0); }); await snap('hold');
  await run(() => { hand('right', .18, 1.12, -.36, 10, 10, -80); hand('left', -.28, 1.05, -.25); }); await snap('palm-up');
  await run(() => { hand('left', -.55, .95, -.1); }); await sleep(400);
  s = await state(); ok('taking the open left hand away leaves it in the right', s.mine && s.hand === 1, s);
  // to the set point, both hands, then the same from the front of the eyes
  await run(() => { head(10); hand('right', .16, 1.72, -.3, 75, 0, 10); hand('left', -.02, 1.74, -.36, 70, -10, -10); }); await snap('set');
  // down again and dribble: palm half down, a push and the trigger let go
  await run(() => { head(-45); hand('right', .24, 1.08, -.36, -10, 0, 60); hand('left', -.3, 1.05, -.25); }); await sleep(500);
  await run(async () => { squeeze('right', 1); const f = () => new Promise(r => requestAnimationFrame(r)); for (let i = 0; i < 10; i++) { hand('right', .24, 1.08 - i * .018, -.36, -10, 0, 60); if (i === 6) squeeze('right', 0); await f(); } hand('right', .24, 1.0, -.36, -10, 0, 60); });
  await film('fp1-dribble', 8, async () => { await sleep(90); }, 4, 640);
  let low = 9, seen = new Set(); const t0 = Date.now(); while (Date.now() - t0 < 4000) { s = await state(); low = Math.min(low, s.y); seen.add(s.state); await sleep(60); }
  ok('it keeps bouncing by itself under the hand', s.mine && s.state === 'dribble' && low < .5, { low, seen: [...seen], ...s });
  await run(() => squeeze('right', 1)); await sleep(700); s = await state(); ok('a squeeze picks it up', s.state.startsWith('held') || s.mine && s.state !== 'dribble', s);
  // let it go for good, then ask for it
  await run(() => { squeeze('right', 0); VR.play.user.hands.strip([-3, 2, 3], [0, 0, 0]); VR.play.M.ball.holder = null; }); await sleep(700);
  s = await state(); await run(() => squeeze('right', 1)); await sleep(500);
  const back = await state(); ok('a squeeze calls a lost ball back', !s.mine && back.mine && back.gap[1] < .25, { before: s.gap, after: back.gap });
  await snap('back');
  if (bad) throw new Error(`${bad} checks failed`);
};
