import { $, $$, get, set, calm, say, base, esc, shuffle, done, finish, dueWeeks, reviewed } from './store.js';
const D = document, R = D.documentElement;
const key = () => R.dataset.subject;

/* ---------- things that exist once ---------- */
D.addEventListener('click', (e) => {
  const t = e.target;
  if (t.closest('[data-theme]')) { const d = R.classList.toggle('dark'); set('dark', d); $('meta[name=theme-color]').content = d ? '#141414' : '#ffffff'; }
  if (t.closest('[data-search]')) openSearch();
  if (t.closest('[data-close]')) t.closest('dialog').close();
  if (t.matches('dialog')) t.close();
  const w = t.closest('[data-weeks-open]'); if (w) sheet(!R.classList.contains('sheet')); else if (t.closest('#side a')) sheet(false);
  $$('.dd[open]').forEach((d) => { if (!d.contains(t) || t.closest('a')) d.open = false; });
});
const sheet = (o) => { R.classList.toggle('sheet', o); $('[data-weeks-open]')?.setAttribute('aria-expanded', o); };
D.addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') { sheet(false); $$('.dd').forEach((d) => (d.open = false)); }
});

/* ---------- search over every subject ---------- */
let index;
async function openSearch() {
  const d = $('#search'); if (!d || d.open) return; d.showModal(); const i = $('input', d); i.value = ''; hits(''); i.focus();
  try { index ||= await (await fetch(base() + 'search.json')).json(); hits(i.value); } catch { $('#hits').innerHTML = '<li class="no">Search needs internet the first time. Connect once and try again.</li>'; }
}
function hits(q) {
  const box = $('#hits'), T = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!T.length) { box.innerHTML = '<li class="no">Type a topic, such as paging, Maslow or REST.</li>'; return; }
  if (!index) return;
  const cur = index.s.findIndex((s) => location.pathname.includes(`/${s[0]}/`));
  const r = index.r.map((x) => { const t = x[3].toLowerCase(), all = t + ' ' + (x[4] || '').toLowerCase(); if (!T.every((w) => all.includes(w))) return null; let s = T.every((w) => t.includes(w)) ? 10 : 0; if (t.startsWith(T[0])) s += 5; if (t === T.join(' ')) s += 8; if (x[4]) s += 1; if (x[0] === cur) s += 3; return [s, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 12);
  const mark = (t) => esc(t).replace(new RegExp(`(${T.map((w) => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'), '<mark>$1</mark>');
  box.innerHTML = r.length ? r.map(([, [s, w, h, t, d]], i) => `<li><a href="${base()}${index.s[s][0]}/week-${w}/${h ? '#' + h : ''}" style="--c:${index.s[s][2]}" ${i ? '' : 'aria-selected="true"'}><span>${mark(t)}</span><small>${esc(index.s[s][1])}, week ${w}</small>${d ? `<p>${esc(d)}</p>` : ''}</a></li>`).join('') : '<li class="no">Nothing found. Try one shorter word.</li>';
}
D.addEventListener('input', (e) => { if (e.target.closest('#search')) hits(e.target.value); });
D.addEventListener('keydown', (e) => {
  if (!e.target.closest?.('#search')) return; const a = $$('#hits a'), i = a.findIndex((x) => x.getAttribute('aria-selected') === 'true');
  if (/Arrow(Down|Up)/.test(e.key) && a.length) { e.preventDefault(); const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, k) => (k === n ? x.setAttribute('aria-selected', 'true') : x.removeAttribute('aria-selected'))); a[n].scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter' && a[i]) a[i].click();
});
D.addEventListener('click', (e) => { if (e.target.closest('#hits a')) $('#search').close(); });

/* ---------- shared: sidebar, progress ---------- */
function progress() {
  const k = key(); if (!k) return; const d = done(k), side = $('#side'), n = +side.dataset.weeks;
  $('.pg progress').value = d.size; $('.pg span').textContent = `${d.size} of ${n} weeks finished`;
  $$('#nav [data-w]').forEach((a) => a.classList.toggle('done', d.has(+a.dataset.w)));
}
function current() { const p = R.dataset.page; $$('#nav a,.tabs a').forEach((a) => (a.dataset.k === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); const a = $('#nav a[aria-current]'), s = $('#side'); if (a && s) { const y = a.offsetTop; if (y < s.scrollTop + 60 || y > s.scrollTop + s.clientHeight - 80) s.scrollTop = y - s.clientHeight / 2; } }

/* ---------- home ---------- */
function home() {
  let best = null, due = 0;
  $$('.subs progress').forEach((p) => { const k = p.dataset.key, n = done(k).size; p.value = n; if (n) p.nextElementSibling.textContent = `${n} of ${p.max} weeks`; due += dueWeeks(k).length; });
  best = get('last', null);
  if (best) { const box = $('[data-resume]'); box.hidden = false; $('[data-resume-text]').textContent = `You were reading ${best.t}.` + (due ? ` ${due} finished ${due === 1 ? 'week is' : 'weeks are'} ready for review.` : ''); const l = $('[data-resume-link]'); l.href = base() + best.p; l.textContent = 'Continue'; }
}

/* ---------- study path ---------- */
function path() {
  const k = key(), d = done(k), titles = JSON.parse($('#titles').textContent), stops = $$('.stop'), rh = +$('.path').dataset.rh;
  const nx = stops.find((s) => s.dataset.p && !d.has(+s.dataset.p)); let last = -1;
  stops.forEach((s, i) => { const n = +s.dataset.p; if (n && d.has(n)) last = i; });
  const to = last < 0 ? 0 : (last + 1.5) * rh, on = $('.road.on');
  const c = $('[data-continue]'), first = nx?.dataset.p; if (d.size && first) { c.href = c.href.replace(/week-\d+/, 'week-' + first); c.textContent = 'Continue with week ' + first; } else if (d.size) c.textContent = 'Read it again';
  const lit = () => stops.forEach((s, i) => { const n = +s.dataset.p; if (!n) return; const go = () => { s.classList.toggle('done', d.has(n)); s.classList.toggle('now', s === nx); }; if (calm()) go(); else setTimeout(go, 250 + Math.min(i, last + 1) * (1300 / Math.max(stops.length * (to / (stops.length * rh)), 1))); });
  requestAnimationFrame(() => requestAnimationFrame(() => { on.style.setProperty('--to', to + 'px'); lit(); }));
  const box = $('[data-due]'), draw = () => { const l = dueWeeks(k); box.innerHTML = l.length ? '<ul class="due">' + l.map((n) => `<li><a href="week-${n}/#recap">Week ${n}: ${esc(titles[n])}</a><button type="button" data-r="${n}">Reviewed</button></li>`).join('') + '</ul>' : `<p class="hint">${d.size ? 'Nothing to review today.' : 'Finished weeks come back here after 1, 3, 7 and 14 days, so you do not forget them.'}</p>`; };
  draw(); box.onclick = (e) => { const n = e.target.dataset.r; if (n) { reviewed(k, +n); draw(); say('Week ' + n + ' reviewed'); } };
  const off = $('[data-offline]'), txt = $('[data-off-text]');
  if (!('caches' in window) || !('serviceWorker' in navigator)) { off.hidden = true; txt.textContent = 'Use the PDF when you have no internet.'; return; }
  const ready = () => { off.textContent = 'Saved on this device'; off.disabled = true; txt.textContent = 'You can open every page of this subject without internet.'; };
  if (get('offline', []).includes(k)) ready();
  off.onclick = async () => {
    const b = base() + off.dataset.offline + '/', u = ['', 'flashcards/', 'quick-test/', 'cheat-sheet/', ...stops.filter((s) => s.dataset.p).map((s) => `week-${s.dataset.p}/`)].map((x) => b + x);
    off.disabled = true; let n = 0;
    try { const c = await caches.open('notes-pages'); await Promise.all(u.map(async (x) => { const r = await fetch(x); if (!r.ok) throw 0; await c.put(new URL(x, location.origin).href, r); off.textContent = `Saving ${++n} of ${u.length}`; })); set('offline', [...new Set([...get('offline', []), k])]); ready(); }
    catch { off.disabled = false; off.textContent = 'Try again'; txt.textContent = 'Saving stopped. Check your internet and try again.'; }
  };
}

/* ---------- one week ---------- */
const ORDER = ['learn', 'recap', 'practise'];
let spy, seen;
function pane(first) {
  const art = $('.week'); if (!art) return; const id = decodeURIComponent(location.hash.slice(1)), el = id ? D.getElementById(id) : null, p = el?.closest('.pane') || $('#learn'), old = $('.pane.on'), i = ORDER.indexOf(p.id), steps = $('.steps');
  if (p !== old || first) {
    $$('.pane').forEach((x) => { x.classList.toggle('on', x === p); x.classList.remove('move'); });
    if (!first) { p.style.setProperty('--d', i >= ORDER.indexOf(old.id) ? 1 : -1); void p.offsetWidth; p.classList.add('move'); }
    steps.style.setProperty('--i', i); $$('a', steps).forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  }
  if (!id) return;
  if (el && el !== p) el.scrollIntoView(); else if (!first || el) { const y = steps.offsetTop - 80; if (scrollY > y || first) scrollTo({ top: Math.max(0, first ? 0 : y), behavior: 'instant' }); }
  read();
}
function read() { const p = $('.pane.on'), s = $('.steps'); if (!p || !s) return; const r = p.getBoundingClientRect(), span = r.height - innerHeight * 0.6; s.style.setProperty('--p', span > 0 ? Math.min(1, Math.max(0, (120 - r.top) / span)).toFixed(3) : 1); }
// Astro moves between steps with pushState, so listen for clicks and back/forward as well as hashchange
const sync = () => setTimeout(() => pane(false), 0); addEventListener('hashchange', sync); addEventListener('popstate', sync); D.addEventListener('click', (e) => { const a = e.target.closest?.('a[href*="#"]'); if (a && a.pathname === location.pathname && $('.week')) sync(); }); let tick; addEventListener('scroll', () => { tick ||= requestAnimationFrame(() => { tick = 0; read(); }); }, { passive: true });

// Arrows draw in the direction they point. Timelines grow from left to right, because that is how time runs.
function reveal(f) {
  if (calm()) return;
  $$('.dia .line', f).forEach((l, i) => { const n = l.getTotalLength?.(); if (n) l.animate([{ strokeDasharray: n, strokeDashoffset: n }, { strokeDasharray: n, strokeDashoffset: 0 }], { duration: Math.min(900, 380 + n), delay: Math.min(i * 130, 900), easing: 'cubic-bezier(.45,0,.2,1)', fill: 'backwards' }); });
  const g = $$('.gantt .g', f), tot = g.reduce((a, x) => a + parseFloat(x.style.flexGrow), 0); let at = 0;
  g.forEach((x) => { const s = parseFloat(x.style.flexGrow) / tot; x.animate([{ clipPath: 'inset(0 100% -2rem 0)' }, { clipPath: 'inset(0 0 -2rem 0)' }], { duration: s * 1300, delay: at * 1300, easing: 'linear', fill: 'backwards' }); at += s; });
  $$('.flow li,.pyramid li', f).forEach((x, i, a) => x.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 380, delay: (x.closest('.pyramid') ? a.length - 1 - i : i) * 150, fill: 'backwards' }));
}
function week() {
  const art = $('.week'), k = key(), n = +art.dataset.week; set('last', { p: location.pathname.slice(base().length), t: `${$('.sn span:last-child').textContent}, week ${n}: ${art.dataset.title}` });
  pane(true); read(); spy?.disconnect(); seen?.disconnect();
  spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$('.toc a').forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-22% 0px -70% 0px' }); $$('.topic').forEach((t) => spy.observe(t));
  seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); reveal(e.target); } }), { threshold: 0.35 }); $$('figure').forEach((f) => seen.observe(f));
  $$('#learn figure').forEach((f) => { if ($('.dia', f)) { f.classList.add('can'); f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Enlarge: ' + ($('figcaption', f)?.textContent || 'picture')); } });
  const z = $('.zoom'), zoom = (f) => { const c = f.cloneNode(true); c.className = ''; ['tabindex', 'role', 'id', 'aria-label'].forEach((a) => c.removeAttribute(a)); $('div', z).replaceChildren(c); z.showModal(); };
  art.onclick = (e) => { const f = e.target.closest('figure.can'); if (f && !String(getSelection())) zoom(f); const li = e.target.closest('.covered li'); li?.classList.toggle('show'); };
  art.onkeydown = (e) => { if (e.target.matches('figure.can') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zoom(e.target); } if (e.target.matches('.covered li') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.classList.toggle('show'); } };
  const cv = $('[data-cover]'), ul = $('.recap ul'); cv.onclick = () => { const o = ul.classList.toggle('covered'); $$('li', ul).forEach((l) => { l.classList.remove('show'); o ? (l.tabIndex = 0) : l.removeAttribute('tabindex'); }); cv.setAttribute('aria-pressed', o); cv.textContent = o ? 'Show all points' : 'Cover the points'; };
  const b = $('[data-finish]'), paint = () => { const o = done(k).has(n); b.textContent = o ? 'Finished. Undo' : 'Mark as finished'; b.classList.toggle('alt', o); }; paint();
  b.onclick = async () => { const o = !done(k).has(n); finish(k, n, o); paint(); progress(); say(o ? `Week ${n} finished` : `Week ${n} is not finished`); if (o && !calm()) { const { default: c } = await import('canvas-confetti'), r = b.getBoundingClientRect(), s = getComputedStyle(R); c({ particleCount: 70, spread: 75, startVelocity: 32, ticks: 130, disableForReducedMotion: true, origin: { x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight }, colors: [s.getPropertyValue('--ac-l').trim(), '#2aa862', '#ffc845'] }); } };
}
// multiple choice, on week pages and in the quick test
export function answer(f, v) { const k = +f.dataset.k, ls = $$('label', f), fb = $('.fb', f), p = $('p', fb), ok = v === k; f.classList.add('done'); $$('input', f).forEach((i) => (i.disabled = true)); ls[k].classList.add('right'); if (!ok) ls[v].classList.add('wrong'); fb.classList.toggle('no', !ok); $('b', p).textContent = ok ? 'Correct.' : `Not quite. The answer is ${'ABCD'[k]}.`; p.hidden = false; return ok; }
D.addEventListener('change', (e) => { const f = e.target.closest('.mcq'); if (f && !f.classList.contains('done') && !f.closest('[data-test]')) answer(f, +e.target.value); });

/* ---------- flashcards ---------- */
async function cards() {
  const box = $('[data-cards]'), all = JSON.parse($('#deck').textContent), sel = $('select', box), fc = $('.fc', box), cc = $('.cc', box), m = $('.meter i', box), { animate } = await import('motion');
  let deck = [], tot = 0, flip = false, busy = false, x0 = null, dx = 0; const w = new URLSearchParams(location.search).get('week'); if (w) sel.value = w;
  const quick = () => ({ duration: calm() ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] });
  const show = () => { const c = deck[0]; m.style.setProperty('--p', tot ? (tot - deck.length) / tot : 0); cc.textContent = c ? `${tot - deck.length} known, ${deck.length} left` : 'All done'; $$('.cb button', box).forEach((b) => (b.disabled = !c)); const [f, b] = $$('.face', fc); $('.x', f).innerHTML = c ? c.q : 'You know all of these cards.'; $('small', f).textContent = c ? `Week ${c.w}. Tap to see the answer` : 'Tap to start again'; $('.x', b).innerHTML = c ? c.a : ''; $('small', b).textContent = 'Tap to see the question'; f.setAttribute('aria-hidden', 'false'); b.setAttribute('aria-hidden', 'true'); };
  const turn = (v, now) => { flip = v; const [f, b] = $$('.face', fc); f.setAttribute('aria-hidden', v); b.setAttribute('aria-hidden', !v); animate(fc, { rotateY: v ? 180 : 0 }, now ? { duration: 0 } : quick()); };
  const load = () => { const v = +sel.value; deck = shuffle(all.filter((c) => !v || c.w === v)); tot = deck.length; turn(false, true); show(); };
  const go = async (yes) => { if (busy || !deck.length) return; busy = true; fc.dataset.dir = yes ? 'yes' : 'no'; if (!calm()) await animate(fc, { x: yes ? 460 : -460, rotate: yes ? 9 : -9, opacity: 0 }, { duration: 0.26, ease: 'easeIn' }); const c = deck.shift(); if (!yes) deck.push(c); turn(false, true); show(); delete fc.dataset.dir; if (calm()) animate(fc, { x: 0, rotate: 0, opacity: 1 }, { duration: 0 }); else { animate(fc, { x: 0, rotate: 0, scale: 0.94, opacity: 0 }, { duration: 0 }); await animate(fc, { scale: 1, opacity: 1 }, { duration: 0.24, ease: [0.16, 1, 0.3, 1] }); } busy = false; };
  let moved = false; fc.onclick = () => { if (moved) return; if (!deck.length) return load(); if (!busy) turn(!flip); };
  fc.onpointerdown = (e) => { x0 = e.clientX; dx = 0; moved = false; };
  fc.onpointermove = (e) => { if (x0 === null || busy || !deck.length) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) { if (!moved) { moved = true; fc.setPointerCapture(e.pointerId); } animate(fc, { x: dx, rotate: dx / 26 }, { duration: 0 }); dx > 70 ? (fc.dataset.dir = 'yes') : dx < -70 ? (fc.dataset.dir = 'no') : delete fc.dataset.dir; } };
  fc.onpointerup = fc.onpointercancel = () => { if (x0 === null) return; x0 = null; if (!moved) return; if (Math.abs(dx) > 90) go(dx > 0); else { delete fc.dataset.dir; animate(fc, { x: 0, rotate: 0 }, { type: 'spring', stiffness: 420, damping: 30 }); } setTimeout(() => (moved = false), 0); };
  sel.onchange = load; $('[data-again]', box).onclick = () => go(false); $('[data-know]', box).onclick = () => go(true); load();
  box.dataset.ready = '1'; cardKeys = (e) => { if (/INPUT|SELECT/.test(e.target.tagName) || $('dialog[open]')) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); fc.click(); } if (e.key === '1') go(false); if (e.key === '2') go(true); };
}
let cardKeys = null; D.addEventListener('keydown', (e) => cardKeys?.(e));

/* ---------- quick test ---------- */
function quiz() {
  const box = $('[data-test]'), bank = JSON.parse($('#bank').textContent), setup = $('.setup', box), qz = $('.quiz', box), res = $('.result', box), qb = $('.qbox', box), m = $('.meter i', box); let list, i, good, miss;
  const ask = () => { const q = list[i]; $('.qc', box).textContent = `Question ${i + 1} of ${list.length}`; $('.sc', box).textContent = `${good} correct`; m.style.setProperty('--p', i / list.length);
    qb.innerHTML = `<fieldset class="mcq" data-k="${q.k}"><legend><span class="qn">${i + 1}</span><span>${q.q}</span></legend><div class="opts">${q.o.map((o, j) => `<label><input type="radio" name="q" value="${j}"><span class="ol">${'ABCD'[j]}</span><span class="ot">${o}</span></label>`).join('')}</div><div class="fb" aria-live="polite"><p hidden><b></b> ${q.why}</p></div></fieldset><button class="btn" type="button" hidden>${i + 1 < list.length ? 'Next question' : 'See your result'}</button>`;
    if (!calm() && i) qb.firstChild.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.16,1,.3,1)' });
    $('.btn', qb).onclick = () => { if (++i < list.length) { ask(); $('input', qb).focus({ preventScroll: true }); } else end(); }; };
  qb.onchange = (e) => { const f = $('.mcq', qb); if (f.classList.contains('done')) return; if (answer(f, +e.target.value)) good++; else miss[list[i].w] = (miss[list[i].w] || 0) + 1; $('.sc', box).textContent = `${good} correct`; const b = $('.btn', qb); b.hidden = false; b.focus({ preventScroll: true }); };
  const end = () => { m.style.setProperty('--p', 1); qz.hidden = true; res.hidden = false; const l = Object.entries(miss).sort((a, b) => b[1] - a[1]); res.innerHTML = `<p class="score">${good} / ${list.length}</p>${l.length ? `<h2>Revise these weeks</h2><ul class="rev">${l.map(([w, c]) => `<li><a href="../week-${w}/#recap">Week ${w}: ${esc(bank.t[w])}</a><span>${c} missed</span></li>`).join('')}</ul>` : '<h2>Every answer was right.</h2><p>Try the whole course, or a longer test.</p>'}<button class="btn" type="button">Take another test</button>`; $('.btn', res).onclick = () => { res.hidden = true; setup.hidden = false; $('select', setup).focus(); }; res.focus(); };
  setup.onsubmit = (e) => { e.preventDefault(); const f = new FormData(setup), r = f.get('r'); list = shuffle(bank.q.filter((q) => r === 'all' || (r === 'pre' ? q.w < 9 : q.w > 9))).slice(0, +f.get('n')); i = good = 0; miss = {}; setup.hidden = true; qz.hidden = false; ask(); };
}

/* ---------- every page ---------- */
D.addEventListener('astro:page-load', () => {
  cardKeys = null; sheet(false); progress(); current(); if ($('#search')?.open) $('#search').close();
  if ($('[data-resume]')) home(); if ($('.path')) path(); if ($('.week')) week(); if ($('[data-cards]')) cards(); if ($('[data-test]')) quiz();
  const labs = $$('[data-lab]'); if (labs.length) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); import('./labs.js').then((m) => m.start(e.target)); } }), { rootMargin: '400px' }); labs.forEach((l) => io.observe(l)); }
});
if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register(base() + 'sw.js', { scope: base() }).catch(() => {}));
