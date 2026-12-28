#!/usr/bin/env node
/**
 * Builds the playable pages from src/.
 *
 *   node game/build.mjs
 *
 * Writes two files next to this script:
 *   index.html  everything inlined into one file, opens straight from disk
 *   dev.html    loads src/ as ES modules, needs a local server
 *
 * No dependencies, no install step.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(here, p), 'utf8');

// engine.js is pure rules with no imports; drop the export keywords so it can
// sit in the same scope as game.js.
const engine = read('src/engine.js').replace(/^export\s+/gm, '');
// game.js imports the engine; in the bundle they already share a scope.
const game = read('src/game.js')
  .replace(/^import\s[^\n]*\n/m, '')
  .replace(/^export\s+/gm, '');

const boot = [
  "var canvas = document.getElementById('arena-canvas');",
  'var game = createGame(canvas, {});',
  'window.janasthana = game;',
  "document.addEventListener('visibilitychange', function () { if (document.hidden) game.pause(); });"
].join('\n');

const shell = read('shell.html');

// engine.js and game.js are separate modules and reuse a few local names
// (TAU, rand), so each keeps its own scope here and the engine's exports are
// handed to the game's scope by name.
const ENGINE_EXPORTS = [
  'TOTAL', 'PHASES', 'POWERS', 'createWorld', 'startFight',
  'step', 'usePowerUp', 'powerReady', 'phaseLabel'
];
const bundle = [
  '(function () {',
  `var __engine = (function () {\n${engine}\nreturn { ${ENGINE_EXPORTS.join(', ')} };\n})();`,
  `var { ${ENGINE_EXPORTS.join(', ')} } = __engine;`,
  `var __game = (function () {\n${game}\nreturn { createGame };\n})();`,
  'var createGame = __game.createGame;',
  boot,
  '})();',
  ''
].join('\n');
const devScript = `<script type="module">\nimport { createGame } from './src/game.js';\n${boot}\n</script>`;

writeFileSync(join(here, 'index.html'), shell.replace('{{GAME}}', () => `<script>\n${bundle}</script>`));
writeFileSync(join(here, 'dev.html'), shell.replace('{{GAME}}', () => devScript));

console.log('index.html', bundle.length + ' bytes of script inlined');
console.log('dev.html   module loader for src/');
