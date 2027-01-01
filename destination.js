// Destination pages: the trip box and recent fares.
(() => {
  const form = document.getElementById('place-search'), $ = s => document.querySelector(s);
  const from = $('#place-from'), code = form.dataset.code, place = form.dataset.place;
  $('#year').textContent = new Date().getFullYear();
  const wanted = new URLSearchParams(location.search).get('from');
  if ([...from.options].some(o => o.value === wanted && !o.disabled)) from.value = wanted;
  const dates = window.GoHolidayCalendar.attach($('.dates-field'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const type = e.submitter?.value || 'flights';
    if (!dates.complete(type === 'flights')) return;
    const start = $('#departure').value, end = $('#return').value;
    location.href = window.GoHolidayText.base + '/search.html?' + new URLSearchParams({ type, trip: 'roundtrip', from: from.selectedOptions[0].textContent, fromCode: from.value, to: place, toCode: code, start, end, travellers: $('#place-adults').value, children: '0', rooms: '1', cabin: 'economy', direct: '0' });
  });
  const box = $('#place-fares'), slot = $('#place-fare-list'), now = new Date(), today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  let run = 0;
  async function load() {
    const mine = ++run; box.hidden = true;
    try {
      const r = await fetch('/api/travel/prices?' + new URLSearchParams({ origin: from.value, destination: code }));
      if (!r.ok) return;
      const { prices } = await r.json(); if (mine !== run || !prices.length) return;
      slot.replaceChildren(window.GoHolidayFares.list(prices, { oneWay: true, today }));
      $('#place-fares-from').textContent = from.selectedOptions[0].textContent; box.hidden = false;
    } catch { /* no prices: the search box still works */ }
  }
  from.addEventListener('change', load); load();
})();
