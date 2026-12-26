// Copies the notes and PDFs from the writing folder (../_source) into the website.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const root = path.resolve(import.meta.dirname, '..'), src = path.resolve(root, '../_source');
if (!fs.existsSync(src)) { console.log('The writing folder (../_source) is not here, so there is nothing to copy.'); process.exit(0); }
const cp = (a, b) => fs.cpSync(a, b, { recursive: true });
cp(`${src}/content`, `${root}/src/notes`);
cp(`${src}/outline.json`, `${root}/src/lib/outline.json`);
cp(`${src}/assets/inter.woff2`, `${root}/public/fonts/inter.woff2`);
fs.writeFileSync(`${root}/public/sprite.svg`, `<svg xmlns="http://www.w3.org/2000/svg">${fs.readFileSync(`${src}/symbols.html`, 'utf8')}</svg>`);
const art = createRequire(import.meta.url)(`${src}/art.js`);
fs.writeFileSync(`${root}/src/lib/art.json`, JSON.stringify(art, null, 1));
fs.mkdirSync(`${root}/public/pdfs`, { recursive: true });
const slug = { Management: 'management', 'Operating Systems': 'operating-systems', 'HCI and Computer Graphics': 'hci-computer-graphics', 'Computer Architecture': 'computer-architecture', 'Web Technologies': 'web-technologies', 'Mobile App Development': 'mobile-app-development', 'All cheat sheets': 'all-cheat-sheets' };
for (const [a, b] of Object.entries(slug)) cp(path.resolve(root, `../PDFs/${a}.pdf`), `${root}/public/pdfs/${b}.pdf`);
console.log('Notes, pictures and PDFs copied.');
