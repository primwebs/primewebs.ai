const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const ignored = new Set(['.git', 'node_modules', '.vercel']);
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(full);
  }
}
walk(root);
for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  process.stdout.write('✓ ' + path.relative(root, file) + '\\n');
}

const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const index = read('index.html');
const app = read('app.js');
const styles = read('styles.css');
const searchPage = read('search.html');
const searchScript = read('search.js');
const checks = [
  ['PrimeWebs Travel is the active homepage', /PrimeWebs Travel/.test(index)],
  ['flight, stay and combined search tabs exist', ['flights', 'stays', 'packages'].every(x => index.includes('data-mode="' + x + '"'))],
  ['airport autocomplete supports major airports', app.includes('airport-options') && app.includes('Málaga') && app.includes('Madrid')],
  ['trip type, dates, travellers, children, rooms and cabin are present', ['trip-type', 'departure', 'return', 'travellers', 'children', 'rooms', 'cabin'].every(x => index.includes(x))],
  ['search handoff preserves selected travel criteria', app.includes("'/search.html?'") && searchPage.includes('search-summary') && searchScript.includes('URLSearchParams')],
  ['no fabricated live travel inventory is shown', searchPage.includes('Live travel options are coming soon') && searchPage.includes('verified prices')],
  ['responsive travel layout is present', styles.includes('.search-panel') && styles.includes('.airport-options') && styles.includes('.destination-grid')],
  ['Supabase public configuration is retained', fs.existsSync(path.join(root, 'api/supabase-config.js'))],
  ['existing Supabase migrations are retained', fs.existsSync(path.join(root, 'supabase/migrations'))],
  ['Vercel hosting configuration is retained', fs.existsSync(path.join(root, 'vercel.json'))],
  ['old CRM, dashboard and generator source files are removed', !['crm', 'dashboard', 'pw-supabase.js', 'api/ai.js', 'api/models.js', 'api/images.js', 'primewebs.html', 'website/primewebs.html'].some(p => fs.existsSync(path.join(root, p)))],
  ['old publishing and builder documentation is removed', !['LAES-MIG.md', 'docs/PRIME-WEBS-AI-projektnoter.md', 'docs/CHATGPT-IMPLEMENTATION-NOTES.md'].some(p => fs.existsSync(path.join(root, p))))
];
let failed = false;
for (const [label, ok] of checks) {
  process.stdout.write((ok ? '✓ ' : '✗ ') + label + '\\n');
  if (!ok) failed = true;
}
if (failed) process.exit(1);
