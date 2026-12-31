// Builds the static site into dist/. Run `npm install` first.
//   node build.mjs          build once
//   node build.mjs --serve  build, then serve on http://127.0.0.1:4820
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import esbuild from 'esbuild';
import { services } from './src/content/services.mjs';
import { policies } from './src/content/policies.mjs';
import { backgrounds, fit, responsive } from './src/images.mjs';
import { site, policyDate, agree, stats, destinations, slides, steps, stories, faqs, cityPages, posts, tripPhotos, guestPhotos, galleryGuests, galleryPlaces, trail } from './src/content/site.mjs';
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
const img = (key, { alt = photos[key].alt, eager = false, box } = {}) =>
  `<img src="/assets/images/${key}.webp" sizes="${fit(photos[key].w / photos[key].h, ...box)}" width="${photos[key].w}" height="${photos[key].h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
// Phones ask for a little less than the box, which can't be seen behind the dark shading.
// Largest box each kind of photo fills: [media query, width, height]. See fit() in src/images.mjs.
const M = '(max-width:44rem)', T = '(max-width:60rem)';
const box = {
  slide: [[M, '100vw', '360px'], ['', '128vw', '736px']], low: [['', '98vw', '576px']],
  place: [[M, '280px', '300px'], ['', '320px', '436px']], fan: [[M, '250px', '300px'], ['', '340px', '504px']],
  frame: [[M, '92vw', '340px'], ['', '1216px']], tall: [[M, '340px', '442px'], ['', '490px', '642px']],
  big: [[M, '92vw', '340px'], [T, '93vw', '436px'], ['', '600px', '724px']],
  card: [[M, '92vw', '69vw'], [T, '46vw', '35vw'], ['', '590px', '443px']],
  strip: [[M, '200px', '208px'], ['', '330px', '336px']], credit: [['', '112px', '84px']],
  detail: [[T, '93vw', '62vw'], ['', '724px', '483px']], article: [[M, '92vw', '61vw'], ['', '672px', '448px']],
  split: [[T, '93vw', '117vw'], ['', '410px', '512px']],
};
const icon = (name, cls = '') => readFileSync(join(root, `src/icons/${name}.svg`), 'utf8').trim().replace('<svg ', `<svg class="ic ${cls}" aria-hidden="true" `);
const stars = p => !p.rating ? '' : `<span>${icon('star-fill', 'gold')}${p.rating}</span>`;
const leaves = p => p.dates ? `<span class="dates">${icon('calendar-blank-duotone')}${p.dates}</span>` : '';
const lasts = p => `<span>${icon('clock-bold')}${esc(p.duration)}</span>`;
const pausePlay = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path class="ps" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="pl" d="M5 2.5v11l8-5.5z"/></svg>';
const arrows = (id, what, loop) => `<div class="arrows">${loop ? `<button class="hold" type="button" aria-label="Pause ${what}" data-what="${what}" hidden>${pausePlay}</button>` : ''}<button type="button" data-scroll="${id}" data-dir="-1" aria-label="Previous ${what}">${icon('arrow-left-bold')}</button><button type="button" data-scroll="${id}" data-dir="1" aria-label="Next ${what}">${icon('arrow-right-bold')}</button></div>`;
const ticks = (a, mark = 'check-bold') => `<ul class="ticks">${a.map(x => `<li>${icon(mark)}${esc(x)}</li>`).join('')}</ul>`;

const mark = readFileSync(join(root, 'src/art/logo-mark.svg'), 'utf8').trim().replace('<svg ', '<svg aria-hidden="true" ');
const logo = `${mark}<span>${site.name}</span>`;
const budgets = [3000, 5000, 10000, 15000, 25000];
const socials = `<ul class="social">${site.socials.map(([n, ic, h]) => `<li><a href="${h}" aria-label="${n}" title="${n}">${icon(ic)}</a></li>`).join('')}</ul>`;

// Places without a package yet open WhatsApp instead of an empty list
const offered = destinations.filter(d => packages.some(p => p.region === d.region));
const go = (region, name) => offered.some(d => d.region === region) ? `/packages?region=${region}` : wa(`Namaste! I am interested in a ${name} journey.`);
const ask = p => p.price ? inr(p.price) : 'Price on request';

const nav = [['/packages', 'Packages'], ['/services', 'Services'], ['/#destinations', 'Destinations'], ['/gallery', 'Gallery'], ['/blog', 'Blog'], ['/about', 'About us']];

const tripPic = ([f, w, h, alt]) => `<img src="/assets/trips/${f}.webp" sizes="${M} ${w > h ? 92 : 45}vw, ${T} min(93vw, ${Math.round(w / h * 420)}px), ${Math.round(w / h * 345)}px" width="${w}" height="${h}" style="--r:${(w / h).toFixed(3)}" alt="${alt}" loading="lazy">`;

const written = [];
const { ga4, clarity } = site.analytics, tracking = Boolean(ga4 || clarity);
const ld = data => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;
const agency = { '@type': 'TravelAgency', '@id': site.url + '/#business', name: site.name, url: site.url, telephone: site.tel, email: site.email, image: site.url + '/assets/og/hero.jpg', logo: site.url + '/assets/brand/icon-512.png', address: { '@type': 'PostalAddress', ...site.postal }, sameAs: site.socials.map(s => s[2]) };
const crumbs = list => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + path })) });
const mapLink = `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(site.name + ', ' + site.address)}`;
function page(path, { title, description, body, image = 'hero', index = true, chat = hello, schema = [], bar = true, script = '' }) {
  const full = path === '/' ? title : `${title} | ${site.name}`;
  const html = `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${index ? `<link rel="canonical" href="${site.url}${path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.url}${path}">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${site.url}/assets/og/${image}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(photos[image].alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#671231">
${site.verify.google ? `<meta name="google-site-verification" content="${esc(site.verify.google)}">\n` : ''}${site.verify.bing ? `<meta name="msvalidate.01" content="${esc(site.verify.bing)}">\n` : ''}<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/brand/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/tinos-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
<link rel="stylesheet" href="/assets/ui.css">
${script}<script src="/assets/site.js" type="module"></script>
${tracking ? `<script src="/assets/consent.js" type="module" data-analytics data-ga4="${esc(ga4)}" data-clarity="${esc(clarity)}"></script>\n` : ''}${schema.map(ld).join('')}
<script type="speculationrules">{"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/assets/*"}}]},"eagerness":"moderate"}]}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="arch" clipPathUnits="objectBoundingBox"><path d="M0 .985V.25Q.005.165.085.15Q.095.082.2.08Q.235.03.345.043Q.45.045.5 0Q.55.045.655.043Q.765.03.8.08Q.905.082.915.15Q.995.165 1 .25V.985Q1 1 .98 1H.02Q0 1 0 .985Z"/></clipPath></svg>
<div class="topline" role="region" aria-label="Contact details"><div class="wrap"><a href="mailto:${site.email}">${icon('envelope-simple-bold')}${site.email}</a><span>${icon('map-pin-bold')}${site.address}</span><a href="tel:${site.tel}">${icon('phone-bold')}${site.phone}</a></div></div>
<header class="top"><div class="wrap">
<a class="logo" href="/">${logo}</a>
<button class="find" type="button" data-index="main" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" hidden><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><span>Search</span><kbd></kbd></button>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav">${icon('list-bold')}<span>Menu</span></button>
<nav class="nav" id="nav" aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${path === h || path.startsWith(h + '/') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="btn" href="${hello}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a></nav>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="hills" aria-hidden="true"></div><div class="ground"><div class="wrap">
<div class="foot">
<div><h2>${site.name}</h2><p>Spiritual travel across India’s most sacred destinations, crafted with devotion in Kashi.</p><p>Founded by D Asha and Shivgovind Patel.</p>${socials}</div>
<div><h2>Journeys</h2><ul>${packages.filter((p, i) => packages.findIndex(q => q.region === p.region) === i).map(p => `<li><a href="/packages/${p.slug}">${place(p.region).name}</a></li>`).join('')}</ul></div>
<div><h2>Services</h2><ul>${services.map(s => `<li><a href="/services/${s.slug}">${s.service} in ${s.area}</a></li>`).join('')}</ul></div>
<div><h2>Explore</h2><ul>${cityPages.map(c => `<li><a href="/${c.slug}">${c.city} guide</a></li>`).join('')}<li><a href="/gallery">Gallery</a></li><li><a href="/blog">Blog</a></li><li><a href="/about">About us</a></li><li><a href="/contact">Contact us</a></li></ul></div>
<div><h2>Contact</h2><ul><li><a href="tel:${site.tel}">${icon('phone-bold')}${site.phone}</a></li><li><a href="${hello}">${icon('whatsapp-logo-fill')}WhatsApp</a></li><li><a href="mailto:${site.email}">${icon('envelope-simple-bold')}Email us</a></li><li><a class="gmail" href="mailto:${site.email2}">${icon('envelope-simple-bold')}<span>${site.email2.replace('@', '<wbr>@')}</span></a></li></ul><p class="addr">${icon('map-pin-bold')}<a href="${mapLink}">${site.address}</a></p></div>
</div>
<div class="legal"><span>© ${new Date().getFullYear()} ${site.name}</span><nav aria-label="Policies"><a class="link" href="/privacy">Privacy</a><a class="link" href="/terms">Terms</a><a class="link" href="/refunds">Refunds</a><a class="link" href="/photo-credits">Photo credits</a>${tracking ? '<button class="link" type="button" data-cookies hidden>Cookie settings</button>' : ''}</nav><span>${site.email}</span></div>
</div></div>
<a class="chat" href="${chat}" aria-label="Chat with us on WhatsApp">${icon('whatsapp-logo-fill')}<span>Chat with us</span></a></footer>
${bar && !body.includes('class="bar"') ? `<div class="bar cta" role="region" aria-label="Book or call"><a class="btn quiet" href="tel:${site.tel}">${icon('phone-bold')}Call</a><a class="btn" href="${chat}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a></div>\n` : ''}</body>
</html>
`;
  const file = path === '/404' ? join(out, '404.html') : join(out, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (index) written.push(path);
}

const card = (p, i = 0) => `<article class="card" data-i="${i}" data-region="${p.region}" data-style="${p.category}" data-price="${p.price || ''}" data-rating="${p.rating || 0}" data-days="${p.days}">
<div class="pic">${img(p.photo || p.region, { box: box.card })}</div>
<div class="meta">${leaves(p)}${lasts(p)}${stars(p)}</div>
<h3><a href="/packages/${p.slug}">${esc(p.title)}</a></h3>
<p>${esc(p.shortDescription)}</p>
<div class="price">${p.price ? `${p.options || p.addOns.length ? 'From ' : ''}<b>${inr(p.price)}</b>${p.originalPrice ? `<s>${inr(p.originalPrice)}</s>` : ''} per person` : '<b>Price on request</b>'}</div>
</article>`;

const band = (h, p, link = hello) => `<section class="wrap"><div class="band"><div><h2>${h}</h2><p>${p}</p></div><div class="btns"><a class="btn" href="${link}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a><a class="btn quiet" href="tel:${site.tel}">Call ${site.phone}</a></div></div></section>`;

// Emptied rather than deleted: Windows keeps the folder itself locked while something reads it
mkdirSync(out, { recursive: true });
readdirSync(out).forEach(f => rmSync(join(out, f), { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
cpSync(join(root, 'src/assets'), join(out, 'assets'), { recursive: true });
cpSync(join(root, 'src/assets/favicon.ico'), join(out, 'favicon.ico'));

// Home page. The first package is the featured trip; add "featured": true to another to change it.
// Price cards need two packages, and the "Connect" grid needs three (one large, the rest in pairs).
const spotlight = packages.find(p => p.featured) || packages[0];
const [lead, ...others] = packages;
const beside = others.slice(0, others.length >= 4 ? 4 : 2);
const priced = packages.filter(p => p.price);
const fact = (ic, label, value) => `<div>${icon(ic)}<dt>${label}</dt><dd>${esc(value)}</dd></div>`;

// Map of India with a dashed trail through the holy places
const map = JSON.parse(readFileSync(join(root, 'src/content/india-map.json'), 'utf8'));
const pins = trail.map(([id]) => map.stops[id]);
const route = pins.slice(1).reduce((d, [x, y], i) => {
  const [a, c] = pins[i], bend = i % 2 ? -.18 : .18; // each leg bows a little, left then right
  return d + `Q${((a + x) / 2 + (y - c) * bend).toFixed(1)} ${((c + y) / 2 - (x - a) * bend).toFixed(1)} ${x} ${y}`;
}, 'M' + pins[0].join(' '));
const trailMap = `<svg class="map" viewBox="0 0 ${map.width} ${map.height}" role="img" aria-label="Map of India with a trail joining ${trail.map(s => s[1]).join(', ')}"><path class="land" d="${map.outline}"/><mask id="drawn"><path class="draw" pathLength="1" d="${route}"/></mask><path class="route" mask="url(#drawn)" d="${route}"/>${pins.map(([x, y], i) => `<g class="pin" data-stop="${i}" transform="translate(${x} ${y})"><circle r="12.5"/><text y="5">${i + 1}</text></g>`).join('')}</svg>`;

page('/', {
  title: 'ShivShaktiKashi — Spiritual Travel & Divine Journeys Across India',
  schema: [agency, { '@type': 'WebSite', name: site.name, url: site.url }],
  // Room for the scrolling river is made before the first paint, and only where it will play
  script: `<script>if(matchMedia('(prefers-reduced-motion:no-preference)').matches&&window.WebGL2RenderingContext&&!navigator.connection?.saveData)document.documentElement.classList.add('live')</script>\n`,
  description: 'Personalized spiritual journeys with temple darshan, Ganga Aarti, and local guides across Varanasi, Ayodhya, Prayagraj and the Himalaya.',
  body: `<section class="stage" id="hero" aria-roledescription="carousel" aria-label="Featured journeys"><div class="scene slides"><div class="deck">${slides.map((s, i) => `<div class="slide${i ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}"${i ? ' inert' : ''}>${img(s.photo, { eager: !i, box: box.slide })}<div class="wrap"><h${i ? 2 : 1}>${s.title}</h${i ? 2 : 1}><p>${s.text}</p><div class="btns">${s.link || offered.some(d => d.region === s.region) ? `<a class="btn" href="${s.link || go(s.region)}">${s.button}</a>` : ''}<a class="btn${s.link || offered.some(d => d.region === s.region) ? ' quiet' : ''}" href="${i ? wa(`Namaste! I am interested in a ${s.name} journey.`) : hello}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a></div></div></div>`).join('')}</div>
<div class="wrap dial" hidden><div class="names">${slides.map((s, i) => `<button type="button"${i ? '' : ' aria-current="true"'}>${s.name}<i></i></button>`).join('')}</div><button class="round pause" type="button" aria-label="Pause slideshow">${pausePlay}</button><button class="round step" type="button" data-dir="-1" aria-label="Previous slide">${icon('arrow-left-bold')}</button><button class="round step" type="button" data-dir="1" aria-label="Next slide">${icon('arrow-right-bold')}</button></div></div>
<form class="finder" action="/packages"><label><span>${icon('map-pin-duotone')}Destination</span><select name="region"><option value="all">Anywhere</option>${offered.map(d => `<option value="${d.region}">${d.name}</option>`).join('')}</select></label><label><span>${icon('calendar-blank-duotone')}Start date</span><input type="date" name="date"></label><label><span>${icon('users-three-duotone')}Travellers</span><input type="number" name="people" min="1" max="50" value="2"></label><button class="btn" type="submit">Find a yatra</button></form></section>
<div class="wrap"><dl class="stats">${stats.map(([n, l], i) => `<div>${icon(['compass', 'map-pin', 'star', 'seal-check'][i] + '-duotone')}<dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl></div>
<section class="section" id="destinations"><div class="wrap head"><h2>India’s most divine places</h2>${arrows('places', 'destinations', true)}</div><ul class="rail" id="places" data-loop="38">${destinations.map(d => `<li><a class="place" href="${go(d.region, d.name)}">${img(d.region, { box: box.place })}<span class="hi" lang="hi">${d.hi}</span><span class="en">${d.name}<small>${d.line}</small></span></a></li>`).join('')}</ul></section>
<section class="river"><div class="river-view">${img('aarti', { alt: '', box: box.low })}<canvas aria-hidden="true"></canvas><div class="wrap"><div class="river-line"><h2>At dusk, one lamp is lit</h2><p>A wick, a little ghee, a leaf or a clay bowl.</p></div><div class="river-line"><p class="big-line">Then the whole river answers</p><p>Flame after flame, until the Ganga carries them all.</p></div><div class="river-line"><p class="big-line">Come and set yours afloat</p><a class="btn" href="/services/ganga-aarti-tour-in-varanasi">See the Ganga Aarti${icon('arrow-right-bold')}</a></div></div></div></section>
<section class="welcome"><div class="wrap"><div><h2>Where culture meets soul</h2><p class="lead">Wherever in the world your journey starts, we bring you to the heart of India’s living heritage, where faith, history and culture come alive.</p><a class="btn" href="/packages">Explore tours${icon('arrow-right-bold')}</a></div><div class="photos"><img src="/assets/theme/hero-ghat.webp" sizes="(max-width:44rem) 44vw, (max-width:60rem) 180px, 315px" width="736" height="920" alt="Sunrise over the Ganga from the steps of a ghat" loading="lazy"><img src="/assets/theme/hero-temple.webp" sizes="(max-width:44rem) 44vw, (max-width:60rem) 180px, 315px" width="736" height="1104" alt="Temple spire seen through a carved stone gateway at night" loading="lazy"></div></div><div class="skyline" aria-hidden="true"><i></i><i></i><svg viewBox="0 0 420 110"><path d="M12 98Q210 -62 408 98"/><circle cx="12" cy="98" r="5"/><circle cx="408" cy="98" r="5"/><path class="plane" d="M232 18l-22-3-9-13h-5l4 13-13 0-5-6h-4l3 9-3 9h4l5-6 13 0-4 13h5l9-13z"/></svg></div></section>
${packages.length > 1 ? `<section class="silk section"><div class="zari"></div><div class="wrap"><div class="head"><h2>Choose your yatra</h2><a class="link" href="/packages">View all packages</a></div><div class="plans">${packages.slice(0, 4).map((p, i) => `<article class="plan${i ? '' : ' top-pick'}"><div class="meta">${lasts(p)}${stars(p)}</div><h3>${esc(p.title)}</h3><div class="cost">${p.options ? '<small>From</small> ' : ''}${ask(p)}${p.originalPrice ? ` <s>${inr(p.originalPrice)}</s>` : ''}</div>${p.price ? '<div class="per">per person</div>' : ''}<ul>${p.highlights.slice(0, 4).map(h => `<li>${icon('check-bold')}${esc(h)}</li>`).join('')}</ul><a class="btn${i ? ' quiet' : ''}" href="/packages/${p.slug}" aria-label="View ${esc(p.title)}">View journey</a></article>`).join('')}</div></div><div class="zari"></div></section>` : ''}
<section class="wrap section how"><div class="tall">${img('ghats', { box: box.tall })}</div><div><h2>How to begin your journey</h2><ol class="steps">${steps.map(([t, d], i) => `<li>${icon(['chat-circle-dots', 'sliders-horizontal', 'ticket', 'hands-praying'][i] + '-duotone')}<h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div></section>
<section class="spotlight"><div class="wrap"><h2>${esc(spotlight.headline || spotlight.title)}</h2><div class="frame"><span class="ribbon">Featured</span>${img(spotlight.photo || spotlight.region, { box: box.frame })}<dl>${fact('clock-bold', 'Duration', spotlight.duration)}${spotlight.dates ? fact('calendar-blank-duotone', 'Group dates', spotlight.dates) : fact('calendar-blank-duotone', 'Dates', 'Any day you choose')}${fact('map-pin-duotone', 'Place', spotlight.location)}${fact('hands-praying-duotone', 'Highlights', (spotlight.stops || spotlight.highlights.length) + ' sacred stops')}</dl><a class="btn" href="/packages/${spotlight.slug}">View this journey${icon('arrow-right-bold')}</a></div></div></section>
${packages.length > 2 ? `<section class="wrap section connect"><div class="intro-row"><div><p class="eyebrow">Immerse yourself in</p><h2>Connect through culture and faith</h2><img class="dancer" src="/assets/theme/dancer.webp" sizes="152px" width="420" height="640" alt="" loading="lazy"></div><div><p class="muted">Follow sacred routes through historic shrines, river ghats and living traditions, with a local guide beside you.</p><a class="btn" href="/packages">Discover more${icon('arrow-right-bold')}</a></div></div>
<div class="tours"><article class="card big">${img(lead.photo || lead.region, { box: box.big })}<div class="meta"><span>${icon('map-pin-bold')}${esc(lead.location)}</span>${lasts(lead)}</div><h3><a href="/packages/${lead.slug}">${esc(lead.title)}</a></h3><p>${esc(lead.shortDescription)}</p></article>${beside.map(p => `<article class="card"><div class="pic">${img(p.photo || p.region, { box: box.card })}</div><div class="meta"><span>${icon('map-pin-bold')}${place(p.region).name}</span></div><h3><a href="/packages/${p.slug}">${esc(p.title)}</a></h3><div class="days">${icon('calendar-blank-duotone')}${p.days} day${p.days > 1 ? 's' : ''}</div></article>`).join('')}</div></section>` : ''}
<section class="trail"><div class="wrap"><div class="chart">${trailMap}</div><div><h2>Follow the sacred trail</h2><p>Seven holy stops across the north of India. Take one, or join several into a single yatra.</p><ol>${trail.map(([, name, line, region], i) => `<li><a href="${go(region, name)}" data-stop="${i}"><b>${i + 1}</b><span>${name}<small>${line}</small></span></a></li>`).join('')}</ol></div></div></section>
<section class="fan-section section"><div class="wrap"><h2>Designer of <span class="keep">tradition-rich</span> experiences</h2><div class="fan" id="fan" role="group" aria-label="Destinations"><ul>${destinations.map(d => { const n = packages.filter(p => p.region === d.region).length; return `<li><a href="${go(d.region, d.name)}">${img(d.region, { box: box.fan })}<h3>${d.name}</h3><span>${n ? `${n} trip${n > 1 ? 's' : ''}` : 'Plan with us'}</span></a></li>`; }).join('')}</ul><button type="button" data-dir="-1" aria-label="Previous destination" hidden>${icon('arrow-left-bold')}</button><button type="button" data-dir="1" aria-label="Next destination" hidden>${icon('arrow-right-bold')}</button><p class="sr" role="status"></p></div></div></section>
${priced.length > 1 ? `<section class="wrap section budget"><div class="parade"><img src="/assets/theme/elephant.webp" sizes="(max-width:44rem) 74px, 176px" width="585" height="360" alt="" loading="lazy"><div><h2>A yatra for every budget</h2><p class="muted">Pick what you’d like to spend per person.</p></div><img src="/assets/theme/elephant.webp" sizes="(max-width:44rem) 74px, 176px" width="585" height="360" alt="" loading="lazy"></div><div class="budgets">${budgets.filter(b => priced.some(p => p.price <= b)).map(b => { const n = packages.filter(p => p.price && p.price <= b).length; return `<a href="/packages?max=${b}"><span>${icon('flower-lotus-fill')}Below<b>${inr(b)}</b><small>${n} package${n > 1 ? 's' : ''}</small></span></a>`; }).join('')}</div></section>` : ''}
<section class="lens section"><div class="wrap"><h2>India through our lens</h2><p class="muted">Moments from the places we travel to.</p><div class="columns">${tripPhotos.map((col, i) => `<div>${col.map(([f, w, h, alt]) => `<img src="${new URL(`/assets/trips/${f}.webp`, site.url).pathname}" sizes="${fit(w / h, ...(i === 1 ? [[M, '92vw', '53vw'], ['', '647px', '370px']] : [[M, '46vw', '61vw'], ['', '270px', '560px']]))}" width="${w}" height="${h}" alt="${alt}" loading="lazy">`).join('')}</div>`).join('')}</div></div></section>
<section class="wrap section guests"><h2>On the road with our yatris</h2><p class="muted">Photos from journeys our guests have taken with us.</p>${guestPhotos.map(row => `<div class="row-pics">${row.map(tripPic).join('')}</div>`).join('')}<a class="btn" href="/gallery">See all photos</a></section>
${stories.length ? `<section class="soft section"><div class="wrap head"><h2>What our yatris say</h2>${arrows('stories', 'stories', true)}</div><div class="rail" id="stories" data-loop="26">${stories.map(([q, n, c, p]) => `<figure class="story"><div>${icon('quotes-fill')}</div><blockquote>${q}</blockquote><figcaption><b>${n}</b>, ${c}${packages.some(x => x.title === p) ? `<br>${p}` : ''}</figcaption></figure>`).join('')}</div></section>` : ''}
<section class="wrap section split ask"><div class="guide"><h2>Questions before you travel</h2><p class="muted">Can’t find your answer? Ask us on WhatsApp.</p><a class="btn" href="${hello}">${icon('whatsapp-logo-fill')}Ask a question</a><img src="/assets/theme/sari.webp" sizes="108px" width="235" height="800" alt="" loading="lazy"></div><div class="acc">${faqs.map(([q, a], i) => `<details name="faq"${i ? '' : ' open'}><summary>${q}</summary><div class="in">${a}</div></details>`).join('')}</div></section>
<section class="finale"><div class="wrap"><img class="buti" src="/assets/ornament/buti.webp" sizes="88px" width="176" height="284" alt="" loading="lazy"><h2>Begin your divine transformation</h2><p class="lead">Tell us your dates and we’ll reply with an itinerary and quote.</p><div class="btns"><a class="btn" href="${hello}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a><a class="btn quiet" href="tel:${site.tel}">Call ${site.phone}</a></div></div><div class="strip" aria-hidden="true">${['ghats', 'bodhgaya', 'aarti', 'himalaya', 'ayodhya', 'sarnath'].map(k => img(k, { alt: '', box: box.strip })).join('')}</div></section>`,
});

page('/packages', {
  title: 'Spiritual Tour Packages',
  description: `Spiritual tour packages in ${offered.map(d => d.name).join(', ')}, planned by our team in Kashi.`,
  body: `<section class="wrap intro"><h1>All spiritual journeys</h1><p class="lead">Planned by our team in Kashi. Every yatra can be changed to suit your dates and your family.</p></section>
<section class="listing"><div class="wrap"><h2 class="sr">Packages</h2>
<div class="filters"${packages.length > 3 ? '' : ' hidden'}><div class="chips" role="group" aria-label="Destination"><button type="button" data-region="all" aria-pressed="true">All</button>${offered.map(d => `<button type="button" data-region="${d.region}" aria-pressed="false">${d.name}</button>`).join('')}</div>
<div class="selects"><label><span class="sr">Journey style</span><select id="style"><option value="all">Any style</option>${[...new Set(packages.map(p => p.category))].map(c => `<option value="${c}">${c[0].toUpperCase() + c.slice(1)}</option>`).join('')}</select></label>
<label><span class="sr">Budget per person</span><select id="budget"><option value="">Any budget</option>${budgets.map(b => `<option value="${b}">Below ${inr(b)}</option>`).join('')}</select></label>
<label><span class="sr">Sort by</span><select id="sort"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Highest rated</option><option value="short">Shortest first</option></select></label></div></div>
<p class="sr" id="count" role="status">${packages.length} package${packages.length > 1 ? 's' : ''}</p>
<div class="grid ${packages.length > 1 ? 'g3' : 'solo'}" id="packages">${packages.map(card).join('')}</div>
<div id="none" hidden><p class="lead" style="margin-bottom:1.25rem">No package matches these filters.</p><button class="btn quiet" id="reset" type="button">Show all packages</button></div></div></section>`,
});

for (const p of packages) page(`/packages/${p.slug}`, {
  schema: [{ '@type': 'TouristTrip', name: p.title, description: p.shortDescription, url: `${site.url}/packages/${p.slug}`, image: `${site.url}/assets/og/${p.photo || p.region}.jpg`, provider: { '@id': agency['@id'], '@type': 'TravelAgency', name: site.name }, ...(p.price && { offers: { '@type': 'Offer', price: p.price, priceCurrency: 'INR', url: `${site.url}/packages/${p.slug}` } }) }, crumbs([['Home', '/'], ['Packages', '/packages'], [p.title, `/packages/${p.slug}`]])],
  chat: wa(`Namaste! I have a question about the ${p.title}.`),
  title: `${p.title}: ${p.duration}`, description: p.shortDescription, image: p.photo || p.region,
  body: `<section class="wrap intro"><a class="crumb link" href="/packages">All packages</a><h1>${esc(p.title)}</h1><div class="meta"><span>${icon('map-pin-bold')}${esc(p.location)}</span>${leaves(p)}${lasts(p)}${p.rating ? `<span>${icon('star-fill', 'gold')}${p.rating} (${p.reviewCount} reviews)</span>` : ''}</div></section>
<div class="wrap detail" style="padding-bottom:var(--section)"><div>${img(p.photo || p.region, { eager: true, box: box.detail })}
<section class="block"><h2>About this journey</h2><p>${esc(p.description)}</p></section>
<section class="block"><h2>Highlights</h2>${ticks(p.highlights)}</section>
<section class="block"><h2>Day by day</h2><div class="acc">${p.itinerary.map((d, i) => `<details${i ? '' : ' open'}><summary><span><span class="day">Day ${d.day}</span>${esc(d.title)}</span></summary><div class="in"><p>${esc(d.description)}</p><ul>${d.activities.map(a => `<li>${esc(a)}</li>`).join('')}</ul><p class="stay">${d.meals ? `<span>${icon('fork-knife-duotone')}Meals: ${esc(d.meals)}</span>` : ''}${d.accommodation ? `<span>${icon('bed-duotone')}Stay: ${esc(d.accommodation)}</span>` : ''}</p></div></details>`).join('')}</div></section>
<section class="block"><h2>What’s covered</h2>${p.options ? `<div class="choices">${p.options.map(o => `<div><h3>${esc(o.name)}</h3><b>${inr(o.price)}</b><small>per person</small><p>${esc(o.includes)}</p></div>`).join('')}</div><h3>In every option</h3>` : ''}${p.exclusions.length ? `<div class="two"><div><h3>Included</h3>${ticks(p.inclusions)}</div><div><h3>Not included</h3><div class="muted">${ticks(p.exclusions, 'x-bold')}</div></div></div>` : ticks(p.inclusions)}</section>
</div>
<form class="book" id="book" data-title="${esc(p.title)}" data-price="${p.price || ''}" data-wa="${site.whatsapp}"${p.dates ? ` data-dates="${p.dates}"` : ''}>
<h2 class="sr">Book this journey</h2>${p.price ? `<div class="cost">${p.options ? '<small>From</small> ' : ''}${inr(p.price)}${p.originalPrice ? `<s>${inr(p.originalPrice)}</s>` : ''}</div><div class="muted">per person</div>` : `<div class="cost">Price on request</div><div class="muted">${p.dates ? 'Message us and we’ll reply with a quote.' : 'Send your dates and we’ll reply with a quote.'}</div>`}
${p.dates ? `<div class="fixed">${icon('calendar-blank-duotone')}<span>Fixed group dates<b>${p.dates}</b></span></div>` : ''}<div class="row"${p.dates ? ' style="grid-template-columns:1fr"' : ''}>${p.dates ? '' : '<label><span class="t">Start date</span><input type="date" name="date"></label>'}<label><span class="t">Travellers</span><input type="number" name="people" min="1" max="50" value="2" required></label></div>
${p.options ? `<fieldset><legend>Choose an option</legend>${p.options.map((o, i) => `<label class="opt"><input type="radio" name="option" value="${esc(o.name)}" data-price="${o.price}"${i ? '' : ' checked'}><span>${esc(o.name)}</span><span>${inr(o.price)}</span></label>`).join('')}</fieldset>` : ''}
${p.addOns.length ? `<fieldset><legend>Add-ons</legend>${p.addOns.map(a => `<label class="opt"><input type="checkbox" name="extra" value="${esc(a.name)}"><span>${esc(a.name)}<small>${esc(a.description)}</small></span><span>${inr(a.price)}</span></label>`).join('')}</fieldset>` : ''}
${p.price ? `<div class="sum"><span>Estimated total</span><span id="total">${inr(p.price * 2)}</span></div><div class="fine" style="margin:0">${p.addOns.length ? 'Before add-ons. ' : ''}Anything not listed under Included is extra. We confirm the full price before you pay.</div>` : ''}
${agree}<button class="btn" type="submit">${icon('whatsapp-logo-fill')}Send booking request</button><p class="fine">Opens WhatsApp with your message ready to send. Nothing is booked or charged until we confirm the full price in writing. Free cancellation up to 7 days before departure.</p></form></div>
<div class="bar"><span>${p.price ? `${p.options ? 'From ' : ''}<b>${inr(p.price)}</b> <span class="muted">per person</span>` : '<b>Price on request</b>'}</span><a class="btn" href="#book">${p.dates ? 'Book a place' : 'Choose dates'}</a></div>`,
});

page('/about', {
  title: 'About Us: The Founders’ Story', description: 'How D Asha and Shivgovind Patel started ShivShaktiKashi to remove the logistical hurdles of pilgrimage.',
  body: `<section class="wrap intro"><h1>Our spiritual journey</h1><p class="lead">We don’t just organize trips. We facilitate divine connections.</p></section>
<section class="wrap split" style="align-items:center">${img('aarti', { eager: true, box: box.split })}<div class="prose"><h2 style="margin-top:0">Born from devotion, built for yatris</h2><p>Growing up in the spiritual heartland of India, D Asha and Shivgovind Patel witnessed firsthand the profound transformations people experienced when visiting sacred sites.</p><p>They also noticed the immense difficulties pilgrims faced, from confusing itineraries to overcrowded darshan queues. In 2021, they united their local expertise and deep devotion to create ShivShaktiKashi.</p><p>Their vision was simple: to remove the logistical hurdles of pilgrimage, allowing yatris to focus entirely on their inner spiritual journey.</p></div></section>
<section class="wrap section"><blockquote class="pull">“We believe that every soul traveling to Kashi or Ayodhya is a guest of the Divine. Our duty is to serve them with the same reverence.”</blockquote></section>
<section class="soft section"><div class="wrap split"><h2>What we hold to</h2><div class="prose"><h3>${icon('hands-praying-duotone')}Service over commerce</h3><p class="muted">We view our work as seva (selfless service). Every itinerary is crafted with devotion and genuine care for the pilgrim’s experience.</p><h3 style="margin-top:2rem">${icon('seal-check-duotone')}Authenticity and trust</h3><p class="muted">We work with local guides and temple priests, and tell you plainly what each journey includes.</p><h3 style="margin-top:2rem">${icon('boat-duotone')}Seamless journeys</h3><p class="muted">We handle transport, darshan planning, and accommodation, so you can focus on the divine.</p></div></div></section>
${band('Start your journey with us', 'Tell us where you want to go and when. We’ll plan the rest.')}`,
});

page('/gallery', {
  title: 'Photo Gallery: Yatris and Sacred Places', description: 'Photos of our yatris and the sacred places they visit, from the ghats of Varanasi to Bodh Gaya and the Himalaya.',
  body: `<section class="wrap intro"><h1>Gallery</h1><p class="lead">Our yatris, and the sacred places they travel to.</p></section>
<section class="wrap"><h2>Our yatris</h2><div class="mosaic">${[...guestPhotos.flat(), ...galleryGuests].map(tripPic).join('')}</div></section>
<section class="wrap section split clip"><div><h2>An evening by the ghats</h2><p class="muted">Travellers clapping along among the crowd at a night-time gathering.</p></div><video src="/assets/trips/evening-ghat.mp4" poster="/assets/trips/evening-ghat.webp" width="478" height="850" controls playsinline preload="none" aria-label="Travellers clapping along at a night-time gathering"></video></section>
<section class="wrap" style="padding-bottom:var(--section)"><h2>Sacred places</h2><div class="mosaic">${galleryPlaces.map(tripPic).join('')}</div></section>
<section class="wrap"><p class="muted">Are you in one of these photos and want it removed? <a class="link" href="mailto:${site.email}?subject=Please%20remove%20my%20photo">Email us</a> and we’ll take it down.</p></section>
${band('Join our next yatra', 'Tell us where you want to go and when. We’ll plan the rest.')}`,
});

page('/blog', {
  title: 'Spiritual Travel Blog: Guides, Tips & Sacred Stories', description: 'Practical guides for India’s holiest destinations.',
  body: `<section class="wrap intro"><h1>Spiritual travel guides</h1><p class="lead">Tips, stories, and practical guides for India’s holiest destinations.</p></section>
<section class="listing"><div class="wrap"><h2 class="sr">Articles</h2><div class="grid g2">${posts.map(p => `<article class="card"><div class="pic">${img(p.photo || p.region, { box: box.card })}</div><div class="meta"><span>${p.type}</span><span>${p.mins} min read</span></div><h3><a href="/blog/${p.slug}">${esc(p.title)}</a></h3><p>${p.excerpt}</p></article>`).join('')}</div></div></section>`,
});

for (const p of posts) page(`/blog/${p.slug}`, {
  title: p.title, description: p.excerpt, image: p.photo || p.region,
  body: `<article class="wrap intro"><div class="article"><a class="crumb link" href="/blog">All guides</a><h1>${esc(p.title)}</h1><div class="meta"><span>${p.author}</span><span>${p.date}</span><span>${p.mins} min read</span></div>${img(p.photo || p.region, { eager: true, box: box.article })}<div class="prose">${p.html}</div></div></article>
${band('Ready to begin your journey?', `Our team will plan your yatra to ${p.topic === 'Ganga Aarti' ? 'see the Ganga Aarti' : p.topic === 'Kumbh Mela' ? 'the Kumbh Mela' : p.topic}.`, wa(`Namaste! I read your guide on ${p.topic} and want to plan a yatra.`))}`,
});

const serviceCard = s => `<li><a href="/services/${s.slug}"><b>${s.service} in ${s.area}</b><span>${s.lead}</span></a></li>`;
const serviceLinks = (region, heading, skip) => {
  const list = services.filter(s => s.region === region && s.slug !== skip);
  return list.length ? `<section class="wrap section"><h2>${heading}</h2><ul class="service-list">${list.map(serviceCard).join('')}</ul></section>` : '';
};

page('/services', {
  title: 'Tour Services in Varanasi, Ayodhya and Prayagraj', image: 'kashi',
  description: 'Temple darshan, Ganga Aarti, boat rides, guides, pandits and pickups in Varanasi, Ayodhya, Prayagraj and Kumaon, arranged by a team in Kashi.',
  schema: [crumbs([['Home', '/'], ['Services', '/services']])],
  body: `<section class="wrap intro"><h1>What we can arrange for you</h1><p class="lead">Take one of these on its own idea of a day, or let us join several into a full yatra.</p></section>
${['kashi', 'ayodhya', 'prayagraj', 'himalaya'].map(r => `<section class="wrap service-group"><h2>${services.find(s => s.region === r).area}</h2><ul class="service-list">${services.filter(s => s.region === r).map(serviceCard).join('')}</ul></section>`).join('\n')}
${band('Not sure where to start?', 'Tell us who is travelling and how many days you have. We’ll suggest a plan.')}`,
});

for (const s of services) {
  const name = `${s.service} in ${s.area}`, path = `/services/${s.slug}`, ask = wa(`Namaste! I would like to know more about ${name}.`);
  const list = s.packages.map(slug => { const p = packages.find(p => p.slug === slug); if (!p) throw new Error(`${s.slug} lists an unknown package: ${slug}`); return p; });
  page(path, {
    title: name, description: s.description, image: s.photo, chat: ask,
    schema: [{ '@type': 'Service', name, serviceType: s.service, description: s.description, url: site.url + path, areaServed: { '@type': 'Place', name: s.area }, provider: agency }, crumbs([['Home', '/'], ['Services', '/services'], [name, path]])],
    body: `<section class="stage"><div class="scene low">${img(s.photo, { eager: true, box: box.low })}<div class="wrap"><h1>${name}</h1><p>${s.lead}</p><div class="btns"><a class="btn" href="${ask}">${icon('whatsapp-logo-fill')}Ask on WhatsApp</a>${list.length ? '<a class="btn quiet" href="#packages-with">See packages</a>' : ''}</div></div></div></section>
<section class="wrap section split"><h2>${s.heading}</h2><div class="prose">${s.body.map(x => `<p>${x}</p>`).join('')}</div></section>
<section class="wrap split"><h2>What it covers</h2>${ticks(s.covers)}</section>
<section class="wrap section split"><h2>Good to know</h2><div class="acc">${s.faqs.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><div class="in">${a}</div></details>`).join('')}</div></section>
${list.length ? `<section class="listing" id="packages-with"><div class="wrap"><div class="head"><h2>${list.length > 1 ? 'Packages' : 'Package'} to choose from</h2><a class="link" href="/packages">View all packages</a></div><div class="grid ${list.length > 1 ? list.length > 2 ? 'g3' : 'g2' : 'solo'}">${list.map(card).join('')}</div></div></section>` : ''}
${serviceLinks(s.region, `More in ${s.area}`, s.slug)}
${band(`Plan your ${s.area} visit`, 'Send us your dates and group size. We’ll reply with an itinerary and quote.', ask)}`,
  });
}

page('/contact', {
  title: 'Contact Us in Varanasi', description: `Call, WhatsApp or email ${site.name} at ${site.address}, or send us your travel dates for an itinerary and quote.`,
  schema: [{ '@type': 'ContactPage', url: site.url + '/contact', mainEntity: agency }, crumbs([['Home', '/'], ['Contact', '/contact']])],
  body: `<section class="wrap intro"><h1>Talk to us in Kashi</h1><p class="lead">Tell us where you want to go and when. A person on our team will answer you.</p></section>
<div class="wrap contact" style="padding-bottom:var(--section)"><form class="write" data-wa="${site.whatsapp}" data-clarity-mask="true"><h2>Send your plans</h2>
<label><span>Your name</span><input name="name" autocomplete="name" required data-need="Enter your name"></label>
<label><span>Where would you like to go?</span><select name="to"><option>Not sure yet</option>${destinations.map(d => `<option>${d.name}</option>`).join('')}</select></label>
<label><span>Your message</span><textarea name="note" rows="5" required data-need="Tell us a little about your trip" placeholder="Dates, number of travellers, anything we should know"></textarea></label>
<button class="btn" type="submit">${icon('whatsapp-logo-fill')}Send on WhatsApp</button><p class="fine">Opens WhatsApp with your message ready to send. See our <a href="/privacy">privacy policy</a>.</p></form>
<dl class="reach-us"><div>${icon('phone-bold')}<dt>Phone and WhatsApp</dt><dd><a href="tel:${site.tel}">${site.phone}</a></dd></div><div>${icon('envelope-simple-bold')}<dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a><br><a href="mailto:${site.email2}">${site.email2}</a></dd></div><div>${icon('map-pin-bold')}<dt>Address</dt><dd>${site.name}<br>${site.address}, India<br><a href="${mapLink}">Open in Google Maps</a></dd></div></dl></div>`,
});

page('/thank-you', {
  index: false, bar: false, title: 'Thank You', description: 'Your message is ready in WhatsApp. Press send so it reaches us.',
  body: `<section class="wrap intro thanks"><h1>Thank you. One last step.</h1><p class="lead">Your message is waiting in WhatsApp. Press send there, and it reaches our team in Kashi.</p>
<div class="btns"><a class="btn" id="again" href="${hello}">${icon('whatsapp-logo-fill')}Open WhatsApp again</a><a class="btn quiet" href="tel:${site.tel}">Call ${site.phone}</a></div>
<h2>What happens next</h2><ol><li>We read your message and check your dates.</li><li>We reply on WhatsApp with an itinerary and the full price.</li><li>Nothing is booked or charged until you accept it in writing.</li></ol>
<p><a class="link" href="/blog">Read our travel guides while you wait</a></p></section>`,
});

for (const c of cityPages) page(`/${c.slug}`, {
  title: c.title, description: c.description, image: c.region,
  schema: [crumbs([['Home', '/'], [c.title, `/${c.slug}`]])],
  body: `<section class="stage"><div class="scene low">${img(c.region, { eager: true, box: box.low })}<div class="wrap"><h1>${c.title}</h1><p>${c.lead}${priced.some(p => p.region === c.region) ? ` Starting from ${inr(Math.min(...priced.filter(p => p.region === c.region).map(p => p.price)))}.` : ''}</p><div class="btns"><a class="btn" href="${wa(`Namaste! I am interested in your tour packages in ${c.city}.`)}">${icon('whatsapp-logo-fill')}Book via WhatsApp</a></div></div></div></section>
<section class="wrap section split"><h2>${c.heading}</h2><div class="prose">${c.body.map(x => `<p>${x}</p>`).join('')}</div></section>
<section class="wrap split"><h2>What’s included</h2>${ticks(c.includes)}</section>
${serviceLinks(c.region, `What we arrange in ${c.city}`)}
<section class="listing"><div class="wrap"><div class="head"><h2>Available packages</h2><a class="link" href="/packages">View all packages</a></div><div class="grid ${packages.filter(p => p.region === c.region).length > 1 ? 'g2' : 'solo'}">${packages.filter(p => p.region === c.region).map(card).join('')}</div></div></section>
${band(`Plan your ${place(c.region).name} yatra`, 'Message us on WhatsApp for a custom itinerary.')}`,
});

for (const p of policies({ site, date: policyDate, gallery: '/gallery', ga4, clarity })) page(p.path, { ...p, body: `<section class="wrap intro"><h1>${p.title}</h1><p class="lead">${p.lead}</p></section><section class="wrap policy prose" style="padding-bottom:var(--section)"><p class="muted">Last updated ${policyDate}</p>${p.html}</section>` });

page('/photo-credits', {
  title: 'Photo Credits', description: 'Photographers and licences for the images on this site.',
  body: `<section class="wrap intro"><h1>Photo credits</h1><p class="lead">Thank you to the photographers who share their work. Images have been resized and cropped.</p></section>
<section class="wrap" style="padding-bottom:var(--section)"><ul class="credits">${Object.entries(photos).map(([k, c]) => `<li>${img(k, { box: box.credit })}<div><a class="link" href="${esc(c.source)}">${esc(c.title)}</a><br><span class="muted">${esc(c.by)}, <a href="${esc(c.licenseUrl)}">${esc(c.license)}</a></span></div></li>`).join('')}</ul>
<div class="prose block"><h2>Textiles and icons</h2><p>The gold border is a photograph of a <a href="https://commons.wikimedia.org/wiki/File:%27Sari%27_from_Varanasi_(north-central_India),_silk_and_gold-wrapped_silk_yarn_with_supplementary_weft_brocade.jpg">silk and gold brocade sari from Varanasi</a> (public domain).</p><p>The flower motif comes from an <a href="https://commons.wikimedia.org/wiki/File:Textile_(India),_late_18th%E2%80%93early_19th_century_(CH_18443143).jpg">Indian textile of the late 18th to early 19th century</a> in the Cooper Hewitt collection (public domain).</p><p>The dancer, the woman in a sari and the elephant are from <a href="https://openclipart.org">Openclipart</a> (<a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>). The map outline is from <a href="https://www.naturalearthdata.com">Natural Earth</a> (public domain).</p><p>Icons are from <a href="https://phosphoricons.com">Phosphor Icons</a> (<a href="/assets/ornament/phosphor-icons-LICENSE.txt">MIT licence</a>).</p></div></section>`,
});

page('/404', {
  index: false, title: 'Page not found', description: 'This page doesn’t exist. Find a tour package, a service or a guide instead.',
  body: `<section class="stage"><div class="scene low">${img('ghats', { eager: true, box: box.low })}<div class="wrap"><h1>This lane leads nowhere</h1><p>The page you wanted has moved, or the link is mistyped. Here are some ways back.</p><div class="btns"><a class="btn" href="/packages">View tour packages</a><a class="btn quiet" href="/">Go to the home page</a></div></div></div></section>
<section class="wrap section"><h2>Looking for one of these?</h2><ul class="service-list">${services.filter((s, i) => i < 2 || ['ram-mandir-tour-in-ayodhya', 'meditation-tour-in-kumaon'].includes(s.slug)).map(serviceCard).join('')}</ul></section>`,
});

const v2 = buildV2({ out, packages, esc, inr, wa, icon, img, ticks, logo });

// Search box data, one list per design
const entries = v => [
  ...packages.map(p => [p.title, `${p.duration}, ${p.price ? inr(p.price) : 'price on request'}`, `${v}/packages/${p.slug}`]),
  ...destinations.filter(d => v || offered.includes(d)).map(d => [d.name, d.line, `${v}/packages?region=${d.region}`]),
  ...posts.map(p => [p.title, p.type, `/blog/${p.slug}`]),
  ...cityPages.map(c => [c.title, c.lead, `/${c.slug}`]),
  ...services.map(s => [`${s.service} in ${s.area}`, s.lead, `/services/${s.slug}`]),
  ...(v ? [] : [['Contact us', 'Call, email or WhatsApp', '/contact']]),
  ...(v ? [['Plan my yatra', 'Build your own route', '/v2/customize'], ['Questions and answers', 'Before you travel', '/v2/faqs'], ['Contact us', 'Call, email or WhatsApp', '/v2/contact']] : []),
  ['Gallery', 'Photos of our yatris', '/gallery'], ['About us', 'Our story', `${v}/about`],
  ['Refund policy', 'Cancelling and refunds', '/refunds'], ['Privacy policy', 'Your data and how to delete it', '/privacy'], ['Terms of service', 'Booking terms', '/terms'],
];
writeFileSync(join(out, 'search.json'), JSON.stringify({ main: entries(''), v2: entries('/v2') }));

console.log(`Prepared ${await responsive({ root, out })} photos in AVIF and WebP`);

// Scripts are bundled and minified. Animation code is split off, so pages load it only when needed.
await esbuild.build({
  entryPoints: ['site', 'v2', 'consent'].map(f => join(root, `src/assets/${f}.js`)), outdir: join(out, 'assets'), allowOverwrite: true,
  bundle: true, minify: true, splitting: true, format: 'esm', target: 'es2022', chunkNames: 'js/[name]-[hash]', legalComments: 'none', logLevel: 'warning',
});
rmSync(join(out, 'assets/ui.js'));
for (const f of ['style', 'v2', 'ui']) {
  const file = join(out, `assets/${f}.css`);
  writeFileSync(file, (await esbuild.transform(await backgrounds(readFileSync(file, 'utf8'), { root, out }), { loader: 'css', minify: true })).code);
}

// Styles and scripts get a version in their address, so they can be cached and still update at once
const code = ['style.css', 'v2.css', 'ui.css', 'site.js', 'v2.js', 'consent.js'], version = createHash('sha256').update(code.map(f => readFileSync(join(out, 'assets', f), 'utf8')).join('')).digest('hex').slice(0, 8);
const stamp = file => writeFileSync(file, readFileSync(file, 'utf8').replace(/(\/assets\/)(style|v2|ui|site|consent)\.(css|js)(?=["'])/g, `$&?v=${version}`));
readdirSync(out, { recursive: true }).filter(f => f.endsWith('.html')).forEach(f => stamp(join(out, f)));
writeFileSync(join(out, 'site.webmanifest'), JSON.stringify({ name: site.name, short_name: site.name, start_url: '/', display: 'browser', background_color: '#fffaf5', theme_color: '#671231', icons: [['icon-192', 192], ['icon-512', 512], ['icon-maskable-512', 512, 'maskable']].map(([f, n, purpose]) => ({ src: `/assets/brand/${f}.png`, sizes: `${n}x${n}`, type: 'image/png', ...(purpose && { purpose }) })) }));

writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.map(p => `<url><loc>${site.url}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\n# No AI training on our guests’ photos or words\n${['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent', 'Bytespider', 'Amazonbot'].map(b => `User-agent: ${b}`).join('\n')}\nDisallow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${written.length} pages into dist/, plus ${v2} under /v2`);

if (process.argv.includes('--serve')) {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.avif': 'image/avif', '.json': 'application/json', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
  const port = process.env.PORT || 4820;
  createServer((req, res) => {
    let file;
    try { file = join(out, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch { file = out + '/404'; }
    if (file.startsWith(out) && existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    const ok = file.startsWith(out) && existsSync(file);
    if (!ok) file = join(out, '404.html');
    const zip = /\.(html|css|js|json|svg|xml|txt)$/.test(file) && /gzip/.test(req.headers['accept-encoding']);
    res.writeHead(ok ? 200 : 404, { 'Content-Type': types[extname(file)] || 'application/octet-stream', ...(zip && { 'Content-Encoding': 'gzip' }) });
    res.end(zip ? gzipSync(readFileSync(file)) : readFileSync(file));
  }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
}
