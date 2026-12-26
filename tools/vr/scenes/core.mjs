// vr.html in an emulated Quest 3 with stereo: boot, enter VR, watch a match, report draws and triangles.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core.mjs [secs=8]
export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, go, shot, sleep, log, xr, args }) => {
  await xr({ stereo: true });
  await go(`vr.html?${args.q ?? 'go=exhibition'}`);     // the title has no match behind it: watch a CPU game
  await page.waitForFunction('window.READY', { timeout: 60000 });
  log('[ready]', await page.evaluate(() => JSON.stringify({ ready: window.READY, gpu: VR.gpu, mode: VR.modeName, msg: document.getElementById('msg').textContent, button: !document.getElementById('enter').hidden })));
  await shot('core-desktop');
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 10000 });
  await sleep(+args.secs * 1000 || 7000);
  const read = () => page.evaluate(async () => {
    const r = VR.renderer.info, M = VR.play.M;
    let frames = 0;
    await new Promise(done => { const s = VR.session; const f = () => { if (++frames === 90) done(); else s.requestAnimationFrame(f); }; s.requestAnimationFrame(f); });
    return JSON.stringify({ presenting: VR.renderer.xr.isPresenting, eyes: VR.renderer.xr.getCamera().cameras.length, draws: r.render.calls, tris: r.render.triangles, geom: r.memory.geometries, tex: r.memory.textures, programs: r.programs.length, phase: M.phase, q: M.q, clock: +M.clock.toFixed(1), score: M.score, head: VR.head.toArray().map(v => +v.toFixed(2)), foveation: VR.quality.fov, scale: VR.quality.scale });
  });
  log('[vr]', await read());
  await shot('core-vr');
  // look down the court to the far basket, then to the near one
  for (const [name, yaw] of [['left', Math.PI / 2], ['right', -Math.PI / 2], ['back', Math.PI]]) {
    await page.evaluate(yaw => window.XRD.quaternion.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)), yaw);
    await sleep(700);
    log(`[${name}]`, await read());
    await shot(`core-vr-${name}`);
  }
};
