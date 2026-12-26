// Spectator poses, solved per body shape into one float texture of bone matrices.
// Each limb is given as the direction it should point (x = the person's left, y up, z the way they face),
// so the same pose lands on every build and both sexes.
import * as THREE from 'three';

const both = v => [v, [-v[0], v[1], v[2]]];
const KNEE = .045;   // height of the joint in a knee resting on the floor
const TOE = 1.2;     // a kneeler's back foot stands on its toes
// seated thighs have no pitch of their own: it is solved so the soles land, whatever the legs' length
const seated = o => ({sit: true, hip: [.595, -.04], th: both([.14, 0, 1]), cf: both([.01, -1, .03]), ...o});
const standing = o => ({hip: [undefined, .27], th: both([.02, -1, 0]), cf: both([0, -1, -.02]), ...o});   // clear of the seat

export const POSES = [
  /* 0 rest      */ seated({lean: .04, ua: both([.20, -1, .12]), la: both([-.16, -.42, 1])}),
  /* 1 lean in   */ seated({lean: .48, head: -.34, ua: both([.12, -.80, .62]), la: both([-.50, .10, .75])}),
  /* 2 clasped   */ seated({lean: -.14, head: .08, ua: both([.16, -1, .34]), la: both([-.50, -.06, .80])}),
  /* 3 clap open */ seated({lean: .08, ua: both([.26, -.82, .52]), la: both([-.30, .50, .82])}),
  /* 4 clap shut */ seated({lean: .08, ua: both([.20, -.82, .56]), la: both([-.52, .46, .58])}),
  /* 5 fist      */ seated({lean: .02, ua: [[.20, -1, .12], [-.45, .25, .55]], la: [[-.16, -.42, 1], [.05, 1, .25]]}),
  /* 6 slumped   */ seated({lean: .30, head: .40, ua: both([.55, -.05, .55]), la: both([-.70, .72, -.05])}),
  /* 7 stand     */ standing({lean: .02, ua: both([.14, -1, .03]), la: both([.04, -1, .20])}),
  /* 8 clap open */ standing({lean: .05, ua: both([.26, -.85, .45]), la: both([-.28, .58, .78])}),
  /* 9 clap shut */ standing({lean: .05, ua: both([.20, -.86, .50]), la: both([-.52, .52, .55])}),
  /* 10 arms up  */ standing({lean: -.08, head: -.15, ua: both([.55, .84, .08]), la: both([.16, 1, .08])}),
  /* 11 pump     */ standing({lean: .06, ua: [[.16, -1, .10], [-.35, .35, .60]], la: [[.05, -.62, .62], [-.05, 1, .20]]}),
  /* 12 despair  */ standing({lean: .10, head: .30, ua: both([.78, .42, .18]), la: both([-.66, .66, -.16])}),
  /* 13 clasped  */ standing({lean: -.02, ua: both([.14, -1, .16]), la: both([-.46, -.36, .62])}),
  /* 14 hips     */ standing({lean: .04, ua: both([.66, -.74, -.14]), la: both([-.62, -.62, .36])}),
  // the front foot planted well ahead and out to the side, so it shows from the floor as well as from the side
  /* 15 kneel    */ {kneel: true, hip: [undefined, 0], lean: .14, head: .06, th: [[.42, 0, 1], [-.12, -1, .14]], cf: [[0, -1, .16], [0, -1, -.04]],
    ua: both([.22, -.70, .62]), la: both([-.50, .66, .55])},
  /* 16 phone    */ seated({lean: -.02, head: .06, ua: [[.20, -1, .12], [-.18, -.62, .70]], la: [[-.16, -.42, 1], [.45, .62, .60]]}),
  /* 17 behind   */ standing({lean: 0, ua: both([.14, -1, -.14]), la: both([-.36, -.88, -.36])}),
  /* 18 lap      */ seated({lean: .03, ua: both([.22, -1, .22]), la: both([-.06, -.28, .96])}),
  /* 19 elbows   */ seated({lean: .52, head: -.36, ua: both([.06, -.72, .69]), la: both([-.40, -.12, .69])}),
  /* 20 sat back */ seated({lean: -.17, head: .12, cf: both([.02, -.95, .30]), ua: both([.30, -1, -.02]), la: both([-.04, -.52, .85])}),
  /* 21 chin     */ seated({lean: .28, head: -.12, ua: [[.16, -1, .20], [-.06, -.80, .60]], la: [[-.62, -.05, .66], [.55, .80, .18]]}),
];

// what people do when nothing is happening: [the pose they keep, the one they shift to now and then]. Hands in the lap,
// elbows on knees, sat back, a phone, a chin in a hand: clapping is for a score
export const IDLE = [[18, 20], [19, 18], [20, 18], [16, 18], [18, 19], [21, 18], [20, 16], [1, 20], [18, 21]];

// a thigh direction with the hip `k` thigh-lengths above the knee
function pitch([x, , z], k) {
  k = Math.max(-.5, Math.min(.6, k));
  return [x, -k * Math.hypot(x, z) / Math.sqrt(1 - k * k), z];
}

// hip height and leg directions for one body: feet, and a kneeler's knee, meet the floor at y = 0
function legs(pose, J) {
  const thigh = J[14].distanceTo(J[15]), shin = J[15].distanceTo(J[16]), drop = J[0].y - J[14].y;
  let hip = pose.hip[0] ?? J[0].y, {th, cf} = pose;
  if (pose.kneel) {
    hip = KNEE + drop - thigh * th[1][1] / Math.hypot(...th[1]);
    const up = (J[16].y * Math.cos(TOE) + .17 * Math.sin(TOE) - KNEE) / shin;   // ankle over knee, so the toe touches
    cf = [cf[0], [0, up, -Math.sqrt(1 - up * up)]];
  }
  const fall = i => (hip - drop - J[16].y + shin * cf[i][1] / Math.hypot(...cf[i])) / thigh;
  return {hip, cf, th: th.map((d, i) => pose.sit || pose.kneel && !i ? pitch(d, fall(i)) : d)};
}

export const BONES_N = 20;
const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 0, 17, 18];
const X = new THREE.Vector3(1, 0, 0);

// width: 20 bones x 3 rows, plus one texel holding the posed neck (the pivot heads turn about)
export function poseTexture(joints, poses = POSES) {
  const shapes = [...joints.male, ...joints.female];
  const width = BONES_N * 3 + 1, data = new Float32Array(width * shapes.length * poses.length * 4);
  const R = Array.from({length: BONES_N}, () => new THREE.Quaternion());
  const P = Array.from({length: BONES_N}, () => new THREE.Vector3());
  const q = new THREE.Quaternion(), rest = new THREE.Vector3(), aim = new THREE.Vector3(), t = new THREE.Vector3(), m = new THREE.Matrix4();
  poses.forEach((pose, pi) => shapes.forEach((joint, si) => {
    const J = joint.map(j => new THREE.Vector3(...j));
    const bend = (b, angle) => R[b].copy(R[PARENT[b]]).multiply(q.setFromAxisAngle(X, angle));
    // turn the limb from where its parent has carried it to where the pose wants it
    const point = (b, child, dir) => {
      rest.subVectors(J[child], J[b]).normalize().applyQuaternion(R[PARENT[b]]);
      aim.set(...dir).normalize();
      R[b].setFromUnitVectors(rest, aim).multiply(R[PARENT[b]]);
    };
    const {hip, th, cf} = legs(pose, J);
    for (let b = 0; b < BONES_N; b++) {
      const p = PARENT[b];
      if (p < 0) {
        R[0].setFromAxisAngle(X, 0);
        P[0].set(J[0].x, hip, pose.hip[1]);
      } else P[b].subVectors(J[b], J[p]).applyQuaternion(R[p]).add(P[p]);
      if (b >= 1 && b <= 3) bend(b, pose.lean / 3);
      else if (b === 4 || b === 5) bend(b, (pose.head ?? 0) / 2);
      else if (b === 7 || b === 11) point(b, b + 1, pose.ua[b === 7 ? 0 : 1]);
      else if (b === 8 || b === 12) point(b, b + 1, pose.la[b === 8 ? 0 : 1]);
      else if (b === 14 || b === 17) point(b, b + 1, th[b === 14 ? 0 : 1]);
      else if (b === 15 || b === 18) point(b, b + 1, cf[b === 15 ? 0 : 1]);
      else if (b === 19 && pose.kneel) R[b].setFromAxisAngle(X, TOE);
      else if (b === 16 || b === 19) R[b].identity();               // shoes stay flat on the floor
      else if (b > 0) R[b].copy(R[p]);
      // rows of  T(posed) * R * T(-rest)
      m.makeRotationFromQuaternion(R[b]);
      t.copy(J[b]).applyQuaternion(R[b]).negate().add(P[b]);
      const e = m.elements, at = ((pi * shapes.length + si) * width + b * 3) * 4;
      data.set([e[0], e[4], e[8], t.x, e[1], e[5], e[9], t.y, e[2], e[6], e[10], t.z], at);
    }
    data.set([P[4].x, P[4].y, P[4].z, 1], ((pi * shapes.length + si) * width + BONES_N * 3) * 4);
  }));
  const tex = new THREE.DataTexture(data, width, shapes.length * poses.length, THREE.RGBAFormat, THREE.FloatType);
  tex.needsUpdate = true;
  return tex;
}
