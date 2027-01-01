// Hotel, activity and partner links. Klook city numbers come from Klook's own city pages.
(function (root) {
  const CITIES = {
    AGP: [35920, 'Malaga'], MAD: [109, 'Madrid'], BCN: [108, 'Barcelona'], SVQ: [122, 'Seville'], ALC: [702164, 'Alicante'],
    VLC: [381, 'Valencia'], PMI: [128076, 'Palma'], GRX: [495, 'Granada'], CPH: [141, 'Copenhagen'], LHR: [106, 'London'],
    LGW: [106, 'London'], CDG: [107, 'Paris'], ORY: [107, 'Paris'], BER: [103, 'Berlin'], FRA: [112049, 'Frankfurt'],
    MUC: [118, 'Munich'], FCO: [92, 'Rome'], CTA: [57478, 'Catania'], MXP: [79468, 'Milan'], LIS: [308, 'Lisbon'], AMS: [90, 'Amsterdam'],
    BRU: [306, 'Brussels'], DUB: [281, 'Dublin'], OTP: [348, 'Bucharest'], IST: [186, 'Istanbul'], JFK: [93, 'New York'],
    DXB: [78, 'Dubai'], HND: [28, 'Tokyo'], SIN: [6, 'Singapore'], BKK: [4, 'Bangkok'], YYZ: [535, 'Toronto']
  };
  // City codes and nearby airports use the same city page.
  const SAME = { LON: 'LHR', STN: 'LHR', LTN: 'LHR', LCY: 'LHR', SEN: 'LHR', PAR: 'CDG', BVA: 'CDG', ROM: 'FCO', CIA: 'FCO', MIL: 'MXP', LIN: 'MXP', BGY: 'MXP', NYC: 'JFK', EWR: 'JFK', LGA: 'JFK', TYO: 'HND', NRT: 'HND', BUH: 'OTP', BBU: 'OTP', YTO: 'YYZ', YTZ: 'YYZ', SAW: 'IST', DMK: 'BKK', DWC: 'DXB' };
  const key = code => SAME[code] || code;
  const PROGRAMS = { 'www.aviasales.com': [100, 4114], 'www.klook.com': [137, 4110] };
  // Travelpayouts link template: the partner ID is in the link itself, so no cookie script is needed.
  function partner(url) {
    const program = PROGRAMS[new URL(url).hostname];
    if (!program) throw new Error('Unknown partner');
    return 'https://tp.media/r?' + new URLSearchParams({ marker: '818027', trs: '612968', p: program[1], u: url, campaign_id: program[0] });
  }
  const validDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
  // Klook has the same pages in Spanish.
  const spanish = root.document?.documentElement.lang === 'es', text = root.GoHolidayText;
  function hotel(search, today, klook = spanish ? 'es' : 'en-US') {
    const city = CITIES[key(search.toCode)];
    if (!city) return { ok: false, reason: 'city' };
    const count = (v, max) => Math.min(Math.max(Number.parseInt(v, 10) || 1, 1), max);
    const adults = count(search.adults, 9);
    const q = new URLSearchParams({ room_num: Math.min(count(search.rooms, 8), adults), adult_num: adults, child_num: 0, age: '', stype: 'city', svalue: city[0], override: city[1], title: city[1], city_id: city[0] });
    const dated = validDate(search.start) && validDate(search.end) && search.start >= today && search.end > search.start;
    if (dated) { q.set('check_in', search.start); q.set('check_out', search.end); }
    return { ok: true, dated, city: city[1], url: 'https://www.klook.com/' + klook + '/hotels/searchresult/?' + q };
  }
  function activities(code, klook = spanish ? 'es' : 'en-US') {
    const city = CITIES[key(code)];
    // Klook has no activities page for Alicante.
    return city && code !== 'ALC' ? { ok: true, city: city[1], url: 'https://www.klook.com/' + klook + '/destination/c' + city[0] + '-' + city[1].toLowerCase().replace(/ /g, '-') + '/1-things-to-do/' } : { ok: false };
  }
  // Places without a fixed Klook page: open Klook's own search.
  const klookSearch = (name, klook = spanish ? 'es' : 'en-US') => 'https://www.klook.com/' + klook + '/search/result/?' + new URLSearchParams({ query: name });
  const klookHotels = (klook = spanish ? 'es' : 'en-US') => 'https://www.klook.com/' + klook + '/hotels/';
  const AIRLINES = { A3: 'Aegean', AF: 'Air France', AY: 'Finnair', AZ: 'ITA Airways', BA: 'British Airways', BT: 'airBaltic', D8: 'Norwegian', DY: 'Norwegian', EI: 'Aer Lingus', EK: 'Emirates', EW: 'Eurowings', FR: 'Ryanair', HV: 'Transavia', IB: 'Iberia', KL: 'KLM', LH: 'Lufthansa', LO: 'LOT', LS: 'Jet2', LX: 'SWISS', OS: 'Austrian', PC: 'Pegasus', QR: 'Qatar Airways', RO: 'TAROM', SK: 'SAS', SN: 'Brussels Airlines', SQ: 'Singapore Airlines', TK: 'Turkish Airlines', TO: 'Transavia', TP: 'TAP Air Portugal', U2: 'easyJet', UX: 'Air Europa', V7: 'Volotea', VY: 'Vueling', W4: 'Wizz Air', W6: 'Wizz Air' };
  const airline = code => AIRLINES[code] || (code ? text.t('Airline {0}', code) : text.t('Airline shown at booking'));
  const PHOTOS = { FCO: '1552832230-c0197dd311b5', BER: '1560969184-10fe8719e047', BCN: '1583422409516-2895a77efded', OTP: '1689655451590-be38de8003e2', LIS: '1754995679551-1b9ad336d0d0', CDG: '1502602898657-3e91760cbb34', ORY: '1502602898657-3e91760cbb34', CTA: '1791945015071-c827ce22a9a5' };
  const day = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString(text?.locale || 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
  const api = { key, klookSearch, klookHotels, airline, PHOTOS, day, CITIES, partner, hotel, activities };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GoHolidayTrips = api;
})(typeof window === 'undefined' ? globalThis : window);
