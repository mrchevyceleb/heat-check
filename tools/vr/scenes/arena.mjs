// Stereo captures of the arena from the floor, with its own draw and triangle counts.
// node tools/vr/build.mjs lab:arena && node tools/vr/play.mjs tools/vr/scenes/arena.mjs --w 3360 --h 1760 --cap 240 [venue=home] [views=a,b] [reflect=1] [tag=x]
//   contact=1: how far anyone's soles are from what they stand on.  stand=1: scale figures on the court.
export const share = true;

export default async ({go, page, shot, sleep, log, xr, args}) => {
  const venue = args.venue ?? 'home', tag = args.tag ?? '';
  const views = (args.views ?? 'centre,arc,paint,corner,under,rim,glass,bench,table,far,stands,left,behind,up,floor,ball,title').split(',');
  await xr({stereo: true, eye: 1.7});
  await go(`lab.html?n=arena&venue=${venue}${args.stand ? '&stand=1' : ''}`);
  await page.waitForFunction('window.READY', {timeout: 90000});
  log('load ms', await page.evaluate(() => Math.round(LAB.loadMs)), 'ball bake ms', await page.evaluate(() => Math.round(LAB.ballMs)));
  if (args.contact) log('contact', JSON.stringify(await page.evaluate(() => LAB.contact())));
  if (args.garbage) {                                  // bytes the arena's update throws away per frame, by function
    const cdp = await page.createCDPSession(), frames = 600, by = {};
    await page.evaluate(n => LAB.churn(n), frames * 4);          // warm: unoptimised code boxes every number
    await cdp.send('HeapProfiler.enable');
    await cdp.send('HeapProfiler.startSampling', {samplingInterval: 512, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true});
    await page.evaluate(n => LAB.churn(n), frames);
    const {profile} = await cdp.send('HeapProfiler.stopSampling');
    const walk = (node, inside) => {
      const f = node.callFrame, here = inside || f.functionName === 'churn';
      if (here && node.selfSize) { const key = `${f.functionName || '(anon)'}:${f.lineNumber}`; by[key] = (by[key] ?? 0) + node.selfSize / frames; }
      for (const c of node.children) walk(c, here);
    };
    walk(profile.head, false);
    log('garbage bytes/frame', JSON.stringify(Object.fromEntries(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => [k, Math.round(v)]))));
  }
  await page.evaluate(() => LAB.enter());
  await sleep(600);
  for (const v of views) {
    await page.evaluate(v => LAB.view(v), v);
    await sleep(v === 'title' ? 2500 : 400);
    log(v, JSON.stringify(await page.evaluate(() => LAB.measure())));
    await sleep(120);
    await shot(`${venue}-${v}${tag}`, {type: 'jpeg'});
    if (args.dump) log(v, 'triangles by mesh', JSON.stringify(await page.evaluate(() => LAB.breakdown())));
    if (args.parts) log(v, 'drawn, both eyes', JSON.stringify(await page.evaluate(() => LAB.parts())));
  }
  if (args.reflect) for (const v of ['centre', 'paint']) for (const kind of ['planar', 'probe']) {
    await page.evaluate((v, kind) => { LAB.view(v); LAB.reflect(kind); }, v, kind);
    await sleep(500);
    log('reflect', v, kind, JSON.stringify(await page.evaluate(() => LAB.measure())));
    await sleep(120);
    await shot(`reflect-${v}-${kind}`, {type: 'jpeg'});
  }
};
