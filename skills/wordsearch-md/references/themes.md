# Themes

Each theme has its own type, layout and colour. List them with `node "ENGINE" themes`.

| Theme | Look | Good for |
| --- | --- | --- |
| `gazette` | A newspaper puzzle page: heavy rules, a Didone headline, a hairline grid, small caps. Black ink, one red for the message. | Newsletters, clubs, adults, anything printed in black and white. Cheapest on ink. |
| `chalk` | A school handout: a slate title board and puzzle board in wooden frames, chalk letters, a handwritten word list with tick boxes. | Classrooms, vocabulary lists, teachers. |
| `pop` | A bold activity sheet: sunny yellow page, sticker title, chunky tiles with coloured letters, pill-shaped words. | Kids, birthdays, holiday clubs. |
| `soiree` | Fine stationery: italic Garamond, a double gold frame, blush and sage, centred words. | Baby showers, weddings, garden parties. |
| `terminal` | A retro screen: phosphor-green monospace on near black, a bracketed board, a checklist, inverse-video answers. | Programmers, tech teams, fun. Uses a lot of ink: warn the user before they print many copies. |

## Pick a theme

- The user named one: use it.
- A school or a lesson: `chalk`. Young children: `pop`.
- A party or a gift: `soiree`.
- A newsletter or a plain printout: `gazette`.
- Not sure: render the preview with every theme and let the user choose.

## Notes

- Right-to-left pages (Arabic, Hebrew, Persian, Urdu) swap the theme's type for a script font and drop letter spacing, so letters join. Colours and layout stay.
- Themes load Google Fonts. Offline, they fall back to local fonts.
