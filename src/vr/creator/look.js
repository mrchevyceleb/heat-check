// A created player's looks as a short string, for friends to see each other. Only what the creator offers can come
// back out of it, and the one piece of free text is the name.
//   encodeLook(spec) -> string | null (a look the creator did not make)     decodeLook(string) -> spec | null
import { OPTIONS, getPath, setPath } from './options.js';

const range = (key, min, max, step) => ({ key, min, step, n: Math.round((max - min) / step) + 1 });
// one byte each, in this order; 255 means the look does not say
const FIELDS = [
  ...OPTIONS.filter(o => o.key !== 'name').map(o => o.options ? { key: o.key, values: o.options.map(x => x.v) }
    : o.type === 'toggle' ? range(o.key, 0, 1, 1) : range(o.key, o.min, o.max, o.step)),
  range('look.face.cauc', 0, 1, .01), range('look.face.asian', 0, 1, .01),
];
// first byte: two builds that offer different things refuse each other's strings instead of misreading them
const SCHEMA = [...JSON.stringify(FIELDS)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 251, 7);
const cleanName = s => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 22).trim();

export function encodeLook(spec) {
  if (!spec?.look?.custom) return null;
  const bytes = [SCHEMA];
  for (const f of FIELDS) {
    const v = getPath(spec, f.key);
    const i = f.values ? f.values.findIndex(x => JSON.stringify(x) === JSON.stringify(v))
      : Number.isFinite(v) ? Math.max(0, Math.min(f.n - 1, Math.round((v - f.min) / f.step))) : -1;
    bytes.push(i < 0 ? 255 : i);
  }
  const seed = (spec.look.seed >>> 0) % 1e6;
  bytes.push(seed >> 16, seed >> 8 & 255, seed & 255);
  return btoa(String.fromCharCode(...bytes)) + '|' + cleanName(spec.name);
}

export function decodeLook(text) {
  if (typeof text !== 'string' || text.length > 200) return null;
  const cut = text.indexOf('|');
  let raw;
  try { raw = atob(text.slice(0, cut)); } catch { return null; }
  if (cut < 0 || raw.length !== FIELDS.length + 4 || raw.charCodeAt(0) !== SCHEMA) return null;
  const spec = { look: { custom: true } };
  for (const [n, f] of FIELDS.entries()) {
    const i = raw.charCodeAt(n + 1);
    if (i === 255) continue;
    if (i >= (f.values?.length ?? f.n)) return null;
    setPath(spec, f.key, f.values ? structuredClone(f.values[i]) : +(f.min + i * f.step).toFixed(2));
  }
  const [a, b, c] = [1, 2, 3].map(k => raw.charCodeAt(FIELDS.length + k));
  spec.look.seed = a << 16 | b << 8 | c;
  if (spec.look.seed >= 1e6) return null;
  const name = cleanName(text.slice(cut + 1)) || 'New Player';
  const parts = name.split(' ');
  return Object.assign(spec, { name, first: parts[0], last: parts.slice(1).join(' ') || parts[0] });
}
