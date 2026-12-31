import { reference, toast, openWhatsApp } from './ui.js';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => '₹' + n.toLocaleString('en-IN');
const query = new URLSearchParams(location.search);

// Motion. Only things below the fold are hidden first, and only from here, so the page
// reads normally if this script never runs or the visitor prefers less motion.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = els => { if (!calm) els.forEach((el, i) => {
  el.style.setProperty('--n', Math.min(i, 6));
  el.classList.remove('wait', 'in');
  void el.offsetWidth;
  el.classList.add('in');
}); };
const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
const count = el => {
  const [, before, number, after] = el.textContent.match(/^(\D*)([\d.]+)(.*)$/) || [];
  if (!number) return;
  const whole = el.textContent, places = (number.split('.')[1] || '').length, start = performance.now();
  const step = now => {
    const t = Math.min((now - start) / 1300, 1);
    el.textContent = t < 1 ? before + (number * (1 - (1 - t) ** 3)).toFixed(places) + after : whole;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if (!calm) {
  const seen = new IntersectionObserver(entries => {
    const now = entries.filter(e => e.isIntersecting).map(e => e.target);
    now.forEach(el => { seen.unobserve(el); $$('dd', el).forEach(count); });
    play(now);
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.head, .stats > div, .rail > *, .bento > *, .budgets > *, .how li, .invite, .cols3 > *, .split > *, .quote, .skyline, .row, .panel, .acc > *, .picks > label, footer .talk, .cols > *').map(el => el.matches('picture') ? el.lastElementChild : el).forEach(el => {
    if (el.parentElement.closest('.wait')) return;
    // Cards past the right edge would never be "seen" until scrolled to, so leave them be.
    const box = el.getBoundingClientRect();
    if ((box.top < innerHeight && !el.matches('.stats > div, .skyline')) || box.left > innerWidth) return;
    el.classList.add('wait');
    seen.observe(el);
  });
}

// Menu and dropdowns
const menu = $('.menu'), nav = $('#nav'), drops = $$('.drop');
const setMenu = open => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.lastElementChild.textContent = open ? 'Close' : 'Menu';
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
drops.forEach(d => d.addEventListener('toggle', () => { if (d.open) drops.forEach(o => { if (o !== d) o.open = false; }); }));
const closeAll = () => { drops.forEach(d => { d.open = false; }); setMenu(false); };
addEventListener('click', e => { if (!e.target.closest('.top') || e.target.closest('#nav a')) closeAll(); });
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const open = drops.find(d => d.open);
  if (open) { open.open = false; $('summary', open).focus(); }
  else if (nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Rails with arrow buttons
$$('.arrows').forEach(group => {
  const [prev, next] = $$('button', group), rail = document.getElementById(prev.dataset.rail);
  const update = () => {
    prev.disabled = rail.scrollLeft < 8;
    next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
  };
  [prev, next].forEach(b => b.addEventListener('click', () => rail.scrollBy({
    left: b.dataset.dir * (($(':scope > :not([hidden])', rail)?.offsetWidth || 300) + 20), behavior: calm ? 'auto' : 'smooth',
  })));
  rail.addEventListener('scroll', update, { passive: true });
  rail.addEventListener('filtered', () => { rail.scrollLeft = 0; update(); });
  addEventListener('resize', update);
  update();
});

// Home page filter buttons
$$('[data-group]').forEach(group => {
  const rail = $('.rail', group), buttons = $$('.seg button', group);
  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
    const { key = 'days', min = 0, max } = b.dataset;
    [...rail.children].forEach(c => { c.hidden = b !== buttons[0] && !c.dataset[key].split(',').some(v => v && +v >= +min && +v <= +max); });
    rail.dispatchEvent(new Event('filtered'));
    play([...rail.children].filter(c => !c.hidden));
  }));
});

// Package list. Filters are kept in the address, so a filtered list can be shared.
const filters = $('#filters');
if (filters) {
  const rows = $$('.row'), list = $('#list'), sort = $('#sort');
  if (matchMedia('(max-width: 66rem)').matches) $('details', filters).open = false;
  const regions = query.getAll('region');
  $$('[name=region]', filters).forEach(i => { i.checked = regions.includes(i.value); });
  ['max', 'len'].forEach(n => { const i = $$(`[name=${n}]`, filters).find(x => x.value === query.get(n)); if (i) i.checked = true; });
  const order = { low: (a, b) => (+a.dataset.price || Infinity) - (+b.dataset.price || Infinity) || 0, high: (a, b) => b.dataset.price - a.dataset.price, short: (a, b) => a.dataset.days - b.dataset.days };
  let ready = false;
  const apply = () => {
    const f = new FormData(filters), region = f.getAll('region'), max = +f.get('max') || Infinity;
    const [from, to] = (f.get('len') || '0-999').split('-').map(Number);
    let n = 0;
    rows.sort(order[sort.value] || ((a, b) => a.dataset.i - b.dataset.i)).forEach(r => {
      const d = r.dataset;
      r.hidden = (region.length > 0 && !region.includes(d.region)) || (max < Infinity && !(+d.price && +d.price <= max)) || +d.days < from || +d.days > to;
      if (!r.hidden) n++;
      list.append(r);
    });
    $('#count').textContent = n === 1 ? '1 package' : n + ' packages';
    $('#none').hidden = n > 0;
    if (ready) play(rows.filter(r => !r.hidden));
    ready = true;
    const q = new URLSearchParams([...f].filter(([, v]) => v));
    history.replaceState(null, '', location.pathname + (q.size ? '?' + q : ''));
  };
  filters.addEventListener('change', apply);
  filters.addEventListener('submit', e => e.preventDefault());
  // A reset would return to the state in the HTML, which is "nothing chosen".
  filters.addEventListener('reset', () => {
    const inputs = $$('input', filters), before = inputs.map(i => i.checked);
    setTimeout(() => {
      apply();
      toast('Filters cleared', () => { inputs.forEach((i, n) => { i.checked = before[n]; }); apply(); });
    });
  });
  sort.addEventListener('change', apply);
  apply();
}

// Forms open WhatsApp with the message already written
const now = new Date();
const today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
$$('input[type=date]').forEach(d => { d.min = today; });
const day = v => v && 'Start date: ' + new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const send = (form, lines) => { openWhatsApp(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(reference([...lines, `I accept the terms, refund policy and privacy policy dated ${form.elements.agree.value}.`].filter(Boolean).join('\n')))}`); };

const enquire = $('form.enquire');
if (enquire) {
  const { title } = enquire.dataset, people = enquire.elements.people, option = () => $('[name=option]:checked', enquire);
  let price = enquire.dataset.price;
  const total = () => { price = option()?.dataset.price || price; if (+price) $('#total').textContent = inr(price * (+people.value || 1)); };
  people.addEventListener('input', () => { total(); if (+price) bump($('#total')); });
  $$('[name=option]', enquire).forEach(o => o.addEventListener('change', () => { total(); bump($('#total')); }));
  total();
  enquire.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(enquire), extras = f.getAll('extra');
    send(enquire, [`Namaste! I would like to know more about the ${title}.`, option() && `Option: ${option().value} (${inr(price)} per person)`, day(f.get('date')), 'Travellers: ' + f.get('people'), extras.length && 'Add-ons: ' + extras.join(', '), !+price && 'Please share the price.', f.get('note').trim() && 'Note: ' + f.get('note').trim()]);
  });
}

const planner = $('#planner');
if (planner) {
  const picks = $$('[name=to]', planner), route = $('#route');
  const wanted = (query.get('to') || '').split(',');
  picks.forEach(p => { if (wanted.includes(p.value)) p.checked = true; });
  const chosen = () => picks.filter(p => p.checked).map(p => p.dataset.name);
  const show = () => { route.classList.remove('bad'); route.textContent = chosen().join(' + ') || 'No destination chosen yet'; };
  picks.forEach(p => p.addEventListener('change', () => { show(); bump(route); }));
  show();
  planner.addEventListener('submit', e => {
    e.preventDefault();
    if (!chosen().length) {
      route.classList.add('bad');
      route.textContent = 'Choose at least one destination';
      picks[0].focus();
      return;
    }
    const f = new FormData(planner);
    send(planner, [`Namaste! Please plan a yatra to ${chosen().join(', ')}.`, day(f.get('date')), 'Days: ' + f.get('days'), 'Travellers: ' + f.get('people'), f.has('senior') && 'Senior citizens are travelling', f.get('note').trim() && 'Note: ' + f.get('note').trim()]);
  });
}

// Package page: section tabs and "expand all"
const tabs = $$('.tabs a');
if (tabs.length) {
  const parts = tabs.map(t => $(t.hash));
  const mark = () => {
    let at = 0;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top < 180) at = i; });
    tabs.forEach((t, i) => i === at ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
  const all = $('#expand'), days = $$('.day');
  const label = () => { all.textContent = days.every(d => d.open) ? 'Collapse all' : 'Expand all'; };
  all.hidden = false;
  all.addEventListener('click', () => { const open = !days.every(d => d.open); days.forEach(d => { d.open = open; }); });
  days.forEach(d => d.addEventListener('toggle', label));
  label();
}
