// The headset's stage: one forward pass with 4x MSAA, tone curve in the materials, sRGB out, no post chain.
// It has the shape Play, Arena and Athlete expect from src/stage.js and borrows its arena, ball and light probe.
import * as THREE from 'three';
import {Stage} from '../../stage.js';
import {GT} from '../../post.js';
import {Arena, builderFor, makeBall} from '../arena/index.js';

// the flat game's curve and grade, so both builds look alike (no vignette: the lens does that)
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `${GT}
vec3 CustomToneMapping( vec3 color ) {
  vec3 c = gt( max( color * toneMappingExposure, 0. ) );
  float g = dot( c, vec3( .2126, .7152, .0722 ) );
  c = mix( vec3( g ), c, 1.1 );
  c = mix( c, c * vec3( .93, 1., 1.08 ), ( 1. - smoothstep( 0., .45, g ) ) * .35 );
  c = mix( c, c * vec3( 1.03, 1., .965 ), smoothstep( .45, 1., g ) * .6 );
  return clamp( c, 0., 1. );
}`);

// hand-written shaders skip the renderer's tone curve and sRGB step unless they ask for them
export function toScreen(root) {
  root.traverse(o => {
    for (const m of [].concat(o.material || [])) {
      if (!m.isShaderMaterial || m.fragmentShader.includes('colorspace_fragment')) continue;
      m.fragmentShader = m.fragmentShader.replace(/}\s*$/, '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
      m.needsUpdate = true;
    }
  });
}

const HALF = 9;                       // shadow map covers this far around its centre
const up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3(), top = new THREE.Vector3();

export class XRStage {
  // simple: no edge smoothing and no shadow pass, for a headset that cannot cope with them (?simple)
  constructor(canvas, simple = false) {
    this.simple = simple;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: !simple, stencil: false, powerPreference: 'high-performance' });
    r.xr.enabled = true;
    r.xr.setReferenceSpaceType('local-floor');
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    r.toneMapping = THREE.CustomToneMapping;
    r.setClearColor(0x020204, 1);
    r.info.autoReset = false;          // so the readout includes the jumbotron pass
    this.q = { shadow: 2048, jersey: 512 };
    const s = this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(72, 16 / 9, .05, 120);
    this.rig = new THREE.Group();
    this.rig.add(this.cam);
    this.comfortMeshes();
    this.key = new THREE.DirectionalLight(0xfff6ea, 2.35); this.fill = new THREE.DirectionalLight(0xe6efff, 1.55); this.back = new THREE.DirectionalLight(0xdfeaff, .95);
    this.dir = [new THREE.Vector3(-.36, 1, .42).normalize(), new THREE.Vector3(.44, 1, -.34).normalize(), new THREE.Vector3(.10, .55, -1).normalize()];
    for (const [i, l] of [this.key, this.fill, this.back].entries()) { l.position.copy(this.dir[i]).multiplyScalar(18); s.add(l, l.target); }
    s.add(new THREE.HemisphereLight(0xc4d2ea, 0x9a6a40, .62), this.rig);
    this.setShadow(this.q.shadow);
    this.env();
    this.ball = makeBall(r);
    s.add(this.ball);
    // what Play and the jumbotron read from the flat game's post chain
    const target = () => new THREE.WebGLRenderTarget(512, 288, { type: THREE.HalfFloatType });
    this.post = { fin: { uniforms: { uDof: { value: new THREE.Vector3() } } }, feed: target(), back: target(), h: 900 };
    this.backdrop = []; this.showing = []; this.shown = [];
    this.hold = null;                 // while something loads: the only children of the scene to draw, lights aside
    this.depth = [new THREE.MeshDepthMaterial(), new THREE.MeshDepthMaterial()];
    this.focus(0, 0);
  }

  // a blink when the match moves you, and a tunnel while the stick does (a setting)
  comfortMeshes() {
    const black = o => new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false, ...o });
    this.veil = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), black({ color: 0 }));
    // only the part of a sphere more than 38 degrees off the nose, fading in over the next 20
    const from = .66, g = new THREE.SphereGeometry(1, 32, 20, 0, Math.PI * 2, from, Math.PI - from).rotateX(-Math.PI / 2);
    const p = g.attributes.position, rgba = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) rgba[i * 4 + 3] = THREE.MathUtils.smoothstep(Math.acos(-p.getZ(i)), from, from + .35);
    g.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
    this.tunnel = new THREE.Mesh(g, black({ vertexColors: true }));
    for (const m of [this.veil, this.tunnel]) { m.renderOrder = 1000; m.visible = false; m.frustumCulled = false; this.cam.add(m); }
  }

  blink() { this.veil.material.opacity = 1; }

  comfort(dt, narrow) {
    const v = this.veil.material, t = this.tunnel.material;
    v.opacity = Math.max(0, v.opacity - dt * 4);
    t.opacity += ((narrow ? 1 : 0) - t.opacity) * Math.min(1, dt * 8);
    this.veil.visible = v.opacity > 0;
    this.tunnel.visible = t.opacity > .02;
  }

  setShadow(size) {
    const sh = this.key.shadow, c = sh.camera;
    this.q.shadow = size;
    this.key.castShadow = true; sh.intensity = this.simple ? 0 : 1;
    c.left = c.bottom = -HALF; c.right = c.top = HALF; c.near = 2; c.far = 40; c.updateProjectionMatrix();
    sh.mapSize.set(size, size); sh.bias = -.00035; sh.normalBias = .012; sh.radius = 2.4;
    sh.map?.dispose(); sh.map = null;
  }

  // one shadow map that follows the player, moved in whole texels so edges do not crawl
  focus(x, z) {
    const d = this.dir[0], t = 2 * HALF / this.q.shadow, l = this.key;
    right.crossVectors(up, d).normalize(); top.crossVectors(d, right);
    const a = Math.round((x * right.x + z * right.z) / t) * t, b = Math.round((x * top.x + z * top.z) / t) * t, c = x * d.x + z * d.z;
    l.target.position.copy(right).multiplyScalar(a).addScaledVector(top, b).addScaledVector(d, c);
    l.position.copy(d).multiplyScalar(18).add(l.target.position);
    l.target.updateMatrixWorld();
  }

  // the arena for a court id (rules.court). Its meshes and light arrive later: warm() waits for them.
  preload(court) { return Arena.preload(this.r, court); }
  buildArena(home, away, atlas, court) {
    const key = JSON.stringify([home.id, home.c, away.id, away.c, court]);
    if (this.arena && key === this.arenaKey) return this.arena;      // a rematch: it is standing already
    this.arenaKey = key;
    this.arena?.dispose();
    this.backdrop = [];
    return this.arena = builderFor(court)(this.scene, home, away, { renderer: this.r, camera: this.cam, breathe: this.breathe });
  }

  // Build every shader a match can ask for and send everything to the GPU before it starts: met mid-game either one
  // freezes the headset. In pieces, with this.breathe (the app's) between them. The jumbotron draws linear into a
  // texture, so it needs a second set of shaders.
  async warm(progress = () => {}) {
    await this.arena?.ready;
    // What the jumbotron camera can do without: the stands and the people in them, which the arena has already
    // captured once into its light probe. Courtside chairs and boards stay real: from the floor they do not line up.
    const a = this.arena, r = this.r, meshes = [];
    this.backdrop = a?.probe ? a.g.children.filter(o => o.name === 'crowd' || o.name.startsWith('bowl')) : [];
    this.scene.traverse(o => {
      if (!o.isMesh && !o.isPoints && !o.isLine) return;
      meshes.push(o);
      // three draws every shadow with one depth material and looks its program up again whenever that passes between a
      // skinned mesh and a plain one; so the plain casters (ball, hoops) get their own
      if (o.isMesh && !o.isSkinnedMesh && o.castShadow) o.customDepthMaterial = this.depth[o.isInstancedMesh ? 1 : 0];
    });
    const turn = p => { progress(p); return this.breathe(); };
    for (const [i, o] of meshes.entries()) {
      const was = r.getRenderTarget();
      r.compile(o, this.cam, this.scene);
      r.setRenderTarget(this.post.feed); r.compile(o, this.cam, this.scene);
      r.setRenderTarget(was);
      await turn(.4 * i / meshes.length);
    }
    // the driver compiles on threads of its own; asking about a program before it is done waits for it
    while (!r.info.programs.every(p => p.isReady())) await this.breathe(true);
    // three checks a program over at its first use: have them all over with here
    for (const [i, p] of r.info.programs.entries()) { p.getUniforms(); await turn(.4 + .1 * i / r.info.programs.length); }
    r.initRenderTarget(this.post.back);
    // geometry and textures go up at a first draw, and some drivers only finish a program there
    const roots = this.parts();
    for (const [i, root] of roots.entries()) { this.firstDraw(root, roots); await turn(.5 + .5 * i / roots.length); }
    if (r.xr.isPresenting) await this.introduce();
    progress(1);
  }

  parts() { return this.scene.children.flatMap(o => o.isLight ? [] : o === this.arena?.g ? o.children : [o]); }

  // The headset's picture is a target of its own, and a driver may only finish a shader at its first draw into one. All
  // of them in the first frame would be a long black wait, so the scene comes in one part a frame, behind the menus.
  async introduce() {
    const roots = this.parts();
    for (const [i, root] of roots.entries()) {
      this.note?.(`drawing part ${i + 1} of ${roots.length} (${root.name || root.type})`);
      for (this.part = [root, roots]; this.part;) {
        await this.breathe(true);
        if (!this.r.xr.isPresenting) return void (this.part = null);     // you left again
      }
    }
    this.note?.('everything drawn');
  }

  // one part of the scene into the jumbotron (or the headset), shadows too: every mesh it has, on show just now or not
  firstDraw(root, roots, headset = false) {
    const r = this.r, xr = r.xr.enabled, target = r.getRenderTarget(), screen = this.arena?.feed, held = screen?.value;
    const seen = roots.map(o => o.visible), was = [];
    for (const o of roots) o.visible = o === root;
    root.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; } });
    if (screen) screen.value = null;
    r.shadowMap.needsUpdate = !headset && !this.simple;
    if (!headset) { r.xr.enabled = false; r.setRenderTarget(this.post.feed); }
    r.render(this.scene, this.cam);
    if (!headset) { r.setRenderTarget(target); r.xr.enabled = xr; }
    if (screen) screen.value = held;
    for (const [o, visible, culled] of was) { o.visible = visible; o.frustumCulled = culled; }
    for (const [i, o] of roots.entries()) o.visible = seen[i];
  }

  render() {
    const r = this.r, kids = this.scene.children, keep = this.hold, seen = this.shown;
    // once the menus are in view and the headset has a picture to draw into; the real one then clears this away
    if (this.part && !this.veil.visible && r.getRenderTarget()) { this.firstDraw(...this.part, true); this.part = null; }
    r.info.reset();
    r.shadowMap.needsUpdate = !(this.simple && r.xr.isPresenting);
    if (keep) for (let i = 0; i < kids.length; i++) { const o = kids[i]; seen[i] = o.visible; if (!o.isLight && !keep.has(o)) o.visible = false; }
    r.render(this.scene, this.cam);
    if (keep) for (let i = 0; i < kids.length; i++) kids[i].visible = seen[i];
  }

  // A second view into the jumbotron texture, safe to call while a session is presenting. With a `cast` the picture
  // takes two calls, frames apart, into a back texture: the building, then (`second`) the cast on top; only then is it
  // shown. Menus, cues and sparks are never in it.
  feed(cam, cast, second = false) {
    const r = this.r, xr = r.xr.enabled, was = r.getRenderTarget(), post = this.post;
    // the screens sample this texture, so they must not hold it while it is a target
    const screen = this.arena?.feed, held = screen?.value;
    if (screen) screen.value = null;
    const kids = this.scene.children, seen = this.shown, off = this.backdrop, on = this.showing;
    for (let i = 0; i < kids.length; i++) {
      const o = kids[i];
      seen[i] = o.visible;
      if (cast && !o.isLight && !(second ? cast.has(o) : o === this.arena.g)) o.visible = false;
    }
    for (let i = 0; i < off.length; i++) { on[i] = off[i].visible; off[i].visible = false; }
    if (off.length && !second) this.scene.background = this.arena.probe.texture;
    r.xr.enabled = false;
    r.autoClear = !second;
    r.setRenderTarget(cast ? post.back : post.feed);
    r.render(this.scene, cam);
    r.setRenderTarget(was);
    r.autoClear = true;
    r.xr.enabled = xr;
    this.scene.background = null;
    for (let i = 0; i < off.length; i++) off[i].visible = on[i];
    for (let i = 0; i < kids.length; i++) kids[i].visible = seen[i];
    if (second) [post.feed, post.back] = [post.back, post.feed];
    if (screen) screen.value = second ? post.feed.texture : held;
  }

  resize(w, h) {
    if (this.r.xr.isPresenting) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
  }
}
XRStage.prototype.env = Stage.prototype.env;
