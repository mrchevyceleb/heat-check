// Where the frame goes: CPU per system, triangles per thing, texture memory. Also opens the debug panel in VR.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core-perf.mjs
export default async ({ page, go, shot, sleep, log, xr }) => {
  // the yardstick: how even are frames with nothing at all to draw
  await page.goto('about:blank');
  log('[blank page rAF ms]', await page.evaluate(() => new Promise(done => {
    const d = []; let last = 0;
    requestAnimationFrame(function f(t) { if (last) d.push(t - last); last = t; if (d.length < 240) return requestAnimationFrame(f); d.sort((a, b) => a - b); done(`p50 ${d[120].toFixed(1)} p90 ${d[216].toFixed(1)} p99 ${d[237].toFixed(1)}; over 19.4: ${d.filter(x => x > 19.4).length}/240`); });
  })));
  await xr({ stereo: true });
  await go('vr.html?go=exhibition&qmin=2&skipIntro=1');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 10000 });
  await sleep(4000);
  for (const [name, yaw] of [['ahead', 0], ['left', Math.PI / 2], ['right', -Math.PI / 2], ['behind', Math.PI]]) {
    await page.evaluate(y => XRD.quaternion.set(0, Math.sin(y / 2), 0, Math.cos(y / 2)), yaw);
    await sleep(400);
    log(`[view ${name}]`, await page.evaluate(() => `draws ${VR.renderer.info.render.calls}, tris ${(VR.renderer.info.render.triangles / 1000).toFixed(0)} k`));
  }
  await page.evaluate(() => window.XRD.quaternion.set(0, Math.sin(-Math.PI / 4), 0, Math.cos(-Math.PI / 4)));
  await sleep(300);
  await page.evaluate(() => VR.toggleDebug());
  await sleep(6000);
  await page.evaluate(() => { VR.debug.panel.tab = 'Stats'; VR.debug.panel.refresh(); });
  await sleep(1500);
  log('[stats]\n' + await page.evaluate(() => VR.debug.panel.stats().join('\n')));
  await shot('core-debug-stats');
  log('[audio]', await page.evaluate(() => JSON.stringify(VR.audio.stats())));
  log('[triangles]\n' + await page.evaluate(() => {
    const tri = o => (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.geometry.instanceCount ?? 1);
    const P = VR.play, out = [], all = o => { let t = 0, n = 0; o.traverse(m => { if (m.isMesh || m.isPoints) { t += tri(m); n++; } }); return [Math.round(t), n]; };
    // what each athlete puts in front of one eye at the detail it is on now (a shadow-only proxy has an empty range)
    const lods = {};
    for (const h of P.bodies) {
      const L = lods[h.gfx.lod ?? 'flat'] ||= { players: 0, tris: 0, meshes: 0 };
      L.players++;
      h.gfx.group.traverseVisible(m => { if (m.isMesh && m.geometry.drawRange.count) { L.tris += tri(m); L.meshes++; } });
    }
    for (const [l, L] of Object.entries(lods)) out.push(`athletes at lod ${l}: ${L.players} players, ${Math.round(L.tris / L.players)} tris and ${(L.meshes / L.players).toFixed(1)} meshes each`);
    for (const c of P.ar.g.children) { const [x, y] = all(c); if (x > 1500) out.push(`arena ${c.type} ${c.material?.type ?? ''}: ${x} tris, ${y} meshes`); }
    out.push('ball ' + all(P.S.ball)[0]);
    return out.join('\n');
  }));
  // close the panel, then an end-of-quarter and a replay to the jumbotron
  await page.evaluate(() => { VR.toggleDebug(); window.XRD.quaternion.set(Math.sin(.28), 0, 0, Math.cos(.28)); });
  await page.evaluate(() => { const P = VR.play, h = P.M.on[0][0]; P.startReplay({ h, t: P.M.time - .6, k: 'dunk' }, P.rec.clip(P.M.time - 2.8, P.M.time)); });
  await sleep(1200);
  log('[replay]', await page.evaluate(() => JSON.stringify({ replaying: !!VR.play.rp, draws: VR.renderer.info.render.calls, tris: VR.renderer.info.render.triangles })));
  await shot('core-jumbotron');
};
