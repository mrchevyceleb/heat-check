// Contact sheets from the motion lab. play.mjs tools/vr/scenes/motion.mjs s=walk,run [view=front,side] [tag=after] [from= to= every= cols= w= h= d= eye= ly= focus= still=1] [seat=x,y,z [lod=1]: from a headset's head, far-player mode]
import { mkdirSync, writeFileSync } from 'node:fs';
export const share = true; // pictures only: nothing here is timed
export default async ({ go, page, log, args }) => {
  await go('lab.html?n=motion'); await page.waitForFunction('window.READY', { timeout: 60000 });
  const dir = `_tmp/out/${args.tag || 'sheets'}`; mkdirSync(dir, { recursive: true });
  const num = Object.fromEntries(['from', 'to', 'every', 'cols', 'w', 'h', 'd', 'eye', 'ly', 'focus', 'fov', 'still', 'hide'].filter(k => args[k] !== undefined).map(k => [k, +args[k]]));
  if (args.seat) Object.assign(num, { seat: String(args.seat).split(',').map(Number), lod: !!+args.lod });
  for (const name of args.s.split(',')) for (const view of (args.view || 'front').split(',')) {
    const url = await page.evaluate((n, o) => LAB.sheet(n, o), name, { view, ...num });
    if (!url) { log(`[skip] ${name}`); continue; }
    writeFileSync(`${dir}/${name}-${view}${args.suffix || ''}.jpg`, Buffer.from(url.split(',')[1], 'base64')); log(`[sheet] ${name}-${view}`);
  }
};
