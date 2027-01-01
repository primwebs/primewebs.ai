// Optional tools (Travelpayouts Drive and saved searches) run only after the visitor accepts.
(() => {
  const { t: T, base } = window.GoHolidayText;
  const KEY = 'goholiday-consent';
  let choice = null;
  try { choice = localStorage.getItem(KEY); } catch { /* storage unavailable: ask on each visit */ }
  const load = () => {
    if (document.getElementById('tp-drive')) return;
    const s = document.createElement('script');
    s.id = 'tp-drive'; s.async = true; s.src = 'https://emrldco.com/NjEyOTY4.js?t=612968';
    document.head.append(s);
  };
  window.GoHolidayConsent = { accepted: () => choice === 'yes' };
  const banner = document.createElement('section');
  banner.className = 'consent'; banner.setAttribute('aria-label', T('Cookie choices'));
  banner.innerHTML = '<p>' + T('We would like to use optional cookies to save your searches and measure travel offers. The site works without them.') + ' <a href="' + base + '/privacy.html">' + T('Read more') + '</a></p><div><button type="button" data-choice="no">' + T('Reject') + '</button><button type="button" data-choice="yes">' + T('Accept') + '</button></div>';
  banner.hidden = choice === 'yes' || choice === 'no';
  banner.addEventListener('click', e => {
    const next = e.target.dataset?.choice; if (!next) return;
    const wasOn = choice === 'yes'; choice = next;
    try { localStorage.setItem(KEY, next); } catch { /* keep for this page only */ }
    banner.hidden = true;
    if (next === 'yes') load();
    else if (wasOn) fetch('/api/travel/guest', { method: 'DELETE' }).catch(() => {}).finally(() => location.reload());
  });
  document.body.append(banner);
  document.querySelectorAll('[data-cookie-settings]').forEach(b => b.addEventListener('click', () => { banner.hidden = false; banner.querySelector('button').focus(); }));
  if (choice === 'yes') load();
})();
