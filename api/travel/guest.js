'use strict';

const { randomBytes } = require('node:crypto');

const ALLOWED_ORIGINS = new Set([
  'https://primewebs.site',
  'https://www.primewebs.site',
  'https://goholiday.es',
  'https://www.goholiday.es'
]);
const COOKIE_NAME = 'pw_travel_guest';

function getCookie(header, name) {
  const part = String(header || '').split(';').map(x => x.trim()).find(x => x.startsWith(name + '='));
  return part ? part.slice(name.length + 1) : '';
}

module.exports = async function travelGuest(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Origin');
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', COOKIE_NAME + '=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const origin = String(req.headers.origin || '');
  if (!ALLOWED_ORIGINS.has(origin)) return res.status(403).json({ ok: false, error: 'Origin not allowed.' });

  const supabaseUrl = String(process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const publishableKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '');
  const internalSecret = String(process.env.EDGE_INTERNAL_SECRET || '');
  if (!supabaseUrl || !publishableKey || !internalSecret) {
    return res.status(503).json({ ok: false, error: 'Travel database is not configured.' });
  }

  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : null;
  if (!body || !['save_search', 'save_profile'].includes(body.action)) {
    return res.status(400).json({ ok: false, error: 'Invalid travel request.' });
  }
  if (Buffer.byteLength(JSON.stringify(body), 'utf8') > 8192) {
    return res.status(413).json({ ok: false, error: 'Request is too large.' });
  }

  let guestToken = getCookie(req.headers.cookie, COOKIE_NAME);
  const isNewSession = !/^[A-Za-z0-9_-]{40,60}$/.test(guestToken);
  if (isNewSession) guestToken = randomBytes(32).toString('base64url');

  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const clientIp = forwarded || 'unknown';
  let upstream;
  try {
    upstream = await fetch(supabaseUrl + '/functions/v1/travel-guest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': publishableKey,
        'Origin': origin,
        'x-travel-client-ip': clientIp,
        'x-travel-guest-token': guestToken,
        'x-edge-internal-secret': internalSecret
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000)
    });
  } catch {
    return res.status(503).json({ ok: false, error: 'Travel database is temporarily unavailable.' });
  }

  const response = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return res.status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 503)
      .json({ ok: false, error: response.error || 'Travel data could not be saved.' });
  }

  if (isNewSession) {
    res.setHeader('Set-Cookie', COOKIE_NAME + '=' + guestToken + '; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax');
  }
  return res.status(200).json({ ok: true, saved: response.saved || body.action });
};
