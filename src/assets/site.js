const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => '₹' + n.toLocaleString('en-IN');

// Entrance animations. Only what starts below the fold is hidden, and only once this
// script runs, so nothing depends on it to be readable.
const replay = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };
const riseIn = els => els.forEach((el, i) => {
  el.style.setProperty('--n', Math.min(i, 6));
  el.classList.remove('wait');
  replay(el, 'rise');
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver(entries => {
    const now = entries.filter(e => e.isIntersecting).map(e => e.target);
    now.forEach(el => seen.unobserve(el));
    riseIn(now);
  }, { rootMargin: '0px 0px -7% 0px' });
  $$('.head, .rail, .plan, .tall, .steps li, .how h2, .split > *, .finale .wrap > *, .strip, main .card, .band, .block, .pull, .credits li').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight || el.parentElement.closest('.wait')) return;
    el.classList.add('wait');
    seen.observe(el);
  });
}

// Mobile menu
const menu = $('.menu'), nav = $('.nav');
const setMenu = open => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.lastElementChild.textContent = open ? 'Close' : 'Menu';
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

// Home carousel. The timer is the CSS animation under the current name, so anything
// that pauses the animation (pause button, keyboard focus, hovering a link) pauses the slides.
const hero = $('#hero');
if (hero) {
  const deck = $('.deck', hero), slides = $$('.slide', hero), names = $$('.names button', hero), pause = $('.pause', hero);
  let at = 0;
  const show = n => {
    at = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle('on', i === at); s.inert = i !== at; });
    names.forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  };
  const setPaused = p => {
    hero.classList.toggle('paused', p);
    pause.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
    deck.setAttribute('aria-live', p ? 'polite' : 'off');
  };
  $('.dial', hero).hidden = false;
  $('.names', hero).addEventListener('animationend', () => show(at + 1));
  names.forEach((b, i) => b.addEventListener('click', () => show(i)));
  $$('.step', hero).forEach(b => b.addEventListener('click', () => show(at + +b.dataset.dir)));
  pause.addEventListener('click', () => setPaused(!hero.classList.contains('paused')));
  let from = null;
  deck.addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  deck.addEventListener('touchend', e => {
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
    from = null;
  });
  setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches);
}

// Endless rail: the cards are copied to either side, and the position jumps back by
// exactly one set of cards, so the loop has no visible seam.
function loopRail(rail, buttons, hold) {
  const cards = [...rail.children], SPEED = +rail.dataset.loop; // pixels per second
  const copy = () => cards.map(c => {
    const d = c.cloneNode(true);
    d.setAttribute('aria-hidden', 'true');
    $$('a', d).forEach(a => { a.tabIndex = -1; });
    return d;
  });
  rail.prepend(...copy());
  rail.append(...copy());
  rail.classList.add('loop');

  let set, start, pos, seen, push = 0, last = 0, quietUntil = 0, touching = false, visible = false, frame = 0;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wrap = x => start + (((x - start) % set) + set) % set;
  const place = x => { pos = wrap(x); rail.scrollLeft = pos; seen = rail.scrollLeft; };
  const measure = () => {
    const before = set && (pos - start) / set;
    set = cards[0].getBoundingClientRect().left - rail.firstElementChild.getBoundingClientRect().left;
    start = parseFloat(getComputedStyle(rail).paddingLeft);
    place(before === undefined ? set : start + before * set);
  };
  const tick = now => {
    const dt = Math.min(now - last, 60) / 1000;
    last = now;
    if (Math.abs(rail.scrollLeft - seen) > 2) { // the visitor scrolled it by hand
      pos = seen = rail.scrollLeft; push = 0; quietUntil = now + 1200;
    }
    if (!touching && now > quietUntil) {
      const held = paused || rail.matches(':hover') || rail.contains(document.activeElement);
      const step = push * Math.min(1, dt * 7);
      push = Math.abs(push) < .5 ? 0 : push - step;
      if (step || !held) place(pos + step + (held || push ? 0 : SPEED * dt));
    }
    frame = visible ? requestAnimationFrame(tick) : 0;
  };
  const setPaused = p => {
    paused = p;
    hold.classList.toggle('paused', p);
    hold.setAttribute('aria-label', (p ? 'Play ' : 'Pause ') + hold.dataset.what);
  };
  hold.hidden = false;
  hold.addEventListener('click', () => setPaused(!paused));
  buttons.forEach(b => b.addEventListener('click', () => { quietUntil = 0; push += b.dataset.dir * set / cards.length; }));
  rail.addEventListener('touchstart', () => { touching = true; push = 0; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(t => rail.addEventListener(t, () => { touching = false; quietUntil = performance.now() + 1200; }));
  addEventListener('resize', measure);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(rail);
  setPaused(paused);
  measure();
}

// Horizontal rails
$$('.arrows').forEach(group => {
  const buttons = $$('[data-dir]', group), rail = document.getElementById(buttons[0].dataset.scroll);
  if ('loop' in rail.dataset) return loopRail(rail, buttons, $('.hold', group));
  const update = () => {
    buttons[0].disabled = rail.scrollLeft < 8;
    buttons[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8;
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  buttons.forEach(b => b.addEventListener('click', () => rail.scrollBy({
    left: b.dataset.dir * (rail.firstElementChild.offsetWidth + 20) * 2, behavior: calm.matches ? 'auto' : 'smooth',
  })));
  rail.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
});

// Date inputs start today
const now = new Date();
const today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
$$('input[type=date]').forEach(d => { d.min = today; });

// Trip details chosen on the home page travel along to the booking form
const query = new URLSearchParams(location.search);
const trip = new URLSearchParams();
if (/^\d{4}-\d\d-\d\d$/.test(query.get('date')) && query.get('date') >= today) trip.set('date', query.get('date'));
if (+query.get('people') >= 1 && +query.get('people') <= 50) trip.set('people', Math.floor(query.get('people')));

// Package filters
const list = $('#packages');
if (list) {
  const cards = $$('.card', list), chips = $$('.chips button');
  const style = $('#style'), sort = $('#sort');
  const wanted = query.get('region');
  if (trip.size) $$('h3 a', list).forEach(a => { a.search = trip; });
  let region = chips.some(c => c.dataset.region === wanted) ? wanted : 'all';
  const order = {
    featured: (a, b) => a.dataset.i - b.dataset.i,
    low: (a, b) => (+a.dataset.price || Infinity) - (+b.dataset.price || Infinity) || 0,
    high: (a, b) => b.dataset.price - a.dataset.price,
    rating: (a, b) => b.dataset.rating - a.dataset.rating,
    short: (a, b) => a.dataset.days - b.dataset.days,
  };
  let started = false;
  const apply = () => {
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.region === region));
    let n = 0;
    cards.sort(order[sort.value]).forEach(c => {
      c.hidden = !((region === 'all' || c.dataset.region === region) && (style.value === 'all' || c.dataset.style === style.value));
      if (!c.hidden) n++;
      list.append(c);
    });
    if (started) riseIn(cards.filter(c => !c.hidden));
    started = true;
    $('#count').textContent = n === 1 ? '1 package' : n + ' packages';
    $('#none').hidden = n > 0;
  };
  chips.forEach(c => c.addEventListener('click', () => {
    region = c.dataset.region;
    const q = new URLSearchParams(trip);
    if (region !== 'all') q.set('region', region);
    history.replaceState(null, '', location.pathname + (q.size ? '?' + q : ''));
    apply();
  }));
  style.addEventListener('change', apply);
  sort.addEventListener('change', apply);
  $('#reset').addEventListener('click', () => {
    region = 'all'; style.value = 'all';
    history.replaceState(null, '', location.pathname + (trip.size ? '?' + trip : ''));
    apply();
  });
  apply();
}

// Booking form: builds a WhatsApp message
const book = $('.book');
if (book) {
  const { title, price, wa } = book.dataset, date = book.elements.date, people = book.elements.people;
  if (date && trip.has('date')) date.value = trip.get('date');
  if (trip.has('people')) people.value = trip.get('people');
  const total = () => { if (+price) $('#total').textContent = inr(price * (+people.value || 1)); };
  people.addEventListener('input', () => { total(); if (+price) replay($('#total'), 'bump'); });
  total();
  book.addEventListener('submit', e => {
    e.preventDefault();
    const extras = $$('[name=extra]:checked', book).map(x => x.value);
    const text = [
      `Namaste! I would like to book the ${title}.`,
      book.dataset.dates && 'Dates: ' + book.dataset.dates,
      date?.value && 'Start date: ' + new Date(date.value + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      'Travellers: ' + people.value,
      extras.length && 'Add-ons: ' + extras.join(', '),
      !+price && 'Please share the price.',
    ].filter(Boolean).join('\n');
    location.href = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
  });
}
