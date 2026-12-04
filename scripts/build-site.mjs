// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme (puzzle page and answer key)
//   site/shots/<theme>.jpg                 the puzzle page of that theme's own example
//   site/shots/<theme>-key.jpg             its answer key page
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPuzzle, makePuzzle } from '../skills/wordsearch-md/scripts/lib/render.mjs';
import { validate } from '../skills/wordsearch-md/scripts/lib/validate.mjs';
import { parseYaml } from '../skills/wordsearch-md/scripts/lib/yaml.mjs';
import { THEME_IDS } from '../skills/wordsearch-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/wordsearch-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const files = readdirSync(path.join(root, 'examples')).filter((f) => /\.ya?ml$/.test(f)).sort();
const pages = [];
const docs = new Map();
for (const file of files) {
  const name = file.replace(/\.ya?ml$/, '');
  const doc = parseYaml(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs.set(name, doc);
  const puzzle = makePuzzle(doc);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderPuzzle(doc, { theme, puzzle }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.4 });
  for (const theme of THEME_IDS) {
    // The theme's own example, always on A4 so the gallery images share one shape.
    const rtl = (n) => ['ar', 'he', 'fa', 'ur'].includes(docs.get(n).lang);
    const own = [...docs.keys()].filter((n) => docs.get(n).theme === theme);
    const name = own.find((n) => !rtl(n)) || own[0] || [...docs.keys()][0];
    const doc = { ...docs.get(name), paper: 'a4' };
    const out = path.join(exDir, `.shot-${theme}.html`);
    writeFileSync(out, renderPuzzle(doc, { theme }));
    await openCard(page, out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${name} in ${theme}: the page does not fit`);
    const sheets = await page.$$('.sheet');
    await sheets[0].screenshot({ path: path.join(shotDir, `${theme}.jpg`), type: 'jpeg', quality: 84 });
    await sheets[1].screenshot({ path: path.join(shotDir, `${theme}-key.jpg`), type: 'jpeg', quality: 84 });
    rmSync(out);
    console.log(`shot site/shots/${theme}.jpg and ${theme}-key.jpg (${name})`);
  }
  await browser.close();
}
