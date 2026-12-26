// Runs the audio lab's measurements. `only=load,match` picks some; `secs=60` sets the match length. Chrome stays muted.
export default async ({ go, page, shot, log, xr, args }) => {
  await xr();
  await go('lab.html?n=audio');
  await page.waitForFunction('window.READY');
  const only = (args.only || 'load,classes,busiest,spatial,clicks,cpu,match,events,live').split(',');
  for (const name of only) {
    if (name !== 'load' && !only.includes('load') && !await page.evaluate(() => window.LOADED)) await page.evaluate(async () => { await LAB.load(); window.LOADED = true; });
    const t0 = Date.now();
    const out = await page.evaluate(async (name, secs) => { const o = await LAB[name](secs); if (name === 'load') window.LOADED = true; return o; }, name, +args.secs || 40);
    log(`\n== ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    if (Array.isArray(out)) for (const row of out) log(JSON.stringify(row));
    else for (const [k, v] of Object.entries(out)) log(`${k}: ${Array.isArray(v) && typeof v[0] === 'object' ? '\n  ' + v.map(x => JSON.stringify(x)).join('\n  ') : JSON.stringify(v)}`);
    if (name === 'match') await shot('audio-match');
  }
};
