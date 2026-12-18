---
name: wordsearch-md
description: Turn a word list into a printable word search puzzle with an answer key, as one HTML file the user prints or saves as PDF. Use when the user wants a word search, word find, word puzzle, a puzzle for a class, a party, a newsletter or a baby shower, or asks to hide words in a grid. Works for Latin, Greek, Cyrillic and right-to-left words. A4 and US Letter.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/wordsearch-md/
  repository: https://github.com/isatimur/wordsearch-md
---

# wordsearch-md

Turn the user's word list into a word search. The engine places every word, fills the gaps, and writes one HTML file with two pages: the puzzle, and an answer key with every word circled. The user opens the file and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/wordsearch-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/wordsearch-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/wordsearch-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/wordsearch-md.mjs`.

## Rules

- **Never invent words.** Use only the words the user gives. Ask for more if the list is short.
- **Keep the user's words.** Fix obvious spelling only when the user agrees. Do not translate.
- **Keep the user's files.** Do not overwrite or delete their notes or YAML.
- Write the puzzle in the user's language. Set `lang`. For a language other than English, also write `instructions` and `labels` (words, message, hint, key) in that language.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: the title, the words (at least 6 make a good puzzle), and who it is for. Offer, do not demand: a hidden message, a footer such as a name and date line, the paper (A4 or US Letter), whether words may run backwards (harder), and the grid size.

If the user says "no questions", take the defaults: theme chosen from the audience, paper `a4`, directions across, down and diagonal, size picked by the engine, no message. Say which defaults you took.

### 2. Write the YAML

Write `puzzle.yaml` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```yaml
title: Space Words
subtitle: Year 4 Science
words: [planet, orbit, comet, galaxy, gravity, eclipse]
message: Well done astronauts
footer: "Name: ____________    Date: ________"
theme: chalk
```

Use `[a, b, c]` or `- item` lists. Quote any text that holds a colon or starts with a symbol.

### 3. Validate

```bash
node "ENGINE" validate puzzle.yaml
```

Fix every error and run it again. Read the warnings: a word inside another word may appear twice. Validate also builds the puzzle, so it proves every word fits.

- A word longer than the grid: raise `size`, or drop the word.
- Words that do not fit: raise `size`, use fewer words, or allow more `directions`.
- A message that does not fit: shorten it or raise `size`.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render the puzzle page in every theme side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview puzzle.yaml --out puzzle-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render and open

```bash
node "ENGINE" render puzzle.yaml --theme chalk --paper a4 --out puzzle.html
```

Open `puzzle.html`. Page 1 is the puzzle and page 2 is the answer key. To print: margins "None", "Background graphics" on, scale 100%. To print only the puzzle for players, print page 1. `--only puzzle` or `--only key` writes a single page.

For a different grid from the same words, add `--seed 2` (any number or word). The same seed always gives the same grid.

`node "ENGINE" pdf puzzle.html --out puzzle.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser.

## Report back

Tell the user the output path, the grid size, the theme, the paper, and any warnings. Remind them that page 2 is the answer key. Keep it short.

## Troubleshooting

- **A word seems missing.** Accents are dropped in the grid (`accents: keep` keeps them). ñ and ç stay.
- **The message looks easy to spot.** Its letters sit in the first free cells in reading order. That is how this puzzle type works.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **The terminal theme prints dark.** It uses a lot of ink. Offer `gazette` for many copies.

## Related skills

When the job grows past wordsearch-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/wordsearch-md.

- `crossword-md`, when the words have clues for a crossword: `/plugin install crossword-md@artifacts`
- `bingo-md`, when the words make bingo cards: `/plugin install bingo-md@artifacts`
- `worksheet-md`, when the puzzle sits on a class worksheet: `/plugin install worksheet-md@artifacts`
