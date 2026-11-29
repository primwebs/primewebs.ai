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
      { id: 'services-test', title: 'Ydelser', slug: 'services', blocks: [{ id: 'services-page-block', type: 'services', title: 'Vores ydelser', items: [{ t: 'Indendørs maling', d: 'Maling af vægge og lofter' }] }] },
      { id: 'about-test', title: 'Peluquería', slug: 'peluquería', blocks: [{ id: 'about-page-block', type: 'about', title: 'Sobre nosotros', text: 'Conoce nuestro negocio.' }] },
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
  const state = {
    balance: 50, unlimited: false, role: 'user',
    geminiStatus: 200, claudeStatus: 200,
    calls: { gemini: 0, claude: 0, spend: 0 }, lastGeminiBody: null
  };
  try {
    global.fetch = async (url, options = {}) => {
      const target = String(url);
      if (target.includes('/auth/v1/user')) return upstreamResponse(200, { id: 'test-user' });
      if (target.includes('/rest/v1/credit_accounts')) return upstreamResponse(200, [{ balance: state.balance, unlimited: state.unlimited }]);
      if (target.includes('/rest/v1/profiles')) return upstreamResponse(200, [{ role: state.role }]);
      if (target.includes('/rest/v1/rpc/spend_credits')) {
        state.calls.spend++;
        const amount = JSON.parse(options.body).p_amount;
        if (state.balance < amount) return upstreamResponse(200, { success: false, unlimited: false, balance: state.balance });
        state.balance -= amount;
        return upstreamResponse(200, { success: true, unlimited: false, balance: state.balance });
      }
      if (target.includes('generativelanguage.googleapis.com')) {
        state.calls.gemini++;
        state.lastGeminiBody = JSON.parse(options.body || '{}');
        if (state.geminiStatus !== 200) return upstreamResponse(state.geminiStatus, { error: { message: 'Gemini test error' } });
        return upstreamResponse(200, { candidates: [{ content: { parts: [{ text: JSON.stringify(website) }] } }] });
      }
      if (target.includes('api.anthropic.com')) {
        state.calls.claude++;
        if (state.claudeStatus !== 200) return upstreamResponse(state.claudeStatus, { error: { message: 'Claude test error' } });
        const requestBody = JSON.parse(options.body || '{}');
        const text = requestBody.max_tokens === 220 ? 'Jeg har opdateret teksten.' : JSON.stringify(website);
        return upstreamResponse(200, { content: [{ type: 'text', text }] });
      }
      throw new Error('Unexpected upstream request: ' + target);
    };

    const missingSession = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark med online booking' }, '198.51.100.11', '');
    assert.equal(missingSession.statusCode, 401, 'AI generation must reject missing sessions');
    assert.equal(state.calls.gemini, 0, 'providers must not be called without a valid session');

    const success = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark med online booking', industry: 'Maler' }, '198.51.100.12');
    assert.equal(success.statusCode, 200, 'Gemini success should return HTTP 200');
    assert.equal(success.payload.providers.website, 'gemini', 'Gemini should be reported as primary');
    assert.equal(state.lastGeminiBody.generationConfig.maxOutputTokens, 65536, 'Gemini must have enough output headroom for full multi-page 3D sites');
    assert.equal(state.lastGeminiBody.generationConfig.thinkingConfig.thinkingLevel, 'LOW', 'Gemini reasoning effort should be bounded for generation latency');
    assert.equal(Object.hasOwn(state.lastGeminiBody.generationConfig, 'temperature'), false, 'Gemini request must omit unsupported sampling overrides');
    assert.equal(success.payload.credits.balance, 44, 'server must deduct six credits for a new website');
    assert.equal(state.calls.spend, 1, 'server must charge a successful generation exactly once');
    assert.equal(success.payload.site.blocks.filter(block => block.type === 'threeD').length, 1, 'sanitizer must enforce exactly one homepage walkthrough');
    assert.equal(success.payload.site.blocks.find(block => block.type === 'threeD').journey, 'trade', 'painter brief should map to the trade journey');
    assert.ok(!success.payload.site.blocks.find(block => block.type === 'threeD').modelAsset, 'walkthroughs must not retain an external model asset');
    assert.ok(!success.payload.site.blocks.find(block => block.type === 'threeD').modelData, 'walkthroughs must not retain uploaded model data');
    assert.ok(success.payload.site.pages.length >= 2, 'new websites must have at least two subpages');
    assert.ok(success.payload.site.pages.some(page => page.slug === 'peluqueria'), 'accented page slugs must normalize to ASCII');
    assert.ok(success.payload.site.pages.some(page => page.slug === 'booking' && page.blocks.some(block => block.type === 'booking')), 'booking requests must have a dedicated booking page');
    assert.equal(success.payload.site.pages.some(page => page.blocks.some(block => block.type === 'threeD')), false, 'subpages must not contain 3D walkthrough blocks');

    state.geminiStatus = 503;
    const fallback = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark med online booking', industry: 'Maler' }, '198.51.100.13');
    assert.equal(fallback.statusCode, 200, 'temporary Gemini failure should use Claude fallback');
    assert.equal(fallback.payload.providers.website, 'claude-fallback', 'fallback provider must be reported');
    assert.equal(state.calls.claude, 1);
    assert.equal(state.calls.spend, 2, 'fallback generation must also be charged exactly once');
    assert.equal(fallback.payload.credits.balance, 38);

    state.geminiStatus = 400;
    const badRequestFallback = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark med online booking', industry: 'Maler' }, '198.51.100.18');
    assert.equal(badRequestFallback.statusCode, 200, 'Gemini request validation errors should be allowed to fall back to Claude');
    assert.equal(badRequestFallback.payload.providers.website, 'claude-fallback');
    assert.equal(state.calls.claude, 2);
    assert.equal(state.calls.spend, 3);
    assert.equal(badRequestFallback.payload.credits.balance, 32);

    state.geminiStatus = 503;
    state.claudeStatus = 503;
    const bothFailed = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark med online booking' }, '198.51.100.19');
    assert.equal(bothFailed.statusCode, 500);
    assert.match(bothFailed.payload.error, /Gemini fejlede: Gemini test error/);
    assert.match(bothFailed.payload.error, /Claude-fallback fejlede: Claude test error/);
    assert.equal(state.calls.spend, 3, 'failed provider attempts must not charge credits');

    state.geminiStatus = 401;
    state.claudeStatus = 200;
    const spendBeforeInvalidKey = state.calls.spend;
    const invalidKey = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark med online booking' }, '198.51.100.14');
    assert.equal(invalidKey.statusCode, 500, 'invalid Gemini credentials should remain visible');
    assert.equal(state.calls.claude, 3, 'Claude must not hide an invalid Gemini credential');
    assert.equal(state.calls.spend, spendBeforeInvalidKey, 'failed provider requests must not charge credits');

    state.geminiStatus = 200;
    state.balance = 0;
    const callsBeforeNoCredits = state.calls.gemini;
    const insufficient = await invoke({ action: 'generate', name: 'Test Malerfirma', description: 'Malerfirma i Danmark med online booking' }, '198.51.100.15');
    assert.equal(insufficient.statusCode, 402, 'insufficient credit accounts must be rejected before provider calls');
    assert.equal(state.calls.gemini, callsBeforeNoCredits);
    assert.equal(state.calls.spend, spendBeforeInvalidKey);

    state.balance = 10;
    const edit = await invoke({ action: 'edit', site: website.site, message: 'Ret teksten' }, '198.51.100.16');
    assert.equal(edit.statusCode, 200);
    assert.equal(edit.payload.credits.balance, 9);
    assert.equal(edit.payload.providers.website, 'gemini', 'Gemini should continue to build the website');
    assert.equal(edit.payload.providers.conversation, 'claude', 'Claude should handle the natural editor chat reply');
    assert.equal(edit.payload.reply, 'Jeg har opdateret teksten.');
    assert.equal(state.calls.claude, 4, 'Claude should be called for both eligible fallbacks and the editor conversation');
    assert.equal(state.calls.spend, spendBeforeInvalidKey + 1, 'edits must cost one credit');

    state.role = 'admin';
    state.balance = 0;
    const spendsBeforeAdmin = state.calls.spend;
    const admin = await invoke({ action: 'generate', name: 'Admin test', description: 'Malerfirma' }, '198.51.100.17');
    assert.equal(admin.statusCode, 200, 'admin role must have unlimited server-side credits');
    assert.equal(admin.payload.credits.unlimited, true);
    assert.equal(state.calls.spend, spendsBeforeAdmin, 'owner/admin unlimited requests must not debit credit balance');

    process.stdout.write('AI route auth, Gemini settings, 400/503 fallback, combined provider errors, server-side credits, admin bypass and 3D sanitization checks passed.\\n');
  } finally {
    global.fetch = originalFetch;
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
