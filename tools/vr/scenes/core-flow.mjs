// The shell's flows: desktop spectator + debug panel; in VR the L3+R3 panel worked by controller, a quarter break,
// game over; then context loss and the software-GPU warning.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core-flow.mjs --cap 150
export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, go, shot, sleep, log, xr }) => {
  let bytes = 0;
  const sizes = [];
  page.on('response', r => r.buffer().then(b => { bytes += b.length; sizes.push([b.length, new URL(r.url()).pathname]); }, () => {}));
  const ready = () => page.waitForFunction('window.READY && !window.OLD', { timeout: 60000 });

  await go('vr.html?dev=1&qmin=1');
  await ready();
  log('[first load]', (bytes / 1048576).toFixed(1), 'MB uncompressed;', sizes.sort((a, b) => b[0] - a[0]).slice(0, 6).map(([n, p]) => `${p} ${(n / 1048576).toFixed(1)}`).join(', '));
  await sleep(2500);
  await shot('flow-desktop-dev');
  await page.evaluate(() => { VR.debug.panel.tab = 'Actions'; VR.debug.panel.paintDom(); });
  await shot('flow-desktop-actions');

  await xr({ stereo: false });
  await go('vr.html?go=exhibition&qmin=1&skipIntro=1');
  await ready();
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 10000 });
  await sleep(6000);

  await page.evaluate(() => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    window.sticks = async () => { for (const v of [1, 0]) { for (const h of ['left', 'right']) XRD.controllers[h].updateButtonValue('thumbstick', v); await wait(250); } };
    // points the right controller at the i-th button of the panel and pulls the trigger
    window.press = async i => {
      const m = VR.debug.panel, h = m.hits[i], p = m.panel, V = p.position.constructor, Q = p.quaternion.constructor, c = XRD.controllers.right;
      const to = new V(((h.x + h.w / 2) / 1024 - .5) * .72, (.5 - (h.y + h.h / 2) / 1280) * .9, 0).applyQuaternion(p.quaternion).add(p.position);
      const from = new V(.2, 1.35, -.15), q = new Q().setFromUnitVectors(new V(0, 0, -1), to.sub(from).normalize());
      c.position.set(from.x, from.y, from.z); c.quaternion.set(q.x, q.y, q.z, q.w);
      await wait(250); c.updateButtonValue('trigger', 1); await wait(250); c.updateButtonValue('trigger', 0); await wait(300);
    };
    return sticks();
  });
  await page.waitForFunction('VR.debug.panel?.panel?.visible', { timeout: 5000 });
  await sleep(500);
  await shot('flow-vr-panel');
  log('[panel] tab before', await page.evaluate(() => VR.debug.panel.tab));
  await page.evaluate(() => press(1 + VR.debug.panel.tabs.indexOf('Actions')));
  log('[panel] tab after pointing at Actions', await page.evaluate(() => VR.debug.panel.tab));
  await shot('flow-vr-actions');
  await page.evaluate(() => press(1 + VR.debug.panel.tabs.length + 2));   // End quarter
  log('[quarter]', await page.evaluate(() => JSON.stringify({ phase: VR.play.M.phase, q: VR.play.M.q, banner: VR.play.msg })));
  await page.evaluate(() => press(0));                                    // Close
  log('[panel] open after Close', await page.evaluate(() => VR.debug.panel.open));
  await page.evaluate(() => XRD.quaternion.set(Math.sin(.28), 0, 0, Math.cos(.28)));
  await sleep(500);
  await shot('flow-break');
  await sleep(8000);
  log('[after break]', await page.evaluate(() => JSON.stringify({ phase: VR.play.M.phase, q: VR.play.M.q })));

  await page.evaluate(() => {
    const P = VR.play, done = P.opts.onOver;
    P.opts.onOver = r => { window.RESULT = { score: r.score, players: r.box.map(t => t.length), grade: r.grade, events: r.events }; done(r); };
    P.win(0);
  });
  await sleep(2500);
  await shot('flow-over');
  await page.waitForFunction('window.RESULT && VR.modeName === "title" && VR.mode', { timeout: 20000 });
  log('[result]', await page.evaluate(() => JSON.stringify(RESULT)));
  log('[next]', await page.evaluate(() => JSON.stringify({ mode: VR.modeName, match: !!VR.play, textures: VR.renderer.info.memory.textures, geometries: VR.renderer.info.memory.geometries })));

  // the online room sizes: a short half court is checked at the top instead of jumped for
  for (const size of [1, 3, 4]) {
    await page.evaluate(size => VR.go('match', { home: 0, away: 7, size, pick: { team: 0, index: 1 }, rules: { qmin: 1 }, skipIntro: true }), size);
    await page.waitForFunction('VR.play?.M.phase === "live"', { timeout: 30000 });
    await sleep(1500);
    log(`[size ${size}]`, await page.evaluate(() => { const M = VR.play.M; return JSON.stringify({ half: M.half, on: M.on.map(t => t.length), youOn: M.on[0].includes(VR.play.user.cur), phase: M.phase, banner: VR.play.msg }); }));
  }
  await page.evaluate(() => VR.go('title'));

  await page.evaluate(() => { window.OLD = 1; window.LOSE = VR.renderer.getContext().getExtension('WEBGL_lose_context'); LOSE.loseContext(); });
  await sleep(1500);
  log('[context lost]', await page.evaluate(() => JSON.stringify({ session: !!VR.session, msg: document.getElementById('msg').textContent, button: document.getElementById('enter').textContent })));
  await shot('flow-lost');
  await page.evaluate(() => LOSE.restoreContext());
  await ready();
  log('[restored] reloaded, ready');

  await page.evaluateOnNewDocument(() => {
    const f = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (p) { return p === 0x9246 ? 'Google SwiftShader' : f.call(this, p); };
  });
  await go('vr.html');
  await ready();
  log('[software]', await page.evaluate(() => JSON.stringify({ tier: VR.quality.tier, warn: !document.getElementById('warn').hidden })));
  await shot('flow-software');
};
