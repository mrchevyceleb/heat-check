// Drive and playtest VR scenes directly on a USB-connected Meta Quest (real Snapdragon/Adreno GPU + Oculus Browser).
//
// Usage:
//   node tools/vr/quest.mjs [scene.mjs] [--native] [--dist] [--url <url>] [--serial <id>] [--out _tmp/quest] [--cap 120] [key=value ...]
//
// Modes:
//   Default (IWER on Quest): runs any tools/vr/scenes/*.mjs scene inside real Oculus Browser on the Quest's Adreno GPU
//     via `adb reverse` (zero deploy, zero Guardian prompt, full 6DOF head/controller/hand control + crisp screenshots).
//   --native: enters a genuine native Quest `immersive-vr` WebXR session (real XRWebGLBinding layers & compositor),
//     exposing an XRD-compatible autopilot shim backed by `VR.tracker.pilot` plus offscreen Adreno GPU screenshots.
//     Note: native `immersive-vr` needs an origin that already has WebXR permission (e.g. `--url https://...` or
//     granting `http://localhost:8765` once in the headset).
import puppeteer from 'puppeteer-core';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';

const QUEST_RE = /Quest|eureka|hollywood|panther|seacliff|monterey/i;
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm',
  '.ktx2': 'application/octet-stream', '.bin': 'application/octet-stream', '.ttf': 'font/ttf', '.woff2': 'font/woff2',
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(...a);
const adbRaw = (...a) => execFileSync('adb', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

export function findQuest(preferred) {
  const out = adbRaw('devices', '-l');
  const rows = out.split(/\r?\n/).slice(1).map(l => l.trim()).filter(Boolean).map(l => {
    const [serial, state, ...rest] = l.split(/\s+/);
    return { serial, state, info: rest.join(' ') };
  });
  if (preferred) {
    const hit = rows.find(r => r.serial === preferred && r.state === 'device');
    if (!hit) throw new Error(`Quest serial "${preferred}" not found/authorized. Connected:\n${out}`);
    return hit;
  }
  const quest = rows.find(r => r.state === 'device' && QUEST_RE.test(r.info));
  if (!quest) throw new Error(`No USB-connected Meta Quest found via adb. Connected:\n${out}`);
  return quest;
}

function freePort(preferred = 0) {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', () => preferred ? freePort(0).then(resolve, reject) : reject(new Error('no free port')));
    s.listen(preferred, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
}

// XRD-compatible autopilot shim injected in --native mode so scenes written for play.mjs/XRD
// can drive `VR.tracker.pilot` directly inside a real native Quest `immersive-vr` session.
const NATIVE_PILOT_SHIM = () => {
  const vec = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; } });
  const quat = (x = 0, y = 0, z = 0, w = 1) => ({ x, y, z, w, set(a, b, c, d) { this.x = a; this.y = b; this.z = c; this.w = d; return this; } });
  const mkHand = (x) => {
    const btn = { trigger: 0, squeeze: 0, thumbstick: 0, 'a-button': 0, 'b-button': 0, 'x-button': 0, 'y-button': 0 };
    const axes = { x: 0, y: 0 };
    return {
      on: true,
      position: vec(x, 1.15, -0.35),
      quaternion: quat(0, 0, 0, 1),
      btn, axes,
      updateButtonValue(id, v) { btn[id] = +v || 0; },
      updateAxes(id, x_, y_) { axes.x = +x_ || 0; axes.y = +y_ || 0; },
    };
  };
  const d = {
    native: true,
    position: vec(0, 1.7, 0),
    quaternion: quat(0, 0, 0, 1),
    controllers: { left: mkHand(-0.22), right: mkHand(0.22) },
    attach(app = window.VR) {
      if (!app?.tracker) return false;
      app.tracker.pilot = () => ({
        head: { p: [d.position.x, d.position.y, d.position.z], q: [d.quaternion.x, d.quaternion.y, d.quaternion.z, d.quaternion.w] },
        hands: [d.controllers.left, d.controllers.right].map((c, i) => ({
          on: c.on,
          p: [c.position.x, c.position.y, c.position.z],
          q: [c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w],
          trig: c.btn.trigger,
          grip: c.btn.squeeze,
          stick: c.btn.thumbstick > 0.5,
          a: (i ? c.btn['a-button'] : c.btn['x-button']) > 0.5,
          b: (i ? c.btn['b-button'] : c.btn['y-button']) > 0.5,
          sx: c.axes.x,
          sy: c.axes.y,
        })),
      });
      return true;
    },
    detach(app = window.VR) { if (app?.tracker) app.tracker.pilot = null; },
  };
  window.XRD = d;
};

// Captures a crisp 960x540 JPEG directly off the real Quest Adreno GPU while a native `immersive-vr` session is presenting.
async function captureNativeGPU(page, filePath) {
  const b64 = await page.evaluate(() => {
    const app = window.VR, st = app?.stage, r = st?.r;
    if (!r || !st?.post?.feed) return null;
    const W = 960, H = 540, RT = st.post.feed.constructor;
    const rt = window._qCapRT ??= new RT(W, H);
    const cam = window._qCapCam ??= app.camera.clone();
    cam.fov = 78; cam.aspect = W / H; cam.near = 0.05; cam.far = 120; cam.updateProjectionMatrix();
    const head = app.tracker?.head;
    if (head && head.stand) {
      cam.position.copy(head.p);
      cam.quaternion.copy(head.q);
    } else {
      app.camera.getWorldPosition(cam.position);
      app.camera.getWorldQuaternion(cam.quaternion);
    }
    cam.updateMatrixWorld(true);
    const wasXR = r.xr.enabled, wasRT = r.getRenderTarget();
    r.xr.enabled = false;
    r.setRenderTarget(rt);
    r.render(st.scene, cam);
    const buf = window._qCapBuf ??= new Uint8Array(W * H * 4);
    r.readRenderTargetPixels(rt, 0, 0, W, H, buf);
    r.setRenderTarget(wasRT);
    r.xr.enabled = wasXR;
    const c = window._qCapCanvas ??= Object.assign(document.createElement('canvas'), { width: W, height: H });
    const ctx = c.getContext('2d'), img = ctx.createImageData(W, H), out = img.data;
    for (let y = 0; y < H; y++) {
      const src = (H - 1 - y) * W * 4, dst = y * W * 4;
      out.set(buf.subarray(src, src + W * 4), dst);
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  });
  if (!b64) return false;
  writeFileSync(filePath, Buffer.from(b64, 'base64'));
  return true;
}

export async function runOnQuest(argv = process.argv.slice(2)) {
  let scene = 'tools/vr/scenes/quest-playtest.mjs';
  const opt = { out: '_tmp/quest', cap: 150, port: 8765, native: false, dist: false, url: '', serial: '' }, args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--native') opt.native = true;
    else if (a === '--dist') opt.dist = true;
    else if (a === '--quest') continue;
    else if (a.startsWith('--')) opt[a.slice(2)] = argv[++i];
    else if (a.includes('=')) { const [k, ...v] = a.split('='); args[k] = v.join('='); }
    else scene = a;
  }
  mkdirSync(opt.out, { recursive: true });
  const t0 = Date.now();
  const quest = findQuest(opt.serial);
  const adb = (...a) => adbRaw('-s', quest.serial, ...a);
  log(`[quest] connected: ${quest.serial} (${quest.info}) | mode: ${opt.native ? 'native-xr + pilot' : 'quest-browser + iwer'}`);

  const { default: play } = await import(pathToFileURL(path.resolve(scene)));
  const cdpPort = await freePort(9229);
  const rootDir = opt.dist ? path.resolve('dist-vr') : process.cwd();
  let server = null, httpPort = 0;

  if (!opt.url) {
    httpPort = await freePort(+opt.port || 8765);
    server = http.createServer((q, s) => {
      const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
      if (p === '/favicon.ico') { s.writeHead(204); return s.end(); }
      const rel = p === '/' ? (opt.dist ? 'index.html' : 'vr.html') : p.slice(1);
      const f = path.join(rootDir, rel);
      if (!f.startsWith(rootDir) || !existsSync(f) || statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
      s.writeHead(200, { 'content-type': MIME[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      createReadStream(f).pipe(s);
    });
    await new Promise(r => server.listen(httpPort, '127.0.0.1', r));
  }
  const base = opt.url ? (opt.url.endsWith('/') ? opt.url : opt.url + '/') : `http://localhost:${httpPort}/`;

  let browser = null, page = null, bad = 0, code = 0, cleaned = false;
  const known = [];
  const cleanup = async () => {
    if (cleaned) return;
    cleaned = true;
    try { if (page) { await page.evaluate(() => { window.XRD?.detach?.(); return window.VR?.session?.end?.(); }).catch(() => {}); await page.close().catch(() => {}); } } catch {}
    try { browser?.disconnect(); } catch {}
    try { server?.close(); } catch {}
    try { adb('shell', 'am', 'broadcast', '-a', 'com.oculus.vrpowermanager.prox_open'); } catch {}
    try { adb('forward', '--remove', `tcp:${cdpPort}`); } catch {}
    if (httpPort) try { adb('reverse', '--remove', `tcp:${httpPort}`); } catch {}
  };
  const onSig = () => { cleanup().finally(() => process.exit(130)); };
  process.once('SIGINT', onSig);
  process.once('SIGTERM', onSig);
  const timer = setTimeout(async () => {
    console.error(`[quest] cap ${opt.cap}s reached`);
    await cleanup();
    process.exit(4);
  }, +opt.cap * 1000);

  try {
    // 1) Wake headset on desk and bring Oculus Browser to foreground
    adb('shell', 'am', 'broadcast', '-a', 'com.oculus.vrpowermanager.prox_close');
    adb('shell', 'monkey', '-p', 'com.oculus.browser', '-c', 'android.intent.category.LAUNCHER', '1');
    if (httpPort) adb('reverse', `tcp:${httpPort}`, `tcp:${httpPort}`);

    // Wait for @chrome_devtools_remote socket on Quest Browser
    let sockReady = false;
    for (let i = 0; i < 20; i++) {
      if (adb('shell', 'cat', '/proc/net/unix').includes('chrome_devtools_remote')) { sockReady = true; break; }
      await sleep(400);
    }
    if (!sockReady) throw new Error('Oculus Browser @chrome_devtools_remote socket not available');
    adb('forward', `tcp:${cdpPort}`, 'localabstract:chrome_devtools_remote');
    await sleep(600);

    // Clear logcat marker so we only inspect crashes from this run
    try { adb('logcat', '-c'); } catch {}

    browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${cdpPort}`, defaultViewport: null });
    page = await browser.newPage();
    await page.bringToFront();
    const origVp = page.viewport.bind(page);
    let cachedVp = { width: 1280, height: 720 };
    page.viewport = () => origVp() || cachedVp;
    if (opt.native) {
      // Native Quest `immersive-vr` pauses window.requestAnimationFrame, so default waitForFunction polling to timers.
      const origWait = page.waitForFunction.bind(page);
      page.waitForFunction = (fn, o = {}, ...rest) => origWait(fn, { polling: 100, ...o }, ...rest);
    }

    page.on('pageerror', e => { bad++; console.error('[quest-pageerror]', (e.stack ?? e.message ?? String(e)).slice(0, 900)); });
    page.on('console', m => {
      if (['error', 'warn'].includes(m.type())) {
        if (m.type() === 'error' && !known.some(re => re.test(m.text()))) bad++;
        console.error(`[quest-${m.type()}]`, m.text().slice(0, 500));
      }
    });

    const xr = async (o = {}) => {
      if (opt.native) {
        await page.evaluateOnNewDocument(NATIVE_PILOT_SHIM);
        return;
      }
      await page.evaluateOnNewDocument(readFileSync('node_modules/iwer/build/iwer.min.js', 'utf8'));
      await page.evaluateOnNewDocument(o => {
        const d = new IWER.XRDevice(IWER.metaQuest3, { stereoEnabled: !!o.stereo });
        d.installRuntime({ forceInstall: true });
        d.position?.set?.(0, o.eye ?? 1.7, 0);
        window.XRD = d;
        let fovy;
        if (!o.narrow) Object.defineProperty(d, 'fovy', { get: () => fovy ?? (d.stereoEnabled ? 2 * Math.atan(1.548) : Math.PI / 2), set: v => { fovy = v; } });
      }, { narrow: args.narrow, ...o });
      if (o.layers) await page.evaluateOnNewDocument(readFileSync('tools/vr/quest-layers.js', 'utf8'));
    };

    const go = async (u = '', o = {}) => {
      const target = /^https?:\/\//.test(u) ? u : opt.url ? opt.url : opt.dist && u.startsWith('vr.html') ? base + u.replace(/^vr\.html/, '') : base + u;
      const res = await page.goto(target, { waitUntil: 'load', timeout: 90000, ...o });
      cachedVp = await page.evaluate(() => ({ width: innerWidth || 1280, height: innerHeight || 720 })).catch(() => cachedVp);
      return res;
    };

    const shot = async (name, o = {}) => {
      const ext = opt.native ? 'jpeg' : (o.type ?? 'jpeg');
      const f = path.join(opt.out, `${name}.${ext}`);
      if (opt.native && await page.evaluate(() => !!window.VR?.renderer?.xr?.isPresenting)) {
        const ok = await captureNativeGPU(page, f);
        if (ok) { log(`[quest-shot:gpu] ${f}`); return f; }
      }
      await page.screenshot({ path: f, type: ext === 'png' ? 'png' : 'jpeg', ...(ext === 'png' ? {} : { quality: 85 }), ...o });
      log(`[quest-shot] ${f}`);
      return f;
    };

    const film = async (name, n, step, cols = 4, w = 480) => {
      const fr = [];
      for (let i = 0; i < n; i++) {
        await step?.(i);
        if (opt.native && await page.evaluate(() => !!window.VR?.renderer?.xr?.isPresenting)) {
          const tmp = path.join(opt.out, `_f${i}.jpeg`);
          await captureNativeGPU(page, tmp);
          fr.push(readFileSync(tmp).toString('base64'));
        } else {
          fr.push(await page.screenshot({ type: 'jpeg', quality: 80, encoding: 'base64' }));
        }
      }
      const b64 = await page.evaluate(async (fr, cols, w) => {
        const imgs = await Promise.all(fr.map(s => new Promise(res => { const m = new Image(); m.onload = () => res(m); m.src = 'data:image/jpeg;base64,' + s; })));
        const h = Math.round(w * (imgs[0].height / imgs[0].width));
        const c = document.createElement('canvas'); c.width = cols * w; c.height = Math.ceil(imgs.length / cols) * h;
        const x = c.getContext('2d'); x.font = 'bold 16px sans-serif'; x.fillStyle = '#ff0';
        imgs.forEach((m, i) => { const X = (i % cols) * w, Y = Math.floor(i / cols) * h; x.drawImage(m, X, Y, w, h); x.fillText(String(i), X + 6, Y + 18); });
        return c.toDataURL('image/jpeg', .85).split(',')[1];
      }, fr, cols, w);
      const f = path.join(opt.out, `${name}.jpg`);
      writeFileSync(f, Buffer.from(b64, 'base64'));
      log(`[quest-film] ${f}`);
      return f;
    };

    const perf = async () => page.evaluate(() => window.VR?.perf?.report?.() ?? null);

    await play({ page, browser, go, shot, film, sleep, log, xr, args, base, out: opt.out, perf, quest: { serial: quest.serial, native: opt.native, adb }, expects: re => known.push(re) });

    // Check logcat for browser crashes / fatal Adreno GPU faults during the run
    try {
      const lc = adb('logcat', '-d', '-s', 'AndroidRuntime:E', 'DEBUG:F', 'Adreno-GSL:E', 'chromium:E');
      const fatal = lc.split(/\r?\n/).filter(l => /FATAL EXCEPTION|SIGSEGV|SIGABRT|CONTEXT_LOST|OutOfMemory/i.test(l));
      if (fatal.length) { bad++; console.error('[quest-logcat-fatal]', fatal.slice(0, 6).join('\n')); }
    } catch {}
  } catch (e) {
    console.error('[quest-scene]', e.stack ?? e);
    code = 1;
  } finally {
    clearTimeout(timer);
    process.off('SIGINT', onSig);
    process.off('SIGTERM', onSig);
    await cleanup();
  }
  log(`[quest] ${path.basename(scene)} ${code ? 'FAILED' : 'done'}, page errors: ${bad}, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exit(code || (bad ? 1 : 0));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  runOnQuest();
}
