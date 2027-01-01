(() => {
  const { t: T, base, city, spanish, PLACES } = window.GoHolidayText;
  const params = new URLSearchParams(window.location.search);
  window.GoHolidayLive.restore(params);
  const type = params.get('type') || 'flights';
  const from = (spanish && PLACES[params.get('fromCode')]?.[0]) || params.get('from') || '';
  const to = params.get('to') || T('Your destination');
  const via = params.get('via') || '';
  const start = params.get('start') || '';
  const end = params.get('end') || '';
  const travellers = params.get('travellers') || '2';
  const children = params.get('children') || '0';
  const rooms = params.get('rooms') || '1';
  const cabin = params.get('cabin') || 'economy';
  const trip = params.get('trip') || 'roundtrip';
  const direct = params.get('direct') === '1';
  const editUrl = base + '/?' + params + '#search';
  const labels = { flights: T('Flights'), stays: T('Stays'), packages: T('Flight + stay') };
  const title = labels[type] || labels.flights;
  const cabinLabels = { economy: T('Economy'), premium_economy: T('Premium economy'), business: T('Business'), first: T('First class') };
  const trips = window.GoHolidayTrips;
  const toCode = params.get('toCode');
  const place = city(trips.key(toCode), trips.CITIES[trips.key(toCode)]?.[1] || to);
  document.title = title + ': ' + place + ' | GoHoliday';
  const nice = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso) ? trips.day(iso) : '';
  document.getElementById('results-title').textContent = type === 'stays' ? T('Stay in {0}', place) : from ? T('{0} to {1}', from, place) : T('Your trip to {0}', place);
  document.getElementById('year').textContent = new Date().getFullYear();
  const people = (n, one, many) => n === '1' ? T('1 ' + one) : T('{0} ' + many, n);
  const facts = [title,
    nice(start) ? (nice(end) ? T('{0} to {1} (dates)', nice(start), nice(end)) : nice(start)) : T('No dates chosen'),
    people(travellers, 'adult', 'adults') + (children !== '0' ? ', ' + people(children, 'child', 'children') : ''),
    ...(type !== 'flights' ? [people(rooms, 'room', 'rooms')] : []),
    ...(type !== 'stays' ? [cabinLabels[cabin] || cabin] : []),
    ...(via ? [T('Then {0}', via)] : []), ...(direct ? [T('Direct flights only')] : [])];
  const summary = document.getElementById('search-summary');
  facts.forEach(text => { const li = document.createElement('li'); li.textContent = text; summary.append(li); });
  const change = document.createElement('li'); const changeLink = document.createElement('a'); changeLink.href = editUrl; changeLink.textContent = T('Change search'); change.append(changeLink); summary.append(change);
  const photo = trips.PHOTOS[trips.key(toCode)];
  if (photo) {
    const img = new Image(); img.alt = ''; img.decoding = 'async'; img.fetchPriority = 'high';
    const src = w => 'https://images.unsplash.com/photo-' + photo + '?auto=format&fit=crop&w=' + w + '&q=70';
    img.sizes = '100vw'; img.srcset = [640, 1080, 1600].map(w => src(w) + ' ' + w + 'w').join(', '); img.src = src(1080);
    document.getElementById('trip-hero').prepend(img);
  }

  const content = document.getElementById('results-content');
  function card(icon, heading, text, label, href, notes = []) {
    const box = document.createElement('article'); box.className = 'offer';
    const mark = document.createElement('span'); mark.className = 'notice-icon'; mark.textContent = icon; mark.setAttribute('aria-hidden', 'true');
    const body = document.createElement('div');
    const h = document.createElement('h2'); h.textContent = heading;
    const p = document.createElement('p'); p.textContent = text;
    const link = document.createElement('a'); link.className = 'results-button'; link.textContent = label;
    const external = href.startsWith('https:');
    link.href = external ? trips.partner(href) : href;
    if (external) { link.target = '_blank'; link.rel = 'sponsored noopener'; }
    body.append(h, p, link);
    if (notes.length) { const n = document.createElement('small'); n.textContent = notes.join(' '); body.append(n); }
    box.append(mark, body); content.append(box); return box;
  }
  function showFares(box) {
    const wait = document.createElement('div'); wait.className = 'fare-wait';
    const button = box.querySelector('.results-button'); button.before(wait);
    const oneWay = trip === 'oneway' || !end;
    const q = new URLSearchParams({ origin: params.get('fromCode'), destination: toCode, ...(start && { start }), ...(!oneWay && { end }), ...(direct && { direct: '1' }) });
    fetch('/api/travel/prices?' + q, { signal: AbortSignal.timeout(20000) }).then(r => r.ok ? r.json() : Promise.reject()).then(data => {
      const p = box.querySelector('p'), list = (rows, one) => window.GoHolidayFares.list(rows, { oneWay: one, cabin, adults: travellers, children, today });
      if (data.legs) {
        const part = (title, rows) => { const d = document.createElement('div'), h = document.createElement('h3'); h.textContent = title; d.className = 'fare-leg'; d.append(h, list(rows, true)); return d; };
        p.textContent = T('Recent prices for each way, close to your dates.') + ' ' + T('Per adult. Found by travellers on Aviasales, and they can change.');
        wait.replaceWith(part(T('Outbound flight'), data.legs.out), part(T('Return flight'), data.legs.back)); button.textContent = T('See all flights'); return;
      }
      if (!data.prices.length) { p.textContent = T('No recent price for this route yet. Open the search to see today’s prices.'); wait.remove(); return; }
      p.textContent = (data.exact ? T('Recent prices for your dates.') : data.nearby ? T('Recent prices for nearby dates.') : T('Recent prices for other dates.')) + ' ' + T(oneWay ? 'Per adult, one way. Found by travellers on Aviasales, and they can change.' : 'Per adult, return. Found by travellers on Aviasales, and they can change.');
      wait.replaceWith(list(data.prices, oneWay)); button.textContent = T('See all flights');
    }).catch(() => wait.remove());
  }
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  if (type !== 'stays') {
    const flight = window.GoHolidayFlights.build({
      trip, start, end, cabin, adults: travellers, children,
      fromCode: params.get('fromCode'), toCode, viaCode: params.get('viaCode')
    }, today);
    if (!flight.ok) {
      card('✈', T('We need one more detail for your flight'), flight.reason === 'travellers'
        ? T('One booking can have up to 9 travellers. Please change your group size.')
        : T('Please choose two different airports from the list, so we can find the right flights.'), T('Change your search'), editUrl);
    } else {
      const notes = [T('Opens Aviasales, our flight partner, in a new tab. You book and pay with the airline or travel agency you choose there.')];
      if (children !== '0') notes.push(T('Check the children’s ages before you book.'));
      if (direct) notes.push(T('Choose “direct” in the filters there to see direct flights only.'));
      const box = card('✈', T('Your flights'), flight.dated ? T('See current flights and prices for your dates.') : T('Your route is filled in. Choose your dates on the next page to see prices.'),
        flight.dated ? T('See flights and prices') : T('Choose dates and see prices'), flight.url, notes);
      box.classList.add('wide');
      const fallback = () => { box.hidden = false; if (trip !== 'multicity' && cabin === 'economy') showFares(box); };
      const live = document.createElement('section'); live.className = 'live-flights' + (type === 'packages' ? ' last' : ''); box.before(live); box.hidden = true;
      if (!window.GoHolidayLive.start(live, flight, fallback)) { live.remove(); fallback(); }
    }
  }
  if (type !== 'flights') {
    const stay = trips.hotel({ toCode, start, end, adults: travellers, rooms }, today);
    if (stay.ok) {
      const notes = [T('Opens Klook, our hotel partner, in a new tab. You book and pay there.')];
      if (children !== '0') notes.push(T('Add your children and their ages there, so the price is right.'));
      if (type === 'packages') notes.push(T('Flight and hotel are two separate bookings with separate conditions, not a package holiday.'));
      card('⌂', T('Hotels in {0}', place), stay.dated ? T('See available hotels and prices for your dates.') : T('Choose your dates on the next page to see prices.'), T('See hotels and prices'), stay.url, notes);
    } else if (/^[A-Z]{3}$/.test(toCode || '')) {
      card('⌂', T('Hotels in {0}', place), T('Type {0} in the search field on the next page and choose your dates.', place), T('Search hotels'), trips.klookHotels(), [T('Opens Klook, our hotel partner, in a new tab. You book and pay there.')]);
    } else card('⌂', T('Choose a city for your hotel'), T('Please choose a destination from the list, so we can find the right hotels.'), T('Change your search'), editUrl);
  }
  const todo = trips.activities(toCode);
  if (todo.ok) card('✦', T('Things to do in {0}', place), T('Tickets, tours and day trips you can book before you leave.'), T('See things to do'), todo.url, [T('Opens Klook in a new tab.')]);
  else if (/^[A-Z]{3}$/.test(toCode || '')) card('✦', T('Things to do in {0}', place), T('Tickets, tours and day trips you can book before you leave.'), T('See things to do'), trips.klookSearch(place), [T('Opens Klook in a new tab.')]);
})();
