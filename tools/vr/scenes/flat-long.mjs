// Flat game for 90 game seconds (secs=), replays included, and at least two wraps of the 7 s replay ring, where size mismatches show. Ends at once on a page error.
// Steps the game itself at 60 Hz and draws every 8th frame, so it does not wait for a slow headless GPU.
export const share = true;
export default async ({ go, page, log, args }) => {
  let bad = false; page.on('pageerror', () => { bad = true; });
  await go(`index.html?auto=watch&h=${args.h ?? 2}&a=${args.a ?? 3}&q=low`); await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.evaluate(() => {
    window.HOLD = 1; const S = APP.play.S, draw = S.render; let n = 0;
    S.render = function (...a) { if (n++ % 8 === 0) return draw.apply(this, a); };
  });
  let wraps = 0, last = 0, t = 0, replays = 0; const t0 = Date.now();
  while ((wraps < 2 || t < (+args.secs || 90)) && !bad) {
    const r = await page.evaluate(() => { try { for (let k = 0; k < 30; k++) APP.play.frame(1 / 60); return { i: APP.play.rec.i, phase: APP.play.M.phase, rp: APP.play.lastRp, score: APP.play.M.score }; } catch (e) { return { error: e.stack }; } });
    if (r.error) { log(r.error); throw new Error('the game crashed'); }
    if (r.i < last) wraps++; last = r.i; t += .5; if (r.rp > 0 && r.rp !== replays) log('replay at', replays = r.rp);
    if (t % 30 === 0) log(r);
  }
  log({ wraps, crashed: bad, gameSeconds: t, seconds: (Date.now() - t0) / 1000 });
};
