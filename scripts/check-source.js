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
const { build } = require('../flight-link.js');
const linkCases = [
  ['return', {}, 'https://www.aviasales.com/search/AGP1002FCO14022'],
  ['one way, business, child', { trip: 'oneway', end: '', cabin: 'business', children: '1' }, 'https://www.aviasales.com/search/AGP1002FCOc21'],
  ['no dates', { start: '', end: '' }, 'https://www.aviasales.com/?params=AGPFCO2'],
  ['date too far ahead', { start: '2028-02-10', end: '2028-02-14' }, 'https://www.aviasales.com/?params=AGPFCO2'],
  ['multi-city', { trip: 'multicity', viaCode: 'CDG' }, 'https://www.aviasales.com/?params=AGPFCOCDG2'],
  ['missing airport', { toCode: '' }, 'airports'],
  ['too many travellers', { adults: '8', children: '4' }, 'travellers']
];
const trips = require('../trip-links.js');
const codes = [...app.matchAll(/\['[^']+','([A-Z]{3})'/g)].map(m => m[1]);
const english = read('en/index.html');
const placePages = [...index.matchAll(/href="\/(destinos\/[a-z]+)"/g), ...english.matchAll(/href="\/(en\/destinations\/[a-z]+)"/g)].map(m => m[1] + '/index.html');
const { ES } = require('../text.js');
const used = ['app.js', 'search.js', 'fares.js', 'consent.js', 'calendar.js'].flatMap(f => [...read(f).matchAll(/\bT\('([^']+)'/g)].map(m => m[1])).filter(k => !k.endsWith(' '));
const checks = [
  ['one date field drives both dates', index.includes('dates-field') && !index.includes('type="date"') && index.includes('/calendar.js') && app.includes('GoHolidayCalendar.attach')],
  ['every destination card has its page in both languages, without invented prices', placePages.length === 14 && placePages.every(f => exists(f) && /comisión|commission/.test(read(f)) && !/[€$£]\s?\d/.test(read(f)))],
  ['every script text has a Spanish version', used.length > 60 && used.every(k => ES[k])],
  ['place search covers the world and shows the whole city first', (r => r.length === 2 && r[0].code === 'LON' && r[0].all && r[1].name === 'Londres Heathrow')(require('../api/travel/places.js').shape([{ type: 'airport', code: 'LHR', name: 'Heathrow', city_code: 'LON', city_name: 'Londres' }, { type: 'city', code: 'LON', name: 'Londres', main_airport_name: null }]))],
  ['every airport has a Spanish name', codes.every(c => require('../text.js').PLACES[c])],
  ['the front page is Spanish and links to English, and back', index.includes('<html lang="es">') && index.includes('href="/en/"') && english.includes('<html lang="en">') && english.includes('hreflang="es" href="/"')],
  ['price token is only read on the server', read('api/travel/prices.js').includes('process.env.TRAVELPAYOUTS_TOKEN') && ![index, app, searchPage, searchScript].some(t => t.includes('TRAVELPAYOUTS_TOKEN'))],
  ['every airport in the list has a hotel city', codes.length > 25 && codes.every(c => trips.CITIES[c])],
  ['hotel link carries city, dates and guests', trips.hotel({ toCode: 'FCO', start: '2027-02-10', end: '2027-02-14', adults: '2', rooms: '1' }, '2026-12-31').url === 'https://www.klook.com/en-US/hotels/searchresult/?room_num=1&adult_num=2&child_num=0&age=&stype=city&svalue=92&override=Rome&title=Rome&city_id=92&check_in=2027-02-10&check_out=2027-02-14'],
  ['partner links carry the partner ID', trips.partner('https://www.klook.com/x').includes('marker=818027&trs=612968&p=4110') && trips.partner('https://www.aviasales.com/x').includes('p=4114')],
  ['optional tools load only through the consent file', ![index, searchPage, read('privacy.html')].some(h => h.includes('emrldco.com')) && read('consent.js').includes("choice === 'yes'") && app.includes('GoHolidayConsent?.accepted()')],
  ['GoHoliday is the active homepage and legacy PrimeWebs branding is absent', /GoHoliday/.test(index) && !/PrimeWebs Travel|primewebs travel|brand-symbol\">P/.test(index)],
  ['flight, stay and combined search tabs exist', ['flights', 'stays', 'packages'].every(x => index.includes('data-mode="' + x + '"'))],
  ['airport autocomplete supports major airports', app.includes('origin-options') && app.includes('Málaga') && app.includes('Madrid')],
  ['trip type, dates, travellers, children, rooms and cabin are present', ['trip-type', 'departure', 'return', 'travellers', 'children', 'rooms', 'cabin'].every(x => index.includes(x))],
  ['search handoff preserves selected travel criteria', app.includes("base+'/search.html?'") && searchPage.includes('search-summary') && searchScript.includes('URLSearchParams')],
  ['results page sends flight searches to the booking partner', searchPage.includes('/flight-link.js') && searchPage.includes('/trip-links.js') && searchScript.includes('GoHolidayFlights.build')],
  ['no fabricated prices are shown', !/[€$£]\s?\d/.test(searchPage + searchScript + index + app)],
  ['every page links to terms, refunds and privacy', ['index.html', 'search.html', 'privacy.html', 'terms.html', 'refunds.html'].every(f => ['/terms.html', '/refunds.html', '/privacy.html'].every(l => read(f).includes('href="' + l + '"')))],
  ['partner commission is disclosed', searchPage.includes('recibir una comisión') && read('en/search.html').includes('We may earn a commission')],
  ...linkCases.map(([label, search, expected]) => ['flight link: ' + label, (r => r.url || r.reason)(build({ trip: 'roundtrip', fromCode: 'AGP', toCode: 'FCO', start: '2027-02-10', end: '2027-02-14', adults: '2', children: '0', cabin: 'economy', ...search }, '2026-12-31')) === expected]),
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
