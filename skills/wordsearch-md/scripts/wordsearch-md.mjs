#!/usr/bin/env node
// wordsearch-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderPuzzle, renderPreview, makePuzzle } from './lib/render.mjs';
import { parseYaml } from './lib/yaml.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `wordsearch-md ${VERSION}: a word list to a printable word search, with an answer key

Usage:
  wordsearch-md validate <puzzle.yaml|json>
  wordsearch-md render   <puzzle.yaml|json> [--theme <id>] [--paper a4|letter] [--only puzzle|key] [--seed <n>] [--out puzzle.html]
  wordsearch-md preview  <puzzle.yaml|json> [--themes a,b,c] [--paper a4|letter] [--seed <n>] [--out previews.html]
  wordsearch-md pdf      <puzzle.html> [--out puzzle.pdf]      (needs Playwright)
  wordsearch-md themes
  wordsearch-md help | --version

Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Options:
  --seed <n>      Make a different puzzle from the same words. The same seed always gives the same puzzle.
  --only <page>   Write only the puzzle page or only the answer key.
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Read a puzzle file. .json is JSON, .yaml and .yml are YAML; anything else is tried as JSON, then YAML. */
function readDoc(file) {
  if (!file) throw new UsageError('Missing the puzzle file (a .yaml or .json file).');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const ext = path.extname(file).toLowerCase();
  const asJson = () => {
    try {
      return JSON.parse(text);
    } catch (e) {
      throw new Error(`${file} is not valid JSON: ${e.message}`);
    }
  };
  const asYaml = () => {
    try {
      return parseYaml(text);
    } catch (e) {
      throw new Error(`${file} is not valid YAML: ${e.message}`);
    }
  };
  if (ext === '.json') return asJson();
  if (ext === '.yaml' || ext === '.yml') return asYaml();
  return /^\s*[{[]/.test(text) ? asJson() : asYaml();
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: words.yaml -> words.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.(json|ya?ml)$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

/** A --seed flag replaces the seed in the spec. */
function withSeed(doc, seed) {
  if (seed === undefined) return doc;
  if (seed === true || String(seed).trim() === '') throw new UsageError('--seed needs a number or a word');
  return { ...doc, seed: /^-?\d+$/.test(String(seed)) ? Number(seed) : String(seed) };
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const doc = checked(file);
      makePuzzle(doc); // prove the words fit
      process.stdout.write(`ok: ${file} is valid\n`);
      return;
    }
    case 'render': {
      const doc = withSeed(checked(file), args.seed);
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const paper = option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER;
      const only = option(args.only, ['puzzle', 'key'], 'only');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, only ? `-${only}.html` : '.html');
      const puzzle = makePuzzle(doc);
      write(out, renderPuzzle(doc, { theme, paper, only, webfonts, puzzle }));
      process.stdout.write(`wrote ${out}: ${puzzle.words.length} words in a ${puzzle.n} by ${puzzle.n} grid, theme ${theme}, paper ${PAPERS[paper].label}${only ? `, ${only} page only` : ', puzzle and answer key'}\n`);
      return;
    }
    case 'preview': {
      const doc = withSeed(checked(file), args.seed);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS;
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, paper, webfonts, puzzle: makePuzzle(doc) }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
