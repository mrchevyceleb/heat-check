// Draws and triangles per pass (eyes, shadow, jumbotron) and who they belong to, at tip-off, live and in a replay.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core-cost.mjs [detail=1: every mesh]
export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, go, sleep, log, xr, shot, args }) => {
  await xr({ stereo: true });
  await go('vr.html?go=title');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 10000 });
  await page.evaluate(async () => { VR.ui.close(); await VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3, fouls: false } }); });
  const cost = (tag, rows = 30) => page.evaluate(async (rows, detail) => {
    const r = VR.renderer, S = VR.stage, draw = r.renderBufferDirect, frame = VR.frame.bind(VR);
    const own = o => { for (let p = o; p; p = p.parent) { if (p.userData.tag) return p.userData.tag; if (p.name && p.parent) return p.name.replace(/^crowd-.*/, 'crowd').replace(/^bowl.*/, 'bowl'); } return `unnamed ${o.type}`; };
    for (const h of VR.play.bodies) h.gfx.group.userData.tag = h === VR.play.user?.cur ? 'athlete: me' : h.seat ? 'athletes: bench' : h.isRef ? 'athletes: refs' : 'athletes: on court';
    if (VR.play.body?.g) VR.play.body.g.group.userData.tag = 'your own body';
    S.ball.userData.tag = 'ball';
    let acc;
    const one = () => new Promise(done => {
      VR.frame = (a, b) => {
        acc = {};
        r.renderBufferDirect = (cam, scene, geo, mat, obj, group) => {
          const c = r.info.render.calls, t = r.info.render.triangles;
          draw(cam, scene, geo, mat, obj, group);
          const rt = r.getRenderTarget(), pass = cam === S.key.shadow.camera ? 'shadow' : rt === S.post.feed || rt === S.post.back ? 'jumbo ' : 'eyes  ';
          const what = detail ? ` | ${mat.colorWrite === false ? 'SHADOW-ONLY' : mat.type.replace(/Material$/, '')} ${Math.round((geo.index?.count ?? geo.attributes.position.count) / 3)}t` : '';
          const k = `${pass} ${own(obj)}${what}`, x = acc[k] ||= [0, 0];
          x[0] += r.info.render.calls - c; x[1] += r.info.render.triangles - t;
        };
        frame(a, b);
        r.renderBufferDirect = draw; VR.frame = frame; done();
      };
    });
    const report = () => {
      const list = Object.entries(acc).filter(e => e[1][0]).sort((a, b) => b[1][1] - a[1][1]), sum = p => list.filter(e => e[0].startsWith(p)).reduce((s, e) => [s[0] + e[1][0], s[1] + e[1][1]], [0, 0]);
      const total = sum(''), k = t => `${Math.round(t / 1000)}k`;
      return `TOTAL ${total[0]} draws ${k(total[1])} | ${['eyes', 'shadow', 'jumbo'].map(p => { const s = sum(p); return `${p} ${s[0]}/${k(s[1])}`; }).join(' | ')}\n`
        + list.slice(0, rows).map(([n, [c, t]]) => `${k(t).padStart(7)} ${String(c).padStart(3)}  ${n}`).join('\n');
    };
    await one();
    if (!VR.play.rp) return report();
    const first = report();                       // a jumbotron picture is two frames: its set, then its players
    await one();
    return `${first}\n... and the next frame: ${report()}`;
  }, args.detail ? 200 : rows, !!args.detail).then(s => log(`[${tag}] ${s}`));
  await sleep(1500);
  await cost('tip-off');
  await page.evaluate(() => VR.play.tipOff());
  await page.waitForFunction('VR.play.M.phase === "live"', { timeout: 30000 });
  await sleep(4000);
  await cost('live', 0);
  await page.evaluate(() => { const P = VR.play, e = { t: P.M.time - 1.5, h: P.M.all[0], k: 'dunk' }; P.startReplay(e, P.rec.clip(e.t - 2.2, e.t + 1)); });
  await sleep(600);
  await cost('replay, looking ahead');
  await page.evaluate(() => XRD.quaternion.set(Math.sin(.35), 0, 0, Math.cos(.35)));
  await sleep(300);
  await cost('replay, looking up at the screens', 12);
  await shot('core-replay-up');
};
