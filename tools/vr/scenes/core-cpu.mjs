// What a seated match costs in script with Chrome's CPU throttled, standing in for the headset's slower cores. An
// ESTIMATE: a slowed desktop is not a Quest 3. Every frame is one 72 Hz step of the game. Lists the functions with the
// most self time, and what the slowest frames do that typical ones do not. Never `share`: it measures time.
// node tools/vr/play.mjs tools/vr/scenes/core-cpu.mjs --cap 600 [rates=1,4,6] [secs=20]; then rebuild (this one is unminified)
import { build } from 'esbuild';
import os from 'node:os';
import { readFileSync } from 'node:fs';

export default async ({ page, go, sleep, log, xr, args }) => {
  await build({ entryPoints: ['src/vr/main.js'], bundle: true, minify: false, format: 'esm', splitting: true, outdir: 'dist-vr', entryNames: 'vr', chunkNames: 'c-[hash]', target: 'es2022', logLevel: 'warning' });
  // which source file a bundle line came from, from esbuild's "// src/…" markers
  const maps = new Map(), source = (url, line) => {
    const file = url.split('/').pop().split('?')[0];
    if (!file.endsWith('.js')) return file;
    let m = maps.get(file);
    if (!m) maps.set(file, m = readFileSync(`dist-vr/${file}`, 'utf8').split('\n').reduce((a, t, i) => (/^\/\/ (src|node_modules)\/\S+$/.test(t) && a.push([i, t.slice(3)]), a), []));
    let name = file;
    for (const [at, f] of m) { if (at > line) break; name = f; }
    return name.replace('node_modules/three/build/', 'three/').replace(/^src\//, '');
  };

  await xr({ stereo: true });
  await go('vr.html');
  await page.waitForFunction('window.READY === 1', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 15000 });
  await page.evaluate(() => { VR.ui.close(); VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 8, fouls: false } }); });
  await page.waitForFunction('VR.play?.M.phase === "live"', { timeout: 90000 });

  // how busy the whole machine is over a stretch (Windows has no load average)
  const ticks = () => os.cpus().reduce((a, c) => { const t = Object.values(c.times).reduce((x, y) => x + y); return [a[0] + c.times.idle, a[1] + t]; }, [0, 0]);
  const busyPct = (a, b) => Math.round(100 * (1 - (b[0] - a[0]) / (b[1] - a[1])));
  { const a = ticks(); await sleep(3000); log(`[machine] ${os.cpus()[0].model.trim()}, ${os.cpus().length} threads, ${busyPct(a, ticks())}% busy with the game idling in it; load average ${os.loadavg()[0].toFixed(0)} (0 on Windows)`); }

  const cdp = await page.createCDPSession();
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 250 });
  // the main thread's own CPU time: unlike the clock, it does not count waiting for a busy machine to give us a core
  await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  const cpu = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const secs = +args.secs || 20;
  for (const rate of (args.rates ?? '1,4,6').split(',').map(Number)) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await sleep(3000);
    await cdp.send('Profiler.start');
    // every frame's start and end, and one marker the profile can be lined up with
    const before = ticks(), used = await cpu();
    await page.evaluate(() => {
      VR.perf.clear();
      window.FRAMES = [];
      // the game is stepped at 72 Hz however long a throttled frame takes: a slow one would otherwise run the simulation twice
      let at = VR.last;
      VR.frame = (t, f) => { const a = performance.now(); Object.getPrototypeOf(VR).frame.call(VR, at += 1000 / 72, f); FRAMES.push([a, performance.now(), VR.play.rp ? 1 : 0]); };
      const __mark = () => { const a = performance.now(); while (performance.now() - a < 20); return a; };
      window.MARK = __mark();
    });
    await sleep(secs * 667);
    // the last third with one replay after another on the jumbotron
    await page.evaluate(() => { window.AGAIN = setInterval(() => { const p = VR.play; if (!p.rp) p.startReplay({ h: p.M.on[0][1], t: p.M.time - 1, k: 'dunk' }, p.rec); }, 100); });
    await sleep(secs * 333);
    const { profile } = await cdp.send('Profiler.stop');
    const now = await cpu();
    const [marks, mark] = await page.evaluate(() => { clearInterval(AGAIN); VR.play.rp = null; delete VR.frame; return [FRAMES, MARK]; });
    const busyNow = busyPct(before, ticks()), frames = marks.length;
    const scenes = await page.evaluate(() => VR.perf.report().scenes);
    // what the recorder's own part timing costs: the frames it timed against the ones it did not
    for (const [n, k, a, b] of await page.evaluate(() => Object.entries(VR.perf.scenes).filter(([, s]) => s.timed > 5).map(([n, s]) => [n, s.timed, s.timedSum / s.timed, (s.cpuSum - s.timedSum) / (s.n - s.timed)])))
      log(`[x${rate} ${n} recorder] ${k} timed frames mean ${a.toFixed(2)} ms, the others ${b.toFixed(2)} ms`);

    const self = new Map();
    for (let i = 0; i < profile.samples.length; i++) self.set(profile.samples[i], (self.get(profile.samples[i]) ?? 0) + (profile.timeDeltas[i] ?? 0));
    const fns = new Map(), files = new Map();
    let busy = 0;
    for (const n of profile.nodes) {
      const c = n.callFrame, us = self.get(n.id) ?? 0;
      if (!us || c.functionName === '(idle)' || c.functionName === '(root)') continue;
      busy += us;
      const from = c.url ? source(c.url, c.lineNumber) : 'native', key = c.url ? `${c.functionName || '(anonymous)'} — ${from}` : c.functionName;
      fns.set(key, (fns.get(key) ?? 0) + us); files.set(from, (files.get(from) ?? 0) + us);
    }
    const per = us => (us / 1000 / frames).toFixed(2), top = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k);
    log(`[x${rate}] ${frames} frames in ${secs} s (${(frames / secs).toFixed(0)}/s), machine ${busyNow}% busy; profiler busy ${per(busy)} ms a frame`);
    for (const [what, rp] of [['live', 0], ['replay', 1]]) {
      const lens = marks.filter(m => m[2] === rp).map(m => m[1] - m[0]).sort((a, b) => a - b), at = q => lens[Math.min(lens.length - 1, Math.floor(lens.length * q))];
      if (lens.length) log(`[x${rate} ${what} frames] mean ${(lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(1)} p50 ${at(.5).toFixed(1)} p95 ${at(.95).toFixed(1)} p99 ${at(.99).toFixed(1)} ms; ${lens.length} frames`);
    }
    log(`[x${rate} main thread CPU] ${((now.TaskDuration - used.TaskDuration) * 1000 / frames).toFixed(1)} ms a frame in all, ${((now.ScriptDuration - used.ScriptDuration) * 1000 / frames).toFixed(1)} of it script${rate > 1 ? ' (includes the throttle spinning)' : ''}`);
    for (const [n, s] of Object.entries(scenes)) if (s.frames > 60) log(`[x${rate} ${n}] script mean ${s.scriptMs.mean} p95 ${s.scriptMs.p95} ms; ${['AI', 'motion', 'physics', 'game', 'draw', 'UI', 'audio', 'submit', 'other'].map(k => `${k} ${s.scriptMs[k]}`).join(', ')}; ${s.frames} frames`);
    log(`[x${rate} top functions, ms of self time a frame]\n` + top(fns, 16).map(([k, us], i) => `${String(i + 1).padStart(2)}. ${per(us)}  ${k}`).join('\n'));
    // the slowest twentieth against the middle fifth, function by function
    {
      const by = new Map(profile.nodes.map(n => [n.id, n])), fnName = n => n.callFrame.url ? `${n.callFrame.functionName || '(anonymous)'} — ${source(n.callFrame.url, n.callFrame.lineNumber)}` : n.callFrame.functionName;
      let t = profile.startTime, zero = null;
      const times = profile.samples.map((id, i) => { t += profile.timeDeltas[i] ?? 0; if (zero === null && by.get(id).callFrame.functionName === '__mark') zero = t; return t; });
      const rows = marks.map(([a, b, rp]) => ({ a: zero + (a - mark) * 1000, b: zero + (b - mark) * 1000, len: b - a, rp, fns: new Map() }));
      let k = 0;
      for (let i = 0; i < times.length; i++) {
        while (k < rows.length && rows[k].b < times[i]) k++;
        const r = rows[k];
        if (!r || times[i] < r.a) continue;
        const key = fnName(by.get(profile.samples[i]));
        if (key !== '(idle)' && key !== '(root)') r.fns.set(key, (r.fns.get(key) ?? 0) + (profile.timeDeltas[i] ?? 0) / 1000);
      }
      const sorted = rows.filter(r => !r.rp).sort((a, b) => a.len - b.len), n = sorted.length;
      const mid = sorted.slice(Math.floor(n * .4), Math.ceil(n * .6)), slow = sorted.slice(Math.floor(n * .95));
      const mean = set => { const m = new Map(); for (const r of set) for (const [f, ms] of r.fns) m.set(f, (m.get(f) ?? 0) + ms / set.length); return m; };
      const M = mean(mid), S = mean(slow), diff = [...S].map(([f, ms]) => [f, ms - (M.get(f) ?? 0)]).sort((a, b) => b[1] - a[1]);
      const avg = set => (set.reduce((a, r) => a + r.len, 0) / set.length).toFixed(1);
      log(`[x${rate} slow frames] live play, slowest 5% average ${avg(slow)} ms, middle fifth ${avg(mid)} ms. Where the difference goes:\n` + diff.slice(0, 14).map(([f, ms]) => `   +${ms.toFixed(2)} ms  ${f}  (${(M.get(f) ?? 0).toFixed(2)} -> ${S.get(f).toFixed(2)})`).join('\n'));
    }
    // who calls into the browser: the nearest two named callers of the costly native functions
    const up = new Map(), by = new Map(profile.nodes.map(n => [n.id, n]));
    for (const n of profile.nodes) for (const c of n.children ?? []) up.set(c, n.id);
    const name = n => `${n.callFrame.functionName || '(anonymous)'} ${n.callFrame.url ? source(n.callFrame.url, n.callFrame.lineNumber) + ':' + n.callFrame.lineNumber : 'native'}`;
    for (const n of profile.nodes) {
      if (!/^(getParameter|bindVertexArray|bufferSubData|texSubImage|getError|getUniform)/.test(n.callFrame.functionName)) continue;
      const chain = []; for (let id = up.get(n.id); id && chain.length < 3; id = up.get(id)) chain.push(name(by.get(id)));
      const key = `${n.callFrame.functionName} <- ${chain.join(' <- ')}`; by.set(key, (by.get(key) ?? 0) + (self.get(n.id) ?? 0));
    }
    log(`[x${rate} native callers]\n` + [...by].filter(([k]) => typeof k === 'string').sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, us]) => `   ${per(us)}  ${k}`).join('\n'));
    // time inside the program look-up, by the pass it was for, and inside each pass
    const kids = id => by.get(id), inc = new Map(), total = id => inc.get(id) ?? (inc.set(id, (self.get(id) ?? 0) + (kids(id).children ?? []).reduce((t, c) => t + total(c), 0)), inc.get(id));
    const pass = new Map(), add = (k, us) => pass.set(k, (pass.get(k) ?? 0) + us);
    for (const n of profile.nodes) {
      const f = n.callFrame.functionName;
      if (!/^(getProgram|WebGLShadowMap\.render|.*\.feed|feed|render|WebGLRenderer\.render|updateMatrixWorld)$/.test(f) && f !== 'this.render') continue;
      const chain = []; for (let id = up.get(n.id); id; id = up.get(id)) chain.push(by.get(id).callFrame.functionName);
      if (chain.includes(f)) continue;
      const where = chain.some(x => /feed$/i.test(x)) ? 'feed' : chain.some(x => /ShadowMap|^render$/.test(x) && x === 'render') ? 'inside render' : 'eyes';
      add(`${f} (${chain.slice(0, 2).join(' < ')})`, total(n.id));
    }
    log(`[x${rate} inclusive ms a frame]\n` + [...pass].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, us]) => `   ${per(us)}  ${k}`).join('\n'));
    log(`[x${rate} by file] ${top(files, 10).map(([k, us]) => `${k} ${per(us)}`).join(', ')}`);
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

  // garbage: bytes allocated a frame, by function, everything a collection later threw away included
  await cdp.send('HeapProfiler.enable');
  await page.evaluate(() => { window.N = 0; const f = () => { N++; window.RAF = VR.session.requestAnimationFrame(f); }; VR.session.requestAnimationFrame(f); });
  await cdp.send('HeapProfiler.startSampling', { samplingInterval: 512, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  await sleep(secs * 500);
  const { profile: heap } = await cdp.send('HeapProfiler.stopSampling');
  const frames = await page.evaluate(() => { VR.session.cancelAnimationFrame(window.RAF); return N; });
  // a built-in (Math.hypot) has no file of its own: charge it to whoever called it
  const by = new Map(), walk = (n, up) => {
    const c = n.callFrame, own = c.url ? `${c.functionName || '(anonymous)'} — ${source(c.url, c.lineNumber)}` : null;
    const key = own ?? (up ? `${c.functionName} in ${up}` : `${c.functionName || '(anonymous)'} — emulator or browser`);
    if (n.selfSize) by.set(key, (by.get(key) ?? 0) + n.selfSize);
    for (const k of n.children) walk(k, own ?? up);
  };
  walk(heap.head);
  const all = [...by].sort((a, b) => b[1] - a[1]), kb = v => (v / 1024 / frames).toFixed(1), sum = a => a.reduce((t, [, v]) => t + v, 0);
  const mine = all.filter(([k]) => /— (play\.js|vr\/(app|game\/vrplay|render|debug))/.test(k));
  log(`[garbage] ${kb(sum(all))} KB a frame in all; emulator ${kb(sum(all.filter(([k]) => k.endsWith('emulator or browser') || /iwer|_t —/.test(k))))}; core's files ${kb(sum(mine))}`);
  log('[garbage, everyone]\n' + all.slice(0, 14).map(([k, v]) => `   ${kb(v)}  ${k}`).join('\n'));
  log('[garbage, core]\n' + mine.slice(0, 10).map(([k, v]) => `   ${kb(v)}  ${k}`).join('\n'));
};
