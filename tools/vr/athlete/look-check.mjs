// node tools/vr/athlete/look-check.mjs: looks survive the trip to a friend, and junk never gets through
import assert from 'node:assert/strict';
import { OPTIONS, setPath, getPath } from '../../../src/vr/creator/options.js';
import { encodeLook, decodeLook } from '../../../src/vr/creator/look.js';
import { resolve } from '../../../src/vr/body/variety.js';
import { rng } from '../../../src/math.js';

const R = rng(11), pick = a => a[Math.floor(R() * a.length)];
let longest = 0, worst = 0;
for (let n = 0; n < 500; n++) {
  const spec = { look: { custom: true, seed: Math.floor(R() * 1e6), face: { cauc: R(), asian: R() } } };
  for (const o of OPTIONS) {
    if (o.type === 'text') spec.name = pick(['Kai Mercer', 'Jo O\'Neil-Smith', 'Åse Ødegård', 'X']);
    else if (o.options) setPath(spec, o.key, structuredClone(pick(o.options).v));
    else setPath(spec, o.key, o.type === 'toggle' ? +(R() < .5) : o.min + Math.round(R() * (o.max - o.min) / o.step) * o.step);
  }
  const text = encodeLook(spec), back = decodeLook(text);
  longest = Math.max(longest, text.length);
  assert.equal(back.name, spec.name);
  assert.equal(encodeLook(back), text);
  for (const o of OPTIONS) {
    const a = getPath(spec, o.key), b = getPath(back, o.key);
    if (typeof a === 'number') assert.ok(Math.abs(a - b) <= (o.step ?? 0) / 2 + 1e-6, o.key); else assert.deepEqual(b, a, o.key);
  }
  // what gets drawn is the same player
  const a = resolve(spec), b = resolve(back);
  for (const k of Object.keys(a.morph)) worst = Math.max(worst, Math.abs(a.morph[k] - (b.morph[k] ?? 0)));
  for (const k of ['hair', 'hairC', 'beard', 'eyeC', 'slC', 'bandC', 'seed', 'tone']) assert.equal(b[k], a[k], k);
}
assert.ok(worst < .06, 'morph drift ' + worst);

const good = encodeLook({ name: 'A', look: { custom: true, seed: 1 } }), [code] = good.split('|');
assert.equal(encodeLook({ name: 'A', look: {} }), null);
assert.equal(decodeLook(code + '|<b onload=x>Zed</b>').name, 'b onloadxZedb');
for (const junk of [null, 7, {}, '', '|', 'abc|x', code, 'A' + good, good + 'x'.repeat(300)]) assert.equal(decodeLook(junk), null, String(junk).slice(0, 20));
let through = 0;
for (let n = 0; n < 20000; n++) {
  const raw = [...atob(code)].map(c => c.charCodeAt(0));
  for (let k = 0; k < 1 + n % 4; k++) raw[Math.floor(R() * raw.length)] = Math.floor(R() * 256);
  const got = decodeLook(btoa(String.fromCharCode(...raw)) + '|Z');
  if (got) { through++; resolve(got); }             // anything accepted must still be drawable
}
console.log(`PASS 500 looks round-trip, longest ${longest} chars, worst morph drift ${worst.toFixed(3)}; ${through}/20000 mutated strings decoded, all drawable`);
