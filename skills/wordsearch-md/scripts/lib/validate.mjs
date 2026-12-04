// Validate a puzzle spec. Zero dependencies: this mirrors schema/wordsearch-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { DIRECTION_IDS, SIZE_MIN, SIZE_MAX, resolveSize, wordEntries, messageEntry } from './puzzle.mjs';

export const LIMITS = { title: 120, subtitle: 80, instructions: 240, message: 80, footer: 120 };
export const WORD_MAX_CHARS = 40;
export const WORDS_MAX = 60;
export const LABEL_KEYS = ['words', 'message', 'hint', 'key'];
export const LABEL_MAX = 160;
export const SEED_MAX = 60;
export const REQUIRED = ['title', 'words'];
const FIELDS = ['$schema', 'title', 'subtitle', 'instructions', 'words', 'size', 'directions', 'message', 'seed', 'theme', 'paper', 'lang', 'accents', 'labels', 'footer'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

/** Check a spec. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one object with a title and a list of words'], warnings };
  }
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (typeof doc.title !== 'string' || doc.title.trim() === '') errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'subtitle', 'instructions', 'message', 'footer', 'theme', 'paper', 'lang', 'accents']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "es" or "ar"`);
  if (typeof doc.accents === 'string' && !['strip', 'keep'].includes(doc.accents)) errors.push(`"accents" is "${doc.accents}"; use "strip" or "keep"`);

  if (doc.size !== undefined && (!Number.isInteger(doc.size) || doc.size < SIZE_MIN || doc.size > SIZE_MAX)) {
    errors.push(`"size" must be a whole number from ${SIZE_MIN} to ${SIZE_MAX}`);
  }
  if (doc.seed !== undefined) {
    const okSeed = Number.isInteger(doc.seed) || (typeof doc.seed === 'string' && doc.seed !== '' && charCount(doc.seed) <= SEED_MAX);
    if (!okSeed) errors.push(`"seed" must be a whole number or text of up to ${SEED_MAX} characters`);
  }
  if (doc.directions !== undefined) {
    if (!Array.isArray(doc.directions) || !doc.directions.length) errors.push(`"directions" must be a list; use any of: ${DIRECTION_IDS.join(', ')}`);
    else {
      for (const d of doc.directions) {
        if (!DIRECTION_IDS.includes(d)) errors.push(`"directions" has "${d}"; use any of: ${DIRECTION_IDS.join(', ')}`);
      }
      if (doc.directions.every((d) => d === 'backwards')) errors.push('"directions" needs across, down or diagonal as well as backwards');
    }
  }
  if (doc.labels !== undefined) {
    if (!doc.labels || typeof doc.labels !== 'object' || Array.isArray(doc.labels)) errors.push(`"labels" must be an object with any of: ${LABEL_KEYS.join(', ')}`);
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`unknown label "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > LABEL_MAX) errors.push(`label "${k}" must be text of up to ${LABEL_MAX} characters`);
      }
    }
  }

  // Words.
  const rawWords = Array.isArray(doc.words) ? doc.words : typeof doc.words === 'string' ? doc.words.split(/\n|,/).filter((s) => s.trim() !== '') : null;
  if (doc.words === undefined) errors.push('"words" is required: a list of the words to hide');
  else if (!rawWords) errors.push('"words" must be a list of text');
  else if (!rawWords.length) errors.push('"words" is empty; add at least one word');
  else if (rawWords.length > WORDS_MAX) errors.push(`"words" has ${rawWords.length} words; the limit is ${WORDS_MAX}`);
  if (rawWords && rawWords.length && rawWords.length <= WORDS_MAX && errors.every((e) => !/^"(lang|accents)"/.test(e))) {
    const bad = rawWords.findIndex((w) => typeof w !== 'string');
    if (bad !== -1) errors.push(`word ${bad + 1} must be text`);
    else {
      const entries = wordEntries(doc);
      const sizeOk = doc.size === undefined || (Number.isInteger(doc.size) && doc.size >= SIZE_MIN && doc.size <= SIZE_MAX);
      const message = messageEntry(doc);
      const n = sizeOk ? resolveSize(doc, entries, message) : SIZE_MAX;
      const limit = doc.size !== undefined ? doc.size : SIZE_MAX;
      const seen = new Map();
      for (const w of entries) {
        const len = w.letters.length;
        if (charCount(w.text) > WORD_MAX_CHARS) errors.push(`the word "${w.text.slice(0, 20)}…" has ${charCount(w.text)} characters; the limit is ${WORD_MAX_CHARS}`);
        else if (len < 2) errors.push(`the word "${w.text}" has ${len} letter${len === 1 ? '' : 's'}; a word needs at least 2`);
        else if (len > limit) {
          errors.push(
            doc.size !== undefined
              ? `the word "${w.text}" has ${len} letters, but the grid is only ${doc.size} wide; raise "size" to ${Math.min(len, SIZE_MAX)} or more, or drop the word`
              : `the word "${w.text}" has ${len} letters; the grid is at most ${SIZE_MAX} wide, so drop or split the word`,
          );
        }
        const key = w.letters.join('');
        if (seen.has(key)) errors.push(`the word "${w.text}" appears twice (as "${seen.get(key)}"); list each word once`);
        else seen.set(key, w.text);
      }
      const total = entries.reduce((s, w) => s + w.letters.length, 0);
      if (total > 0.8 * n * n) {
        errors.push(`the words use ${total} letters, too many for a ${n} by ${n} grid; ${doc.size !== undefined ? 'raise "size" or ' : ''}use fewer or shorter words`);
      } else if (total > 0.6 * n * n) {
        warnings.push(`the words fill most of the grid (${total} of ${n * n} cells); a larger "size" gives an easier, cleaner puzzle`);
      }
      if (n >= 26 || entries.length > 40) {
        warnings.push(`a large puzzle (${entries.length} words, ${n} by ${n} grid) prints with small letters, especially on US Letter; check the printed page`);
      }
      const keys = [...seen.keys()];
      for (const a of keys) {
        for (const b of keys) {
          if (a !== b && a.length >= 2 && b.includes(a)) warnings.push(`"${seen.get(a)}" sits inside "${seen.get(b)}", so the puzzle may hold it twice`);
        }
      }
      if (message) {
        if (message.letters.length < 2) errors.push('"message" needs at least 2 letters');
        else if (message.letters.length > n * n - Math.ceil(total * 0.6)) {
          errors.push(`the hidden message has ${message.letters.length} letters; a ${n} by ${n} grid with these words cannot hide so many. Shorten it or raise "size"`);
        }
      }
    }
  }
  return { errors, warnings };
}
