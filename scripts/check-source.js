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

const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const searchPage = fs.readFileSync(path.join(root, 'search.html'), 'utf8');
const searchScript = fs.readFileSync(path.join(root, 'search.js'), 'utf8');
const aiEndpoint = fs.readFileSync(path.join(root, 'api/ai.js'), 'utf8');
const modelsEndpoint = fs.readFileSync(path.join(root, 'api/models.js'), 'utf8');
const legacyDashboard = fs.readFileSync(path.join(root, 'dashboard/src/index.html'), 'utf8');
const checks = [
  ['travel platform replaces the old generator entry point', /PrimeWebs Travel/.test(index) && !/AI Website Builder/.test(index)],
  ['flight, stay and combined search tabs exist', ['flights','stays','packages'].every(x => index.includes('data-mode="' + x + '"'))],
  ['search form captures route, dates and travellers', ['origin','destination','departure','return','travellers'].every(x => index.includes('id="' + x + '"'))],
  ['six international destination cards exist', ['Rome, Italy','Berlin, Germany','Barcelona, Spain','Bucharest, Romania','Lisbon, Portugal','Paris, France'].every(x => index.includes('data-place="' + x + '"'))],
  ['search form hands criteria to a dedicated results page', app.includes("'/search.html?'") && searchPage.includes('search-summary') && searchScript.includes('URLSearchParams')],
  ['live inventory is not fabricated before partner integration', searchPage.includes('Live travel options are coming soon') && searchPage.includes('verified prices')],
  ['responsive travel layout is present', styles.includes('@media(max-width:620px)') && styles.includes('.search-panel') && styles.includes('.destination-grid')],
  ['old 3D website generator endpoint is retired', aiEndpoint.includes('status(410)') && !aiEndpoint.includes('threeD')],
  ['legacy 3D model API is retired', modelsEndpoint.includes('status(410)')],
  ['legacy dashboard redirects to travel homepage', legacyDashboard.includes("location.replace('/')")],
  ['Gemini and Supabase server integrations remain in repository', fs.existsSync(path.join(root, 'pw-supabase.js'))],
  ['Vercel configuration remains present', fs.existsSync(path.join(root, 'vercel.json'))]
];
let failed = false;
for (const [label, ok] of checks) {
  process.stdout.write((ok ? '✓ ' : '✗ ') + label + '\n');
  if (!ok) failed = true;
}
if (failed) process.exit(1);
