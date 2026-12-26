// Hidden debug menu (\ , L3+R3, ?dev=1): a world panel you point at in the headset, a DOM panel on a desktop.
// Core rows are below; other lanes add theirs with app.debug.add({ group, label, kind, get, set, run, min, max, step, options }).
import * as THREE from 'three';
import {TEAMS} from '../../league.js';
import {W} from '../../court.js';
import {VENUES} from '../arena/index.js';
import {PARTS, textureBytes} from './perf.js';
import {HZ} from '../render/quality.js';

const MODES = ['title', 'exhibition', 'practice', 'online'];       // menu screens are under UI > Open screen
const PW = 1024, PH = 1280, TOP = 230, ROW = 68, FIT = 15;
const SHORT = { 'half court': 'half', stoppage: 'whistle', practice: 'drill', loading: 'load' };

export class DebugMenu {
  constructor(app) {
    this.app = app; this.open = false; this.tab = 'Jump'; this.page = 0; this.god = false; this.armed = 0;
    this.perf = app.perf; this.ms = {}; this.note = ''; this.t = 0; this.n = 0; this.fps = 0; this.hits = []; this.panel = this.el = null;
    this.core = this.coreItems();
  }

  get match() { return this.app.play; }

  coreItems() {
    const app = this.app, M = () => this.match?.M, jump = 'Jump', act = 'Actions';
    const button = (group, label, run) => ({ group, label, kind: 'button', run });
    // the menus close their own screen before they start something, so a jump has to as well
    const go = (mode, opts) => { app.ui.close(); return app.go(mode, opts); };
    const inMatch = fn => () => { if (this.match) { this.match.tipOff(); fn(this.match, this.match.M); } };
    return [
      ...MODES.map(m => button(jump, `Go: ${m}`, () => go(m))),
      { group: jump, label: 'Court', kind: 'pick', options: TEAMS.map(t => t.id), get: () => this.match?.T[0].id, set: id => go('exhibition', { home: id, away: this.match?.T[1].id === id ? this.match.T[0].id : this.match?.T[1].id }) },
      { group: jump, label: 'Venue', kind: 'pick', options: Object.keys(VENUES), get: () => this.match?.cfg.rules?.court ?? 'home', set: court => go('exhibition', { rules: { qmin: 3, court } }) },
      { group: jump, label: 'Quarter', kind: 'pick', options: [1, 2, 3, 4, 5], get: () => M()?.q, set: q => inMatch((p, m) => { m.q = q; m.clock = q > 4 ? Math.max(60, m.qlen * .4) : m.qlen; })() },
      button(jump, 'Tip-off', () => this.match && go('match', this.match.opts)),
      button(jump, 'Play as the point guard', () => this.match && go('match', { ...this.match.opts, pick: { team: 0, index: 0 } })),
      button(jump, 'Last shot (10 s, down 2)', inMatch((p, m) => { m.q = 4; m.clock = 10; m.sc = 10; m.score[1] = m.score[0] + 2; m.setInb(0, 0, W + .42); })),
      button(jump, 'Free throws', inMatch((p, m) => m.foul(m.on[1][0], m.on[0][0], true, { force: true, val: 2 }))),
      button(jump, 'Timeout', inMatch(p => p.timeout())),
      button(jump, 'Halftime', inMatch((p, m) => { m.q = 2; p.endQuarter(); })),
      button(jump, 'Overtime', inMatch((p, m) => { m.q = 4; m.score[1] = m.score[0]; p.endQuarter(); })),
      button(act, 'Restart match', () => this.match && go('match', this.match.opts)),
      button(act, 'Win now', inMatch(p => p.win())),
      button(act, 'End quarter', inMatch(p => p.endQuarter())),
      { group: act, label: 'God mode (99s, never tired)', kind: 'toggle', get: () => this.god, set: v => this.setGod(v) },
      button(act, 'Unlock everything', () => app.save?.unlockAll ? app.save.unlockAll() : app.ui?.toast('Nothing to unlock yet')),
      { group: act, label: 'Game speed', kind: 'pick', options: [.25, .5, 1, 2, 4], get: () => app.speed, set: v => app.speed = v },
      { group: act, get label() { return this.menu.armed > performance.now() ? 'Press again to erase the save' : 'Erase save'; }, menu: this, kind: 'button', run: () => this.erase() },
    ];
  }

  setGod(on) {
    this.god = on;
    for (const h of this.match?.M.squad[this.match.pick?.team ?? 0] ?? []) {
      if (on) { h.r0 ??= h.r; h.r = Object.fromEntries(Object.keys(h.r).map(k => [k, 99])); } else if (h.r0) h.r = h.r0;
    }
  }

  erase() {
    if (this.armed < performance.now()) { this.armed = performance.now() + 3000; return; }
    for (const k of Object.keys(localStorage)) if (k.startsWith('hcvr_')) localStorage.removeItem(k);
    location.reload();
  }

  get items() { return [...this.core, ...this.app.debug.items]; }
  get tabs() { return [...new Set([...this.items.map(i => i.group ?? 'Tuning'), 'Stats', 'Perf'])]; }

  value(it) {
    const v = it.get?.();
    return typeof v === 'number' ? +v.toFixed(3) : v ?? '';
  }

  act(it, step = 1) {
    if (it.kind === 'toggle') it.set(!it.get());
    else if (it.kind === 'pick') { const o = it.options, i = o.indexOf(it.get()); it.set(o[(i + step + o.length) % o.length]); }
    else if (it.kind === 'slider') { const s = it.step ?? (it.max - it.min) / 20; it.set(Math.min(it.max, Math.max(it.min, +(it.get() + s * step).toFixed(4)))); }
    else it.run?.();
    this.refresh();
  }

  stats() {
    const app = this.app, r = app.renderer.info, last = this.perf.last, M = this.match?.M, ms = this.ms, q = app.quality;
    return [
      `FPS ${this.fps.toFixed(0)}   frame ${(1000 / (this.fps || 1)).toFixed(1)} ms`,
      `draws ${last.draws}   triangles ${(last.triangles / 1000).toFixed(0)} k`,
      `textures ${(textureBytes(app.scene, [app.stage.post.feed.texture, app.stage.post.back.texture]) / 1048576).toFixed(0)} MB   geometries ${r.memory.geometries}   programs ${r.programs?.length}`,
      ...Object.entries(ms).map(([k, v]) => `cpu ${k}: ${v.toFixed(2)} ms`),
      `resolution ${q.scale.toFixed(2)}   foveation ${q.fov.toFixed(1)}   ${app.session ? (app.session.frameRate || HZ) + ' Hz' : 'desktop'}   tier ${q.tier}`,
      M ? `${app.modeName}: ${M.phase}  Q${M.q} ${Math.ceil(M.clock)} s   ${M.score[0]}-${M.score[1]}` : app.modeName,
      app.gpu.slice(0, 60),
    ];
  }

  // the record so far: scenes across, measures down
  table() {
    const { scenes } = this.perf.report(), names = Object.keys(scenes), row = (label, f) => [label, ...names.map(n => f(scenes[n], n))];
    return [
      row('ms', (s, n) => SHORT[n] ?? n),
      ...['p50', 'p95', 'p99'].map(k => row(`frame ${k}`, s => s.frameMs[k].toFixed(1))),
      row('late %', s => (s.late / s.frames * 100).toFixed(1)), row('Hz', s => s.hz), row('scale', s => s.scale.mean.toFixed(2)),
      row('draws', s => s.draws.mean), row('triangles k', s => Math.round(s.triangles.mean / 1000)),
      row('script p95', s => s.scriptMs.p95.toFixed(1)),
      ...['mean', ...PARTS, 'other'].map(k => row(k === 'mean' ? 'script mean' : `· ${k}`, s => s.scriptMs[k].toFixed(k === 'mean' ? 1 : 2))),
      row('seconds', s => Math.round(s.seconds)),
    ];
  }

  saveLog() {
    this.note = this.perf.file() ? 'Saved. Also on the page after you leave VR.' : 'Nothing recorded yet.';
    this.refresh();
  }

  clearLog() { this.perf.clear(); this.note = 'Cleared.'; this.refresh(); }

  toggle() {
    this.open = !this.open;
    if (this.el) this.el.hidden = true;
    if (this.panel) { this.panel.visible = false; for (const c of this.rays) c.visible = false; }
    if (this.open) { this.ms = this.perf.read(); this.refresh(); }
  }

  refresh() {
    if (!this.open) return;
    if (this.app.session) this.paintWorld(); else this.paintDom();
  }

  frame(dt, real) {
    this.n++; this.t += real;
    if (this.t < .25) return;
    this.fps = this.n / this.t; this.ms = this.perf.read(); this.t = this.n = 0;
    if (!this.open) return;
    if (this.app.session) this.paintWorld();
    else if (this.tab === 'Stats' && this.pre) this.pre.textContent = this.stats().join('\n');
  }

  // ---------------------------------------------------------------- desktop
  paintDom() {
    if (!this.el) {
      this.el = document.createElement('div');
      this.el.style.cssText = 'position:fixed;z-index:20;top:12px;right:12px;width:360px;max-height:calc(100% - 24px);overflow:auto;padding:12px;border-radius:14px;background:#0a0d17f2;border:1px solid #ffffff2a;color:#f6f0e4;font:500 14px/1.4 system-ui,sans-serif';
      document.body.append(this.el);
    }
    const el = this.el;
    el.hidden = false; el.textContent = ''; this.pre = null;
    el.style.width = this.tab === 'Perf' ? 'min(660px,calc(100% - 48px))' : '360px';
    const make = (tag, parent, props = {}, css = '') => { const e = Object.assign(document.createElement(tag), props); e.style.cssText = css; parent.append(e); return e; };
    const btn = 'font:inherit;color:#fff;background:#1d2333;border:1px solid #ffffff22;border-radius:8px;padding:6px 10px;cursor:pointer';
    const bar = make('div', el, {}, 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px');
    for (const t of this.tabs) make('button', bar, { textContent: t, onclick: () => { this.tab = t; this.paintDom(); } }, btn + (t === this.tab ? ';background:#e9521c' : ''));
    if (this.tab === 'Stats') { this.pre = make('pre', el, { textContent: this.stats().join('\n') }, 'margin:0;white-space:pre-wrap;font:13px/1.5 ui-monospace,monospace'); return; }
    if (this.tab === 'Perf') {
      make('pre', el, { textContent: this.table().map(r => r.map((v, i) => i ? String(v).padStart(8) : String(v).padEnd(13)).join('')).join('\n') }, 'margin:0 0 8px;overflow:auto;font:12px/1.5 ui-monospace,monospace');
      make('button', el, { textContent: 'Save log', onclick: () => this.saveLog() }, btn + ';background:#e9521c;margin-right:8px');
      make('button', el, { textContent: 'Reset', onclick: () => this.clearLog() }, btn);
      make('span', el, { textContent: this.note }, 'margin-left:10px;color:#7dff8a');
      return;
    }
    for (const it of this.items.filter(i => (i.group ?? 'Tuning') === this.tab)) {
      const row = make('label', el, {}, 'display:flex;align-items:center;gap:8px;justify-content:space-between;margin:4px 0');
      if (it.kind === 'button' || !it.kind) { make('button', row, { textContent: it.label, onclick: e => { e.preventDefault(); this.act(it); } }, btn + ';flex:1;text-align:left'); continue; }
      make('span', row, { textContent: it.label });
      if (it.kind === 'toggle') make('input', row, { type: 'checkbox', checked: !!it.get(), onchange: () => this.act(it) });
      else if (it.kind === 'pick') {
        const s = make('select', row, { onchange: e => { it.set(it.options[e.target.selectedIndex]); this.refresh(); } }, btn);
        for (const o of it.options) make('option', s, { textContent: o, selected: o === it.get() });
      } else {
        const out = make('b', row, { textContent: this.value(it) }, 'margin-left:auto;min-width:48px;text-align:right');
        make('input', row, { type: 'range', min: it.min, max: it.max, step: it.step ?? (it.max - it.min) / 100, value: it.get(), oninput: e => { it.set(+e.target.value); out.textContent = this.value(it); } }, 'width:130px');
      }
    }
  }

  // ---------------------------------------------------------------- headset
  build() {
    const app = this.app, c = document.createElement('canvas');
    c.width = PW; c.height = PH;
    this.g = c.getContext('2d');
    this.tex = new THREE.CanvasTexture(c); this.tex.colorSpace = THREE.SRGBColorSpace;
    this.panel = new THREE.Mesh(new THREE.PlaneGeometry(.72, .9), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, depthTest: false, toneMapped: false }));
    this.panel.renderOrder = 999; this.panel.visible = false;
    app.rig.add(this.panel);
    const ray = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1.6)]);
    this.caster = new THREE.Raycaster();
    this.rays = [0, 1].map(i => {
      const ctl = app.renderer.xr.getController(i), line = new THREE.Line(ray, new THREE.LineBasicMaterial({ color: 0xffb01e, toneMapped: false }));
      ctl.add(line);
      ctl.addEventListener('select', () => this.click(ctl));
      return line;
    });
  }

  // in front of wherever you are looking when it opens, then it stays put
  place() {
    const cam = this.app.camera, yaw = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ').y;
    this.panel.position.set(cam.position.x - Math.sin(yaw), cam.position.y - .18, cam.position.z - Math.cos(yaw));
    this.panel.rotation.set(0, yaw, 0);
  }

  click(ctl) {
    if (!this.open || !this.panel?.visible) return;
    const origin = new THREE.Vector3().setFromMatrixPosition(ctl.matrixWorld);
    const dir = new THREE.Vector3(0, 0, -1).transformDirection(ctl.matrixWorld);
    this.caster.set(origin, dir);
    const hit = this.caster.intersectObject(this.panel)[0];
    if (!hit) return;
    const x = hit.uv.x * PW, y = (1 - hit.uv.y) * PH;
    this.hits.find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h)?.fn();
  }

  paintWorld() {
    if (!this.panel) this.build();
    if (!this.panel.visible) this.place();
    this.panel.visible = true; for (const l of this.rays) l.visible = true;
    const g = this.g, hits = this.hits = [];
    const box = (x, y, w, h, fill, r = 14) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    const text = (s, x, y, size = 34, color = '#f6f0e4', align = 'left') => { g.font = `600 ${size}px "Barlow Condensed", sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    const key = (x, y, w, h, label, fn, fill = '#1d2333', align = 'center') => { box(x, y, w, h, fill); text(label, align === 'left' ? x + 20 : x + w / 2, y + h / 2, 32, '#fff', align); hits.push({ x, y, w, h, fn }); };
    g.clearRect(0, 0, PW, PH);
    box(0, 0, PW, PH, 'rgba(8,11,20,.95)', 36);
    text('DEBUG', 36, 58, 56, '#ffb01e');
    key(PW - 150, 28, 120, 64, 'Close', () => this.toggle(), '#59220f');
    const tabs = this.tabs, tw = (PW - 60) / tabs.length;
    tabs.forEach((t, i) => key(30 + i * tw, 118, tw - 10, 70, t, () => { this.tab = t; this.page = 0; this.refresh(); }, t === this.tab ? '#e9521c' : '#1d2333'));
    if (this.tab === 'Stats') this.stats().forEach((s, i) => text(s, 40, TOP + 20 + i * 52, 34));
    else if (this.tab === 'Perf') {
      const rows = this.table(), w = (PW - 280) / Math.max(1, rows[0].length - 1);
      rows.forEach((row, r) => row.forEach((v, c) => text(String(v), c ? 250 + c * w : 36, TOP + 14 + r * 42, 30, !r ? '#ffb01e' : '#f6f0e4', c ? 'right' : 'left')));
      key(30, PH - 92, 260, 64, 'Save log', () => this.saveLog(), '#e9521c');
      key(310, PH - 92, 180, 64, 'Reset', () => this.clearLog());
      text(this.note, 512, PH - 60, 28, '#7dff8a');
    } else {
      const list = this.items.filter(i => (i.group ?? 'Tuning') === this.tab), pages = Math.ceil(list.length / FIT) || 1;
      this.page %= pages;
      list.slice(this.page * FIT, (this.page + 1) * FIT).forEach((it, i) => {
        const y = TOP + i * ROW, h = ROW - 8;
        if (it.kind === 'slider') {
          box(30, y, PW - 60, h, '#131826'); text(it.label, 50, y + h / 2);
          key(PW - 370, y, 90, h, '−', () => this.act(it, -1)); text(String(this.value(it)), PW - 205, y + h / 2, 34, '#ffb01e', 'center'); key(PW - 130, y, 100, h, '+', () => this.act(it, 1));
        } else {
          key(30, y, PW - 60, h, it.label, () => this.act(it), '#1d2333', 'left');
          if (it.kind === 'toggle') text(it.get() ? 'ON' : 'OFF', PW - 60, y + h / 2, 34, it.get() ? '#7dff8a' : '#8b93a7', 'right');
          if (it.kind === 'pick') text(String(this.value(it)), PW - 60, y + h / 2, 34, '#ffb01e', 'right');
        }
      });
      if (pages > 1) key(PW / 2 - 120, PH - 92, 240, 64, `More ${this.page + 1}/${pages}`, () => { this.page++; this.refresh(); });
    }
    this.tex.needsUpdate = true;
  }
}
