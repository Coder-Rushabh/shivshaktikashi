const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => '₹' + n.toLocaleString('en-IN');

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

// Horizontal rails
$$('.arrows').forEach(group => {
  const buttons = $$('button', group), rail = document.getElementById(buttons[0].dataset.scroll);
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
    low: (a, b) => a.dataset.price - b.dataset.price,
    high: (a, b) => b.dataset.price - a.dataset.price,
    rating: (a, b) => b.dataset.rating - a.dataset.rating,
    short: (a, b) => a.dataset.days - b.dataset.days,
  };
  const apply = () => {
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.region === region));
    let n = 0;
    cards.sort(order[sort.value]).forEach(c => {
      c.hidden = !((region === 'all' || c.dataset.region === region) && (style.value === 'all' || c.dataset.style === style.value));
      if (!c.hidden) n++;
      list.append(c);
    });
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
  if (trip.has('date')) date.value = trip.get('date');
  if (trip.has('people')) people.value = trip.get('people');
  const total = () => { $('#total').textContent = inr(price * (+people.value || 1)); };
  people.addEventListener('input', total);
  total();
  book.addEventListener('submit', e => {
    e.preventDefault();
    const extras = $$('[name=extra]:checked', book).map(x => x.value);
    const text = [
      `Namaste! I would like to book the ${title}.`,
      date.value && 'Start date: ' + new Date(date.value + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      'Travellers: ' + people.value,
      extras.length && 'Add-ons: ' + extras.join(', '),
    ].filter(Boolean).join('\n');
    location.href = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
  });
}
