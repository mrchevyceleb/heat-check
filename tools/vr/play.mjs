// node tools/vr/play.mjs tools/vr/scenes/<scene>.mjs [--w 1280] [--h 720] [--out _tmp/out] [--cap 90] [--angle d3d11|vulkan|gl] [key=value …]
// Opens headless Chrome on this machine's GPU with a Quest 3 emulator (iwer) available, runs the scene, prints console errors.
// A scene is `export default async ({ page, go, shot, film, sleep, log, xr, args, base }) => {}`.
import puppeteer from 'puppeteer-core';
import http from 'node:http'; import net from 'node:net'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';

const argv = process.argv.slice(2);
if (argv.includes('--quest')) {
  const { runOnQuest } = await import('./quest.mjs');
  await runOnQuest(argv);
}
const scene = argv.shift(), opt = { w: 1280, h: 720, out: '_tmp/out', cap: 90 }, args = {};
for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = argv[++i]; else { const [k, ...v] = argv[i].split('='); args[k] = v.join('='); } }
mkdirSync(opt.out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)), log = (...a) => console.log(...a);

// Local GPU queue so concurrent headless Chrome runs do not fight over one GPU. Two scenes run at once when both `export const share = true`
// (pictures and click-throughs); anything that measures time leaves it out and gets both places.
const t0 = Date.now(), { default: play, share } = await import(pathToFileURL(path.resolve(scene)));
const hold = port => new Promise(r => { const s = net.createServer(); s.once('error', () => r(null)); s.listen(port, '127.0.0.1', () => r(s)); });
const wait = async (...ports) => { for (;;) { for (const p of ports) { const s = await hold(p); if (s) return s; } if (Date.now() - t0 > 9e5) { console.error('GPU queue timeout'); process.exit(3); } await sleep(400); } };
const gate = await wait(47813), slots = share ? [await wait(47811, 47812)] : [await wait(47811), await wait(47812)]; gate.close();   // the gate keeps a waiting timing run from being overtaken
if (Date.now() - t0 > 2000) log(`[play] waited ${((Date.now() - t0) / 1000).toFixed(0)} s in the queue`);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };
const server = http.createServer((q, s) => {
  const f = path.join(process.cwd(), decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (q.url === '/favicon.ico') { s.writeHead(204); return s.end(); }
  if (!f.startsWith(process.cwd()) || !existsSync(f) || statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': MIME[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); createReadStream(f).pipe(s);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://localhost:${server.address().port}/`;
const CHROME = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(existsSync);
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true, defaultViewport: { width: +opt.w, height: +opt.h },
  args: ['--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', `--use-angle=${opt.angle ?? 'd3d11'}`, '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--force-webxr-runtime=no-vr-runtime', '--js-flags=--expose-gc'],
});
let bad = 0, code = 0; const known = [];                   // expects(/…/): an error this scene provokes on purpose
const timer = setTimeout(async () => { console.error(`[play] cap ${opt.cap}s reached`); await browser.close(); process.exit(4); }, opt.cap * 1000);
try {
  // On Windows the GPU process restarts just after launch and takes the first WebGL context with it, so wait for one that lives.
  const warm = await browser.newPage();
  while (await warm.evaluate(async () => { const g = document.createElement('canvas').getContext('webgl2'); await new Promise(r => setTimeout(r, 300)); return !g || g.isContextLost(); })) await sleep(200);
  await warm.close();
  const page = await browser.newPage();
  // Headless Chrome on Windows really grabs the OS pointer, so these are stubbed before any page code runs.
  await page.evaluateOnNewDocument(() => {
    Element.prototype.requestPointerLock = async () => {}; Document.prototype.exitPointerLock = () => {}; Element.prototype.requestFullscreen = async () => {};
    if (navigator.keyboard) navigator.keyboard.lock = async () => {};
  });
  page.on('pageerror', e => { bad++; console.error('[pageerror]', (e.stack ?? e.message ?? String(e)).slice(0, 900)); });
  page.on('console', m => { if (['error', 'warn'].includes(m.type())) { if (m.type() === 'error' && !known.some(re => re.test(m.text()))) bad++; console.error(`[${m.type()}]`, m.text().slice(0, 500)); } });
  // xr(): call before go(). Installs a Quest 3 emulator as navigator.xr; window.XRD is the iwer XRDevice (headset, controllers, hands).
  const xr = async (o = {}) => {
    await page.evaluateOnNewDocument(readFileSync('node_modules/iwer/build/iwer.min.js', 'utf8'));
    await page.evaluateOnNewDocument(o => {
      const d = new IWER.XRDevice(IWER.metaQuest3, { stereoEnabled: !!o.stereo }); d.installRuntime({ forceInstall: true }); d.position?.set?.(0, o.eye ?? 1.7, 0); window.XRD = d;
      // both eyes see as wide as a real Quest 3 (108 deg across, not the emulator's 83), so counts are honest; narrow=1 goes back
      let fovy; if (!o.narrow) Object.defineProperty(d, 'fovy', { get: () => fovy ?? (d.stereoEnabled ? 2 * Math.atan(1.548) : Math.PI / 2), set: v => { fovy = v; } }); }, { narrow: args.narrow, ...o });
    if (o.layers) await page.evaluateOnNewDocument(readFileSync('tools/vr/quest-layers.js', 'utf8'));
  };
  const go = (u, o) => page.goto(base + u, { waitUntil: 'load', timeout: 60000, ...o });
  const shot = async (name, o = {}) => { const f = path.join(opt.out, `${name}.${o.type ?? 'png'}`); await page.screenshot({ path: f, ...(o.type === 'jpeg' ? { quality: 85 } : {}), ...o }); log(`[shot] ${f}`); return f; };
  // film(name, n, step, cols, w): n frames into one contact sheet, calling step(i) before each frame.
  const film = async (name, n, step, cols = 4, w = 480) => {
    const fr = []; for (let i = 0; i < n; i++) { await step?.(i); fr.push(await page.screenshot({ type: 'jpeg', quality: 80, encoding: 'base64' })); }
    const p = await browser.newPage(), h = Math.round(w * opt.h / opt.w);
    const url = await p.evaluate(async (fr, cols, w, h) => {
      const c = document.createElement('canvas'); c.width = cols * w; c.height = Math.ceil(fr.length / cols) * h; const x = c.getContext('2d'); x.font = 'bold 16px sans-serif'; x.fillStyle = '#ff0';
      for (let i = 0; i < fr.length; i++) { const m = new Image(); m.src = 'data:image/jpeg;base64,' + fr[i]; await m.decode(); const X = i % cols * w, Y = Math.floor(i / cols) * h; x.drawImage(m, X, Y, w, h); x.fillText(i, X + 6, Y + 18); }
      return c.toDataURL('image/jpeg', .85);
    }, fr, cols, w, h); await p.close();
    const f = path.join(opt.out, `${name}.jpg`); writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); log(`[film] ${f}`); return f;
  };
  await play({ page, browser, go, shot, film, sleep, log, xr, args, base, expects: re => known.push(re) });
} catch (e) { console.error('[scene]', e.stack ?? e); code = 1; }
clearTimeout(timer); await browser.close(); server.close(); for (const s of slots) s.close();
console.log(`[play] ${path.basename(scene)} ${code ? 'FAILED' : 'done'}, page errors: ${bad}, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(code || (bad ? 1 : 0));
