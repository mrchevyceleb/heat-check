// One versioned save in localStorage. Missing, full or corrupt storage never crashes; corrupt data is kept aside.
export const KEY = 'hcvr_save', VERSION = 1;
export const blankSave = () => ({
  v: VERSION, settings: { preset: 'pro', sliders: null }, careers: [null, null, null], slot: 0,
  tourney: { runs: {}, won: {}, custom: [] }, players: [], exhibition: null,
  rewards: { owned: {}, on: {}, stats: {}, best: {} },
});
const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
// fill anything missing or of the wrong shape from a blank save
function repair(d, blank) {
  if (!obj(blank)) return Array.isArray(blank) ? (Array.isArray(d) ? d : blank) : d === undefined ? blank : d;
  if (!obj(d)) return blank;
  for (const k in blank) d[k] = repair(d[k], blank[k]);
  return d;
}
export function upgrade(d) {
  if (!obj(d) || !(d.v >= 1) || d.v > VERSION) throw new Error('not a save');
  repair(d, blankSave());
  d.careers = [0, 1, 2].map(i => d.careers[i]?.player?.r ? d.careers[i] : null);
  d.slot = d.slot >= 0 && d.slot < 3 ? d.slot | 0 : 0;
  return d;
}
const sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const encode = s => { const b = new TextEncoder().encode(s); let out = ''; for (let i = 0; i < b.length; i += 8192) out += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(out); };
const decode = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));

export const save = {
  data: blankSave(),
  ok: true,          // false when the browser will not persist, so the UI can offer export
  storage: null,     // tests inject one
  box() { try { return this.storage || globalThis.localStorage || null; } catch { return null; } },
  load() {
    let raw = null;
    try { raw = this.box()?.getItem(KEY) ?? null; } catch { this.ok = false; }
    if (raw === null) return this.data = blankSave();
    try { return this.data = upgrade(JSON.parse(raw)); }
    catch { try { this.box().setItem(KEY + '_bad', raw); } catch { this.ok = false; } return this.data = blankSave(); }
  },
  write(data = this.data) {
    this.data = data;
    try { this.box().setItem(KEY, JSON.stringify(data)); return this.ok = true; } catch { return this.ok = false; }
  },
  export() { const s = JSON.stringify(this.data); return `HCVR1.${sum(s)}.${encode(s)}`; },
  // what a backup holds, or null: reading one changes nothing
  parse(text) {
    try {
      const [tag, check, body] = String(text).trim().split('.'), s = decode(body);
      return tag === 'HCVR1' && sum(s) === check ? upgrade(JSON.parse(s)) : null;
    } catch { return null; }
  },
  import(text) { const data = this.parse(text); if (data) this.write(data); return !!data; },
  reset() { this.data = blankSave(); this.write(); },
};
