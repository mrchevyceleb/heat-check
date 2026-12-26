// How a man waits on the bench: five ways of sitting, dealt along each row, so no two neighbours clasp their hands alike.
// The headset match calls this in place of the flat game's one pose:  sit(h, dt) { benchSit(this, h, dt); }

// hands: [left, right] targets in body space; pole: where the elbows go; dir/palm: which way fingers and palm face
const POSES = [
  { lean: .30, hands: [[.13, .70, .36], [-.13, .70, .36]], pole: s => [s, -.1, -.4] },                                                              // clasped
  { lean: .58, hands: [[.045, .70, .50], [-.045, .70, .50]], pole: s => [s, -.5, .1], dir: s => [-s * .8, -.3, .5], palm: s => [-s, 0, 0] },        // elbows on knees
  { lean: .12, hands: [[.175, .675, .24], [-.165, .675, .28]], pole: s => [s, -.2, -.7], dir: s => [-s * .2, -.12, 1], palm: () => [0, -1, 0] },     // palms on thighs
  { lean: .03, hands: [[-.095, .865, .18], [.095, .825, .215]], pole: s => [s, -.9, .2], dir: s => [-s, .1, -.25], palm: () => [0, 0, -1] },         // arms crossed
  { lean: -.07, hands: [[.25, .56, .06], [-.11, .69, .22]], pole: s => [s, -.1, -1], dir: s => [s * .15, -.5, .8], palm: s => [s > 0 ? -.3 : 0, -1, 0] }, // sat back
];

export function benchSit(play, h, dt) {
  const b = h.body, q = h.seat, M = play.M, sc = h.sc; h.an.mode = 'clip';
  if (!q.pose) { q.pose = 1; h.an.play('139_02', { at: 1 + q.i * .6, rate: 0, hl: .001 }); h.an.advance(.2); }
  const v = (q.i + h.team * 2) % POSES.length, pose = POSES[v];
  b.x = q.x; b.z = q.z; b.y = 0; b.yaw = Math.PI; b.fk(h.an);
  const p = b.rig.ix.pelvis * 3, dy = .565 / sc - b.gp[p + 1], dz = -.02 - b.gp[p + 2];
  for (let j = 0; j < b.rig.n; j++) { b.gp[j * 3 + 1] += dy; b.gp[j * 3 + 2] += dz; }
  b.spine(0, pose.lean + .05 * Math.sin(M.time * .35 + q.i * 2), 0); b.headLook(dt, M.ball.p, 1);
  for (const k of [0, 1]) { const s = k ? -1 : 1; b.legIK(k, [s * (.15 + .03 * ((v + k) % 3)), .098, .36 + .06 * ((v * 2 + k) % 3)], 1); }
  const clap = play.hype && play.hype.t == h.team && play.hype.e > M.time;
  for (const k of [0, 1]) {
    const s = k ? -1 : 1;
    if (clap) { const c = .10 + .07 * Math.abs(Math.sin(M.time * 9 + q.i)); b.armIK(k, [s * c, 1.02, .42], [s, -.5, -.2], 1, b.handQuat(k, [0, .7, .7], [-s, 0, 0])); }
    else b.armIK(k, pose.hands[k], pose.pole(s), 1, pose.dir && b.handQuat(k, pose.dir(s), pose.palm(s)));
    b.grip(k, 'rest');
  }
  b.finish(dt); h.gfx.update(b);
  if (clap && !h.face.m) h.face.feel(q.i % 2 ? 'smile' : 'yell', 1.4, 0, .8);
  h.face.update(dt, h.gfx, null, M.ball.p);
}
