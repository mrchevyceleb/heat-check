// The real app, muted: does core's vr.html drive the mixer? Entry click, a CPU match, gym and open-air courts, headset off.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/audio-app.mjs --cap 180 [secs=20]
export default async ({ page, go, sleep, log, xr, args }) => {
  await xr({});
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session && VR.audio.ready()', { timeout: 15000 });
  await page.evaluate(() => {
    const A = VR.audio, frame = A.frame.bind(A), tap = A.ctx.createAnalyser(), buf = new Float32Array(2048);
    tap.fftSize = 2048; A.master.connect(tap);
    window.T = { ms: 0, n: 0, peak: 0 };
    A.frame = (app, dt) => { const t = performance.now(); frame(app, dt); T.ms += performance.now() - t; T.n++; };
    setInterval(() => { tap.getFloatTimeDomainData(buf); for (const v of buf) T.peak = Math.max(T.peak, Math.abs(v)); }, 40);
  });
  const read = label => page.evaluate(() => {
    const A = VR.audio, s = A.stats(), db = v => +(20 * Math.log10(v || 1e-9)).toFixed(1);
    const out = { phase: VR.play?.M.phase, room: A.crowd.room, hall: A.room, layers: Object.keys(A.crowd.layers), music: A.mu?.f ?? null, state: s.state, voices: s.voices, peakVoices: s.peak, played: s.played, peakBeforeLimiterDb: db(T.peak), frameMs: +(T.ms / Math.max(1, T.n)).toFixed(3), MB: +(s.bytes / 1048576).toFixed(2), missing: s.missing, ballHooked: A.ballSound.hooked };
    T.ms = T.n = T.peak = 0;
    return out;
  }).then(o => log(`[${label}]`, JSON.stringify(o)));
  await sleep((+args.secs || 20) * 1000);
  await read('title game');
  for (const court of ['rec', 'blacktop', 'home']) {
    await page.evaluate(court => VR.startMatch({ home: 0, away: 1, pick: null, rules: { qmin: 3, court }, onOver() {} }), court);
    await sleep(9000);
    await read(court);
  }
  await page.evaluate(() => window.XRD.updateVisibilityState('hidden'));
  await sleep(600);
  await read('headset off');
  await page.evaluate(() => window.XRD.updateVisibilityState('visible'));
  await sleep(900);
  await read('headset on');
};
