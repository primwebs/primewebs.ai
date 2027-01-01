// One date field for the whole trip: the first click is the start, the second click is the end.
(() => {
  const { t: T, locale } = window.GoHolidayText;
  const DAY = 86400000, MAX_DAYS = 330;
  const iso = time => new Date(time).toISOString().slice(0, 10);
  const time = value => Date.parse(value + 'T00:00:00Z');
  const long = value => new Date(time(value)).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const short = value => new Date(time(value)).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
  const el = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text) n.textContent = text; return n; };

  // options: range() = two dates or one, stay() = hotel wording and at least one night
  function attach(field, options = {}) {
    const range = options.range || (() => true), stay = options.stay || (() => false);
    const button = field.querySelector('.dates-button'), [start, end] = field.querySelectorAll('input[type=hidden]');
    const now = new Date(), today = iso(now.getTime() - now.getTimezoneOffset() * 60000), last = iso(time(today) + MAX_DAYS * DAY);
    const monthOf = value => value.slice(0, 7), addMonths = (month, n) => { const [y, m] = month.split('-').map(Number); return iso(Date.UTC(y, m - 1 + n, 1)).slice(0, 7); };
    let view = monthOf(today), note = '';

    const panel = el('div', 'cal'); panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', T('Choose your dates'));
    const head = el('div', 'cal-head'), prev = el('button', 'cal-nav', '‹'), next = el('button', 'cal-nav', '›'), hint = el('p', 'cal-hint');
    prev.type = next.type = 'button'; prev.setAttribute('aria-label', T('Previous month')); next.setAttribute('aria-label', T('Next month')); hint.setAttribute('aria-live', 'polite');
    head.append(prev, hint, next);
    const months = el('div', 'cal-months'), foot = el('div', 'cal-foot'), clear = el('button', 'cal-clear', T('Clear dates')); clear.type = 'button'; foot.append(clear);
    panel.append(head, months, foot); field.append(panel);

    const words = () => stay() ? ['check-in', 'check-out'] : ['departure', 'return'];
    function label() {
      const text = !start.value ? T('Choose dates') : !range() ? short(start.value) : short(start.value) + ' → ' + (end.value ? short(end.value) : T('choose ' + words()[1]));
      button.textContent = text; button.classList.toggle('empty', !start.value); options.change?.();
    }
    function paint(hover) {
      const from = start.value, to = range() ? end.value || (from && hover > from ? hover : '') : '';
      panel.querySelectorAll('[data-date]').forEach(b => {
        const d = b.dataset.date;
        b.classList.toggle('edge', d === from || (Boolean(to) && d === to));
        b.classList.toggle('from', Boolean(to) && d === from && to !== from); b.classList.toggle('to', Boolean(to) && d === to && to !== from);
        b.classList.toggle('between', Boolean(to) && d > from && d < to);
        b.setAttribute('aria-pressed', String(d === from || (range() && d === end.value)));
      });
    }
    function month(value, focusDate) {
      const box = el('div', 'cal-month'), cap = s => s[0].toUpperCase() + s.slice(1), first = time(value + '-01'), grid = el('div', 'cal-grid');
      box.append(el('strong', '', cap(new Date(first).toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }))));
      T('Mo,Tu,We,Th,Fr,Sa,Su').split(',').forEach(d => { const s = el('span', 'cal-day', d); s.setAttribute('aria-hidden', 'true'); grid.append(s); });
      const offset = (new Date(first).getUTCDay() + 6) % 7;
      for (let t = first; monthOf(iso(t)) === value; t += DAY) {
        const d = iso(t), b = el('button', '', String(new Date(t).getUTCDate()));
        b.type = 'button'; b.dataset.date = d; b.disabled = d < today || d > last; b.tabIndex = d === focusDate ? 0 : -1; b.setAttribute('aria-label', long(d));
        if (t === first) b.style.gridColumnStart = offset + 1;
        grid.append(b);
      }
      box.append(grid); return box;
    }
    function draw(focusDate, focus) {
      const second = addMonths(view, 1);
      const target = focusDate || [end.value, start.value, today].find(d => d && [view, second].includes(monthOf(d))) || view + '-01';
      months.replaceChildren(month(view, target), month(second, target));
      prev.disabled = view <= monthOf(today); next.disabled = view >= monthOf(last);
      const [a, b] = words(), nights = end.value ? (time(end.value) - time(start.value)) / DAY : 0;
      hint.textContent = note || (!start.value ? T('Choose your ' + a + ' date') : !range() ? long(start.value) : !end.value ? T('Now choose your ' + b + ' date') : nights === 1 ? T('1 night') : T('{0} nights', nights));
      clear.hidden = !start.value; paint();
      if (focus) months.querySelector('[data-date="' + target + '"]')?.focus({ preventScroll: true });
    }
    function open(message = '') {
      note = message; if (start.value) view = monthOf(start.value);
      panel.hidden = false; button.setAttribute('aria-expanded', 'true'); draw('', true);
      const r = panel.getBoundingClientRect(), over = r.bottom - innerHeight + 16; if (over > 0) scrollBy({ top: Math.min(over, Math.max(0, field.getBoundingClientRect().top - 90)) });
    }
    function close(focus) { if (panel.hidden) return; panel.hidden = true; note = ''; button.setAttribute('aria-expanded', 'false'); if (focus) button.focus({ preventScroll: true }); }
    function choose(d) {
      note = '';
      if (!range()) { start.value = d; end.value = ''; label(); close(true); return; }
      if (!start.value || end.value || d < start.value) { start.value = d; end.value = ''; }
      else if (d === start.value && stay()) { note = T('A stay needs at least one night'); }
      else { end.value = d; label(); close(true); return; }
      label(); draw(d, true);
    }
    button.addEventListener('click', () => panel.hidden ? open() : close(true));
    prev.addEventListener('click', () => { view = addMonths(view, -1); draw(); }); next.addEventListener('click', () => { view = addMonths(view, 1); draw(); });
    clear.addEventListener('click', () => { start.value = end.value = ''; note = ''; label(); draw('', true); });
    months.addEventListener('click', e => { const b = e.target.closest('[data-date]'); if (b && !b.disabled) choose(b.dataset.date); });
    months.addEventListener('mouseover', e => { const b = e.target.closest('[data-date]'); if (b && !b.disabled) paint(b.dataset.date); });
    months.addEventListener('mouseleave', () => paint());
    months.addEventListener('focusin', e => { if (e.target.dataset.date) paint(e.target.dataset.date); });
    panel.addEventListener('keydown', e => {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step || !e.target.dataset.date) return;
      e.preventDefault(); const d = iso(time(e.target.dataset.date) + step * DAY); if (d < today || d > last) return;
      const shown = months.querySelector('[data-date="' + d + '"]');
      if (shown && shown.offsetParent) { e.target.tabIndex = -1; shown.tabIndex = 0; shown.focus(); } else { view = monthOf(d); draw(d, true); }
    });
    field.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(true); } });
    document.addEventListener('pointerdown', e => { if (!field.contains(e.target)) close(); });
    field.addEventListener('focusout', e => { if (e.relatedTarget && !field.contains(e.relatedTarget)) close(); });
    label();
    return {
      // Call when the trip type changes.
      refresh() { if (stay() && end.value && end.value === start.value) end.value = ''; label(); if (!panel.hidden) draw(); },
      // False (and the calendar opens) when the end date is still missing.
      complete(need = false) { if (need && !start.value) { open(T('Choose your ' + words()[0] + ' date')); return false; } if (!range() || !start.value || end.value) return true; open(T('Now choose your ' + words()[1] + ' date')); return false; }
    };
  }
  window.GoHolidayCalendar = { attach };
})();
