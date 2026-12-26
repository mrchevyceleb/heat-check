// athlete lane captures in emulated Quest 3 stereo (or flat with flat=1).
// args: shots=name,name…  (see SHOTS below)   flat=1   eye=left|both
//       app=1  drives the character creator inside the real app (build vr first)
export const share = true;
import { writeFileSync } from 'node:fs';
import { FACES, FACE_IDS } from '../../../src/vr/creator/options.js';

// camera presets are relative to the head position a view returns
const at = (h, dist, yaw = 0, dy = 0, ty = 0) => ({ eye: [h[0] + Math.sin(yaw) * dist, h[1] + dy, h[2] + Math.cos(yaw) * dist], at: [h[0], h[1] + ty, h[2]] });

// face close-ups of the five test people, then the group views
const face = (i, dist, yaw = .16, o = {}) => ({ view: 'one', o: { i, ...o }, zoom: Math.min(1, .75 / dist), cam: h => at(h, dist, yaw, .02, -.02) });
// one man with and without the photographed face, in the arena: p = photo, n = procedural
const TRIAL = (dist, yaw, photo, venue = 'arena') => face(0, dist, yaw, { venue, look: { hair: 'buzz', beard: 'none', wb: 0, face: {}, photo } });
const SHOTS = {
  // every photographed head at its own tone, then the league as it is dealt them
  ...Object.fromEntries(FACE_IDS.map(k => [`ph_${k}`, face(0, .6, .25, { look: { hair: 'buzz', beard: 'stubble', wb: 0, face: {}, photo: k, tone: FACES[k][2], age: FACES[k][1] } })])),
  // the same head from where its portrait was taken: compare with _tmp/face/<id>_fit0.jpg
  ...Object.fromEntries(FACE_IDS.map(k => [`tel_${k}`, face(0, 1.1, 0, { look: { hair: 'bald', beard: 'none', wb: 0, face: {}, photo: k, tone: FACES[k][2] } })])),
  ...Object.fromEntries([0, 1, 2, 3].map(i => [`league${i}`, { view: 'league', o: { from: i * 20 }, cam: h => at(h, 1.15, 0) }])),
  ...Object.fromEntries([0, 1, 2, 3, 4].map(i => [`tris${i}`, { view: 'tris', o: { i }, cam: h => at(h, 2, .1) }])),
  ...Object.fromEntries([2.5, 4].map(d => [`lod${String(d).replace('.', '')}`, { view: 'lods', cam: () => ({ eye: [0, 1.7, d], at: [0, 1.25, 0] }) }])),
  // in the arena's own light: a dark, a medium and a light man at 60 cm and 1 m
  ...Object.fromEntries(['f02', 'f07', 'f09'].flatMap(k => [['ar06', .6, .2], ['ar10', 1, .1]].map(([n, d, yaw]) => [`${n}_${k}`, face(0, d, yaw, { venue: 'arena', look: { beard: 'none', wb: 0, face: {}, photo: k, tone: FACES[k][2] } })]))),
  // a face worn at another tone than it was photographed at, as a skin slider leaves it
  ...Object.fromEntries([['f01', 'm2'], ['f01', 'l1'], ['f07', 'd2'], ['f09', 'd3']].map(([k, tone]) => [`xt_${k}_${tone}`, face(0, .6, .2, { venue: 'arena', look: { beard: 'none', wb: 0, face: {}, photo: k, tone } })])),
  // the ball in your own hands, 40 cm from your eyes
  // a black compression sleeve ending at your own wrist: straight, cocked back and turned palm up
  ...Object.fromEntries(['down', 'hold', 'palms'].map(at => [`slv_${at}`, { view: 'fp', o: { i: 1, at, venue: 'arena', look: { sl: 3, slC: '#101114', wb: 0 } }, cam: (h, to) => ({ eye: h, at: to }), crop: [.5, .58, 900] }])),
  // the bare shoulder above that sleeve must keep the colour of the neck
  ...Object.fromEntries([['', 3], ['_off', 0]].map(([n, sl]) => [`slv_top${n}`, { view: 'one', o: { i: 1, venue: 'arena', look: { sl, slC: '#101114', wb: 0 } }, cam: h => at(h, .95, .9, -.12, -.36) }])),
  ball40: { view: 'fp', o: { i: 0, at: 'hold', venue: 'arena' }, cam: (h, at) => ({ eye: h, at }), crop: [.5, .58, 900] },
  // your own hands under the arena's lamps, a light skin (1) and a dark one (0): the hold, palms and guard
  ...Object.fromEntries([['l', 1], ['d', 0]].flatMap(([k, i]) => ['hold', 'palms', 'guard'].map(at => [`h${k}_${at}`, { view: 'fp', o: { i, at, venue: 'arena' }, cam: (h, to) => ({ eye: h, at: to }), crop: [.5, .58, 900] }]))),
  p06: TRIAL(.6, .1, 'f01'), p10: TRIAL(1, .08, 'f01'), p06q: TRIAL(.6, .65, 'f01'), p06s: TRIAL(.6, 1.35, 'f01'), n06: TRIAL(.6, .1), n10: TRIAL(1, .08), s06: TRIAL(.6, .1, 'f01', null),
  ...Object.fromEntries([0, 1, 2, 3, 4].flatMap(i => [[`f${i}`, face(i, .6)], [`m${i}`, face(i, 1.0, .1)]])),
  side0: face(0, .6, 1.2), side1: face(1, .6, 1.2), back2: face(2, .9, 2.6),
  ...Object.fromEntries([0, 1, 2, 3, 4].map(i => [`top${i}`, { view: 'one', o: { i }, cam: h => ({ eye: [h[0] + .1, h[1] + .3, h[2] + .25], at: [h[0], h[1] + .02, h[2] - .08] }) }])),
  eye1: { view: 'one', o: { i: 1 }, cam: h => at(h, .2, .1, -.005, -.005) }, mouth0: { view: 'one', o: { i: 0 }, cam: h => at(h, .26, .2, -.075, -.08) },
  ...Object.fromEntries(['lips', 'eyeSize'].map(key => [`sw_${key}`, { view: 'sweep', o: { key }, cam: h => at(h, .92, 0, 0, -.03), crop: [.5, .5, 1240] }])),
  full0: { view: 'one', o: { i: 0 }, cam: h => at(h, 2.2, .2, -.1, -.65) },
  torso0: { view: 'one', o: { i: 0 }, cam: h => at(h, 1.0, .25, -.15, -.42) },
  arm2: { view: 'one', o: { i: 2 }, cam: h => at(h, .9, .8, -.45, -.62) },
  feet0: { view: 'one', o: { i: 0 }, cam: h => ({ eye: [h[0] + .5, .75, h[2] + .9], at: [h[0], .2, h[2]] }) },
  ...Object.fromEntries(['hold', 'shoot', 'dribble', 'down', 'guard', 'palms'].map(k => [`fp_${k}`, { view: 'fp', o: { i: 0, at: k }, cam: (h, at) => ({ eye: h, at }) }])),
  ...Object.fromEntries(['hold', 'guard', 'down'].map(k => [`fpside_${k}`, { view: 'fp', o: { i: 0, at: k }, cam: h => ({ eye: [h[0] + 1.5, h[1] - .25, h[2] - .5], at: [h[0], h[1] - .6, h[2] - .1] }) }])),
  // the same hold on the biggest and the smallest of the five, for the finger-contact numbers
  ...Object.fromEntries([2, 3].map(i => [`fp_hold${i}`, { view: 'fp', o: { i, at: 'hold' }, cam: (h, at) => ({ eye: h, at }) }])),
  lent_palms: { view: 'fp', o: { i: 0, at: 'palms', lent: true }, cam: (h, at) => ({ eye: h, at }) },
  lent_hold: { view: 'fp', o: { i: 0, at: 'hold', lent: true }, cam: (h, at) => ({ eye: h, at }) },
  // flat=1: shoulders at their worst from four sides, rc_<pose>_<from>
  ...Object.fromEntries(['down', 'fwd', 'up', 'side', 'across', 'back'].flatMap(p => [['f', .05], ['q', .8], ['s', 1.57], ['b', 3.1]].map(([n, yaw]) => [`rc_${p}_${n}`, { view: 'reach', o: { at: p, venue: 'arena' }, cam: h => at(h, 1.9, yaw, -.1, -.3) }]))),
  // your own wrists turned as far as they are asked, a sleeve on the left and a band on the right: from your eyes and from the side
  ...Object.fromEntries(['thumbs', 'down', 'up', 'out', 'flex', 'ext', 'in', 'roll'].flatMap(k => {
    const o = { i: 0, at: 'w_' + k, venue: 'arena', look: { sl: 1, slC: '#101114', wb: 2 } };
    return [[`w_${k}`, { view: 'fp', o, cam: (h, to) => ({ eye: h, at: to }) }], [`ws_${k}`, { view: 'fp', o, cam: h => ({ eye: [h[0] - .75, h[1] - .25, h[2] - .25], at: [h[0] - .15, h[1] - .42, h[2] - .25] }) }]];
  })),
  // the arms of a game, from your eyes (b_), from the front (bf_) and from the right (bs_)
  ...Object.fromEntries(['hold', 'b_carry', 'b_low', 'b_side', 'b_set', 'b_rise', 'b_follow', 'b_pass', 'b_layup', 'b_guard', 'b_reb'].flatMap(p => {
    const k = p.replace('b_', ''), o = { i: 0, at: p, venue: 'arena' };
    return [[`b_${k}`, { view: 'fp', o, cam: (h, to) => ({ eye: h, at: to }) }],
      [`bf_${k}`, { view: 'fp', o, cam: h => ({ eye: [h[0] + .35, h[1] + .05, h[2] - 2.1], at: [h[0], h[1] - .25, h[2]] }) }],
      [`bs_${k}`, { view: 'fp', o, cam: h => ({ eye: [h[0] + 2.1, h[1] + .05, h[2] - .5], at: [h[0], h[1] - .25, h[2] - .1] }) }]];
  })),
  wrist: { view: 'fp', o: { i: 0, at: 'palms' }, cam: (h, at) => ({ eye: h, at }), crop: [.34, .63, 300] },
  avatars: { view: 'avatars', cam: (h, at) => ({ eye: h, at }) },
  lent: { view: 'lent', cam: h => ({ eye: h, at: [0, 1.15, 0] }) },
  // flat=1: the bench as one draw and as ten
  ...Object.fromEntries([['bench', true], ['bench_off', false]].map(([n, batch]) => [n, { view: 'bench', o: { batch }, wait: 900, cam: (h, at) => ({ eye: h, at }) }])),
  five: { view: 'five', cam: h => at(h, 1.9, 0, -.05, -.3) },
  sliced: { view: 'sliced', cam: h => at(h, 1.9, 0, -.05, -.3) },
  ten: { view: 'ten', cam: () => ({ eye: [0, 1.75, 1.6], at: [0, 1.2, -3] }) },
  // flat=1: sk_<league|ext>_<lod>_<side|back|top>
  ...Object.fromEntries(['league', 'ext', 'morphs', 'drop'].flatMap(who => [0, 1, 2].flatMap(lod => ['side', 'back', 'top'].map(from => [`sk_${who}_${lod}_${from}`, { view: 'skulls', o: { who, lod, from }, cam: h => at(h, who === 'league' ? 10.2 : 8, 0), wait: 250 }])))),
  base06: { view: 'baseline', cam: h => at(h, .6, .15, .03, .01) },
  base10: { view: 'baseline', cam: h => at(h, 1.0, .1, .02, -.12) },
  basefull: { view: 'baseline', cam: h => at(h, 2.2, .2, -.1, -.6) },
};

// the creator as a player gets it: menus, stage lights and all
async function creator({ go, page, shot, film, sleep, log, xr }) {
  await xr({ stereo: true, eye: 1.7 });
  await go('vr.html?go=creator');
  await page.waitForFunction('window.READY', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction("VR.session && VR.ui.screen === 'creator'", { timeout: 20000 });
  const size = page.viewport(), clip = { x: 0, y: 0, width: size.width / 2, height: size.height }, report = {};
  const run = (f, ...a) => page.evaluate(f, ...a);
  const tab = g => run(g => { const s = VR.ui.stack[0].s; s.group = g; s.page = 0; VR.ui.redraw(); }, g);
  const set = values => run(values => { for (const [k, v] of Object.entries(values)) VR.modes.creator.c.set(k, v); }, values);
  const snap = async (name, wait = 2600) => {
    await sleep(wait);
    report[name] = await run(() => ({ calls: VR.renderer.info.render.calls, tris: VR.renderer.info.render.triangles, buildMs: Math.round(VR.modes.creator.c?.buildMs ?? 0), textures: VR.renderer.info.memory.textures, geometries: VR.renderer.info.memory.geometries }));
    await shot(name, { type: 'jpeg', clip });
    // the head, at the headset's own pixels
    if (/face|goggles|afro|random/.test(name)) await shot(name + '_head', { type: 'jpeg', quality: 95, clip: { x: clip.width / 2 - 230, y: size.height * .45 - 270, width: 460, height: 520 } });
  };
  await snap('cr_identity');
  await tab('Body'); await snap('cr_body', 3500);
  await tab('Face'); await set({ 'look.preset': 'ezra', 'look.tone': 'm2', 'look.hair': 'sidepart', 'look.hairC': '#4a2e18', 'look.beard': 'short' }); await snap('cr_face', 3500);
  await run(() => VR.modes.creator.c.randomize()); await tab('Hair'); await snap('cr_random', 3500);
  await set({ 'look.hair': 'afro' }); await snap('cr_afro');
  await tab('Ink'); await set({ 'look.ink.armL': 3, 'look.ink.foreR': 5, 'look.ink.armR': 7 }); await snap('cr_ink', 3500);
  await tab('Gear'); await set({ 'look.hb': 1, 'look.gog': 1, 'look.sl': 2, 'look.kn': 3 }); await snap('cr_gear', 3500);
  await tab('Face'); await set({ 'look.gog': 2 }); await snap('cr_goggles');
  await tab('Shoes'); await set({ 'look.shoe': 2 }); await snap('cr_shoes', 3500);
  await tab('Identity'); await set({ num: 23, name: 'Rae Holloway' }); await snap('cr_back', 1200);
  await snap('cr_name', 3000);
  await set({ 'view.show': 'before' }); await snap('cr_before');
  await set({ 'view.show': 'mirror' });
  await run(() => { XRD.controllers.right.position.set(.42, 1.55, -.35); XRD.controllers.left.position.set(-.3, 1.0, -.3); });
  await snap('cr_mirror');
  // the mirror in motion: wave, reach up, turn your head, step sideways
  await film('film_mirror', 12, async i => {
    await run(t => {
      XRD.controllers.right.position.set(.35 + .15 * Math.sin(t), 1.45 + .25 * Math.sin(t * 2), -.35);
      XRD.controllers.left.position.set(-.35, 1.0 + .5 * Math.max(0, Math.sin(t)), -.3);
      XRD.quaternion.set(0, Math.sin(.15 * Math.sin(t)), 0, Math.cos(.15 * Math.sin(t)));
      XRD.position.set(.2 * Math.sin(t), 1.7, 0);
    }, i / 12 * Math.PI * 2);
    await sleep(350);
  }, 3, 840);
  await run(() => { XRD.position.set(0, 1.7, 0); XRD.quaternion.set(0, 0, 0, 1); });
  await set({ 'view.show': 'live' });
  const hair = () => run(() => VR.modes.creator.c.get('look.hair'));
  await set({ 'look.hair': 'bun' }); await sleep(1200);
  await set({ 'look.beard': 'full' }); await sleep(300);
  await set({ 'view.do': 'undo' }); await set({ 'view.do': 'undo' });
  report.undo = { hair: await hair() };
  // undoing a position change must bring its play styles back with it
  await sleep(1200); await set({ pos: 'C' }); await sleep(1200); await set({ 'view.do': 'undo' });
  report.undoPos = await run(() => { const c = VR.modes.creator.c; return { pos: c.get('pos'), styles: c.screen.props.options.find(o => o.key === 'arch').options.map(o => o.v) }; });
  report.result = await run(() => VR.modes.creator.c.result());
  await run(() => VR.ui.back()); await sleep(2500);
  report.after = await run(() => ({ mode: VR.modeName, screen: VR.ui.screen }));
  await shot('cr_exit', { type: 'jpeg', clip });
  log(JSON.stringify(report));
  writeFileSync(`${process.env.OUT || '_tmp/out'}/creator-report.json`, JSON.stringify(report, null, 1));
}

// films=name,name…  (flat=1): a contact sheet each of one athlete in motion. dt is the athlete's time between frames,
// cue what the face is told at frame i, wait real time between frames (the chest breathes by the clock)
const look = (dx, dy) => h => [h[0] + dx, h[1] + dy, h[2] + .7];
const FILMS = {
  blink: { fov: 24, still: true, cam: h => at(h, .6, .2, 0, -.015), n: 8, dt: 1 / 30, cue: i => ({ blink: i === 1 }) },
  talk: { fov: 24, still: true, cam: h => at(h, .6, .2, 0, -.05), n: 8, dt: 1 / 12, cue: i => ({ talk: i === 1 ? 1.2 : 0 }) },
  gaze: { fov: 24, still: true, cam: h => at(h, .6, 0, 0, -.015), n: 8, dt: .25, cue: (i, h) => ({ gaze: [look(-.3, 0), look(.3, 0), look(0, .2), look(0, -.25)][i >> 1](h) }) },
  yell: { fov: 24, still: true, cam: h => at(h, .65, .35, 0, -.05), n: 8, dt: .1, cue: i => ({ mood: i === 1 ? 'yell' : null }) },
  // the kit on a crouched defender, close enough to judge the folds
  kit: { mode: 'match', tag: 'def', yaw: .3, fov: 40, cam: h => at(h, 1.5, .1, -.55, -.75), n: 8, dt: 1 / 6 },
  breathe: { cam: h => at(h, 1.0, 1.35, -.3, -.42), n: 8, dt: .02, wait: 420 },
  walk: { tag: 'walk', yaw: 1.5708, cam: h => at(h, 2.5, 0, -.5, -.85), n: 12, dt: 1 / 12, cue: () => ({ speed: 1.4 }) },
  run: { tag: 'run', yaw: 1.5708, cam: h => at(h, 2.5, 0, -.5, -.85), n: 12, dt: 1 / 16, cue: () => ({ speed: 4.5 }) },
  // the shorts at a sprint: do the legs trail, and does a thigh ever come through
  hems: { tag: 'run', yaw: 1.5708, fov: 40, cam: h => at(h, 1.3, .25, -.8, -.95), n: 12, dt: 1 / 20, cue: () => ({ speed: 5 }) },
  feet: { tag: 'run', yaw: 1.5708, cam: h => ({ eye: [h[0], .5, h[2] + 1.05], at: [h[0], .15, h[2]] }), n: 12, dt: 1 / 24 },
  elbow: { mode: 'match', tag: 'def', yaw: .6, cam: h => at(h, 1.0, .3, -.4, -.55), n: 12, dt: 1 / 8 },
  drib: { tag: 'drib', yaw: .5, cam: h => at(h, 1.6, .2, -.35, -.6), n: 12, dt: 1 / 10 },
};
async function films({ page, film, sleep, log, args }) {
  await page.setViewport({ width: 955, height: 500 });
  for (const name of args.films.split(',')) {
    const f = FILMS[name], info = await page.evaluate(o => LAB.view('act', o), { i: +(args.who ?? 0), tag: f.tag, yaw: f.yaw ?? 0, mode: f.mode, look: { hair: 'buzz', beard: 'none', wb: 0, face: {}, photo: args.photo ?? 'f07', tone: FACES[args.photo ?? 'f07'][2] } });
    const c = f.cam(info.head);
    await page.evaluate((e, a, fov) => { LAB.st.camera.fov = fov; LAB.st.camera.updateProjectionMatrix(); LAB.look(e, a); }, c.eye, c.at, f.fov ?? 72);
    await page.evaluate(() => { for (let k = 0; k < 20; k++) LAB.step(1 / 60); });
    await sleep(500);
    await film(`film_${name}`, f.n, async i => { await page.evaluate((dt, cue) => LAB.step(dt, cue), f.dt, { still: f.still, ...f.cue?.(i, info.head) }); await sleep(f.wait ?? 60); }, 4, 560);
    log(`[film] ${name}: clip ${info.stats.clip} (${info.stats.tag})`);
    if (name === 'walk') log('clip tags:', info.stats.tags.join(' '));
  }
}

// tip=1 (build vr first): a match from the floor at the jump ball, what the athletes and referees cost in triangles
async function tip({ go, page, shot, sleep, log, xr }) {
  await xr({ stereo: true });
  await go('vr.html?go=title');
  await page.waitForFunction('window.READY', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 20000 });
  await page.evaluate(() => VR.go('exhibition', { pick: { team: 0, index: 2 }, skipIntro: true }));
  await page.waitForFunction('VR.play?.bodies && VR.play.user', { timeout: 120000 });
  await sleep(300);
  for (const [name, yaw] of [['ahead', 0], ['left', Math.PI / 2], ['behind', Math.PI], ['right', -Math.PI / 2]]) {
    await page.evaluate(y => XRD.quaternion.set(0, Math.sin(y / 2), 0, Math.cos(y / 2)), yaw);
    await sleep(250);
    log(`[tip ${name}]`, await page.evaluate(async () => {
      const P = VR.play, R = VR.renderer, frame = (what = 'triangles') => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(R.info.render[what]))));
      const lods = [0, 1, 2, 3].map(l => P.bodies.filter(h => h.gfx.lod === l).length), total = await frame();
      for (const h of P.bodies) h.gfx.proxy.castShadow = false;
      const flat = await frame(), flatCalls = await frame('calls'), me = P.body.g.group, home = me.parent;
      home.remove(me); const own = flatCalls - await frame('calls'); home.add(me);
      const groups = P.bodies.map(h => h.gfx.group), parent = groups[0].parent;
      groups.forEach(g => parent.remove(g));
      const none = await frame(), calls = flatCalls - await frame('calls');
      groups.forEach(g => parent.add(g));
      for (const h of P.bodies) h.gfx.proxy.castShadow = h.casts;
      return `phase ${P.M.phase}, draws both eyes: athletes+refs ${calls}, my own body ${own}, frame ${flatCalls}; athletes+refs: eyes ${flat - none}, shadow ${total - flat}; frame ${total}; players at lod0-3: ${lods}`;
    }));
    if (name !== 'ahead') continue;
    await shot('tip', { type: 'jpeg' });
    // who is paying: level of detail, metres from your eyes and triangles (one eye) for everyone
    log('[tip each]', await page.evaluate(() => VR.play.bodies.map(h => {
      const g = h.gfx; let t = 0;
      g.group.traverse(m => { if (m.isMesh && m.visible && m !== g.proxy) t += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.geometry.instanceCount < 1e6 ? m.geometry.instanceCount : 1); });
      return { d: g.d ?? 99, s: `${g.close ? 'me ' : ''}lod${g.lod} ${g.d?.toFixed(1)}m ${Math.round(t)}${h.casts ? '' : ' nocast'}` };
    }).sort((a, b) => a.d - b.d).map(x => x.s).join(' | ')));
  }
}

// real=1 (build vr first): a frozen moment of a match, seen close up: the back of a short-haired head from 1 m (five
// frames swaying, for shimmer), the feet of a player on the cheaper meshes from 5 m, and the bench from across it.
// mem=1: every texture the page allocates on the GPU, counted at the WebGL calls that allocate it
function tally() {
  const P = WebGL2RenderingContext.prototype, live = window.__tex = new Map(), bound = {};
  let unit = 0;
  // bytes per texel: block formats (ASTC 4x4, BC7, BC3 are 1; BC1 and ETC2 RGB are .5), then the plain ones
  const bpp = f => ({ 0x8E8C: 1, 0x8E8D: 1, 0x83F2: 1, 0x83F3: 1, 0x8C4E: 1, 0x8C4F: 1, 0x93B0: 1, 0x93D0: 1, 0x9278: 1, 0x9279: 1, 0x83F0: .5, 0x83F1: .5, 0x8C4C: .5, 0x8C4D: .5, 0x9274: .5, 0x9275: .5,
    0x8229: 1, 0x822B: 2, 0x881A: 8, 0x8814: 16, 0x822E: 4, 0x8C3A: 4, 0x8059: 4 })[f] ?? 4;
  const full = (w, h, levels, f) => { let n = 0; for (let l = 0; l < levels; l++) n += Math.max(1, w >> l) * Math.max(1, h >> l) * bpp(f); return n; };
  const wrap = (name, fn) => { const real = P[name]; P[name] = function (...a) { fn(...a); return real.apply(this, a); }; };
  const at = target => bound[unit + ':' + (target >= 0x8515 && target <= 0x851A ? 0x8513 : target)];
  const put = (target, bytes, w, h, f) => { const t = at(target); if (t) live.set(t, { bytes, size: `${w}x${h}`, f: '0x' + f.toString(16) }); };
  wrap('activeTexture', u => { unit = u; });
  wrap('bindTexture', (target, t) => { bound[unit + ':' + target] = t; });
  wrap('deleteTexture', t => live.delete(t));
  wrap('texStorage2D', (target, levels, f, w, h) => put(target, full(w, h, levels, f) * (target === 0x8513 ? 6 : 1), w, h, f));
  wrap('texStorage3D', (target, levels, f, w, h, d) => put(target, full(w, h, levels, f) * d, w, h, f));
  wrap('texImage2D', (target, level, f, ...r) => { if (level) return; const [w, h] = r.length > 3 ? r : [r[2].width, r[2].height]; put(target, w * h * bpp(f), w, h, f); });
}

async function real({ go, page, shot, sleep, log, xr, args }) {
  await xr({ stereo: true });
  if (args.mem) await page.evaluateOnNewDocument(tally);
  await go('vr.html?go=title');
  await page.waitForFunction('window.READY', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 20000 });
  await page.evaluate(() => VR.go('exhibition', { home: 0, away: 3, pick: { team: 0, index: 2 }, skipIntro: true }));
  await page.waitForFunction('VR.play?.bodies && VR.play.user', { timeout: 120000 });
  await sleep(2500);
  await page.evaluate(() => VR.ui.close());      // the first-run card floats in front of everything
  if (args.mem) {
    // a few seconds of play, so that everything that uploads on first sight has been seen
    await sleep(8000);
    log('[mem]', await page.evaluate(() => {
      const all = [...window.__tex.values()], MB = a => +(a.reduce((s, x) => s + x.bytes, 0) / 1048576).toFixed(1), by = {};
      for (const x of all) (by[x.size + ' ' + x.f] ??= []).push(x);
      const T = VR.core.T, pack = VR.core.athlete.vr.ctx.pack, maps = { skin_dark: T.skin_dark, skin_light: T.skin_light, skin_tan: T.skin_tan, skin_n: T.skin_n, jersey_n: T.jersey_n, shorts_n: T.shorts_n, masks: pack.masks };
      const named = Object.fromEntries(Object.entries(maps).map(([k, t]) => { const h = VR.renderer.properties.get(t).__webglTexture, e = h && window.__tex.get(h); return [k, e ? [e.size, e.f, MB([e])] : 'not on the GPU']; }));
      return JSON.stringify({ total: MB(all), textures: all.length, named, biggest: Object.entries(by).map(([k, a]) => [k, a.length, MB(a)]).sort((a, b) => b[2] - a[2]).slice(0, 14) });
    }));
    return;
  }
  const drawn = i => page.evaluate(i => { const g = VR.play.bodies[i].gfx; return `lod${g.lod} ${g.d?.toFixed(1)}m`; }, i);
  // the headset looks from `eye` to `at` (world metres); everyone is then drawn at the level of detail that eye gets
  const look = (eye, at) => page.evaluate(async (eye, at) => {
    const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const yaw = Math.atan2(eye[0] - at[0], eye[2] - at[2]), pitch = Math.atan2(at[1] - eye[1], Math.hypot(at[0] - eye[0], at[2] - eye[2]));
    const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
    VR.rig.rotation.set(0, 0, 0); VR.rig.position.set(eye[0], 0, eye[2]); XRD.position.set(0, eye[1], 0); XRD.quaternion.set(cy * sp, sy * cp, -sy * sp, cy * cp);
    await frame(); await frame();
    for (let n = 0; n < 2; n++) for (const h of VR.play.bodies) h.gfx.update(h.body);
    await frame();
  }, eye, at);
  // world positions off the frozen match: head, pelvis and feet of everyone on the floor but you, and the bench
  const who = await page.evaluate(() => {
    VR.speed = 0;
    const at = (g, name) => { const bones = g.assets.man.bones, i = bones.findIndex(b => b.n === name), M = g.mat, h = bones[i].h, o = i * 16; return [0, 1, 2].map(k => M[o + k] * h[0] + M[o + 4 + k] * h[1] + M[o + 8 + k] * h[2] + M[o + 12 + k]); };
    return VR.play.bodies.map((h, i) => ({ i, me: h.gfx.close, hair: h.gfx.v.hair, name: h.p?.last, head: at(h.gfx, 'head'), foot: at(h.gfx, 'foot_l'), fwd: [h.gfx.mat[8], h.gfx.mat[10]], seat: at(h.gfx, 'pelvis')[1] < .8 }));
  });
  log('[real who]', JSON.stringify(who.map(w => `${w.i} ${w.name} ${w.hair}${w.seat ? ' sat' : ''}`)));
  const up = who.filter(w => !w.me && !w.seat), sat = who.filter(w => w.seat);
  const back = up.find(w => w.hair === 'waves') ?? up.find(w => w.hair === 'buzz') ?? up.find(w => w.hair === 'short') ?? up[0];
  const [fx, fz] = back.fwd, fl = Math.hypot(fx, fz), h = back.head;
  for (let k = 0; k < (args.bench ? 0 : 5); k++) {
    const s = (k - 2) * .012;      // a head that is never quite still: a centimetre from side to side
    await look([h[0] - fx / fl * 1.0 + fz / fl * s, h[1] + .12, h[2] - fz / fl * 1.0 - fx / fl * s], [h[0], h[1] + .05, h[2]]);
    await shot(`real-hair${k}`, { type: 'jpeg', quality: 95, clip: { x: page.viewport().width / 4 - 250, y: page.viewport().height / 2 - 250, width: 500, height: 500 } });
  }
  log('[real hair]', back.name, back.hair, await drawn(back.i));
  // feet: two players, each seen from 5 m towards the middle of the floor
  for (const [n, w] of up.filter(x => x !== back).slice(0, args.bench ? 0 : 2).entries()) {
    const f = w.foot, dx = -f[0], dz = -f[2], l = Math.hypot(dx, dz) || 1;
    await look([f[0] + dx / l * 5, 1.7, f[2] + dz / l * 5], [f[0], .55, f[2]]);
    await shot(`real-feet${n}`, { type: 'jpeg', quality: 95 });
    log(`[real feet${n}]`, w.name, await drawn(w.i));
    await look([f[0] + dx / l * 1.6, 1.0, f[2] + dz / l * 1.6], [f[0], .2, f[2]]);
    await shot(`real-feet${n}_near`, { type: 'jpeg', quality: 95 });
    log(`[real feet${n} near]`, w.name, await drawn(w.i));
  }
  // one man from each half of the list, so both teams' benches are pictured
  for (const [tag, q] of sat.length ? [['bench', .75], ['bench2', .25]] : []) {
    const s = sat[Math.floor(sat.length * q)], p = s.head, out = [s.fwd[0], s.fwd[1]], l = Math.hypot(...out) || 1;
    for (const [n, d] of [['2m', 2], ['4m', 4], ['10m', 10]]) {
      await look([p[0] + out[0] / l * d, 1.7, p[2] + out[1] / l * d], [p[0], .75, p[2]]);
      await shot(`real-${tag}-${n}`, { type: 'jpeg', quality: 95 });
      log(`[real ${tag} ${n}]`, s.name, await drawn(s.i));
    }
  }
  if (!args.bench || !sat.length) return;
  // one seated player alone, close, from the front, the side and above: with the seated shorts and with them off
  const one = sat[Math.floor(sat.length * .75)];
  const hip = await page.evaluate(i => { const h = VR.play.bodies[i], g = h.gfx, j = g.legs.pelvis, M = g.mat, p = g.assets.man.bones[j].h;
    for (const o of VR.play.bodies) if (o !== h) o.gfx.group.visible = false;
    return [0, 1, 2].map(k => M[j * 16 + k] * p[0] + M[j * 16 + 4 + k] * p[1] + M[j * 16 + 8 + k] * p[2] + M[j * 16 + 12 + k]); }, one.i);
  const fwd = one.fwd, l = Math.hypot(...fwd) || 1, f = [fwd[0] / l, fwd[1] / l];
  for (const on of [true, false]) {
    await page.evaluate((i, on) => { const g = VR.play.bodies[i].gfx; g.seat(on); }, one.i, on);
    for (const [n, dx, dz, y] of [['front', f[0], f[1], 1.45], ['side', f[1], -f[0], .9], ['top', f[0] * .35, f[1] * .35, 2.0]]) {
      await look([hip[0] + dx * 1.2, y, hip[2] + dz * 1.2], [hip[0] + f[0] * .2, .5, hip[2] + f[1] * .2]);
      await shot(`seat-${n}-${on ? 'on' : 'off'}`, { type: 'jpeg', quality: 95, clip: { x: page.viewport().width / 4 - 500, y: page.viewport().height / 2 - 500, width: 1000, height: 1000 } });
    }
  }
}

// look=1 (build vr first): a real match frozen, players called to centre court, stood in one pose and pictured the
// same way every run: a guard, a wing and a big side by side from 5 m, then hairstyles from 0.8 m on three sides.
async function lineup({ go, page, shot, sleep, log, xr }) {
  await xr({ stereo: true });
  await go('vr.html?go=title');
  await page.waitForFunction('window.READY', { timeout: 90000 });
  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 20000 });
  await page.evaluate(() => VR.go('exhibition', { home: 0, away: 3, pick: { team: 0, index: 2 }, skipIntro: true }));
  await page.waitForFunction('VR.play?.bodies && VR.play.user', { timeout: 120000 });
  await sleep(2500);
  await page.evaluate(() => { VR.ui.close(); VR.speed = 0; });
  // `row` is a list of [body index, x]: they stand there facing +z, everyone else goes under the floor
  const stand = row => page.evaluate(row => {
    const PQ = new Float32Array(88), PP = new Float32Array(3), db = VR.core.db, c = db.clips['102_22'];
    db.sample(Math.min(c.e - 1, c.s + .4 * db.fps), false, PQ, PP);
    VR.play.bodies.forEach((h, i) => {
      const at = row.find(r => r[0] === i), b = h.body;
      b.x = b.y = b.z = b.yaw = 0; b.fk({ q: PQ, pel: [0, PP[1], 0] }); b.finish(1 / 72);
      h.sphere?.center.set(at ? at[1] : i * .5, at ? 1 : -60, 0);      // the culling ball goes with them
      const bones = h.gfx.assets.man.bones, x = name => { const j = bones.findIndex(n => n.n === name), M = b.mat, p = bones[j].h; return [0, 2].map(k => M[j * 16 + k] * p[0] + M[j * 16 + 4 + k] * p[1] + M[j * 16 + 8 + k] * p[2] + M[j * 16 + 12 + k]); };
      const l = x('upperarm_l'), r = x('upperarm_r'), turn = -Math.atan2(r[1] - l[1], l[0] - r[0]), C = Math.cos(turn), S = Math.sin(turn);      // to face +z
      for (let o = 0; o < b.mat.length; o += 4) { const x = b.mat[o], z = b.mat[o + 2]; b.mat[o] = C * x + S * z; b.mat[o + 2] = C * z - S * x; }
      for (let o = 0; o < b.mat.length; o += 16) { b.mat[o + 12] += at ? at[1] : i * .5; b.mat[o + 13] += at ? 0 : -60; }
      h.gfx.update(b);
    });
    for (const h of VR.play.bodies) if (h.gfx.close) h.gfx.group.visible = false;
    if (VR.stage?.ball) VR.stage.ball.visible = false;
  }, row);
  const look = (eye, at) => page.evaluate(async (eye, at) => {
    const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const yaw = Math.atan2(eye[0] - at[0], eye[2] - at[2]), pitch = Math.atan2(at[1] - eye[1], Math.hypot(at[0] - eye[0], at[2] - eye[2]));
    const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cp = Math.cos(pitch / 2), sp = Math.sin(pitch / 2);
    VR.rig.rotation.set(0, 0, 0); VR.rig.position.set(eye[0], 0, eye[2]); XRD.position.set(0, eye[1], 0); XRD.quaternion.set(cy * sp, sy * cp, -sy * sp, cy * cp);
    await frame(); await frame();
    for (let n = 0; n < 2; n++) for (const h of VR.play.bodies) h.gfx.update(h.body);
    await frame();
  }, eye, at);
  const who = await page.evaluate(() => VR.play.bodies.map((h, i) => ({ i, me: h.gfx.close, ref: !!h.isRef, team: h.team, pos: h.p?.pos, name: h.p?.last, cm: h.p?.cm, kg: h.p?.kg, hair: h.gfx.v.hair, hairC: h.gfx.v.hairC, photo: h.gfx.v.photo })));
  log('[look who]', JSON.stringify(who.filter(w => !w.ref).map(w => `${w.i} ${w.name} ${w.pos} ${w.cm} ${w.hair} ${w.hairC} ${w.photo}`)));
  const free = who.filter(w => !w.me && !w.ref);
  const crop = (w, h) => ({ type: 'jpeg', quality: 95, clip: { x: page.viewport().width / 4 - w / 2, y: page.viewport().height / 2 - h / 2, width: w, height: h } });
  const builds = ['PG', 'SF', 'C'].map(p => free.find(w => w.pos === p)).filter(Boolean);
  await stand(builds.map((w, n) => [w.i, (n - 1) * .95]));
  await look([0, 1.7, 5], [0, 1.05, 0]);
  await shot('builds-5m', crop(1100, 900));
  await look([0, 1.7, -5], [0, 1.05, 0]);
  await shot('builds-5m-back', crop(1100, 900));
  log('[look builds]', builds.map(w => `${w.name} ${w.pos} ${w.cm}`).join(' | '));
  // each of the three alone, chest and arms from 1.4 m: square on and three quarters
  for (const w of builds) {
    await stand([[w.i, 0]]);
    const chest = await page.evaluate(i => { const g = VR.play.bodies[i].gfx, m = g.head.matrix.elements; return [m[12], m[13] - .28 * g.scale, m[14]]; }, w.i);
    for (const [side, a] of [['front', 0], ['quarter', .8]]) {
      await look([chest[0] + Math.sin(a) * 1.4, chest[1] + .2, chest[2] + Math.cos(a) * 1.4], chest);
      await shot(`torso-${w.pos}-${side}`, crop(800, 900));
    }
  }
  const heads = ['waves', 'twists', 'curlfade', 'afro'].map(k => free.find(w => w.hair === k)).filter(Boolean);
  const temple = free.find(w => w.photo === 'f02');
  if (temple && !heads.includes(temple)) heads.push(temple);
  for (const w of heads) {
    await stand([[w.i, 0]]);
    const [head, fx, fz] = await page.evaluate(i => { const g = VR.play.bodies[i].gfx, m = g.head.matrix.elements, l = Math.hypot(m[8], m[10]); return [[m[12] + m[4] * .09, m[13] + m[5] * .09, m[14] + m[6] * .09], m[8] / l, m[10] / l]; }, w.i);
    for (const [side, dx, dz] of [['front', fx, fz], ['side', fz, -fx], ['back', -fx, -fz]]) {
      await look([head[0] + dx * .8, head[1] + .06, head[2] + dz * .8], head);
      await shot(`hair-${w.hair}${w.photo === 'f02' ? '-f02' : ''}-${side}`, crop(640, 640));
    }
  }
  log('[look hair]', heads.map(w => `${w.name} ${w.hair} ${w.photo}`).join(' | '));
}

// probe=1: which GL calls the time of the sliced build goes on
async function probe({ go, page, log, xr }) {
  await xr({ stereo: true });
  await go('lab.html?n=athlete');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  await page.evaluate(() => LAB.enter());
  const found = await page.evaluate(async () => {
    const P = WebGL2RenderingContext.prototype, slow = [], sum = {}, t0 = performance.now();
    // which program a call is about: the sizes of its two sources, its name and the uniforms only it has
    const shaders = P.getAttachedShaders, source = P.getShaderSource, param = P.getShaderParameter, ext = P.getExtension, links = [];
    const who = (gl, p) => {
      const list = shaders.call(gl, p), s = list.map(x => source.call(gl, x)), f = s[list.findIndex(x => param.call(gl, x, 0x8B4F) === 0x8B30)] || '';
      return { bytes: s.map(x => x.length), name: (f.match(/#define SHADER_NAME (.*)/) || [])[1], uniforms: (f.match(/uniform \w+ \w+/g) || []).map(u => u.split(' ')[2]).slice(-6).join(' '), outs: (f.match(/layout\s*\(location[^;]*;/g) || []).length };
    };
    let parallel = null;
    for (const name of Object.getOwnPropertyNames(P)) {
      const f = Object.getOwnPropertyDescriptor(P, name).value;
      if (typeof f !== 'function' || name === 'constructor') continue;
      P[name] = function (...a) {
        const t = performance.now(), r = f.apply(this, a), ms = performance.now() - t;
        sum[name] = (sum[name] ?? 0) + ms;
        if (name === 'linkProgram') links.push({ at: Math.round(t - t0), ...who(this, a[0]) });
        if (ms > 100) slow.push({ name, ms: Math.round(ms), at: Math.round(t - t0), program: name.startsWith('getProgram') ? who(this, a[0]) : undefined });
        return r;
      };
    }
    for (const c of document.querySelectorAll('canvas')) { const gl = c.getContext('webgl2'); if (gl) parallel = !!ext.call(gl, 'KHR_parallel_shader_compile'); }
    const info = await LAB.view('sliced', {});
    return JSON.stringify({ parallel, stats: info.stats, total: Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${Math.round(v)}`), slow, links }, null, 1);
  });
  log('[probe]', found);
  writeFileSync(`${process.env.OUT || '_tmp/out'}/probe.json`, found);
}

export default async (io) => {
  const { go, page, shot, sleep, log, xr, args } = io;
  if (args.cpu) await (await page.target().createCDPSession()).send('Emulation.setCPUThrottlingRate', { rate: +args.cpu });      // a slower machine, for the sliced build
  if (args.probe) return probe(io);
  if (args.app) return creator(io);
  if (args.tip) return tip(io);
  if (args.real) return real(io);
  if (args.look) return lineup(io);
  const flat = args.flat === '1';
  if (!flat) await xr({ stereo: true, eye: 1.7 });
  await go('lab.html?n=athlete');
  await page.waitForFunction('window.READY', { timeout: 60000 });
  if (!flat) { await page.evaluate(() => LAB.enter()); await sleep(500); }
  if (args.films) return films(io);
  // flat=1 elbows=1: how far the elbow is from where a real arm has it, for three ways of holding the controller
  if (args.elbows) {
    const all = await page.evaluate(async () => { const a = []; for (const t of [-15, 0, 15]) a.push(await LAB.elbows(t)); return a; });
    for (const name of Object.keys(all[0])) log(name.padEnd(8), all.map(a => a[name].map(h => `${h.off} cm, wrist ${h.bend}/${h.sideways}`.padEnd(22)).join(' ')).join(' | '));
    return log('mean', all.map(a => (Object.values(a).flat().reduce((s, h) => s + h.off, 0) / Object.keys(a).length / 2).toFixed(1)).join(' '), 'cm; worst', Math.max(...all.flatMap(a => Object.values(a).flat().map(h => h.off))));
  }
  const names = (args.shots || 'base06,base10').split(',');
  const report = {};
  for (const name of names) {
    const s = SHOTS[name];
    if (!s) { log('[scene] no shot', name); continue; }
    const t = Date.now();
    let info;
    try { info = await page.evaluate((v, o) => LAB.view(v, o), s.view, s.o || {}); } catch (e) { log('[scene]', name, 'failed:', e.message.slice(0, 600)); continue; }
    const cam = s.cam(info.head || [0, 1.7, 0], info.at);
    await page.evaluate((e, a) => LAB.look(e, a), cam.eye, cam.at);
    await sleep(s.wait ?? 600);
    const stats = await page.evaluate(() => LAB.info);
    report[name] = { ...stats, buildMs: Date.now() - t, ...(info.stats || {}) };
    if (/^fp_(hold\d?|shoot|dribble)$/.test(name)) report[name].grip = await page.evaluate(() => LAB.grip());
    // the friend's pose holds although the match keeps posing the body, and the shadow mesh is still the match's
    if (name === 'lent') Object.assign(report[name], await page.evaluate(() => {
      const L = LAB.lent, r = { wearMs: L.wearMs, off: L.off, sameShadow: L.sameShadow, scale: L.scale };
      L.av.remove(); const g = LAB.actors[0].g; g.update(L.mine.body);
      return { ...r, returned: Math.max(...L.mine.body.mat.map((v, i) => Math.abs(v - g.mat[i]))), stillInScene: !!g.group.parent };
    }));
    const size = page.viewport();
    // one eye is what gets judged; the pair proves stereo
    const clip = !flat && args.eye !== 'both' ? { x: 0, y: 0, width: size.width / 2, height: size.height } : undefined;
    await shot(name, { type: 'jpeg', ...(clip ? { clip } : {}) });
    if (s.zoom || s.crop) {
      // the same headset pixels around the face (or a named spot of the eye's picture), doubled, so they can be judged by eye
      const eyeW = flat ? size.width : size.width / 2, [fx, fy, side] = s.crop ?? [];
      const w = s.crop ? side : Math.round(620 * s.zoom), h = s.crop ? side : Math.round(700 * s.zoom);
      const x0 = s.crop ? eyeW * fx - w / 2 : eyeW / 2 - w / 2, y0 = s.crop ? size.height * fy - h / 2 : size.height / 2 - h * .46;
      const b64 = await page.screenshot({ type: 'jpeg', quality: 95, encoding: 'base64', clip: { x: x0, y: y0, width: w, height: h } });
      const p = await page.browser().newPage();
      const out = await p.evaluate(async (b64, k) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + b64; await i.decode(); const c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .92).split(',')[1]; }, b64, 2);
      writeFileSync(`${process.env.OUT || '_tmp/out'}/${name}_z.jpeg`, Buffer.from(out, 'base64'));
      await p.close(); await page.bringToFront();
    }
  }
  log(JSON.stringify(report));
  writeFileSync(`${process.env.OUT || '_tmp/out'}/athlete-report.json`, JSON.stringify(report, null, 1));
};
