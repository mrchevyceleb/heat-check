// The real game headless: rig and motion database from disk, so tests run the same Match the headsets do.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Rig } from '../../src/rig.js';
import { makeDB } from '../../src/motion.js';

const file = name => readFileSync(fileURLToPath(new URL(`../../assets/models/${name}`, import.meta.url)));
const buf = name => { const b = file(name); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

export function loadCore() {
  const rig = new Rig(JSON.parse(file('athlete.json')));
  return { rig, db: makeDB(JSON.parse(file('moves.json')), buf('moves.bin'), rig) };
}

// seeded Math.random: two runs of one scenario play the same game
export function seed(n) {
  let s = n >>> 0 || 1;
  Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
