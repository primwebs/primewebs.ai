const assert = require('node:assert/strict');

process.env.SUPABASE_URL = 'https://supabase.test.invalid/';
process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';

const routePath = require.resolve('../api/images.js');
delete require.cache[routePath];
const handler = require('../api/images.js');

function response(status, payload) {
  return { ok: status >= 200 && status < 300, status, async json() { return payload; } };
}

async function invoke(query, token = 'test-session', ip = '203.0.113.20') {
  const res = {
    statusCode: 200, payload: null, headers: {},
    setHeader(key, value) { this.headers[key] = value; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.payload = value; return this; }
  };
  await handler({ method: 'POST', headers: { authorization: token ? 'Bearer ' + token : '', 'x-forwarded-for': ip }, body: { query, limit: 1 }, socket: { remoteAddress: ip } }, res);
  return res;
}

(async () => {
  const originalFetch = global.fetch;
  try {
    let openverseCalls = 0;
    global.fetch = async url => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return response(200, { id: 'image-test-user' });
      if (target.includes('api.openverse.org')) {
        openverseCalls++;
        return response(200, { results: [{
          url: 'https://images.example.test/photo.jpg',
          title: 'Painted house',
          creator: 'Test photographer',
          attribution: 'Test photographer — CC BY',
          foreign_landing_url: 'https://openverse.org/image/test',
          license: 'by',
          license_url: 'https://creativecommons.org/licenses/by/4.0/'
        }] });
      }
      throw new Error('Unexpected image upstream request: ' + target);
    };

    const missing = await invoke('painter house', '');
    assert.equal(missing.statusCode, 401, 'image search must require a signed-in session');
    assert.equal(openverseCalls, 0, 'Openverse must not be called without authentication');

    const found = await invoke('painter house');
    assert.equal(found.statusCode, 200);
    assert.equal(found.payload.source, 'Openverse');
    assert.equal(found.payload.images.length, 1);
    assert.equal(found.payload.images[0].license, 'by');

    let rateLimited = false;
    for (let i = 0; i < 21; i++) {
      const result = await invoke('unique image query ' + i);
      if (result.statusCode === 429) { rateLimited = true; break; }
    }
    assert.equal(rateLimited, true, 'image search must enforce a per-user/IP rate limit');

    process.stdout.write('Image search authentication, attribution and rate-limit checks passed.\\n');
  } finally {
    global.fetch = originalFetch;
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
