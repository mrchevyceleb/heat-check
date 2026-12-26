// Proves the emulated Quest 3 path: enters immersive-vr, two eyes, both controllers.
export const share = true;
export default async ({ go, page, shot, sleep, log, xr }) => {
  await xr({ stereo: true, eye: 1.7 }); await go('lab.html?n=smoke'); await page.waitForFunction('window.READY');
  await page.evaluate(() => { const { left, right } = XRD.controllers; left.position.set(-.2, 1.4, -.4); right.position.set(.2, 1.4, -.4); return LAB.enter(); });
  await sleep(800); log(await page.evaluate(() => ({ presenting: LAB.r.xr.isPresenting, frames: LAB.frames, eyes: LAB.r.xr.getCamera().cameras.length }))); await shot('smoke');
};
