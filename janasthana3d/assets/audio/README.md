# Audio assets

The sound bed is synthesised in the browser (`audioStart()` in `index.html`): wind,
leaf rustle, breath, bow creak and the release snap. Nothing here is needed for it.

`rama.wav` is the one file expected from outside:

- **What**: one short line in Rama's voice, a single calm invocation or a short
  Sanskrit phrase. One to two seconds. Low, unhurried, spoken not shouted.
- **Format**: WAV, 44.1 kHz, mono or stereo, peak below -3 dBFS, trimmed so it
  starts on the syllable (no silence at the head).
- **Where**: this folder, exactly `janasthana3d/assets/audio/rama.wav`.
- **What happens then**: the page fetches it on audio start, decodes it, and plays
  it 60 ms after every bow release, under the snap. If the file is missing the
  page carries on silently, so a placeholder is never needed.

The clip pipeline mixes the same file into the rendered audio track when it is
present.
