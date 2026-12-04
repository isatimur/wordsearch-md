// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/wordsearch-md/scripts/wordsearch-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'wordsearch-md.mjs');
const ENGINE = path.join(root, 'skills', 'wordsearch-md', 'scripts', 'wordsearch-md.mjs');
const example = path.join(root, 'examples', fs.readdirSync(path.join(root, 'examples')).find((f) => f.endsWith('.yaml')));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wordsearch-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const good = { title: 'Space', words: ['planet', 'orbit', 'comet', 'moon'] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', words: ['a'], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(good))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('validate rejects a word that is longer than the grid', () => {
  const r = run(['validate', write('long.json', { title: 'T', size: 8, words: ['cat', 'extraordinary'] })]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /"extraordinary" has 13 letters, but the grid is only 8 wide/);
});

test('validate reads YAML, by extension or by content', () => {
  assert.equal(run(['validate', write('p.yaml', 'title: Space\nwords: [planet, orbit, comet]')]).status, 0);
  assert.equal(run(['validate', write('p.yml', 'title: Space\nwords:\n  - planet\n  - orbit')]).status, 0);
  assert.equal(run(['validate', write('p.txt', 'title: Space\nwords: [planet, orbit]')]).status, 0);
  assert.equal(run(['validate', write('p2.txt', JSON.stringify(good))]).status, 0);
  const bad = run(['validate', write('bad.yaml', 'title: Space\ntitle: Again')]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /not valid YAML: line 2/);
});

test('validate reports words that cannot be placed', () => {
  const r = run(['validate', write('tight.json', { title: 'T', size: 6, directions: ['across'], words: ['abcdef', 'ghijkl', 'mnopqr', 'stuvwx', 'yzabcd', 'efghij', 'klmnop'] })]);
  assert.equal(r.status, 1);
});

test('render writes one HTML file with the puzzle and the answer key', () => {
  const out = path.join(tmp, 'out', 'puzzle.html');
  const r = run(['render', example, '--theme', 'pop', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme pop, paper US Letter, puzzle and answer key/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="sheet theme-pop kind-puzzle"/);
  assert.match(html, /class="sheet theme-pop kind-key"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render --only writes a single page', () => {
  const out = path.join(tmp, 'key.html');
  assert.equal(run(['render', example, '--only', 'key', '--out', out]).status, 0);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /kind-key/);
  assert.doesNotMatch(html, /kind-puzzle/);
  assert.equal(run(['render', example, '--only', 'cover']).status, 2);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', good);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  const yaml = write('list.yaml', 'title: T\nwords: [aa, bb, cc]');
  assert.equal(run(['render', yaml, '--only', 'puzzle']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'list-puzzle.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('the same input and seed give the same file; --seed changes the grid', () => {
  const input = write('seeded.json', { ...good, seed: 11 });
  const a = path.join(tmp, 'a.html');
  const b = path.join(tmp, 'b.html');
  const c = path.join(tmp, 'c.html');
  assert.equal(run(['render', input, '--out', a, '--no-webfonts']).status, 0);
  assert.equal(run(['render', input, '--out', b, '--no-webfonts']).status, 0);
  assert.equal(run(['render', input, '--out', c, '--seed', '12', '--no-webfonts']).status, 0);
  assert.equal(fs.readFileSync(a, 'utf8'), fs.readFileSync(b, 'utf8'));
  assert.notEqual(fs.readFileSync(a, 'utf8'), fs.readFileSync(c, 'utf8'));
  assert.equal(run(['render', input, '--seed']).status, 2);
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'chalk,pop,terminal', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  const all = path.join(tmp, 'all.html');
  assert.equal(run(['preview', example, '--out', all]).status, 0);
  assert.equal((fs.readFileSync(all, 'utf8').match(/<figure/g) || []).length, 5);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--paper', 'a6']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'chalk,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
