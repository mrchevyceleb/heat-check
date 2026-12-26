// What a real headset does to a session: no floor, taken off, system menu, ended by the system, controllers asleep,
// controllers to bare hands and back, and a venue download that fails once. Each has to come back without a reload.
// node tools/vr/build.mjs vr && node tools/vr/play.mjs tools/vr/scenes/core-fail.mjs --cap 240
export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, go, shot, sleep, log, xr, expects }) => {
  let bad = 0;
  const check = (name, ok, d) => { if (!ok) bad++; log(ok ? 'ok  ' : 'FAIL', name, d === undefined ? '' : JSON.stringify(d)); };
  await xr({ stereo: false });
  await go('vr.html');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  const ev = (f, a) => page.evaluate(f, a);
  const state = () => ev(() => {
    const p = VR.play, f = v => +v.toFixed(2);
    return { session: !!VR.session, gate: !document.getElementById('gate').classList.contains('gone'), screen: VR.ui.screen?.name ?? VR.ui.isOpen, paused: !!p?.paused, held: !!p?.held,
      time: p ? f(p.M.time) : null, head: f(VR.head.y), on: VR.tracker.hand.map(h => h.on), src: VR.tracker.hand.map(h => h.src), me: p?.user ? [f(p.user.cur.x), f(p.user.cur.z)] : null };
  });
  const runs = async (ms = 1200) => { const a = await state(); await sleep(ms); const b = await state(); return { a, b, moved: +(b.time - a.time).toFixed(2) }; };
  const enter = async () => { await page.click('#enter'); await page.waitForFunction('VR.session', { timeout: 10000 }); await sleep(900); };
  const leave = async () => { await ev(() => VR.session.end()); await sleep(900); };
  const resume = () => ev(() => { VR.play.paused = false; VR.ui.close(); });

  // -------- no floor height (no boundary drawn yet)
  await ev(() => { window.features = [...IWER.metaQuest3.supportedFeatures]; const f = IWER.metaQuest3.supportedFeatures; f.splice(f.indexOf('local-floor'), 1); });
  await enter();
  let s = await state();
  const floor = await ev(() => VR.session.requestReferenceSpace('local-floor').then(() => 'granted', e => e.name));
  check('no floor: the emulator really refused it', floor !== 'granted', floor);
  // the emulator puts 'local' at its 1.6 m default eye height; unhandled, the head would read about 0.1
  check('no floor: session starts with the eyes a standing height up', s.session && !s.gate && s.head > 1.4 && s.head < 1.8, s.head);
  await shot('fail-nofloor');
  await leave();
  s = await state();
  check('session ended: flat page back, Enter VR works again', !s.session && s.gate, s);
  await ev(() => { const f = IWER.metaQuest3.supportedFeatures; f.length = 0; f.push(...window.features); });

  // -------- a seated game
  await enter();
  await ev(() => {
    window.pose = () => { XRD.position.set(0, 1.65, 0); XRD.quaternion.set(0, 0, 0, 1); for (const [k, x] of [['left', -.2], ['right', .2]]) { XRD.controllers[k].position.set(x, 1.15, -.34); XRD.controllers[k].quaternion.set(0, 0, 0, 1); } };
    pose();
  });
  s = await state();
  check('floor back: head where the headset says', Math.abs(s.head - 1.65) < .1, s.head);
  await ev(async () => { VR.ui.close(); await VR.go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3, fouls: false } }); });
  await page.waitForFunction('VR.play?.M.phase === "live"', { timeout: 40000 });
  let r = await runs();
  check('game runs', r.moved > .5, r.moved);

  // -------- headset off and on, system menu / boundary
  for (const [name, state_] of [['headset off', 'hidden'], ['system menu', 'visible-blurred']]) {
    await ev(v => XRD.updateVisibilityState(v), state_);
    await sleep(400);
    r = await runs();
    check(`${name}: game holds`, r.moved === 0 && r.b.paused && r.b.held, r.b);
    await ev(() => XRD.updateVisibilityState('visible'));
    await sleep(600);
    r = await runs(800);
    check(`${name}: back to the pause menu, nothing moved`, r.moved === 0 && !r.b.held && r.b.paused, r.b);
    if (state_ === 'hidden') await shot('fail-back');
    await resume();
    r = await runs();
    check(`${name}: resume plays on`, r.moved > .5, r.moved);
  }

  // -------- a menu that does not pause is open when the headset comes off (a quarter break does this)
  await ev(() => { VR.ui.open('settings'); });
  await ev(() => XRD.updateVisibilityState('visible-blurred'));
  await sleep(300);
  r = await runs();
  check('menu already open: still holds', r.moved === 0 && r.b.held, r.b);
  await ev(() => XRD.updateVisibilityState('visible'));
  await resume();

  // -------- ended by the system mid-game
  await leave();
  r = await runs(1500);
  check('system ends session: game waits on the flat page', r.moved === 0 && !r.b.session && r.b.gate, r.b);
  await shot('fail-flat');
  await enter();
  r = await runs(800);
  check('re-enter: same game, pause menu up', r.b.session && !r.b.held && r.b.paused && r.moved === 0, r.b);
  await resume();
  r = await runs();
  check('re-enter: resume plays on', r.moved > .5, r.moved);

  // -------- controllers asleep with the stick pushed
  await ev(() => { pose(); XRD.controllers.left.updateAxes('thumbstick', 0, -1); });
  await sleep(700);
  await ev(() => { XRD.controllers.left.connected = false; XRD.controllers.right.connected = false; });
  await sleep(1200);
  r = await runs();
  const walked = Math.hypot(r.b.me[0] - r.a.me[0], r.b.me[1] - r.a.me[1]);
  check('controllers asleep: hands off, you stop walking, game goes on', !r.b.on[0] && !r.b.on[1] && walked < .3 && r.moved > .5, { walked, ...r.b });
  await ev(() => { XRD.controllers.left.updateAxes('thumbstick', 0, 0); XRD.controllers.left.connected = true; XRD.controllers.right.connected = true; });
  await sleep(800);
  s = await state();
  check('controllers wake: hands back', s.on[0] && s.on[1], s);

  // -------- to bare hands and back
  await ev(() => { XRD.primaryInputMode = 'hand'; for (const [k, x] of [['left', -.2], ['right', .2]]) XRD.hands[k].position.set(x, 1.15, -.34); });
  await sleep(1000);
  s = await state();
  check('bare hands: tracked', s.on[0] && s.on[1] && s.src.every(x => x === 'hand'), s);
  await shot('fail-hands');
  await ev(() => XRD.hands.right.updatePinchValue(1));
  await sleep(300);
  check('bare hands: pinch reads as trigger', await ev(() => VR.tracker.hand[1].trig > .6), await ev(() => VR.tracker.hand[1].trig));
  await ev(() => { XRD.hands.right.updatePinchValue(0); XRD.primaryInputMode = 'controller'; pose(); });
  await sleep(1000);
  s = await state();
  check('controllers again: tracked', s.on[0] && s.on[1] && s.src.every(x => x === 'controller'), s);
  r = await runs();
  check('still playing', r.moved > .5, r.moved);

  // -------- a venue file that fails once: the title stays clean, the player is told, the same button works next time
  expects(/venue dropped on purpose/);
  await ev(() => VR.go('title'));
  await sleep(1000);
  const bodies = () => ev(() => { let n = 0; VR.scene.traverse(o => { if (o.isSkinnedMesh) n++; }); return n; });
  const before = await bodies();
  await ev(() => {
    window.notes = [];
    const note = VR.ui.note.bind(VR.ui); VR.ui.note = (t, ms) => { notes.push(t); note(t, ms); };
    const real = fetch; window.dropped = 0;
    window.fetch = (u, o) => !dropped && String(u.url ?? u).includes('lm_street.ktx2') ? (dropped++, Promise.reject(new TypeError('venue dropped on purpose'))) : real(u, o);
    window.press = id => { const w = VR.ui.visible.flatMap(p => p.widgets).find(k => k.id === id); if (!w) throw new Error(`no ${id} on ${VR.ui.screen}`); w.on(); };
  });
  const tipOff = async () => {
    await ev(() => VR.ui.open('exhibition'));
    await sleep(500);
    await ev(() => { VR.save.data.exhibition.court = 'blacktop'; press('tipoff'); });
    await sleep(300);
    await ev(() => { if (VR.ui.screen === 'shotcheck') press('skip'); });
  };
  await tipOff();
  await page.waitForFunction('notes.length', { timeout: 60000 }).catch(() => {});
  await sleep(800);
  s = await ev(() => ({ dropped, mode: VR.modeName, play: !!VR.play, note: notes[0] }));
  check('venue fails: back on the title and told', s.dropped === 1 && !s.play && s.mode === 'title' && /could not start/.test(s.note), s);
  const after = await bodies();
  check('venue fails: no bodies left on the title court', after === before, { before, after });
  await shot('fail-venue');
  await tipOff();
  await page.waitForFunction('VR.play?.M.phase === "live"', { timeout: 60000 }).catch(() => {});
  s = await ev(() => ({ phase: VR.play?.M.phase, venue: VR.stage.arena?.kind.bowl, notes: notes.length }));
  check('second press: the match starts at that venue', s.phase === 'live' && s.venue === 'street' && s.notes === 1, s);

  log(bad ? `[core-fail] ${bad} FAILED` : '[core-fail] all recovered');
};
