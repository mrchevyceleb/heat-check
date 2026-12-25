import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const files = new Set(execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0').filter(file => file && lstatSync(file, { throwIfNoEntry: false })?.isFile()));
let findings = 0;
function flag(file, message) {
  console.error(file + ': ' + message);
  findings++;
}

// Report locations only. Never echo the matching text into CI logs.
const secrets = [
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /\b(?:gh[pousr]_\w{30,}|github_pat_\w{40,}|AKIA[A-Z0-9]{16}|AIza[\w-]{35}|xox[baprs]-[\w-]{20,}|sk[_-][\w-]{20,})/,
  /\b(?:\w*_)?(?:api[_-]?key|secret|password|access_token|auth_token)["']?\s*[:=]\s*["'][\w+./=-]{12,}["']/i,
];
for (const file of files) {
  if (/(^|\/)\.env(?:\.|$)/.test(file) && !/\.(example|sample|template)$/.test(file)) {
    flag(file, 'remove tracked environment file');
    continue;
  }
  if (/(^|\/)(node_modules|_tmp|_dl|\.scratch)\//.test(file)) {
    flag(file, 'remove local build or scratch files');
  }
  if (file.startsWith('assets/pack/')) continue; // Checked byte for byte below.
  const data = readFileSync(file);
  if (data.includes(0)) continue;
  const lines = data.toString().replace(/\n$/, '').split('\n');
  const hit = lines.findIndex(line => secrets.some(pattern => pattern.test(line)));
  if (hit !== -1) flag(file + ':' + (hit + 1), 'possible secret');
  // Heat Check uses dense source, so count bytes as well as lines.
  if (file !== 'game.js' && /\.(?:[cm]?js|ts|css|py)$/.test(file) &&
      (data.length > 65536 || lines.length > 500)) {
    flag(file, 'split this source file (limit 64 KiB or 500 lines)');
  }
}

const map = 'docs/FEATURE-MAP.md';
const linked = new Set();
if (!files.has(map)) {
  flag(map, 'missing feature map');
} else {
  for (const [, href] of readFileSync(map, 'utf8').matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(?:https?:|mailto:|#)/i.test(href)) continue;
    const target = posix.join('docs', href.split(/[?#]/)[0]);
    if (!files.has(target)) flag(map, 'broken link to ' + target);
    linked.add(target);
  }
  for (const file of files) {
    if (file.startsWith('src/') && file.endsWith('.js') && !linked.has(file)) {
      flag(map, 'add a link to ' + file);
    }
  }
}

// Mirror tools/pack.mjs without executing or rewriting any of the offline scripts.
const packs = new Set([...files].filter(file => file.startsWith('assets/pack/')));
for (const file of files) {
  if (!/^assets\/(audio|models|tex)\//.test(file)) continue;
  const key = file.slice('assets/'.length).replace(/\W/g, '_');
  const pack = 'assets/pack/' + key + '.js';
  const expected = `(window.__PACK=window.__PACK||{}).${key}="${readFileSync(file, 'base64')}"`;
  if (!packs.delete(pack) || readFileSync(pack, 'utf8') !== expected) {
    flag(pack, 'missing or stale offline copy of ' + file + ' (run npm run pack)');
  }
}
for (const pack of packs) flag(pack, 'orphaned offline copy (run npm run pack)');

for (const [doc, maxWords] of [['AGENTS.md', 500], ['CLAUDE.md', 50]]) {
  if (!existsSync(doc)) continue;
  const words = readFileSync(doc, 'utf8').trim().split(/\s+/).filter(Boolean).length;
  if (words > maxWords) flag(doc, `rule-file-bloat: ${words} words (limit: ${maxWords}). Move deep reference into docs/.`);
}
console.log('Slop Guard: ' + findings + ' findings');
if (findings) process.exitCode = 1;
