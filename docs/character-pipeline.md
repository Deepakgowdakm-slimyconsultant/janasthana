# Character pipeline: from reference sheets to a rigged Rama

This is the plan for lifting the character above what the current CC0 Quaternius
body can do. Two free accounts unlock it. Neither costs money. Nothing here has
been run yet: it is the checklist for the moment Deepak says yes.

Current state in the repo: `janasthana3d/assets/char/Superhero_Male_FullBody.gltf`
(Quaternius, CC0) with a 65-joint UE-style skeleton, hand-posed by two-bone IK in
`poseArcher()`. That rig is what the orbit clip uses today.

---

## Part 1: Mixamo (motion)

### What it needs
A free Adobe account. Mixamo is Adobe's; signing in goes through the Adobe ID
login at `mixamo.com`. No credit card, no subscription. The account is Deepak's:
it is his name and email on the Adobe terms.

### What I need from him
- The Adobe account created and signed in once in the browser (or the credentials
  handed over through the vault so I can sign in and keep the session).
- Confirmation that Mixamo's terms are acceptable to him: the animations are free
  to use, including commercially, but they are licensed to the account holder and
  the library is Adobe's, not public domain.

### What I do once that exists
1. Open `mixamo.com`, sign in, and go to **Animations**.
2. Search the terms below and download each clip with the settings in the next
   block. The library changes, so confirm each clip by previewing it rather than
   trusting the name.
   - `bow` / `archery` for a draw-and-release: the library has bow aim, draw and
     shoot clips; pick one that draws to the jaw with the bow arm extended, which
     is the pose the game already uses.
   - `idle` and `breathing idle` for the resting loop.
   - `walk` and `run` for the playable build.
   - `hit reaction` and `death` for the enemy and for Rama taking damage.
3. Download settings, per clip:
   - **Format**: FBX Binary (`.fbx`)
   - **Skin**: `Without Skin` for every motion clip. `With Skin` only if we ever
     want Mixamo's own character instead of ours.
   - **Frame rate**: 30 fps
   - **Keyframe Reduction**: none
   - **T-pose**: on (keeps the rest pose consistent between clips)
4. Convert FBX to glTF for three.js. Mixamo gives FBX; the engine loads glTF.
   Either path works:
   - Blender: import the FBX, keep the armature, export glTF 2.0 (`.glb`), and let
     it bake the action into a clip. One glb per clip is simplest.
   - `npx fbx2gltf --binary --input clip.fbx --output clip` for a headless convert.
5. Drop the glbs into `janasthana3d/assets/char/anim/` and load them with
   `GLTFLoader` alongside the body.

### How retargeting actually works
three.js ships the retargeting helper: `three/addons/utils/SkeletonUtils.js`
exports `retargetClip(targetSkeletonRoot, sourceClip, sourceSkeletonRoot, options)`
and `retarget(...)` for whole hierarchies.

The practical version for us:
- Mixamo bones are named `mixamorig:Hips`, `mixamorig:Spine`, `mixamorig:LeftArm`,
  and so on. Our Quaternius rig uses UE-style names (`upperarm_l`, `spine_02`,
  `hand_r`).
- `retargetClip` matches bones by name. So either rename the Mixamo bones on
  import to our names, or pass a `names` map in the options that translates each
  Mixamo name to the corresponding bone in our skeleton.
- The rigs must be structurally comparable: same rough bone count, same parent
  chain for the spine, arms and legs. A 65-joint UE-style skeleton and a Mixamo
  humanoid are close enough for a hips/spine/limb retarget; fingers and twist
  bones will not line up and should be excluded from the map.
- Feed the retargeted clip to an `AnimationMixer` on the model root. The IK posing
  in `poseArcher()` goes away at that point; the clips drive the pose.
- The bow, string and arrow stay procedural: they are children of `hand_r` and are
  rebuilt each frame from the drawing hand's world position, so they keep working
  under animation.

### Risk
Mixamo's rig is a clean humanoid but the mesh is not ours, and retargeting onto a
different skeleton always loses some fidelity at the shoulders and hands. Expect to
spend time on the hand-to-bow contact rather than on the body.

---

## Part 2: Hugging Face (the mesh itself)

### What it needs
A free account at `huggingface.co/join`. A free account raises the daily ZeroGPU
quota; the Spaces can be tried without an account but anonymous runs hit the quota
wall quickly. A read token from `huggingface.co/settings/tokens` is enough for
scripted use.

### Which Space
- **`microsoft/TRELLIS.2`** is the one to use. MIT licensed, image-to-3D, and it
  returns a textured GLB with PBR maps (base colour, roughness, metallic,
  opacity). It runs on ZeroGPU and is free.
- **`tencent/Hunyuan3D-2.1`** is the fallback if TRELLIS output disappoints. Also
  on ZeroGPU, also free to run.

Neither gives a rigged mesh. They give a static, textured GLB.

### What images to feed it
This is where `art/characters/rama/` earns its place. Those sheets are exactly
what an image-to-3D model wants: one subject, plain grey studio backdrop, even
lighting, no cropping at the edges.

- Feed **`rama-body-front.jpg`** first, one image per run.
- Then run the side and three-quarter views as separate runs and compare. Expect
  the front to win on the face and the side to win on the silhouette.
- Do not feed a composite sheet or a scene image. One object, one view.
- If the model returns a blob, the fix is usually a tighter crop on the figure with
  the feet and hands inside the frame.

### What comes back, and what it costs us
- A GLB, textured, unrigged, at an arbitrary scale, usually 30k to 150k triangles.
- Topology is generated, not modelled: triangles are uneven, there are no clean
  edge loops, and the texture bakes the sheet's lighting into base colour. That
  last part matters under our lighting: baked shadows fight the scene's key light
  and have to be flattened in the shader.
- It will need decimation (Blender's decimate modifier, or `gltf-transform
  simplify`) before it goes in the browser, and a re-unwrap if the texture
  stretches.
- It will need a skeleton. Two ways:
  1. **Mixamo auto-rigger**: upload the GLB, place the marker dots on chin, wrists,
     elbows, knees and groin, and Mixamo returns a rigged character with a humanoid
     skeleton. This is the simplest path and it pairs with the clips from Part 1.
  2. An HF auto-rigging Space, if we want to stay in one place. Less predictable.

### The order that avoids wasted work
1. Generate the mesh from the front sheet in TRELLIS.2.
2. Decimate and clean it in Blender.
3. Auto-rig it in Mixamo.
4. Download one bow clip, retarget it onto that rig, and put it in the engine.
5. Only then spend time on the face, the hair and the cloth.

---

## What each rung buys, in plain terms
- **No accounts (today)**: the Quaternius body with hand-posed IK. Holds at medium
  distance, falls apart close up. This is what the current clip shows.
- **Mixamo only**: the same body, but real mocap motion instead of hand-posed arms.
  Motion quality jumps; the mesh does not change.
- **Mixamo plus Hugging Face**: Rama built from his own sheets, auto-rigged, driven
  by mocap. This is the only rung that reaches the quality of the reference art.

## Repo touchpoints
- `janasthana3d/assets/char/` - body, hair, textures, and (later) `anim/`.
- `janasthana3d/index.html` - `useRamaModel()` builds the outfit, `poseArcher()`
  poses the rig, `heroRig` carries the bow.
- `art/characters/rama/` - the sheets to feed TRELLIS.2.
