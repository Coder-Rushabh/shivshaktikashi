// Scroll animation: Lenis smooths the wheel, GSAP ScrollTrigger ties movement to the scroll
// position, and river.js draws the lamps in 3D. site.js loads this once the page is idle, and
// never for visitors who prefer reduced motion. The page is complete without it.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Touch scrolling stays native. Rails, the search box and the mobile menu scroll on their own.
const lenis = new Lenis({
  autoRaf: false,
  lerp: .12,
  anchors: { offset: -88 },
  prevent: el => el.matches?.('dialog, .nav.open'),
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// Moves something while its section crosses the screen
const across = (target, from, to, trigger = target, more = {}) => gsap.fromTo(target, from, {
  ...to, ease: 'none', scrollTrigger: { trigger, start: 'top bottom', end: 'bottom top', scrub: true, ...more },
});
const wide = '(min-width: 44.01rem)';
const media = gsap.matchMedia();

// Hero: the photo sinks slower than the page, and the frame draws in as it leaves
const hero = $('#hero');
if (hero) {
  const leave = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
  gsap.to($('.deck', hero), { y: () => innerHeight * .16, ease: 'none', scrollTrigger: { ...leave, invalidateOnRefresh: true } });
  media.add(wide, () => { gsap.to($('.scene', hero), { scale: .94, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: leave }); });
}

// Section headings rise word by word
document.fonts.ready.then(() => $$('main h2:not(.sr)').forEach(h => {
  if (h.closest('.scene, .wait, .river, .policy, form, article') || h.getBoundingClientRect().top < innerHeight) return;
  SplitText.create(h, {
    type: 'words', mask: 'words', wordsClass: 'word', autoSplit: true,
    onSplit: s => gsap.from(s.words, { yPercent: 115, duration: .9, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }),
  });
}));

// Welcome: the two photos drift apart and the plane flies its route
if ($('.photos')) {
  const [a, b] = $$('.photos img');
  across(a, { y: 50 }, { y: -50 }, '.photos');
  across(b, { y: 110 }, { y: -90 }, '.photos');
  const arc = 'M12 98Q210 -62 408 98', plane = $('.plane');
  plane.setAttribute('d', 'M24 0l-22-3-9-13h-5l4 13-13 0-5-6h-4l3 9-3 9h4l5-6 13 0-4 13h5l9-13z');
  gsap.fromTo(plane, { opacity: 1 }, {
    motionPath: { path: arc, autoRotate: true }, ease: 'none',
    scrollTrigger: { trigger: '.skyline', start: 'top 95%', end: 'top 15%', scrub: .6 },
  });
}

// Steps: a gold line runs along the top of each one
$$('.steps li').forEach(li => gsap.fromTo(li, { '--run': 0 }, {
  '--run': 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 85%', end: 'top 45%', scrub: true },
}));

// Featured journey: the photo opens up to full size
if ($('.frame')) gsap.fromTo('.frame', { scale: .86 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.frame', start: 'top 95%', end: 'top 25%', scrub: true } });

// Map: the trail is drawn by scrolling, and each stop lights up as the line reaches it
const trail = $('.trail');
if (trail) {
  const stops = $$('.trail li a'), pins = $$('.pin', trail);
  const line = $('.route', trail), length = line.getTotalLength();
  // How far along the line each pin sits
  const marks = Array.from({ length: 201 }, (_, i) => line.getPointAtLength(length * i / 200));
  const reach = pins.map(p => {
    const { e, f } = p.transform.baseVal.consolidate().matrix;
    return marks.reduce((best, m, i) => { const d = Math.hypot(m.x - e, m.y - f); return d < best[0] ? [d, i / 200] : best; }, [Infinity, 0])[1];
  });
  const draw = $('.draw', trail);
  ScrollTrigger.create({
    trigger: '.trail .chart', start: 'top 65%', end: 'bottom 85%', scrub: true,
    onUpdate: self => {
      draw.style.strokeDashoffset = 1 - self.progress;
      reach.forEach((r, i) => [stops[i], pins[i]].forEach(x => x.classList.toggle('lit', self.progress > 0 && self.progress >= r - .01)));
    },
  });
}

// Elephants walk in from either side
if ($('.parade')) {
  const [left, right] = $$('.parade picture img');
  const walk = { trigger: '.parade', start: 'top 100%', end: 'top 45%', scrub: .5 };
  gsap.from(left, { x: () => -innerWidth * .2, ease: 'none', scrollTrigger: walk });
  gsap.from(right, { x: () => innerWidth * .2, ease: 'none', scrollTrigger: walk });
}

media.add(wide, () => {
  // Photo columns pass each other
  $$('.columns > div').forEach((c, i) => across(c, { y: i === 1 ? -30 : 60 }, { y: i === 1 ? 30 : -60 }, '.columns'));
  // Guest photos slide in opposite directions
  $$('.row-pics').forEach((r, i) => across(r, { xPercent: i % 2 ? -2 : 2 }, { xPercent: i % 2 ? 2 : -2 }));
});
if ($('.finale .strip')) across('.finale .strip', { xPercent: -47, x: 0 }, { xPercent: -53, x: 0 });

// Inner pages: the lead photo settles as you read past it
$$('.scene.low > picture > img').forEach(i => gsap.fromTo(i, { yPercent: 0 }, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: i, start: 'top top', end: 'bottom top', scrub: true } }));

// The river of lamps. The 3D code is only fetched when the section is getting close.
const river = $('.river');
if (river && document.documentElement.classList.contains('live')) {
  const lines = $$('.river-line', river), view = $('.river-view', river);
  let scene, near = false, goal = 0, at = 0;
  river.classList.add('ready');
  gsap.set(lines, { autoAlpha: 0, y: 40 });
  const story = gsap.timeline({
    defaults: { duration: .1, ease: 'power2.out' },
    scrollTrigger: { trigger: river, start: 'top top', end: 'bottom bottom', scrub: .4, onUpdate: s => { goal = s.progress; } },
  });
  story.fromTo(lines[0], { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, ease: 'power2.in' }, .22)
    .to(lines[1], { autoAlpha: 1, y: 0 }, .36).to(lines[1], { autoAlpha: 0, y: -40, ease: 'power2.in' }, .6)
    .to(lines[2], { autoAlpha: 1, y: 0 }, .74).to({}, { duration: .16 }, .84);
  const still = () => { river.classList.add('still'); };
  ScrollTrigger.create({
    trigger: river, start: 'top 220%', once: true,
    onEnter: () => import('./river.js').then(m => {
      scene = m.river($('canvas', river), view);
      new ResizeObserver(scene.resize).observe(view);
      river.classList.add('drawn');
    }).catch(still),
  });
  ScrollTrigger.create({ trigger: river, start: 'top bottom', end: 'bottom top', onToggle: s => { near = s.isActive; } });
  gsap.ticker.add((t, dt) => {
    if (!scene || !near) return;
    at += (goal - at) * Math.min(1, dt / 140);
    scene.draw(at, t);
  });
}

// Positions are measured again whenever the page changes height (filters, FAQs)
let height = document.body.offsetHeight, timer;
new ResizeObserver(() => {
  if (Math.abs(document.body.offsetHeight - height) < 2) return;
  height = document.body.offsetHeight;
  clearTimeout(timer);
  timer = setTimeout(() => ScrollTrigger.refresh(), 250);
}).observe(document.body);
