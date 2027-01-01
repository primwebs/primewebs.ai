'use strict';

// Real flight prices that travellers found on Aviasales (Travelpayouts Data API).
// The token stays on the server. Without it, or on any error, no price is returned.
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
    from: String(row.origin_airport || row.origin || '').slice(0, 3), toCity: String(row.destination || '').slice(0, 3), to: String(row.destination_airport || row.destination || '').slice(0, 3),
    departureDate: depart, returnDate: DATE.test(back) ? back : null,
    departureTime: String(row.departure_at).slice(11, 16), returnTime: back ? String(row.return_at).slice(11, 16) : null,
    stops: Number(row.transfers) || 0, returnStops: Number(row.return_transfers) || 0
  };
}

async function lookup(query, token, today) {
  const url = 'https://api.travelpayouts.com/aviasales/v3/prices_for_dates?' + new URLSearchParams({ currency: 'eur', sorting: 'price', unique: 'false', page: '1', ...query });
  const response = await fetch(url, { headers: { 'X-Access-Token': token }, signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw new Error('Price service answered ' + response.status);
  const body = await response.json();
  if (!body.success || !Array.isArray(body.data)) throw new Error('Unexpected price answer');
  return body.data.map(row => clean(row, today)).filter(Boolean);
}

// Travelpayouts keeps the prices per market. '' is the market of the departure country.
const MARKETS = ['es', '', 'us', 'gb'];
async function search(query, token, today) {
  const sets = await Promise.allSettled(MARKETS.map(market => lookup({ ...query, ...(market && { market }) }, token, today)));
  if (sets.every(s => s.status === 'rejected')) throw sets[0].reason;
  const seen = new Set();
  return sets.flatMap(s => s.value || []).filter(r => { const id = [r.airline, r.from, r.to, r.departureDate, r.departureTime, r.returnDate, r.returnTime].join(); return !seen.has(id) && seen.add(id); });
}
const cheapest = (rows, n) => rows.sort((a, b) => a.price - b.price).slice(0, n);
const shift = (date, days) => new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);

// One-way fares within five days of a date, also across the end of a month.
async function near(query, date, token, today) {
  const months = [...new Set([shift(date, -5), shift(date, 5)].map(d => d.slice(0, 7)))];
  const sets = await Promise.all(months.map(month => search({ ...query, one_way: 'true', limit: '100', departure_at: month }, token, today)));
  return sets.flat().filter(r => daysBetween(r.departureDate, date) <= 5);
}

async function placeName(code, lang) {
  const url = 'https://autocomplete.travelpayouts.com/places2?' + new URLSearchParams([['term', code], ['locale', lang], ['types[]', 'city']]);
  const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
  const hit = response.ok && (await response.json()).find(r => r.code === code);
  return hit ? { name: String(hit.name).slice(0, 60), country: String(hit.country_name || '').slice(0, 60) } : null;
}

// The cheapest recent one-way fare to each city from one departure city.
async function deals(from, lang, token, today) {
  const skip = new Set(FEATURED.map(code => METRO[code] || code)), best = new Map();
  for (const row of await search({ origin: from, one_way: 'true', direct: 'false', unique: 'true', limit: '200' }, token, today)) {
    if (row.toCity === from || skip.has(row.toCity)) continue;
    if (!best.has(row.toCity) || row.price < best.get(row.toCity).price) best.set(row.toCity, row);
  }
  const rows = cheapest([...best.values()], 14);
  const names = await Promise.allSettled(rows.map(r => placeName(r.toCity, lang)));
  return rows.map((r, i) => names[i].value && { code: r.toCity, ...names[i].value, price: r.price, departureDate: r.departureDate, stops: r.stops }).filter(Boolean).slice(0, 12);
}

module.exports = async function prices(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ ok: false }); }
  const { origin, destination, start, end, direct } = req.query || {};
  const known = code => typeof code === 'string' && /^[A-Z]{3}$/.test(code);
  if (!known(origin) || (destination !== undefined && (!known(destination) || destination === origin))) return res.status(400).json({ ok: false, code: 'INVALID_ROUTE' });
  if ((start !== undefined && !DATE.test(start)) || (end !== undefined && !DATE.test(end))) return res.status(400).json({ ok: false, code: 'INVALID_DATE' });
  const token = process.env.TRAVELPAYOUTS_TOKEN;
  if (!token) return res.status(503).json({ ok: false, code: 'PRICES_NOT_CONNECTED' });
  const today = new Date().toISOString().slice(0, 10);

  try {
    if (destination === undefined) {
      const from = METRO[origin] || origin;
      if (req.query.more === '1') {
        const list = await deals(from, req.query.lang === 'en' ? 'en' : 'es', token, today);
        res.setHeader('Cache-Control', 'public, s-maxage=10800, stale-while-revalidate=21600');
        return res.status(200).json({ ok: true, prices: list });
      }
      const results = await Promise.allSettled(FEATURED.filter(code => (METRO[code] || code) !== from).map(async code => {
        const rows = await search({ origin: from, destination: METRO[code] || code, one_way: 'true', direct: 'false', limit: '30' }, token, today);
        return rows.length ? { code, ...rows.reduce((a, b) => b.price < a.price ? b : a) } : null;
      }));
      if (results.every(r => r.status === 'rejected')) throw results[0].reason;
      res.setHeader('Cache-Control', 'public, s-maxage=10800, stale-while-revalidate=21600');
      return res.status(200).json({ ok: true, prices: results.map(r => r.value).filter(Boolean) });
    }
    // Without dates (destination pages) search the whole city, so the price matches the homepage.
    const base = { origin: start ? origin : METRO[origin] || origin, destination: start ? destination : METRO[destination] || destination, one_way: end ? 'false' : 'true', direct: direct === '1' ? 'true' : 'false', limit: start ? '100' : '30' };
    let exact = Boolean(start), nearby = false;
    // Ask for everything at once, so the visitor waits for one round of answers.
    const city = { ...base, origin: METRO[origin] || origin, destination: METRO[destination] || destination };
    const quiet = promise => promise.catch(() => []);
    const first = search({ ...base, ...(start && { departure_at: start }), ...(end && { return_at: end }) }, token, today);
    const month = !start ? [] : quiet(end ? search({ ...city, departure_at: start.slice(0, 7), return_at: end.slice(0, 7) }, token, today) : near(city, start, token, today));
    const ways = !end || !start ? [[], []] : Promise.all([quiet(near(city, start, token, today)), quiet(near({ ...city, origin: city.destination, destination: city.origin }, end, token, today))]);
    const any = !start ? [] : quiet(search({ ...city, limit: '30' }, token, today));
    let rows = await first, legs = null;
    if (!rows.length && start) {
      exact = false;
      const inMonth = await month;
      const close = inMonth.filter(r => daysBetween(r.departureDate, start) <= 5 && (!end || (r.returnDate && daysBetween(r.returnDate, end) <= 5)));
      if (close.length) { rows = close; nearby = true; }
      else {
        // No return fare near the dates: show each way on its own, or fares for other dates.
        const [out, back] = await ways;
        if (out.length && back.length) legs = { out: cheapest(out, 3), back: cheapest(back, 3) };
        rows = inMonth.length ? inMonth : await any;
      }
    }
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=7200');
    return res.status(200).json({ ok: true, exact, nearby, legs, prices: cheapest(rows, 6) });
  } catch (error) {
    console.error('Flight prices unavailable:', error.message);
    return res.status(502).json({ ok: false, code: 'PRICES_UNAVAILABLE' });
  }
};
module.exports.FEATURED = FEATURED;
