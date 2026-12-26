// GO to tip-off: how long it takes, where the time goes, and the longest stretches the headset got no new frame. The
// head sweeps the whole time, so every frame drawn is also checked for following it. Never `share`: it measures time.
// node tools/vr/play.mjs tools/vr/scenes/core-load.mjs --cap 900 [rates=1,4] [film=1] [pics=1] [trace=1]; then rebuild (this one
// is unminified). trace=1 names what the driver itself compiled, and when: three's program count cannot see that
import { build } from 'esbuild';
import os from 'node:os';
import { readFileSync } from 'node:fs';

// teams [home, away] of each load in a page: the first ever, another pairing, the same again
const LOADS = [['first match', 0, 7], ['second match, other teams', 3, 5], ['rematch', 3, 5]];
// the first rule any frame of a sample's stack satisfies names it; [label, function, file]
const PARTS = [
  ['players: skin bake', /^bakeSkin$/], ['players: jersey canvases', /^(jerseyCanvas|shortsCanvas)$/, /kit\.js/], ['players: hair and bands', /^(buildHair|wristbands|headwear)$/],
  ['players: meshes', /^(morphed|geometry|merge|join|lodPieces|eyeGeometry|eyeBalls)$/], ['players: the rest', null, /vr\/body\/|src\/athlete\.js|src\/face\.js/],
  ['shader compile', /^(compileAsync|compile|getUniforms|getProgram|onFirstUse|acquireProgram|getProgramInfoLog|linkProgram|getProgramParameter|checkProgramLinkStatus)$/],
  ['upload to GPU', /^(uploadTexture|initTexture|texImage2D|texSubImage2D|texStorage2D|compressedTexSubImage2D|generateMipmap|bufferData|bufferSubData|createBuffer|updateBuffer)$/],
  ['arena: crowd', /^(Crowd|bakeImpostors|seatPeople)$/, /vr\/arena\/crowd\.js/], ['arena: the rest', /^(buildArena|takeProbe)$/, /vr\/arena\//],
  ['file decoding', null, /KTX2Loader|GLTFLoader|ktx-parse|zstddec/], ['motion library', /^(clipEvents|makeDB)$/, /motion\.js|hooper\.js|rig\.js/],
  ['match and play setup', null, /match\.js|ai\.js|play\.js|vrplay\.js|seat\.js|body\.js/], ['garbage collection', /garbage collector/], ['drawing', /^(render|renderBufferDirect)$/],
];

export default async ({ page, go, sleep, log, xr, film, shot, args }) => {
  await build({ entryPoints: ['src/vr/main.js'], bundle: true, minify: false, format: 'esm', splitting: true, outdir: 'dist-vr', entryNames: 'vr', chunkNames: 'c-[hash]', target: 'es2022', logLevel: 'warning' });
  const maps = new Map(), source = (url, line) => {
    const file = url.split('/').pop().split('?')[0];
    if (!file.endsWith('.js')) return file;
    let m = maps.get(file);
    if (!m) maps.set(file, m = readFileSync(`dist-vr/${file}`, 'utf8').split('\n').reduce((a, t, i) => (/^\/\/ (src|node_modules)\/\S+$/.test(t) && a.push([i, t.slice(3)]), a), []));
    let name = file;
    for (const [at, f] of m) { if (at > line) break; name = f; }
    return name;
  };
  const ticks = () => os.cpus().reduce((a, c) => { const t = Object.values(c.times).reduce((x, y) => x + y); return [a[0] + c.times.idle, a[1] + t]; }, [0, 0]);
  const busy = async () => { const a = ticks(); await sleep(2000); const b = ticks(); return `${Math.round(100 * (1 - (b[0] - a[0]) / (b[1] - a[1])))}% busy, load average ${os.loadavg()[0].toFixed(0)}`; };

  await xr({ stereo: true });
  log(`[machine] ${os.cpus()[0].model.trim()}, ${os.cpus().length} threads, ${await busy()} before`);
  const cdp = await page.createCDPSession();
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 1000 });

  for (const rate of (args.rates ?? '1,4').split(',').map(Number)) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await go('vr.html');
    await page.waitForFunction('window.READY === 1', { timeout: 90000 });
    await page.click('#enter');
    await page.waitForFunction('VR.session', { timeout: 30000 });
    await page.evaluate(() => VR.ui.close());
    await sleep(3000);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    for (const [n, [what, home, away]] of LOADS.entries()) {
      if (n) { await page.evaluate(() => VR.go('title').then(() => VR.ui.close())); await sleep(3000); }
      if (args.trace) await page.tracing.start({ categories: ['gpu.angle', 'disabled-by-default-gpu.angle', 'blink.user_timing'] });
      await cdp.send('Profiler.start');
      await page.evaluate((home, away) => {
        window.GOT = []; window.DREW = []; window.STEPS = [];
        const s = VR.session, stage = VR.stage, render = stage.render.bind(stage), progress = VR.progress;
        let yaw = 0;
        const sweep = () => { const now = performance.now(); GOT.push(now); yaw = .7 * Math.sin(now / 900); XRD.quaternion.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); window.RAF = s.requestAnimationFrame(sweep); };
        window.RAF = s.requestAnimationFrame(sweep);
        // what each drawn frame looked along, against where the head was last put
        stage.render = () => { render(); const e = stage.cam.matrixWorld.elements; DREW.push([performance.now(), Math.atan2(e[8], e[10]) - VR.rig.rotation.y, yaw]); };
        VR.progress = (p, text) => { STEPS.push([performance.now(), p, text]); progress(p, text); };
        // each constructor on its own, and the shaders the match still has to build after it was warmed
        window.BUILT = { arena: [], athlete: [], frame: [] };
        const timed = (o, k, into) => { const own = o[k]; o[k] = function (...a) { const t = performance.now(), v = own.apply(this, a); into.push(performance.now() - t); return v; }; return () => { o[k] = own; }; };
        const back = [timed(stage, 'buildArena', BUILT.arena), ...['make', 'makeAsync'].filter(k => VR.core.athlete.vr[k]).map(k => timed(VR.core.athlete.vr, k, BUILT.athlete)), timed(VR, 'frame', BUILT.frame)], warm = stage.warm;
        stage.warm = async (...a) => { await warm.apply(stage, a); window.WARMED = new Set(stage.r.info.programs); };
        window.UNDO = () => { s.cancelAnimationFrame(window.RAF); delete stage.render; delete stage.warm; VR.progress = progress; for (const f of back) f(); };
        const __mark = () => { const a = performance.now(); while (performance.now() - a < 20); return a; };
        window.MARK = __mark();
        performance.mark('GO'); window.T0 = performance.now(); window.T1 = 0; window.P_END = 0;
        VR.ui.open('loading', { cfg: { home, away, pick: { team: 0, index: 0 } } });
        VR.go('match', { home, away, pick: { team: 0, index: 0 }, rules: { qmin: 2 }, skipIntro: true }).then(() => { VR.ui.close(); window.P_END = VR.stage.r.info.programs.length; window.N_FRAMES = BUILT.frame.length; s.requestAnimationFrame(() => s.requestAnimationFrame(() => { window.T1 = performance.now(); performance.mark('UP'); })); });
      }, home, away);
      if (args.film && !n) await film(`load-x${rate}`, 12, () => sleep(120 * rate), 4, 640);
      await page.waitForFunction('window.T1 > 0', { timeout: 600000, polling: 250 });
      const { profile } = await cdp.send('Profiler.stop');
      await sleep(5000);                              // of play: a program built now is one the warm-up missed
      const d = await page.evaluate(() => { UNDO(); return { t0: T0, t1: T1, mark: MARK, got: GOT, drew: DREW, steps: STEPS, built: { ...BUILT, frame: BUILT.frame.slice(0, N_FRAMES) }, late: VR.stage.r.info.programs.filter(p => !window.WARMED?.has(p)).map(p => { const who = new Set(); VR.stage.scene.traverse(o => { for (const m of [].concat(o.material ?? [])) if (VR.stage.r.properties.get(m).currentProgram === p) who.add(`${o.name || o.parent?.name || o.type}/${m.type}`); }); return `${p.name || p.type} on ${[...who].slice(0, 3).join(' ') || 'no mesh: a shadow or render-target shader'}`; }), programs: VR.stage.r.info.programs.length, warmed: window.WARMED?.size, atEnd: P_END, ok: !!VR.play, phase: VR.play?.M.phase, bodies: VR.play?.bodies.length }; });
      report(`x${rate} ${what}`, profile, d);
      if (args.trace) driver(`x${rate} ${what}`, JSON.parse(Buffer.from(await page.tracing.stop())).traceEvents);
      if (args.pics) await shot(`load-x${rate}-${n}`);        // is a kept body still a whole one
    }
  }
  log(`[machine] ${await busy()} after`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

  // every compile or link the GPU process did, split at the moment the match was up
  function driver(tag, events) {
    const at = name => events.find(e => e.name === name && e.cat.includes('user_timing'))?.ts, go = at('GO'), up = at('UP'), open = new Map(), sums = new Map();
    for (const e of events) {
      if (!/compile|link|executable|program/i.test(e.name) || e.ts < go) continue;
      let ms = (e.dur ?? 0) / 1000;
      const key = `${e.pid}:${e.tid}:${e.name}`;
      if (e.ph === 'B') { open.set(key, e.ts); continue; }
      if (e.ph === 'E') { if (!open.has(key)) continue; ms = (e.ts - open.get(key)) / 1000; open.delete(key); }
      else if (e.ph !== 'X') continue;
      const k = `${e.name}${e.ts > up ? ' AFTER TIP-OFF' : ''}`, s = sums.get(k) ?? [0, 0, 0];
      sums.set(k, [s[0] + 1, s[1] + ms, Math.max(s[2], ms)]);
    }
    log(`[${tag}] driver, count/total/longest ms: ${[...sums].sort((a, b) => b[1][1] - a[1][1]).slice(0, 12).map(([k, [n, t, m]]) => `${k} ${n}/${t.toFixed(0)}/${m.toFixed(0)}`).join(' · ') || 'no compile events'}`);
  }

  function report(tag, profile, d) {
    const nodes = new Map(profile.nodes.map(n => [n.id, n])), up = new Map();
    for (const n of profile.nodes) for (const c of n.children ?? []) up.set(c, n.id);
    const cache = new Map(), partOf = id => {
      let p = cache.get(id);
      if (p !== undefined) return p;
      const stack = [];
      for (let i = id; i; i = up.get(i)) { const c = nodes.get(i).callFrame; stack.push([c.functionName, c.url ? source(c.url, c.lineNumber) : 'native']); }
      const leaf = stack[0][0];
      p = leaf === '(idle)' ? null : PARTS.find(([, fn, file]) => stack.some(([f, s]) => fn?.test(f) || file?.test(s)))?.[0] ?? 'other';
      cache.set(id, p);
      return p;
    };
    let t = profile.startTime, zero = null;
    const at = profile.samples.map((id, i) => { t += profile.timeDeltas[i] ?? 0; if (zero === null && nodes.get(id).callFrame.functionName === '__mark') zero = t; return t; });
    const ms = profile.samples.map((_, i) => (at[i] - zero) / 1000 + d.mark);      // the page's own clock
    const sum = (from, to) => {
      const parts = new Map(), fns = new Map();
      for (let i = 1; i < ms.length; i++) {
        if (ms[i] < from || ms[i] > to) continue;
        const id = profile.samples[i], p = partOf(id), len = Math.max(0, profile.timeDeltas[i] ?? 0) / 1000;
        if (!p) continue;
        parts.set(p, (parts.get(p) ?? 0) + len);
        // a native call says nothing alone: name who made it
        const where = c => `${c.functionName || '(anonymous)'} ${source(c.url, c.lineNumber).replace(/^.*node_modules\/|^src\//, '')}`;
        const c = nodes.get(id).callFrame, by = nodes.get(up.get(id))?.callFrame;
        const key = c.url ? where(c) : by?.url ? `${c.functionName} < ${where(by)}` : c.functionName;
        fns.set(key, (fns.get(key) ?? 0) + len);
      }
      return { parts: [...parts].sort((a, b) => b[1] - a[1]), fns: [...fns].sort((a, b) => b[1] - a[1]) };
    };
    const got = d.got.filter(x => x >= d.t0 && x <= d.t1), gaps = [];
    for (let i = 0, last = d.t0; i <= got.length; i++) { const x = got[i] ?? d.t1; gaps.push([x - last, last]); last = x; }
    gaps.sort((a, b) => b[0] - a[0]);
    const long = gaps.filter(g => g[0] > 100), all = sum(d.t0, d.t1), total = all.parts.reduce((a, p) => a + p[1], 0);
    const drew = d.drew.filter(x => x[0] >= d.t0 && x[0] <= d.t1), off = drew.map(x => Math.abs(Math.atan2(Math.sin(x[1] - x[2]), Math.cos(x[1] - x[2])))).sort((a, b) => a - b);
    log(`\n[${tag}] GO to tip-off ${((d.t1 - d.t0) / 1000).toFixed(1)} s (match ${d.ok ? `up, ${d.bodies} bodies, ${d.phase}` : 'DID NOT START'}); main thread busy ${(total / 1000).toFixed(1)} s`);
    log(`[${tag}] headset frames ${got.length} (${(got.length / (d.t1 - d.t0) * 1000).toFixed(0)}/s); longest without one ${gaps[0][0].toFixed(0)} ms; ${long.length} stretches over 100 ms, ${(long.reduce((a, g) => a + g[0], 0) / 1000).toFixed(1)} s in all`);
    log(`[${tag}] drawn ${drew.length} frames; off the head's heading: median ${off[off.length >> 1]?.toFixed(3)} rad, p95 ${off[Math.floor(off.length * .95)]?.toFixed(3)} rad`);
    // the skin painter is the athlete lane's: its own line, and everything else judged without the stretches it is in
    const bakes = long.filter(([len, from]) => sum(from, from + len).parts.some(([p, v]) => p === 'players: skin bake' && v > 20));
    const baked = bakes.reduce((a, g) => a + g[0], 0), next = gaps.find(g => !bakes.includes(g))?.[0] ?? 0;
    log(`[${tag}] SKIN BAKE: ${bakes.length} stretches, ${(baked / 1000).toFixed(1)} s, longest ${(bakes[0]?.[0] ?? 0).toFixed(0)} ms | without them: GO to tip-off ${((d.t1 - d.t0 - baked) / 1000).toFixed(1)} s, longest ${next.toFixed(0)} ms, ${long.length - bakes.length} over 100 ms (${((long.reduce((a, g) => a + g[0], 0) - baked) / 1000).toFixed(1)} s)`);
    const spread = a => { const x = [...a].sort((p, q) => p - q); return x.length ? `${x.length} x ${x[0].toFixed(0)}/${x[x.length >> 1].toFixed(0)}/${x[x.length - 1].toFixed(0)} ms` : 'none'; };
    let dry = 0;
    for (let i = 1; i < d.steps.length; i++) if (d.steps[i][0] - d.steps[i - 1][0] > 20 && !got.some(x => x > d.steps[i - 1][0] && x < d.steps[i][0])) dry++;
    const inFrames = d.built.frame.reduce((a, v) => a + v, 0);
    const played = d.got.filter(x => x > d.t1 && x <= d.t1 + 5000), waits = played.slice(1).map((x, i) => x - played[i]);
    log(`[${tag}] first 5 s of play: ${played.length} frames, longest without one ${Math.max(0, ...waits).toFixed(0)} ms, ${waits.filter(w => w > 100).length} over 100 ms`);
    log(`[${tag}] arena constructor ${spread(d.built.arena)}; athletes painted ${d.built.athlete.length} of ${d.bodies}; load steps with no headset frame: ${dry} of ${d.steps.length - 1}`);
    log(`[${tag}] drawing the loading frames themselves: ${(inFrames / 1000).toFixed(1)} s; each ${spread(d.built.frame)}`);
    log(`[${tag}] programs: ${d.warmed} when warmed, ${d.atEnd} when loading ended, ${d.programs} after 5 s of play; built after warm: ${d.late.length}${d.late.length ? ` (${d.late.join(', ')})` : ''}`);
    log(`[${tag}] by part, s: ${all.parts.map(([p, v]) => `${p} ${(v / 1000).toFixed(2)}`).join(' · ')}`);
    log(`[${tag}] steps: ${d.steps.filter((s, i) => s[2] !== d.steps[i - 1]?.[2]).map(s => `${s[2]} @${((s[0] - d.t0) / 1000).toFixed(1)}`).join(', ')}`);
    for (const [len, from] of gaps.slice(0, 8)) {
      if (len <= 100) break;
      const g = sum(from, from + len);
      log(`   ${len.toFixed(0).padStart(6)} ms at +${((from - d.t0) / 1000).toFixed(1)} s: ${g.parts.slice(0, 3).map(([p, v]) => `${p} ${v.toFixed(0)}`).join(', ') || 'idle'} | ${g.fns.slice(0, 3).map(([f, v]) => `${f} ${v.toFixed(0)}`).join(', ')}`);
    }
    log(`[${tag}] top self time, ms: ${all.fns.slice(0, 14).map(([f, v]) => `${f} ${v.toFixed(0)}`).join(' · ')}`);
  }
};
