# The game

A canvas game of the fight at Janasthana. Two source files, no dependencies, no build system
beyond a 60-line Node script that inlines the sources into one page.

```
game/
  index.html     the built page: everything inlined, opens from disk, works offline
  dev.html       the same page loading src/ as modules (needs a local server)
  shell.html     the page template both are built from
  build.mjs      builds index.html and dev.html from shell.html + src/
  src/engine.js  the rules: world state and step(world, dt, input). No DOM, no canvas.
  src/game.js    the shell: canvas, input, HUD, drawing, sound.
```

## Run it

```bash
open index.html            # play the built page
node build.mjs             # rebuild after editing src/
```

For live module loading while developing:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/game/dev.html
```

`dev.html` uses ES modules, so it needs a server; browsers block module imports from `file://`.
`index.html` has no such problem because everything is inlined.

## How a frame works

`createGame(canvas, opts)` in `game.js` owns the canvas, the input listeners and the draw loop.
Each animation frame it calls `step(world, dt, input)` from `engine.js`, then draws the result.
The engine never touches the DOM: it takes a world, a timestep and an input vector, and returns
nothing, mutating the world.

That means the rules can be run headlessly, tested, or reused by a different renderer (a 3D port,
for instance) without change. Keep it that way.

The engine is also deterministic apart from `Math.random` in spawn placement and enemy behaviour,
which is the first thing a test harness would want to seed.

## The fight, as the engine models it

`PHASES` in `engine.js` is the ladder, in Valmiki's order, weakest first:

| Phase | Quota | Spawn rate | Boss |
| --- | --- | --- | --- |
| The vanguard | 1,500 | 22/s | none |
| Khara's horde | 1,500 | 27/s | none |
| Dushana | 1,200 | 31/s | Dushana |
| The twelve captains | 12 | 3.5/s | none |
| Trishira | 1,200 | 35/s | Trishira |
| Khara | 740 | 42/s | Khara |

`TOTAL` is 14,000 and the counter runs against it. The three astras and their cooldowns are in
`POWERS`: Agni 9s, Vayu 14s, Varuna 20s. Rama looses automatically at the nearest rakshasa; the
player moves and chooses the weapon.

Balance is a first pass, not a tuned design. `../CONTRIBUTING.md` says what to change first.

## Debug hooks

`window.janasthana` exposes the game instance, and `game.debug` gives the test hooks used while
building it: `state()`, `god(true)`, `power(i)`, `setAim(x, y)`, `fastForward(seconds)`. Useful
from the console when checking a balance change.
