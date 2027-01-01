'use strict';

// Real flight prices that travellers found on Aviasales (Travelpayouts Data API).
// The token stays on the server. Without it, or on any error, no price is returned.
const { CITIES } = require('../../trip-links.js');
const DATE = /^\d{4}-\d{2}-\d{2}$/;
// City codes find more fares than single airports on the homepage.
const METRO = { LHR: 'LON', LGW: 'LON', CDG: 'PAR', ORY: 'PAR', FCO: 'ROM', MXP: 'MIL', OTP: 'BUH', JFK: 'NYC', HND: 'TYO', YYZ: 'YTO' };
const DAY = 86400000;
// Partner links carry no year, so fares further ahead cannot be opened with their date.
const MAX_DAYS = 330;
const daysBetween = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / DAY;
const FEATURED = ['FCO', 'BCN', 'LIS', 'CDG', 'BER', 'OTP', 'CTA'];

function clean(row, today) {
  if (!row || !(Number(row.price) > 0)) return null;
  const depart = String(row.departure_at || '').slice(0, 10);
  const back = String(row.return_at || '').slice(0, 10);
  if (!DATE.test(depart) || depart < today || daysBetween(depart, today) > MAX_DAYS) return null;
  return {
    price: Math.ceil(Number(row.price)), currency: 'EUR', airline: String(row.airline || '').slice(0, 3),
    from: String(row.origin_airport || row.origin || '').slice(0, 3), to: String(row.destination_airport || row.destination || '').slice(0, 3),
    departureDate: depart, returnDate: DATE.test(back) ? back : null,
    departureTime: String(row.departure_at).slice(11, 16), returnTime: back ? String(row.return_at).slice(11, 16) : null,
    stops: Number(row.transfers) || 0, returnStops: Number(row.return_transfers) || 0
  };
}

async function lookup(query, token, today) {
  const url = 'https://api.travelpayouts.com/aviasales/v3/prices_for_dates?' + new URLSearchParams({ currency: 'eur', sorting: 'price', unique: 'false', page: '1', ...query });
  const response = await fetch(url, { headers: { 'X-Access-Token': token }, signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('Price service answered ' + response.status);
  const body = await response.json();
  if (!body.success || !Array.isArray(body.data)) throw new Error('Unexpected price answer');
  return body.data.map(row => clean(row, today)).filter(Boolean);
}

module.exports = async function prices(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ ok: false }); }
  const { origin, destination, start, end, direct } = req.query || {};
  const known = code => typeof code === 'string' && Object.hasOwn(CITIES, code);
  if (!known(origin) || (destination !== undefined && !known(destination))) return res.status(400).json({ ok: false, code: 'INVALID_ROUTE' });
  if ((start !== undefined && !DATE.test(start)) || (end !== undefined && !DATE.test(end))) return res.status(400).json({ ok: false, code: 'INVALID_DATE' });
  const token = process.env.TRAVELPAYOUTS_TOKEN;
  if (!token) return res.status(503).json({ ok: false, code: 'PRICES_NOT_CONNECTED' });
  const today = new Date().toISOString().slice(0, 10);

  try {
    if (destination === undefined) {
      const from = METRO[origin] || origin;
      const results = await Promise.allSettled(FEATURED.filter(code => CITIES[code][0] !== CITIES[origin][0]).map(async code => {
        const rows = await lookup({ origin: from, destination: METRO[code] || code, one_way: 'true', direct: 'false', limit: '30' }, token, today);
        return rows.length ? { code, ...rows.reduce((a, b) => b.price < a.price ? b : a) } : null;
      }));
      if (results.every(r => r.status === 'rejected')) throw results[0].reason;
      res.setHeader('Cache-Control', 'public, s-maxage=10800, stale-while-revalidate=21600');
      return res.status(200).json({ ok: true, prices: results.map(r => r.value).filter(Boolean) });
    }
    // Without dates (destination pages) search the whole city, so the price matches the homepage.
    const base = { origin: start ? origin : METRO[origin] || origin, destination: start ? destination : METRO[destination] || destination, one_way: end ? 'false' : 'true', direct: direct === '1' ? 'true' : 'false', limit: start ? '100' : '30' };
    let exact = Boolean(start), nearby = false;
    let rows = await lookup({ ...base, ...(start && { departure_at: start }), ...(end && { return_at: end }) }, token, today);
    if (!rows.length && start) {
      exact = false;
      rows = await lookup({ ...base, departure_at: start.slice(0, 7), ...(end && { return_at: end.slice(0, 7) }) }, token, today);
      const close = rows.filter(r => daysBetween(r.departureDate, start) <= 5 && (!end || (r.returnDate && daysBetween(r.returnDate, end) <= 5)));
      if (close.length) { rows = close; nearby = true; }
    }
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=7200');
    return res.status(200).json({ ok: true, exact, nearby, prices: rows.sort((a, b) => a.price - b.price).slice(0, 6) });
  } catch (error) {
    console.error('Flight prices unavailable:', error.message);
    return res.status(502).json({ ok: false, code: 'PRICES_UNAVAILABLE' });
  }
};
module.exports.FEATURED = FEATURED;
