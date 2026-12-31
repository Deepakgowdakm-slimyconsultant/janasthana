# Rig state, 31 Dec 08:55

## Working builds
- rak-rigged5.glb -> /workspace/view3d/rrig8.glb  (plates + wider kilt; spear rigid)
- rama-rigged3.glb -> /workspace/view3d/mrig4.glb (spear fix only; kilt/plates not applied)

## skin.mjs order of passes (all on welded verts, wgt[nw*nb])
1. inverse-square solve + anatomical gates + 2 smoothing passes
2. rigid bind of separate components >150 verts (torso bones for big cloth, Head/Neck for hair)
3. spear: axis fitted from the blade sliver, all verts within 75 mm forced 100% RightHand  (DBG spear forced)
4. plates: above hip line, dominant bone in {Chest,Spine1,Spine,Neck,LeftArm,RightArm,LeftForeArm,RightForeArm},
   standoff 50-160 mm from that bone -> 100% single influence  (DBG plates, 21379 on rak)
5. kilt: y in [hipLine-0.42, hipLine+0.06], dominant bone Hips/Spine/Spine1, no radius filter,
   Hips -> nearer UpLeg ramp 0..55% over 0.30 m  (DBG kilt verts, 1724 on rak)
6. top-4 influences + normalise + write

## Open bug
pose.html thighPush() runs but moves 0 verts. 7680 verts have Hips weight >= 0.2, so the filter is fine;
the capsule distance test never fires. Check M = boneWorld(Hips) * IBM(Hips) and the capsule endpoints
in a probe that prints one kilt vertex's skinned position and its distance to the seg.
R currently 0.18, hipw threshold 0.2.

## Render harness
cd /workspace/view3d && python3 -m http.server 8755 &
pose.html?m=GLB&view=play-front|play-q|play-side|knee|elbow&pose=bend|kneebend|kneeonly|legonly|spear|elbowonly
final.js = the 6-frame set; copy + replace glb name and output prefix.

## Kilt capsule push (31 Dec, working)
pose.html thighPush(): must run AFTER m.updateMatrixWorld(true) - bone world matrices are stale before that,
which is why the first version moved 0 vertices.
Radius is self-calibrated per character: p90 of the distance from UpLeg-bound skin (weight >= 0.6) to the
UpLeg segment, times 1.05. Measured 0.078 on both characters. Push moves 65% of the overlap.
rak: 1154 verts moved on a bent-knee stride. rama: 8499, and rama's kilt still reads stiff because its
cloth sits at a median 0.069 from the thigh axis at rest, i.e. inside the thigh surface already.
Not yet in the game renderer - only in the preview harness.

## Kilt push, final shape (31 Dec 11:00)
- Proportional: displacement = min(R - dist, 0.04) along the capsule normal. Capped so no vertex flies.
- Only fires when restD > R*1.02, i.e. the leg swung into cloth that hung outside it.
- Capsules: both thighs plus both shins (shin capsules add nothing on rama, see below).
- Kilt weights thinned to 25% max on the UpLeg (was 55%).
- rak: 1154 verts move, kilt rides over the raised thigh. rama: 554 move, barrel gone, shin still crosses the hem.
- Why rama still loses: his kilt is modelled inside the legs at rest (cloth median 0.069 from the thigh
  axis, thigh surface 0.078), so "leg crossed into cloth" can only fire for the minority outside it.

## Rama reads flat
Not the harness. Materials are identical in both files (base colour + metallic-roughness, factors 1, no
normal map). Rama's base colour averages 63 luminance vs the rakshasa's 50, p90 123 vs 94, sd 23 vs 16,
no white padding in the atlas. Key/fill/rim at 65% barely changes it. Thin arms are the mesh.

## Builds
- rak-rigged.glb = rak-rigged7.glb (plates, kilt 0.25, spear rigid)
- rama-rigged.glb = rama-rigged6.glb (same passes)
