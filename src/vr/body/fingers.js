// The finger solver: how far each finger of a skinned hand curls before its skin meets a ball. It answers in the
// curl values Body.finish (rig.js) takes, so anything that poses a Body can use it.
//   const H = measureHand(mesh, rig, k, R);            once per hand k; mesh: the athlete's skinned hands or skin
//   const c = touchCurl(H, f, spread, centre, R);      finger f (0 is the thumb); null if it cannot reach
// R is the ball's radius / body.scale. `centre` is the ball seen from the hand: (ball - hand joint) in body space,
// unrotated by the hand quaternion. H.palm is where the skin of the palm meets such a ball, in the same frame.
import * as THREE from 'three';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const SHARE = [[.35, .8, .8], [.85, 1, .7]];       // how Body.finish splits a curl down the thumb and down a finger
// where along each segment a pad can stop the curl; the ball of the thumb gives, so only its far end does
const PADS = [[.6, 1], [.5, 1], [.5, 1]], THUMB = [[], [.5, 1], [.5, 1]];
const qR = Q(), qJ = Q(), P = V(), S0 = V();

// the thickness of this hand, from its own mesh, so that contact is skin on leather
export function measureHand(mesh, rig, k, ballR) {
  const S = rig.side[k], g = mesh.geometry, pos = g.attributes.position.array, ji = g.attributes.skinIndex.array, jw = g.attributes.skinWeight.array;
  const n = pos.length / 3, dom = new Int16Array(n), head = b => V().fromArray(rig.head[b]);
  for (let i = 0; i < n; i++) { let best = 0; for (let j = 1; j < 4; j++) if (jw[i * 4 + j] > jw[i * 4 + best]) best = j; dom[i] = ji[i * 4 + best]; }
  const of = b => { const out = []; for (let i = 0; i < n; i++) if (dom[i] === b) out.push(V().fromArray(pos, i * 3)); return out; };
  const fingers = S.fingers.map(F => {
    const h = F.b.map(head), seg = [h[1].clone().sub(h[0]), h[2].clone().sub(h[1])], dir = seg[1].clone().normalize(), ax = V().fromArray(F.ax);
    const tip = of(F.b[2]).reduce((m, v) => Math.max(m, v.sub(h[2]).dot(dir)), 0.015);
    seg.push(dir.clone().multiplyScalar(tip - .006));
    // a pad faces the way the finger travels when it curls
    const pad = seg.map((s, i) => {
      const side = ax.clone().cross(s).normalize(), d = of(F.b[i]).map(v => v.sub(h[i]).dot(side)).sort((a, b) => a - b);
      return side.multiplyScalar(d.length ? d[Math.floor(d.length * .96)] : .009);
    });
    return { ax, root: h[0].clone().sub(head(S.hand)), seg, pad };
  });
  const wrist = head(S.hand), d = V().fromArray(S.d), pn = V().fromArray(S.pn), len = head(S.fingers[2].b[0]).sub(wrist).length();
  const at = d.clone().multiplyScalar(len * .62 + .015), from = wrist.clone().add(at);
  let lift = .008;
  for (const v of of(S.hand)) {
    v.sub(from);
    const h = v.dot(pn), side = v.lengthSq() - h * h;
    if (h > 0 && side < .0036) lift = Math.max(lift, h - (ballR - Math.sqrt(ballR * ballR - side)));
  }
  return { fingers, palm: at.addScaledVector(pn, lift), pn, sign: V().fromArray(S.pn).cross(d).dot(V().fromArray(S.lat)) > 0 ? -1 : 1 };
}

// true while finger f at curl c stays outside the ball
function clear(H, f, c, spread, C, R) {
  const F = H.fingers[f], share = SHARE[f ? 1 : 0], pads = f ? PADS : THUMB;
  qR.setFromAxisAngle(H.pn, (f === 0 ? -.9 : (f - 2.3) * .62) * spread * H.sign);
  P.copy(F.root);
  for (let i = 0; i < 3; i++) {
    qR.multiply(qJ.setFromAxisAngle(F.ax, c * share[i]));
    for (const t of pads[i]) if (S0.copy(F.seg[i]).multiplyScalar(t).add(F.pad[i]).applyQuaternion(qR).add(P).distanceToSquared(C) < R * R) return false;
    P.add(S0.copy(F.seg[i]).applyQuaternion(qR));
  }
  return true;
}

// the curl at which finger f first touches
export function touchCurl(H, f, spread, C, R) {
  let lo = -.35;
  if (!clear(H, f, lo, spread, C, R)) return lo;
  for (let c = -.2; c < 1.6; c += .15) {
    if (clear(H, f, c, spread, C, R)) { lo = c; continue; }
    let hi = c;
    for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2; if (clear(H, f, m, spread, C, R)) lo = m; else hi = m; }
    return lo;
  }
  return null;
}
