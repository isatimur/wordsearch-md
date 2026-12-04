// Engine tests: validation, themes, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, WORDS_MAX, WORD_MAX_CHARS, LABEL_KEYS } from '../skills/wordsearch-md/scripts/lib/validate.mjs';
import { renderPuzzle, renderPreview, makePuzzle } from '../skills/wordsearch-md/scripts/lib/render.mjs';
import { parseYaml } from '../skills/wordsearch-md/scripts/lib/yaml.mjs';
import { langDir, esc } from '../skills/wordsearch-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/wordsearch-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/wordsearch-md/scripts/themes/index.mjs';
import { DIRECTION_IDS, SIZE_MIN, SIZE_MAX } from '../skills/wordsearch-md/scripts/lib/puzzle.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => /\.ya?ml$/.test(f));
const load = (f) => parseYaml(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { title: 'Space', words: ['planet', 'orbit', 'comet', 'moon'] };

test('there are at least five examples, and every example is valid and makes a puzzle', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) {
    const doc = load(f);
    assert.deepEqual(validate(doc).errors, [], f);
    assert.ok(makePuzzle(doc).words.length > 0, f);
  }
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ words: ['ab'] }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"words" is required/);
  assert.match(validate({ title: 'x', words: [] }).errors.join(), /"words" is empty/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(121) }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, footer: 5 }).errors.join(), /"footer" must be text/);
  assert.match(validate({ ...base, accents: 'all' }).errors.join(), /"accents"/);
  assert.match(validate({ ...base, size: 4 }).errors.join(), /"size" must be a whole number/);
  assert.match(validate({ ...base, size: 12.5 }).errors.join(), /"size" must be a whole number/);
  assert.match(validate({ ...base, directions: ['sideways'] }).errors.join(), /"directions" has "sideways"/);
  assert.match(validate({ ...base, directions: ['backwards'] }).errors.join(), /needs across, down or diagonal/);
  assert.match(validate({ ...base, directions: [] }).errors.join(), /"directions" must be a list/);
  assert.match(validate({ ...base, seed: '' }).errors.join(), /"seed"/);
  assert.match(validate({ ...base, labels: { colour: 'x' } }).errors.join(), /unknown label "colour"/);
  assert.match(validate({ ...base, labels: 'x' }).errors.join(), /"labels" must be an object/);
  assert.match(validate([]).errors.join(), /one object/);
  assert.match(validate(null).errors.join(), /one object/);
});

test('validate: a word longer than the grid is rejected with a fix', () => {
  const r = validate({ title: 'T', size: 8, words: ['cat', 'extraordinary'] });
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /"extraordinary" has 13 letters, but the grid is only 8 wide; raise "size" to 13/);
  assert.match(validate({ title: 'T', words: ['x'.repeat(31).replace(/x/g, 'a')] }).errors.join(), /at most 30 wide/);
});

test('validate: words need two letters, must be unique, and must be text', () => {
  assert.match(validate({ title: 'T', words: ['a', 'bc'] }).errors.join(), /"a" has 1 letter; a word needs at least 2/);
  assert.match(validate({ title: 'T', words: ['---', 'bc'] }).errors.join(), /has 0 letters/);
  assert.match(validate({ title: 'T', words: ['Tree', 'tree'] }).errors.join(), /appears twice/);
  assert.match(validate({ title: 'T', words: ['ice cream', 'IceCream'] }).errors.join(), /appears twice/);
  assert.match(validate({ title: 'T', words: ['ok', 7] }).errors.join(), /word 2 must be text/);
  assert.match(validate({ title: 'T', words: Array.from({ length: WORDS_MAX + 1 }, (_, i) => `word${i}`) }).errors.join(), /the limit is 60/);
  assert.match(validate({ title: 'T', words: ['a'.repeat(WORD_MAX_CHARS + 1)] }).errors.join(), /the limit is 40/);
});

test('validate: warnings for crowded grids and words inside words', () => {
  const inside = validate({ title: 'T', words: ['cat', 'catalog'] });
  assert.deepEqual(inside.errors, []);
  assert.match(inside.warnings.join(), /"cat" sits inside "catalog"/);
  const crowded = validate({ title: 'T', size: 8, words: ['alpha', 'bravo', 'delta', 'gamma', 'sigma', 'omega', 'theta', 'kappa'] });
  assert.match([...crowded.errors, ...crowded.warnings].join(), /too many|fill most/);
});

test('validate: a hidden message that cannot fit is rejected', () => {
  const r = validate({ ...base, size: 6, words: ['abcdef', 'ghijkl', 'mnopqr'], message: 'x'.repeat(40) });
  assert.match(r.errors.join(), /hidden message has 40 letters/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, subtitle: '🌱'.repeat(80) }).errors, []);
  assert.equal(validate({ ...base, subtitle: '🌱'.repeat(81) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/wordsearch-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/wordsearch-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/wordsearch-md.schema.json to skills/wordsearch-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.directions.items.enum, DIRECTION_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.equal(schema.properties.size.minimum, SIZE_MIN);
  assert.equal(schema.properties.size.maximum, SIZE_MAX);
  assert.equal(schema.properties.words.maxItems, WORDS_MAX);
  assert.equal(schema.properties.words.items.maxLength, WORD_MAX_CHARS);
  assert.deepEqual(Object.keys(schema.properties.labels.properties), LABEL_KEYS);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  const known = Object.keys(schema.properties);
  const doc = load(examples[0]);
  for (const key of Object.keys(doc)) assert.ok(known.includes(key), key);
});

test('render: two pages, the right page size, theme CSS, fit script', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderPuzzle(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<section class="sheet /g) || []).length, 2);
      assert.match(html, /kind-puzzle/);
      assert.match(html, /kind-key/);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Space<\/title>/);
    }
  }
});

test('render: the puzzle page has no marks; the key page marks every word', () => {
  const doc = { ...base, message: 'Well done' };
  const puzzle = makePuzzle(doc);
  const html = renderPuzzle(doc, { puzzle });
  const [first, second] = html.split('kind-key');
  assert.doesNotMatch(first, /class="marks"/);
  assert.equal((second.match(/<rect class="hl /g) || []).length, puzzle.words.length);
  assert.match(second, /Answer key/);
  assert.match(first, /class="hint"/);
  assert.doesNotMatch(second, /class="hint"/);
  assert.equal((renderPuzzle(doc, { only: 'puzzle' }).match(/<section class="sheet /g) || []).length, 1);
  assert.match(renderPuzzle(doc, { only: 'key' }), /kind-key/);
  assert.doesNotMatch(renderPuzzle(doc, { only: 'key' }), /kind-puzzle/);
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderPuzzle({ ...base, theme: 'pop' }), /class="sheet theme-pop kind-puzzle"/);
  assert.match(renderPuzzle({ ...base, theme: 'pop' }, { theme: 'chalk' }), /class="sheet theme-chalk kind-puzzle"/);
  assert.throws(() => renderPuzzle(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderPuzzle(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderPuzzle(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderPuzzle(base), /fonts\.googleapis/);
});

test('render: custom labels and instructions replace the English text', () => {
  const html = renderPuzzle({ ...base, message: 'Bravo', instructions: 'Busca todas.', labels: { words: 'Palabras', key: 'Soluciones', message: 'Secreto', hint: 'Lee {n} letras.' } });
  for (const text of ['Busca todas.', 'Palabras', 'Soluciones', 'Secreto', 'Lee 5 letras.']) assert.match(html, new RegExp(text));
  assert.doesNotMatch(html, /Find these words|Answer key|Hidden message/);
});

test('render: the default how-to line follows the directions', () => {
  assert.match(renderPuzzle({ ...base, directions: ['across'] }), /Words run across\./);
  assert.match(renderPuzzle({ ...base, directions: ['across', 'down', 'backwards'] }), /run across and down, and some run backwards\./);
});

test('preview: one puzzle page per theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['pop'] }).match(/<figure/g) || []).length, 1);
  assert.doesNotMatch(html, /class="sheet [^"]*kind-key"/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = { title: 'سوق الفاكهة', words: ['تفاح', 'موز', 'عنب', 'تمر'], lang: 'ar' };
  assert.deepEqual(validate(ar).errors, []);
  const html = renderPuzzle(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="title" dir="auto">سوق الفاكهة<\/h1>/);
  assert.match(html, /Noto\+Naskh\+Arabic/);
  assert.match(html, /html\[dir=rtl\] \.sheet/);
  const jp = renderPuzzle({ title: '種の交換会', words: ['さくら', 'うみ'], size: 8 });
  assert.match(jp, /種の交換会/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const ru = renderPuzzle({ title: 'Зима', words: ['снег', 'мороз'], lang: 'ru' });
  assert.match(ru, /Зима/);
  assert.match(ru, /<span>[А-Я]<\/span>/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});

test('the themes differ in type, not just colour', () => {
  const families = THEME_IDS.map((id) => THEMES[id].fonts.join('|'));
  assert.equal(new Set(families).size, THEME_IDS.length);
});
