# Janasthana

Rama alone, on foot, against fourteen thousand rakshasas. A small playable game of the fight at
Janasthana from the Valmiki Ramayana, Aranya Kanda 27-31, with the reference art and the source
research that go with it.

**Play it:** https://deepakgowdakm-slimyconsultant.github.io/janasthana/ &mdash; or open
`game/index.html` from a clone. Nothing to install, no build step, no account, no network.

![The game running: the vanguard phase, Rama on the field, the three astras at the bottom](docs/screenshot.png)

## The fight this is based on

Shurpanakha comes to the hermitage, is mutilated, and runs to her cousin Khara, who holds the
rakshasa garrison at Janasthana. Khara sends fourteen demons, then his commander Dushana with the
whole fourteen thousand, then goes himself. Rama fights all of it alone and on foot; Lakshmana is
deliberately kept off the field, guarding Sita in a mountain cave. Valmiki gives the whole thing
about seventy-two minutes, and one arrow per demon, in the hundreds and the thousands. Khara dies
last, and the arrow that kills him flies on to Ravana's court in Lanka.

The dossier in `story/` is the full account, with a verse citation on every claim.

## What is in the repository

| Path | What it is |
| --- | --- |
| `game/` | The playable game: a self-contained `index.html`, its two source files, and the build script. |
| `art/` | The reference pack: 61 sheets at 2720x1530, organised by character, prop and environment, plus an index PDF. |
| `story/dossier.md` | The source research: every combatant, weapon, speech and number in Aranya Kanda 17-31. |
| `story/scene-list.md` | The story beats mapped to levels, so it is obvious what to build next. |
| `CONTRIBUTING.md` | How to run it, what needs improving, and how to add art or a level. |
| `ART-PROVENANCE.md` | Where the images came from and what that means for reuse. |

## The game

One canvas, two files, no dependencies.

- **Phone:** drag anywhere on the field to move. Tap I, II, III for the astras.
- **Laptop:** WASD or arrows to move, mouse to aim, 1 2 3 for the astras, P to pause.
- The bow looses at the nearest rakshasa by itself. You move, and you choose the weapon.
- Three astras on cooldown: Agni burns a ring around Rama, Vayu sends a cyclone, Varuna shatters
  the field.

The fight is six phases in the order Valmiki gives, weakest first: the vanguard, Khara's horde,
Dushana, the twelve captains, Trishira, and Khara last. The counter runs to 14,000.

`game/src/engine.js` is the whole ruleset as plain state plus `step(world, dt, input)`, with no
DOM and no canvas. `game/src/game.js` is the shell: input, HUD, drawing, sound. That split is on
purpose: the engine can be tested and ported without touching a pixel.

Build after editing the sources:

```bash
node game/build.mjs      # writes game/index.html and game/dev.html
```

For live module loading instead of the inlined build, serve the folder
(`python3 -m http.server`) and open `game/dev.html`.

## The art pack

61 sheets, 2720 x 1530 each, made for a realistic 3D adaptation:

- **7 characters** (Rama, Lakshmana, Sita, Khara, Dushana, Trishira, a rakshasa soldier): one face
  sheet in front, left profile and three-quarter view, then four bodies (front, left, back, right)
  with the head cropped out at the base of the neck. One head rigs onto every body, and no
  generator has to invent a face twice.
- **8 props:** arrow types, the astras, Agastya's bow, Khara's mace and chariot, quiver and arrows,
  rakshasa armour, the saala tree.
- **3 environments:** the Dandakaranya forest, the mountain cave, the Janasthana battlefield.
- **1 style frame:** material spheres, palette and lighting studies, the anchor for anything new.

`art/index/janasthana-reference-index.pdf` is the whole set as a catalogue, with every sheet
named and placed. `art/README.md` has the naming rules, the style constraints and the prompt
shape to reuse.

The set is also kept as a private working gallery by the maintainer; this repository is the
public copy, and the catalogue PDF above is generated from the same files.

## The story material

`story/dossier.md` is a sourced account of Aranya Kanda 17-31: the trigger, the embassies, the
order of march, every named rakshasa, every weapon Rama uses and why, what Lakshmana and Sita
actually do, what both sides say, the numbers, the aftermath, and where later retellings diverge.
Every claim is cited to a sarga and verse, cross-checked against two translations, with the
disagreements left visible instead of smoothed over.

`story/scene-list.md` turns that into levels.

## Status, honestly

Playable and complete as a loop, but it is a first build, not a finished game:

- No animation. Every character is a shape drawn per frame; the reference art is stills.
- 2D canvas, not 3D. The art pack is aimed at a 3D build that does not exist yet.
- Sound is synthesised blips, no music, no ambience.
- No tests, no CI, no save, no difficulty settings.
- Balance is untuned: the phases, rates and cooldowns are first guesses.
- No localisation; English only.

`CONTRIBUTING.md` ranks what would improve it most.

## Licence

- Code (`game/`): MIT, see `LICENSE`.
- Original artwork (`art/`) and original text (`story/`, documentation): CC BY-SA 4.0, see
  `LICENSE-ART`.
- Quoted translations stay with their translators. The dossier quotes Rao and Griffith for study
  and citation, not for relicensing; see `ART-PROVENANCE.md`.

## Sources and credit

- The text: Valmiki, Aranya Kanda. Romanised Sanskrit and the English translation of Desiraju
  Hanumanta Rao at valmikiramayan.net, cross-checked against Ralph T. H. Griffith (1870-74).
- The art: generated with Google Flow (Nano Banana 3) in December 2026 on the project owner's own
  account, from prompts written for this project. Details in `ART-PROVENANCE.md`.
