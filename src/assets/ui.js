// Shared by both designs: search box (Ctrl/⌘ K), messages with undo, booking references.

// The same request always gets the same reference, so a message sent twice is easy to spot.
export const reference = text => {
  let h = 0x811c9dc5;
  for (const c of text + new Date().toDateString()) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0;
  return `${text}\nRef: SSK-${h.toString(36).toUpperCase().padStart(7, '0')}`;
};

// Computers go straight to WhatsApp Web, in a tab that later clicks reuse where the browser allows.
// Phones and tablets keep wa.me, which opens the app.
// With `after`, WhatsApp always gets its own tab and this one moves on to that page.
export const openWhatsApp = (link, after) => {
  const { pathname, searchParams } = new URL(link);
  const url = `https://web.whatsapp.com/send?phone=${pathname.slice(1)}&text=${encodeURIComponent(searchParams.get('text') || '')}`;
  const computer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (after) { window.open(computer ? url : link, 'whatsapp'); location.href = after; return; }
  if (!computer) location.href = link;
  else if (!window.open(url, 'whatsapp')) location.href = url; // pop-up blocked
};
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="https://wa.me/"]');
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openWhatsApp(a.href);
});

let note, timer;
export function toast(text, undo) {
  if (!note) {
    note = document.createElement('div');
    note.className = 'toast';
    note.setAttribute('role', 'status');
    document.body.append(note);
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(hide, 8000); };
  const hide = () => { clearTimeout(timer); note.classList.remove('on'); note.inert = true; };
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Undo';
  button.addEventListener('click', () => { undo(); hide(); });
  note.replaceChildren(text, button);
  note.inert = false;
  note.onpointerenter = note.onfocusin = () => clearTimeout(timer); // stays while in use
  note.onpointerleave = note.onfocusout = later;
  requestAnimationFrame(() => note.classList.add('on'));
  later();
}

// Android's back gesture closes the mobile menu instead of leaving the page
const nav = document.getElementById('nav'), menu = document.querySelector('.menu');
if ('CloseWatcher' in window) {
  let watcher;
  new MutationObserver(() => {
    const open = nav.classList.contains('open');
    if (open && !watcher) {
      watcher = new CloseWatcher();
      watcher.onclose = () => { watcher = null; if (nav.classList.contains('open')) { menu.click(); menu.focus(); } };
    } else if (!open && watcher) { const w = watcher; watcher = null; w.destroy(); }
  }).observe(nav, { attributes: true, attributeFilter: ['class'] });
}

const opener = document.querySelector('.find'), mac = /Mac|iPhone|iPad/.test(navigator.platform);
let box, input, list, found = [], at = 0, data;
const load = () => data ??= fetch('/search.json').then(r => r.ok ? r.json() : Promise.reject()).then(d => d[opener.dataset.index]).catch(e => { data = null; throw e; });

const mark = n => {
  at = n;
  [...list.children].forEach((o, i) => o.setAttribute('aria-selected', i === at));
  const on = list.children[at];
  if (on) { input.setAttribute('aria-activedescendant', on.id); on.scrollIntoView({ block: 'nearest' }); }
  else input.removeAttribute('aria-activedescendant');
};
const show = async () => {
  let all;
  try { all = await load(); } catch { list.className = ''; list.replaceChildren(); box.querySelector('p').textContent = 'Search couldn’t load. Check your connection and type again.'; return; }
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  found = all.map(e => {
    const title = e[0].toLowerCase(), text = title + ' ' + e[1].toLowerCase();
    return [e, words.every(w => text.includes(w)) ? words.filter(w => title.includes(w)).length + 1 : 0];
  }).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 8);
  list.className = '';
  list.replaceChildren(...found.map(([title, info, href], i) => {
    const o = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small');
    o.id = 'found-' + i; o.href = href; o.tabIndex = -1; o.setAttribute('role', 'option');
    b.textContent = title; s.textContent = info;
    o.append(b, s);
    o.addEventListener('pointermove', () => at !== i && mark(i));
    o.addEventListener('click', () => box.close());
    return o;
  }));
  box.querySelector('p').textContent = found.length ? '' : 'Nothing found. Try a place, such as Ayodhya.';
  mark(0);
};

function build() {
  box = document.createElement('dialog');
  box.className = 'search-box';
  box.setAttribute('aria-label', 'Search');
  box.innerHTML = `<div class="grip" aria-hidden="true"></div><div class="field"><input type="text" role="combobox" aria-expanded="true" aria-controls="found" aria-autocomplete="list" aria-label="Search packages, places and guides" placeholder="Search packages, places and guides" autocomplete="off" enterkeyhint="go"><button type="button">Close</button></div><div id="found" role="listbox" aria-label="Results" class="loading"><i></i><i></i><i></i></div><p role="status"></p><div class="hints" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>`;
  document.body.append(box);
  input = box.querySelector('input'); list = box.querySelector('#found');
  input.addEventListener('input', show);
  input.addEventListener('keydown', e => {
    if (!found.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark((at + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length); }
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); list.children[at]?.click(); }
  });
  box.querySelector('button').addEventListener('click', () => box.close());
  box.addEventListener('click', e => e.target === box && box.close());

  // On phones it is a sheet. Drag it down to dismiss; it can be caught again while it springs back.
  let from = null, moved = 0, began = 0;
  const grip = [box.querySelector('.grip'), box.querySelector('.field')];
  grip.forEach(g => g.addEventListener('pointerdown', e => {
    if (e.target.closest('input, button') || !matchMedia('(max-width: 44rem)').matches) return;
    from = e.clientY - (new DOMMatrix(getComputedStyle(box).transform).f || 0);
    began = performance.now(); moved = 0;
    g.setPointerCapture(e.pointerId);
    box.style.transition = 'none';
  }));
  box.addEventListener('pointermove', e => {
    if (from === null) return;
    moved = Math.max(0, e.clientY - from);
    box.style.transform = `translateY(${moved}px)`;
  });
  const drop = () => {
    if (from === null) return;
    const fast = moved > 30 && moved / (performance.now() - began) > .6;
    from = null;
    box.style.transition = '';
    void box.offsetWidth;
    if (moved > box.offsetHeight * .35 || fast) box.close();
    box.style.transform = '';
  };
  ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, drop));
}
const open = () => {
  if (!box) build();
  if (box.open) return;
  box.showModal();
  input.select();
  show();
};
opener.hidden = false;
opener.querySelector('kbd').textContent = mac ? '⌘K' : 'Ctrl K';
opener.addEventListener('click', open);
opener.addEventListener('pointerenter', () => load().catch(() => {}), { once: true });
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (box?.open) box.close(); else open();
  }
});
