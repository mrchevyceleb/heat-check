// The original flat game, CPU v CPU. args: h, a (team indexes), n (frames), gap (ms), q
export const share = true;
export default async ({ go, page, shot, film, sleep, log, args }) => {
  await go(`index.html?auto=watch&h=${args.h ?? 0}&a=${args.a ?? 1}&q=${args.q ?? 'medium'}`);
  await page.waitForFunction('window.READY', { timeout: 60000 }); await sleep(4000);
  log(await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL); }));
  await shot('flat'); await film('flat-film', +(args.n ?? 16), () => sleep(+(args.gap ?? 120)));
};
