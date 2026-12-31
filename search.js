(() => {
  const params = new URLSearchParams(window.location.search);
  const type = params.get('type') || 'flights';
  const from = params.get('from') || '';
  const to = params.get('to') || 'Your destination';
  const via = params.get('via') || '';
  const start = params.get('start') || '';
  const end = params.get('end') || '';
  const travellers = params.get('travellers') || '2';
  const children = params.get('children') || '0';
  const rooms = params.get('rooms') || '1';
  const cabin = params.get('cabin') || 'economy';
  const trip = params.get('trip') || 'roundtrip';
  const direct = params.get('direct') === '1';
  const labels = { flights: 'Flights', stays: 'Stays', packages: 'Flight + stay' };
  const title = labels[type] || labels.flights;
  const cabinLabels = { economy: 'Economy', premium_economy: 'Premium economy', business: 'Business', first: 'First class' };
  document.title = title + ' to ' + to + ' | GoHoliday';
  const trips = window.GoHolidayTrips;
  const toCode = params.get('toCode');
  const place = trips.CITIES[toCode]?.[1] || to;
  const nice = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso) ? trips.day(iso) : '';
  document.getElementById('results-title').textContent = type === 'stays' ? 'Stay in ' + place : (from ? from + ' to ' : 'Your trip to ') + place;
  document.getElementById('year').textContent = new Date().getFullYear();
  const people = (n, one, many) => n + ' ' + (n === '1' ? one : many);
  const facts = [title,
    nice(start) ? nice(start) + (nice(end) ? ' to ' + nice(end) : '') : 'No dates chosen',
    people(travellers, 'adult', 'adults') + (children !== '0' ? ', ' + people(children, 'child', 'children') : ''),
    ...(type !== 'flights' ? [people(rooms, 'room', 'rooms')] : []),
    ...(type !== 'stays' ? [cabinLabels[cabin] || cabin] : []),
    ...(via ? ['Then ' + via] : []), ...(direct ? ['Direct flights only'] : [])];
  const summary = document.getElementById('search-summary');
  facts.forEach(text => { const li = document.createElement('li'); li.textContent = text; summary.append(li); });
  const change = document.createElement('li'); const changeLink = document.createElement('a'); changeLink.href = '/'; changeLink.textContent = 'Change search'; change.append(changeLink); summary.append(change);
  const photo = trips.PHOTOS[toCode];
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
    fetch('/api/travel/prices?' + q, { signal: AbortSignal.timeout(9000) }).then(r => r.ok ? r.json() : Promise.reject()).then(data => {
      if (!data.prices.length) { wait.remove(); return; }
      const list = document.createElement('ul'); list.className = 'fares';
      data.prices.forEach(fare => {
        const link = window.GoHolidayFlights.build({ trip: oneWay ? 'oneway' : 'roundtrip', fromCode: fare.from, toCode: fare.to, start: fare.departureDate, end: fare.returnDate, cabin, adults: travellers, children }, today);
        if (!link.ok) return;
        const li = document.createElement('li'); const a = document.createElement('a'); a.className = 'fare'; a.href = trips.partner(link.url); a.target = '_blank'; a.rel = 'sponsored noopener';
        const stops = n => n === 0 ? 'direct' : n + (n === 1 ? ' stop' : ' stops');
        const info = document.createElement('span'); const b = document.createElement('b'); b.textContent = trips.airline(fare.airline) + ', ' + fare.from + ' to ' + fare.to;
        const when = document.createElement('span'); when.textContent = 'Out ' + trips.day(fare.departureDate) + ' ' + fare.departureTime + ', ' + stops(fare.stops) + (fare.returnDate ? '. Back ' + trips.day(fare.returnDate) + ' ' + fare.returnTime + ', ' + stops(fare.returnStops) : '');
        info.append(b, when); const price = document.createElement('strong'); price.textContent = '€' + fare.price; const go = document.createElement('i'); go.textContent = 'Check';
        a.append(info, price, go); li.append(a); list.append(li);
      });
      const p = box.querySelector('p');
      p.textContent = (data.exact ? 'Recent prices for your dates.' : 'Recent prices for nearby dates.') + ' Per adult, ' + (oneWay ? 'one way' : 'return') + '. Found by travellers on Aviasales, and they can change.';
      wait.replaceWith(list); button.textContent = 'See all flights';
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
      card('✈', 'We need one more detail for your flight', flight.reason === 'travellers'
        ? 'One booking can have up to 9 travellers. Please change your group size.'
        : 'Please choose two different airports from the list, so we can find the right flights.', 'Change your search', '/');
    } else {
      const notes = ['Opens Aviasales, our flight partner, in a new tab. You book and pay with the airline or travel agency you choose there.'];
      if (children !== '0') notes.push('Check the children’s ages before you book.');
      if (direct) notes.push('Choose “direct” in the filters there to see direct flights only.');
      const box = card('✈', 'Your flights', flight.dated ? 'See current flights and prices for your dates.' : 'Your route is filled in. Choose your dates on the next page to see prices.',
        flight.dated ? 'See flights and prices' : 'Choose dates and see prices', flight.url, notes);
      box.classList.add('wide');
      if (trip !== 'multicity' && cabin === 'economy') showFares(box);
    }
  }
  if (type !== 'flights') {
    const stay = trips.hotel({ toCode, start, end, adults: travellers, rooms }, today);
    if (stay.ok) {
      const notes = ['Opens Klook, our hotel partner, in a new tab. You book and pay there.'];
      if (children !== '0') notes.push('Add your children and their ages there, so the price is right.');
      if (type === 'packages') notes.push('Flight and hotel are two separate bookings with separate conditions, not a package holiday.');
      card('⌂', 'Hotels in ' + stay.city, stay.dated ? 'See available hotels and prices for your dates.' : 'Choose your dates on the next page to see prices.', 'See hotels and prices', stay.url, notes);
    } else card('⌂', 'Choose a city for your hotel', 'Please choose a destination from the list, so we can find the right hotels.', 'Change your search', '/');
  }
  const todo = trips.activities(toCode);
  if (todo.ok) card('✦', 'Things to do in ' + todo.city, 'Tickets, tours and day trips you can book before you leave.', 'See things to do', todo.url, ['Opens Klook in a new tab.']);
})();
