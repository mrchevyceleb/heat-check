// Look at what the seat draws in a real browser: drill props, the uncalibrated prompt, the job ring.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/seat.mjs --cap 150
export const share = true;
export default async ({ page, go, shot, sleep, log, xr, args }) => {
  const only = args?.only?.split(',');
  await xr({ stereo: false });
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.ui.screen', { timeout: 10000 });
  await sleep(800);
  const look = pitch => page.evaluate(pitch => {
    XRD.position.set(0, 1.65, 0); XRD.quaternion.set(Math.sin(pitch / 2), 0, 0, Math.cos(pitch / 2));
    for (const [k, x] of [['left', -.2], ['right', .2]]) XRD.controllers[k].position.set(x, 1.1, -.34);
  }, pitch);
  await page.evaluate(() => { localStorage.removeItem('hcvr_throw'); VR.ui.close(); });
  // the shot lesson loops: three moments of the ghost's throw, as a new player sees it
  if (!only || only.includes('calibrate')) {
    await look(-.05);
    await page.evaluate(() => VR.go('practice', { drill: 'calibrate' }));
    await sleep(2500);
    for (const tag of ['a', 'b', 'c']) { await shot('calibrate-' + tag); await sleep(650); }
    log('[calibrate]', await page.evaluate(() => VR.play.user.job.text));
  }
  for (const [drill, pitch] of [['spot3', -.15], ['handles', -.35], ['pass', -.1], ['vertical', .35]].filter(d => !only || only.includes(d[0]))) {
    await look(pitch);
    await page.evaluate(d => VR.go('practice', { drill: d }), drill);
    // the vertical drill measures your reach first: hold both hands up for it
    if (drill === 'vertical') await page.evaluate(() => { for (const k of ['left', 'right']) XRD.controllers[k].position.y = 2.15; });
    await sleep(4500);
    await shot('drill-' + drill);
    log(`[${drill}]`, await page.evaluate(() => `${VR.play.user.job.text} | ${VR.play.M.phase}`));
  }
  if (only) return;
  await look(-.2);
  await page.evaluate(() => VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3 }, skipIntro: true }));
  await page.waitForFunction('VR.play.user.job.key', { timeout: 30000 });
  await sleep(600);
  await shot('game-tip');
  await page.waitForFunction('VR.play.M.phase === "live"', { timeout: 30000 });
  await sleep(2500);
  await look(-.6);
  await sleep(300);
  await shot('game-job');
  log('[job]', await page.evaluate(() => { const j = VR.play.user.job; return `${j.key} | ${j.text} | spot ${j.spot?.map(v => v.toFixed(1))}`; }));
};
