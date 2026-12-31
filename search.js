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
  document.getElementById('results-title').textContent = type === 'stays' ? 'Stays in ' + to : 'Trips to ' + to;
  document.getElementById('results-summary').textContent = title + ' · ' + (start || 'Dates not selected') + (end ? ' – ' + end : '') + ' · ' + travellers + ' adult(s)' + (children !== '0' ? ', ' + children + ' child(ren)' : '');
  document.getElementById('year').textContent = new Date().getFullYear();
  const rows = [
    ['Travel type', title],
    ['Journey', trip === 'oneway' ? 'One way' : trip === 'multicity' ? 'Multi-city' : 'Round trip'],
    ...(from && type !== 'stays' ? [['From', from]] : []),
    ['Destination', to],
    ...(via ? [['Next stop', via]] : []),
    [type === 'stays' ? 'Check-in' : 'Departure', start || 'Not selected'],
    [type === 'stays' ? 'Check-out' : 'Return', end || 'Not selected'],
    ['Adults', travellers],
    ['Children', children],
    ['Rooms', rooms],
    ...(type !== 'stays' ? [['Cabin class', cabinLabels[cabin] || cabin]] : []),
    ...(direct ? [['Preference', 'Direct flights only']] : [])
  ];
  const summary = document.getElementById('search-summary');
  rows.forEach(([label, value]) => {
    const dt = document.createElement('dt'); dt.textContent = label;
    const dd = document.createElement('dd'); dd.textContent = value;
    summary.append(dt, dd);
  });

  const content = document.getElementById('results-content');
  const trips = window.GoHolidayTrips;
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
    box.append(mark, body); content.append(box);
  }
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const toCode = params.get('toCode');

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
      card('✈', 'Your flights', flight.dated ? 'See current flights and prices for your dates.' : 'Your route is filled in. Choose your dates on the next page to see prices.',
        flight.dated ? 'See flights and prices' : 'Choose dates and see prices', flight.url, notes);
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
