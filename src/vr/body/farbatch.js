// The bench and the officials across the floor are one draw: one mesh of their cheapest bodies, one skeleton of all
// their bones, one atlas of their textures (skin, jersey, shorts: three rows each). Substitutions change who sits, so
// every body in the match is painted and joined at once, behind the loading card; in play only the index is rewritten.
import * as THREE from 'three';
import { FlatSkeleton } from '../../athlete.js';
import { farMaterial } from './materials.js';

const COLS = 8, PER = 3, ROWS = PER * 3, SLOTS = COLS * PER, CELL = 256;   // a match: 20 players, the officials
const PAD = 8 / CELL;      // each map keeps a border of its own edge texels, or the mip levels mix it with its neighbours

// geometries that can share a material, end to end, with `tag` numbering which one each vertex came from
export function join(geos, names) {
  const n = geos.reduce((s, g) => s + g.attributes.position.count, 0), out = new THREE.BufferGeometry(), index = [], tag = new Float32Array(n);
  for (const name of names) {
    const size = geos[0].attributes[name].itemSize, to = new Float32Array(n * size).fill(name === 'aux' ? 1 : 0);
    let o = 0;
    for (const g of geos) {
      const a = g.attributes[name], m = g.attributes.position.count;
      if (a) for (let i = 0; i < m; i++) for (let c = 0; c < size; c++) to[(o + i) * size + c] = a.getComponent(i, c);
      o += m;
    }
    out.setAttribute(name, new THREE.BufferAttribute(to, size));
  }
  let o = 0;
  geos.forEach((g, k) => { const m = g.attributes.position.count; tag.fill(k, o, o + m); for (const i of g.index.array) index.push(i + o); o += m; });
  out.setAttribute('tag', new THREE.BufferAttribute(tag, 1));
  out.setIndex(index);
  return out;
}

// A member brings `far[2]` (its cheapest mesh), `farMaps` [skin, jersey, shorts], `farTrim`, `farInk`, `mat` and `u`.
export class FarBatch {
  constructor(ctx) {
    this.ctx = ctx; this.slots = new Array(SLOTS).fill(null); this.ranges = []; this.drawn = 0; this.mesh = null;
    this.atlas = new THREE.WebGLRenderTarget(COLS * CELL, ROWS * CELL, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, colorSpace: THREE.SRGBColorSpace });
    this.nb = ctx.pack.between.count;
    this.mat = new Float32Array(SLOTS * this.nb * 16);
    this.skel = new FlatSkeleton(this.mat);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: { map: { value: null }, pad: { value: PAD } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: 'uniform sampler2D map; uniform float pad; varying vec2 v; void main(){ vec2 u=(v-pad)/(1.-2.*pad); gl_FragColor=textureGrad(map,clamp(u,0.,1.),dFdx(u),dFdy(u)); }',
    }));
    this.quad.frustumCulled = false; this.cam = new THREE.Camera();
  }

  // `all`: every body in the match; `list`: those drawn from here this frame. Somebody new (the first ranking, a
  // re-dressed player) is painted and the mesh joined again; otherwise at most the index changes
  set(list, all) {
    let fresh = null;
    for (const a of all) {
      if (this.slots.includes(a)) continue;
      const i = this.slots.findIndex(x => !x || !all.includes(x));
      if (i >= 0) { this.slots[i] = a; (fresh ??= []).push(i); }
    }
    if (fresh) { this.paint(fresh); this.join(); }
    let drawn = 0;
    for (const a of list) {
      const i = this.slots.indexOf(a);
      if (i < 0) continue;
      drawn |= 1 << i; this.mat.set(a.mat, i * this.nb * 16); a.far[2].visible = false;
    }
    if (drawn !== this.drawn) this.select(drawn);
  }

  // whose triangles are in the index
  select(drawn) {
    this.drawn = drawn;
    if (!this.mesh) return;
    const index = this.mesh.geometry.index; let n = 0;
    this.ranges.forEach((r, i) => { if (drawn >> i & 1) { index.array.set(r.index, n); n += r.index.length; } });
    index.clearUpdateRanges(); index.addUpdateRange(0, n); index.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, n); this.mesh.visible = n > 0;
  }

  // gone, or about to be re-dressed: its triangles leave the index now, and the next ranking paints and joins again
  drop(a) { const i = this.slots.indexOf(a); if (i < 0) return; this.slots[i] = null; this.select(this.drawn & ~(1 << i)); }

  // the match is over: every slot empty, nothing drawn
  clear() { this.slots.fill(null); this.drawn = 0; if (this.mesh) this.mesh.visible = false; }

  // a member's far mesh took a new shape (onto a chair, off it): its copy here is written over where it lies
  changed(a) {
    const i = this.slots.indexOf(a);
    if (i < 0 || !this.ranges[i]) return;
    const { first } = this.ranges[i], from = a.far[2].geometry.attributes, to = this.mesh.geometry.attributes;
    for (const name of ['position', 'normal', 'skinIndex', 'skinWeight']) {
      const f = from[name], t = to[name], bone = name === 'skinIndex' ? i * this.nb : 0;
      for (let v = 0; v < f.count; v++) for (let c = 0; c < f.itemSize; c++) t.setComponent(first + v, c, f.getComponent(v, c) + bone);
      t.addUpdateRange(first * t.itemSize, f.count * t.itemSize); t.needsUpdate = true;
    }
  }

  pose(a) { const i = this.slots.indexOf(a); if (i >= 0 && this.drawn >> i & 1) this.mat.set(a.mat, i * this.nb * 16); }

  // their maps into their cells; the mip chain is made once, after the last tile
  paint(slots) {
    const t = this.atlas.texture, r = this.ctx.renderer, was = r.getRenderTarget(), xr = r.xr.enabled, clear = r.autoClear, shadows = r.shadowMap.needsUpdate;
    r.xr.enabled = false; r.autoClear = false; r.shadowMap.needsUpdate = false;
    slots.forEach((slot, k) => this.slots[slot].farMaps.forEach((map, part) => {
      this.atlas.viewport.set((slot % COLS) * CELL, (part * PER + Math.floor(slot / COLS)) * CELL, CELL, CELL);
      this.quad.material.uniforms.map.value = map;
      t.mipmapsAutoUpdate = k === slots.length - 1 && part === 2;
      r.setRenderTarget(this.atlas); r.render(this.quad, this.cam);
    }));
    r.setRenderTarget(was); r.xr.enabled = xr; r.autoClear = clear; r.shadowMap.needsUpdate = shadows;
  }

  // every member's cheapest mesh as one: its uv moved into its own atlas cells, its bones into its own range
  join() {
    const all = this.slots.flatMap((a, i) => a ? [[a, i]] : []);
    this.mesh?.geometry.dispose(); this.ranges = [];
    const g = join(all.map(([a]) => a.far[2].geometry), ['position', 'normal', 'uv', 'skinIndex', 'skinWeight', 'color', 'part', 'ao']);
    const { uv, skinIndex, part, tag } = g.attributes, trim = new Float32Array(uv.count * 3), ink = new Float32Array(uv.count * 3);
    for (let i = 0; i < uv.count; i++) {
      const [a, s] = all[tag.getX(i)];
      const inset = x => PAD + x * (1 - 2 * PAD);
      uv.setXY(i, (s % COLS + inset(uv.getX(i))) / COLS, (Math.min(part.getX(i), 2) * PER + Math.floor(s / COLS) + inset(uv.getY(i))) / ROWS);
      for (let c = 0; c < 4; c++) skinIndex.setComponent(i, c, skinIndex.getComponent(i, c) + s * this.nb);
      a.farTrim.toArray(trim, i * 3); a.farInk.toArray(ink, i * 3);
    }
    g.setAttribute('aTrim', new THREE.BufferAttribute(trim, 3)); g.setAttribute('aInk', new THREE.BufferAttribute(ink, 3));
    for (let k = 0, v = 0, i = 0; k < all.length; k++) {
      const [a, s] = all[k], { index, attributes } = a.far[2].geometry;
      this.ranges[s] = { first: v, index: g.index.array.slice(i, i + index.count) };
      v += attributes.position.count; i += index.count;
    }
    g.index.setUsage(THREE.DynamicDrawUsage);
    if (!this.mesh) {
      const t = this.atlas.texture, m = this.mesh = new THREE.SkinnedMesh(g, farMaterial(t, t, t, all[0][0].u, null, null, this.ctx.pack.piping[2], [COLS, ROWS, PAD]));
      m.bind(this.skel, new THREE.Matrix4());
      m.matrixAutoUpdate = false; m.frustumCulled = false; m.receiveShadow = true;
      m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);      // or three skins every vertex to sort it
    }
    const scene = all[0][0].group.parent;
    if (this.mesh.parent !== scene) scene.add(this.mesh);
    this.mesh.geometry = g; this.select(this.drawn);
  }
}
