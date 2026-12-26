// the people on their feet round a day court, from a real match: do they stand on it?  play.mjs ... courts=boardwalk,blacktop
export const share = true;
export default async ({ page, go, xr, shot, sleep, log, args }) => {
  await xr({ stereo: false, eye: 1.62 });
  await go('vr.html?go=exhibition');
  await page.waitForFunction('window.READY', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.play && !VR.loading', { timeout: 60000 });
  const look = (x, z, tx, ty, tz) => page.evaluate((x, z, tx, ty, tz) => {
    VR.rig.position.set(x, 0, z); VR.rig.rotation.set(0, 0, 0);
    const yaw = Math.atan2(x - tx, z - tz), pitch = Math.atan2(ty - 1.62, Math.hypot(tx - x, tz - z));
    const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
    XRD.quaternion.set(cy * sp, sy * cp, -sy * sp, cy * cp);
  }, x, z, tx, ty, tz);
  for (const court of (args.courts ?? 'boardwalk,blacktop').split(',')) {
    await page.evaluate(c => { VR.speed = 1; VR.go('exhibition', { rules: { qmin: 3, court: c } }); }, court);
    await page.waitForFunction(`VR.play?.M && !VR.loading && VR.stage.arena?.kind.cup === '${court}'`, { timeout: 120000 });
    await sleep(4000);
    await page.evaluate(() => { VR.speed = 1e-4; });
    const at = await page.evaluate(() => VR.stage.arena.people.near.filter(p => p.role === 6 && !p.y).map(p => [p.x, p.z, p.yaw]));
    log(`[${court}]`, at.length, 'standing');
    for (const [name, want] of [['far', p => p[1] < -9], ['near', p => p[1] > 9], ['end', p => Math.abs(p[0]) > 16]]) {
      const p = at.filter(want)[2];
      if (!p) { log('[none]', court, name); continue; }
      await look(p[0] * .82 + (name === 'end' ? 0 : 2), p[1] * (name === 'end' ? .9 : .62), p[0], .7, p[1]);
      await sleep(700);
      await shot(`stand-${court}-${name}`);
    }
  }
};
