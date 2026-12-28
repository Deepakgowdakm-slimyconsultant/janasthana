# Contributing

This repository exists so other people, and other AI, can build on the fight at Janasthana.
Anything that makes the game better, the art more usable or the research more accurate is
welcome. Small pull requests beat large ones.

## Where the value is, in order

1. **Motion.** Every character is a shape drawn per frame, and all 61 reference sheets are stills.
   Walk, draw, release, hurt and death are not covered anywhere. Animation sheets in the same style
   as the pack, or a rig built from the face-plus-headless-body scheme, are the single biggest
   improvement available. See `art/README.md` for the prompt shape and the style constraints.
2. **Sound.** There is none beyond WebAudio blips: no forest ambience, no battle, no theme, no
   Khara. A small set of loops and one-shots would change the feel of the whole thing.
3. **The missing levels.** The game starts at the vanguard. Valmiki gives three scenes before it
   and one after, all of them playable and none of them built: the fourteen advance demons
   (3-19, 3-20), the cave where Lakshmana takes Sita (3-24), and the arrow that flies on to Lanka
   (3-31). `story/scene-list.md` has the beats, the citations and what each level needs.
4. **Khara as a staged fight.** The dossier is explicit that Khara is not a health bar: he breaks
   Rama's bow-grip, destroys the armour, then loses his flag, horses, charioteer, axles and bow
   before the last arrow, and then gets up with a mace and throws a tree (3-28 to 3-30). The
   current build gives him one boss health pool. Staging him properly is the best boss work here.
5. **Tests.** `game/src/engine.js` is pure state plus `step(world, dt, input)` with no DOM, so it
   can be tested headlessly. A test suite over the phase ladder, kill counting, astra cooldowns
   and boss transitions would let balance changes land without fear.
6. **Accessibility.** No reduced-motion mode, no colour-blind-safe palette (the enemies are red
   triangles on a dark field), no keyboard-only path through the astra buttons, and a screen
   reader gets one static label for the canvas. Any of these is a real improvement.
7. **Balance and pacing.** The phase quotas, spawn rates and cooldowns are first guesses. The
   dossier says the text gives fourteen thousand in about seventy-two minutes, with a hundred
   kills a minute being the floor for the feel to be right.
8. **A 3D or isometric port.** The art pack was made for it and the engine is separable from the
   renderer, so a port can reuse the rules as they are.
9. **Mobile polish.** The HUD, the astra buttons and the safe areas on small screens.
10. **Localisation.** English only today, and the story is not English in origin.

## Running it

```bash
# play the built page, straight from disk
open game/index.html

# rebuild after editing src/
node game/build.mjs

# work against the modules with live reload instead
python3 -m http.server 8000     # then open /game/dev.html
```

There is no package.json, no dependency and no install step, on purpose. Node is only needed to
run `build.mjs`; the game itself is plain browser JavaScript.

## How the code is arranged

- `game/src/engine.js` — the rules. Plain state and a `step(world, dt, input)` function. No DOM,
  no canvas, no audio. Exports the phase table, the astras, the world factory and the step.
- `game/src/game.js` — the shell. Canvas sizing, pointer and keyboard input, HUD, drawing, sound.
- `game/shell.html` — the page around the canvas. `build.mjs` inlines the two sources into it.

Keep the rules in the engine. If a change needs to know about pixels, it belongs in `game.js`; if
it changes what the fight does, it belongs in `engine.js`. A port to another renderer should not
have to touch the engine.

## Adding art

1. Read the style constraints and the prompt shape in `art/README.md`. Every sheet shares the
   same mid-grey backdrop, the same lighting and the same material language.
2. Faces are one sheet per character: front, left profile, three-quarter. Bodies are headless,
   cropped at the base of the neck, in front, left, back and right. Never put a head on a body.
3. Generate at 16:9 and export the 2720x1530 master, not a browser rendition.
4. Run the duplicate check before opening a pull request:

   ```bash
   python3 art/tools/dupcheck.py
   ```

   It prints identical files by md5 and near-identical pairs by perceptual signature. Two sheets
   in an earlier generation were copies of other sheets; that is why the check exists.
5. Look at the sheet before you add it. Wrong subject, a head on a body, text, a border or a
   different backdrop all mean regenerate, not include.
6. Name it after the pattern in `art/README.md`, strip metadata, and put it in the right folder.

## Adding story material

Every factual claim about the text needs a sarga and verse, in the vulgate numbering used by
valmikiramayan.net (the Critical Edition prints the same material one sarga earlier; say so if you
cite it). If the text is silent, write that it is silent. Do not fill a gap with a later
retelling without labelling it as one. `story/dossier.md` section 12 shows the form.

## What not to do

- No copyrighted images, scans, film stills or long quotations from in-copyright translations.
  Short quoted verses with citation are fine.
- No likenesses of real people, and nothing that treats the deities or the text as a joke.
- No analytics, trackers or third-party scripts. The page must keep working offline, from disk.
- No build system, framework or dependency that is not doing real work.
- Do not change the licence of existing files.

## Pull requests

Say what changed and why, keep it to one concern, and include a screenshot or a short capture for
anything visual. If it changes the fight, say what it does to difficulty. If it adds a story
claim, give the citation.
