const assert = require('node:assert/strict');

process.env.SUPABASE_URL = 'https://supabase.test.invalid';
process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
process.env.GEMINI_API_KEY = 'test-gemini-key';
process.env.ANTHROPIC_API_KEY = 'test-anthropic-key';

const routePath = require.resolve('../api/ai.js');
delete require.cache[routePath];
const handler = require('../api/ai.js');

const website = {
  site: {
    v: 1,
    meta: { title: 'Test Malerfirma', language: 'da', theme: {} },
    blocks: [
      { id: 'hero-test', type: 'hero', title: 'Test Malerfirma', text: 'Malerarbejde udført med omtanke', cta: 'Kontakt os' },
      { id: 'services-test', type: 'services', title: 'Ydelser', items: [{ t: 'Indendørs maling', d: 'Maling af vægge og lofter' }] }
    ],
    pages: [
      { id: 'booking-test', title: 'Booking', slug: 'booking', blocks: [{ id: 'booking-block', type: 'booking', title: 'Send en forespørgsel', text: 'Vi vender tilbage.' }] }
    ]
  },
  reply: 'Din hjemmeside er klar.'
};

function upstreamResponse(status, payload) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() { return payload; }
  };
}

async function invoke(body, ip, authorization = 'Bearer test-session') {
  const res = {
    headers: {},
    statusCode: 200,
    payload: null,
    setHeader(key, value) { this.headers[key] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.payload = value; return this; }
  };
  await handler({
    method: 'POST',
    headers: { authorization, 'x-forwarded-for': ip },
    body,
    socket: { remoteAddress: ip }
  }, res);
  return res;
}

(async () => {
  const originalFetch = global.fetch;
  try {
    let providerCalls = { gemini: 0, claude: 0 };
    global.fetch = async (url) => {
      if (String(url).includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (String(url).includes('generativelanguage.googleapis.com')) {
        providerCalls.gemini++;
        return upstreamResponse(200, { candidates: [{ content: { parts: [{ text: JSON.stringify(website) }] } }] });
      }
      throw new Error('Unexpected upstream request: ' + url);
    };

    const missingSession = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark' }, '198.51.100.11', '');
    assert.equal(missingSession.statusCode, 401, 'AI generation must reject missing sessions');
    assert.equal(providerCalls.gemini, 0, 'providers must not be called without a valid session');

    const success = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark', industry: 'Maler' }, '198.51.100.12');
    assert.equal(success.statusCode, 200, 'Gemini success should return HTTP 200');
    assert.equal(success.payload.providers.website, 'gemini', 'Gemini should be reported as primary');
    assert.equal(success.payload.site.blocks.filter(block => block.type === 'threeD').length, 1, 'sanitizer must enforce exactly one homepage walkthrough');
    assert.equal(success.payload.site.blocks.find(block => block.type === 'threeD').journey, 'trade', 'painter brief should map to the trade journey');
    assert.equal(success.payload.site.blocks.find(block => block.type === 'threeD').modelAsset, '', 'walkthroughs must not retain an external model asset');
    assert.equal(success.payload.site.blocks.find(block => block.type === 'threeD').modelData, '', 'walkthroughs must not retain uploaded model data');
    assert.equal(success.payload.site.pages.some(page => page.blocks.some(block => block.type === 'threeD')), false, 'subpages must not contain 3D walkthrough blocks');

    providerCalls = { gemini: 0, claude: 0 };
    global.fetch = async (url) => {
      if (String(url).includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (String(url).includes('generativelanguage.googleapis.com')) {
        providerCalls.gemini++;
        return upstreamResponse(503, { error: { message: 'Temporary Gemini outage' } });
      }
      if (String(url).includes('api.anthropic.com')) {
        providerCalls.claude++;
        return upstreamResponse(200, { content: [{ type: 'text', text: JSON.stringify(website) }] });
      }
      throw new Error('Unexpected upstream request: ' + url);
    };
    const fallback = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark', industry: 'Maler' }, '198.51.100.13');
    assert.equal(fallback.statusCode, 200, 'temporary Gemini failure should use Claude fallback');
    assert.equal(fallback.payload.providers.website, 'claude-fallback', 'fallback provider must be reported');
    assert.equal(providerCalls.gemini, 1);
    assert.equal(providerCalls.claude, 1);

    providerCalls = { gemini: 0, claude: 0 };
    global.fetch = async (url) => {
      if (String(url).includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (String(url).includes('generativelanguage.googleapis.com')) {
        providerCalls.gemini++;
        return upstreamResponse(401, { error: { message: 'Invalid Gemini key' } });
      }
      if (String(url).includes('api.anthropic.com')) {
        providerCalls.claude++;
        return upstreamResponse(200, { content: [{ type: 'text', text: JSON.stringify(website) }] });
      }
      throw new Error('Unexpected upstream request: ' + url);
    };
    const invalidKey = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark' }, '198.51.100.14');
    assert.equal(invalidKey.statusCode, 500, 'invalid Gemini credentials should remain visible');
    assert.equal(providerCalls.claude, 0, 'Claude must not hide an invalid Gemini credential');

    process.stdout.write('AI route authentication, Gemini generation, Claude fallback and 3D sanitization checks passed.\\n');
  } finally {
    global.fetch = originalFetch;
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
