// The officials beside a headset player: a real VR match with the player as the jumper, sampled twice a second from
// the tip-off on. node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/motion-ref.mjs tag=after
import { writeFileSync } from 'node:fs';
export const share = true; // pictures and distances only
export default async ({ page, go, shot, sleep, log, xr, args }) => {
  const tag = args.tag || 'ref';
  await xr({ stereo: false });
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.ui.screen', { timeout: 10000 });
  await sleep(500);
  const start = index => page.evaluate(async index => { VR.ui.close(); await VR.go('match', { home: 0, away: 7, pick: { team: 0, index }, rules: { qmin: 3, fouls: false } }); }, index);
  await start(0);
  const jumper = await page.evaluate(() => { const M = VR.play.M; return M.squad[0].indexOf(M.on[0].slice().sort((a, b) => b.sc + b.r.vrt / 300 - a.sc - a.r.vrt / 300)[0]); });
  await start(jumper);
  const rows = []; let yaw = 0;
  for (let i = 0; i < 28; i++) {
    const r = await page.evaluate(yaw => {
      const p = VR.play, me = p.user.cur, ref = p.refs[0], h = VR.head, m = VR.camera.matrixWorld.elements;
      const turn = Math.atan2(ref.x - h.x, ref.z - h.z) - Math.atan2(-m[8], -m[10]);
      const next = yaw + Math.atan2(Math.sin(turn), Math.cos(turn));
      XRD.quaternion.set(0, Math.sin(next / 2), 0, Math.cos(next / 2));
      return { t: +p.M.time.toFixed(2), phase: p.M.phase, me: [me.x, me.z], refs: p.refs.map(r => [r.x, r.z]), next };
    }, yaw);
    yaw = r.next; delete r.next;
    r.d = r.refs.map(q => +Math.hypot(q[0] - r.me[0], q[1] - r.me[1]).toFixed(2));
    rows.push(r);
    await sleep(120);
    if (i % 2 === 0) await shot(`${tag}-${String(i / 2).padStart(2, '0')}`);
    await sleep(300);
  }
  writeFileSync(`_tmp/out/${tag}.json`, JSON.stringify(rows));
  log('[ref]', JSON.stringify({ jumper, nearest: Math.min(...rows.flatMap(r => r.d)), inside25: rows.filter(r => Math.min(...r.d) < 2.4).length, of: rows.length, phases: [...new Set(rows.map(r => r.phase))] }));
};
