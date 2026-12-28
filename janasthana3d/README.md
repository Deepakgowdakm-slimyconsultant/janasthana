# Janasthana 3D: the vertical slice

A playable 3D slice of the fight at Janasthana, built with three.js. One scene: Rama on the field,
rakshasas coming in waves, the kill counter, the bow, and one astra (Agni). Third person, made for a
phone in a browser, no build step.

**Play it:** https://deepakgowdakm-slimyconsultant.github.io/janasthana/janasthana3d/

The 2D game in `../game/` is untouched and still its own thing.

## What is in the scene

- **Rama**, built from primitives: bark-cloth dhoti and sash, matted locks, leather bracer, quiver
  on the back, and a gold-banded bow in the left hand. He fires by himself at the nearest rakshasa
  within 26 m; you move.
- **Rakshasas**: dark red skin, iron chest and shoulders, ragged kilt, a spiked mace, ember eyes.
  They walk in from the arc in front of you, swing when they reach you, and fall when an arrow
  takes them.
- **The field**: ash and dirt ground, broken chariot wheels, half-buried shields, arrows standing
  in the ground, torn banners, saala trees at the edge.
- **The astra**: AGNI, a ring of fire that kills everything it reaches, on a 22-second cooldown.
- Four waves of 6, 10, 16 and 24, then endless waves of 24.

## How the reference art is used

The 61 sheets are photoreal studio renders on a grey backdrop, so they are not drop-in textures.
They are used as source material instead:

- `art/environments/dandakaranya-forest.jpg` is the 360 backdrop: it is wrapped around the field
  on a cylinder behind the fog, so the arena sits inside the forest.
- `art/environments/janasthana-battlefield.jpg` is the title screen full-bleed, and a masked,
  blurred crop of its ash and splintered wood is laid into the ground material so the field's tone
  comes from the sheet itself.
- The character, prop and style sheets set the palette and the proportions: skin, bark cloth,
  iron, gold, ember red. The hexes in `PAL` in `index.html` are sampled from the sheets.

## Controls

- **Phone:** touch anywhere in the left of the screen and a stick appears under your thumb; drag to
  move. Firing is automatic. Tap AGNI bottom-right for the astra.
- **Desktop:** WASD or arrows to move, Space or J for the astra, P to pause.

## Run it locally

```bash
python3 -m http.server 8000     # from the repository root
# then open http://localhost:8000/janasthana3d/
```

It needs to be served over http, not opened from the filesystem, because it loads the two art
sheets from `../art/`.

## What this slice is not

It is not the whole game: no Khara, Dushana, Trishira or the twelve captains, no chariot, no Sita
and Lakshmana in the cave, no sound, no persistence. The 2D game in `../game/` still carries the
six phases and the run to 14,000.
