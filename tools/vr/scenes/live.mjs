// The game from its real web address, in a clean browser that is signed in to nothing: what a tester's first visit gets.
// node tools/vr/play.mjs tools/vr/scenes/live.mjs --w 1920 --h 1440 --cap 300 url=https://name.example/?log
export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, shot, sleep, log, xr, args }) => {
  const url = new URL(args.url), cdp = await page.createCDPSession(), foreign = new Set(), failed = new Set(), big = new Map();
  await cdp.send('Network.enable');
  let wire = 0, n = 0; const name = new Map();
  cdp.on('Network.requestWillBeSent', e => { if (!/^(https?|wss?):/.test(e.request.url)) return; n++; name.set(e.requestId, e.request.url); if (new URL(e.request.url).host !== url.host) foreign.add(e.request.url); });
  cdp.on('Network.responseReceived', e => { if (e.response.status >= 400) failed.add(`${e.response.status} ${e.response.url}`); });
  cdp.on('Network.loadingFinished', e => { wire += e.encodedDataLength; if (name.has(e.requestId)) big.set(name.get(e.requestId), e.encodedDataLength); });
  const mb = b => (b / 1048576).toFixed(2), ok = (what, good, more = '') => { log(`${good ? 'PASS' : 'FAIL'} ${what} ${more}`); if (!good) bad = 1; }; let bad = 0;

  await xr({ stereo: false });
  let t = Date.now(); const r = await page.goto(url.href), h = r.headers();
  ok('the page opens without a login', r.status() === 200 && new URL(page.url()).host === url.host, `${r.status()} ${page.url()}`);
  ok('search engines are told to stay out', /noindex/.test(h['x-robots-tag'] ?? ''), h['x-robots-tag']);
  await page.waitForFunction('window.READY === 1', { timeout: 120000 });
  log('[first visit]', `${((Date.now() - t) / 1000).toFixed(1)} s to the title, ${n} requests, ${mb(wire)} MB`, [...big].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([u, b]) => `${u.split('/').pop()} ${mb(b)}`).join(', '));
  await sleep(1500); await shot('live-page');
  n = wire = 0; t = Date.now(); await page.reload(); await page.waitForFunction('window.READY === 1', { timeout: 120000 });
  log('[second visit]', `${((Date.now() - t) / 1000).toFixed(1)} s, ${n} requests, ${mb(wire)} MB`);

  await page.click('#enter'); await page.waitForFunction('VR.session', { timeout: 20000 }); await sleep(4000); await shot('live-enter');
  for (const [mode, opts] of [['practice', { drill: 'free' }], ['match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3, court: 'home' } }]]) {
    t = Date.now(); await page.evaluate((m, o) => VR.go(m, o), mode, opts);
    log(`[${mode}]`, `in ${((Date.now() - t) / 1000).toFixed(1)} s`); await sleep(8000); await shot(`live-${mode}`);
  }
  await sleep(15000); await shot('live-match-later');
  ok('the match runs', await page.evaluate(() => VR.play.M.time > 10), await page.evaluate(() => `${VR.play.M.phase}, ${VR.play.M.time.toFixed(0)} s in`));
  await page.evaluate(() => VR.go('title', {})); await sleep(1500);
  await page.evaluate(() => VR.session.end()); await sleep(1000);
  ok('the save button is there afterwards', await page.evaluate(() => !document.getElementById('log').hidden));
  ok('nothing is asked of any other site', !foreign.size, [...foreign].join(' '));
  ok('nothing is missing', !failed.size, [...failed].join(' '));
  if (bad) throw new Error('the live address is not right');
};
