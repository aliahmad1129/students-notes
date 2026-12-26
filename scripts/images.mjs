// Makes the app icons, the share picture and the home page screen. Needs the site running (npm run preview).
// Usage: node scripts/images.mjs http://localhost:4321
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const root = path.resolve(import.meta.dirname, '..'), U = process.argv[2] || 'http://localhost:4321';
const C = createRequire(import.meta.url)(path.resolve(root, '../_source/chrome.js')), fav = fs.readFileSync(`${root}/public/favicon.svg`, 'utf8'), art = JSON.parse(fs.readFileSync(`${root}/src/lib/art.json`, 'utf8'));
const b = await C.open(); await b.dark(false);
const page = async (html, w, h, f) => { await b.size(w, h); await b.go(U + '/404.html'); await b.ev(`document.documentElement.className='';document.documentElement.removeAttribute('style');document.head.innerHTML='<style>@font-face{font-family:Inter;font-weight:100 900;src:url(/fonts/inter.woff2)}*{box-sizing:border-box}body{margin:0;font-family:Inter}</style>';document.body.innerHTML=${JSON.stringify(html)};document.fonts.load('700 40px Inter').then(()=>1)`); await new Promise((r) => setTimeout(r, 250)); await b.shot(`${root}/public/${f}`); };
for (const n of [192, 512]) await page(`<div style="width:${n}px;height:${n}px">${fav}</div>`, n, n, `icon-${n}.png`);
await page(`<div style="width:512px;height:512px;background:#0b66e4;display:grid;place-items:center"><div style="width:370px">${fav}</div></div>`, 512, 512, 'icon-mask.png');
const tint = { mgmt: '#fff2e8', os: '#eaf3ff', hci: '#fdeef8', ca: '#e4f6f4', web: '#f1edff', mad: '#e8f7ed' };
await page(`<div style="width:1200px;height:630px;padding:64px 70px;background:#fff;color:#0b1c40;display:grid;grid-template-columns:1fr 470px;gap:50px;align-items:center"><div><div style="display:flex;align-items:center;gap:16px;font-size:30px;font-weight:700"><span style="width:58px;height:58px">${fav}</span>Semester 5 Notes</div><div style="font-size:78px;font-weight:700;letter-spacing:-.036em;line-height:1.05;margin:44px 0 26px">Semester 5, explained <span style="color:#0b66e4">simply.</span></div><div style="font-size:27px;line-height:1.45;color:#56647e">Six Computer Science subjects. Notes, tools you can play with, and exam practice.</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${Object.entries(art).map(([k, v]) => `<div style="background:${tint[k]};border-radius:20px;padding:14px 16px">${v.replace(/href="#/g, 'href="/sprite.svg#')}</div>`).join('')}</div></div>`, 1200, 630, 'og.png');
await b.size(1280, 800); await b.go(U + '/operating-systems/week-4/#t1'); await b.ev(`localStorage.setItem('notes-os-done','[1,2,3]')`); await b.go(U + '/operating-systems/week-4/#t1'); await new Promise((r) => setTimeout(r, 1800)); await b.ev(`document.querySelector('#t1').scrollIntoView()`); await new Promise((r) => setTimeout(r, 1300));
fs.writeFileSync(`${root}/public/shots/week.webp`, Buffer.from((await b.S('Page.captureScreenshot', { format: 'webp', quality: 84 })).data, 'base64'));
await b.dark(true); await b.go(U + '/operating-systems/week-4/#t1'); await new Promise((r) => setTimeout(r, 1800)); await b.ev(`document.querySelector('#t1').scrollIntoView()`); await new Promise((r) => setTimeout(r, 1300));
fs.writeFileSync(`${root}/public/shots/week-dark.webp`, Buffer.from((await b.S('Page.captureScreenshot', { format: 'webp', quality: 84 })).data, 'base64'));
await b.close(); console.log('Icons, share picture and screen are ready.');
