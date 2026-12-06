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
  document.title = title + ' to ' + to + ' | PrimeWebs Travel';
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
})();