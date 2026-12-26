// The game ball. Leather height, colour and normals are baked into cube maps at load from an analytic
// description (two crossing great circles, two curved side seams, 3.5 mm pebbles); up close the surface is
// ray-marched so the pebbles and channels are real at the silhouette too. Far off it is a plain sphere.
import * as THREE from 'three';
import {BR} from '../../court.js';
import {cv} from '../../kit.js';

const bake = /* glsl */`
uniform sampler2D uMark;
uniform float uNormals;
varying vec3 vDir;
const float MM = ${(BR * 1000).toFixed(1)};
vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  float a = mix(mix(hash3(i).x, hash3(i + vec3(1, 0, 0)).x, f.x), mix(hash3(i + vec3(0, 1, 0)).x, hash3(i + vec3(1, 1, 0)).x, f.x), f.y);
  float b = mix(mix(hash3(i + vec3(0, 0, 1)).x, hash3(i + vec3(1, 0, 1)).x, f.x), mix(hash3(i + vec3(0, 1, 1)).x, hash3(i + 1.).x, f.x), f.y);
  return mix(a, b, f.z);
}
float fbm(vec3 p) { return .55 * noise(p) + .30 * noise(p * 2.3 + 7.) + .15 * noise(p * 5.1 + 3.); }
float cells(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float d = 9.;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 g = vec3(x, y, z), r = g + .15 + .7 * hash3(i + g) - f;
    d = min(d, dot(r, r));
  }
  return sqrt(d);
}
// arc distance in mm to the nearest seam
float seam(vec3 p) {
  float great = min(abs(asin(clamp(p.y, -1., 1.))), abs(asin(clamp(p.x, -1., 1.))));
  float phi = atan(p.y, p.z), th = .838 + .175 * cos(2. * phi);
  float slope = .35 * sin(2. * phi) / max(sin(th), .3);
  return min(great, abs(acos(clamp(abs(p.x), 0., 1.)) - th) / sqrt(1. + slope * slope)) * MM;
}
float wear(vec3 p) { return smoothstep(.52, .78, fbm(p * 3.4 + 11.)); }
// height in mm below the pebble tops
float height(vec3 p) {
  float s = seam(p), dome = sqrt(max(0., 1. - pow(cells(p / .029) / .68, 2.)));
  float leather = -.48 * (1. - dome) * smoothstep(3.0, 4.6, s) * (1. - .45 * wear(p));
  return mix(leather, -1.6 + .06 * noise(p * 260.), (1. - smoothstep(1.7, 3.3, s)));
}
void main() {
  vec3 p = normalize(vDir);
  float s = seam(p), w = wear(p), channel = (1. - smoothstep(2.5, 3.2, s)), h = height(p);
  float gap = clamp(-h / .48, 0., 1.) * (1. - channel);
  if (uNormals > .5) {
    vec3 a = normalize(cross(p, abs(p.y) < .9 ? vec3(0, 1, 0) : vec3(1, 0, 0))), b = cross(p, a);
    float e = .0036;
    float da = (height(normalize(p + a * e)) - height(normalize(p - a * e))) / (2. * e * MM);
    float db = (height(normalize(p + b * e)) - height(normalize(p - b * e))) / (2. * e * MM);
    vec3 n = normalize(p - (a * da + b * db) * 1.25);
    float rough = mix(.50 + .22 * gap - .14 * w * (1. - gap), .46, channel);
    gl_FragColor = vec4(n * .5 + .5, rough);
    return;
  }
  vec3 leather = pow(vec3(.735, .345, .135), vec3(2.2)) * (.84 + .34 * fbm(p * 6.5));
  leather *= (1. - .34 * gap) * (.94 + .12 * noise(p * 190.));
  leather = mix(leather, leather * 1.28 + .006, w * (1. - gap) * .8);           // tops polished by hands
  leather *= 1. - .22 * smoothstep(.60, .85, fbm(p * 8. + 31.));               // court grime
  vec3 rubber = pow(vec3(.095, .078, .068), vec3(2.2)) * (.85 + .3 * noise(p * 140.));
  vec3 col = mix(leather, rubber, channel);
  vec3 c = normalize(vec3(.90, .43, 0.)), u = vec3(0, 0, -1), v = cross(c, u);
  if (dot(p, c) > .75) {
    float ink = texture2D(uMark, vec2(dot(p, u) / .82, dot(p, v) / .41) + .5).a;
    col = mix(col, rubber, ink * (.93 - .45 * w - .25 * gap));
  }
  gl_FragColor = vec4(col, clamp(-h / 2., 0., 1.));
}`;

// our own stamp
function mark() {
  const c = cv(1024, 512), g = c.getContext('2d');
  g.textAlign = 'center'; g.fillStyle = '#000';
  g.beginPath();
  g.moveTo(512, 40); g.bezierCurveTo(548, 92, 586, 112, 572, 158); g.bezierCurveTo(562, 196, 462, 198, 452, 156);
  g.bezierCurveTo(446, 126, 470, 108, 480, 86); g.bezierCurveTo(490, 108, 498, 116, 508, 118); g.bezierCurveTo(522, 98, 520, 70, 512, 40);
  g.fill();
  g.font = '900 italic 146px "Roboto Condensed", "Arial Narrow", Arial, sans-serif';
  g.fillText('HEAT CHECK', 512, 328, 940);
  g.fillRect(128, 354, 768, 9);
  g.font = '700 50px "Roboto Condensed", "Arial Narrow", Arial, sans-serif';
  g.fillText('OFFICIAL GAME BALL  ·  SIZE 7', 512, 430, 800);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

function bakeMaps(renderer, size) {
  const scene = new THREE.Scene();
  const ink = mark();
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: {uMark: {value: ink}, uNormals: {value: 0}},
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: bake,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material);
  scene.add(sphere);
  const targets = [THREE.SRGBColorSpace, THREE.NoColorSpace].map((colorSpace, normals) => {
    const target = new THREE.WebGLCubeRenderTarget(size, {colorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
    material.uniforms.uNormals.value = normals;
    new THREE.CubeCamera(.1, 4, target).update(renderer, scene);
    return target;
  });
  ink.dispose(); material.dispose(); sphere.geometry.dispose();
  return targets;
}

function leather(maps, relief) {
  const material = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .55, metalness: 0, alphaToCoverage: relief});
  if (relief) material.defines.RELIEF = '';
  material.onBeforeCompile = shader => {
    shader.uniforms.uColor = {value: maps[0].texture};
    shader.uniforms.uNormalCube = {value: maps[1].texture};
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj, vEyeObj, vN0, vN1, vN2;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vObj = position;
  vEyeObj = (cameraPosition - modelMatrix[3].xyz) * mat3(modelMatrix) / dot(modelMatrix[0].xyz, modelMatrix[0].xyz);
  mat3 basis = normalMatrix;
#ifdef USE_INSTANCING
  basis *= mat3(instanceMatrix);  // the rack's balls are each turned
#endif
  vN0 = basis[0]; vN1 = basis[1]; vN2 = basis[2];`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform samplerCube uColor, uNormalCube;
varying vec3 vObj, vEyeObj, vN0, vN1, vN2;
const float RAD = ${BR.toFixed(5)}, DEEP = .002;`)
      .replace('#include <map_fragment>', `
  vec3 hitDir = normalize(vObj), gx = dFdx(hitDir), gy = dFdy(hitDir);
#ifdef RELIEF
  {
    vec3 ray = normalize(vObj - vEyeObj);
    float facing = -dot(ray, hitDir);
    if (facing < .8) {
      // walk the ray down from the pebble tops until it meets leather; a ray that leaves again missed the ball
      float lod = max(0., log2(max(length(gx), length(gy)) * ${(maps[0].width * 2 / Math.PI).toFixed(1)}) - .5);
      float b = dot(vObj, ray), disc = b * b - dot(vObj, vObj) + (RAD - DEEP) * (RAD - DEEP);
      float far = max(0., disc > 0. ? -b - sqrt(disc) : -2. * b);
      int steps = int(mix(28., 8., clamp(facing / .8, 0., 1.)));
      float stride = far / float(steps), t = 0., before = 0., gap = 1.;
      bool hit = false;
      for (int i = 0; i <= 28; i++) {
        if (i > steps) break;
        vec3 q = vObj + ray * t;
        float r = length(q), over = r - RAD + textureLod(uColor, q / r, lod).a * DEEP;
        if (over <= .00002) { hit = true; break; }
        gap = min(gap, over);
        before = t; t += stride;
      }
      if (hit) {
        for (int i = 0; i < 4; i++) {
          float mid = .5 * (before + t);
          vec3 q = vObj + ray * mid;
          float r = length(q);
          if (r - RAD + textureLod(uColor, q / r, lod).a * DEEP <= 0.) t = mid; else before = mid;
        }
      } else {
        diffuseColor.a = 1. - clamp(gap / (length(vEyeObj - vObj) * .0009), 0., 1.);
        t = -b;
        if (diffuseColor.a < .02) discard;
      }
      hitDir = normalize(vObj + ray * t);
    }
  }
#endif
  vec4 skin = textureGrad(uColor, hitDir, gx, gy), bump = textureGrad(uNormalCube, hitDir, gx, gy);
  diffuseColor.rgb = skin.rgb * (1. - .3 * skin.a);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = bump.a;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  normal = normalize(mat3(vN0, vN1, vN2) * (bump.xyz * 2. - 1.));`);
  };
  return material;
}

export function makeBall(renderer) {
  const maps = bakeMaps(renderer, 512);
  const ball = new THREE.LOD();
  ball.name = 'ball';
  const near = new THREE.Mesh(new THREE.SphereGeometry(BR, 64, 40), leather(maps, true));
  const far = new THREE.Mesh(new THREE.SphereGeometry(BR, 24, 16), leather(maps, false));
  for (const m of [near, far]) { m.castShadow = true; m.receiveShadow = true; }
  ball.addLevel(near, 0).addLevel(far, 3.2);
  ball.userData.dispose = () => {
    for (const m of [near, far]) { m.geometry.dispose(); m.material.dispose(); }
    for (const t of maps) t.dispose();
  };
  return ball;
}
