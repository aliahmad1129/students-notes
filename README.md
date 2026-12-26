# Semester 5 Notes

A study website for six BS Computer Science subjects, built with Astro. It is a static site, so any host can run it.

## Run it on your computer

```
npm install
npm run dev
```

Open http://localhost:4321

## Put it online with Vercel

1. In Vercel choose Add New, Project, and import this repository.
2. Keep every setting as it is. Vercel finds Astro by itself (build command `npm run build`, output folder `dist`).
3. Press Deploy.

Every new push to `main` updates the site. The address is picked up by itself. If you add your own domain, set the environment variable `SITE_URL` to it (for example `https://notes.example.com`) and deploy again, so that share pictures and the sitemap use the right address.

Netlify and Cloudflare Pages work the same way.

## Change the notes

Each week is one file in `src/notes/<subject>/`. Edit it, check it with `npm run dev`, then commit.

| Part | Where |
|---|---|
| Pages | `src/pages` |
| Look and animations | `src/styles/global.css` |
| Page behaviour | `src/scripts/main.js` |
| Interactive tools | `src/scripts/labs.js`, their maths in `logic.js` |
| Which topic shows which tool | `src/lib/labs.js` |

`npm run sync` and `scripts/images.mjs` are only for the author's computer, where the PDF maker lives. They are not needed to run or deploy the site.

`npm test` checks that the tools give the same answers as the notes.
