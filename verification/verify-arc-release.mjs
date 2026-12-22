/**
 * AEGIS runs an unedited ARC release. Checks the files in arc/ against the release's own
 * hashes, the FSRS-6 code inlined in index.html against the release's copy, and that every
 * version label names the same release.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const ROOT = process.env.APP_ROOT || join(import.meta.dirname, '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');
let pass = 0; const fails = [];
const ok = (n, c, d = '') => { if (c) pass++; else fails.push(n + (d ? `: ${d}` : '')); };

const release = JSON.parse(read('arc/RELEASE.json'));
const files = readdirSync(join(ROOT, 'arc'), { recursive: true, withFileTypes: true }).filter(e => e.isFile())
  .map(e => join(e.parentPath, e.name).slice(join(ROOT, 'arc').length + 1).replaceAll('\\', '/')).filter(f => !['RELEASE.json', 'README.md'].includes(f));
ok('the engine and scheduler are present', ['engine/arc-core.mjs', 'engine/arc-fsrs6.mjs'].every(f => files.includes(f)), files.join(', '));
let said = ''; try { execFileSync('node', [join(ROOT, 'arc/tools/release.mjs'), '--check', ...files], { encoding: 'utf8' }); } catch (e) { said = e.stdout || e.message; }
ok('every file in arc/ matches the release', said === '', said.trim());

const engine = await import(join(ROOT, 'arc/engine/arc-core.mjs'));
const labels = { engine: engine.SPEC_VERSION, 'modules/index.json': JSON.parse(read('modules/index.json')).spec_version, 'module schema': /\/(\d+\.\d+\.\d+)\//.exec(JSON.parse(read('arc/schema/arc-module.schema.json')).$id)?.[1] };
for (const [k, v] of Object.entries(labels)) ok(`${k} is ARC ${release.version}`, v === release.version, String(v));

const html = read('index.html'), from = html.indexOf('const FSRS_W='), to = html.indexOf('/* ---- one-time migration');
const theirs = /\/\* SLICE-BEGIN \*\/\n([\s\S]*?)\/\* SLICE-END \*\//.exec(read('arc/engine/arc-fsrs6.mjs'))?.[1].trim();
ok('the FSRS-6 code in index.html was found', from > 0 && to > from && theirs?.length > 3000);
ok('the FSRS-6 code in index.html is the release\'s, character for character', html.slice(from, to).trim() === theirs);

console.log(`\nARC release ${release.version}\n${'─'.repeat(52)}\n  ${pass} checks passed, ${fails.length} failed`);
if (fails.length) { fails.forEach(f => console.log('  ✗ ' + f)); process.exit(1); }
console.log('  PASS\n');
