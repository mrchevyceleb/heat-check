// The headset arena. Same surface as src/arena.js, so Play can use either: hoops[].{led, net, flex, shake,
// hide}, clock(), drawJumbo(), update(dt, excitement), u.uFeet, lampM, flash, feed, jg, dispose().
// Geometry and light arrive asynchronously: await `ready` before showing it.
import * as THREE from 'three';
import {initLoaders, lighting, json, binary, model, texture} from './common.js';
import {Floor, contacts} from './floor.js';
import {Hoop, paintMaterial, glassMaterial} from './hoop.js';
import {netMaterial} from './net.js';
import {bowlMaterial, bowlMesh} from './bowl.js';
import {Screens} from './screens.js';
import {Crowd} from './crowd.js';
import {makeBall} from './ball.js';
import {Digits, clockFace} from './digits.js';
import {house} from './house.js';
import {sky, fence} from './roof.js';
import {propGeometries, placeProps, trophy, ballRack} from './props.js';

export {makeBall};

const KINDS = {
  arena: {bowl: 'arena', rig: 19.6},
  finals: {bowl: 'arena', rig: 19.6, finals: true, cup: 'vault'},
  hall: {bowl: 'hall', rig: 10.4, cup: 'foundry'},
  gym: {bowl: 'gym', rig: 7.6, gym: true},
  // the courts out of doors: court and fill light over their lightmaps, their sky and the ball fence [x, z, from, to]
  roof: {bowl: 'roof', rig: 8.4, cup: 'rooftop', open: {court: [1.32, 1.24, 1.12], fill: [.22, .19, .30], sky: 'sky', fence: [19.28, 12.48, 1.08, 4]}},
  street: {bowl: 'street', rig: 8.4, cup: 'blacktop', open: {day: true, court: [1.45, 1.2, .92], fill: [.42, .50, .70], sky: 'sky_street', fence: [19.2, 12.4, .06, 3.8]}},
  pier: {bowl: 'pier', rig: 8.4, cup: 'boardwalk', open: {day: true, court: [1.5, 1.42, 1.28], fill: [.55, .66, .86], sky: 'sky_pier'}},
};

// court id (rules.court) -> the venue built for it
export const VENUES = {home: 'arena', rec: 'gym', vault: 'finals', foundry: 'hall', blacktop: 'street', boardwalk: 'pier', rooftop: 'roof'};
export const builderFor = court => (scene, home, away, opts) => new Arena(scene, home, away, {...opts, kind: VENUES[court] ?? 'arena'});

const assets = ({bowl, open}) => [
  json(`meta_${bowl}.json`), model(`bowl_${bowl}.glb`), texture(`lm_${bowl}.ktx2`), texture(`lm_${bowl}_floor.ktx2`),
  texture(open ? 'asphalt.ktx2' : 'maple.ktx2'), texture('mats.ktx2'), texture('matn.ktx2'), model('hoop.glb'), model('props.glb'),
  json('people.json'), binary('people.bin'), texture('skins.ktx2'), texture('garments.ktx2'), json('heads.json'), binary('heads.bin'), texture('heads.ktx2'),
  ...(open ? [texture(`${open.sky}.ktx2`)] : []),
  ...(bowl === 'pier' ? [texture('maple.ktx2')] : []),     // its planks
];

export class Arena {
  static preload(renderer, court = 'home') {
    initLoaders(renderer);
    return Promise.all(assets(KINDS[VENUES[court] ?? 'arena']));
  }

  constructor(scene, home, away, opts = {}) {
    this.scene = scene; this.home = home; this.away = away;
    this.kind = KINDS[opts.kind] ?? KINDS.arena;
    this.renderer = opts.renderer ?? window.VR?.renderer;
    this.camera = opts.camera ?? window.VR?.camera;
    this.breathe = opts.breathe;                         // the app's next headset frame
    this.g = new THREE.Group(); this.g.name = 'arena'; scene.add(this.g);

    const shared = this.shared = lighting();
    shared.uRig.value = this.kind.rig;
    if (this.kind.gym) { shared.uRigZ.value.set(3.5, 8.5); shared.uRigX.value.set(7, 12); }
    const {open} = this.kind;
    if (open) {                                          // poles along the sides if any lamps at all, the sky for fill, nothing to box in
      shared.uCourtC.value.setRGB(...open.court); shared.uHouseC.value.setRGB(...open.fill);
      shared.uRigZ.value.set(12.4, 1e3); shared.uRigX.value.set(13, 20); shared.uBox.value.set(60, 40, 60);
      if (open.day) shared.uLampC.value.setRGB(0, 0, 0);
    }
    this.u = {uFeet: {value: Array.from({length: 28}, () => new THREE.Vector3(0, 99, 0))}};
    this.lampM = {color: shared.uLampC.value};             // the flat game's Play drives uFeet, lampM and flash
    this.flash = {value: 0};
    this.exc = .25; this.pool = 0; this.gloom = 0; this.off = [];
    this.score = Infinity;                              // the first board drawn is not the visitors scoring

    const look = this.look = house(this.kind.cup, home);
    this.floor = new Floor(shared, look, !!this.kind.gym, open && this.kind.bowl);
    if (this.kind.gym || open) this.floor.u.uAdsK.value = 0;
    this.shadows = contacts(this.u.uFeet, shared);
    this.g.add(this.floor.mesh, this.shadows);

    this.digits = new Digits();
    this.face = clockFace(this.digits);                  // both baskets show the same clock
    this.mats = {uMats: {value: null}, uCourtC: shared.uCourtC, uMark: this.floor.u.uLogo};
    const kit = {paint: paintMaterial(this.mats, false), chipped: paintMaterial(this.mats, true), glass: glassMaterial(shared), net: netMaterial(shared), clock: this.face.material};
    this.hoops = [new Hoop(1, this.g, kit), new Hoop(-1, this.g, kit)];

    this.screens = new Screens(shared, this.g, home, away, {kind: this.kind.bowl, look, digits: this.digits});
    this.jg = this.screens.jg;
    this.feed = this.screens.feed;

    this.ready = this.load();
  }

  async load() {
    const {renderer, shared, kind} = this;
    initLoaders(renderer);
    const [meta, bowl, lm, lmFloor, maple, mats, matn, hoop, props, people, bin, skins, garments, heads, headBin, faces, skyMap, plank] = await Promise.all(assets(kind));
    // each block of the build gets its own headset frame, so the view never freezes; false once disposed
    const next = async () => { await this.breathe?.(); return !this.dead; };
    if (!await next()) return this;
    for (const t of [maple, mats, matn, plank]) if (t) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    this.floor.u.uMaple.value = maple;
    this.floor.u.uLm.value = lmFloor;
    this.floor.u.uPlank.value = plank ?? null;
    this.floor.u.uLmSize.value.set(...(meta.floor ?? [36, 24]));
    if (meta.sun) shared.uSun.value.set(...meta.sun);
    await this.digits.paint();
    if (!await next()) return this;
    if (!await this.floor.paint(this.look, next)) return this;
    if (!await this.screens.paint(next)) return this;
    this.floor.u.uAds.value = this.screens.atlas;

    const walls = bowlMaterial(shared, this.look, kind.open || kind.gym ? 0 : 1,
      {mark: this.floor.u.uLogo, words: this.floor.u.uWords, tunnels: kind.bowl === 'arena' || kind.bowl === 'hall'}, {lm, mats, matn});
    const {uLogo, uWords, uWear} = this.floor.u;
    for (const t of [lm, lmFloor, maple, mats, matn, this.screens.atlas, uLogo.value, uWords.value, uWear.value, this.digits.texture]) {     // one upload a block
      renderer.initTexture(t);
      if (!await next()) return this;
    }
    const building = await bowlMesh(bowl, walls, next, meta.whole);
    if (!building) return this;
    this.g.add(building);
    if (!await next()) return this;

    this.mats.uMats.value = mats;
    for (const h of this.hoops) {
      h.fill(hoop, this.look.pad, !!kind.open?.day);
      if (!await next()) return this;
    }
    this.screens.boards(meta);
    if (kind.open) {
      this.g.add(sky(skyMap, shared, meta.turn));
      if (kind.open.fence) this.g.add(fence(...kind.open.fence));
    }
    if (!await next()) return this;

    const crowd = new Crowd(shared, this.g, {json: people, bin, skins, garments, heads: {json: heads, bin: headBin, atlas: faces}}, this.flash);
    if (!await crowd.build(renderer, this.home, this.away, meta, {kind: kind.bowl, finals: !!kind.finals}, next)) {
      crowd.dispose();
      return this;
    }
    this.people = crowd;                                 // only now: update() sorts whole crowds
    if (!await next()) return this;

    this.sortChairs = placeProps(this.g, propGeometries(props), shared, this.look.seat, meta,
      {gym: !!(kind.gym || kind.open), photographers: this.people.near.filter(p => p.role === 5)});
    if (kind.finals) this.g.add(trophy());
    if (kind.gym) {
      this.rackBall = makeBall(renderer);
      ballRack(this.g, this.rackBall);
    }
    if (await next()) await this.takeProbe(next);
    return this;
  }

  // the building as the floor and glass see it: captured once, with the floor, hoops and players left out.
  // The six draws would stack every shader and upload onto the first, so each part is compiled and drawn once on
  // its own first; everything is put back before the frame between two blocks is drawn.
  async takeProbe(next) {
    const u = this.shared, r = this.renderer;
    const target = this.probe ??= new THREE.WebGLCubeRenderTarget(256, {type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
    const camera = new THREE.CubeCamera(.3, 90, target);
    camera.position.copy(u.uProbeAt.value);
    camera.coordinateSystem = r.coordinateSystem; camera.updateCoordinateSystem(); camera.updateMatrixWorld();
    const hidden = new Set([this.floor.mesh, this.shadows, ...this.hoops.flatMap(h => [h.G, h.net.mesh])]);
    const parts = this.g.children.flatMap(o => o === this.people.group ? o.children : [o]).filter(o => !hidden.has(o));
    for (const part of parts) {
      const was = r.getRenderTarget();
      r.setRenderTarget(target);
      const compiled = r.compileAsync(part, camera.children[0], this.scene);
      r.setRenderTarget(was);
      await compiled;
      if (!await next()) return;
    }
    const draw = (face, only) => {
      this.people.update(null);                            // everyone, before anything is taken out of the picture
      const off = [...hidden, ...this.scene.children.filter(o => o !== this.g && !o.isLight),
        ...(only ? parts.filter(o => o !== only) : [])].filter(o => o.visible);
      const pool = u.uPool.value, shown = this.g.visible, xr = r.xr.enabled, was = r.getRenderTarget();
      for (const o of off) o.visible = false;
      this.g.visible = true;                               // the app may be keeping it off the screen while it loads
      u.uPool.value = 0; u.uProbeOn.value = 0; u.uProbePass.value = 1;
      r.xr.enabled = false;
      target.texture.mipmapsAutoUpdate = !only && face === 5;
      r.setRenderTarget(target, face);
      r.render(this.scene, camera.children[face]);
      r.setRenderTarget(was);
      r.xr.enabled = xr;
      u.uPool.value = pool; u.uProbePass.value = 0;
      this.g.visible = shown;
      for (const o of off) o.visible = true;
    };
    for (const part of parts) {
      draw(0, part);
      if (!await next()) return;
    }
    for (let face = 0; face < 6; face++) {
      draw(face);
      if (face < 5 && !await next()) return;
    }
    u.uProbe.value = target.texture; u.uProbeOn.value = 1;
  }

  // the flat game's billboard crowd; this arena brings its own
  crowd() {}

  // house lights down, one pool on the hardwood (the title and the moment before tip-off)
  title(on) {
    this.pool = on && !this.kind.open?.day ? 1 : 0;      // nobody can put the sun down
    this.screens.gain.value = on ? .55 : 1.35;
  }

  // the physics ball's contacts shake the glass, snap the net and turn heads
  bind(ball) {
    for (const f of this.off) f();
    this.ball = ball;
    const at = e => this.hoops[e.p.x > 0 ? 0 : 1];
    this.off = [
      ball.on('rim', e => { const h = at(e); h.shakeV += Math.min(2, e.v * .30); h.flexV += Math.min(.5, e.v * .06); }),
      ball.on('board', e => { at(e).shakeV += Math.min(1.6, e.v * .22); }),
      ball.on('net', e => { const s = ball.s; at(e).net.kick(s.vx * .25, s.vy * .25, s.vz * .25); }),
      ball.on('score', e => { at(e).net.kick(0, -1.2, 0); }),
    ];
  }

  // 0..1: a player hanging on the rim at end `side` (+1 or -1)
  hang(side, amount) { this.hoops[side > 0 ? 0 : 1].hang = amount; }

  // ticking clocks are uniforms: only a change of score, quarter or message repaints a canvas
  clock(shot, game) { this.face.shot.text = shot; this.face.game.text = game; }

  drawJumbo(d) {
    this.screens.drawJumbo(d);
    if (d.as > this.score) this.gloom = 2.6;           // the visitors scored: the home end slumps
    this.score = d.as;
  }

  update(dt, excitement = .25) {
    const u = this.shared;
    this.digits.sync();
    u.uT.value += dt;
    this.exc += (excitement - this.exc) * Math.min(1, dt * (excitement > this.exc ? 5 : .9));
    u.uPool.value += (this.pool - u.uPool.value) * Math.min(1, dt * 1.6);
    for (const h of this.hoops) h.update(dt);
    this.screens.update(u.uT.value);
    this.camera?.getWorldPosition(u.uEye.value);
    this.sortChairs?.(u.uEye.value);
    const people = this.people;
    if (!people) return;
    const p = people.u;
    p.uExc.value = this.exc;
    this.gloom = Math.max(0, this.gloom - dt);
    p.uDeject.value += ((this.gloom > 0 ? 1 : 0) - p.uDeject.value) * Math.min(1, dt * 3);
    const s = this.ball?.s;
    if (s) p.uBall.value.set(s.x, s.y, s.z);
    else {
      this.ballMesh ??= this.scene.getObjectByName('ball');
      if (this.ballMesh) p.uBall.value.copy(this.ballMesh.position);
    }
    people.update(this.camera);
  }

  dispose() {
    this.dead = true;
    for (const f of this.off) f();
    this.scene.remove(this.g);
    this.people?.dispose();
    this.floor.dispose();
    this.probe?.dispose();
    this.rackBall?.userData.dispose();
    this.g.traverse(o => {
      if (o.isBatchedMesh) o.dispose();                   // its own matrix and id textures
      o.geometry?.dispose();
      for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); }
    });
    this.screens.atlas?.dispose(); this.screens.jt.dispose(); this.digits.texture.dispose();
  }
}
