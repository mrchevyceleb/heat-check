import * as THREE from 'three';
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(innerWidth, innerHeight); document.body.append(r.domElement); r.xr.enabled = true;
const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, .05, 100); s.background = new THREE.Color('#20242c'); c.position.y = 1.6;
const b = new THREE.Mesh(new THREE.SphereGeometry(.1195, 48, 32), new THREE.MeshStandardMaterial({ color: '#c4622d', roughness: .7 })); b.position.set(0, 1.5, -1); s.add(b, new THREE.HemisphereLight('#fff', '#432', 3));
for (const i of [0, 1]) { const g = r.xr.getControllerGrip(i); g.add(new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .12), new THREE.MeshNormalMaterial())); s.add(g); }
window.LAB = { r, frames: 0 }; r.setAnimationLoop(() => { LAB.frames++; r.render(s, c); });
LAB.enter = async () => { const x = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] }); await r.xr.setSession(x); };
window.READY = true;
