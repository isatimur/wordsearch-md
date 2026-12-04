# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

### Added

- Agent skill `wordsearch-md` for Claude Code, Cursor, Codex and other agents. The skill asks for the words, writes a YAML file, validates it, shows theme previews and renders the puzzle.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- A seeded puzzle maker: every word is placed, fill letters come from the words' alphabet, an optional hidden message, repeatable output.
- Directions: across, down, diagonal and backwards. Greek, Cyrillic, Arabic and Spanish (with ñ) work.
- Two print pages per puzzle, the puzzle and an answer key, on A4 and US Letter.
- Five themes: `gazette`, `chalk`, `pop`, `soiree` and `terminal`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Seven made-up examples. Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/wordsearch-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/wordsearch-md/releases/tag/v0.1.0
