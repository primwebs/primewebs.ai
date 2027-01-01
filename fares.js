// Shows real fares from /api/travel/prices as a list of partner links.
(() => {
  const trips = window.GoHolidayTrips, { t: T, price: money } = window.GoHolidayText;
  const stops = n => n === 0 ? T('direct') : n === 1 ? T('1 stop') : T('{0} stops', n);
  function list(prices, { oneWay, cabin = 'economy', adults = '1', children = '0', today }) {
    const ul = document.createElement('ul'); ul.className = 'fares';
    prices.forEach(fare => {
      const link = window.GoHolidayFlights.build({ trip: oneWay ? 'oneway' : 'roundtrip', fromCode: fare.from, toCode: fare.to, start: fare.departureDate, end: fare.returnDate, cabin, adults, children }, today);
      if (!link.ok) return;
      const li = document.createElement('li'); const a = document.createElement('a'); a.className = 'fare'; a.href = trips.partner(link.url); a.target = '_blank'; a.rel = 'sponsored noopener';
      const info = document.createElement('span'); const b = document.createElement('b'); b.textContent = T('{0}, {1} to {2}', trips.airline(fare.airline), fare.from, fare.to);
      const when = document.createElement('span'); when.textContent = (oneWay ? '' : T('Out') + ' ') + trips.day(fare.departureDate) + ' ' + fare.departureTime + ', ' + stops(fare.stops) + (fare.returnDate ? '. ' + T('Back') + ' ' + trips.day(fare.returnDate) + ' ' + fare.returnTime + ', ' + stops(fare.returnStops) : '');
      info.append(b, when); const price = document.createElement('strong'); price.textContent = money(fare.price); const go = document.createElement('i'); go.textContent = T('Check');
      a.append(info, price, go); li.append(a); ul.append(li);
    });
    return ul;
  }
  window.GoHolidayFares = { list };
})();
