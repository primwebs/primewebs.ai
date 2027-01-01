// Live flight offers on our own results page (Travelpayouts White Label widget).
// The widget reads the trip from "flightSearch" in the address and draws its offers in #tpwl-tickets.
(() => {
  const SOURCE = 'https://tpwidg.com/wl_web/main.js?wl_id=26793';
  const DATE_CODE = /^([A-Z]{3})(\d{4})([A-Z]{3})(\d{4})?([cwf]?)(\d)(\d?)\d?$/;
  // The widget may reload the page with only its own code: rebuild the trip from it.
  function restore(params) {
    if (params.get('toCode')) { params.delete('flightSearch'); try { sessionStorage.setItem('goholiday-trip', String(params)); } catch { /* names fall back to codes */ } return; }
    const m = (params.get('flightSearch') || '').match(DATE_CODE); if (!m) return;
    let last = new URLSearchParams(); try { last = new URLSearchParams(sessionStorage.getItem('goholiday-trip') || ''); } catch { /* no saved trip */ }
    const today = new Date().toLocaleDateString('sv-SE'), iso = v => { if (!v) return ''; const year = Number(today.slice(0, 4)), d = y => y + '-' + v.slice(2) + '-' + v.slice(0, 2); return d(year) >= today ? d(year) : d(year + 1); };
    const same = last.get('fromCode') === m[1] && last.get('toCode') === m[3];
    Object.entries({ type: same ? last.get('type') : 'flights', trip: m[4] ? 'roundtrip' : 'oneway', from: same ? last.get('from') : m[1], fromCode: m[1], to: same ? last.get('to') : m[3], toCode: m[3], start: iso(m[2]), end: iso(m[4]), cabin: { '': 'economy', w: 'premium_economy', c: 'business', f: 'first' }[m[5]], travellers: m[6], children: m[7] || '0', rooms: last.get('rooms') || '1', direct: '0' }).forEach(([k, v]) => params.set(k, v)); params.delete('flightSearch');
  }
  // Until the visitor accepts cookies, the widget may only store the language and currency.
  function holdCookies() {
    const own = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie'); if (!own?.set) return;
    Object.defineProperty(document, 'cookie', { configurable: true, get: () => own.get.call(document), set: v => { if (/^\s*tpwl_/.test(v) || window.GoHolidayConsent?.accepted()) own.set.call(document, v); } });
  }
  // Returns false when the trip cannot be searched live. onFail runs when the widget does not start.
  function start(box, flight, onFail) {
    const code = flight.ok && flight.dated && flight.url.match(/\/search\/([A-Za-z0-9]+)$/)?.[1];
    if (!code) return false;
    history.replaceState(null, '', location.pathname + '?flightSearch=' + code);
    holdCookies();
    const note = document.createElement('p'); note.className = 'live-note'; note.textContent = window.GoHolidayText.t('Live prices for your dates. You book and pay with the airline or agency you choose.');
    // Language and currency of the offers, for this visit only.
    document.cookie = 'tpwl_locale=' + (window.GoHolidayText.spanish ? 'es' : 'en') + ';path=/;SameSite=Lax'; document.cookie = 'tpwl_currency=EUR;path=/;SameSite=Lax';
    const form = document.createElement('div'), tickets = document.createElement('div'); form.id = 'tpwl-search'; tickets.id = 'tpwl-tickets'; box.append(note, form, tickets);
    let failed = false; const fail = () => { if (!failed && !tickets.children.length && !tickets.shadowRoot) { failed = true; box.remove(); onFail(); } };
    const script = document.createElement('script'); script.type = 'module'; script.async = true; script.src = SOURCE; script.onerror = fail;
    document.head.append(script); setTimeout(fail, 20000);
    return true;
  }
  window.GoHolidayLive = { start, restore };
})();
