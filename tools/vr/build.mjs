// node tools/vr/build.mjs flat|vr|site|lab:<name> …   Bundles entries. Labs are one-lane test pages: src/vr/labs/<name>.js -> _tmp/lab-<name>.js
// `site` is `vr` plus everything vr.html loads, as one folder (dist-vr/) that a static HTTPS host can serve from any path.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';

const t0 = Date.now(), names = process.argv.slice(2), OUT = 'dist-vr';
if (names.includes('site')) rmSync(OUT, { recursive: true, force: true });
await Promise.all(names.map(n => {
  const lab = n.startsWith('lab:') && n.slice(4), vr = n === 'vr' || n === 'site';
  return build({
    entryPoints: [lab ? `src/vr/labs/${lab}.js` : n === 'flat' ? 'src/main.js' : 'src/vr/main.js'],
    bundle: true, minify: !lab, sourcemap: lab ? 'inline' : false, target: 'es2022', logLevel: 'warning',
    ...(vr ? { format: 'esm', splitting: true, outdir: OUT, entryNames: 'vr', chunkNames: 'c-[hash]' } : { format: 'iife', define: { 'import.meta.url': 'location.href' }, outfile: lab ? `_tmp/lab-${lab}.js` : 'game.js' }),
  });
}));
if (names.includes('site')) pack();
console.log(`[build] ${names.join(' ')} ${Date.now() - t0} ms`);

function pack() {
  const read = f => readFileSync(f, 'utf8');
  // skip flat-game offline packs, sprite crowds, WebPs replaced by KTX2 in VR, and offline build masks
  cpSync('assets', `${OUT}/assets`, { recursive: true, filter: s => !/^assets[\\/](pack$|tex[\\/](crowd_|(skin_(dark|light|tan)|jersey_n|shorts_n)\.webp$)|vr[\\/]athlete[\\/]masks\.png$)|[\\/]\./.test(s) });

  // vr.js is the one script without a hash in its name, so the page asks for it by content
  const js = readdirSync(OUT).filter(f => f.endsWith('.js')).sort(), hash = createHash('sha1');
  for (const f of js) {
    const text = read(`${OUT}/${f}`);
    if (/["']\.\/vr\.js["']/.test(text)) throw new Error(`${f} imports vr.js, which would then load twice`);
    hash.update(text);
  }
  const src = `src="vr.js?v=${hash.digest('hex').slice(0, 10)}"`, html = read('vr.html').replace('src="dist-vr/vr.js"', src);
  if (!html.includes(src)) throw new Error('vr.html no longer loads dist-vr/vr.js');
  for (const f of ['index.html', 'vr.html']) writeFileSync(`${OUT}/${f}`, html);

  mkdirSync(`${OUT}/licenses`);
  cpSync('LICENSE', `${OUT}/LICENSE.txt`);
  const mit = read('node_modules/three/LICENSE');
  writeFileSync(`${OUT}/licenses/three.js.txt`, mit);
  writeFileSync(`${OUT}/licenses/meshoptimizer.txt`, mit.replace(/^Copyright.*$/m, 'Copyright (c) 2016-2026 Arseny Kapoulkine'));
  writeFileSync(`${OUT}/licenses/basis-universal.txt`, `assets/vr/arena/basis/: Basis Universal transcoder, (c) Binomial LLC.\n\n${read('tools/vr/apache-2.0.txt')}`);
  const credits = read('README.md').split('## Credits & Third-Party Assets')[1]?.split('\n## ')[0];
  if (!credits) throw new Error('README.md lost its credits section');
  writeFileSync(`${OUT}/CREDITS.txt`, `${credits.trim()}\n\nFonts: assets/fonts/OFL.txt. VR assets, file by file: assets/vr/SOURCES.md. Code: licenses/.\n`);

  const sizes = {};
  for (const e of readdirSync(OUT, { recursive: true, withFileTypes: true })) if (e.isFile()) {
    const f = `${e.parentPath}/${e.name}`.replace(/\\/g, '/'), parts = f.slice(OUT.length + 1).split('/');
    const key = parts[0] !== 'assets' ? 'code+page' : parts[1] === 'vr' ? `vr/${parts[2]}` : parts[1];
    const s = sizes[key] ??= [0, 0]; s[0] += statSync(f).size; s[1]++;
  }
  const all = Object.values(sizes).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]), mb = b => (b / 1048576).toFixed(2);
  console.log(`[site] ${OUT}/ ${mb(all[0])} MB in ${all[1]} files: ${Object.entries(sizes).sort((a, b) => b[1][0] - a[1][0]).map(([k, s]) => `${k} ${mb(s[0])}`).join(', ')}`);
}
