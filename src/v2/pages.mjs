// The /v2 design: same content as the main site, different layout and style.
// Artwork in src/assets/theme comes from the previous WordPress site.
// Styles are in src/assets/v2.css, behaviour in src/assets/v2.js.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { site, agree, stats, destinations, steps, stories, faqs } from '../content/site.mjs';

// Photos that really show each region. The first is the main one.
const gallery = { kashi: ['kashi', 'ghats', 'aarti', 'sarnath', 'hero'] };
const tags = { kashi: 'Shiva’s city', ayodhya: 'Family', prayagraj: 'Holy dip', himalaya: 'Yoga', bodhgaya: 'Meditation', naimisaranya: 'Short trip' };
const budgets = [3000, 5000, 10000, 15000, 25000];
const services = [
  ['bed-duotone', 'Stay', /accommodation|hotel|nights?/i], ['fork-knife-duotone', 'Meals', /breakfast|meal/i],
  ['compass-duotone', 'AC transfers', /\bAC\b/], ['map-pin-duotone', 'Pickup and drop', /pickup/i], ['seal-check-duotone', 'VIP darshan', /vip darshan/i],
  ['users-three-duotone', 'Guide', /guide|scholar|monk/i], ['boat-duotone', 'Boat ride', /boat/i], ['hands-praying-duotone', 'Pandit for rituals', /pandit|priest|puja/i],
];
// Outline of temples and ghat steps, used behind headings.
const spire = (x, w, h) => `M${x} 150V${150 - h * .45}q${w * .12} ${-h * .4} ${w / 2} ${-h * .55}q${w * .38} ${h * .15} ${w / 2} ${h * .55}V150M${x + w / 2} ${150 - h}v-16l13 5l-13 5M${x + w * .3} 150v-22q${w * .2} -20 ${w * .4} 0v22M${x} ${150 - h * .45}h${w}`;
const skyline = `<svg class="skyline" viewBox="0 0 900 190" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path pathLength="1" d="${[[60, 60, 80], [130, 90, 125], [235, 50, 65], [330, 70, 95], [420, 110, 132], [545, 60, 80], [640, 85, 112], [740, 55, 70]].map(a => spire(...a)).join('')}M20 150H870M0 162H900M30 174H860M70 186H800"/></svg>`;

// Hero headline, split so each word can arrive on its own.
const words = (list) => list.map((w, i) => `<span class="w" style="--n:${i}">${w}</span>`).join(' ');

export function buildV2({ out, packages, esc, inr, wa, icon, img, ticks, logo }) {
  const place = r => destinations.find(d => d.region === r);
  // Some packages have no price, rating, photo or exclusions yet.
  const photo = p => p.photo || p.region;
  const pics = p => [...new Set([photo(p), ...(gallery[p.region] || [])])];
  const inRegion = r => packages.filter(p => p.region === r);
  const from = r => { const all = inRegion(r).map(p => p.price).filter(Boolean); return all.length ? 'From ' + inr(Math.min(...all)) : 'Price on request'; };
  const hello = wa('Namaste! I want to book a spiritual yatra. Please help!');
  const stars = n => !n ? '' : `<span class="stars" role="img" aria-label="${n} out of 5">${icon('star-fill')}<b>${n}</b></span>`;
  const has = p => services.filter(([, , re]) => p.inclusions.some(x => re.test(x)));
  const cost = p => !p.price ? '<span class="cost"><b class="ask">Price on request</b><small>We reply with a quote</small></span>' : `<span class="cost"><b>${inr(p.price)}</b>${p.originalPrice ? `<s>${inr(p.originalPrice)}</s>` : ''}<small>${p.options ? 'per person and up' : 'per person'}</small></span>`;
  const arrows = (id, what) => `<div class="arrows"><button type="button" data-rail="${id}" data-dir="-1" aria-label="Previous ${what}">${icon('arrow-left-bold')}</button><button type="button" data-rail="${id}" data-dir="1" aria-label="Next ${what}">${icon('arrow-right-bold')}</button></div>`;
  const acc = (items, open = 0) => `<div class="acc">${items.map(([q, a], i) => `<details${i < open ? ' open' : ''}><summary>${q}</summary><div>${a}</div></details>`).join('')}</div>`;
  const T = '(max-width:60rem)', M = '(max-width:44rem)';
  const box = {
    cover: [['', '100vw', '510px']], invite: [[T, '93vw', '474px'], ['', '1258px', '576px']], card: [['', '332px', '204px']],
    row: [[M, '92vw', '272px'], ['', '330px', '318px']], tile: [['', '316px', '340px']],
    bento: { himalaya: [[T, '93vw'], ['', '299px', '497px']], bodhgaya: [[T, '46vw', '238px'], ['', '299px', '497px']], naimisaranya: [[T, '93vw'], ['', '1258px']], kashi: [[T, '46vw', '238px'], ['', '618px']], other: [[T, '46vw', '238px'], ['', '299px', '238px']] },
    shotBig: [[M, '92vw', '255px'], [T, '93vw'], ['', '668px', '459px']], shot: [[T, '46vw', '136px'], ['', '278px', '221px']],
    pick: [['', '102px', '78px']], split: [[T, '93vw', '81vw'], ['', '595px', '517px']],
  };
  const links = [['/v2/about', 'About us'], ...(stories.length ? [['/v2/testimonials', 'Testimonials']] : []), ['/v2/faqs', 'FAQs'], ['/v2/contact', 'Contact us'], ['/blog', 'Blog']];

  function page(path, { title, description, body, chat = hello }) {
    const here = h => path === h ? ' aria-current="page"' : '';
    // noindex: these pages repeat the main site's content while v2 is being reviewed.
    const html = `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} | ${site.name}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/brand/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/tinos-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/v2.css">
<link rel="stylesheet" href="/assets/ui.css">
<script src="/assets/v2.js" type="module"></script>
<script type="speculationrules">{"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/assets/*"}}]},"eagerness":"moderate"}]}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
<div class="strip"><div class="wrap"><a href="mailto:${site.email}">${icon('envelope-simple-bold')}${site.email}</a><span>${icon('map-pin-bold')}${site.address}</span></div></div>
<div class="wrap brand"><a class="logo" href="/v2">${logo}</a><div class="call"><a href="tel:${site.tel}"><small>Call now</small>${site.phone}</a><a class="wa" href="${hello}" aria-label="Chat on WhatsApp">${icon('whatsapp-logo-fill')}</a></div>
<button class="find" type="button" data-index="v2" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" hidden><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><span>Search</span><kbd></kbd></button>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${icon('list-bold')}<span>Menu</span></button></div>
<div class="navbar"><div class="wrap">
<nav id="nav" aria-label="Main">
<a href="/v2"${here('/v2')}>Home</a><details class="drop"><summary>Destinations</summary><div>${destinations.map(d => `<a href="/v2/packages?region=${d.region}"><span lang="hi">${d.hi}</span>${d.name}</a>`).join('')}</div></details>
<details class="drop"><summary>Tour packages</summary><div>${packages.map(p => `<a href="/v2/packages/${p.slug}"${here('/v2/packages/' + p.slug)}>${esc(p.title)}</a>`).join('')}<a href="/v2/packages"${here('/v2/packages')}><b>View all packages</b></a></div></details>
<a href="/v2/about"${here('/v2/about')}>About</a><a href="/v2/contact"${here('/v2/contact')}>Contact</a><a class="phone" href="/v2/customize"${here('/v2/customize')}>Plan my yatra</a>
</nav><a class="btn" href="/v2/customize">Plan my yatra</a>
</div></div></header>
<main id="main">
${body}
</main>
<footer>
<section class="wrap talk"><h2>Ready for your spiritual journey?</h2><p>Tell us where you want to go and when. We handle transport, darshan planning and hotels, so you can keep your mind on the journey.</p>
<div class="reach"><span class="logo">${logo}</span><a href="tel:${site.tel}"><small>Call us</small>${site.phone}</a></div>
<a class="btn" href="${hello}">Ready to explore? Let’s chat${icon('arrow-right-bold')}</a></section>
<div class="hills" aria-hidden="true"></div>
<div class="ground"><div class="wrap">
<div class="cols"><div><h2>Destinations</h2>${destinations.map(d => `<a href="/v2/packages?region=${d.region}">${d.name}</a>`).join('')}</div><div><h2>${site.name}</h2>${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div><div><h2>Plan</h2><a href="/v2/packages">All packages</a><a href="/v2/customize">Build your own yatra</a><a href="/varanasi-tour-package">Varanasi guide</a><a href="/ayodhya-tour-package">Ayodhya guide</a></div><div><h2>Talk to us</h2><a href="tel:${site.tel}">${icon('phone-bold')}${site.phone}</a><a href="${hello}">${icon('whatsapp-logo-fill')}WhatsApp</a><a href="mailto:${site.email}">${icon('envelope-simple-bold')}${site.email}</a><a href="mailto:${site.email2}">${icon('envelope-simple-bold')}${site.email2}</a><span>${icon('map-pin-bold')}${site.address}</span>${site.socials.map(([n, ic, h]) => `<a href="${h}">${icon(ic)}${n}</a>`).join('')}</div></div>
<div class="legal"><span>© ${new Date().getFullYear()} ${site.name}</span><nav aria-label="Policies"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/refunds">Refunds</a><a href="/photo-credits">Photo credits</a></nav></div>
</div></div>
<a class="chat" href="${chat}" aria-label="Chat with us on WhatsApp">${icon('whatsapp-logo-fill')}<span>Chat with us</span></a></footer>
</body>
</html>
`;
    mkdirSync(join(out, path), { recursive: true });
    writeFileSync(join(out, path, 'index.html'), html);
  }

  const card = p => `<article class="card" data-price="${p.price || ''}" data-days="${p.days}"><div class="pic">${img(photo(p), { box: box.card })}<span class="badge">${p.days} day${p.days > 1 ? 's' : ''}</span></div><div class="in"><h3><a href="/v2/packages/${p.slug}">${esc(p.title)}</a></h3><div class="chips-s"><span>${icon('map-pin-bold')}${place(p.region).name}${p.nights ? ` (${p.nights}N)` : ''}</span>${stars(p.rating)}</div><div class="foot">${cost(p)}<span class="btn dark" aria-hidden="true">View details</span></div></div></article>`;
  const review = ([q, n, c, t]) => { const p = packages.find(x => x.title === t); return `<figure class="review"><figcaption><span class="ava" aria-hidden="true">${n.split(' ').map(x => x[0]).join('')}</span><span><b>${n}</b>From ${c}</span></figcaption><blockquote>${q}</blockquote>${p ? `<a href="/v2/packages/${p.slug}">${icon('map-pin-bold')}${esc(t)}</a>` : ''}</figure>`; };
  const cover = (photo, h, p, extra = '') => `<section class="cover">${img(photo, { eager: true, box: box.cover })}<div class="wrap"><h1>${h}</h1><p>${p}</p>${extra}</div></section>`;
  const invite = `<section class="wrap sec"><div class="invite">${img('ghats', { alt: '', box: box.invite })}<div><h2>Kashi, Prayagraj and Ayodhya, <em>in one trip</em></h2><p>Combine destinations and we’ll plan the route, hotels and darshan around your dates.</p><a class="btn" href="/v2/customize?to=kashi,prayagraj,ayodhya">Plan this route</a></div></div></section>`;

  page('/v2', {
    title: 'Spiritual Tours Across India', description: 'Plan a yatra to Kashi, Ayodhya, Prayagraj, the Himalaya, Bodh Gaya or Naimisaranya.',
    body: `<section class="hero"><div class="wrap"><div class="say"><h1>${words(['Plan', 'your', 'sacred', 'yatra', 'with', 'ease'])}</h1><p>Step into a world of meaning, where faith, history and culture come alive.</p>
<form class="search" action="/v2/packages"><label><span class="sr">Destination</span>${icon('map-pin-duotone')}<select name="region"><option value="">Choose a destination</option>${destinations.map(d => `<option value="${d.region}">${d.name}</option>`).join('')}</select></label><button class="btn" type="submit">Search</button></form></div>
<div class="photos"><img src="/assets/theme/hero-ghat.webp" sizes="(max-width:44rem) 44vw, (max-width:60rem) 235px, 335px" width="736" height="920" alt="Sunrise over the Ganga from the steps of a ghat" fetchpriority="high"><img src="/assets/theme/hero-temple.webp" sizes="(max-width:44rem) 44vw, (max-width:60rem) 235px, 335px" width="736" height="1104" alt="Temple spire seen through a carved stone gateway at night"></div></div><div class="horizon" aria-hidden="true"></div></section>
<div class="wrap"><dl class="stats">${stats.map(([n, l], i) => `<div>${icon(['compass', 'map-pin', 'star', 'seal-check'][i] + '-duotone')}<dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl></div>
<section class="sec" data-group><div class="wrap head"><h2>Sacred <em>destinations</em></h2><div class="tools"><div class="seg" role="group" aria-label="Trip length"><button type="button" data-max="99" aria-pressed="true">All</button><button type="button" data-max="2" aria-pressed="false">1–2 days</button><button type="button" data-min="3" data-max="4" aria-pressed="false">3–4 days</button><button type="button" data-min="5" data-max="99" aria-pressed="false">5+ days</button></div>${arrows('places', 'destinations')}</div></div>
<div class="rail" id="places">${destinations.map(d => { return `<a class="tile" data-days="${inRegion(d.region).map(p => p.days).join()}" href="/v2/packages?region=${d.region}">${img(d.region, { box: box.tile })}<h3><span lang="hi">${d.hi}</span>${d.name}</h3><p>${d.line}</p><i>${icon('arrow-right-bold')}</i></a>`; }).join('')}</div></section>
<section class="sky sec" data-group><div class="wrap head mid"><h2>Popular <em>itineraries</em></h2><p>Every package can be changed to suit your dates and family.</p><div class="tools"><div class="seg" role="group" aria-label="Budget"${packages.some(p => p.price) ? '' : ' hidden'}><button type="button" data-key="price" data-max="999999" aria-pressed="true">All</button><button type="button" data-key="price" data-max="7999" aria-pressed="false">Under ₹8,000</button><button type="button" data-key="price" data-min="8000" data-max="15000" aria-pressed="false">₹8,000–15,000</button><button type="button" data-key="price" data-min="15001" data-max="999999" aria-pressed="false">Above ₹15,000</button></div>${arrows('popular', 'packages')}</div></div>
<div class="rail" id="popular">${packages.map(card).join('')}</div></section>
${stories.length ? `<section class="sec"><div class="wrap head"><h2>Stories from <em>our yatris</em></h2><div class="tools">${arrows('stories', 'stories')}</div></div><div class="rail" id="stories">${stories.map(review).join('')}</div></section>` : ''}
<section class="wrap"><div class="head mid"><h2>Find your <em>place of peace</em></h2><p>Six holy places, from river ghats to mountain ashrams.</p></div><div class="bento">${['himalaya', 'kashi', 'ayodhya', 'bodhgaya', 'prayagraj', 'naimisaranya'].map(r => `<a class="tile" href="/v2/packages?region=${r}">${img(r, { box: box.bento[r] || box.bento.other })}<h3>${place(r).name}</h3><p>${from(r)}</p><i>${icon('arrow-right-bold')}</i></a>`).join('')}</div></section>
${packages.filter(p => p.price).length > 1 ? `<section class="wrap sec"><div class="head mid"><h2>A yatra for <em>every budget</em></h2></div><div class="budgets">${budgets.map(b => { const n = packages.filter(p => p.price && p.price <= b).length; return `<a href="/v2/packages?max=${b}"><em>Below</em><b>${inr(b)}</b><span>${n} package${n > 1 ? 's' : ''}</span></a>`; }).join('')}</div></section>` : ''}
<section class="how sec"><div class="wrap"><div class="head mid"><h2>How your <em>yatra</em> comes together</h2></div><ol>${steps.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>
${invite}`,
  });

  page('/v2/packages', {
    title: 'All Tour Packages', description: 'Filter spiritual tour packages by destination, budget and length.',
    body: `<section class="wrap first"><h1 class="h">All <em>tour packages</em></h1><div class="listing">
<form class="side" id="filters"><details open><summary>Filters</summary>
<fieldset><legend>Destination</legend>${destinations.map(d => `<label><input type="checkbox" name="region" value="${d.region}">${d.name}</label>`).join('')}</fieldset>
<fieldset><legend>Budget per person</legend>${[['', 'Any budget'], ...budgets.map(b => [b, 'Below ' + inr(b)])].map(([v, t], i) => `<label><input type="radio" name="max" value="${v}"${i ? '' : ' checked'}>${t}</label>`).join('')}</fieldset>
<fieldset><legend>Length</legend>${[['', 'Any length'], ['1-2', '1–2 days'], ['3-4', '3–4 days'], ['5-99', '5 days or more']].map(([v, t], i) => `<label><input type="radio" name="len" value="${v}"${i ? '' : ' checked'}>${t}</label>`).join('')}</fieldset>
<button class="btn quiet" type="reset">Clear filters</button></details></form>
<div><div class="sortbar"><p id="count" role="status">${packages.length} package${packages.length > 1 ? 's' : ''}</p><label>Sort by <select id="sort"><option value="">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="short">Shortest first</option></select></label></div>
<div id="list">${packages.map((p, i) => `<article class="row" data-i="${i}" data-region="${p.region}" data-price="${p.price || ''}" data-days="${p.days}"><div class="pic">${img(photo(p), { box: box.row })}<span class="badge">${p.nights ? `${p.nights} night${p.nights > 1 ? 's' : ''}` : '1 day'}</span></div><div class="in"><h2><a href="/v2/packages/${p.slug}">${esc(p.title)}</a></h2><div class="chips-s"><span>${icon('map-pin-bold')}${esc(p.location)}</span>${stars(p.rating)}</div><p>${esc(p.shortDescription)}</p><div class="chips-g">${has(p).slice(0, 5).map(([, t]) => `<span>${icon('check-bold')}${t}</span>`).join('')}</div><div class="foot">${cost(p)}<span class="btn dark" aria-hidden="true">View details</span></div></div></article>`).join('')}</div>
<div id="none" hidden><p>No package matches these filters. Remove one, or let us build a yatra for you.</p><a class="btn" href="/v2/customize">Plan my yatra</a></div></div></div></section>
${stories.length ? `<section class="sec"><div class="wrap head mid"><h2>Reviews from <em>our yatris</em></h2></div><div class="wrap cols3">${stories.slice(0, 3).map(review).join('')}</div></section>` : ''}`,
  });

  for (const p of packages) {
    const g = pics(p), meals = p.itinerary.filter(d => d.meals).map(d => `Day ${d.day}: ${esc(d.meals)}`), beds = p.itinerary.filter(d => d.accommodation).map(d => `Night ${d.day}: ${esc(d.accommodation)}`);
    const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
    page(`/v2/packages/${p.slug}`, {
      chat: wa(`Namaste! I have a question about the ${p.title}.`),
      title: `${p.title}, ${p.duration}`, description: p.shortDescription,
      body: `<div class="wrap first"><div class="shots n${g.length}">${g.map((k, i) => img(k, { eager: !i, box: i ? box.shot : box.shotBig })).join('')}</div>
<div class="detail"><div><nav class="tabs" aria-label="On this page"><a href="#trip">Trip details</a><a href="#days">Itinerary</a><a href="#covered">Inclusions</a><a href="#policy">Good to know</a></nav>
<section id="trip"><h1>${esc(p.title)}</h1><div class="chain"><span><b>${p.days}</b>D${p.nights ? ` / <b>${p.nights}</b>N` : ''}</span><span>${icon('map-pin-bold')}${esc(p.location)}</span>${p.rating ? `<span>${icon('star-fill')}${p.rating} from ${p.reviewCount} reviews</span>` : ''}</div><p>${esc(p.description)}</p></section>
<ul class="services">${has(p).map(([ic, t]) => `<li>${icon(ic)}${t}</li>`).join('')}</ul>
<section class="panel"><h2>Trip highlights</h2>${ticks(p.highlights)}</section>
<section class="panel" id="days"><div class="ph"><h2>Day-wise itinerary</h2><button class="btn quiet" type="button" id="expand" hidden>Expand all</button></div>${p.itinerary.map((d, i) => `<details class="day"${i ? '' : ' open'}><summary><span class="num"><b>${d.day}</b><em>Day</em></span><span>${esc(d.title)}</span></summary><div><p>${esc(d.description)}</p>${list(d.activities.map(esc))}</div></details>`).join('')}</section>
<div class="${p.exclusions.length ? 'two' : ''}" id="covered"><section class="panel yes"><h2>Included</h2>${ticks(p.inclusions)}</section>${p.exclusions.length ? `<section class="panel no"><h2>Not included</h2>${ticks(p.exclusions, 'x-bold')}</section>` : ''}</div>
<section id="policy">${acc([['Meals', list(meals)], ...(beds.length ? [['Hotels', list(beds)]] : []), ['Cancellation', '<p>Free cancellation up to 7 days before departure. <a href="/refunds">Read the refund policy</a>.</p>'], ['Changing this package', `<p>${faqs[3][1]}</p>`], ['Travelling with seniors', `<p>${faqs[1][1]}</p>`]])}</section></div>
<aside><div class="pricebox">${cost(p)}${p.originalPrice ? `<span class="save">Save ${inr(p.originalPrice - p.price)}</span>` : ''}</div>
<form class="enquire" id="enquire" data-wa="${site.whatsapp}" data-title="${esc(p.title)}" data-price="${p.price || ''}"><h2>Enquire now</h2><div class="pair"><label>Start date<input type="date" name="date"></label><label>Travellers<input type="number" name="people" min="1" max="50" value="2" required></label></div>${p.options ? `<fieldset><legend>Choose an option</legend>${p.options.map((o, i) => `<label><input type="radio" name="option" value="${esc(o.name)}" data-price="${o.price}"${i ? '' : ' checked'}><span>${esc(o.name)}<br><small>${esc(o.includes)}</small></span><span>${inr(o.price)}</span></label>`).join('')}</fieldset>` : ''}${p.addOns.length ? `<fieldset><legend>Add-ons</legend>${p.addOns.map(a => `<label><input type="checkbox" name="extra" value="${esc(a.name)}"><span>${esc(a.name)}</span><span>${inr(a.price)}</span></label>`).join('')}</fieldset>` : ''}<label>Anything we should know?<textarea name="note" rows="2"></textarea></label>${p.price ? `<p class="total"><span>Estimate${p.addOns.length ? ' before add-ons' : ''}</span><b id="total">${inr(p.price * 2)}</b></p>` : ''}${agree}<button class="btn" type="submit">${icon('whatsapp-logo-fill')}Send on WhatsApp</button></form></aside></div></div>
${packages.length > 1 ? `<section class="sky sec"><div class="wrap head"><h2>Related <em>packages</em></h2><div class="tools">${arrows('related', 'packages')}</div></div><div class="rail" id="related">${packages.filter(x => x !== p).map(card).join('')}</div></section>` : ''}
<div class="bar">${cost(p)}<a class="btn" href="#enquire">Enquire now</a></div>`,
    });
  }

  page('/v2/customize', {
    title: 'Plan Your Own Yatra', description: 'Choose your destinations, dates and group, and get an itinerary on WhatsApp.',
    body: `<section class="wrap first"><div class="head mid"><h1 class="h">Where is your heart <em>calling you?</em></h1><p>Pick one place or several. We’ll reply on WhatsApp with a route and a quote.</p></div>
<form class="picker" id="planner" data-wa="${site.whatsapp}"><fieldset class="picks"><legend class="sr">Destinations</legend>${destinations.map(d => `<label>${img(d.region, { alt: '', box: box.pick })}<input type="checkbox" name="to" value="${d.region}" data-name="${d.name}"><span><b>${d.name}</b>${d.line}</span><i>${tags[d.region]}</i></label>`).join('')}</fieldset>
<div class="enquire"><h2>Your trip</h2><p id="route" role="status">No destination chosen yet</p><label>Start date<input type="date" name="date"></label><div class="pair"><label>Days<input type="number" name="days" min="1" max="30" value="4" required></label><label>Travellers<input type="number" name="people" min="1" max="50" value="2" required></label></div><label class="check"><input type="checkbox" name="senior">Senior citizens are travelling</label><label>Anything we should know?<textarea name="note" rows="2"></textarea></label>${agree}<button class="btn" type="submit">${icon('whatsapp-logo-fill')}Send on WhatsApp</button></div></form></section>
<section class="sky sec"><div class="wrap head"><h2>Or start from a <em>ready package</em></h2><div class="tools">${arrows('ready', 'packages')}</div></div><div class="rail" id="ready">${packages.map(card).join('')}</div></section>`,
  });

  page('/v2/about', {
    title: 'About Us', description: 'How D Asha and Shivgovind Patel started ShivShaktiKashi.',
    body: `${cover('ghats', 'Born from devotion, <em>built for yatris</em>', 'We don’t just organize trips. We facilitate divine connections.', '<a class="btn" href="/v2/packages">Explore packages</a>')}
<section class="wrap sec split">${img('aarti', { box: box.split })}<div><h2>Our <em>story</em></h2><p>Growing up in the spiritual heartland of India, D Asha and Shivgovind Patel saw how deeply people were changed by visiting sacred sites.</p><p>They also saw how hard it could be, from confusing itineraries to overcrowded darshan queues. In 2021 they brought their local expertise and devotion together to create ShivShaktiKashi.</p><p>The aim was simple: take away the logistics, so yatris can focus on the inner journey.</p></div></section>
<section class="sky sec"><div class="wrap"><dl class="stats plain">${stats.map(([n, l]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl><blockquote class="quote">“We believe that every soul traveling to Kashi or Ayodhya is a guest of the Divine. Our duty is to serve them with the same reverence.”</blockquote></div></section>
<section class="wrap sec"><div class="head mid"><h2>What we <em>hold to</em></h2></div><div class="cols3">${[['hands-praying', 'Service over commerce', 'We see our work as seva. Every itinerary is made with genuine care for the pilgrim’s experience.'], ['seal-check', 'Authenticity and trust', 'We work with local guides and temple priests, and tell you plainly what each journey includes.'], ['boat', 'Seamless journeys', 'We handle transport, darshan planning and hotels, so you don’t have to.']].map(([i, t, d]) => `<div class="fact">${icon(i + '-duotone')}<h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>
${invite}`,
  });

  page('/v2/contact', {
    title: 'Contact Us', description: 'Call, WhatsApp or email ShivShaktiKashi in Varanasi.',
    body: `${cover('kashi', 'Talk to <em>us</em>', 'Tell us where you want to go and when. We’ll reply on WhatsApp.', `<a class="btn" href="${hello}">${icon('whatsapp-logo-fill')}Chat on WhatsApp</a>`)}
<section class="wrap sec"><div class="head mid"><h2>How can we <em>help?</em></h2></div><div class="cols3">${[
      ['compass', 'Planning a yatra', 'Get an itinerary and quote for your dates.', hello, 'Message on WhatsApp'],
      ['ticket', 'Already booked', 'Change dates, add nights or ask about your trip.', wa('Namaste! I have a question about my booking.'), 'Ask about a booking'],
      ['phone', 'Prefer to talk', 'Speak to our team in Kashi.', 'tel:' + site.tel, site.phone],
      ['chat-circle-dots', 'Something went wrong', 'Tell us what happened and we’ll look into it.', `mailto:${site.email}?subject=Feedback%20on%20my%20yatra`, 'Email us'],
      ['users-three', 'Large groups', 'Family, temple or office groups.', wa('Namaste! I want to plan a yatra for a large group.'), 'Plan a group yatra'],
      ['hands-praying', 'Work with us', 'For guides, hotels and travel partners.', `mailto:${site.email}?subject=Working%20together`, site.email],
    ].map(([i, t, d, h, l]) => `<div class="fact">${icon(i === 'phone' ? 'phone-bold' : i + '-duotone')}<h3>${t}</h3><p>${d}</p><a href="${h}">${l}</a></div>`).join('')}</div></section>
<section class="sky sec"><div class="wrap office">${skyline}<h2>Visit us in <em>Kashi</em></h2><p>${icon('map-pin-bold')}${site.address}</p><a class="btn dark" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(site.address)}">Get directions</a></div></section>`,
  });

  page('/v2/faqs', {
    title: 'Frequently Asked Questions', description: 'Answers about darshan bookings, price, seniors, timing, changes and booking.',
    body: `<section class="wrap first narrow"><div class="head mid"><h1 class="h">Questions <em>before you travel</em></h1></div>${acc(faqs, 1)}<div class="after"><p>Still unsure about something?</p><a class="btn" href="${hello}">${icon('whatsapp-logo-fill')}Ask on WhatsApp</a><a class="btn quiet" href="tel:${site.tel}">Call ${site.phone}</a></div></section>`,
  });

  if (stories.length) page('/v2/testimonials', {
    title: 'Testimonials', description: 'What yatris say about travelling with ShivShaktiKashi.',
    body: `<section class="wrap first"><div class="head mid"><h1 class="h">Stories from <em>our yatris</em></h1></div><div class="cols3">${stories.map(review).join('')}</div></section>${invite}`,
  });

  return 7 + packages.length;
}
