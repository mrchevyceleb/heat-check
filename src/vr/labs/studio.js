// Lab lighting that matches the headset stage (same lights, probe and tone curve), so judged pictures mean something.
import * as THREE from 'three';
import { GT } from '../../post.js';

THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `${GT}
vec3 CustomToneMapping( vec3 color ) {
  vec3 c = gt( max( color * toneMappingExposure, 0. ) );
  float g = dot( c, vec3( .2126, .7152, .0722 ) );
  c = mix( vec3( g ), c, 1.1 );
  c = mix( c, c * vec3( .93, 1., 1.08 ), ( 1. - smoothstep( 0., .45, g ) ) * .35 );
  c = mix( c, c * vec3( 1.03, 1., .965 ), smoothstep( .45, 1., g ) * .6 );
  return clamp( c, 0., 1. );
}`);

export function studio({ floor = true } = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, stencil: false, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(innerWidth, innerHeight); document.body.append(r.domElement);
  r.xr.enabled = true; r.xr.setReferenceSpaceType('local-floor');
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.CustomToneMapping;
  r.info.autoReset = false;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0b0d12');
  const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, .04, 80);
  const dirs = [[-.36, 1, .42], [.44, 1, -.34], [.10, .55, -1]].map(d => new THREE.Vector3(...d).normalize());
  const lights = [[0xfff6ea, 2.35], [0xe6efff, 1.55], [0xdfeaff, .95]].map(([c, i], n) => {
    const l = new THREE.DirectionalLight(c, i); l.position.copy(dirs[n]).multiplyScalar(8); scene.add(l, l.target); return l;
  });
  const s = lights[0].shadow; lights[0].castShadow = true; s.mapSize.set(2048, 2048); s.bias = -.00035; s.normalBias = .012; s.radius = 2.4;
  Object.assign(s.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); s.camera.updateProjectionMatrix();
  scene.add(new THREE.HemisphereLight(0xc4d2ea, 0x9a6a40, .62));
  env(r, scene);
  let f = null;
  if (floor) {
    f = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshStandardMaterial({ color: '#8a5f36', roughness: .42 }));
    f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  }
  return { r, scene, camera, lights, floor: f };
}

function env(r, scene) {
  const e = new THREE.Scene();
  const B = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); e.add(m); };
  const room = new THREE.Mesh(new THREE.BoxGeometry(60, 24, 50), new THREE.MeshBasicMaterial({ color: new THREE.Color(.035, .04, .052), side: THREE.BackSide })); room.position.y = 10; e.add(room);
  B(30, .1, 17, 0, -1.4, 0, new THREE.Color(.34, .235, .145));
  for (const z of [-10, -7, 7, 10]) for (let i = -6; i <= 6; i++) B(1.3, .1, .7, i * 2.8, 19, z, new THREE.Color(26, 26.5, 28));
  for (const x of [-18, 18]) for (let i = -3; i <= 3; i++) B(.8, .1, 1.3, x, 19, i * 2.6, new THREE.Color(20, 20.5, 22));
  B(6, 3.4, 4, 0, 11, 0, new THREE.Color(.5, .6, .8));
  for (const z of [-24, 24]) B(50, 1, .2, 0, 9, z, new THREE.Color(.5, .55, .7));
  scene.environment = new THREE.PMREMGenerator(r).fromScene(e, .012, .1, 100).texture; scene.environmentIntensity = .62;
}
