// Two emulated Quest headsets in one room, each running the whole of vr.html: they meet, see each other move, the
// guest takes a shot the host judges, and the match carries on when the host walks out.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/net.mjs --cap 170 [size=1]
import { readFileSync } from 'node:fs';
import { startRoomServer } from '../../../server/room.mjs';

export default async ({ page, browser, go, shot, sleep, log, xr, base, args }) => {
  const size = +(args.size || 5);
  const t0 = Date.now(), say = log;
  log = (...a) => say(`${((Date.now() - t0) / 1000).toFixed(0)}s`, ...a);
  const rooms = await startRoomServer({ port: 0, host: '127.0.0.1', log: () => {} });
  const url = `vr.html?net=ws://127.0.0.1:${rooms.port}`;
  const check = (ok, what, detail = '') => { log(ok ? 'PASS' : 'FAIL', what, detail ? `(${detail})` : ''); if (!ok) throw new Error(what); };
  await xr({ stereo: true });
  await go(url);

  // the second headset: its own window, so neither tab is throttled, with the same stubs play.mjs gives the first
  const other = await (await browser.createBrowserContext()).newPage();
  await other.evaluateOnNewDocument(() => {
    Element.prototype.requestPointerLock = async () => {}; Document.prototype.exitPointerLock = () => {}; Element.prototype.requestFullscreen = async () => {};
    if (navigator.keyboard) navigator.keyboard.lock = async () => {};
  });
  await other.evaluateOnNewDocument(readFileSync('node_modules/iwer/build/iwer.min.js', 'utf8'));
  await other.evaluateOnNewDocument(() => { const d = new IWER.XRDevice(IWER.metaQuest3, { stereoEnabled: true }); d.installRuntime({ forceInstall: true }); d.position.set(0, 1.7, 0); window.XRD = d; });
  let errors = 0;
  other.on('pageerror', e => { errors++; console.error('[pageerror guest]', String(e.stack ?? e).slice(0, 900)); });
  other.on('console', m => { if (m.type() === 'error') { errors++; console.error('[error guest]', m.text().slice(0, 500)); } });
  await other.goto(base + url, { waitUntil: 'load', timeout: 60000 });

  const pages = [page, other];
  for (const p of pages) { await p.waitForFunction('window.READY', { timeout: 60000 }); await p.evaluate(() => VR.ui.close()); await p.click('#enter'); await p.waitForFunction('VR.session', { timeout: 10000 }); }
  log('[both in VR]');

  const code = await page.evaluate(size => VR.net.host({ name: 'ANA', settings: { mode: 'exhibition', coop: false, size, home: 0, away: 7, qmin: 3 } }), size);
  await other.evaluate(code => VR.net.join(code, { name: 'BEN' }), code);
  await other.evaluate(() => VR.net.ready(true));
  await page.waitForFunction("VR.net.players.filter(p => p.ready).length === 1", { timeout: 5000 });
  await page.evaluate(() => VR.net.start());
  for (const p of pages) await p.waitForFunction("VR.modeName === 'online' && VR.play?.M && VR.net.role", { timeout: 60000 });
  const slot = await other.evaluate(() => VR.net.slot);
  check(true, 'both headsets built the same match', `room ${code}, guest in spot ${slot}`);
  check(await page.evaluate(() => VR.net.isHost), 'the headset that pressed start still runs the match');
  const floors = await Promise.all(pages.map(p => p.evaluate(() => `${VR.play.M.on.map(t => t.length).join('v')} ${VR.play.M.half ? 'half' : 'full'}`)));
  check(floors.every(f => f === `${size}v${size} ${size < 4 ? 'half' : 'full'}`), 'both headsets have the room\'s team size on the floor', floors.join(' | '));
  await page.waitForFunction("VR.play.M.phase === 'live'", { timeout: 40000 });

  // the host's CPUs step aside, so the check is about the two people
  await page.evaluate(slot => {
    const M = VR.play.M, mine = VR.play.user.cur, ben = M.squad[slot / 5 | 0][slot % 5];
    for (const c of M.coach) c.think = () => {};
    window.ben = ben;
    M.all.filter(h => h !== mine && h !== ben).forEach((h, k) => h.place(-ben.side * (3 + k % 4), k % 2 ? 4.5 : -4.5, 0));
    M.ball.holder = null; M.ball.set([2, .12, 6.8]);   // walked to a spot while holding it, that is a travel and a new check ball
  }, slot);

  // walk each person to a spot and turn them to look at a point; hands up in front
  const stand = (p, x, z, lx, lz, lift = 1.35) => p.evaluate((x, z, lx, lz, lift) => {
    const seat = VR.play.user, rig = VR.rig;
    seat.move(x - VR.head.x, z - VR.head.z);
    const yaw = Math.atan2(lx - x, lz - z) - rig.rotation.y - Math.PI, cs = Math.cos(yaw), sn = Math.sin(yaw);
    XRD.quaternion.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2));
    for (const [hand, dx] of [['left', -.24], ['right', .24]]) {
      const c = XRD.controllers[hand];
      c.position.set(dx * cs - .38 * sn, lift, -dx * sn - .38 * cs);
      c.quaternion.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2));
    }
  }, x, z, lx, lz, lift);
  const side = await page.evaluate(() => ben.side), rim = side * 12.75, at = side * (12.75 - 3.6);
  await stand(other, at, 0, rim, 0);
  await stand(page, at + side * .6, 2.6, at, 0);
  await sleep(1500);
  const seen = await page.evaluate(() => ({ x: +ben.x.toFixed(2), z: +ben.z.toFixed(2), remote: VR.net.remote(ben) }));
  check(seen.remote && Math.hypot(seen.x - at, seen.z) < .5, 'the host sees the guest where the guest stands', JSON.stringify(seen));

  // the ball into the guest's hands, decided by the host
  await page.evaluate(() => { const M = VR.play.M; M.phase = 'live'; M.inb = M.flt = null; M.sc = 24; M.ball.holder = ben; });
  await other.waitForFunction("VR.play.user.hands.state !== 'free'", { timeout: 5000 });
  await other.evaluate(() => XRD.controllers.right.updateButtonValue('squeeze', 1));
  await sleep(1000);
  await shot(`net-host-sees-guest-${size}`);
  await other.screenshot({ path: `_tmp/out/net-guest-holding-${size}.png` });
  check(await page.evaluate(() => VR.play.M.ball.holder === ben), 'the guest holds the ball on both headsets');

  // hold B and let go: the accessible shot. The host's ball decides whether it went in.
  let score = 0, tries = 0;
  while (!score && tries < 4) {
    tries++;
    await page.evaluate(() => { const M = VR.play.M; M.phase = 'live'; M.inb = M.flt = null; M.sc = 24; M.ball.holder = ben; });
    await other.waitForFunction("VR.play.user.hands.state !== 'free'", { timeout: 5000 });
    await stand(other, at, 0, rim, 0);
    await other.evaluate(() => XRD.controllers.right.updateButtonValue('squeeze', 1));
    await sleep(500);
    await other.evaluate(() => new Promise(done => { const c = XRD.controllers.right; c.updateButtonValue('b-button', 1); setTimeout(() => { c.updateButtonValue('b-button', 0); c.updateButtonValue('squeeze', 0); done(); }, 500); }));
    await sleep(450);
    if (tries === 1) await shot(`net-host-sees-shot-${size}`);
    await sleep(2200);
    score = await page.evaluate(() => VR.play.M.score[ben.team]);
  }
  await sleep(600);
  const boards = await Promise.all(pages.map(p => p.evaluate(() => VR.play.M.score.join('-'))));
  check(score > 0 && boards[0] === boards[1], 'a shot let go on the guest scores on both headsets', `${boards.join(' / ')} after ${tries} tries`);

  log('[guest]', await other.evaluate(() => JSON.stringify({ renderDelayMs: Math.round(VR.net.role.delay), clock: +VR.play.M.clock.toFixed(1), phase: VR.play.M.phase })));
  const before = await other.evaluate(() => VR.play.M.clock);
  await page.evaluate(() => VR.net.leave());
  await other.waitForFunction("VR.net.isHost && VR.net.role?.kind === 'authority'", { timeout: 6000 });
  await sleep(7000);
  const after = await other.evaluate(() => ({ clock: VR.play.M.clock, score: VR.play.M.score.join('-'), phase: VR.play.M.phase }));
  const kept = after.score.split('-').every((n, t) => +n >= +boards[1].split('-')[t]);   // the CPU in the host's spot may well score
  check(kept && after.clock < before,'the host leaves and the guest carries the match on', `${before.toFixed(1)} s -> ${after.clock.toFixed(1)} s, ${after.score}, ${after.phase}`);
  await other.screenshot({ path: `_tmp/out/net-guest-now-host-${size}.png` });
  check(!errors, 'no errors on the second headset', `${errors}`);
  rooms.close?.();
};
