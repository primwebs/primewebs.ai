(() => {
  const form = document.getElementById('travel-search');
  if (!form) return;
  const tabs = [...document.querySelectorAll('.search-tab')];
  const origin = document.getElementById('origin');
  const destination = document.getElementById('destination');
  const departure = document.getElementById('departure');
  const returnDate = document.getElementById('return');
  const originField = document.querySelector('.origin-field');
  const returnField = document.querySelector('.return-field');
  const swap = document.getElementById('swap-route');
  const guestLabel = document.getElementById('guest-label');
  const startLabel = document.getElementById('start-date-label');
  const endLabel = document.getElementById('end-date-label');
  const submit = form.querySelector('.search-button');
  let mode = 'flights';
  const travellers = document.getElementById('travellers');
  const directOption = document.querySelector('.checkbox-line');
  const flightOptions = ['1 traveller','2 travellers','3 travellers','4 travellers','5 travellers','6 travellers'];
  const stayOptions = ['1 guest · 1 room','2 guests · 1 room','2 guests · 2 rooms','3 guests · 1 room','4 guests · 2 rooms','5 guests · 2 rooms','6 guests · 3 rooms'];
  const setOptions = (items, selected) => { travellers.innerHTML = items.map((item, index) => '<option value="' + (mode === 'stays' ? item : index + 1) + '"' + (index === selected ? ' selected' : '') + '>' + item + '</option>').join(''); };

  document.getElementById('year').textContent = new Date().getFullYear();

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  departure.min = localToday;
  returnDate.min = localToday;
  departure.addEventListener('change', () => { returnDate.min = departure.value || localToday; });

  tabs.forEach(tab => tab.addEventListener('click', () => {
    mode = tab.dataset.mode;
    tabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-selected', String(active));
    });
    const stays = mode === 'stays';
    originField.hidden = stays;
    swap.hidden = stays;
    returnField.hidden = !stays && mode !== 'packages';
    guestLabel.textContent = stays ? 'Guests & rooms' : 'Travellers';
    setOptions(stays ? stayOptions : flightOptions, stays ? 1 : 1);
    directOption.hidden = stays;
    startLabel.textContent = stays ? 'Check-in' : 'Departure';
    endLabel.textContent = stays ? 'Check-out' : 'Return';
    submit.innerHTML = (stays ? 'Search stays' : mode === 'packages' ? 'Find a trip' : 'Search flights') + ' <span>→</span>';
    origin.required = !stays;
    origin.placeholder = stays ? 'Not needed for stays' : 'City or airport';
    destination.placeholder = stays ? 'City, hotel or destination' : 'Where do you want to go?';
  }));

  swap.addEventListener('click', () => {
    const value = origin.value;
    origin.value = destination.value;
    destination.value = value;
  });

  document.querySelectorAll('[data-place]').forEach(card => card.addEventListener('click', () => {
    destination.value = card.dataset.place;
    document.getElementById('search').scrollIntoView({ behavior: 'smooth', block: 'center' });
    destination.focus({ preventScroll: true });
  }));

  const menu = document.querySelector('.mobile-menu');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    document.querySelector('.main-nav').classList.toggle('nav-open', open);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!destination.value.trim()) { destination.focus(); return; }
    if (mode !== 'stays' && !origin.value.trim()) { origin.focus(); return; }
    if (departure.value && returnDate.value && returnDate.value < departure.value) {
      returnDate.setCustomValidity('Return/check-out must be after departure/check-in.');
      returnDate.reportValidity();
      returnDate.addEventListener('change', () => returnDate.setCustomValidity(''), { once: true });
      return;
    }
    const params = new URLSearchParams({
      type: mode,
      from: origin.value.trim(),
      to: destination.value.trim(),
      start: departure.value,
      end: returnDate.value,
      travellers: document.getElementById('travellers').value,
      direct: document.getElementById('direct-only').checked ? '1' : '0'
    });
    window.location.href = '/search.html?' + params.toString();
  });
})();