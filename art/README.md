# The reference pack

61 sheets, 2720 x 1530 each, made for a realistic 3D adaptation of Aranya Kanda 27-31: the
characters, the weapons, and the three places the story happens.

The set is built so that one head fits every body. Each character has a **face sheet** in front,
left profile and three-quarter view, then four **headless bodies** in front, left, back and right,
cropped at the base of the neck. A modeller rigs one head onto any body, and no generator has to
invent a face twice. Nothing in a body sheet has a head on it, by design.

Everything here is AI-generated; see `../ART-PROVENANCE.md` for the tool, the settings and what
that means for reuse.

## Layout

```
art/
  characters/<name>/<name>-face-front.jpg      face sheets: front, side, three-quarter
                    <name>-body-front.jpg      bodies: front, left, back, right, headless
  props/                                       weapons and war gear
  environments/                                the three places
  style/                                       the style frame
  index/janasthana-reference-index.pdf         the whole set as a catalogue
  tools/dupcheck.py                            duplicate check
```

## Naming

- Faces: `<name>-face-<front|side|threequarter>.jpg`
- Bodies: `<name>-body-<front|left|back|right>.jpg` (always headless)
- Props and places: `<thing>.jpg`, lowercase, hyphens, no spaces.
- New characters get their own folder under `characters/`; new props and places go in `props/` and
  `environments/`.

## The catalogue

### Characters

Seven characters, 49 sheets. The same seven views each.

**Rama** (`characters/rama/`)

| File | What it shows |
| --- | --- |
| `characters/rama/rama-face-front.jpg` | Rama: head and shoulders, front, neutral, looking straight at the camera |
| `characters/rama/rama-face-side.jpg` | Rama: head and shoulders, left profile |
| `characters/rama/rama-face-threequarter.jpg` | Rama: head and shoulders, three-quarter turn |
| `characters/rama/rama-body-front.jpg` | Rama: full body, headless, cropped at the base of the neck, front |
| `characters/rama/rama-body-left.jpg` | Rama: full body, headless, left profile |
| `characters/rama/rama-body-back.jpg` | Rama: full body, headless, back |
| `characters/rama/rama-body-right.jpg` | Rama: full body, headless, right profile |

**Lakshmana** (`characters/lakshmana/`)

| File | What it shows |
| --- | --- |
| `characters/lakshmana/lakshmana-face-front.jpg` | Lakshmana: head and shoulders, front, neutral, looking straight at the camera |
| `characters/lakshmana/lakshmana-face-side.jpg` | Lakshmana: head and shoulders, left profile |
| `characters/lakshmana/lakshmana-face-threequarter.jpg` | Lakshmana: head and shoulders, three-quarter turn |
| `characters/lakshmana/lakshmana-body-front.jpg` | Lakshmana: full body, headless, cropped at the base of the neck, front |
| `characters/lakshmana/lakshmana-body-left.jpg` | Lakshmana: full body, headless, left profile |
| `characters/lakshmana/lakshmana-body-back.jpg` | Lakshmana: full body, headless, back |
| `characters/lakshmana/lakshmana-body-right.jpg` | Lakshmana: full body, headless, right profile |

**Sita** (`characters/sita/`)

| File | What it shows |
| --- | --- |
| `characters/sita/sita-face-front.jpg` | Sita: head and shoulders, front, neutral, looking straight at the camera |
| `characters/sita/sita-face-side.jpg` | Sita: head and shoulders, left profile |
| `characters/sita/sita-face-threequarter.jpg` | Sita: head and shoulders, three-quarter turn |
| `characters/sita/sita-body-front.jpg` | Sita: full body, headless, cropped at the base of the neck, front |
| `characters/sita/sita-body-left.jpg` | Sita: full body, headless, left profile |
| `characters/sita/sita-body-back.jpg` | Sita: full body, headless, back |
| `characters/sita/sita-body-right.jpg` | Sita: full body, headless, right profile |

**Khara** (`characters/khara/`)

| File | What it shows |
| --- | --- |
| `characters/khara/khara-face-front.jpg` | Khara: head and shoulders, front, neutral, looking straight at the camera |
| `characters/khara/khara-face-side.jpg` | Khara: head and shoulders, left profile |
| `characters/khara/khara-face-threequarter.jpg` | Khara: head and shoulders, three-quarter turn |
| `characters/khara/khara-body-front.jpg` | Khara: full body, headless, cropped at the base of the neck, front |
| `characters/khara/khara-body-left.jpg` | Khara: full body, headless, left profile |
| `characters/khara/khara-body-back.jpg` | Khara: full body, headless, back |
| `characters/khara/khara-body-right.jpg` | Khara: full body, headless, right profile |

**Dushana** (`characters/dushana/`)

| File | What it shows |
| --- | --- |
| `characters/dushana/dushana-face-front.jpg` | Dushana: head and shoulders, front, neutral, looking straight at the camera |
| `characters/dushana/dushana-face-side.jpg` | Dushana: head and shoulders, left profile |
| `characters/dushana/dushana-face-threequarter.jpg` | Dushana: head and shoulders, three-quarter turn |
| `characters/dushana/dushana-body-front.jpg` | Dushana: full body, headless, cropped at the base of the neck, front |
| `characters/dushana/dushana-body-left.jpg` | Dushana: full body, headless, left profile |
| `characters/dushana/dushana-body-back.jpg` | Dushana: full body, headless, back |
| `characters/dushana/dushana-body-right.jpg` | Dushana: full body, headless, right profile |

**Trishira** (`characters/trishira/`)

| File | What it shows |
| --- | --- |
| `characters/trishira/trishira-face-front.jpg` | Trishira: head and shoulders, front, neutral, looking straight at the camera |
| `characters/trishira/trishira-face-side.jpg` | Trishira: head and shoulders, left profile |
| `characters/trishira/trishira-face-threequarter.jpg` | Trishira: head and shoulders, three-quarter turn |
| `characters/trishira/trishira-body-front.jpg` | Trishira: full body, headless, cropped at the base of the neck, front |
| `characters/trishira/trishira-body-left.jpg` | Trishira: full body, headless, left profile |
| `characters/trishira/trishira-body-back.jpg` | Trishira: full body, headless, back |
| `characters/trishira/trishira-body-right.jpg` | Trishira: full body, headless, right profile |

**Rakshasa soldier** (`characters/rakshasa-soldier/`)

| File | What it shows |
| --- | --- |
| `characters/rakshasa-soldier/rakshasa-soldier-face-front.jpg` | Rakshasa soldier: head and shoulders, front, neutral, looking straight at the camera |
| `characters/rakshasa-soldier/rakshasa-soldier-face-side.jpg` | Rakshasa soldier: head and shoulders, left profile |
| `characters/rakshasa-soldier/rakshasa-soldier-face-threequarter.jpg` | Rakshasa soldier: head and shoulders, three-quarter turn |
| `characters/rakshasa-soldier/rakshasa-soldier-body-front.jpg` | Rakshasa soldier: full body, headless, cropped at the base of the neck, front |
| `characters/rakshasa-soldier/rakshasa-soldier-body-left.jpg` | Rakshasa soldier: full body, headless, left profile |
| `characters/rakshasa-soldier/rakshasa-soldier-body-back.jpg` | Rakshasa soldier: full body, headless, back |
| `characters/rakshasa-soldier/rakshasa-soldier-body-right.jpg` | Rakshasa soldier: full body, headless, right profile |

### Props

Eight sheets.

| File | What it shows |
| --- | --- |
| `props/arrow-types.jpg` | The arrow types Valmiki names, laid out as a set |
| `props/astras.jpg` | The four astras as divine weapons |
| `props/divine-bow.jpg` | Agastya's bow, the one Rama strings in the last phase |
| `props/khara-chariot.jpg` | Khara's war chariot, gold, roofed like a ridge, flags and bells |
| `props/khara-mace.jpg` | Khara's iron mace, the one Rama smashes in mid-air |
| `props/quiver-and-arrows.jpg` | Quiver and arrows |
| `props/rakshasa-armour.jpg` | Rakshasa armour and ornament |
| `props/saala-tree.jpg` | The saala tree, torn up whole and thrown |

### Environments

Three sheets.

| File | What it shows |
| --- | --- |
| `environments/dandakaranya-forest.jpg` | The Dandakaranya forest interior, night |
| `environments/mountain-cave.jpg` | The mountain cave where Lakshmana takes Sita |
| `environments/janasthana-battlefield.jpg` | The Janasthana battlefield after the slaughter |

### Style

One sheet.

| File | What it shows |
| --- | --- |
| `style/style-frame.jpg` | Material spheres, palette strip and three lighting studies: the anchor for anything new |

## The index

`index/janasthana-reference-index.pdf` is the same set as a catalogue: every sheet, in order, with
its name and what it is for. Regenerate it if you add sheets, so the catalogue never drifts from
the folder.

## Style constraints

Five things every sheet in this pack shares. Check all five before a new sheet goes in:

1. **Backdrop.** Neutral mid-grey seamless studio backdrop, no horizon, no scenery, no props
   except the ones the sheet is about.
2. **Light.** Even softbox key from the upper left, soft fill, a gentle contact shadow. Nothing
   dramatic, nothing coloured.
3. **Materials.** Physically based, photoreal: bark-cloth weave visible, leather grain, worn iron,
   skin with subsurface scattering. Unreal-Engine-5 quality is the target look.
4. **Framing.** 16:9, subject centred, whole subject in frame, no crop through a limb. Face sheets
   are head and shoulders; body sheets are full body and headless.
5. **Nothing added.** No text, no labels, no border, no collage, no arrows, no watermark of ours.
   Flow's own watermark in the corner is the only mark on the image.

Two content rules that come from the text, not from taste:

- **Rama is in exile.** Bark cloth and matted locks, no crown, no palace silks (Valmiki, Aranya
  Kanda). Gold is for divine weapons and rakshasa ornament, not for him.
- **Rakshasas are as the text describes them**: large, dark, fanged, ornamented. Not comic, not
  gory.

## The prompt shape

Every sheet in this pack was generated from the same three-part prompt: a shared opening block
that fixes the look, a subject line, and a shot line. The opening block used for the set began:

> Photorealistic 3D game asset reference for a realistic adaptation of Valmiki's Aranya Kanda.
> Neutral mid-grey seamless studio backdrop, even softbox lighting, no props except those named,
> sharp focus, physically based materials, subsurface skin shading, Unreal Engine 5 quality.

Then the subject, then the shot. Two examples in that form, one face and one prop:

```
<opening block> A young man of dark complexion, long-armed and lean-muscled, in coarse
ochre-brown bark cloth wrapped as a dhoti with a second strip across the chest, matted locks
tied back, a leather bracer on the left forearm, no jewellery, calm and steady. Head and
shoulders, front view, neutral expression, looking straight at the camera, centred, 16:9.
```

```
<opening block> A great bow of dark wood and gold, unstrung and leaning upright, the limbs
inlaid with fine gold wire in a wave pattern, the grip bound in worn leather. Full object in
frame, three-quarter view, centred on the grey backdrop, 16:9.
```

Settings that produced the masters: 16:9, the quality setting Flow labels 2K (it stores a
2720 x 1530 master behind a 1600 x 900 tile), thinking level High, one image per generation.
Always export the stored master, not the browser tile.

## Adding a sheet

1. Write the prompt in the three-part form above.
2. Generate, then export the 2720 x 1530 master.
3. Look at it. Right subject, right backdrop, no head on a body sheet, no text or border.
4. Run the duplicate check:

   ```bash
   python3 art/tools/dupcheck.py
   ```

   It prints identical files by md5 and near-identical pairs by perceptual signature. Two sheets
   in this pack's history were copies of other sheets; the check is why that was caught.
5. Strip metadata, name it after the convention, drop it in the right folder, and add a row to the
   catalogue above.
