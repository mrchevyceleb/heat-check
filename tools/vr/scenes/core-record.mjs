// The performance recorder on an emulated headset: every scene it keeps, the table in the headset panel read at the
// Quest's own pixel size, the file saved by pointing at the button, and the flat page's copy after leaving.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core-record.mjs --w 2064 --h 2208 --cap 240
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'; import path from 'node:path';

export default async ({ page, browser, go, shot, sleep, log, xr }) => {
  const dir = path.resolve('_tmp/dl'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  await (await browser.target().createCDPSession()).send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir });

  await xr({ stereo: false });
  await go('vr.html');
  await page.waitForFunction('window.READY === 1', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 15000 });
  await sleep(3000);
  await page.evaluate(() => { VR.ui.close(); VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3 } }); });
  await page.waitForFunction('VR.play?.M.phase === "live"', { timeout: 60000 });
  await sleep(8000);
  await page.evaluate(() => {
    const p = VR.play, t = p.M.time;
    p.startReplay({ t: t - .5, h: p.M.on[0][1], k: 'shot' }, p.rec.clip(t - 3, t));
  });
  await sleep(3000);
  await page.evaluate(() => { VR.play.paused = true; VR.ui.open('pause'); });
  await sleep(2500);
  await page.evaluate(() => { VR.ui.close(); VR.play.paused = false; });
  await sleep(1000);

  await page.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    // points the right controller at the i-th button of the panel and pulls the trigger
    window.press = async i => {
      const m = VR.debug.panel, h = m.hits[i], p = m.panel, V = p.position.constructor, Q = p.quaternion.constructor, c = XRD.controllers.right;
      const to = new V(((h.x + h.w / 2) / 1024 - .5) * .72, (.5 - (h.y + h.h / 2) / 1280) * .9, 0).applyQuaternion(p.quaternion).add(p.position);
      const from = new V(.2, 1.35, -.15), q = new Q().setFromUnitVectors(new V(0, 0, -1), to.sub(from).normalize());
      c.position.set(from.x, from.y, from.z); c.quaternion.set(q.x, q.y, q.z, q.w);
      await wait(400); c.updateButtonValue('trigger', 1); await wait(300); c.updateButtonValue('trigger', 0); await wait(400);
    };
    await VR.toggleDebug();
    await wait(500);
    await press(1 + VR.debug.panel.tabs.indexOf('Perf'));
  });
  await sleep(800);
  await shot('record-panel');
  await page.evaluate(() => press(1 + VR.debug.panel.tabs.length));          // Save log
  await sleep(2000);
  log('[panel]', await page.evaluate(() => `tab ${VR.debug.panel.tab}; note "${VR.debug.panel.note}"`));
  const files = readdirSync(dir);
  log('[file]', files.map(f => `${f} ${statSync(path.join(dir, f)).size} bytes`).join(', ') || 'NONE');
  if (files.length) {
    const r = JSON.parse(readFileSync(path.join(dir, files[0]), 'utf8'));
    log('[head]', JSON.stringify({ ...r, scenes: Object.keys(r.scenes), agent: r.agent.slice(0, 60) }));
    for (const [n, s] of Object.entries(r.scenes)) log(`[${n}]`, JSON.stringify(s));
  }

  await page.evaluate(() => VR.session.end());
  await sleep(1500);
  log('[flat page] log button', await page.evaluate(() => document.getElementById('log').hidden ? 'hidden' : 'shown'));
  await page.setViewport({ width: 1280, height: 720 });
  await sleep(1500);
  await shot('record-gate');
  await page.evaluate(() => { VR.debug.panel.tab = 'Perf'; if (!VR.debug.panel.open) VR.debug.panel.toggle(); VR.debug.panel.paintDom(); });
  await sleep(500);
  await shot('record-desktop');
};
