const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const start = source.indexOf('function projectContentKey(p){');
const end = source.indexOf('function projectFingerprint(p){', start);
assert.ok(start >= 0 && end > start, 'project dedupe helpers must exist');

function makeDeduper(activeId = '') {
  const sandbox = { S: { id: activeId }, Storage: { get: (_key, fallback) => fallback || '' } };
  vm.runInNewContext(source.slice(start, end) + '\nthis.dedupeProjectRecords = dedupeProjectRecords;', sandbox);
  return sandbox.dedupeProjectRecords;
}

const site = { meta: { title: 'Same website' }, blocks: [{ id: 'hero', type: 'hero', title: 'Same website' }] };
const duplicateRows = [
  { id: 'project-old', name: 'Same website', status: 'draft', site, history: [{ v: 1 }], future: [], chat: [{ t: 'first' }], createdAt: 100, updatedAt: 100 },
  { id: 'project-copy', name: 'Same website', status: 'draft', site: JSON.parse(JSON.stringify(site)), history: [{ v: 1 }, { v: 2 }], future: [{ v: 3 }], chat: [{ t: 'first' }, { t: 'second' }], createdAt: 200, updatedAt: 300 },
  { id: 'different-version', name: 'Same website', status: 'draft', site: { meta: { title: 'Different website version' }, blocks: [{ id: 'hero', type: 'hero', title: 'Different website version' }] }, history: [], future: [], chat: [], createdAt: 400, updatedAt: 400 }
];

const deduped = makeDeduper()(duplicateRows);
assert.equal(deduped.length, 2, 'identical website copies should collapse while distinct site versions remain');
const canonical = deduped.find(project => project.id === 'project-old');
assert.ok(canonical, 'stable earliest project ID should remain canonical');
assert.equal(canonical.history.length, 2, 'the richer history must be preserved');
assert.equal(canonical.chat.length, 2, 'the richer chat transcript must be preserved');
assert.equal(canonical.future.length, 1, 'the richer undo future must be preserved');
assert.equal(canonical.updatedAt, 300, 'the newest update timestamp must be preserved');

const activeDeduped = makeDeduper('project-copy')(duplicateRows);
assert.ok(activeDeduped.some(project => project.id === 'project-copy'), 'the active project ID must remain canonical');

process.stdout.write('Project deduplication and history preservation checks passed.\n');
