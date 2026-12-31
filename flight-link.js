// Turns a GoHoliday search into an Aviasales flight-search address.
// Format: https://support.travelpayouts.com/hc/en-us/articles/5711895629714
// The Travelpayouts Drive script on the page adds the partner ID to the link.
(function (root) {
  const IATA = /^[A-Z]{3}$/;
  const CABINS = { economy: '', premium_economy: 'w', business: 'c', first: 'f' };
  const DAY = 86400000;
  // The address carries day and month but no year, so only dates within the next
  // 330 days are unambiguous.
  function ddmm(value, today) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return '';
    const date = Date.parse(value + 'T00:00:00Z');
    if (Number.isNaN(date) || new Date(date).toISOString().slice(0, 10) !== value) return '';
    const start = Date.parse(today + 'T00:00:00Z');
    if (date < start || date > start + 330 * DAY) return '';
    return value.slice(8, 10) + value.slice(5, 7);
  }
  function build(search, today) {
    const { trip, fromCode, toCode, viaCode, start, end } = search;
    if (!IATA.test(fromCode || '') || !IATA.test(toCode || '') || fromCode === toCode) return { ok: false, reason: 'airports' };
    const adults = Number(search.adults), children = Number(search.children);
    if (!Number.isInteger(adults) || adults < 1 || !Number.isInteger(children) || children < 0 || adults + children > 9) return { ok: false, reason: 'travellers' };
    const people = (CABINS[search.cabin] || '') + adults + (children || '');
    const form = route => ({ ok: true, dated: false, url: 'https://www.aviasales.com/?params=' + route + people });
    if (trip === 'multicity') {
      if (!IATA.test(viaCode || '') || viaCode === toCode) return { ok: false, reason: 'airports' };
      return form(fromCode + toCode + viaCode);
    }
    const out = ddmm(start, today);
    const back = trip === 'oneway' ? '' : ddmm(end, today);
    if (!out || (trip !== 'oneway' && (!back || end < start))) return form(fromCode + toCode);
    return { ok: true, dated: true, url: 'https://www.aviasales.com/search/' + fromCode + out + toCode + back + people };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { build };
  else root.GoHolidayFlights = { build };
})(typeof window === 'undefined' ? globalThis : window);
