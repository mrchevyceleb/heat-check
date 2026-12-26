// The picture path of the real Quest browser (projection layers and its own anti-aliasing, see tools/vr/quest-layers.js):
// is anything on it, and does the page say afterwards what happened?
// node tools/vr/play.mjs tools/vr/scenes/layers.mjs --w 1920 --h 960 --cap 200 [url=https://…] [simple=1] [hang=1] [leave=1]
import { writeFileSync } from 'node:fs';
export const share = true;
export default async ({ page, go, sleep, log, xr, args }) => {
  const tag = args.simple ? 'simple' : args.hang ? 'hang' : 'full', q = `?log=1${args.simple ? '&simple=1' : ''}`;
  let bad = 0;
  const check = (ok, what) => { log(ok ? 'PASS' : 'FAIL', what); if (!ok) bad = 1; };
  await page.evaluateOnNewDocument(() => { window.QUEST_MSAA = window.QUEST_NODEPTH = true; });
  await xr({ stereo: true, layers: true });
  const open = async () => { if (args.url) await page.goto(args.url + q); else await go('vr.html' + q); await page.waitForFunction('window.READY === 1', { timeout: 120000 }); };
  const line = () => page.$eval('#trip', e => e.textContent), enter = async () => { await page.click('#enter'); await page.waitForFunction('VR.session', { timeout: 20000 }); };
  await open();
  if (args.leave) {         // out again halfway in, and back: nothing may stay held back
    await enter(); await page.waitForFunction('VR.stage.part && VR.stage.part[1].indexOf(VR.stage.part[0]) > 4', { timeout: 20000, polling: 5 });
    await page.evaluate(() => VR.session.end()); await sleep(1500);
    check(await page.evaluate(() => !VR.session && !VR.loading && !VR.stage.part && !VR.stage.hold), 'left halfway: the flat page is whole again');
    await page.evaluate(() => { let n = 0; const get = XRFrame.prototype.getViewerPose; XRFrame.prototype.getViewerPose = function (...a) { return ++n < 180 ? null : get.apply(this, a); }; });
    await enter(); await page.evaluate(() => VR.go('match', { home: 0, away: 7, rules: { qmin: 3, court: 'home' } })); await sleep(1500);
    const r = await page.evaluate(() => questShot()); writeFileSync('_tmp/out/layers-leave.jpg', Buffer.from(r.url.split(',')[1], 'base64'));
    check(r.lit > .05 && await page.evaluate(() => VR.modeName === 'match' && !!VR.play && !VR.loading), `back in, no tracking at first, a match pressed at once: ${(r.lit * 100).toFixed(1)}% lit`);
    if (bad) throw new Error('see above');
    return;
  }
  if (args.hang) {          // the graphics chip stops answering halfway in: no more frames
    await page.evaluate(() => { let n = 0; const f = VR.stage.firstDraw; VR.stage.firstDraw = function (...a) { if (++n === 9) XRSession.prototype.requestAnimationFrame = () => 0; return f.apply(this, a); }; });
    await enter(); await sleep(3000); await open();
    const l = await line(); check(/Last step: drawing part \d+ of /.test(l), l);
    check(await page.$eval('#mode', e => !e.hidden && e.textContent), 'the way to simple graphics is on the page');
    if (bad) throw new Error('see above');
    return;
  }
  const look = async name => {
    if (args.simple) return void await page.screenshot({ path: `_tmp/out/layers-${tag}-${name}.png` });   // the older layer draws to the page itself
    const r = await page.evaluate(() => questShot()); writeFileSync(`_tmp/out/layers-${tag}-${name}.jpg`, Buffer.from(r.url.split(',')[1], 'base64'));
    check(r.lit > .05 && !r.err, `${name}: ${(r.lit * 100).toFixed(1)}% of the picture is lit, gl error ${r.err}`);
  };
  await page.evaluate(() => { window.STEPS = []; const f = VR.stage.note; VR.stage.note = s => { STEPS.push([Math.round(performance.now()), s]); f(s); };
    window.HIDDEN = 0; const d = VR.stage.firstDraw; VR.stage.firstDraw = function (...a) { if (a[2] && VR.stage.veil.visible) HIDDEN++; return d.apply(this, a); }; });
  await enter();
  await page.waitForFunction('VR.stage.part && !VR.stage.veil.visible', { timeout: 20000, polling: 5 }); await look('entry');   // the menus have faded in
  await page.waitForFunction('!VR.loading', { timeout: 20000 });
  const steps = await page.evaluate(() => STEPS); log(`${steps.length} parts in ${steps.at(-1)[0] - steps[0][0]} ms: ${steps.at(-1)[1]}`);
  check(await page.evaluate(() => HIDDEN === 0), 'the menus are in view before the first part of the arena');
  for (const s of [500, 4000]) { await sleep(s); await look(`title-${s}`); }
  await page.evaluate(() => VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3, court: 'home' } }));
  for (const s of [1000, 6000]) { await sleep(s); await look(`match-${s}`); }
  await page.evaluate(() => VR.session.end()); await page.waitForFunction('!VR.session');
  const l = await line(); check(/Last step: (playing|everything drawn)/.test(l) && (args.simple || /Picture: [1-9]\d*% lit/.test(l)) && /Errors: none/.test(l), l);
  if (bad) throw new Error('see above');
};
