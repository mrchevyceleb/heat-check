// The open courts: a photographed sky at infinity and the ball fence's chain link. Everything solid is Blender's.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {cv} from '../../kit.js';

const TILE = .4;

// drawn at infinity (no translation, w for depth), so it sits behind everything for each eye alike. The file holds
// the top two thirds of the panorama; turn is how far round (0..1) the bake put its sun
export function sky(map, shared, turn = 0) {
  map.wrapS = THREE.RepeatWrapping;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), new THREE.ShaderMaterial({
    name: 'sky', uniforms: {map: {value: map}, uPool: shared.uPool, uTurn: {value: turn}}, side: THREE.BackSide, depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = 1. - uv;                                  // seen from inside, and KTX2's first row is the zenith
        gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.)).xyww;
      }`,
    // no tonemapping_fragment on purpose: the photograph is already graded
    fragmentShader: `
      uniform sampler2D map; uniform float uPool, uTurn; varying vec2 vUv;
      void main() {
        vec2 at = vec2(vUv.x + uTurn, min(vUv.y * ${(2048 / 1364).toFixed(5)}, .999));
        gl_FragColor = vec4(texture2D(map, at).rgb * mix(1., .12, uPool), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.name = 'sky'; mesh.frustumCulled = false;
  mesh.renderOrder = 10;                                 // after the solid things, so covered sky costs nothing
  return mesh;
}

// round the line arena.py put its posts on, from y0 to the top rail
export function fence(hx, hz, y0, y1) {
  // eight diamonds of galvanised wire to a tile, as coverage: mipmaps thin it to a haze instead of shimmer
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.beginPath();
  for (let x = -256; x <= 512; x += 32) { g.moveTo(x, 0); g.lineTo(x + 256, 256); g.moveTo(x, 0); g.lineTo(x - 256, 256); }
  g.stroke();
  const mask = new THREE.CanvasTexture(c);
  mask.wrapS = mask.wrapT = THREE.RepeatWrapping; mask.anisotropy = 8;
  const side = (width, x, z, yaw) => {
    const p = new THREE.PlaneGeometry(width, y1 - y0), uv = p.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * width / TILE, uv.getY(i) * (y1 - y0) / TILE);
    return p.rotateY(yaw).translate(x, (y0 + y1) / 2, z);
  };
  const mesh = new THREE.Mesh(
    mergeGeometries([side(hx * 2, 0, -hz, 0), side(hx * 2, 0, hz, Math.PI), side(hz * 2, -hx, 0, Math.PI / 2), side(hz * 2, hx, 0, -Math.PI / 2)]),
    new THREE.MeshBasicMaterial({color: '#8d949f', alphaMap: mask, transparent: true, depthWrite: false, side: THREE.DoubleSide}));
  mesh.name = 'fence';
  return mesh;
}
