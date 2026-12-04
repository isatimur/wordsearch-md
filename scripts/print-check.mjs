// Prove the print layout: render every example in every theme on every paper, print each to PDF
// in Chromium, and require exactly two pages (the puzzle and the answer key) with cells large
// enough to read and nothing spilling off a page.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderPuzzle, makePuzzle, MIN_CELL_MM } from '../skills/wordsearch-md/scripts/lib/render.mjs';
import { validate } from '../skills/wordsearch-md/scripts/lib/validate.mjs';
import { parseYaml } from '../skills/wordsearch-md/scripts/lib/yaml.mjs';
import { PAPER_IDS } from '../skills/wordsearch-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/wordsearch-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// The page count each puzzle must print to: the puzzle page and the answer key page.
const EXPECTED_PAGES = 2;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => /\.ya?ml$/.test(f)).sort();
if (!examples.length) throw new Error('no examples/*.yaml to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = parseYaml(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const puzzle = makePuzzle(doc);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${file.replace(/\.ya?ml$/, '')}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderPuzzle(doc, { theme, paper, puzzle }));
      await openCard(page, html);
      await page.emulateMedia({ media: 'print' });
      const fit = await page.evaluate(() => ({
        fit: document.documentElement.dataset.fit,
        cells: [...document.querySelectorAll('.sheet')].map((s) => Number(s.dataset.cell || 0)),
      }));
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const smallest = Math.min(...fit.cells);
      const ok = pages === EXPECTED_PAGES && fit.fit === 'ok' && smallest >= MIN_CELL_MM;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'}, fit=${fit.fit}, cell=${smallest}mm`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on ${EXPECTED_PAGES} pages with readable cells (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
