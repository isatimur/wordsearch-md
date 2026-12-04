// The puzzle maker: every word is placed, runs are repeatable, fill letters follow the alphabet,
// directions are respected, and the hidden message reads back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate, verify, findWord, directionVectors, resolveSize } from '../skills/wordsearch-md/scripts/lib/puzzle.mjs';
import { wordLetters, fillAlphabet, scriptOf } from '../skills/wordsearch-md/scripts/lib/alphabet.mjs';
import { makeRng, hashSeed } from '../skills/wordsearch-md/scripts/lib/rng.mjs';

const base = { title: 'Space', words: ['planet', 'orbit', 'comet', 'galaxy', 'gravity', 'moon', 'rocket'] };

test('every word is placed where it says, and a search finds it', () => {
  const p = generate(base);
  assert.equal(p.words.length, base.words.length);
  assert.deepEqual(verify(p), []);
  assert.equal(p.cells.length, p.n * p.n);
  assert.ok(p.cells.every((c) => typeof c === 'string' && c.length > 0), 'no empty cells');
});

test('the same spec and seed give the same puzzle; another seed gives another', () => {
  const a = generate({ ...base, seed: 7 });
  const b = generate({ ...base, seed: 7 });
  assert.deepEqual(a.cells, b.cells);
  assert.deepEqual(a.words, b.words);
  assert.notDeepEqual(generate({ ...base, seed: 8 }).cells, a.cells);
  assert.deepEqual(generate(base).cells, generate(base).cells, 'no seed is still repeatable');
  assert.deepEqual(generate({ ...base, seed: 'spring' }).cells, generate({ ...base, seed: 'spring' }).cells);
});

test('property: many specs and seeds always place every word', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const r = makeRng(seed);
    const pool = ['apple', 'pear', 'plum', 'cherry', 'grape', 'lemon', 'melon', 'peach', 'mango', 'fig', 'lime', 'kiwi', 'banana', 'berry'];
    const words = pool.filter(() => r() < 0.6);
    if (words.length < 2) continue;
    const directions = [['across'], ['across', 'down'], ['across', 'down', 'diagonal', 'backwards']][seed % 3];
    const p = generate({ title: 't', words, seed, directions });
    assert.deepEqual(verify(p), [], `seed ${seed}`);
  }
});

test('size: explicit, or the smallest square that fits', () => {
  assert.equal(generate({ ...base, size: 15 }).n, 15);
  assert.equal(resolveSize({ ...base, size: 9 }), 9);
  const auto = generate(base).n;
  assert.ok(auto >= 12 && auto <= 30);
  assert.ok(base.words.every((w) => w.length <= auto));
});

test('directions: only the allowed moves appear', () => {
  const across = generate({ ...base, directions: ['across'], size: 14 });
  assert.ok(across.words.every((w) => w.dr === 0 && w.dc === 1));
  const down = generate({ ...base, directions: ['down'], size: 14 });
  assert.ok(down.words.every((w) => w.dr === 1 && w.dc === 0));
  const diag = generate({ ...base, directions: ['diagonal'], size: 14 });
  assert.ok(diag.words.every((w) => Math.abs(w.dr) === 1 && w.dc === 1));
  const back = generate({ ...base, directions: ['across', 'backwards'], size: 16, seed: 3 });
  assert.ok(back.words.every((w) => w.dr === 0 && Math.abs(w.dc) === 1));
  assert.ok(back.words.some((w) => w.dc === -1), 'at least one word runs backwards');
  assert.deepEqual(directionVectors(['across']), [[0, 1]]);
  assert.equal(directionVectors(['across', 'down', 'diagonal', 'backwards']).length, 8);
});

test('right-to-left pages run words from the right', () => {
  const p = generate({ title: 't', lang: 'ar', words: ['تفاح', 'موز', 'عنب'], directions: ['across'], size: 8 });
  assert.equal(p.rtl, true);
  assert.ok(p.words.every((w) => w.dr === 0 && w.dc === -1));
  assert.deepEqual(verify(p), []);
});

test('a hidden message takes the first free cells in reading order and reads back', () => {
  const p = generate({ ...base, message: 'Well done' });
  assert.deepEqual(verify(p), []);
  assert.equal(p.message.letters.join(''), 'WELLDONE');
  assert.equal(p.message.cells.length, 8);
  assert.deepEqual(p.message.cells, [...p.message.cells].sort((x, y) => x - y), 'in reading order');
  const inWord = new Set();
  for (const w of p.words) for (let i = 0; i < w.letters.length; i++) inWord.add((w.r + w.dr * i) * p.n + (w.c + w.dc * i));
  assert.ok(p.message.cells.every((c) => !inWord.has(c)), 'message cells are free cells');
});

test('a message that cannot fit throws a fix-it error', () => {
  assert.throws(() => generate({ title: 't', words: ['abcdef', 'ghijkl'], size: 6, message: 'x'.repeat(30) }), /hidden message has 30 letters/);
});

test('words that cannot fit throw a fix-it error', () => {
  assert.throws(() => generate({ title: 't', words: ['abcdef', 'ghijkl', 'mnopqr', 'stuvwx', 'yzabcd', 'efghij', 'klmnop'], size: 6, directions: ['across'] }), /could not place all 7 words in a 6 by 6 grid/);
});

test('fill letters come from the alphabet of the words', () => {
  const greek = generate({ title: 't', lang: 'el', words: ['άλφα', 'βήτα', 'γάμμα', 'δέλτα'], size: 10 });
  assert.ok(greek.cells.every((c) => scriptOf(c[0]) === 'Greek'), 'all Greek');
  const ru = generate({ title: 't', lang: 'ru', words: ['весна', 'зима', 'снег'], size: 10 });
  assert.ok(ru.cells.every((c) => scriptOf(c[0]) === 'Cyrillic'), 'all Cyrillic');
  const en = generate({ ...base, size: 12 });
  assert.ok(en.cells.every((c) => /^[A-Z]$/.test(c)), 'only A to Z');
  const ar = generate({ title: 't', lang: 'ar', words: ['تفاح', 'موز'], size: 8 });
  assert.ok(ar.cells.every((c) => scriptOf(c[0]) === 'Arabic'));
});

test('letters: case, accents, spaces and ñ', () => {
  assert.deepEqual(wordLetters('baño', { lang: 'es' }), ['B', 'A', 'Ñ', 'O']);
  assert.deepEqual(wordLetters('Jardín', { lang: 'es' }), ['J', 'A', 'R', 'D', 'I', 'N']);
  assert.deepEqual(wordLetters('Jardín', { lang: 'es', accents: 'keep' }), ['J', 'A', 'R', 'D', 'Í', 'N']);
  assert.deepEqual(wordLetters('ice-cream & jam'), ['I', 'C', 'E', 'C', 'R', 'E', 'A', 'M', 'J', 'A', 'M']);
  assert.deepEqual(wordLetters('άλφα', { lang: 'el' }), ['Α', 'Λ', 'Φ', 'Α']);
  assert.deepEqual(wordLetters('Straße'), ['S', 'T', 'R', 'A', 'S', 'S', 'E']);
  assert.deepEqual(wordLetters('Йога', { lang: 'ru' }), ['Й', 'О', 'Г', 'А']);
  assert.deepEqual(wordLetters('أحسنت', { lang: 'ar' }), ['أ', 'ح', 'س', 'ن', 'ت']);
  assert.deepEqual(wordLetters('كَتَبَ', { lang: 'ar' }), ['ك', 'ت', 'ب']);
  assert.deepEqual(wordLetters('', {}), []);
});

test('the fill alphabet keeps ñ only when a word uses it', () => {
  const plain = fillAlphabet([wordLetters('casa')]).map(([l]) => l);
  assert.ok(!plain.includes('Ñ'));
  const withEnye = fillAlphabet([wordLetters('baño')]).map(([l]) => l);
  assert.ok(withEnye.includes('Ñ'));
});

test('the random generator is stable across runs', () => {
  const r = makeRng(hashSeed('stable'));
  assert.deepEqual([r(), r(), r()].map((x) => Math.round(x * 1e6)), (() => {
    const q = makeRng(hashSeed('stable'));
    return [q(), q(), q()].map((x) => Math.round(x * 1e6));
  })());
  assert.equal(hashSeed('abc'), hashSeed('abc'));
  assert.notEqual(hashSeed('abc'), hashSeed('abd'));
});

test('findWord finds a word in any listed direction', () => {
  const cells = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  assert.equal(findWord(cells, 3, ['A', 'E', 'I'], directionVectors(['diagonal'])).length, 1);
  assert.equal(findWord(cells, 3, ['I', 'E', 'A'], directionVectors(['diagonal'])).length, 0);
  assert.equal(findWord(cells, 3, ['I', 'E', 'A'], directionVectors(['diagonal', 'backwards'])).length, 1);
});
