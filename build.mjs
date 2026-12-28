// Builds the static site into dist/. No dependencies.
//   node build.mjs          build once
//   node build.mjs --serve  build, then serve on http://127.0.0.1:4820
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, stats, destinations, slides, steps, stories, faqs, cityPages, posts } from './src/content/site.mjs';
import { buildV2 } from './src/v2/pages.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'dist');
const packages = JSON.parse(readFileSync(join(root, 'src/content/packages.json'), 'utf8'));

const photos = JSON.parse(readFileSync(join(root, 'src/content/photos.json'), 'utf8'));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inr = n => '₹' + n.toLocaleString('en-IN');
const wa = text => esc(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`);
const hello = wa('Namaste! I want to book a spiritual yatra. Please help!');
const place = r => destinations.find(d => d.region === r);
const img = (key, { alt = photos[key].alt, eager = false } = {}) =>
  `<img src="/assets/images/${key}.webp" width="${photos[key].w}" height="${photos[key].h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
const icon = (name, cls = '') => readFileSync(join(root, `src/icons/${name}.svg`), 'utf8').trim().replace('<svg ', `<svg class="ic ${cls}" aria-hidden="true" `);
const stars = p => !p.rating ? '' : `<span>${icon('star-fill', 'gold')}${p.rating}</span>`;
const leaves = p => p.dates ? `<span class="dates">${icon('calendar-blank-duotone')}${p.dates}</span>` : '';
const lasts = p => `<span>${icon('clock-bold')}${esc(p.duration)}</span>`;
const pausePlay = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path class="ps" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="pl" d="M5 2.5v11l8-5.5z"/></svg>';
const arrows = (id, what, loop) => `<div class="arrows">${loop ? `<button class="hold" type="button" aria-label="Pause ${what}" data-what="${what}" hidden>${pausePlay}</button>` : ''}<button type="button" data-scroll="${id}" data-dir="-1" aria-label="Previous ${what}">${icon('arrow-left-bold')}</button><button type="button" data-scroll="${id}" data-dir="1" aria-label="Next ${what}">${icon('arrow-right-bold')}</button></div>`;
const ticks = (a, mark = 'check-bold') => `<ul class="ticks">${a.map(x => `<li>${icon(mark)}${esc(x)}</li>`).join('')}</ul>`;

const nav = [['/packages', 'Packages'], ['/#destinations', 'Destinations'], ['/blog', 'Blog'], ['/about', 'About us']];

const written = [];
function page(path, { title, description, body, image = 'hero', index = true }) {
  const full = path === '/' ? title : `${title} | ${site.name}`;
  const html = `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${index ? `<link rel="canonical" href="${site.url}${path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.url}${path}">
<meta property="og:image" content="${site.url}/assets/images/${image}.webp">
<meta name="twitter:card" content="summary">
<link rel="icon" href="/favicon.ico">
<link rel="preload" href="/assets/fonts/baloo2-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/site.js" type="module"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="arch" clipPathUnits="objectBoundingBox"><path d="M0 .985V.25Q.005.165.085.15Q.095.082.2.08Q.235.03.345.043Q.45.045.5 0Q.55.045.655.043Q.765.03.8.08Q.905.082.915.15Q.995.165 1 .25V.985Q1 1 .98 1H.02Q0 1 0 .985Z"/></clipPath></svg>
<header class="top"><div class="wrap">
<a class="logo" href="/">${icon('flower-lotus-fill')}<span>ShivShakti<b>Kashi</b></span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${icon('list-bold')}<span>Menu</span></button>
<nav class="nav" id="nav" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${path === h || path.startsWith(h + '/') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" href="${hello}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a></nav>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="zari"></div><div class="wrap">
<div class="foot">
<div><a class="logo" href="/">${icon('flower-lotus-fill')}<span>ShivShakti<b>Kashi</b></span></a><p>Spiritual travel across India’s most sacred destinations, crafted with devotion in Kashi.</p><p>Founded by D Asha and Shivgovind Patel.</p></div>
<div><h2>Journeys</h2><ul>${packages.filter((p, i) => packages.findIndex(q => q.region === p.region) === i).map(p => `<li><a href="/packages/${p.slug}">${place(p.region).name}</a></li>`).join('')}</ul></div>
<div><h2>Explore</h2><ul><li><a href="/varanasi-tour-package">Varanasi guide</a></li><li><a href="/ayodhya-tour-package">Ayodhya guide</a></li><li><a href="/blog">Blog</a></li><li><a href="/about">About us</a></li></ul></div>
<div><h2>Contact</h2><ul><li><a href="tel:${site.tel}">${icon('phone-bold')}${site.phone}</a></li><li><a href="${hello}">${icon('whatsapp-logo-fill')}WhatsApp</a></li><li><a href="mailto:${site.email}">${icon('envelope-simple-bold')}Email us</a></li></ul><p class="addr">${icon('map-pin-bold')}<span>${site.address}</span></p></div>
</div>
<div class="legal"><span>© ${new Date().getFullYear()} ${site.name}</span><a class="link" href="/photo-credits">Photo credits</a><span>${site.email}</span></div>
${readFileSync(join(root, 'src/wordmark.svg'), 'utf8').trim()}
</div></footer>
</body>
</html>
`;
  const file = path === '/404' ? join(out, '404.html') : join(out, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (index) written.push(path);
}

const card = (p, i = 0) => `<article class="card" data-i="${i}" data-region="${p.region}" data-style="${p.category}" data-price="${p.price || ''}" data-rating="${p.rating || 0}" data-days="${p.days}">
<div class="pic">${img(p.photo || p.region)}</div>
<div class="meta">${leaves(p)}${lasts(p)}${stars(p)}${p.limitedSlots ? '<span>Limited slots</span>' : ''}</div>
<h3><a href="/packages/${p.slug}">${esc(p.title)}</a></h3>
<p>${esc(p.shortDescription)}</p>
<div class="price">${p.price ? `From <b>${inr(p.price)}</b>${p.originalPrice ? `<s>${inr(p.originalPrice)}</s>` : ''}` : '<b>Price on request</b>'}</div>
</article>`;

const band = (h, p, link = hello) => `<section class="wrap"><div class="band"><div><h2>${h}</h2><p>${p}</p></div><div class="btns"><a class="btn" href="${link}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a><a class="btn quiet" href="tel:${site.tel}">Call ${site.phone}</a></div></div></section>`;

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'src/assets'), join(out, 'assets'), { recursive: true });
cpSync(join(root, 'src/assets/favicon.ico'), join(out, 'favicon.ico'));

page('/', {
  title: 'ShivShaktiKashi — Spiritual Travel & Divine Journeys Across India',
  description: 'Personalized spiritual journeys with VIP Darshan, Ganga Aarti, and expert local guides across Varanasi, Ayodhya, Prayagraj and the Himalaya.',
  body: `<section class="stage" id="hero" aria-roledescription="carousel" aria-label="Featured journeys"><div class="scene slides"><div class="deck">${slides.map((s, i) => `<div class="slide${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}"${i ? ' inert' : ''}>${img(s.photo, { eager: !i })}<div class="wrap"><h${i ? 2 : 1}>${s.title}</h${i ? 2 : 1}><p>${s.text}</p><div class="btns"><a class="btn" href="${s.link}">${s.button}</a><a class="btn quiet" href="${i ? wa(`Namaste! I am interested in a ${s.name} journey.`) : hello}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a></div></div></div>`).join('')}</div>
<div class="wrap dial" hidden><div class="names">${slides.map((s, i) => `<button type="button"${i ? '' : ' aria-current="true"'}>${s.name}<i></i></button>`).join('')}</div><button class="round pause" type="button" aria-label="Pause slideshow">${pausePlay}</button><button class="round step" type="button" data-dir="-1" aria-label="Previous slide">${icon('arrow-left-bold')}</button><button class="round step" type="button" data-dir="1" aria-label="Next slide">${icon('arrow-right-bold')}</button></div></div>
<form class="finder" action="/packages"><label><span>${icon('map-pin-duotone')}Destination</span><select name="region"><option value="all">Anywhere</option>${destinations.map(d => `<option value="${d.region}">${d.name}</option>`).join('')}</select></label><label><span>${icon('calendar-blank-duotone')}Start date</span><input type="date" name="date"></label><label><span>${icon('users-three-duotone')}Travellers</span><input type="number" name="people" min="1" max="50" value="2"></label><button class="btn" type="submit">Find a yatra</button></form></section>
<div class="wrap"><dl class="stats">${stats.map(([n, l], i) => `<div>${icon(['compass', 'map-pin', 'star', 'seal-check'][i] + '-duotone')}<dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl></div>
<section class="section" id="destinations"><div class="wrap head"><h2>India’s most divine places</h2>${arrows('places', 'destinations', true)}</div><ul class="rail" id="places" data-loop="38">${destinations.map(d => `<li><a class="place" href="/packages?region=${d.region}">${img(d.region)}<span class="hi" lang="hi">${d.hi}</span><span class="en">${d.name}<small>${d.line}</small></span></a></li>`).join('')}</ul></section>
<section class="silk section"><div class="zari"></div><div class="wrap"><div class="head"><h2>Choose your yatra</h2><a class="link" href="/packages">View all packages</a></div><div class="plans">${packages.filter(p => p.price).slice(0, 4).map((p, i) => `<article class="plan${i ? '' : ' top-pick'}"><div class="meta">${lasts(p)}${stars(p)}</div><h3>${esc(p.title)}</h3><div class="cost">${inr(p.price)}${p.originalPrice ? ` <s>${inr(p.originalPrice)}</s>` : ''}</div><div class="per">per person</div><ul>${p.highlights.slice(0, 4).map(h => `<li>${icon('check-bold')}${esc(h)}</li>`).join('')}</ul><a class="btn${i ? ' quiet' : ''}" href="/packages/${p.slug}" aria-label="View ${esc(p.title)}">View journey</a></article>`).join('')}</div></div><div class="zari"></div></section>
<section class="wrap section how"><div class="tall">${img('ghats')}</div><div><h2>How to begin your journey</h2><ol class="steps">${steps.map(([t, d], i) => `<li>${icon(['chat-circle-dots', 'sliders-horizontal', 'ticket', 'hands-praying'][i] + '-duotone')}<h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>
<section class="soft section"><div class="wrap head"><h2>What our yatris say</h2>${arrows('stories', 'stories', true)}</div><div class="rail" id="stories" data-loop="26">${stories.map(([q, n, c, p]) => `<figure class="story"><div>${icon('quotes-fill')}</div><blockquote>${q}</blockquote><figcaption><b>${n}</b>, ${c}<br>${p}</figcaption></figure>`).join('')}</div></section>
<section class="wrap section split"><h2>Questions before you travel</h2><div class="acc">${faqs.map(([q, a]) => `<details><summary>${q}</summary><div class="in">${a}</div></details>`).join('')}</div></section>
<section class="finale"><div class="wrap"><img class="buti" src="/assets/ornament/buti.webp" width="176" height="284" alt="" loading="lazy"><h2>Begin your divine transformation</h2><p class="lead">Limited slots are available for the festival season. Tell us your dates and we’ll reply with an itinerary and quote.</p><div class="btns"><a class="btn" href="${hello}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a><a class="btn quiet" href="tel:${site.tel}">Call ${site.phone}</a></div></div><div class="strip" aria-hidden="true">${['ghats', 'bodhgaya', 'aarti', 'himalaya', 'ayodhya', 'sarnath'].map(k => img(k, { alt: '' })).join('')}</div></section>`,
});

page('/packages', {
  title: 'Spiritual Tour Packages: Kashi, Ayodhya, Prayagraj & More',
  description: 'Curated spiritual packages across Kashi, Ayodhya, Prayagraj, the Himalaya, Bodh Gaya and Naimisaranya.',
  body: `<section class="wrap intro"><h1>All spiritual journeys</h1><p class="lead">Curated packages for every yatri, from two-day darshan trips to week-long Himalayan retreats.</p></section>
<section class="wrap" style="padding-bottom:var(--section)"><h2 class="sr">Packages</h2>
<div class="filters"><div class="chips" role="group" aria-label="Destination"><button type="button" data-region="all" aria-pressed="true">All</button>${destinations.map(d => `<button type="button" data-region="${d.region}" aria-pressed="false">${d.name}</button>`).join('')}</div>
<div class="selects"><label><span class="sr">Journey style</span><select id="style"><option value="all">Any style</option>${[...new Set(packages.map(p => p.category))].map(c => `<option value="${c}">${c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select></label>
<label><span class="sr">Sort by</span><select id="sort"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Highest rated</option><option value="short">Shortest first</option></select></label></div></div>
<p class="sr" id="count" role="status">${packages.length} packages</p>
<div class="grid g3" id="packages">${packages.map(card).join('')}</div>
<div id="none" hidden><p class="lead" style="margin-bottom:1.25rem">No package matches both filters.</p><button class="btn quiet" id="reset" type="button">Show all packages</button></div></section>`,
});

for (const p of packages) page(`/packages/${p.slug}`, {
  title: `${p.title}: ${p.duration}`, description: p.shortDescription, image: p.photo || p.region,
  body: `<section class="wrap intro"><a class="crumb link" href="/packages">All packages</a><h1>${esc(p.title)}</h1><div class="meta"><span>${icon('map-pin-bold')}${esc(p.location)}</span>${leaves(p)}${lasts(p)}${p.rating ? `<span>${icon('star-fill', 'gold')}${p.rating} (${p.reviewCount} reviews)</span>` : ''}${p.limitedSlots ? '<span>Limited slots</span>' : ''}</div></section>
<div class="wrap detail" style="padding-bottom:var(--section)"><div>${img(p.photo || p.region, { eager: true })}
<section class="block"><h2>About this journey</h2><p>${esc(p.description)}</p></section>
<section class="block"><h2>Highlights</h2>${ticks(p.highlights)}</section>
<section class="block"><h2>Day by day</h2><div class="acc">${p.itinerary.map((d, i) => `<details${i ? '' : ' open'}><summary><span><span class="day">Day ${d.day}</span>${esc(d.title)}</span></summary><div class="in"><p>${esc(d.description)}</p><ul>${d.activities.map(a => `<li>${esc(a)}</li>`).join('')}</ul><p class="stay"><span>${icon('fork-knife-duotone')}Meals: ${esc(d.meals)}</span>${d.accommodation ? `<span>${icon('bed-duotone')}Stay: ${esc(d.accommodation)}</span>` : ''}</p></div></details>`).join('')}</div></section>
<section class="block"><h2>What’s covered</h2>${p.exclusions.length ? `<div class="two"><div><h3>Included</h3>${ticks(p.inclusions)}</div><div><h3>Not included</h3><div class="muted">${ticks(p.exclusions, 'x-bold')}</div></div></div>` : ticks(p.inclusions)}</section>
</div>
<form class="book" id="book" data-title="${esc(p.title)}" data-price="${p.price || ''}" data-wa="${site.whatsapp}"${p.dates ? ` data-dates="${p.dates}"` : ''}>
<h2 class="sr">Book this journey</h2>${p.price ? `<div class="cost">${inr(p.price)}${p.originalPrice ? `<s>${inr(p.originalPrice)}</s>` : ''}</div><div class="muted">per person</div>` : `<div class="cost">Price on request</div><div class="muted">${p.dates ? 'Message us and we’ll reply with a quote.' : 'Send your dates and we’ll reply with a quote.'}</div>`}
${p.dates ? `<div class="fixed">${icon('calendar-blank-duotone')}<span>Fixed group dates<b>${p.dates}</b></span></div>` : ''}<div class="row"${p.dates ? ' style="grid-template-columns:1fr"' : ''}>${p.dates ? '' : '<label><span class="t">Start date</span><input type="date" name="date"></label>'}<label><span class="t">Travellers</span><input type="number" name="people" min="1" max="50" value="2" required></label></div>
${p.addOns.length ? `<fieldset><legend>Add-ons</legend>${p.addOns.map(a => `<label class="opt"><input type="checkbox" name="extra" value="${esc(a.name)}"><span>${esc(a.name)}<small>${esc(a.description)}</small></span><span>${inr(a.price)}</span></label>`).join('')}</fieldset>` : ''}
${p.price ? `<div class="sum"><span>Estimated total</span><span id="total">${inr(p.price * 2)}</span></div><div class="fine" style="margin:0">Before add-ons. We confirm the final quote on WhatsApp.</div>` : ''}
<button class="btn" type="submit">${icon('whatsapp-logo-fill')}Book via WhatsApp</button><p class="fine">Free cancellation up to 7 days before departure.</p></form></div>
<div class="bar"><span>${p.price ? `<b>${inr(p.price)}</b> <span class="muted">per person</span>` : '<b>Price on request</b>'}</span><a class="btn" href="#book">${p.dates ? 'Book a place' : 'Choose dates'}</a></div>`,
});

page('/about', {
  title: 'About Us: The Founders’ Story', description: 'How D Asha and Shivgovind Patel started ShivShaktiKashi to remove the logistical hurdles of pilgrimage.',
  body: `<section class="wrap intro"><h1>Our spiritual journey</h1><p class="lead">We don’t just organize trips. We facilitate divine connections.</p></section>
<section class="wrap split" style="align-items:center">${img('aarti', { eager: true })}<div class="prose"><h2 style="margin-top:0">Born from devotion, built for yatris</h2><p>Growing up in the spiritual heartland of India, D Asha and Shivgovind Patel witnessed firsthand the profound transformations people experienced when visiting sacred sites.</p><p>They also noticed the immense difficulties pilgrims faced, from confusing itineraries to overcrowded darshan queues. In 2021, they united their local expertise and deep devotion to create ShivShaktiKashi.</p><p>Their vision was simple: to remove the logistical hurdles of pilgrimage, allowing yatris to focus entirely on their inner spiritual journey.</p></div></section>
<section class="wrap section"><blockquote class="pull">“We believe that every soul traveling to Kashi or Ayodhya is a guest of the Divine. Our duty is to serve them with the same reverence.”</blockquote></section>
<section class="soft section"><div class="wrap split"><h2>What we hold to</h2><div class="prose"><h3>${icon('hands-praying-duotone')}Service over commerce</h3><p class="muted">We view our work as seva (selfless service). Every itinerary is crafted with devotion and genuine care for the pilgrim’s experience.</p><h3 style="margin-top:2rem">${icon('seal-check-duotone')}Authenticity and trust</h3><p class="muted">From handpicked local guides to verified temple priests, we ensure authenticity in every ritual and destination.</p><h3 style="margin-top:2rem">${icon('boat-duotone')}Seamless journeys</h3><p class="muted">We handle transportation, VIP darshan passes, and accommodation, so you can focus on the divine.</p></div></div></section>
${band('Start your journey with us', 'Tell us where you want to go and when. We’ll plan the rest.')}`,
});

page('/blog', {
  title: 'Spiritual Travel Blog: Guides, Tips & Sacred Stories', description: 'Practical guides for India’s holiest destinations.',
  body: `<section class="wrap intro"><h1>Spiritual travel guides</h1><p class="lead">Tips, stories, and practical guides for India’s holiest destinations, written by pilgrims, for pilgrims.</p></section>
<section class="wrap" style="padding-bottom:var(--section)"><h2 class="sr">Articles</h2><div class="grid g2">${posts.map(p => `<article class="card"><div class="pic">${img(p.photo || p.region)}</div><div class="meta"><span>${p.type}</span><span>${p.mins} min read</span></div><h3><a href="/blog/${p.slug}">${esc(p.title)}</a></h3><p>${p.excerpt}</p></article>`).join('')}</div></section>`,
});

for (const p of posts) page(`/blog/${p.slug}`, {
  title: p.title, description: p.excerpt, image: p.photo || p.region,
  body: `<article class="wrap intro"><div class="article"><a class="crumb link" href="/blog">All guides</a><h1>${esc(p.title)}</h1><div class="meta"><span>${p.author}</span><span>${p.date}</span><span>${p.mins} min read</span></div>${img(p.photo || p.region, { eager: true })}<div class="prose">${p.html}</div></div></article>
${band('Ready to begin your journey?', `Our team will plan your yatra to ${p.topic === 'Ganga Aarti' ? 'see the Ganga Aarti' : p.topic === 'Kumbh Mela' ? 'the Kumbh Mela' : p.topic}.`, wa(`Namaste! I read your guide on ${p.topic} and want to plan a yatra.`))}`,
});

for (const c of cityPages) page(`/${c.slug}`, {
  title: c.title, description: c.lead, image: c.region,
  body: `<section class="stage"><div class="scene low">${img(c.region, { eager: true })}<div class="wrap"><h1>${c.title}</h1><p>${c.lead} Starting from ${inr(packages.find(p => p.region === c.region).price)}.</p><div class="btns"><a class="btn" href="${wa(`Namaste! I am interested in the ${c.title}.`)}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a></div></div></div></section>
<section class="wrap section split"><h2>${c.heading}</h2><div class="prose">${c.body.map(x => `<p>${x}</p>`).join('')}</div></section>
<section class="wrap split"><h2>What’s included</h2>${ticks(c.includes)}</section>
<section class="wrap section"><div class="head"><h2>Available packages</h2><a class="link" href="/packages">View all packages</a></div><div class="grid g2">${packages.filter(p => p.region === c.region).map(card).join('')}</div></section>
${band(`Plan your ${place(c.region).name} yatra`, 'Message us on WhatsApp and get a custom itinerary within 30 minutes.')}`,
});

page('/photo-credits', {
  title: 'Photo Credits', description: 'Photographers and licences for the images on this site.',
  body: `<section class="wrap intro"><h1>Photo credits</h1><p class="lead">Thank you to the photographers who share their work. Images have been resized and cropped.</p></section>
<section class="wrap" style="padding-bottom:var(--section)"><ul class="credits">${Object.entries(photos).map(([k, c]) => `<li>${img(k)}<div><a class="link" href="${esc(c.source)}">${esc(c.title)}</a><br><span class="muted">${esc(c.by)}, <a href="${esc(c.licenseUrl)}">${esc(c.license)}</a></span></div></li>`).join('')}</ul>
<div class="prose block"><h2>Textiles and icons</h2><p>The gold border is a photograph of a <a href="https://commons.wikimedia.org/wiki/File:%27Sari%27_from_Varanasi_(north-central_India),_silk_and_gold-wrapped_silk_yarn_with_supplementary_weft_brocade.jpg">silk and gold brocade sari from Varanasi</a> (public domain).</p><p>The flower motif comes from an <a href="https://commons.wikimedia.org/wiki/File:Textile_(India),_late_18th%E2%80%93early_19th_century_(CH_18443143).jpg">Indian textile of the late 18th to early 19th century</a> in the Cooper Hewitt collection (public domain).</p><p>Icons are from <a href="https://phosphoricons.com">Phosphor Icons</a> (<a href="/assets/ornament/phosphor-icons-LICENSE.txt">MIT licence</a>).</p></div></section>`,
});

page('/404', { index: false, title: 'Page not found', description: 'This page does not exist.', body: `<section class="wrap intro" style="min-height:55vh"><h1>This page doesn’t exist</h1><p class="lead" style="margin-bottom:2rem">The link may be old or mistyped.</p><a class="btn" href="/packages">View tour packages</a></section>` });

const v2 = buildV2({ out, packages, esc, inr, wa, icon, img, ticks });

writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.map(p => `<url><loc>${site.url}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${written.length} pages into dist/, plus ${v2} under /v2`);

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain' };
  const port = process.env.PORT || 4820;
  createServer((req, res) => {
    let file;
    try { file = join(out, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch { file = out + '/404'; }
    if (file.startsWith(out) && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    const ok = file.startsWith(out) && existsSync(file);
    if (!ok) file = join(out, '404.html');
    res.writeHead(ok ? 200 : 404, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
}
