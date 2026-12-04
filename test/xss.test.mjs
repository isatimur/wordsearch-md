// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPuzzle, renderPreview } from '../skills/wordsearch-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/wordsearch-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/wordsearch-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const TEXT_FIELDS = ['title', 'subtitle', 'instructions', 'message', 'footer'];
const LABEL_FIELDS = ['words', 'message', 'hint', 'key'];

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b/i, `${label}: injected tag`);
  assert.equal((html.match(/<svg\b/gi) || []).length, (html.match(/class="marks"/g) || []).length, `${label}: injected svg`);
  // A quoted attribute value may hold the text "javascript:" when it is escaped; a live URL attribute may not.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    const bare = tag.replace(/"[^"]*"/g, (q) => (/^"\s*javascript:/i.test(q) ? q : '""'));
    assert.doesNotMatch(bare, /\s(href|src|action|formaction|xlink:href)\s*=\s*["']?\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html.replace(/"[^"]*"/g, '""'), /<[^>]*javascript:/i, `${label}: javascript: outside a quoted value`);
}

const baseDoc = { title: 'T', words: ['planet', 'orbit', 'comet', 'moon'], message: 'Well done' };

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of TEXT_FIELDS) {
      const doc = { ...baseDoc, [field]: attack };
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderPuzzle(doc, { theme, paper }), `${field}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('attack strings in the word list and the labels are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = { ...baseDoc, words: [attack.slice(0, 28), 'moon', 'star'] };
    const html = renderPuzzle(doc);
    assertSafe(html, `word: ${attack}`);
    assert.match(html, /<span class="w">/);
    for (const field of LABEL_FIELDS) {
      for (const theme of THEME_IDS) assertSafe(renderPuzzle({ ...baseDoc, labels: { [field]: attack } }, { theme }), `label ${field}/${theme}: ${attack}`);
    }
  }
});

test('grid cells hold letters only, whatever the words hold', () => {
  const html = renderPuzzle({ title: 'T', words: ['<script>x</script>', 'a&b"c', "d'e>f"], size: 20 });
  const cells = html.match(/<div class="cells"[^>]*>(.*?)<\/div>/)[1];
  const letters = [...cells.matchAll(/<span[^>]*>(.*?)<\/span>/g)].map((m) => m[1]);
  assert.equal(letters.length, 400);
  assert.ok(letters.every((l) => /^[\p{L}\p{N}]+$/u.test(l)), 'every cell is a letter or a digit');
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderPuzzle({ ...baseDoc, lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview({ title: ATTACKS[0], words: [ATTACKS[1], 'moon', 'star'], subtitle: ATTACKS[2], footer: ATTACKS[3], message: ATTACKS[4] }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261204;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(10),
      subtitle: text(6),
      instructions: text(10),
      footer: text(8),
      words: ['moon', 'star', `x${text(5)}yz`],
      labels: { words: text(4), key: text(4), message: text(4), hint: text(6) },
    };
    if (i % 2) doc.message = `ab${text(4)}cd`;
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderPuzzle(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
