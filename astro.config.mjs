import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';

// Tells the service worker which script and style files to save, so every page also works offline.
const offlineAssets = {
  name: 'offline-assets',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const files = fs.readdirSync(new URL('_astro/', dir)).filter((f) => /\.(js|css)$/.test(f));
      const sw = new URL('sw.js', dir);
      fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace('[/*ASSETS*/]', JSON.stringify(files)));
    },
  },
};

// SITE_URL: the public address, for example https://semester5.netlify.app
// BASE_PATH: only for a site in a sub-folder, for example /notes (GitHub Pages project sites)
const site =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  process.env.URL || // Netlify
  process.env.CF_PAGES_URL || // Cloudflare Pages
  '';

export default defineConfig({
  ...(site && { site }),
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [offlineAssets, ...(site ? [sitemap({ filter: (p) => !/\/(404|offline)/.test(p) })] : [])], // the sitemap needs a real address
});
