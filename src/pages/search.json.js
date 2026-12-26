import { subjects, getWeeks, plain } from '../lib/notes.js';
// [subject index, week, hash, title, definition]
export const GET = () => {
  const rows = subjects.flatMap((s, i) => getWeeks(s).flatMap((w) => [
    [i, w.n, '', plain(w.title)], ...w.topics.map((t) => [i, w.n, t.id, plain(t.title)]), ...w.cards.map((c) => [i, w.n, '', plain(c.q), plain(c.a)]),
  ]));
  return new Response(JSON.stringify({ s: subjects.map((s) => [s.slug, s.name, s.accent[0]]), r: rows }), { headers: { 'Content-Type': 'application/json' } });
};
