import { reference, toast, openWhatsApp } from './ui.js';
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
  // Scroll animation is an extra, so it waits until the page itself is done
  const later = () => (window.requestIdleCallback || setTimeout)(() => import('../motion/main.js'));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  const seen = new IntersectionObserver(entries => {
    const now = entries.filter(e => e.isIntersecting).map(e => e.target);
    now.forEach(el => seen.unobserve(el));
    riseIn(now);
  }, { rootMargin: '0px 0px -7% 0px' });
  $$('.head > :not(h2), .rail, .plan, .tall, .steps li, .split > *, .finale .wrap > :not(h2), .strip, .service-list li, .contact > *, main .card, .band, .block, .pull, .credits li, .welcome .wrap > *, .budgets > *, .frame, .intro-row > *, .chart, .trail li, .columns img, .row-pics img, .mosaic img, .parade, .ask details').map(el => el.matches('picture') ? el.lastElementChild : el).forEach(el => {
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

// Trail map: pointing at a stop in the list lights up its pin, and the other way round
$$('.trail [data-stop]').forEach(el => {
  const pair = $$(`.trail [data-stop="${el.dataset.stop}"]`), light = on => () => pair.forEach(x => x.classList.toggle('hot', on));
  ['mouseenter', 'focus'].forEach(e => el.addEventListener(e, light(true)));
  ['mouseleave', 'blur'].forEach(e => el.addEventListener(e, light(false)));
});

// Destination fan: one card faces the visitor, two turn away on each side
const fan = $('#fan');
if (fan) {
  const cards = $$('li', fan), status = $('[role=status]', fan), half = cards.length / 2;
  const shift = [0, 88, 143, 143], turn = [0, 30, 53, 53], scale = [1, .78, .63, .5];
  let at = 0, from = null;
  const put = (c, d) => {
    const n = Math.min(Math.abs(d), 3), side = Math.sign(d);
    c.pos = d;
    Object.entries({ x: side * shift[n] + '%', turn: -side * turn[n] + 'deg', s: scale[n], o: n > 2 ? 0 : 1, z: 4 - n }).forEach(([k, v]) => c.style.setProperty('--' + k, v));
    c.style.pointerEvents = n > 2 ? 'none' : '';
  };
  const show = (next, say = true) => {
    at = (next + cards.length) % cards.length;
    cards.forEach((c, i) => {
      let d = (i - at + cards.length) % cards.length;
      if (d > half) d -= cards.length;
      if (Math.abs(d) > 2 && c.pos < 0) d = -Math.abs(d); // leaves on the side it was on
      else if (Math.abs(c.pos) > 2 && c.pos * d < 0) { // hidden card coming back on the other side
        c.style.transition = 'none'; put(c, -c.pos); void c.offsetWidth; c.style.transition = '';
      }
      put(c, d);
      c.classList.toggle('on', !d);
      $('a', c).tabIndex = d ? -1 : 0;
      if (d) c.setAttribute('aria-hidden', 'true'); else c.removeAttribute('aria-hidden');
    });
    if (say) status.textContent = $('h3', cards[at]).textContent;
  };
  fan.classList.add('ready');
  show(0, false);
  $$('button', fan).forEach(b => { b.hidden = false; b.addEventListener('click', () => show(at + +b.dataset.dir)); });
  cards.forEach((c, i) => c.addEventListener('click', e => { if (i !== at) { e.preventDefault(); show(i); } }));
  fan.addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  fan.addEventListener('touchend', e => {
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
    from = null;
  });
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

// Forms. Problems are written under the field they belong to, and cleared as they are fixed.
const problem = el => {
  const v = el.validity;
  if (v.valid && !(el.required && el.type !== 'checkbox' && !el.value.trim())) return '';
  if (el.type === 'checkbox') return 'Tick this box to continue';
  if (el.type === 'date') return v.badInput ? 'Enter a full date' : 'Choose today or a later date';
  if (el.type === 'number') return `Enter a number from ${el.min} to ${el.max}`;
  return el.dataset.need || 'Fill this in';
};
const mark = el => {
  const text = problem(el), label = el.closest('label');
  let note = label.nextElementSibling;
  if (!note?.matches('.err')) {
    if (!text) return true;
    note = document.createElement('p');
    note.className = 'err';
    note.id = 'err-' + el.name;
    label.after(note);
    el.setAttribute('aria-describedby', note.id);
  }
  note.textContent = text;
  note.hidden = !text;
  el.setAttribute('aria-invalid', Boolean(text));
  return !text;
};
const check = form => {
  const bad = [...form.elements].filter(el => el.willValidate && el.closest('label') && el.type !== 'radio' && !mark(el));
  bad[0]?.focus();
  return !bad.length;
};
const watch = form => {
  form.noValidate = true;
  ['input', 'change'].forEach(t => form.addEventListener(t, e => { if (e.target.hasAttribute('aria-invalid')) mark(e.target); }));
};
// Opens WhatsApp and moves on to the thank-you page, which can open it again
const deliver = (form, link) => {
  const button = $('[type=submit]', form);
  button.classList.add('busy');
  button.setAttribute('aria-busy', 'true');
  button.lastChild.textContent = 'Opening WhatsApp…';
  try { sessionStorage.setItem('request', link); } catch { /* the page still has a general link */ }
  openWhatsApp(link, '/thank-you');
};
// Coming back with the Back button must not find a button that is still busy
$$('.book, .write').forEach(form => {
  const button = $('[type=submit]', form), label = button.lastChild.textContent;
  watch(form);
  addEventListener('pageshow', () => { button.classList.remove('busy'); button.removeAttribute('aria-busy'); button.lastChild.textContent = label; });
});
const again = $('#again');
if (again) try { const link = sessionStorage.getItem('request'); if (link?.startsWith('https://wa.me/')) again.href = link; } catch { /* keep the general link */ }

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
  const style = $('#style'), sort = $('#sort'), budget = $('#budget');
  const wanted = query.get('region');
  if (trip.size) $$('h3 a', list).forEach(a => { a.search = trip; });
  let region = chips.some(c => c.dataset.region === wanted) ? wanted : 'all';
  if ([...budget.options].some(o => o.value === query.get('max'))) budget.value = query.get('max');
  const remember = () => {
    const q = new URLSearchParams(trip);
    if (region !== 'all') q.set('region', region);
    if (budget.value) q.set('max', budget.value);
    history.replaceState(null, '', location.pathname + (q.size ? '?' + q : ''));
  };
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
      c.hidden = !((region === 'all' || c.dataset.region === region) && (style.value === 'all' || c.dataset.style === style.value) && (!budget.value || (+c.dataset.price && +c.dataset.price <= +budget.value)));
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
    remember();
    apply();
  }));
  style.addEventListener('change', apply);
  budget.addEventListener('change', () => { remember(); apply(); });
  sort.addEventListener('change', apply);
  $('#reset').addEventListener('click', () => {
    const before = [region, style.value, budget.value];
    region = 'all'; style.value = 'all'; budget.value = '';
    remember();
    apply();
    toast('Filters cleared', () => { [region, style.value, budget.value] = before; remember(); apply(); });
  });
  apply();
}

// Booking form: builds a WhatsApp message
const book = $('.book');
if (book) {
  const { title, wa } = book.dataset, date = book.elements.date, people = book.elements.people;
  if (date && trip.has('date')) date.value = trip.get('date');
  if (trip.has('people')) people.value = trip.get('people');
  const option = () => $('[name=option]:checked', book);
  let price = book.dataset.price;
  const total = () => { price = option()?.dataset.price || price; if (+price) $('#total').textContent = inr(price * (+people.value || 1)); };
  people.addEventListener('input', () => { total(); if (+price) replay($('#total'), 'bump'); });
  $$('[name=option]', book).forEach(o => o.addEventListener('change', () => { total(); replay($('#total'), 'bump'); }));
  total();
  book.addEventListener('submit', e => {
    e.preventDefault();
    if (!check(book)) return;
    const extras = $$('[name=extra]:checked', book).map(x => x.value);
    const text = [
      `Namaste! I would like to book the ${title}.`,
      option() && `Option: ${option().value} (${inr(price)} per person)`,
      book.dataset.dates && 'Dates: ' + book.dataset.dates,
      date?.value && 'Start date: ' + new Date(date.value + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      'Travellers: ' + people.value,
      extras.length && 'Add-ons: ' + extras.join(', '),
      !+price && 'Please share the price.',
      `I accept the terms, refund policy and privacy policy dated ${book.elements.agree.value}.`,
    ].filter(Boolean).join('\n');
    deliver(book, `https://wa.me/${wa}?text=${encodeURIComponent(reference(text))}`);
  });
}

// Contact form
const write = $('.write');
if (write) write.addEventListener('submit', e => {
  e.preventDefault();
  if (!check(write)) return;
  const f = new FormData(write);
  const text = [`Namaste! I am ${f.get('name').trim()}.`, `Destination: ${f.get('to')}`, f.get('note').trim()].join('\n');
  deliver(write, `https://wa.me/${write.dataset.wa}?text=${encodeURIComponent(text)}`);
});
