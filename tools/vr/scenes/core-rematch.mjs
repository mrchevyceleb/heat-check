// A match keeps the bodies of the one before. Are they still the right ones, and whole? Loads the same match again and
// again: straight, after somebody was re-dressed mid-game (a friend joining online), and with two teammates who share
// a name and a number. Takes a picture of the first two, turned to where the players are.
// node tools/vr/play.mjs tools/vr/scenes/core-rematch.mjs
export default async ({ page, go, sleep, log, xr, shot }) => {
  await xr({ stereo: true });
  await go('vr.html');
  await page.waitForFunction('window.READY === 1', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 30000 });

  // loads a match and says which bodies are new since the last one, by side (10, 10, 2 officials)
  const load = async (what, twins) => {
    const s = await page.evaluate(async twins => {
      const o = { home: 3, away: 5, pick: { team: 0, index: 0 }, rules: { qmin: 2 }, skipIntro: true };
      if (twins) {
        const T = structuredClone(VR.play.T), [a, b] = T[0].players;
        T[0].players[1] = { ...b, name: a.name, num: a.num };
        o.teams = T;
      }
      await VR.go('title'); VR.ui.close();
      await VR.go('match', o); VR.ui.close();
      const P = VR.play, seen = window.SEEN ??= new Set(), by = [P.M.squad[0], P.M.squad[1], P.refs];
      const made = by.map(side => side.filter(h => !seen.has(h.gfx)).length);
      for (const h of P.bodies) seen.add(h.gfx);
      return {
        bodies: P.bodies.length, distinct: new Set(P.bodies.map(h => h.gfx)).size, made: made.join('+'),
        wrong: P.bodies.filter(h => h.gfx.p.name !== h.p.name || h.gfx.p.num !== h.p.num).length,
        inScene: P.bodies.filter(h => h.gfx.group.parent && h.gfx.group.visible).length,
      };
    }, twins);
    log(`[${what}] ${JSON.stringify(s)}`);
    return s;
  };
  const picture = async name => {
    await sleep(2500);
    await page.evaluate(() => {
      const P = VR.play, m = VR.stage.cam.matrixWorld.elements, on = P.bodies.filter(h => !h.seat && !h.out && !h.isRef);
      const x = on.reduce((a, h) => a + h.x, 0) / on.length, z = on.reduce((a, h) => a + h.z, 0) / on.length;
      const yaw = Math.atan2(m[12] - x, m[14] - z) - VR.rig.rotation.y;
      XRD.quaternion.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2));
    });
    await sleep(600);
    await shot(`rematch-${name}`);
  };
  const want = (what, s, made) => log(`${s.made === made && s.distinct === s.bodies && s.wrong === 0 && s.inScene === s.bodies ? 'PASS' : 'FAIL'} ${what}`);

  await page.evaluate(() => VR.ui.close());
  want('first match builds everybody', await load('first'), '10+10+2');
  await picture('first');
  want('rematch builds nobody', await load('rematch'), '0+0+0');
  await picture('again');
  await page.evaluate(() => { const [h, other] = [VR.play.M.squad[0][2], VR.play.M.squad[1][3]]; h.gfx.wear({ ...other.p, name: 'Rae Holloway', num: 23 }); });
  want('after a re-dress that side is built again, as itself', await load('after wear'), '10+0+0');
  want('teammates with one name and number are two bodies', await load('twins', true), '10+0+0');
};
