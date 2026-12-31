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

  const offerTitle = document.getElementById('offer-title');
  const offerText = document.getElementById('offer-text');
  const action = document.getElementById('offer-action');
  function show(heading, text, label, href, note) {
    offerTitle.textContent = heading;
    offerText.textContent = text;
    action.replaceChildren();
    const link = document.createElement('a');
    link.className = 'results-button';
    link.textContent = label;
    link.href = href;
    if (href.startsWith('https:')) { link.id = 'flight-link'; link.target = '_blank'; link.rel = 'sponsored noopener'; }
    action.append(link);
    if (note) { const p = document.createElement('p'); p.textContent = note; action.append(p); }
  }
  if (type === 'stays') {
    show('Hotel search is not open yet', 'We cannot show hotels yet. You can search for flights today.', 'Search flights', '/');
    return;
  }
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const flight = window.GoHolidayFlights.build({
    trip, start, end, cabin, adults: travellers, children,
    fromCode: params.get('fromCode'), toCode: params.get('toCode'), viaCode: params.get('viaCode')
  }, today);
  if (!flight.ok) {
    show('We need one more detail', flight.reason === 'travellers'
      ? 'One booking can have up to 9 travellers. Please change your group size.'
      : 'Please choose two different airports from the list, so we can find the right flights.', 'Change your search', '/');
    return;
  }
  const notes = ['Opens Aviasales, our flight partner, in a new tab. You book and pay with the airline or travel agency you choose there.'];
  if (children !== '0') notes.push('Check the children’s ages before you book.');
  if (direct) notes.push('Choose “direct” in the filters there to see direct flights only.');
  if (type === 'packages') notes.push('This covers flights only. Hotel search is not open yet.');
  show('Your flight search is ready',
    flight.dated ? 'See current flights and prices for your dates.' : 'Your route is filled in. Choose your dates on the next page to see prices.',
    flight.dated ? 'See flights and prices' : 'Choose dates and see prices', flight.url, notes.join(' '));
})();
