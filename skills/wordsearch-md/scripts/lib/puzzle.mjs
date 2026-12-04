// The puzzle maker: place every word in a square grid, fill the gaps, hide a message.
// It is deterministic: the same spec and seed always give the same grid.

import { wordLetters, fillAlphabet, drawLetter } from './alphabet.mjs';
import { hashSeed, makeRng, pickIndex, shuffle } from './rng.mjs';
import { langDir } from './text.mjs';

export const DIRECTION_IDS = ['across', 'down', 'diagonal', 'backwards'];
export const DEFAULT_DIRECTIONS = ['across', 'down', 'diagonal'];
export const SIZE_MIN = 6;
export const SIZE_MAX = 30;
const MAX_ATTEMPTS = 80;
const BEST_OF = 14;

/**
 * The moves a word may make, as [row step, column step].
 * across: left to right (right to left in a right-to-left language). down: top to bottom.
 * diagonal: both diagonals, reading to the right. backwards: also the reverse of each.
 */
export function directionVectors(directions = DEFAULT_DIRECTIONS, rtl = false) {
  const s = rtl ? -1 : 1;
  const set = new Set(directions);
  const base = [];
  if (set.has('across')) base.push([0, s]);
  if (set.has('down')) base.push([1, 0]);
  if (set.has('diagonal')) base.push([1, s], [-1, s]);
  const out = base.slice();
  if (set.has('backwards')) for (const [dr, dc] of base) out.push([-dr, -dc]);
  return out;
}

/** The words of a spec as { text, letters }. Accepts a list or one text with one word per line. */
export function wordEntries(doc) {
  const raw = Array.isArray(doc.words) ? doc.words : typeof doc.words === 'string' ? doc.words.split(/\n|,/) : [];
  const opts = { lang: doc.lang || 'en', accents: doc.accents || 'strip' };
  return raw
    .filter((w) => typeof w === 'string' && w.trim() !== '')
    .map((w) => ({ text: w.trim().replace(/\s+/g, ' '), letters: wordLetters(w, opts) }));
}

/** The hidden message as letters (spaces and punctuation dropped). */
export function messageEntry(doc) {
  if (typeof doc.message !== 'string' || doc.message.trim() === '') return null;
  const text = doc.message.trim().replace(/\s+/g, ' ');
  return { text, letters: wordLetters(text, { lang: doc.lang || 'en', accents: doc.accents || 'strip' }) };
}

/** The grid size: the one in the spec, or the smallest square that fits the words and the message. */
export function resolveSize(doc, words = wordEntries(doc), message = messageEntry(doc)) {
  if (Number.isInteger(doc.size)) return doc.size;
  const total = words.reduce((s, w) => s + w.letters.length, 0);
  const longest = words.reduce((m, w) => Math.max(m, w.letters.length), 0);
  const m = message ? message.letters.length : 0;
  const need = Math.max(total * 1.9, total + m * 1.15 + 8);
  return Math.max(12, longest + 1, Math.ceil(Math.sqrt(need)));
}

const readingOrder = (n, rtl) => {
  const out = [];
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) out.push(r * n + (rtl ? n - 1 - k : k));
  return out;
};

/** Every start cell where the letters fit along the move, with how many cells they share. */
function positions(cells, n, letters, [dr, dc]) {
  const L = letters.length;
  const out = [];
  for (let r = 0; r < n; r++) {
    const er = r + dr * (L - 1);
    if (er < 0 || er >= n) continue;
    for (let c = 0; c < n; c++) {
      const ec = c + dc * (L - 1);
      if (ec < 0 || ec >= n) continue;
      let overlap = 0;
      let ok = true;
      for (let i = 0; i < L; i++) {
        const cur = cells[(r + dr * i) * n + (c + dc * i)];
        if (cur === null) continue;
        if (cur !== letters[i]) {
          ok = false;
          break;
        }
        overlap++;
      }
      if (ok) out.push({ r, c, overlap });
    }
  }
  return out;
}

/** One try at placing every word. Returns the placed words and the cells, or null. */
function layout(n, words, vecs, rng) {
  const cells = new Array(n * n).fill(null);
  const placed = [];
  const order = shuffle(rng, words.map((_, i) => i)).sort((a, b) => words[b].letters.length - words[a].letters.length);
  for (const index of order) {
    const { letters } = words[index];
    const options = vecs.map((v) => ({ v, list: positions(cells, n, letters, v) })).filter((o) => o.list.length);
    if (!options.length) return null;
    const { v, list } = options[pickIndex(rng, options.length)];
    const sharing = list.filter((p) => p.overlap > 0);
    const pool = sharing.length && rng() < 0.3 ? sharing : list;
    const { r, c } = pool[pickIndex(rng, pool.length)];
    for (let i = 0; i < letters.length; i++) cells[(r + v[0] * i) * n + (c + v[1] * i)] = letters[i];
    placed.push({ index, text: words[index].text, letters, r, c, dr: v[0], dc: v[1] });
  }
  placed.sort((a, b) => a.index - b.index);
  return { cells, placed };
}

/** Find every place a word appears in the grid, in any allowed direction. */
export function findWord(cells, n, letters, vecs) {
  const found = [];
  for (const [dr, dc] of vecs) {
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const er = r + dr * (letters.length - 1);
        const ec = c + dc * (letters.length - 1);
        if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
        let ok = true;
        for (let i = 0; i < letters.length && ok; i++) ok = cells[(r + dr * i) * n + (c + dc * i)] === letters[i];
        if (ok) found.push({ r, c, dr, dc });
      }
    }
  }
  return found;
}

/**
 * Make a puzzle from a spec. Throws Error with a fix-it message when the words do not fit.
 * Returns { n, cells, words, message, seed, rtl, vecs, free }.
 *   cells    n*n letters in row order
 *   words    each { index, text, letters, r, c, dr, dc } (r, c: the first letter)
 *   message  null, or { text, letters, cells: [cell indexes in reading order] }
 */
export function generate(doc) {
  const rtl = langDir(doc.lang) === 'rtl';
  const words = wordEntries(doc);
  const message = messageEntry(doc);
  const vecs = directionVectors(doc.directions || DEFAULT_DIRECTIONS, rtl);
  if (!words.length) throw new Error('the word list is empty; add at least one word');
  const seedText = doc.seed !== undefined ? String(doc.seed) : `${doc.title}\n${words.map((w) => w.text).join('|')}`;
  const explicit = Number.isInteger(doc.size);
  const start = resolveSize(doc, words, message);
  const sizes = explicit ? [start] : [start, start + 1, start + 2].filter((s) => s <= SIZE_MAX);
  if (!sizes.length) throw new Error(`the words need a grid larger than ${SIZE_MAX} by ${SIZE_MAX}; use fewer or shorter words`);

  let result = null;
  let lastN = start;
  for (const n of sizes) {
    lastN = n;
    const rng = makeRng(hashSeed(`${seedText}#${n}`));
    let best = null;
    let wins = 0;
    for (let attempt = 0; attempt < MAX_ATTEMPTS && wins < (message ? BEST_OF : 1); attempt++) {
      const got = layout(n, words, vecs, rng);
      if (!got) continue;
      wins++;
      const free = got.cells.filter((x) => x === null).length;
      const gap = message ? free - message.letters.length : 0;
      // With a message, the best layout leaves the fewest spare cells, but never too few.
      if (!best || (gap >= 0 && (best.gap < 0 || gap < best.gap)) || (best.gap < 0 && gap > best.gap)) best = { ...got, free, gap };
      if (message && gap === 0) break;
    }
    if (best && (!message || best.gap >= 0)) {
      result = { n, rng, ...best };
      break;
    }
    if (best && !result) result = { n, rng, ...best, short: true };
  }
  if (!result || result.short) {
    if (result?.short) {
      throw new Error(
        `the hidden message has ${message.letters.length} letters, but the best layout leaves ${result.free} free cells; ` +
          'shorten the message, use fewer words, or raise "size"',
      );
    }
    throw new Error(
      `could not place all ${words.length} words in a ${lastN} by ${lastN} grid; ` +
        'raise "size", use fewer or shorter words, or allow more "directions"',
    );
  }

  const { n, cells, placed, rng } = result;
  const order = readingOrder(n, rtl);
  const free = order.filter((i) => cells[i] === null);
  const messageCells = [];
  if (message) {
    message.letters.forEach((l, i) => {
      cells[free[i]] = l;
      messageCells.push(free[i]);
    });
  }
  const locked = new Set(messageCells);
  const alphabet = fillAlphabet(words.map((w) => w.letters).concat(message ? [message.letters] : []));
  const inWord = new Set();
  for (const p of placed) for (let i = 0; i < p.letters.length; i++) inWord.add((p.r + p.dr * i) * n + (p.c + p.dc * i));
  const fillable = free.filter((i) => !locked.has(i));
  for (const i of fillable) cells[i] = drawLetter(rng, alphabet);
  // A fill letter can make a second copy of a word. Redraw one of its fill letters, a few times.
  for (let pass = 0; pass < 8; pass++) {
    let changed = false;
    for (const p of placed) {
      for (const hit of findWord(cells, n, p.letters, vecs)) {
        if (hit.r === p.r && hit.c === p.c && hit.dr === p.dr && hit.dc === p.dc) continue;
        const span = p.letters.map((_, k) => (hit.r + hit.dr * k) * n + (hit.c + hit.dc * k));
        const loose = span.filter((i) => fillable.includes(i));
        if (!loose.length) continue;
        cells[loose[pickIndex(rng, loose.length)]] = drawLetter(rng, alphabet);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return {
    n,
    cells,
    words: placed,
    message: message ? { ...message, cells: messageCells } : null,
    seed: seedText,
    rtl,
    vecs,
    free: free.length,
    covered: inWord.size,
  };
}

/** Check a made puzzle: every word sits where it says it does. Returns a list of problems. */
export function verify(puzzle) {
  const problems = [];
  for (const w of puzzle.words) {
    for (let i = 0; i < w.letters.length; i++) {
      const at = (w.r + w.dr * i) * puzzle.n + (w.c + w.dc * i);
      if (puzzle.cells[at] !== w.letters[i]) problems.push(`${w.text}: letter ${i + 1} is not in its cell`);
    }
    if (!findWord(puzzle.cells, puzzle.n, w.letters, puzzle.vecs).length) problems.push(`${w.text}: not found by a search`);
  }
  if (puzzle.message) {
    const read = puzzle.message.cells.map((i) => puzzle.cells[i]).join('');
    if (read !== puzzle.message.letters.join('')) problems.push('the hidden message does not read back');
  }
  return problems;
}
