// Analytics, only with permission. This file is added to pages when an ID is set in
// `analytics` in src/content/site.mjs. Nothing is fetched until the visitor agrees, and then
// only after the page has finished loading.
const { ga4, clarity } = document.querySelector('[data-analytics]').dataset;
const KEY = 'analytics-consent';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = v => { try { localStorage.setItem(KEY, v); } catch { /* private mode: ask again next time */ } };
const add = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };

let started = false;
function start() {
  if (started) return;
  started = true;
  if (ga4) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('config', ga4);
    add('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga4));
  }
  if (clarity) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    add('https://www.clarity.ms/tag/' + encodeURIComponent(clarity));
  }
  const send = name => { window.gtag?.('event', name); window.clarity?.('event', name); };
  addEventListener('click', e => {
    const href = e.target.closest?.('a')?.href || '';
    if (href.startsWith('https://wa.me/')) send('whatsapp_click');
    if (href.startsWith('tel:')) send('call_click');
  });
  if (location.pathname.replace(/\/$/, '') === '/thank-you') send('generate_lead');
}
const whenIdle = () => {
  const go = () => (window.requestIdleCallback || setTimeout)(start);
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
};

let banner;
function ask() {
  if (banner) { banner.hidden = false; return; }
  banner = document.createElement('section');
  banner.className = 'consent';
  banner.setAttribute('aria-label', 'Cookies');
  banner.innerHTML = '<p>May we use analytics cookies to see which pages help and which don’t? The site works the same either way. <a href="/privacy#cookies">Read more</a></p><div><button type="button" data-say="no">No, thanks</button><button type="button" data-say="yes">Allow</button></div>';
  banner.addEventListener('click', e => {
    const say = e.target.dataset?.say;
    if (!say) return;
    const before = read();
    write(say);
    banner.hidden = true;
    if (say === 'yes') whenIdle();
    else if (before === 'yes') { // changed their mind: clear what was set, then load clean
      document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^(_ga|_cl)/.test(n)).forEach(n =>
        ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(d => { document.cookie = `${n}=; max-age=0; path=/${d}`; }));
      location.reload();
    }
  });
  document.body.append(banner);
}
document.querySelectorAll('[data-cookies]').forEach(b => { b.hidden = false; b.addEventListener('click', ask); });
if (read() === 'yes') whenIdle(); else if (read() !== 'no') ask();
