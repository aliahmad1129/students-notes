import { url } from '../lib/notes.js';
// Service worker: pages open without internet after a visit, or after "Save for offline".
export const GET = () => new Response(`const V='notes-${Date.now().toString(36)}',PAGES='notes-pages',B=${JSON.stringify(url())};
const CORE=[B,B+'sprite.svg',B+'fonts/inter.woff2',B+'favicon.svg',B+'search.json',B+'offline/',...[/*ASSETS*/].map(f=>B+'_astro/'+f)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('notes-')&&x!==V&&x!==PAGES).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(B)||u.pathname.endsWith('.pdf'))return;
const key=u.origin+u.pathname;
if(u.pathname.includes('/_astro/')||u.pathname.includes('/fonts/')){e.respondWith(caches.match(key).then(h=>h||fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(PAGES).then(c=>c.put(key,y)))}return x})));return}
e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(PAGES).then(c=>c.put(key,y)))}return x}).catch(()=>caches.match(key).then(h=>h||(r.mode==='navigate'?caches.match(B+'offline/'):Response.error()))))});
`, { headers: { 'Content-Type': 'text/javascript' } });
