# Fatman Sprite Prompt Blocks

Use these in Weavy `ActionType + PosePhase` generation.
For the full Weavy node-graph setup see [WEAVY-SPRITE-WORKFLOW.md](WEAVY-SPRITE-WORKFLOW.md).

## Character Identity (include in every prompt)

```text
Fatman: short and stout superhero, round bald yellow and blue cowl mask head with
large expressive eyebrows and grumpy frown, no helmet, dark teal/green quilted
bodysuit with brown utility belt and buckle, red circular "F" emblem on chest,
dark red cape flowing behind, red boots, yellow fists. Exaggerated cartoon
proportions -- oversized head, stubby limbs, barrel torso. Highly emotive face:
brow furrows, scowls, grimaces readable at small sprite scale.
```

## Reference Instruction (prepend to every prompt)

```text
Use the input reference as the exact character model sheet. Do not redesign.
Same scale/proportions as reference. 1930s rubber hose, Cuphead-inspired thick
ink outlines, subtle watercolor shading ON CHARACTER ONLY.
```

## Background (include in every prompt)

```text
Background must be pure flat #00FF00.
```

## Negative Prompt (use every time)

```text
checkerboard, transparency grid, background pattern, shadows, gradient,
vignette, paper texture background, motion blur, smear, perspective shift,
camera zoom, cropped body, redesign, different character, different face,
different proportions, different costume, distorted emblem, extra limbs,
text, watermark, UI
```

## Global Consistency Suffix (append to every prompt)

```text
single character only, side profile facing right, full body visible, no props,
no text, centered consistently, consistent body proportions, consistent head
size, consistent costume details, feet contact line stable for animation,
game-ready clean silhouette.
```

## Idle (8-frame breathing loop, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 8 idle frames
- Final sheet size: `1024x512` (4 columns x 2 rows of `256x256` cells)
- Order: Frame 1-4 top row, Frame 5-8 bottom row
- Padding and spacing: `0`

### idle_sheet_08_loop
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 8-frame IDLE breathing LOOP sprite sheet as a 4x2 grid.
Output exactly 1024x512 with eight 256x256 cells. Strict order: Frame 1-4 top
row, Frame 5-8 bottom row. No padding, no spacing, no scale drift between cells.

Shared constraints: facing right, full body visible, centered consistently, pure
flat #00FF00 background, 1930s rubber hose + Cuphead-inspired thick ink outlines,
subtle watercolor shading on character only, clean game silhouette.

Frame map:
1 neutral rest; 2 inhale start; 3 peak inhale; 4 exhale start; 5 mid exhale with
belly overshoot; 6 deepest exhale (heaviest beat); 7 recovery inhale; 8 near-neutral
return. Frame 8 must transition seamlessly back to Frame 1.
```

## Run (start + 6-frame loop + stop, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 8 run frames
- Final sheet size: `1024x512` (4 columns x 2 rows of `256x256` cells)
- Order: Frame 1-4 top row, Frame 5-8 bottom row
- Padding and spacing: `0`

### run_sheet_08_nonloop
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 8-frame RUN sprite sheet (non-loop sequence: start + 6-cycle + stop)
as a 4x2 grid. Output exactly 1024x512 with eight 256x256 cells.
Strict order: start, loop_01, loop_02, loop_03, loop_04, loop_05, loop_06, stop.

Shared constraints: facing right, full body visible, centered consistently, same
proportions in every cell, pure flat #00FF00 background, clear silhouette, no
camera shift.

Frame map:
1 run start lean-in; 2 right-foot contact; 3 right passing; 4 right push-off;
5 left-foot contact (mirror); 6 left passing (mirror); 7 left push-off (mirror);
8 skid/brake stop that can transition into idle or direction-change follow-up.
Keep cape, belly, and belt with delayed follow-through each stride.
```

## Jump (non-loop, 8-frame keyframe map)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 8 jump frames
- Final sheet size: `1024x512` (4 columns x 2 rows of `256x256` cells)
- Facing right, full body visible, centered consistently in each cell
- Background: pure flat `#00FF00` everywhere (no checkerboard, no shadows)
- Keep each frame at consistent character scale and anchor line
- Order: Frame 1-4 top row, Frame 5-8 bottom row
- Padding and spacing: `0` (touching grid cells, no extra margins)

Use this with the global blocks above:
- Character Identity (exact model consistency)
- Reference Instruction
- Negative Prompt
- Global Consistency Suffix

### jump_sheet_08_nonloop
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 8-frame JUMP sprite sheet (non-loop), laid out as a 4x2 grid.
Output must be exactly 1024x512 total, with eight 256x256 cells.
Order must be strict: Frame 1-4 on top row (left to right), Frame 5-8 on bottom
row (left to right). No padding, no spacing, no scaling differences between cells.

Shared constraints for all 8 cells:
- Facing right, full body visible, centered consistently in each 256x256 cell
- Same character proportions/costume/details in all frames
- 1930s rubber hose, Cuphead-inspired thick ink outlines, subtle watercolor
  shading ON CHARACTER ONLY
- Background in every pixel not part of character must be pure flat #00FF00
- Clear silhouette in every frame

Motion arc goal:
Anticipation -> Launch -> Rise -> Apex -> Start Drop -> Fall-entry (handoff to
fall loop with invisible transition).

Frame map (must match cell order):
Frame 1 (top-left): anticipation set -- feet planted, slight crouch (~90% torso
height), shoulders forward, belly starts compressing upward, cape slightly bunched,
determined bracing expression.

Frame 2: deep squash (max load) -- lowest crouch, deepest knees, torso compressed
to ~70%, belly pushed up hard, head slightly down, brows clenched, cape compressed.

Frame 3: launch explosion (max stretch) -- legs extend hard, body stretches to
~120%, arms piston-drive, fists clenched, head lags slightly behind torso, cape
snaps outward from force.

Frame 4: airborne rise -- feet clearly off ground, legs trail then begin tuck,
torso angled upward, cape snaps down then begins trailing, belly one-beat lag.

Frame 5 (bottom-left): mid-rise heavy lift -- upward speed slows, legs tucked
modestly (not floaty), belly/quilted suit delayed wobble, arms stabilize.

Frame 6: apex brief hang -- very short controlled hang, slight stretch, eyes
forward, jaw tight, cape and belt reach peak lag.

Frame 7: start drop / brace -- body tips slightly downward, legs extend preparing
for fall, arms lower into brace, belly drops ahead of legs, cape lifts from drag.

Frame 8 (bottom-right): fall-entry handoff -- clear downward intent, torso angled
down, legs more extended, arms set, cape slightly lifted; this frame must transition
cleanly into Fall Frame 1.
```

## Walk (6-frame loop, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 6 walk frames
- Final sheet size: `768x512` (3 columns x 2 rows of `256x256` cells)
- Order: Frame 1-3 top row, Frame 4-6 bottom row
- Padding and spacing: `0`

### walk_sheet_06_loop
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 6-frame WALK LOOP sprite sheet as a 3x2 grid.
Output exactly 768x512 with six 256x256 cells. Strict order: Frame 1-3 top row,
Frame 4-6 bottom row. No padding, no spacing, no scale drift.

Frame map:
1 right heavy contact; 2 right passing; 3 right push-off;
4 left heavy contact (mirror); 5 left passing (mirror); 6 left push-off (mirror).
Loop requirement: Frame 6 must transition seamlessly back to Frame 1.
Keep motion heavy and deliberate, with subtle cape and belly lag.
```

## Skid (non-loop, 3 phases, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 3 skid frames
- Final sheet size: `768x256` (3 columns x 1 row of `256x256` cells)
- Order: enter, hold, exit
- Padding and spacing: `0`

### skid_sheet_03_nonloop
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 3-frame SKID non-loop sprite sheet as a 3x1 grid.
Output exactly 768x256 with three 256x256 cells in left-to-right order:
1 enter, 2 hold, 3 exit.

Pose beats: braking initiation -> peak skid pressure -> controlled recovery.
Read as friction and deceleration (not jumping). Keep belly and cape inertia
overshoot readable, and make frame 3 compatible with idle/run follow-up.
```

## Climb (4-frame cycle: enter + 2-loop + exit, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 4 climb frames
- Final sheet size: `1024x256` (4 columns x 1 row of `256x256` cells)
- Order: enter, loop_01, loop_02, exit
- Padding and spacing: `0`

### climb_sheet_04_cycle
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 4-frame CLIMB cycle sprite sheet as a 4x1 grid.
Output exactly 1024x256 with four 256x256 cells in strict order:
1 enter, 2 loop_01, 3 loop_02, 4 exit.

Pose beats: first ladder grab -> upward pull -> mirrored upward pull -> step-off.
Keep centerline/scale stable to prevent climb jitter, maintain readable side profile,
and preserve subtle belly/cape follow-through. Frame 4 should hand off cleanly to
idle/walk.
```

## Attack (5-frame chain, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 5 attack frames
- Final sheet size: `1280x256` (5 columns x 1 row of `256x256` cells)
- Order: windup, strike_01, strike_02, recovery_01, recovery_02
- Padding and spacing: `0`

### attack_sheet_05_nonloop
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 5-frame ATTACK non-loop sprite sheet as a 5x1 grid.
Output exactly 1280x256 with five 256x256 cells in strict order:
1 windup, 2 strike_01, 3 strike_02 (impact peak), 4 recovery_01, 5 recovery_02.

Pose beats: clear anticipation coil -> explosive release -> strongest impact ->
recoil -> controlled settle.
Prioritize readability at small scale, clean impact silhouette on frame 3, and
frame 5 compatibility with idle/walk/run transitions.
```

## Boomerang Throw (5-frame chain, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 5 throw frames
- Final sheet size: `1280x256` (5 columns x 1 row of `256x256` cells)
- Order: windup, release_01, release_02, followthrough, recover
- Padding and spacing: `0`

### boomerang_throw_sheet_05_nonloop
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 5-frame BOOMERANG THROW non-loop sprite sheet as a 5x1 grid.
Output exactly 1280x256 with five 256x256 cells in strict order:
1 windup, 2 release_01, 3 release_02, 4 followthrough, 5 recover.

Shared constraints:
- Facing right, full body visible, centered consistently in each cell
- Same scale/proportions and costume details in all frames
- 1930s rubber hose, Cuphead-inspired thick ink outlines, subtle watercolor
  shading ON CHARACTER ONLY
- Background must be pure flat #00FF00
- No checkerboard, no shadows on background, no text, no extra props except boomerang

Frame map (expressive "pull from utility belt pocket" read is required):
1 pocket_reach_windup: clear anticipation -- one hand reaching to utility belt pocket,
  fingers hooking into pocket opening while torso coils and knees load. Expression shows
  effort and intent (brows pinched, jaw set). Cape gathers from the twist.
2 pocket_pull: boomerang visibly emerging from belt pocket, elbow driving back then up,
  chest turning open, belly lagging a beat. This frame must clearly show "item pulled
  from belt," not a generic throw prep.
3 release_01: torso uncoils hard, throwing arm accelerates forward, lead foot plants.
  Boomerang leaves hand at end of this frame or start of next; strongest launch intent.
4 release_02_followthrough: hand open after release, arm near full extension then crossing
  down, rear heel lifted, torso rotated through, belly overshoot, cape whips through.
5 recover: stance regains balance, hand no longer at pocket, arms returning to ready
  posture, cape/belly settle. This frame should transition cleanly into idle/walk/run.
```

## Boomerang Item (projectile, 6-frame loop, full sheet)

Nano Banana full-sheet method for this item:
- Generate ONE image containing all 6 boomerang frames
- Final sheet size: `1536x256` (6 columns x 1 row of `256x256` cells)
- Order: spin_01, spin_02, spin_03, spin_04, spin_05, spin_06
- Padding and spacing: `0`

### boomerang_item_sheet_06_loop
```text
Use the input reference as the exact character model sheet for style matching only.
Do not redesign the game style.
Create ONE 6-frame BOOMERANG ITEM LOOP sprite sheet as a 6x1 grid.
Output exactly 1536x256 with six 256x256 cells in strict order:
1 spin_01, 2 spin_02, 3 spin_03, 4 spin_04, 5 spin_05, 6 spin_06.

Item design requirements:
- Single stylized boomerang weapon only (no character body)
- Chunky readable shape at gameplay scale
- Fatman style language: bold ink outline, subtle painted shading
- Materials/colors that fit Fatman's palette (warm reds/browns with yellow accents)
- Optional small engraved "F" motif if readable, no text labels

Motion/readability requirements:
- Frames depict smooth rotation progression for looping spin
- Keep item centered in each cell with consistent size
- No motion blur or smear
- Frame 6 must loop seamlessly back to Frame 1

Background:
- Every non-item pixel must be pure flat #00FF00
- No checkerboard, gradients, shadows, glow halos, or background texture
```

## Crouch (3 phases, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 3 crouch frames
- Final sheet size: `768x256` (3 columns x 1 row of `256x256` cells)
- Order: enter, hold, exit
- Padding and spacing: `0`

### crouch_sheet_03_cycle
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 3-frame CROUCH cycle sprite sheet as a 3x1 grid.
Output exactly 768x256 with three 256x256 cells in strict order:
1 enter, 2 hold, 3 exit.

Pose beats: quick lower -> stable compact hold -> rise to neutral.
Maintain gameplay-readable low silhouette on frame 2 and clean handoff from
frame 3 into idle or walk.
```

## Crawl (4-frame cycle: start + 2-loop + stop, full sheet)

Nano Banana full-sheet method for this action:
- Generate ONE image containing all 4 crawl frames
- Final sheet size: `1024x256` (4 columns x 1 row of `256x256` cells)
- Order: start, loop_01, loop_02, stop
- Padding and spacing: `0`

### crawl_sheet_04_cycle
```text
Use the input reference as the exact character model sheet. Do not redesign.
Create ONE 4-frame CRAWL cycle sprite sheet as a 4x1 grid.
Output exactly 1024x256 with four 256x256 cells in strict order:
1 start, 2 loop_01, 3 loop_02, 4 stop.

Pose beats: crouch-to-crawl transition -> alternating crawl drive -> mirrored drive
-> gather back toward crouch.
Keep body low, maintain stable anchor line for the loop pair (frames 2 and 3), and
make frame 4 hand off cleanly into crouch_hold.
```

## Recommended Generation Settings

- Image model: `Flux 2 Dev LoRA` or `Gemini 3 (Nano Banana Pro)` (any img2img model)
- Image size: use the exact action sheet size listed in each section
- Cell size: always `256x256`
- Background: pure flat `#00FF00`
- Inference steps: `24-30` (Flux) / model default (Gemini)
- Guidance scale: `4.5-6.0` (Flux) / model default (Gemini)
- Image strength (reference influence): `0.8-0.9`
- LoRA weight (if using Flux LoRA): `0.8` baseline (test `0.7-0.95`)

## Save Structure

Store selected outputs in:

```text
generatedSprites/idle/
generatedSprites/run/
generatedSprites/jump/
generatedSprites/walk/
generatedSprites/skid/
generatedSprites/climb/
generatedSprites/attack/
generatedSprites/boomerang-throw/
generatedSprites/items/boomerang/
generatedSprites/crouch/
generatedSprites/crawl/
```
