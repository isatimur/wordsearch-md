# wordsearch-md

[![CI](https://github.com/isatimur/wordsearch-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/wordsearch-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/wordsearch-md)](https://github.com/isatimur/wordsearch-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-101a33)](https://isatimur.github.io/wordsearch-md/)

Turn a word list into a printable word search puzzle, with an answer key.

![A word search in the pop theme: a yellow page, a sticker title and a grid of multicoloured letters](site/shots/pop.jpg)

wordsearch-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/wordsearch-md/

## What it does

- Reads a short YAML or JSON file: a title, your words, and a few options.
- Builds a grid where every word fits. Words can run across, down, diagonally and backwards.
- Fills the gaps with letters from your words' alphabet. Greek, Cyrillic, Arabic and Spanish (with ñ) work.
- Hides a message in the leftover letters, if you ask.
- Prints two pages: the puzzle, and an answer key with every word circled.
- Repeats the same puzzle for the same seed. Change the seed for a new grid.
- Fits A4 and US Letter. Ships five themes. Escapes all text. Needs Node 20 and nothing else.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/wordsearch-md
/plugin install wordsearch-md@wordsearch-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/wordsearch-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/wordsearch-md render puzzle.yaml --out puzzle.html
```

## Ask your agent

> Make a word search for my Year 4 class on space words. Planet, orbit, comet, gravity and a few more. Hide the message "well done astronauts".

The skill will:

1. Ask for the words and anything else it needs.
2. Write a small `puzzle.yaml` next to your notes.
3. Validate it and fix every problem it finds.
4. Show your puzzle in every theme, so you can pick one.
5. Render the puzzle and the answer key, and open the file for you to print.

The skill never adds words you did not give it.

## A puzzle file

```yaml
title: The Hollyhock Garden Club Puzzle
subtitle: Spring newsletter
words: [tulip, daffodil, compost, trowel, seedling, mulch]
directions: [across, down, diagonal, backwards]
message: See you in May
theme: gazette
paper: a4
seed: 7
```

Every field is in [skills/wordsearch-md/references/schema.md](skills/wordsearch-md/references/schema.md) and [schema/wordsearch-md.schema.json](schema/wordsearch-md.schema.json). The files in [examples/](examples/) are made up.

## Themes

| | | |
| --- | --- | --- |
| ![Chalk theme](site/shots/chalk.jpg) **chalk**: a school handout | ![Gazette theme](site/shots/gazette.jpg) **gazette**: a newspaper puzzle page | ![Pop theme](site/shots/pop.jpg) **pop**: bold and bright, for kids |
| ![Soiree theme](site/shots/soiree.jpg) **soiree**: fine stationery for a party | ![Terminal theme](site/shots/terminal.jpg) **terminal**: a retro screen | |

More in [skills/wordsearch-md/references/themes.md](skills/wordsearch-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/wordsearch-md.mjs <command>`.

```text
wordsearch-md validate <puzzle.yaml|json>
wordsearch-md render   <puzzle.yaml|json> [--theme chalk|gazette|pop|soiree|terminal] [--paper a4|letter] [--only puzzle|key] [--seed n] [--out puzzle.html]
wordsearch-md preview  <puzzle.yaml|json> [--themes a,b,c] [--out previews.html]
wordsearch-md pdf      <puzzle.html> [--out puzzle.pdf]    # only when Playwright is installed
wordsearch-md themes
```

## Develop

```bash
npm test             # engine, puzzle, YAML, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on two pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
