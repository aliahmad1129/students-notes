export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const get = (k, d) => { try { return JSON.parse(localStorage.getItem('notes-' + k)) ?? d; } catch { return d; } };
export const set = (k, v) => { try { localStorage.setItem('notes-' + k, JSON.stringify(v)); } catch {} };
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const say = (t) => { $('#live').textContent = t; };
export const base = () => document.documentElement.dataset.base.replace(/\/?$/, '/');
export const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// progress and spaced review: finished weeks return after 1, 3, 7 and 14 days
const GAP = [1, 3, 7, 14], DAY = 864e5;
export const done = (key) => new Set(get(key + '-done', []));
export function finish(key, n, on) {
  const d = done(key), r = get(key + '-review', {});
  if (on) { d.add(n); r[n] = { t: Date.now(), i: 0 }; } else { d.delete(n); delete r[n]; }
  set(key + '-done', [...d]); set(key + '-review', r);
}
export function dueWeeks(key) { const d = done(key), r = get(key + '-review', {}), now = Date.now(); return Object.keys(r).map(Number).filter((n) => d.has(n) && r[n].i < GAP.length && now >= r[n].t + (GAP[r[n].i] - 0.25) * DAY).sort((a, b) => a - b); }
export function reviewed(key, n) { const r = get(key + '-review', {}); if (r[n]) { r[n] = { t: Date.now(), i: r[n].i + 1 }; set(key + '-review', r); } }
