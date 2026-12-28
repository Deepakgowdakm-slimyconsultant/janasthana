# Where the art came from

All 61 sheets in `art/` are AI-generated images, made for this project in December 2026.

## How they were made

- **Tool:** Google Flow, image generation, on the project owner's own Google account.
- **Model and settings:** Nano Banana 3, aspect 16:9, the quality setting Flow labels 2K, thinking
  level High, one image per generation. The label is misleading: Flow's 2K setting stores a
  2720 x 1530 master behind a 1600 x 900 browser tile. Every file here is the stored master, not
  the tile.
- **Prompting:** one shared opening block fixes the style (photoreal, mid-grey seamless backdrop,
  soft studio key from the upper left, no text, no border, no watermark), then the subject, then
  the shot. Faces and bodies are prompted separately on purpose, so a modeller can rig one head
  onto any body without a generator inventing a face twice.
- **Cost:** the generations were reported at no credit cost at the time.
- **Dates:** 26 to 28 December 2026. Two sheets in an earlier pass turned out to be copies of
  other sheets; they were regenerated, and the current set of 61 is distinct.
  `art/tools/dupcheck.py` is the check that caught it and the check to run before adding anything.

What is human here: the prompts, the style constraints, the selection, the naming and the
rejection of everything that did not fit. What is machine: the pixels.

## What that means for reuse

- The images are generated output from a commercial service. Google's terms for that service
  apply to them, and this project claims no exclusivity over them.
- They are released here under CC BY-SA 4.0 (see `LICENSE-ART`) to the extent this project can
  license them. If you need a clean commercial chain, check Google's current terms yourself.
- No real person's likeness is intended or used. The characters are from the Ramayana.
- The depiction is meant to be respectful: Rama in bark cloth and matted locks as Valmiki has him
  in exile, rakshasas as the text describes them, no gratuitous gore.
- File metadata was stripped when the sheets were placed in this repository.

## The words

`story/dossier.md` is original writing, compiled from the romanised Sanskrit and Desiraju Hanumanta
Rao's English translation at valmikiramayan.net, cross-checked against Ralph T. H. Griffith's
1870-74 translation, with Tulsidas, Kamban and the Richman comparison volume used only for the
section on later retellings. Short verses are quoted with citation for study. The translations
themselves remain the work of their translators and are not relicensed by this repository.

The code in `game/` is original and MIT licensed.
