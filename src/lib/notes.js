// Reads the note files at build time and turns them into page-ready data.
import fs from 'node:fs';
import path from 'node:path';
import outline from './outline.json';
import art from './art.json';

const DIR = path.join(process.cwd(), 'src/notes');
export const url = (p = '') => (import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + p.replace(/^\//, ''));

const META = {
  mgmt: ['management', 'How people plan, organize, lead and control work.'],
  os: ['operating-systems', 'How a computer shares its CPU, memory and disk.'],
  hci: ['hci-computer-graphics', 'How to design screens people understand, and how graphics are drawn.'],
  ca: ['computer-architecture', 'How the processor, memory and devices work inside.'],
  web: ['web-technologies', 'How web pages travel, are built and become interactive.'],
  mad: ['mobile-app-development', 'How phone apps are made, connected and published.'],
};
export const subjects = Object.entries(outline).map(([key, o]) => ({
  key, slug: META[key][0], about: META[key][1], name: o.name, code: o.code, accent: o.accent,
  weeks: Object.keys(o.weeks).map(Number).sort((a, b) => a - b),
  art: art[key].replace(/href="#/g, `href="${url('sprite.svg')}#`),
}));
export const accentStyle = (s) => `--ac-l:${s.accent[0]};--ac-d:${s.accent[1]};--tint-l:${s.accent[2]};--tint-d:${s.accent[3]}`;

export const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export const plain = (h) => strip(h).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const one = (s, t) => (s.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)) || [, ''])[1].trim();
const I = (p) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const icon = {
  exam: I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'),
  mistake: I('<path d="M12 4 2.8 20h18.4z"/><path d="M12 10v4.5M12 17.3v.2"/>'),
  trick: I('<path d="M9 18h6M10 21h4"/><path d="M8.5 15A6.5 6.5 0 1 1 15.5 15l-.5 1h-6z"/>'),
  example: I('<path d="M3 11 12 4l9 7"/><path d="M5.500 9.500V20h13V9.500"/><path d="M10 20v-6h4v6"/>'),
  note: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.2"/>'),
};
const LABEL = { exam: 'Write this in the exam', mistake: 'Common mistake', trick: 'Memory trick', example: 'Real-life example', note: 'Good to know' };

function macros(h) {
  h = h.replace(/<check>\s*<q>([\s\S]*?)<\/q>\s*<a>([\s\S]*?)<\/a>\s*<\/check>/g, (_, q, a) => `<details class="check"><summary><span><b>Check yourself.</b> ${q}</span><i>Show answer</i></summary><p>${a}</p></details>`);
  h = h.replace(/<box type="(\w+)"(?: title="([^"]*)")?>([\s\S]*?)<\/box>/g, (_, t, ti, b) => `<aside class="box ${t}"><p class="box-h">${icon[t]}<span>${ti || LABEL[t]}</span></p><div>${b.trim()}</div></aside>`);
  h = h.replace(/<gantt(?: unit="([^"]*)")?>([\s\S]*?)<\/gantt>/g, (_, u, b) => {
    const p = b.trim().split('|').map((x) => x.trim().match(/^(.+?)\s+([\d.]+)-([\d.]+)$/)).filter(Boolean), names = [...new Set(p.map((x) => x[1]))];
    const col = (n) => (/^idle$/i.test(n) ? 'idle' : 'g' + ((/\d+$/.test(n) ? n.match(/\d+$/)[0] - 1 : names.indexOf(n)) % 5));
    return `<div class="gantt" role="img" aria-label="Gantt chart: ${p.map((x) => `${x[1]} from ${x[2]} to ${x[3]}`).join(', ')}">${p.map((x, i) => `<div class="g ${col(x[1])}" style="flex:${+x[3] - +x[2]} 1 0;--n:${i}"><b>${x[1]}</b><i>${x[2]}</i></div>`).join('')}<i class="end">${p.at(-1)[3]}${u ? ' ' + u : ''}</i></div>`;
  });
  h = h.replace(/<cycle>([\s\S]*?)<\/cycle>/g, (_, b) => {
    const p = b.trim().split('|').map((x) => x.trim()), n = p.length, W = 720, H = n > 4 ? 400 : 340, cx = 360, cy = H / 2, rx = 235, ry = H / 2 - 42, pt = (a) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], A = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    let o = '';
    for (let i = 0; i < n; i++) { const m = (A(i) + A(i + 1)) / 2, [x, y] = pt(m), d = (Math.atan2(ry * Math.cos(m), -rx * Math.sin(m)) * 180) / Math.PI; o += `<path class="line" d="M-26 0H22M14 -7 22 0 14 7" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${d.toFixed(1)})"/>`; }
    p.forEach((t, i) => { const [x, y] = pt(A(i)), [a, s] = t.split('::').map((z) => z.trim()), w = Math.max(150, Math.min(240, Math.max(a.length * 9.2, (s || '').length * 7.4) + 28)), X = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)); o += `<rect class="fill" x="${(X - w / 2).toFixed(1)}" y="${(y - 29).toFixed(1)}" width="${w}" height="58" rx="10"/><text x="${X.toFixed(1)}" y="${(y + (s ? -3 : 5)).toFixed(1)}" text-anchor="middle" class="b">${a}</text>${s ? `<text x="${X.toFixed(1)}" y="${(y + 17).toFixed(1)}" text-anchor="middle" class="sm">${s}</text>` : ''}`; });
    return `<svg class="dia" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cycle: ${p.map((t) => t.replace('::', ' - ')).join(', then ')}">${o}</svg>`;
  });
  h = h.replace(/<table/g, '<div class="tw" tabindex="0"><table').replace(/<\/table>/g, '</table></div>');
  return h.replace(/href="#(\w+)"/g, (m, id) => `href="${url('sprite.svg')}#${id}"`);
}
const figs = (h, w) => h.replace(/<figure>/g, () => `<figure id="fig-${w.n}-${++w.f}">`).replace(/<figcaption>/g, () => `<figcaption><b>Fig ${w.n}.${++w.c}</b> `);

const cache = new Map();
export function getWeek(key, n) {
  const id = `${key}-${n}`;
  if (cache.has(id)) return cache.get(id);
  const t = fs.readFileSync(path.join(DIR, key, `week-${String(n).padStart(2, '0')}.html`), 'utf8').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const cnt = { n, f: 0, c: 0 };
  let seed = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483646 + 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const all = (tag) => [...t.matchAll(new RegExp(`<${tag}(?: marks="(\\d+)")?>([\\s\\S]*?)</${tag}>`, 'g'))];
  const written = (tag) => all(tag).map((m) => ({ marks: m[1], q: one(m[2], 'q'), plan: one(m[2], 'plan'), a: macros(m[2].replace(/<q>[\s\S]*?<\/q>/, '').replace(/<plan>[\s\S]*?<\/plan>/, '').trim()) }));
  const w = {
    n, title: one(t, 'title'), big: one(t, 'bigidea'), before: one(t, 'before'), goals: one(t, 'goals'),
    recap: [...one(t, 'recap').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    topics: [...t.matchAll(/<topic title="([^"]*)"[^>]*>([\s\S]*?)<\/topic>/g)].map((m, i) => ({ id: `t${i + 1}`, title: m[1], html: figs(macros(m[2].trim()), cnt) })),
    mcq: all('mcq').map((m) => {
      const o = [...m[2].matchAll(/<a>([\s\S]*?)<\/a>/g)].map((x, i) => ({ x: x[1].trim(), ok: i === 0 }));
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      return { q: one(m[2], 'q'), o: o.map((x) => x.x), k: o.findIndex((x) => x.ok), why: one(m[2], 'why') };
    }),
    short: written('short'), long: written('long'),
    cards: all('card').map((m) => ({ q: one(m[2], 'q'), a: one(m[2], 'a') })),
  };
  cache.set(id, w);
  return w;
}
export const getWeeks = (s) => s.weeks.map((n) => getWeek(s.key, n));
export function getIntro(key) {
  const t = fs.readFileSync(path.join(DIR, key, 'intro.html'), 'utf8'), big = one(t, 'p class="big"') || (t.match(/<p class="big">([\s\S]*?)<\/p>/) || [, ''])[1];
  return { big, rest: macros(t.replace(/<p class="big">[\s\S]*?<\/p>/, '')) };
}
export const getCheat = (key) => fs.readFileSync(path.join(DIR, key, 'cheat.html'), 'utf8');
