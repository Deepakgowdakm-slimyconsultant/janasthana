# janasthana3d: build handover

Everything needed to open this repo cold and keep going in an hour rather than a day.
Written 29 December 2026, at commit `a511275`.

---

## 1. What this is

A 3D vertical slice of the fight at Janasthana, built with three.js, for a desktop browser.
It is one self-contained HTML file with no build step and no bundler.

- **Repo**: `github.com/Deepakgowdakm-slimyconsultant/janasthana`
- **Branch**: `main`, pushed to GitHub Pages
- **Live**: `https://deepakgowdakm-slimyconsultant.github.io/janasthana/janasthana3d/`
- **Hero shot (the one used for stills and the orbit clip)**: same URL with `#hero`
- **The old 2D game** lives in `game/` and must not be touched.

Pushing needs the vault token; the pattern that works is at the end of this file.

---

## 2. Where things are

```
janasthana3d/
  index.html                  the whole engine: 3.4k lines, one <script type="module">
  clip.js                     frame renderer for the orbit clip (puppeteer)
  README.md                   the older feature description
  assets/char/                Quaternius CC0 body + hair, glTF + textures (3 MB)
  assets/audio/rama.wav       Rama's voice line, played under the release
  assets/audio/README.md      what that file must be
docs/
  character-pipeline.md       the Mixamo + Hugging Face plan (the next big step)
  build-handover.md           this file
```

Scratch scripts used for testing live **outside** the repo in `/workspace/janasthana3d/`
(`quick.js`, `playtest.js`, `fill2.js`, `reltest.js`, `voicetest.js`). They are not
committed and may not survive a sandbox rebuild. Each is small and easy to rewrite from
the patterns in section 8.

---

## 3. index.html: the shape of it

One module script. Import map pins three.js 0.168 from unpkg (`three` and `three/addons/`).
No local three.js copy.

Read it in this order:

| Area | Function | Rough line |
| --- | --- | --- |
| Palette constants | `PAL` | 484 |
| Gameplay tuning | `RAMA_SPEED`, `FIRE_INTERVAL`, `ARROW_SPEED`, `WAVE_COUNTS` | 510-523 |
| Hero shot entry | `hero()` | 585 |
| Orbit camera | `heroOrbit(angle, t)` | 663 |
| Cel look | `celify()`, `applyCelLook()` | 695, 727 |
| Deterministic frame | `renderOnce(angle, t)` | 766 |
| Audio | `audioStart()`, `audioRelease()`, `audioUpdate()` | 782-940 |
| Scene build | `initScene()` | 1133 |
| Debris and foliage | `buildDebris()` | 1385 |
| Rama (primitives, legacy) | `buildRama()` | 1763 |
| Enemies | `buildEnemyPool()` | 2074 |
| Game loop | `animate()`, `updatePlaying()` | 2723, 2777 |
| IK | `aimBone()`, `ikArm()` | 3081, 3102 |
| Archer posing | `poseArcher(draw)` | 3123 |
| Character swap-in | `useRamaModel()` | 3192 |
| Loading | `loadRamaModel()`, `loadHair()` | 3313, 3283 |

The public surface is `window.__j3d` (defined near line 800):

```
__j3d.ready              true after the first frame
__j3d.start()            leave the title screen and start the match
__j3d.hero()             jump to the fixed hero tableau
__j3d.heroOrbit(a, t)    move the orbit camera, a in radians, t in seconds
__j3d.renderOnce(a, t)   render exactly one frame at that camera and clock
__j3d.captureMode()      shadows off, half-res bloom, pixelRatio 1
__j3d.audio()            start the WebAudio bed (needs a user gesture in a real browser)
__j3d.state()            mode, kills, hp, enemies, wave, fps, audio, voice, releases
```

---

## 4. Two modes, one scene

- **Title and play** (default URL). `mode` is `title` -> `playing` -> `gameover`.
  `beginPlay()` resets the match, starts the audio bed, swaps in the real Rama model and
  starts wave 1. `updatePlaying(dt)` does movement, enemy updates, auto-fire and the
  camera follow.
- **Hero** (`#hero`). On the first frame, `location.hash` triggers `hero()`, which hides
  the HUD, puts the camera on the tableau, shows ten rakshasas in a ring and sets
  `mode = 'hero'`. From then on `animate()` drives `poseArcher()` with a clock and the
  same scene renders as a cinematic.

Both modes share the same scene graph, lights, forest and post chain. The hero shot is not
a separate scene; it is the same world with the camera parked and the HUD hidden.

### The play camera
`updatePlaying()` sets `camDesired` (about 4.3 m behind, 2.25 m up) and `tmpVecA`
(a look target slightly ahead of Rama), then lerps both. If the framing feels off, those
two vectors are the only thing to change.

---

## 5. The character

### Assets
`assets/char/Superhero_Male_FullBody.gltf` (Quaternius, CC0, 65-joint UE-style skeleton,
textures cut to 512) and `Hair_Long.gltf` from the same pack. Loaded by `loadRamaModel()`.

Hair is rebound to the body skeleton by hand: `hairMesh.skeleton = bodyMesh.skeleton` then
`hairMesh.bind(bodyMesh.skeleton, bodyMesh.bindMatrix)`, with the material replaced by a
dark toon. That is in `loadHair()`.

### Swapping the model in
`useRamaModel()` hides the primitive `ramaGroup`, shows the GLTF, runs `celify()` on it,
builds the outfit, and parents `heroRig` (the bow, string and arrow) to `ramaModel`.
It is called from `hero()` and from `beginPlay()`.

**Outfit** (built once, cached on `ramaModel.userData.clothes`):
- pleated dhoti: a 64-segment cylinder whose vertices are pushed in and out by
  `sin(theta * 9)` with the pleat depth growing toward the hem
- a hem torus, a darker under-cloth, a belt torus and a gold buckle
- a sash: `TubeGeometry` along a `CatmullRomCurve3` from shoulder to hip
- a sash tail: a small plane at the hip, sharing the cloth material so it swings

**Cloth motion** is a vertex-shader injection on the cloth material (`onBeforeCompile`),
pushing vertices by `sin(uTime ...)` scaled by how far below the waist they are. It shares
`windUniforms`, so the same clock drives the trees, the leaves and the cloth.

### Posing
`poseArcher(draw)` is the whole animation, and it is procedural, not keyframed:

- `draw` is 0 to 1. The 3.2 s cycle is: draw 0 to 1.4 s, hold to 1.85, release at 1.85,
  recoil to 2.7, reset by 3.2. `cyc = heroClock % 3.2` gives the phase.
- Both arms are solved with two-bone IK (`ikArm(upper, lower, hand, targetWorld, poleWorld)`),
  which aims each bone at a world-space target and picks the bend plane from a pole vector.
- **Bow arm is the right arm** (`upperarm_r` / `hand_r`) because the Quaternius rig has `_l`
  on the character's own left. Target is out and slightly forward; the pole keeps the elbow low.
- **Draw arm is the left** (`upperarm_l` / `hand_l`). Its target travels from out front at
  `draw = 0` back to the jaw at `draw = 1`, then springs out and up on release so the hand
  never passes through the chest.
- Head turns `rotateY(0.55)`, neck `0.22`, spine twists into the shot, and a small
  `sin()` on `spine_02` gives breathing.
- The bow (`heroRig`) is a child of `ramaModel`, positioned at `hand_r` each frame with
  `rotation.y = PI/2`. The string is rebuilt every frame as a 12-point curve from the top
  nock to the bottom nock, pulled to the drawing hand's position. The arrow slides back with
  the draw and flies forward after the release, then hides.

If you change the pose, change the world-space targets in `poseArcher()`; nothing else
depends on the numbers.

---

## 6. The forest

All of it is procedural, no textures except one generated leaf-cluster canvas.

- **Wind**: `windUniforms` is an array of `{value}` uniforms. Every material that should
  move patches its vertex shader in `onBeforeCompile` and pushes its `uTime` into the array.
  `animate()` writes the clock into all of them once per frame. Add a new swaying material
  by copying that pattern; nothing else needs wiring.
- **Trees**: 190 instanced trunks in three depth bands, with instanced crowns.
- **Foliage masses**: four `InstancedMesh` layers sharing `folMat` (canopy overhead,
  mid-ground, undergrowth, and a fine detail layer near the floor). `folMat` uses a
  canvas leaf-cluster texture with `alphaTest 0.55`, `DoubleSide`, `flatShading`, per-instance
  colour from `setColorAt`, and the wind patch. The blobs are icospheres with jittered
  vertices so the silhouette is ragged.
- **Drifting leaves**: `leafSystem`, 320 points with a leaf sprite, drifting down and
  resetting at the floor in `animate()`.
- **Light shafts**: 14 additive billboards, each turned to face the camera in `heroOrbit()`.
- **Mist**: 26 ground billboards.
- **Ground**: a 150x150 plane with 64x64 segments and per-vertex relief that fades to flat
  beyond 18 m, plus a generated dirt texture.
- **Atmosphere**: `FogExp2(0x2f4446, 0.017)` and a vertical teal canvas gradient as the sky.
- **Lights**: warm key with shadows from the left, cool rim from behind, hemisphere, a low
  ambient, a warm rim and a cool fill from the camera side. Values are near line 1175-1200.

### The look
`applyCelLook()` sets toon materials with a 3-band ramp texture, inverted-hull ink outlines
(`BackSide`, scale 1.055-1.075), and a grade `ShaderPass` (line ~1266) doing split toning,
posterisation, saturation, exposure, vignette, grain and chroma fringe. Tune the look in
that one shader.

---

## 7. Audio

All synthesised in WebAudio; the only file is Rama's voice.

- `audioStart()` builds the bed: brown-noise wind through a low-pass with a slow gust LFO,
  band-passed noise for leaf rustle with its own shimmer, a very low breath layer, and a
  strained sawtooth for the bow creak. It also fetches `assets/audio/rama.wav` and decodes it.
- `audioUpdate(cyc, draw)` runs every frame in hero mode: the creak gain and pitch follow the
  draw, and it fires `audioRelease()` when the cycle crosses 1.85 s.
- `audioRelease()` is the string snap (noise burst) plus a low thump, and it also plays the
  voice line. The line is 3.6 s and the cycle is 3.2 s, so it speaks on **every third** release.
- Play mode calls `audioStart()` from `beginPlay()`, `audioRelease()` from `fireArrowAt()`, and
  drives the creak directly in `updatePlaying()`.

Browsers require a gesture: the page starts audio on the first pointerdown or keydown.

---

## 8. Rendering a clip

The clip is a frame sequence rendered headlessly, then encoded. `janasthana3d/clip.js` is the
committed version; it takes `W`, `H`, `TOTAL`, `DUR` from the environment and a start and count
from argv, so a long render can be done in chunks.

```
cd /workspace/repo && python3 -m http.server 8123 --bind 127.0.0.1 &
cd /workspace/janasthana3d
W=832 H=468 TOTAL=80 DUR=10 node clip.js 0 28      # frames 0-27
```

Then encode, with the audio track muxed in:

```
ffmpeg -y -framerate 8 -i clip/f%04d.jpg -i clip_audio.wav \
  -vf "scale=1440:810:flags=lanczos,minterpolate=fps=24:mi_mode=blend" \
  -c:v libx264 -pix_fmt yuv420p -crf 20 -c:a aac -b:a 160k -shortest \
  -movflags +faststart out.mp4
```

Rules that cost time to rediscover:

1. **`canvas.toDataURL()` must run in the same `page.evaluate` as `renderOnce()`.** A separate
   evaluate returns a blank canvas (about 3.8 KB of JPEG).
2. **Chunks, not one long run.** A headless render dies around 100 s. Render 28 frames per call
   and backfill any gaps afterwards by checking which `clip/fNNNN.jpg` files are missing.
3. **Speed**: about 3.7-5 s a frame at 832x468 or 960x540 with swiftshader, because of the
   foliage alpha. Plan the frame count around that.
4. **Audio** for the clip is synthesised offline with numpy (wind, leaves, creak, release) and
   the voice WAV mixed in, then muxed. The script is short; rewrite it from section 7 if lost.
5. Puppeteer needs `executablePath: '/usr/bin/google-chrome'` and the flags
   `--use-angle=swiftshader --enable-unsafe-swiftshader --no-sandbox`.

---

## 9. Known faults

Ordered by how much they matter.

1. **The character is the weak layer.** Skin is a flat red-orange mass with almost no form
   under the key light, and it goes near-black when the camera comes round the back. The mesh
   is 65-joint low-poly with a 512px texture; this cannot be fixed by shading. It needs the
   pipeline in `docs/character-pipeline.md`. See `useRamaModel()` and `celify()`.
2. **The rakshasas read as segmented figures** at any distance. They are primitives assembled
   in `buildEnemyPool()` with materials from `setEnemyMaterials()`. Same root cause.
3. **Near foliage is coarse** where the leaf clusters are closest to the lens. The detail layer
   in `buildDebris()` (search for `detailIM`) is the place to work; smaller blobs and more of
   them costs frame rate linearly.
4. **Frame edges are still dark in play mode**, even after lowering the vignette to `0.19` in
   the grade shader. The play camera sees more unlit ground than the hero camera does.
5. **The wave banner overlaps the character** at 1280x720 (`showWaveBanner()` and its CSS).
6. **Enemies arrive in a line.** `spawnOneEnemy()` picks an angle within +-0.31 rad of straight
   ahead and a distance of 11-18 m, which clusters them at similar depth.
7. **The voice line speaks on every third shot** because it is 3.6 s against a 3.2 s cycle.
   If a shorter take arrives, change the modulo in `audioRelease()`.
8. **Play mode is only lightly tested.** Headless software rendering runs at 1-5 fps, so pacing
   and feel have not really been checked by a human. The frame-rate clamp in `animate()`
   (`Math.min(0.05, dt)`) makes the game run slow rather than fast when the renderer struggles.

---

## 10. The next step, once the accounts question is answered

The only thing left that matters is the character. `docs/character-pipeline.md` is the plan.

**If yes:**
1. Get the Adobe account signed in once (Mixamo goes through Adobe ID) and a Hugging Face read
   token. Both free.
2. Generate the mesh from `art/characters/rama/rama-body-front.jpg` in `microsoft/TRELLIS.2`,
   one image per run, side and three-quarter as separate runs to compare.
3. Decimate the GLB, auto-rig it in Mixamo, pull one bow clip, retarget with
   `SkeletonUtils.retargetClip` (Mixamo bones are `mixamorig:*`, ours are UE-style, so it needs
   a name map).
4. Put the retargeted clip on the model in `useRamaModel()` and retire the IK in `poseArcher()`,
   keeping the procedural bow, string and arrow, which hang off `hand_r`.
5. Then the rakshasas get the same treatment.

**If no:** the build stands as it is. Further passes on the forest and the play mode are
polish, not progress.

---

## 11. Practical notes

- Serve the repo over HTTP for any test: `python3 -m http.server 8123 --bind 127.0.0.1` from
  `/workspace/repo`, then open `http://127.0.0.1:8123/janasthana3d/index.html`.
- Push:
  ```
  TOK=/home/sandbox/.vault/github-token-for-janasthana-push-601fa2/password
  git -c credential.helper="!f() { echo username=Deepakgowdakm-slimyconsultant; echo password=\$(cat $TOK); }; f" push origin main
  ```
- **A thrown error inside `useRamaModel()` silently loses the whole character** (no dhoti, no bow,
  T-pose) while the page reports no page error. This happened twice: once from a `const` used
  before its declaration (temporal dead zone) and once from a material defined in another
  function's scope. If the character disappears, check the browser console and the scope of
  every identifier the outfit block touches.
- Line numbers in this document drift. Search for the function names.
