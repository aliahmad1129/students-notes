import { url } from '../lib/notes.js';
export const GET = () => new Response(JSON.stringify({
  name: 'Semester 5 Notes', short_name: 'Sem 5 Notes', description: 'Notes, flashcards and practice for six BS Computer Science subjects.',
  start_url: url(), scope: url(), display: 'standalone', background_color: '#ffffff', theme_color: '#0b66e4',
  icons: [{ src: url('icon-192.png'), sizes: '192x192', type: 'image/png' }, { src: url('icon-512.png'), sizes: '512x512', type: 'image/png' }, { src: url('icon-mask.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}), { headers: { 'Content-Type': 'application/manifest+json' } });
