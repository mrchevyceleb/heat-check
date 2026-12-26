// The menus driven for real: a controller aimed at each button and the trigger pulled.
// First run -> title -> exhibition -> tip-off (skipping the shot offer) -> quarter break -> final -> back to the title.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core-ui.mjs --cap 150
export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, go, shot, sleep, log, xr }) => {
  await xr({ stereo: false });
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.ui.screen', { timeout: 10000 });
  await sleep(1500);
  await page.evaluate(() => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    window.tap = async id => {
      const ui = VR.ui;
      let w, p;
      for (const q of ui.visible) { const f = q.widgets.find(k => k.id === id); if (f) { w = f; p = q; } }
      if (!w) return `NO BUTTON ${id} on ${ui.screen}: ${ui.visible.flatMap(q => q.widgets.map(k => k.id)).join(' ')}`;
      const V = p.position.constructor, Q = p.quaternion.constructor, c = XRD.controllers.right;
      p.updateMatrixWorld();
      const from = new V(.18, 1.35, -.1), to = new V((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, 0).applyMatrix4(p.matrixWorld);
      VR.rig.updateMatrixWorld(); VR.rig.worldToLocal(to);
      const q = new Q().setFromUnitVectors(new V(0, 0, -1), to.sub(from).normalize());
      c.position.set(from.x, from.y, from.z); c.quaternion.set(q.x, q.y, q.z, q.w);
      await wait(300); c.updateButtonValue('trigger', 1); await wait(250); c.updateButtonValue('trigger', 0); await wait(600);
      return `${id} -> ${ui.screen ?? 'closed'}`;
    };
  });
  const tap = async id => log('[tap]', await page.evaluate(i => tap(i), id));
  const state = tag => page.evaluate(() => JSON.stringify({ screen: VR.ui.screen, mode: VR.modeName, q: VR.play?.M.q, phase: VR.play?.M.phase, pick: VR.play?.pick, score: VR.play?.M.score })).then(s => log(`[${tag}]`, s));

  await state('first visit');
  await shot('ui-firstrun');
  await tap('stand'); await tap('measure'); await tap('done');
  await tap('skip');
  await sleep(800);
  await state('title');
  await shot('ui-title');
  await tap('exhibition');
  await sleep(600);
  await shot('ui-exhibition');
  await tap('tipoff');
  await tap('skip');                       // a first game offers to learn your shot first
  await page.waitForFunction('VR.play?.pick && !VR.ui.screen', { timeout: 30000 });
  await sleep(2500);
  await state('playing');
  await shot('ui-playing');
  await page.evaluate(() => VR.play.endQuarter());
  await sleep(1500);
  await state('break');
  await shot('ui-break');
  await tap('go');
  await state('after GO');
  await page.evaluate(() => VR.play.win());
  await page.waitForFunction('VR.ui.screen === "gameover"', { timeout: 20000 });
  await sleep(1000);
  await shot('ui-gameover');
  await tap('next');
  await sleep(2500);
  await state('continued');
  await shot('ui-back');
};
