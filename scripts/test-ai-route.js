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
  return { ok: status >= 200 && status < 300, status, async json() { return payload; } };
}

async function invoke(body, ip, authorization = 'Bearer test-session') {
  const res = {
    headers: {}, statusCode: 200, payload: null,
    setHeader(key, value) { this.headers[key] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.payload = value; return this; }
  };
  await handler({ method: 'POST', headers: { authorization, 'x-forwarded-for': ip }, body, socket: { remoteAddress: ip } }, res);
  return res;
}

(async () => {
  const originalFetch = global.fetch;
  try {
    let balance = 50;
    let unlimited = false;
    let calls = { gemini: 0, claude: 0, spend: 0 };
    const fetchMock = async (url, options = {}) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (target.includes('/rest/v1/credit_accounts')) return upstreamResponse(200, [{ balance, unlimited }]);
      if (target.includes('/rest/v1/rpc/spend_credits')) {
        calls.spend++;
        const amount = JSON.parse(options.body).p_amount;
        if (unlimited) return upstreamResponse(200, { success: true, unlimited: true, balance: null });
        if (balance < amount) return upstreamResponse(200, { success: false, unlimited: false, balance });
        balance -= amount;
        return upstreamResponse(200, { success: true, unlimited: false, balance });
      }
      if (target.includes('generativelanguage.googleapis.com')) {
        calls.gemini++;
        return upstreamResponse(200, { candidates: [{ content: { parts: [{ text: JSON.stringify(website) }] } }] });
      }
      if (target.includes('api.anthropic.com')) {
        calls.claude++;
        return upstreamResponse(200, { content: [{ type: 'text', text: JSON.stringify(website) }] });
      }
      throw new Error('Unexpected upstream request: ' + target);
    };
    global.fetch = fetchMock;

    const missingSession = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark' }, '198.51.100.11', '');
    assert.equal(missingSession.statusCode, 401, 'AI generation must reject missing sessions');
    assert.equal(calls.gemini, 0, 'providers must not be called without a valid session');

    const success = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark', industry: 'Maler' }, '198.51.100.12');
    assert.equal(success.statusCode, 200, 'Gemini success should return HTTP 200');
    assert.equal(success.payload.providers.website, 'gemini', 'Gemini should be reported as primary');
    assert.equal(success.payload.credits.balance, 44, 'server must deduct six credits for a new website');
    assert.equal(calls.spend, 1, 'server must charge a successful generation exactly once');
    assert.equal(success.payload.site.blocks.filter(block => block.type === 'threeD').length, 1, 'sanitizer must enforce exactly one homepage walkthrough');
    assert.equal(success.payload.site.blocks.find(block => block.type === 'threeD').journey, 'trade', 'painter brief should map to the trade journey');
    assert.equal(success.payload.site.blocks.find(block => block.type === 'threeD').modelAsset, '', 'walkthroughs must not retain an external model asset');
    assert.equal(success.payload.site.blocks.find(block => block.type === 'threeD').modelData, '', 'walkthroughs must not retain uploaded model data');
    assert.equal(success.payload.site.pages.some(page => page.blocks.some(block => block.type === 'threeD')), false, 'subpages must not contain 3D walkthrough blocks');

    calls = { gemini: 0, claude: 0, spend: 0 };
    global.fetch = async (url, options = {}) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (target.includes('/rest/v1/credit_accounts')) return upstreamResponse(200, [{ balance, unlimited: false }]);
      if (target.includes('/rest/v1/rpc/spend_credits')) {
        calls.spend++;
        const amount = JSON.parse(options.body).p_amount;
        balance -= amount;
        return upstreamResponse(200, { success: true, unlimited: false, balance });
      }
      if (target.includes('generativelanguage.googleapis.com')) {
        calls.gemini++;
        return upstreamResponse(503, { error: { message: 'Temporary Gemini outage' } });
      }
      if (target.includes('api.anthropic.com')) {
        calls.claude++;
        return upstreamResponse(200, { content: [{ type: 'text', text: JSON.stringify(website) }] });
      }
      throw new Error('Unexpected upstream request: ' + target);
    };
    const fallback = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark', industry: 'Maler' }, '198.51.100.13');
    assert.equal(fallback.statusCode, 200, 'temporary Gemini failure should use Claude fallback');
    assert.equal(fallback.payload.providers.website, 'claude-fallback', 'fallback provider must be reported');
    assert.equal(calls.gemini, 1);
    assert.equal(calls.claude, 1);
    assert.equal(calls.spend, 1, 'fallback generation must also be charged exactly once');

    calls = { gemini: 0, claude: 0, spend: 0 };
    global.fetch = async (url) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (target.includes('/rest/v1/credit_accounts')) return upstreamResponse(200, [{ balance, unlimited: false }]);
      if (target.includes('generativelanguage.googleapis.com')) {
        calls.gemini++;
        return upstreamResponse(401, { error: { message: 'Invalid Gemini key' } });
      }
      if (target.includes('api.anthropic.com')) {
        calls.claude++;
        return upstreamResponse(200, { content: [{ type: 'text', text: JSON.stringify(website) }] });
      }
      throw new Error('Unexpected upstream request: ' + target);
    };
    const invalidKey = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark' }, '198.51.100.14');
    assert.equal(invalidKey.statusCode, 500, 'invalid Gemini credentials should remain visible');
    assert.equal(calls.claude, 0, 'Claude must not hide an invalid Gemini credential');
    assert.equal(calls.spend, 0, 'failed provider requests must not charge credits');

    calls = { gemini: 0, claude: 0, spend: 0 };
    balance = 0;
    global.fetch = async (url) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (target.includes('/rest/v1/credit_accounts')) return upstreamResponse(200, [{ balance, unlimited: false }]);
      if (target.includes('generativelanguage.googleapis.com')) { calls.gemini++; return upstreamResponse(200, {}); }
      throw new Error('Unexpected upstream request: ' + target);
    };
    const insufficient = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark' }, '198.51.100.15');
    assert.equal(insufficient.statusCode, 402, 'insufficient credit accounts must be rejected before provider calls');
    assert.equal(calls.gemini, 0);
    assert.equal(calls.spend, 0);

    calls = { gemini: 0, claude: 0, spend: 0 };
    balance = 10;
    global.fetch = async (url, options = {}) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (target.includes('/rest/v1/credit_accounts')) return upstreamResponse(200, [{ balance, unlimited: false }]);
      if (target.includes('/rest/v1/rpc/spend_credits')) {
        calls.spend++;
        assert.equal(JSON.parse(options.body).p_amount, 1, 'edits must cost one credit');
        balance -= 1;
        return upstreamResponse(200, { success: true, unlimited: false, balance });
      }
      if (target.includes('generativelanguage.googleapis.com')) {
        calls.gemini++;
        return upstreamResponse(200, { candidates: [{ content: { parts: [{ text: JSON.stringify(website) }] } }] });
      }
      throw new Error('Unexpected upstream request: ' + target);
    };
    const edit = await invoke({ action: 'edit', site: website.site, message: 'Ret teksten' }, '198.51.100.16');
    assert.equal(edit.statusCode, 200);
    assert.equal(edit.payload.credits.balance, 9);
    assert.equal(calls.spend, 1);

    process.stdout.write('AI route auth, provider fallback, server-side credits and 3D sanitization checks passed.\\n');
  } finally {
    global.fetch = originalFetch;
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
