'use strict';

// Cities and airports all over the world, from the public Travelpayouts place search (no token needed).
async function places(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ ok: false }); }
  const term = typeof req.query?.term === 'string' ? req.query.term.trim().toLowerCase() : '';
  const lang = req.query?.lang === 'en' ? 'en' : 'es';
  if (term.length < 2 || term.length > 40) return res.status(400).json({ ok: false, code: 'INVALID_TERM' });
  try {
    const url = 'https://autocomplete.travelpayouts.com/places2?' + new URLSearchParams([['term', term], ['locale', lang], ['types[]', 'city'], ['types[]', 'airport']]);
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) throw new Error('Place search answered ' + response.status);
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error('Unexpected place answer');
    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=604800');
    return res.status(200).json({ ok: true, places: shape(rows) });
  } catch (error) {
    console.error('Place search unavailable:', error.message);
    return res.status(502).json({ ok: false, code: 'PLACES_UNAVAILABLE' });
  }
}

function shape(rows) {
  const clean = rows.filter(r => /^[A-Z]{3}$/.test(r?.code || '') && r.name && (r.type === 'city' || r.type === 'airport'));
  // Show the whole city before its single airports.
  const first = clean[0], whole = first?.type === 'airport' && clean.find(r => r.type === 'city' && r.code === first.city_code);
  const ordered = whole ? [whole, ...clean.filter(r => r !== whole)] : clean;
  const seen = new Set(), text = v => String(v || '').slice(0, 80);
  return ordered.filter(r => !seen.has(r.code) && seen.add(r.code)).slice(0, 8).map(r => ({
    code: r.code, country: text(r.country_name), all: r.type === 'city' && !r.main_airport_name,
    name: text(r.type === 'city' || !r.city_name || r.name.includes(r.city_name) ? r.name : r.city_name + ' ' + r.name),
    detail: text(r.type === 'city' ? r.main_airport_name : r.name)
  }));
}
module.exports = places;
module.exports.shape = shape;
