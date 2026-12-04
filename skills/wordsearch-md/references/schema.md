# Puzzle file

One puzzle is one YAML or JSON object. The JSON Schema is in [../schema.json](../schema.json). YAML files may use plain text, quoted text, `[a, b]` lists, `- item` lists, a `|` block, and one level of nesting (`labels`). Nothing else.

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 120 characters | The headline. |
| `words` | yes | list of text | 1 to 60 words, 40 characters each | The words to hide. Each needs 2 or more letters. Spaces and punctuation are dropped in the grid. |
| `subtitle` | no | text | 80 characters | A short line above the title: a class, a club, an event. |
| `instructions` | no | text | 240 characters | The how-to line. Default: an English sentence built from the directions. |
| `size` | no | whole number | 6 to 30 | Grid width and height. Leave it out and the engine picks the smallest square that fits. |
| `directions` | no | list | | Any of `across`, `down`, `diagonal`, `backwards`. Default: across, down, diagonal. |
| `message` | no | text | 80 characters | A hidden message. See below. |
| `seed` | no | number or text | | Repeats the same grid. Change it for another grid. Default: made from the title and words, so a render is always repeatable. |
| `theme` | no | `gazette`, `chalk`, `pop`, `soiree`, `terminal` | | Default `gazette`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left, and words run right to left. |
| `accents` | no | `strip` or `keep` | | `strip` (default) drops accents from Latin and Greek letters. ñ and ç stay. |
| `labels` | no | object | 160 characters each | `words`, `message`, `hint`, `key`: the fixed words on the page, for a language other than English. `hint` may hold `{n}`, the letter count. |
| `footer` | no | text | 120 characters | One line at the foot of both pages, such as `Name: ______  Date: ______`. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## Directions

- `across`: left to right (right to left for right-to-left languages).
- `down`: top to bottom.
- `diagonal`: both diagonals, reading to the right.
- `backwards`: adds the reverse of every other direction you list. It cannot stand alone.

## The grid

- Every word is placed. If the words cannot fit, the engine says so and what to change.
- Fill letters come from the alphabet of your words. Greek words get Greek fill. Spanish words get ñ in the fill only when a word uses ñ.
- A word longer than the grid is an error: raise `size`, or drop the word.
- `validate` warns when a word sits inside another word, because the grid may then hold it twice.

## The hidden message

Spaces and punctuation are dropped. After the words are placed, the message letters take the first free cells in reading order. The puzzle page asks players to cross out every word and read the first N unused letters. The key page shows the cells underlined and the message filled in. A message that does not fit is an error.

## Example

```yaml
title: Space Words
subtitle: Year 4 Science · Unit 3
words: [planet, orbit, comet, galaxy, gravity, eclipse]
message: Well done astronauts
footer: "Name: ____________    Date: ________"
theme: chalk
paper: a4
seed: 7
```
