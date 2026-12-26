// Where an official may stand: never on top of a person in a headset (Hooper.vr). Play steers them and calls these.
import { sat } from './math.js';

export const CLEAR = 2.5;
const SPOT = -.62, BACK = 2.6; // back is the far side: the players round the circle leave room there, not on this one

// the referee tosses from between the two jumpers, unless one of them is a person: then from well back, turned to face it
export function tossZ(M) { for (const h of M.all) if (h.vr && Math.hypot(h.x, h.z - SPOT) < CLEAR) return BACK; return SPOT; }

// walk round a person, and give ground when walked at
export function keepClear(r, M, dt) {
  for (const h of M.all) {
    if (!h.vr) continue;
    const ax = r.x - h.x, az = r.z - h.z, d = Math.hypot(ax, az) || .01;
    if (d > CLEAR + 1.2) continue;
    const ux = ax / d, uz = az / d, into = -(r.it.x * ux + r.it.z * uz);
    if (into > 0) { // turn the part of the walk that leads at them into a walk round them, the way already favoured
      const s = r.it.z * ux - r.it.x * uz >= 0 ? 1 : -1;
      r.it.x += into * (ux - s * uz); r.it.z += into * (uz + s * ux);
    }
    const push = sat((CLEAR + .6 - d) / .6);
    if (push) { r.it.x += ux * push; r.it.z += uz * push; r.it.sprint = true; r.it.face = null; }
    if (d < CLEAR) { const k = (CLEAR - d) * Math.min(1, dt * 5); r.x += ux * k; r.z += uz * k; }
    const m = Math.hypot(r.it.x, r.it.z);
    if (m > 1) { r.it.x /= m; r.it.z /= m; }
  }
}
