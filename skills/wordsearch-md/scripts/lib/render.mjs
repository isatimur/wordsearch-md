// Render a puzzle to one self-contained HTML file: page 1 is the puzzle, page 2 is the answer key.
// The output is print-ready: @page matches the paper, the grid scales to the room the page leaves,
// and a small inline script checks that it fits (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { wordLetters } from './alphabet.mjs';
import { generate, DEFAULT_DIRECTIONS } from './puzzle.mjs';

/** The smallest cell, in millimetres, that still reads well on paper. */
export const MIN_CELL_MM = 4.5;

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dcdcd7;min-height:100vh;display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start;padding:36px 16px}
.sheet{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;
  font-size:calc(var(--k) * 10pt);box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.16);overflow-wrap:anywhere}
.head,.list,.msg,.foot{flex:none;position:relative;z-index:1}
.zone{flex:1 1 0;min-height:0;container-type:size;display:flex;align-items:center;justify-content:center;position:relative;z-index:1}
.board{position:relative;flex:none;container-type:inline-size;width:min(100cqw,100cqh);aspect-ratio:1}
.plane{position:relative;width:100%;height:100%}
.cells{position:absolute;inset:0;display:grid;grid-template-columns:repeat(var(--n),1fr);grid-template-rows:repeat(var(--n),1fr);
  font-size:calc(100cqw / var(--n) * .56);line-height:1;direction:ltr;text-align:center}
.cells>*{display:flex;align-items:center;justify-content:center;min-width:0;min-height:0}
.marks{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.wl{list-style:none;column-count:var(--cols);column-gap:1.4em}
.wl li{break-inside:avoid;display:block}
.blanks{list-style:none;display:flex;flex-wrap:wrap;align-items:flex-end;column-gap:1.1em;row-gap:.4em}
.blanks li{display:inline-flex;align-items:flex-end;gap:var(--bg,.15em)}
.blanks span{display:inline-flex;align-items:flex-end;justify-content:center}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;break-after:page;page-break-after:always}
  .sheet:last-of-type{break-after:auto;page-break-after:auto}
}`;

// After layout, read the real cell size. When the cells are too small, shrink the word list, then
// spread it over more columns, then shrink the heading block (down to 70%). Flag any sheet whose
// content spills out. Runs again after web fonts load and before printing.
const FIT_SCRIPT = `(function(){var MIN=${MIN_CELL_MM};function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(s){var cells=s.querySelector('.cells');var n=Number(s.getAttribute('data-n'));var wl=s.querySelector('.wl');var head=s.querySelector('.head');var ls=1;var hz=1;if(!wl.hasAttribute('data-cols'))wl.setAttribute('data-cols',wl.style.getPropertyValue('--cols'));var cols0=Number(wl.getAttribute('data-cols'));wl.style.setProperty('--cols',String(cols0));head.style.zoom='1';s.style.setProperty('--ls','1');function mm(){return cells.offsetWidth/n*25.4/96}while(mm()<MIN&&ls>0.7){ls=Math.round((ls-0.05)*100)/100;s.style.setProperty('--ls',String(ls));}
function spread(){var best=cols0,bm=mm();wl.style.setProperty('--cols',String(cols0));bm=mm();for(var c=cols0+1;c<=cols0+3;c++){wl.style.setProperty('--cols',String(c));var m=mm();wl.style.overflowWrap='normal';var whole=true;wl.querySelectorAll('li').forEach(function(li){var cs=getComputedStyle(li);var room=li.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);var w=li.firstChild;if(w&&w.getBoundingClientRect().width>room+0.5)whole=false;});wl.style.overflowWrap='';if(m>bm&&whole){bm=m;best=c;}}wl.style.setProperty('--cols',String(best));}
function fpt(){return parseFloat(getComputedStyle(wl).fontSize)*0.75}
if(mm()<MIN)spread();
while(mm()<MIN&&ls>0.5&&fpt()*(ls-0.05)/ls>=7.5){ls=Math.round((ls-0.05)*100)/100;s.style.setProperty('--ls',String(ls));}
if(mm()<MIN)spread();
while(mm()<MIN&&hz>0.7){hz=Math.round((hz-0.05)*100)/100;head.style.zoom=String(hz);}
s.setAttribute('data-cell',mm().toFixed(2));s.setAttribute('data-ls',String(ls));if(mm()<MIN||s.scrollHeight>s.clientHeight+1||s.scrollWidth>s.clientWidth+1)bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

// Arabic and Hebrew need a font of their own, and letter spacing breaks Arabic joins.
// For right-to-left pages these rules replace the theme's type, keeping its colours and layout.
const RTL_FONTS = ['Noto+Naskh+Arabic:wght@500;700', 'Noto+Sans+Hebrew:wght@500;700'];
const RTL_CSS = `
html[dir=rtl] .sheet :is(.subtitle,.title,.how,.stamp,.cells,.lh,.mh,.wl,.hint,.foot,.blanks),html[dir=rtl] .sheet :is(.wl,.blanks) *{font-family:"Noto Naskh Arabic","Noto Sans Hebrew","Geeza Pro","Arial Hebrew",Arial,sans-serif;letter-spacing:0;text-transform:none;font-style:normal;font-variant:normal;word-spacing:0}
html[dir=rtl] .sheet .title{line-height:1.25}`;

function fontLink(themes, lang) {
  const rtl = langDir(lang) === 'rtl';
  const families = [...new Set(themes.flatMap((t) => t.fonts || []).concat(rtl ? RTL_FONTS : []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const DEFAULT_LABELS = {
  words: 'Find these words',
  message: 'Hidden message',
  hint: 'Cross out every word. Then read the first {n} unused letters, in order, to spell the message.',
  key: 'Answer key',
};

function listText(parts) {
  return parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
}

/** The default how-to line, built from the directions the puzzle allows. */
function defaultHow(doc) {
  const set = new Set(doc.directions || DEFAULT_DIRECTIONS);
  const parts = [];
  if (set.has('across')) parts.push('across');
  if (set.has('down')) parts.push('down');
  if (set.has('diagonal')) parts.push('diagonally');
  const back = set.has('backwards') ? ', and some run backwards' : '';
  return `Find every word in the list. Words run ${listText(parts)}${back}.`;
}

const num = (x) => Number(x.toFixed(3));

/** The highlight shapes for the answer key: one rounded bar per word, in cell units. */
function marks(puzzle) {
  const bars = puzzle.words.map((w, i) => {
    const L = w.letters.length - 1;
    const sx = w.c + 0.5;
    const sy = w.r + 0.5;
    const len = Math.hypot(w.dr * L, w.dc * L);
    const angle = (Math.atan2(w.dr, w.dc) * 180) / Math.PI;
    return `<rect class="hl c${i % 6}" x="-0.46" y="-0.42" width="${num(len + 0.92)}" height="0.84" rx="0.42" transform="translate(${num(sx)} ${num(sy)}) rotate(${num(angle)})"/>`;
  });
  return `<svg class="marks" viewBox="0 0 ${puzzle.n} ${puzzle.n}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${bars.join('')}</svg>`;
}

function cellsHtml(puzzle, key) {
  const used = new Set();
  const swatch = new Map();
  puzzle.words.forEach((w, wi) => {
    for (let i = 0; i < w.letters.length; i++) {
      const at = (w.r + w.dr * i) * puzzle.n + (w.c + w.dc * i);
      used.add(at);
      if (!swatch.has(at)) swatch.set(at, wi % 6);
    }
  });
  const msg = new Set(puzzle.message ? puzzle.message.cells : []);
  return puzzle.cells
    .map((l, i) => {
      const cls = [];
      if (key && used.has(i)) cls.push(`in c${swatch.get(i)}`);
      if (key && msg.has(i)) cls.push('m');
      return cls.length ? `<span class="${cls.join(' ')}">${esc(l)}</span>` : `<span>${esc(l)}</span>`;
    })
    .join('');
}

function wordList(puzzle, key, labels) {
  const cols = puzzle.words.length <= 6 ? 2 : puzzle.words.length <= 15 ? 3 : puzzle.words.length <= 30 ? 4 : 5;
  const items = puzzle.words
    .map((w, i) => `<li${key ? ` class="c${i % 6}"` : ''} dir="auto"><span class="w">${esc(w.text)}</span></li>`)
    .join('');
  return `<section class="list"><h2 class="lh" dir="auto">${esc(labels.words)}</h2><ul class="wl" style="--cols:${cols}">${items}</ul></section>`;
}

function messageBlock(puzzle, doc, key, labels) {
  if (!puzzle.message) return '';
  const opts = { lang: doc.lang || 'en', accents: doc.accents || 'strip' };
  const groups = puzzle.message.text.split(' ').map((t) => wordLetters(t, opts)).filter((g) => g.length);
  // One <li> per word of the message, so a long message wraps between words, never inside one.
  const boxes = groups.map((g) => `<li>${g.map((l) => `<span>${key ? esc(l) : ''}</span>`).join('')}</li>`).join('');
  const hint = labels.hint.replace('{n}', String(puzzle.message.letters.length));
  return `<section class="msg"><h2 class="mh" dir="auto">${esc(labels.message)}</h2><ol class="blanks" aria-label="${esc(labels.message)}">${boxes}</ol>${key ? '' : `<p class="hint" dir="auto">${esc(hint)}</p>`}</section>`;
}

/** One page. Every user string is escaped here. */
function sheet(kind, puzzle, doc, theme, paper) {
  const key = kind === 'key';
  const labels = { ...DEFAULT_LABELS, ...(doc.labels || {}) };
  const how = doc.instructions || defaultHow(doc);
  const k = (paper.w / 210).toFixed(4);
  const cols = puzzle.words.length <= 6 ? 2 : 3;
  return `<section class="sheet theme-${theme.id} kind-${kind}" data-n="${puzzle.n}" aria-label="${esc(key ? labels.key : doc.title)}" style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${k};--n:${puzzle.n};--c:${cols}">
<header class="head">${doc.subtitle ? `<p class="subtitle" dir="auto">${esc(doc.subtitle)}</p>` : ''}<h1 class="title" dir="auto">${esc(doc.title)}</h1>${key ? `<p class="stamp" dir="auto">${esc(labels.key)}</p>` : `<p class="how" dir="auto">${esc(how)}</p>`}</header>
<div class="zone"><div class="board"><div class="plane">${key ? marks(puzzle) : ''}<div class="cells" role="img" aria-label="${esc(doc.title)}: ${puzzle.n} by ${puzzle.n} letter grid">${cellsHtml(puzzle, key)}</div></div></div></div>
${wordList(puzzle, key, labels)}
${messageBlock(puzzle, doc, key, labels)}
${doc.footer ? `<footer class="foot" dir="auto">${esc(doc.footer)}</footer>` : ''}
</section>`;
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes, lang) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
${langDir(lang) === 'rtl' ? RTL_CSS : ''}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Make the puzzle for a spec. Same spec, same puzzle. */
export function makePuzzle(doc) {
  return generate(doc);
}

/**
 * Render the puzzle page and the answer key page in one file.
 * Options override the spec's theme and paper. `only` is "puzzle" or "key" for a single page.
 */
export function renderPuzzle(doc, { theme, paper, only, webfonts = true, puzzle } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const made = puzzle || makePuzzle(doc);
  const kinds = only === 'puzzle' ? ['puzzle'] : only === 'key' ? ['key'] : ['puzzle', 'key'];
  return page({ doc, themes: [t], paper: p, body: kinds.map((kind) => sheet(kind, made, doc, t, p)).join('\n'), webfonts });
}

/** Render the puzzle page in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true, puzzle } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const made = puzzle || makePuzzle(doc);
  const body = list
    .map((t) => `<figure class="preview">${sheet('puzzle', made, doc, t, p)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts });
}
