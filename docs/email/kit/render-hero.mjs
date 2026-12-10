// Usage: node docs/email/kit/render-hero.mjs <slug> "<Brand Name>"
// Makes public/email/hero-<slug>.jpg (1200 px wide) from hero.template.html.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');

const [slug, brand] = process.argv.slice(2);
if (!slug || !brand) { console.error('usage: render-hero.mjs <slug> "<Brand Name>"'); process.exit(1); }
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const html = fs.readFileSync(path.join(here, 'hero.template.html'), 'utf8')
  .replaceAll('{{BRAND}}', brand)
  .replaceAll('{{LOGO_URL}}', pathToFileURL(path.join(root, 'public/logo.png')).href);
const tmp = path.join(root, 'out'); fs.mkdirSync(tmp, { recursive: true });
const page = path.join(tmp, `hero-${slug}.html`); fs.writeFileSync(page, html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 700, height: 1200 }, deviceScaleFactor: 2 });
await p.goto(pathToFileURL(page).href); await p.waitForTimeout(300);
const chips = await p.$$('td.chip');
const last = await chips[chips.length - 1].boundingBox();
const tbl = await (await p.$('table[width="600"]')).boundingBox();
const png = path.join(tmp, `hero-${slug}.png`);
await p.screenshot({ path: png, clip: { x: tbl.x, y: tbl.y, width: tbl.width, height: last.y + last.height + 10 - tbl.y } });
await b.close();
const outDir = path.join(root, 'public/email'); fs.mkdirSync(outDir, { recursive: true });
const jpg = path.join(outDir, `hero-${slug}.jpg`);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '3', jpg]);
console.log('wrote', jpg, '- LOOK AT IT before using. Then commit + merge so https://veganduniya.com/email/hero-' + slug + '.jpg is live (optional: the draft uses an attachment, not this URL).');
