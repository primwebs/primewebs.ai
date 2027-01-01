// Live flight offers on our own results page (Travelpayouts White Label widget).
// The widget reads the trip from "flightSearch" in the address and draws its offers in #tpwl-tickets.
(() => {
  const SOURCE = 'https://tpwidg.com/wl_web/main.js?wl_id=26793';
  // Returns false when the trip cannot be searched live. onFail runs when the widget does not start.
  function start(box, flight, onFail) {
    const code = flight.ok && flight.dated && flight.url.match(/\/search\/([A-Za-z0-9]+)$/)?.[1];
    if (!code) return false;
    const url = new URL(location.href); url.searchParams.set('flightSearch', code); history.replaceState(null, '', url);
    const tickets = document.createElement('div'); tickets.id = 'tpwl-tickets'; box.append(tickets);
    let failed = false; const fail = () => { if (!failed && !tickets.children.length) { failed = true; box.remove(); onFail(); } };
    const script = document.createElement('script'); script.type = 'module'; script.async = true; script.src = SOURCE; script.onerror = fail;
    document.head.append(script); setTimeout(fail, 12000);
    return true;
  }
  window.GoHolidayLive = { start };
})();
