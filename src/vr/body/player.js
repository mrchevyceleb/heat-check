// The VR athlete. It answers to the same names the flat game's athlete does (group, meshes, head, u, sway,
// update, face, dispose), so the match code drives either one.
import * as THREE from 'three';
import { FlatSkeleton } from '../../athlete.js';
import { jerseyCanvas, officialCanvas, shortsCanvas, shoeKit, kitColors, tex } from '../../kit.js';
import { resolve, HOUSE } from './variety.js';
import { creatorMode } from '../creator/creator.js';
import { loadPack, morphed, geometry, eyeCentres } from './pack.js';
import { bakeSkin } from './bake.js';
import { sitShape, seated } from './seated.js';
import { detailMap, faceUniforms, skinMaterial, eyeGeometry, eyeMaterial, lashMaterial, mouthMaterial, clothMaterial, shoeMaterial, farMaterial, terryMaterial } from './materials.js';
import { FarBatch, join } from './farbatch.js';
import { socked } from './socks.js';
import { buildHair, strandMaterial, shellMaterial, headwear, wristbands, sleeveHems } from './hair.js';

export async function useVrAthletes(app, core = app.core) {
  const ctx = { app, core, pack: await loadPack(core, app.renderer), renderer: app.renderer, all: new Set(), frame: -1 };
  ctx.batch = new FarBatch(ctx);
  core.athlete.vr = {
    ctx,
    make: (p, team, home, opts) => new VrAthlete(ctx, p, team, home, opts),
    // the same athlete a piece at a time: `step()` is awaited between the pieces, so a frame can go out
    makeAsync: async (p, team, home, opts, step) => { const a = new VrAthlete(ctx, p, team, home, opts, true); for (const _ of a.dress()) await step(); return a.enlist(); },
  };
  if (app.modes) app.modes.creator = creatorMode;
  return ctx;
}

const RANK = [], FAR = [];
// the cosine between two columns of a pose's matrices, and how far that bend is toward `full`
const along = (M, a, b) => Math.max(-1, Math.min(1, (M[a] * M[b] + M[a + 1] * M[b + 1] + M[a + 2] * M[b + 2]) / (Math.hypot(M[a], M[a + 1], M[a + 2]) * Math.hypot(M[b], M[b + 1], M[b + 2]))));
const bent = (M, a, b, full) => Math.min(1, Math.acos(along(M, a + 4, b + 4)) / full);
// two players at full detail, two at middle (a third if close enough to tell), the rest cheap: nearest first, sticky. Whoever casts no
// shadow (the benches, the referees) goes cheapest of all sooner
function rank(ctx) {
  const frame = ctx.renderer.info.render.frame;
  if (frame === ctx.frame) return;
  ctx.frame = frame;
  const head = ctx.app.head;
  let n = 0;
  for (const a of ctx.all) if (a.group.visible && a.group.parent) {      // sorted as it goes in: nothing made per frame
    a.d = a.at.distanceTo(head);
    const key = a.close ? 0 : a.d * (a.lod === 0 ? .85 : a.lod === 1 ? .92 : 1);   // your own athlete is always one of the two
    let i = n++;
    for (; i && RANK[i - 1].rankKey > key; i--) RANK[i] = RANK[i - 1];
    RANK[i] = a; a.rankKey = key;
  }
  RANK.length = n;
  let n0 = 0, n1 = 0, far = 0;
  for (const a of RANK) {
    a.setLod(n0 < 2 && (a.close || a.d < 2.4) ? (n0++, 0) : n1 < 3 && a.d < (n1 < 2 ? 9 : a.lod === 1 ? 3.3 : 3) ? (n1++, 1) : a.d < (a.proxy.castShadow ? 13 : a.lod === 3 ? 6.5 : 7) ? 2 : 3);
    if (a.lod === 3 && !a.proxy.castShadow) FAR[far++] = a;
  }
  FAR.length = far;
  ctx.batch.set(FAR, RANK);
}

// detail tiles per uv unit, for body and head, so pores are the same size on both
function uvScale(g) {
  const p = g.attributes.bpos.array, uv = g.attributes.uv, aux = g.attributes.aux.array, idx = g.index.array, A = [0, 0], U = [0, 0];
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], r = aux[a * 4 + 3] === 1 ? 1 : 0;
    const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
    A[r] += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    U[r] += Math.abs((uv.getX(b) - uv.getX(a)) * (uv.getY(c) - uv.getY(a)) - (uv.getX(c) - uv.getX(a)) * (uv.getY(b) - uv.getY(a)));
  }
  return [0, 1].map(r => A[r] && U[r] ? 1 / (Math.sqrt(U[r] / A[r]) * .032) : 30);
}

// one geometry from many parts, for far players and shadows
// the front half of each eyeball with the iris painted on, 40 triangles an eye
const SCLERA = new THREE.Color(.34, .29, .26);
function eyeBalls(centres, r, iris) {
  const g = new THREE.SphereGeometry(r * .98, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2); g.rotateX(Math.PI / 2);
  const p = g.attributes.position.array, nrm = g.attributes.normal.array.slice(), idx = Array.from(g.index.array), dark = new THREE.Color(iris);
  const out = centres.map(c => ({ pos: p.map((x, i) => x + c[i % 3]), nrm, idx, part: 3, colour: i => nrm[i * 3 + 2] > .8 ? dark : SCLERA }));
  g.dispose();
  return out;
}

function merge(pieces, head) {
  const n = pieces.reduce((s, p) => s + p.pos.length / 3, 0);
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), uv = new Float32Array(n * 2), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), col = new Float32Array(n * 3).fill(1), part = new Uint8Array(n), ao = new Uint8Array(n).fill(230), idx = [];
  let o = 0;
  for (const p of pieces) {
    const m = p.pos.length / 3;
    pos.set(p.pos, o * 3); nrm.set(p.nrm, o * 3); part.fill(p.part, o, o + m);
    if (p.ji) { si.set(p.ji, o * 4); sw.set(p.jw, o * 4); } else for (let i = o; i < o + m; i++) { si[i * 4] = head; sw[i * 4] = 255; }
    if (p.uv) for (let i = 0; i < m * 2; i++) uv[o * 2 + i] = p.uv[i] / 65535;
    if (p.ao) ao.set(p.ao, o);
    if (p.colour) for (let i = 0; i < m; i++) { const c = p.colour(i); col.set([c.r, c.g, c.b], (o + i) * 3); }
    for (const i of p.idx) idx.push(i + o);
    o += m;
  }
  const g = new THREE.BufferGeometry(), a = (v, s, norm) => new THREE.BufferAttribute(v, s, norm);
  g.setAttribute('position', a(pos, 3)); g.setAttribute('normal', a(nrm, 3)); g.setAttribute('uv', a(uv, 2)); g.setAttribute('skinIndex', a(si, 4)); g.setAttribute('skinWeight', a(sw, 4, true));
  g.setAttribute('color', a(col, 3)); g.setAttribute('part', a(part, 1)); g.setAttribute('ao', a(ao, 1, true));
  g.setIndex(idx);
  return g;
}

const OUT = new THREE.Vector3(), FWD = new THREE.Vector3(), TIP = new THREE.Vector3(), PT = new THREE.Vector3(), SH = new THREE.Vector3(), HAND = new THREE.Vector3(), TURN = new THREE.Matrix4(), BONE = new THREE.Matrix4();

export class VrAthlete {
  // opts: jsize, shorts (shared canvas texture), mode 'match' | 'hero' (close-up, one detail) | 'fp' (your own body)
  constructor(ctx, p, team, home, opts = {}, later) {
    const A = ctx.core.athlete, mode = opts.mode ?? 'match';
    this.ctx = ctx; this.p = p; this.assets = A; this.mode = mode; this.home = home; this.opts = opts;
    this.team = team?.c ? team : HOUSE;
    this.mat = new Float32Array(ctx.pack.between.count * 16);
    for (let i = 0; i < this.mat.length; i += 16) this.mat[i] = this.mat[i + 5] = this.mat[i + 10] = this.mat[i + 15] = 1;
    this.skel = new FlatSkeleton(this.mat);
    this.group = new THREE.Group(); this.group.matrixAutoUpdate = false;
    this.head = new THREE.Object3D(); this.head.matrixAutoUpdate = false; this.group.add(this.head);
    this.headBone = A.man.bones.findIndex(b => b.n === 'head'); this.hb = A.man.bones[this.headBone].h;
    this.pelvis = A.man.bones.findIndex(b => b.n === 'pelvis'); this.at = new THREE.Vector3();
    this.arms = ['l', 'r'].map(s => {
      const id = n => A.man.bones.findIndex(b => b.n === n + s), chain = new RegExp(`^(upperarm|uparmtw|lowerarm|loarmtw|hand|thumb_0\\d|index_0\\d|middle_0\\d|ring_0\\d|pinky_0\\d)_${s}$`);
      return { side: s === 'l' ? 1 : -1, shoulder: id('upperarm_'), tips: ['lowerarm_', 'hand_', 'thumb_03_', 'index_03_', 'middle_03_', 'ring_03_', 'pinky_03_'].map(id), bones: A.man.bones.flatMap((b, i) => chain.test(b.n) ? [i] : []) };
    });
    // torso, hips and thighs as capsules, so bigger builds' elbows and hands never sink into the jersey or shorts
    const joint = n => A.man.bones.findIndex(b => b.n === n);
    this.shorted = [['pelvis', 'spine_03', 1, .165, 'torso'], ['thigh_l', 'thigh_r', 1, .135, 'hip'], ['thigh_l', 'calf_l', .75, .10, 'thigh'], ['thigh_r', 'calf_r', .75, .10, 'thigh']]
      .map(([a, b, to, r, part]) => ({ a: joint(a), b: joint(b), to, r, part, A: new THREE.Vector3(), B: new THREE.Vector3() }));
    this.legs = { pelvis: joint('pelvis'), legs: [[joint('thigh_l'), joint('calf_l')], [joint('thigh_r'), joint('calf_r')]] };
    this.hems = ['l', 'r'].map(s => [joint('shb_' + s), joint('thigh_' + s), joint('calf_' + s)]);
    this.trouser = ['l', 'r'].flatMap(s => ['shf_', 'shb_', 'sho_', 'shi_'].map(n => [joint(n + s), joint('thigh_' + s)]));
    this.sway = { value: new THREE.Vector3() };
    this.pose = { value: new THREE.Vector4() }; this.folding = ['spine_03', 'thigh_l', 'thigh_r'].map(n => A.man.bones.findIndex(b => b.n === n));
    this.u = faceUniforms(); for (const k of ['uLegL', 'uLegR', 'uSlvL', 'uSlvR']) this.u[k] = { value: new THREE.Vector4() };
    this.wrists = ['l', 'r'].map((s, side) => {
      const [hand, fore, twist] = ['hand_', 'lowerarm_', 'loarmtw_'].map(n => A.man.bones.findIndex(b => b.n === n + s)), a = A.man.bones[fore].h, b = A.man.bones[hand].h;
      this.u[s === 'l' ? 'uArmL' : 'uArmR'].value.set(hand, fore, twist, ctx.pack.between.base(side, 3));
      return { hand: hand * 16, twist: twist * 16, axis: new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize() };
    });
    this.owned = []; this.lod = -1;
    if (!later) { for (const _ of this.dress()); this.enlist(); }
  }

  // built: in a match it is now ranked and drawn
  enlist() { if (this.mode === 'match') { this.ctx.all.add(this); this.setLod(2); } return this; }

  // An athlete kept for another match (same player, team, side and looks) goes back to how it was built. Take its
  // group out of the scene meanwhile instead of disposing of it.
  reset() {
    this.driver = null;
    if (this.close) this.closeUp(false);
    this.head.visible = this.group.visible = true;
    for (const m of this.owned) m.frustumCulled = false;
    if (this.proxy) this.proxy.castShadow = true;
    this.u.uEx.value.set(0, 0, 0, 0); this.u.uEx2.value.set(0, 0, 0); this.sway.value.set(0, 0, 0);
    if (this.sat) this.seat(false);
    if (this.mode === 'match') this.setLod(2);
  }

  *dress() {
    const v = this.v = resolve(this.p, this.team, this.home);
    if (this.team.id === 'REF') {      // grey shirt, long black trousers, black shoes: no arm or leg gear, no ink, no socks to see
      Object.assign(v, { official: 1, sl: 0, wb: 0, lg: 0, kn: 0, hb: 0, gog: 0, sock: 0, ink: Object.fromEntries(Object.keys(v.ink).map(k => [k, 0])),
        kicks: { A: '#121316', B: '#1c1d20', M: '#1a1b1e', O: '#0e0f11', T: '#202126', L: '#121316' }, morph: { ...v.morph, official: 1 } });
    }
    this.scale = v.height; this.wing = v.wing;
    this.tex = []; this.near = []; this.worn = [];
    yield* this.build(this.opts);
  }

  // another player's looks on this same body: a friend's own player, in the roster spot they took. The shadow mesh
  // stays the same object, because the match holds on to it for culling.
  wear(player) {
    this.strip();
    this.p = { ...this.p, ...player };
    for (const _ of this.dress());
    if (this.mode === 'match') this.setLod(this.lod);
  }

  mesh(geo, mat, cast = false) {
    const m = new THREE.SkinnedMesh(geo, mat);
    m.bind(this.skel, new THREE.Matrix4());
    m.matrixAutoUpdate = false; m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = true;
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3);
    this.group.add(m); this.owned.push(m);
    return m;
  }

  canvas(c, srgb = true) { const t = tex(c, srgb); this.tex.push(t); return t; }

  // a generator: every `yield` is a place where a frame may go out (makeAsync)
  *build(opts) {
    const { pack, renderer, core } = this.ctx, A = this.assets, v = this.v, mode = this.mode, team = this.team, K = kitColors(team, this.home), headBone = this.headBone;
    const shape = name => morphed(pack, name, v.morph);
    const skinShape = shape('skin'), ranges = pack.meshes.skin.ranges;
    const skin = geometry(pack, 'skin', skinShape);
    const size = opts.bake ?? (mode === 'match' ? 1024 : 2048);
    this.bake = bakeSkin(renderer, pack, skin, v, pack.man.eye.c, size);
    yield;
    const tile = detailMap(renderer), k = uvScale(skin), cast = mode === 'hero';
    const near = (g, m, c = cast) => { const x = this.mesh(g, m, c); this.near.push(x); return x; };
    const worn = (g, m, c = false) => { const x = near(g, m, c); this.worn.push(x); return x; };
    const hairQ = mode === 'hero' ? 1 : mode === 'match' ? (opts.hairQ ?? .0) : 0;
    const hair = this.hair = yield* buildHair(pack, v, v.morph, skin, hairQ);
    const centres = eyeCentres(pack, v.morph), bands = headwear(v, skin, centres, hair.scalp);
    yield;

    if (mode === 'fp') {
      // your own body: no head, and the close-up hands instead of the plain ones
      const body = skin.clone(); body.setIndex(new THREE.BufferAttribute(pack.meshes.skin.idx.subarray(0, ranges[0]), 1));
      this.skin = near(body, skinMaterial(this.bake, tile, k, this.u));
      yield;
      this.closeHands();
    } else {
      this.skin = near(skin, skinMaterial(this.bake, tile, k, this.u), cast);
      // a photographed man keeps his own eyes unless the look names a colour (the eye shader about doubles an iris)
      const own = !this.p.look?.eyeC && v.photo && pack.faces.faces[v.photo]?.eye;
      const r = pack.man.eye.r, iris = own ? new THREE.Color(...own).multiplyScalar(.5) : new THREE.Color(v.eyeC), em = eyeMaterial(iris, r, this.u);
      this.gaze = em.userData.gaze;
      worn(eyeGeometry(centres, r, headBone, mode === 'match' ? 24 : 36), em);
      worn(geometry(pack, 'lash', shape('lash')), lashMaterial(this.u));
      worn(geometry(pack, 'mouth', shape('mouth')), mouthMaterial(this.u));
      if (hair.strands) worn(hair.strands, strandMaterial(hair.strands, this.u, this.sway), cast);
      if (hair.shells) worn(hair.shells, shellMaterial(hair.shells, this.sway));
      for (const b of bands) {
        const g = new THREE.BufferGeometry(), n = b.pos.length / 3, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) { si[i * 4] = headBone; sw[i * 4] = 1; }
        g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(b.idx); g.computeVertexNormals();
        worn(g, new THREE.MeshStandardMaterial({ color: b.colour, roughness: b.rough, side: THREE.DoubleSide, transparent: !!b.opacity, opacity: b.opacity ?? 1, depthWrite: !b.opacity }), cast && !b.opacity);
      }
    }

    yield;
    const bandGeo = wristbands(v, skin, A.man.bones);
    this.bands = bandGeo ? near(bandGeo, terryMaterial(v.wbC, this.u)) : null;
    this.cuff = sleeveHems(v, skin, A.man.bones);      // only your own arms are near enough to need it: fuse() draws it

    // kit
    const jsize = mode === 'match' ? (opts.jsize || 512) : 1024;
    const jersey = this.canvas(v.official ? officialCanvas(jsize) : jerseyCanvas(team, this.home, this.p, jsize));
    yield;
    const relief = this.canvas(v.official ? officialCanvas(jsize, true) : jerseyCanvas(team, this.home, this.p, jsize, true), false);
    // one pair of shorts per team: whoever painted them frees them at the end, not when their own looks change
    const shorts = opts.shorts || (this.shorts = opts.shorts = tex(shortsCanvas(team, this.home), true));
    // the piping of an official's kit is only its seams
    const trim = v.official ? '#85888e' : K.trim === K.base ? K.ink : K.trim, ink = v.official ? '#85888e' : K.ink;
    const top = { map: jersey, normal: core.T.jersey_n, relief, tile, knit: [27, 19.5], trim, ink, jersey: true, u: this.u, pose: this.pose, sway: this.sway };
    const low = { map: shorts, normal: core.T.shorts_n, relief: null, tile, knit: [34, 14], trim: v.official ? '#121316' : trim, ink: v.official ? '#121316' : ink, jersey: false, u: this.u, pose: this.pose, sway: this.sway };
    const jerseyMesh = near(geometry(pack, 'jersey', shape('jersey')), clothMaterial(top), cast);
    const shortsShape = shape('shorts'), shortsMesh = near(geometry(pack, 'shorts', shortsShape), clothMaterial(low), cast);
    // its own skin weights, not the pack's: a seat rewrites them
    for (const [name, size, norm] of [['skinIndex', 4, false], ['skinWeight', 4, true]]) shortsMesh.geometry.setAttribute(name, new THREE.BufferAttribute(shortsMesh.geometry.attributes[name].array.slice(), size, norm));
    this.sat = false;
    this.seatable = [];      // every copy of the shorts this player is drawn with, so a seat can reshape them all
    const reshape = (geo, name, pos, first = 0) => { const m = pack.meshes[name]; this.seatable.push({ geo, pos, idx: m.idx, weld: m.weld, uv: m.uv, first }); };
    reshape(shortsMesh.geometry, 'shorts', shortsShape.pos);
    const shoe = { ...shoeKit(team, this.home, { shoe: v.shoe, seed: v.seed }, true), ...v.kicks };
    if (v.custom) shoe.k = v.shoe;
    const boot = mode === 'match' ? 'shoesm' : 'shoes';   // a third of the triangles, for athletes seen on the floor
    const shoes = near(geometry(pack, boot, shape(boot)), shoeMaterial(shoe), cast);
    this.parts = { jerseyMesh, shortsMesh, shoes, top, low, shoe, tile, k };
    yield;

    if (this.close) this.closeUp(true); else if (mode === 'fp') this.fuse();
    if (mode === 'hero') { this.meshes = [...this.near]; return; }

    // far versions: one draw each, sharing the maps
    const lodPieces = n => {
      // the cheapest kit has so few triangles that skin would show through: it sits a little proud
      const piece = (name, part, extra) => { const m = pack.meshes[name], s = shape(name), out = n === 3 && (part === 1 || part === 2) ? .012 : 0; return { pos: out ? s.pos.map((x, i) => x + s.nrm[i] * out) : s.pos, nrm: s.nrm, uv: m.uv, ji: m.ji, jw: m.jw, idx: m.idx, ao: m.ao, part, ...extra }; };
      const boots = 'shoes' + n, shoeUv = pack.meshes[boots].uv, cols = [shoe.A, shoe.M, shoe.O, shoe.L, shoe.T, shoe.A].map(c => new THREE.Color(c));
      const hairCol = new THREE.Color(v.hairC).multiplyScalar(.85);
      const list = [piece('skin' + n, 0), piece('jersey' + n, 1), piece('shorts' + n, 2), piece(boots, 3, { colour: i => cols[Math.min(5, Math.floor(shoeUv[i * 2 + 1] / 65535 * 8))] })];
      if (hair.cap) list.push({ pos: hair.cap.pos, nrm: hair.cap.nrm, idx: hair.cap.idx, part: 4, colour: () => hairCol });
      for (const b of bands.filter(b => !b.opacity)) { const col = new THREE.Color(b.colour); list.push({ pos: b.pos, nrm: b.pos.map((x, i) => i % 3 === 1 ? 0 : (x - (i % 3 === 2 ? .022 : 0)) * 10), idx: b.idx, part: 3, colour: () => col }); }
      // eyeballs on the nearer two, or the sockets read as shut eyes from a couple of metres
      if (n < 3) list.push(...eyeBalls(centres, pack.man.eye.r, v.eyeC));
      // the leg gets its sock as cloth of its own (the kit stays third in the list, where reshape looks for it)
      const [bare, ...socks] = socked(list[0], pack.meshes['skin' + n].pos, v.sock, v.sockC, v.wbC, n < 3);
      list[0] = bare; list.push(...socks);
      const g = merge(list, headBone);
      reshape(g, 'shorts' + n, list[2].pos, (list[0].pos.length + list[1].pos.length) / 3);
      return g;
    };
    const g2 = lodPieces(2);
    yield;
    if (mode === 'match') {
      const fm = [0, 1, 2].map(l => farMaterial(this.bake.textures[0], jersey, shorts, this.u, trim, ink, pack.piping[l]));
      const g1 = lodPieces(1);
      yield;
      this.far = [this.mesh(g1, fm[0]), this.mesh(g2, fm[1]), this.mesh(lodPieces(3), fm[2])];
      this.farMaps = [this.bake.textures[0], jersey, shorts]; this.farTrim = new THREE.Color(trim); this.farInk = new THREE.Color(ink);
    }
    // near and middle players cast their shadow from the cheapest mesh. It is in the scene for the eyes too, but draws nothing there.
    const sg = new THREE.BufferGeometry(); for (const k2 of ['position', 'skinIndex', 'skinWeight']) sg.setAttribute(k2, g2.attributes[k2]); sg.setIndex(g2.index);
    this.proxy ??= this.mesh(sg, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), true);
    this.proxy.geometry = sg;
    this.proxy.receiveShadow = false;
    // for the eyes it must not be a draw at all: three still counts an empty one, but not one whose count is negative
    const idle = () => sg.setDrawRange(1, -1);
    this.proxy.onBeforeShadow = () => sg.setDrawRange(0, Infinity);
    this.proxy.onAfterShadow = idle; idle();
    this.meshes = [this.proxy];
  }

  // the finer hands, with a skin map of their own: the nearest thing to your eyes all game
  closeHands() {
    const { pack, renderer } = this.ctx, v = this.v, g = geometry(pack, 'hands', morphed(pack, 'hands', v.morph));
    // where they meet the arm, the hands only know the faces on their own side, and the wrist shader pushes skin out
    // along its normal: the two sides must agree there or a bent wrist opens a slit
    const { idx, ranges } = pack.meshes.skin, arm = this.skin.geometry.attributes, mine = g.attributes, rim = new Map();
    const spot = (p, i) => `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`;
    for (let n = 0; n < ranges[0]; n++) rim.set(spot(arm.position, idx[n]), idx[n]);
    for (let i = 0; i < mine.position.count; i++) {
      const j = rim.get(spot(mine.position, i));
      if (j !== undefined) mine.normal.setXYZ(i, arm.normal.getX(j), arm.normal.getY(j), arm.normal.getZ(j));
    }
    this.handBake = bakeSkin(renderer, pack, g, v, pack.man.eye.c, 1024);
    const k = this.handK = uvScale(g)[0], m = this.hands = this.mesh(g, skinMaterial(this.handBake, detailMap(renderer), [k, k], this.u, !!pack.meshes.hands.ex));
    this.near.push(m);
  }

  // your own body is the nearest thing to your eyes and draws are short: the body with its hands, the jersey with the
  // shorts and the shoes with the wristbands, three draws in place of six. The separate meshes stay, out of sight.
  fuse() {
    const { jerseyMesh, shortsMesh, shoes, top, low, shoe, tile, k } = this.parts, v = this.v, bones = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight', 'aux'];
    this.fused = []; this.apart = [];
    const one = (meshes, names, material, extra = []) => {
      const m = this.mesh(join([...meshes.map(x => x.geometry), ...extra], names), material);
      m.visible = meshes[0].visible;
      for (const x of meshes) { x.visible = false; this.near.splice(this.near.indexOf(x), 1); this.apart.push(x); }
      this.near.push(m); this.fused.push(m);
    };
    one([this.skin, this.hands], bones, skinMaterial(this.bake, tile, k, this.u, false, { bake: this.handBake, k: this.handK }), this.cuff ? [this.cuff] : []);
    if (this.cuff) { const tag = this.fused[0].geometry.attributes.tag.array; tag.fill(0, tag.length - this.cuff.attributes.position.count); }   // it reads the arm's map
    one([jerseyMesh, shortsMesh], [...bones, 'edge'], clothMaterial({ ...top, low }));
    if (this.bands) {
      const g = this.bands.geometry, up = g.attributes.across;                   // uv.x carries the band's ribs to the shader
      g.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from({ length: up.count * 2 }, (_, i) => i % 2 ? 0 : up.getX(i >> 1)), 2));
      one([shoes, this.bands], bones, shoeMaterial(shoe, v.wbC, this.u));
    }
  }

  unfuse() {
    if (!this.fused) return;
    const seen = this.fused[0].visible;
    for (const m of this.fused) { this.group.remove(m); m.geometry.dispose(); m.material.dispose(); for (const list of [this.near, this.owned]) list.splice(list.indexOf(m), 1); }
    for (const m of this.apart) { m.visible = seen; this.near.push(m); }
    this.fused = this.apart = null;
  }

  // a borrowed athlete worn as your own body: no head (you are inside it) and the close-up hands
  closeUp(on) {
    this.close = on;
    this.unfuse();
    const { idx, ranges } = this.ctx.pack.meshes.skin;
    this.skin.geometry.setIndex(new THREE.BufferAttribute(on ? idx.subarray(0, ranges[0]) : idx, 1));
    if (this.hands) {
      this.group.remove(this.hands); this.hands.geometry.dispose(); this.hands.material.dispose(); this.handBake.dispose();
      for (const list of [this.near, this.owned]) list.splice(list.indexOf(this.hands), 1);
      this.hands = this.handBake = null;
    }
    if (on) { this.closeHands(); this.hands.visible = this.skin.visible; this.fuse(); }
  }

  setLod(l) {
    this.lod = l;
    for (const m of this.near) m.visible = l === 0;
    this.far?.forEach((m, i) => m.visible = l === i + 1);
    if (this.proxy) this.proxy.visible = l < 2;
  }

  // copy pose from a Body
  // While a friend's avatar drives this body (`driver`), the pose the match has for them is not used. A replay
  // writes straight into `mat` and passes the athlete itself, which is left as it is.
  update(body) {
    if (body && body !== this) this.mat.set((this.driver ?? body).mat);
    if (this.mode === 'match' && !this.driver) this.unsink();   // tracked arms stay on the real controllers
    if (body !== this && !this.sat) this.drape();
    if (this.mode === 'match' && !this.close && seated(this.mat, this.assets.man.bones, this.legs, this.scale) !== this.sat) this.seat(!this.sat);
    this.ctx.pack.between.pose(this.mat);      // after anything that moves a bone, before anything that draws one
    const M = this.mat, b = this.headBone * 16, m = this.head.matrix.elements, h = this.hb;
    for (let i = 0; i < 12; i++) m[i] = M[b + i];
    for (let k = 0; k < 3; k++) m[12 + k] = M[b + k] * h[0] + M[b + 4 + k] * h[1] + M[b + 8 + k] * h[2] + M[b + 12 + k];
    m[15] = 1; this.head.matrixWorld.copy(this.head.matrix);
    this.crease();
    if (this.mode !== 'match') return;
    const p = this.pelvis * 16, q = this.assets.man.bones[this.pelvis].h;
    this.at.set(M[p] * q[0] + M[p + 4] * q[1] + M[p + 8] * q[2] + M[p + 12], M[p + 1] * q[0] + M[p + 5] * q[1] + M[p + 9] * q[2] + M[p + 13] + .4, M[p + 2] * q[0] + M[p + 6] * q[1] + M[p + 10] * q[2] + M[p + 14]);
    rank(this.ctx);
    this.ctx.batch.pose(this);
    // the match culls and shadows through the proxy: everything else follows it
    const px = this.proxy;
    if (px.frustumCulled) for (const x of this.owned) { x.boundingSphere = px.boundingSphere; x.frustumCulled = true; }
    this.far?.forEach((m, i) => m.castShadow = i > 0 && px.castShadow && this.lod === i + 1);   // the middle one borrows the proxy's
    if (this.lod === 0) for (const x of this.worn) x.visible = this.head.visible;
  }

  // onto a chair or off it: the shorts take the seated shape from where the joints are now, or go back to standing
  seat(on) {
    this.sat = on; this.u.uSat.value = +on;      // the inside of a seated leg of the shorts is in shadow
    for (const c of this.seatable) {
      const { position, normal, skinIndex, skinWeight } = c.geo.attributes, list = [[position, 'pos', 3], [normal, 'nrm', 3], [skinIndex, 'ji', 4], [skinWeight, 'jw', 4]];
      const n = c.pos.length / 3;
      c.stand ??= Object.fromEntries(list.map(([a, k, size]) => [k, a.array.slice(c.first * size, (c.first + n) * size)]));
      const shape = on ? sitShape(c, c.uv, this.mat, this.assets.man.bones, this.legs) : c.stand;
      for (const [a, k, size] of list) { a.array.set(shape[k], c.first * size); a.needsUpdate = true; }
    }
    this.ctx.batch.changed(this);
  }

  // The clips were made for a leaner body. Where an elbow or fingers have sunk into a bigger torso, hips or thigh,
  // that arm swings out and forward from the shoulder, far enough to clear them.
  unsink() {
    const M = this.mat, p = this.pelvis * 16, bones = this.assets.man.bones, size = Math.hypot(M[p], M[p + 1], M[p + 2]);
    const B = this.v.morph.build, big = this.v.morph.big ?? 0;
    const scaleFor = { torso: Math.max(B.chest, B.waist) + big * .15, hip: Math.max(B.hip, B.waist) + big * .1, thigh: B.thigh + big * .08 };
    const at = (i, out) => { const o = i * 16, h = bones[i].h; return out.set(M[o] * h[0] + M[o + 4] * h[1] + M[o + 8] * h[2] + M[o + 12], M[o + 1] * h[0] + M[o + 5] * h[1] + M[o + 9] * h[2] + M[o + 13], M[o + 2] * h[0] + M[o + 6] * h[1] + M[o + 10] * h[2] + M[o + 14]); };
    for (const c of this.shorted) { at(c.a, c.A); at(c.b, c.B).lerp(c.A, 1 - c.to).sub(c.A); }
    for (const arm of this.arms) {
      OUT.set(M[p] * arm.side, M[p + 1] * arm.side, M[p + 2] * arm.side).add(FWD.set(M[p + 8], M[p + 9], M[p + 10])).normalize();
      let push = 0;
      for (const i of arm.tips) {
        at(i, PT);
        for (const c of this.shorted) {
          const t = Math.max(0, Math.min(1, HAND.copy(PT).sub(c.A).dot(c.B) / c.B.lengthSq()));
          const off = HAND.copy(PT).sub(c.A).addScaledVector(c.B, -t), r = (c.r * scaleFor[c.part] + (i === arm.tips[0] ? .04 * B.arm : .02)) * size, far = off.length();
          if (far >= r) continue;
          const lead = off.dot(OUT), clear = Math.sqrt(lead * lead + r * r - far * far) - lead;
          const s = Math.min(clear, 4 * (r - far));          // never a jump where a finger only grazes
          if (s > push) { push = s; TIP.copy(PT); }
        }
      }
      if (!push) continue;
      const reach = TIP.sub(at(arm.shoulder, SH)), length = reach.length();
      if (length < .05) continue;
      const axis = reach.cross(OUT);
      if (axis.lengthSq() < 1e-6) continue;
      TURN.makeRotationAxis(axis.normalize(), Math.min(.75, push / length)).setPosition(HAND.copy(SH).sub(PT.copy(SH).applyMatrix4(TURN)));
      for (const b of arm.bones) BONE.fromArray(M, b * 16).premultiply(TURN).toArray(M, b * 16);
    }
  }

  // A bent knee swings the calf back under the hem and through the cloth. The back of each leg of the shorts hangs on
  // a helper bone of its own, which gets out of the way as the knee folds.
  drape() {
    const M = this.mat;
    // an official's trousers do not swing: every hem bone goes with its thigh
    if (this.v.official) { for (const [hem, thigh] of this.trouser) M.copyWithin(hem * 16, thigh * 16, thigh * 16 + 16); return; }
    for (const [hem, thigh, calf] of this.hems) {
      const t = thigh * 16, c = calf * 16, size = Math.hypot(M[t + 4], M[t + 5], M[t + 6]);
      const cos = (M[t + 4] * M[c + 4] + M[t + 5] * M[c + 5] + M[t + 6] * M[c + 6]) / (size * Math.hypot(M[c + 4], M[c + 5], M[c + 6]));
      // level and straight back from the thigh: following its tilt would drag the hem down instead
      const push = .09 * size * Math.max(0, Math.min(1, (Math.acos(Math.min(1, cos)) - .3) / .9)) / (Math.hypot(M[t + 8], M[t + 10]) || 1);
      M[hem * 16 + 12] -= M[t + 8] * push; M[hem * 16 + 14] -= M[t + 10] * push;
    }
  }

  // what the pose does to the cloth: how far the back stoops and twists against the hips, how far each hip bends
  crease() {
    const M = this.mat, p = this.pelvis * 16, s = this.folding[0] * 16, l = this.folding[1] * 16, r = this.folding[2] * 16;
    this.pose.value.set(bent(M, p, s, .7), Math.max(-1, Math.min(1, along(M, s, p + 8) * 2.5)), bent(M, p, l, 1.3), bent(M, p, r, 1.3));
    this.u.uBreath.value = .5 + .5 * Math.sin(performance.now() * .0019 + this.v.seed % 7);      // the chest, at rest
    this.u.uFlap.value = Math.sin(performance.now() * .014 + this.v.seed % 7);                    // loose cloth, on the run
    // the radius a bent wrist loses: 1 - cos of half the angle between the forearm's end and the hand
    for (let k = 0; k < 2; k++) {
      const { hand, twist, axis } = this.wrists[k]; let dot = 0, a = 0, b = 0;
      for (let i = 0; i < 3; i++) { const u = M[hand + i] * axis.x + M[hand + 4 + i] * axis.y + M[hand + 8 + i] * axis.z, v = M[twist + i] * axis.x + M[twist + 4 + i] * axis.y + M[twist + 8 + i] * axis.z; dot += u * v; a += u * u; b += v * v; }
      this.u.uWrist.value.setComponent(k, 1 - Math.sqrt(Math.max(0, 1 + dot / Math.sqrt(a * b)) / 2));
    }
  }

  // face: open, effort, smile, sad, lid, gazeX, gazeY, (oo, ee) in 0..1
  face(v) {
    this.u.uEx.value.set(v[0], v[1], v[2], v[3]); this.u.uEx2.value.set(v[4], v[7] || 0, v[8] || 0);
    this.gaze?.set(v[5], v[6]);
  }
  setFace(f) { this.u.uEx.value.set(f.open || 0, f.effort || 0, f.smile || 0, f.sad || 0); this.u.uEx2.value.set(f.lid || 0, f.oo || 0, f.ee || 0); }

  // everything a set of looks made; the shadow mesh itself stays
  strip() {
    this.ctx.batch.drop(this);
    const mats = new Set();
    for (const m of this.owned) { m.geometry.dispose(); if (m !== this.proxy) { mats.add(m.material); this.group.remove(m); } }
    this.owned = this.proxy ? [this.proxy] : [];
    for (const m of mats) m.dispose();
    for (const t of this.tex) t.dispose();
    this.bake.dispose(); this.handBake?.dispose();
    this.hands = this.handBake = this.fused = this.apart = null;
  }

  dispose() {
    this.ctx.all.delete(this);
    this.strip();
    this.shorts?.dispose();
    this.proxy?.material.dispose(); this.skel.boneTexture.dispose();
  }
}
