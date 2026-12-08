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
  process.stdout.write('✓ ' + path.relative(root, file) + '\n');
}

const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const exists = file => fs.existsSync(path.join(root, file));
const index = read('index.html');
const app = read('app.js');
const styles = read('styles.css');
const searchPage = read('search.html');
const searchScript = read('search.js');
const legacyFiles = [
  'crm', 'dashboard', 'pw-supabase.js', 'api/ai.js', 'api/models.js',
  'api/images.js', 'api/_auth.js', 'api/auth', 'primewebs.html',
  'website/primewebs.html', 'LAES-MIG.md', 'checksums.txt', 'debug-delete.js',
  'docs/PRIME-WEBS-AI-projektnoter.md', 'docs/CHATGPT-IMPLEMENTATION-NOTES.md',
  'docs/AI-BUILDER-QUALITY-AUDIT-2026-11-26.md', 'docs/PROJECT-DUPLICATION.md',
  'docs/PROJECT-MANAGEMENT.md', 'docs/SITEDROP-COMPETITIVE-AUDIT.md',
  'scripts/test-cloud-persistence.js'
];
const checks = [
  ['GoHoliday is the active homepage and legacy PrimeWebs branding is absent', /GoHoliday/.test(index) && !/PrimeWebs Travel|primewebs travel|brand-symbol\">P/.test(index)],
  ['flight, stay and combined search tabs exist', ['flights', 'stays', 'packages'].every(x => index.includes('data-mode="' + x + '"'))],
  ['airport autocomplete supports major airports and loads global airport data', app.includes('origin-options') && app.includes('Málaga') && app.includes('Madrid') && app.includes("fetch('/data/airports.json'")],\n  ['worldwide scheduled-service airport dataset is present', exists('data/airports.json') && JSON.parse(read('data/airports.json')).airports.length > 3000],
  ['trip type, dates, travellers, children, rooms and cabin are present', ['trip-type', 'departure', 'return', 'travellers', 'children', 'rooms', 'cabin'].every(x => index.includes(x))],
  ['search handoff preserves selected travel criteria', app.includes("'/search.html?'") && searchPage.includes('search-summary') && searchScript.includes('URLSearchParams')],
  ['no fabricated live travel inventory is shown', searchPage.includes('Live travel options are coming soon') && searchPage.includes('verified prices')],
  ['responsive travel layout is present', styles.includes('.search-panel') && styles.includes('.airport-options') && styles.includes('.destination-grid')],
  ['Supabase public configuration is retained', exists('api/supabase-config.js')],
  ['Guest travel persistence endpoint exists', exists('api/travel/guest.js') && app.includes("fetch('/api/travel/guest'")],
  ['Supabase guest function and rate-limit migration are tracked', exists('supabase/functions/travel-guest/index.ts') && exists('supabase/migrations/20261206223811_travel_guest_session_rate_limits.sql')],
  ['existing Supabase migrations are retained', exists('supabase/migrations')],
  ['Vercel hosting configuration is retained', exists('vercel.json')],
  ['old CRM, dashboard, generator, publishing and lead files are removed', legacyFiles.every(file => !exists(file))]
];
let failed = false;
for (const [label, ok] of checks) {
  process.stdout.write((ok ? '✓ ' : '✗ ') + label + '\n');
  if (!ok) failed = true;
}
if (failed) process.exit(1);
