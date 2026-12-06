(() => {
  const tabs = [...document.querySelectorAll('.search-tab')];
  const form = document.getElementById('travel-search');
  const message = document.getElementById('search-message');
  const destination = document.getElementById('destination');
  const origin = document.getElementById('origin');
  const departure = document.getElementById('departure');
  const returnDate = document.getElementById('return');
  let activeTab = 'flights';

  document.getElementById('year').textContent = new Date().getFullYear();

  tabs.forEach(tab => tab.addEventListener('click', () => {
    activeTab = tab.dataset.tab;
    tabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    const isStay = activeTab === 'stays';
    origin.closest('.field').hidden = isStay;
    document.querySelector('.swap').hidden = isStay;
    document.querySelector('.return-field').hidden = isStay;
    document.querySelector('.guests-field').querySelector('span').textContent = isStay ? 'GUESTS' : 'TRAVELLERS';
    form.querySelector('.search-submit').innerHTML = (isStay ? 'Search stays' : activeTab === 'packages' ? 'Find a trip' : 'Search flights') + ' <span>→</span>';
    destination.placeholder = isStay ? 'City or destination' : 'Where to?';
    message.hidden = true;
  }));

  document.querySelectorAll('[data-destination]').forEach(card => card.addEventListener('click', () => {
    destination.value = card.dataset.destination;
  }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    const place = destination.value.trim();
    if (!place) {
      destination.focus();
      return;
    }
    const query = new URLSearchParams({
      type: activeTab,
      from: origin.value.trim(),
      to: place,
      departure: departure.value,
      return: returnDate.value,
      travellers: document.getElementById('travellers').value
    });
    message.hidden = false;
    message.textContent = 'Your search details are ready. Live flight and hotel results will be connected as soon as the PrimeWebs Travel partner account and approved search tools are configured. No prices or availability are being invented.';
    message.dataset.search = query.toString();
  });

  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  departure.min = localDate;
  returnDate.min = localDate;
  departure.addEventListener('change', () => { returnDate.min = departure.value || localDate; });
})();