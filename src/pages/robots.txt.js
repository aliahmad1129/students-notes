import { url } from '../lib/notes.js';
export const GET = ({ site }) => new Response(`User-agent: *\nAllow: /\n${site ? `\nSitemap: ${new URL(url('sitemap-index.xml'), site).href}\n` : ''}`);
