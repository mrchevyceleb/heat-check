// The shipped folder from a plain static server with cache headers, under a sub-path: what loads before the title, what a
// second visit costs, and that a tour of the game asks for nothing outside the folder.
// node tools/vr/build.mjs site && node tools/vr/play.mjs tools/vr/scenes/core-site.mjs --cap 240
import http from 'node:http'; import path from 'node:path'; import zlib from 'node:zlib';
import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

export const share = true;               // pictures and clicks only: may run beside another scene
export default async ({ page, shot, sleep, log, xr }) => {
  const ROOT = path.resolve('dist-vr'), SUB = '/games/heat/';
  const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
  const misses = [], asked = new Set();
  const server = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x'), rel = u.pathname.startsWith(SUB) ? decodeURIComponent(u.pathname.slice(SUB.length)) || 'index.html' : null;
    const f = rel != null && path.join(ROOT, rel);
    if (!f || !f.startsWith(ROOT + path.sep) || !existsSync(f) || statSync(f).isDirectory()) { misses.push(u.pathname); s.writeHead(404); return s.end(); }
    asked.add(rel);
    const st = statSync(f), etag = `"${st.size}-${st.mtimeMs | 0}"`;
    const h = { etag, 'cache-control': /^(c-.*|vr)\.js$/.test(rel) ? 'public, max-age=31536000, immutable' : 'no-cache' };
    if (q.headers['if-none-match'] === etag) { s.writeHead(304, h); return s.end(); }
    s.writeHead(200, { ...h, 'content-type': TYPE[path.extname(f)] ?? 'application/octet-stream', 'content-length': st.size });
    createReadStream(f).pipe(s);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://localhost:${server.address().port}${SUB}?log`;   // the link a tester gets: a save button, no debug menu

  const cdp = await page.createCDPSession();
  await cdp.send('Network.enable');
  let net;
  const reset = () => net = { n: 0, wire: 0, ids: new Set() };
  cdp.on('Network.requestWillBeSent', e => { if (e.request.url.startsWith('http')) { net.n++; net.ids.add(e.requestId); } });
  cdp.on('Network.loadingFinished', e => { if (net.ids.has(e.requestId)) net.wire += e.encodedDataLength; });
  const ready = async () => { await page.waitForFunction('window.READY === 1', { timeout: 90000 }); await sleep(1500); };
  const mb = b => (b / 1048576).toFixed(2);

  await xr({ stereo: false });
  reset(); await page.goto(url); await ready();
  const first = [...asked];
  first.button = await page.evaluate(() => document.getElementById('log').hidden ? 'hidden' : 'shown');
  let raw = 0, gz = 0;
  for (const f of first) { const b = readFileSync(path.join(ROOT, f)); raw += b.length; gz += zlib.gzipSync(b).length; }
  log('[to title]', `${net.n} requests, ${mb(net.wire)} MB on the wire uncompressed (${mb(raw)} MB of files; ${mb(gz)} MB if the host gzips)`);
  log('[biggest]', first.map(f => [statSync(path.join(ROOT, f)).size, f]).sort((a, b) => b[0] - a[0]).slice(0, 6).map(([n, f]) => `${f} ${mb(n)}`).join(', '));
  await shot('site-title');

  reset(); await page.reload(); await ready();
  log('[second visit]', `${net.n} requests, ${mb(net.wire)} MB on the wire`);

  await page.click('#enter');
  await page.waitForFunction('VR.session', { timeout: 15000 });
  await sleep(3000);
  const go = async (mode, opts, wait = 3000) => {
    const r = await page.evaluate(async (m, o) => { try { await VR.go(m, o); return 'ok'; } catch (e) { return `FAILED ${e.message}`; } }, mode, opts);
    await sleep(wait);
    log(`[tour] ${mode} ${opts?.rules?.court ?? ''} ${r} draws ${await page.evaluate(() => VR.renderer.info.render.calls)}`);
  };
  const courts = ['home', 'rec', 'foundry', 'boardwalk', 'blacktop', 'rooftop'];
  await page.evaluate(cs => { for (const c of cs) VR.save.data.rewards.owned[`courts:${c}`] = 1; }, courts);   // a new save has not earned them, and would play every one at home
  for (const court of courts) await go('match', { home: 0, away: 7, pick: { team: 0, index: 0 }, rules: { qmin: 3, court } });
  await go('practice', { drill: 'free' });
  await go('exhibition', {});
  await go('title', {}, 1500);
  // the tester's file: no button before a session has been played, one after it, and no debug menu in the way
  const button = () => page.evaluate(() => (document.getElementById('log').hidden ? 'hidden' : 'shown') + (VR.debug.panel ? ', debug menu OUT' : ''));
  const before = first.button, after = await page.evaluate(async () => { await VR.session.end(); await new Promise(r => setTimeout(r, 800)); }).then(button);
  log('[save button]', `first visit ${before}, after playing ${after};`, await page.evaluate(() => { const r = JSON.parse(VR.perf.text()); return `file has ${Object.keys(r.scenes).join('+')}, ${r.throws.length} throws`; }));
  if (before !== 'hidden' || after !== 'shown') throw new Error('save button');
  await page.click('#enter'); await page.waitForFunction('VR.session', { timeout: 15000 }); await sleep(1000);
  await page.evaluate(() => VR.toggleDebug());
  await sleep(1500);
  log('[debug menu]', await page.evaluate(() => VR.debug.panel?.open ? 'opened' : 'MISSING'));

  // every asset path written in the bundle points at something in the folder
  const code = readdirSync(ROOT).filter(f => f.endsWith('.js')).map(f => readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const named = [...new Set(code.match(/assets\/[\w./-]*/g))];
  // assets/pack/ is loadCore's file:// route, which a server never takes
  log('[paths named in the code]', named.length, 'missing:', named.filter(p => p !== 'assets/pack/' && !existsSync(path.join(ROOT, p))).join(' ') || 'none');
  const all = readdirSync(ROOT, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.relative(ROOT, path.join(e.parentPath, e.name)).replace(/\\/g, '/'));
  log('[not asked for in this tour]', all.filter(f => !asked.has(f)).join(' '));
  log('[404]', misses.length ? [...new Set(misses)].join(' ') : 'none');
  server.close();
};
