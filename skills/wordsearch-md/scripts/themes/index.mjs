// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import chalk from './chalk.mjs';
import gazette from './gazette.mjs';
import pop from './pop.mjs';
import soiree from './soiree.mjs';
import terminal from './terminal.mjs';

export const THEMES = Object.fromEntries([gazette, chalk, pop, soiree, terminal].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'gazette';
