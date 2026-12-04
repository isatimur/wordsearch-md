// Words to grid letters, and the alphabet that fills the empty cells.
// A grid cell holds one letter (one grapheme). Fill letters come from the
// alphabet of the words, so Greek words get Greek fill and Spanish words may get ñ.

const SEGMENTER = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const MARK = /\p{M}/gu;
const STRESS = new RegExp(String.fromCharCode(0x301), 'g'); // the stress mark on Cyrillic vowels
const HEBREW_MARKS = /[֑-ׇ]/g; // niqqud and cantillation
const ARABIC_MARKS = /[ً-ٰٟـ]/g; // short-vowel marks and the stretching bar
const KEEP_ACCENTED = new Set(['Ñ', 'Ç']);

/** The basic alphabet of each script, used to pad the fill letters. */
const BASE = {
  Latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  Greek: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',
  Cyrillic: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯ',
  Hebrew: 'אבגדהוזחטיכלמנסעפצקרשת',
  Arabic: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي',
};

/** Script name of one character, or "Other". */
export function scriptOf(ch) {
  for (const name of Object.keys(BASE)) if (new RegExp(`\\p{Script=${name}}`, 'u').test(ch)) return name;
  return 'Other';
}

/**
 * Turn one word into grid letters.
 * Upper-cases it, drops spaces and punctuation, and (accents "strip") removes
 * accents from Latin and Greek letters, and vowel marks from Hebrew and Arabic.
 * ñ and ç stay, because they are letters of their own.
 */
export function wordLetters(text, { lang = 'en', accents = 'strip' } = {}) {
  let upper;
  try {
    upper = String(text ?? '').normalize('NFC').toLocaleUpperCase(lang);
  } catch {
    upper = String(text ?? '').normalize('NFC').toUpperCase();
  }
  const out = [];
  for (const { segment } of SEGMENTER.segment(upper)) {
    let g = segment.normalize('NFC');
    if (!/[\p{L}\p{N}]/u.test(g)) continue;
    if (accents === 'strip' && !KEEP_ACCENTED.has(g)) {
      const base = g.normalize('NFD');
      const script = scriptOf(base[0]);
      if (script === 'Latin' || script === 'Greek') g = base.replace(MARK, '').normalize('NFC');
      else if (script === 'Cyrillic') g = base.replace(STRESS, '').normalize('NFC');
      else if (script === 'Hebrew') g = g.replace(HEBREW_MARKS, '');
      else if (script === 'Arabic') g = g.replace(ARABIC_MARKS, '');
    }
    out.push(g);
  }
  return out;
}

/** Letters of a hidden message, in order. */
export const messageLetters = wordLetters;

/**
 * The letters that may fill empty cells, as a weighted list.
 * Every letter of the words counts, and so does the basic alphabet of each script
 * the words use. Letters from the words are a little more likely, so fill letters
 * look like the words around them.
 */
export function fillAlphabet(wordList) {
  const count = new Map();
  for (const letters of wordList) for (const l of letters) count.set(l, (count.get(l) || 0) + 1);
  const scripts = new Set([...count.keys()].map((l) => scriptOf(l[0])));
  const weights = new Map();
  for (const s of scripts) if (BASE[s]) for (const l of BASE[s]) weights.set(l, 1);
  for (const [l, n] of count) weights.set(l, (weights.get(l) || 0) + n);
  return [...weights.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

/** Draw one letter from a weighted list. */
export function drawLetter(rng, weighted) {
  const total = weighted.reduce((s, [, w]) => s + w, 0);
  let x = rng() * total;
  for (const [l, w] of weighted) {
    x -= w;
    if (x < 0) return l;
  }
  return weighted[weighted.length - 1][0];
}
