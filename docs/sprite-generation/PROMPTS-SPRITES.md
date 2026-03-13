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

## Idle (8-frame breathing loop)

### idle_loop_01
```text
Create FRAME for IDLE phase: loop frame 1 of 8.
Pose: neutral standing rest — feet planted shoulder-width, weight even, fists
at sides slightly raised, torso upright, belly at neutral volume. Cape hangs
straight down with a gentle drape. Brows slightly furrowed, mouth set in a
grumpy resting frown. Breathing cycle START position.
Background pure #00FF00.
```

### idle_loop_02
```text
Create FRAME for IDLE phase: loop frame 2 of 8.
Pose: inhale begins — chest expanding slightly, shoulders rising a fraction,
belly pulling inward just a touch. Cape shifts the tiniest amount from the
chest expansion. Same grumpy frown, brows unchanged. Very subtle movement
from frame 1 — only the torso reads differently.
Background pure #00FF00.
```

### idle_loop_03
```text
Create FRAME for IDLE phase: loop frame 3 of 8.
Pose: peak inhale — chest at fullest expansion, shoulders at highest point
(subtle), belly pulled in slightly. Cape lifts a hair from the chest rise.
Brows lift just barely — a flicker of alertness, scanning. Fists tighten
slightly.
Background pure #00FF00.
```

### idle_loop_04
```text
Create FRAME for IDLE phase: loop frame 4 of 8.
Pose: exhale begins — shoulders dropping, chest deflating, belly starting to
push outward (rubber-hose belly lead). Cape settles back down. Expression
returns to grumpy resting frown. Fists relax slightly. Transition from peak
inhale back toward neutral.
Background pure #00FF00.
```

### idle_loop_05
```text
Create FRAME for IDLE phase: loop frame 5 of 8.
Pose: mid exhale — torso compressing slightly past neutral, belly at its
fullest outward push (rubber-hose overshoot), shoulders dropped low. Cape
sways faintly to one side from the exhale motion. Grumpy frown deepens
slightly — almost a sigh.
Background pure #00FF00.
```

### idle_loop_06
```text
Create FRAME for IDLE phase: loop frame 6 of 8.
Pose: deepest exhale — maximum torso compression, belly at peak outward
bulge, shoulders at lowest droop. Cape drifts gently. Heavy, tired expression
— brow sags, mouth turns down further. The "weight of the world" beat.
Background pure #00FF00.
```

### idle_loop_07
```text
Create FRAME for IDLE phase: loop frame 7 of 8.
Pose: recovery inhale — torso beginning to rise again, belly retracting from
peak bulge back toward neutral, shoulders lifting. Cape settles back to center.
Expression firms up — brows re-furrow with renewed determination. Fists
re-clench slightly.
Background pure #00FF00.
```

### idle_loop_08
```text
Create FRAME for IDLE phase: loop frame 8 of 8.
Pose: near-neutral return — almost identical to frame 1, torso nearly upright,
belly near neutral, shoulders level. Cape at rest drape. Grumpy resting frown
restored. This frame must transition seamlessly back into frame 1 for a clean
breathing loop.
Background pure #00FF00.
```

## Run (start + 6-frame loop + stop)

### run_start
```text
Create FRAME for RUN phase: start.
Pose: weight shifting forward into first stride — rear foot pushing off ground,
front foot reaching forward, torso leaning into the run, arms beginning to
pump. Cape lags behind from sudden forward motion (rubber-hose drag). Belly
shifts forward ahead of hips. Determined, gritted-teeth expression.
Background pure #00FF00.
```

### run_loop_01
```text
Create FRAME for RUN phase: loop frame 1 of 6.
Pose: contact — RIGHT foot strikes ground ahead, LEFT leg trailing behind,
torso upright over planted foot, arms in opposition (left arm forward, right
arm back). Cape streams behind. Belly settles from previous stride. Focused
running grimace.
Background pure #00FF00.
```

### run_loop_02
```text
Create FRAME for RUN phase: loop frame 2 of 6.
Pose: passing — RIGHT foot planted, body driving forward over it, LEFT leg
swinging through from behind to front (knee high), arms swapping mid-swing.
Cape bounces slightly from the stride impact. Belly wobbles with a rubber-hose
delay. Determined expression.
Background pure #00FF00.
```

### run_loop_03
```text
Create FRAME for RUN phase: loop frame 3 of 6.
Pose: push-off — RIGHT foot pushing off behind, LEFT foot reaching forward,
body at full stride extension, arms wide in opposition. Cape stretches back
at peak trail. Belly and belt buckle lag a beat behind torso (squash). Strong
forward lean, teeth bared with effort.
Background pure #00FF00.
```

### run_loop_04
```text
Create FRAME for RUN phase: loop frame 4 of 6.
Pose: contact (mirror) — LEFT foot strikes ground ahead, RIGHT leg trailing
behind, torso upright over planted foot, arms in opposition (right arm forward,
left arm back). Cape streams behind. Belly settles from previous stride.
Focused running grimace. Mirror of loop frame 1.
Background pure #00FF00.
```

### run_loop_05
```text
Create FRAME for RUN phase: loop frame 5 of 6.
Pose: passing (mirror) — LEFT foot planted, body driving forward over it,
RIGHT leg swinging through from behind to front (knee high), arms swapping
mid-swing. Cape bounces slightly. Belly wobbles with rubber-hose delay.
Mirror of loop frame 2. Determined expression.
Background pure #00FF00.
```

### run_loop_06
```text
Create FRAME for RUN phase: loop frame 6 of 6.
Pose: push-off (mirror) — LEFT foot pushing off behind, RIGHT foot reaching
forward, body at full stride extension, arms wide in opposition. Cape stretches
back at peak trail. Belly and belt buckle lag a beat behind torso. Mirror of
loop frame 3. Teeth bared with effort.
Background pure #00FF00.
```

### run_stop
```text
Create FRAME for RUN phase: stop.
Pose: skidding halt — front foot planted hard, rear foot dragging/braking,
torso leaning back against momentum, arms thrown forward for balance. Cape
swings forward past the body from sudden deceleration. Belly compresses
forward then rebounds (rubber-hose overshoot). Wide-eyed braking expression,
slight alarm.
Background pure #00FF00.
```

## Jump (non-loop, 5 phases)

### jump_takeoff
```text
Create FRAME for JUMP phase: takeoff.
Pose: deepest anticipation squat into explosive launch — knees deeply bent,
torso compressed, belly pushed up hard, then legs extending powerfully,
body stretching upward/forward, arms driving like pistons, fists clenched,
head slightly lagging behind torso (rubber-hose lag). Brows furrowed, jaw
clenched, determined expression. Cape compressed then snapping outward from
the burst of force.
Background pure #00FF00.
```

### jump_ascent
```text
Create FRAME for JUMP phase: ascent.
Pose: early-to-mid airborne rise — feet clearly off ground, legs trailing
slightly back then beginning to tuck, torso angled upward, cape snapping
downward then trailing behind. Belly and quilted suit lag behind torso with
a delayed wobble (rubber-hose drag), arms stabilize outward. Upward motion
still strong. Determined grimace.
Background pure #00FF00.
```

### jump_apex
```text
Create FRAME for JUMP phase: apex.
Pose: very brief hang at peak height — controlled slight stretch, eyes locked
forward, jaw tight, compact silhouette. Cape and belt reach peak lag (a beat
behind the body). Moment of weightless suspension. Confident, focused expression.
Background pure #00FF00.
```

### jump_fall
```text
Create FRAME for JUMP phase: fall.
Pose: body tips downward into descent — legs extend preparing for drop, arms
lower into bracing posture, belly drops ahead of legs (rubber-hose lead),
cape lifted upward by air drag. Clear downward intent, torso angled down.
Brow set, bracing grimace. This frame must read as falling, not floating.
Background pure #00FF00.
```

### jump_land
```text
Create FRAME for JUMP phase: land.
Pose: heavy impact absorption — knees bent deeply, feet planted wide, torso
compressed from the landing shock, belly squashes down, arms bracing outward
for balance. Cape sweeps forward from sudden deceleration then settles. Ground
contact line stable. Strained expression from impact force.
Background pure #00FF00.
```

## Walk (6-frame loop)

### walk_loop_01
```text
Create FRAME for WALK phase: loop frame 1 of 6.
Pose: heavy heel-plant contact with RIGHT foot slightly ahead, LEFT foot behind
rolling off toes, torso leaning forward only a little, shoulders relaxed. Belly
leads the step with a soft outward sway and belt buckle lags behind. Cape hangs
low with a small backward drag. Expression: tired but stubborn, brows knitted.
Background pure #00FF00.
```

### walk_loop_02
```text
Create FRAME for WALK phase: loop frame 2 of 6.
Pose: weight transfer over RIGHT leg, LEFT knee lifting through for passing step,
arms swinging in short pendulum arcs (left forward, right back). Belly settles
then wobbles inward a beat late. Cape gives a gentle bounce from the step impact.
Expression: focused march, mouth clenched in a small grimace.
Background pure #00FF00.
```

### walk_loop_03
```text
Create FRAME for WALK phase: loop frame 3 of 6.
Pose: RIGHT push-off, LEFT foot reaching forward for next contact, stride length
short and deliberate. Torso stretches slightly, then belt and belly drag behind
for rubber-hose follow-through. Cape trails back at the widest arc of this side.
Expression: determined trudge, eyes narrowed.
Background pure #00FF00.
```

### walk_loop_04
```text
Create FRAME for WALK phase: loop frame 4 of 6.
Pose: heavy heel-plant contact with LEFT foot ahead, RIGHT foot trailing behind,
mirror of frame 1 but not perfectly rigid. Shoulders tilt opposite direction to
keep balance. Belly sways forward with soft overshoot. Cape drifts backward and
slightly outward. Expression: weary concentration, brow furrow maintained.
Background pure #00FF00.
```

### walk_loop_05
```text
Create FRAME for WALK phase: loop frame 5 of 6.
Pose: weight transfer over LEFT leg, RIGHT knee passing through, arms swapping
mid-swing (right forward, left back). Belly retracts then rebounds with delayed
wobble. Cape does a subtle secondary bounce. Keep feet contact line stable.
Expression: small exhale face, lips pressed, eyes alert.
Background pure #00FF00.
```

### walk_loop_06
```text
Create FRAME for WALK phase: loop frame 6 of 6.
Pose: LEFT push-off, RIGHT foot reaching ahead to close the cycle. Torso extends
slightly with a compact stride. Belly and cape lag behind body then begin to
settle toward frame 1. This frame must transition seamlessly back to walk_loop_01.
Expression: determined and grumpy, no smile.
Background pure #00FF00.
```

## Skid (non-loop, 3 phases)

### skid_enter
```text
Create FRAME for SKID phase: enter.
Pose: sudden braking initiation from fast run -- lead foot slams down, trailing
foot still driving forward, torso snapping backward against momentum. Arms throw
forward for counterbalance. Belly compresses forward first before recoil. Cape
whips forward from inertia. Expression: startled effort, eyes wider than normal.
Background pure #00FF00.
```

### skid_hold
```text
Create FRAME for SKID phase: hold.
Pose: peak skid pressure -- front leg bent and braced, rear leg dragging low,
torso leaned back strongest, fists tightened. Belly squashes forward against the
belt then starts to rebound. Cape swings through in front of body with a broad
arc. Read as friction and resistance, not a jump. Expression: grit-teeth strain.
Background pure #00FF00.
```

### skid_exit
```text
Create FRAME for SKID phase: exit.
Pose: momentum resolved -- rear foot catches up under hips, torso returning toward
upright, arms lowering from brace posture. Belly rebounds backward then settles.
Cape falls back behind him with diminishing motion. This should flow cleanly into
idle or run direction-change follow-up. Expression: controlled recovery scowl.
Background pure #00FF00.
```

## Climb (4-frame cycle: enter + 2-loop + exit)

### climb_enter
```text
Create FRAME for CLIMB phase: enter.
Pose: first ladder grab -- near hand reaching to rung at chest height, far hand
lower, one foot stepping onto rung while trailing foot still near ground plane.
Torso rotates slightly toward ladder while remaining readable side profile. Belly
compresses toward ladder with rubber-hose squash. Cape folds downward and inward.
Expression: focused concentration, brows tight.
Background pure #00FF00.
```

### climb_loop_01
```text
Create FRAME for CLIMB phase: loop frame 1 of 2.
Pose: upward pull on one side -- top hand pulling, opposite knee lifted to next
rung, supporting leg extended. Torso stretched vertically. Belly lags below chest
then follows upward. Cape hangs with slight downward drag. Expression: exertion,
jaw clenched but controlled.
Background pure #00FF00.
```

### climb_loop_02
```text
Create FRAME for CLIMB phase: loop frame 2 of 2.
Pose: mirrored alternating step -- opposite hand now pulls, opposite knee lifted.
Keep centerline and scale consistent to avoid climbing jitter. Belly sways side
to side with delayed follow-through. Cape shifts subtly opposite the pulling arm.
Expression: same determined effort, no dramatic face change.
Background pure #00FF00.
```

### climb_exit
```text
Create FRAME for CLIMB phase: exit.
Pose: stepping off top edge -- one hand planted on ledge, lead leg transferring
weight onto platform, trailing leg still on ladder rung. Torso pitches forward
into stand. Belly leads onto platform with soft overshoot. Cape trails behind and
starts to settle. This should transition naturally into idle or walk.
Expression: relieved but stern.
Background pure #00FF00.
```

## Attack (5 frames: windup + strike + followthrough + recovery + settle)

### attack_windup
```text
Create FRAME for ATTACK phase: windup.
Pose: clear anticipation -- hips and shoulders coiling backward, striking arm
pulled far behind torso, non-striking arm forward for balance, knees bent for
power. Belly and chest twist with pronounced squash. Cape gathers behind the turn.
Expression: fierce scowl, teeth clenched, brows sharply angled.
Background pure #00FF00.
```

### attack_strike_01
```text
Create FRAME for ATTACK phase: strike frame 1.
Pose: explosive forward release -- striking fist shooting forward to near full
extension, rear heel lifting from torque, torso uncoiling. Belly lags then snaps
forward. Cape trails behind the acceleration. Silhouette must read impact line
cleanly from side view. Expression: aggressive shout face, eyes focused ahead.
Background pure #00FF00.
```

### attack_strike_02
```text
Create FRAME for ATTACK phase: strike frame 2 (impact peak).
Pose: full extension impact beat -- fist at maximum reach, torso stretched, hips
driven forward, support leg braced. Add slight squash at shoulder and belly for
impact feel. Cape reaches widest trailing arc. This frame is the strongest contact
moment and should read immediately at small scale.
Background pure #00FF00.
```

### attack_recovery_01
```text
Create FRAME for ATTACK phase: recovery frame 1.
Pose: recoil from impact -- striking arm starting to retract, torso rotating back
toward neutral, knees absorbing return momentum. Belly overshoots past center then
bounces back. Cape swings forward from delayed inertia. Expression: tight grimace,
effort still visible.
Background pure #00FF00.
```

### attack_recovery_02
```text
Create FRAME for ATTACK phase: recovery frame 2 (settle).
Pose: controlled reset -- both feet grounded, torso nearly neutral, arms returning
to ready stance. Belly and cape settle with small residual motion. Keep silhouette
compatible with immediate transition to idle, walk, or run. Expression returns to
default grumpy determination.
Background pure #00FF00.
```

## Crouch (3 phases)

### crouch_enter
```text
Create FRAME for CROUCH phase: enter.
Pose: lowering into compact stance -- knees bending quickly, hips dropping, torso
tilting slightly forward, arms pulling in near body. Belly compresses downward
toward thighs with rubber-hose squash. Cape folds and bunches behind him.
Expression: alert caution, brows lowered.
Background pure #00FF00.
```

### crouch_hold
```text
Create FRAME for CROUCH phase: hold.
Pose: stable low profile -- heels grounded, knees deeply bent, torso compact but
readable, fists tucked. Belly remains compressed with slight wobble. Cape rests in
a tight folded shape with tiny idle drift. Maintain strong silhouette for gameplay
readability. Expression: tense vigilance.
Background pure #00FF00.
```

### crouch_exit
```text
Create FRAME for CROUCH phase: exit.
Pose: rising from low stance -- legs extending, torso lifting, arms opening back
toward neutral. Belly rebounds upward from compression. Cape unfolds and drops back
to its usual drape. Should transition smoothly into idle or walk. Expression:
return to determined neutral scowl.
Background pure #00FF00.
```

## Crawl (4-frame cycle: start + 2-loop + stop)

### crawl_start
```text
Create FRAME for CRAWL phase: start.
Pose: transition from crouch to forward crawl -- one hand plants ahead, opposite
knee sliding forward, torso lowered near thigh line. Belly drags low and leads the
motion. Cape tucks tightly to avoid ground clipping. Expression: focused effort,
slightly embarrassed grit.
Background pure #00FF00.
```

### crawl_loop_01
```text
Create FRAME for CRAWL phase: loop frame 1 of 2.
Pose: alternating limb drive -- RIGHT hand and LEFT knee advance while opposite
pair supports weight. Torso stretched forward low to ground. Belly lags then
settles onto movement. Cape trails backward in a compressed ribbon shape.
Expression: strained determination.
Background pure #00FF00.
```

### crawl_loop_02
```text
Create FRAME for CRAWL phase: loop frame 2 of 2.
Pose: mirrored crawl step -- LEFT hand and RIGHT knee advance, maintaining equal
scale and anchor line for clean looping. Belly sways side-to-side with delayed
rubber-hose follow-through. Cape shifts opposite to hand lead. Expression remains
focused with clenched mouth. Designed to loop back to crawl_loop_01.
Background pure #00FF00.
```

### crawl_stop
```text
Create FRAME for CRAWL phase: stop.
Pose: decelerate and gather under body -- hands drawing back, knees tucking in,
torso lifting slightly toward crouch. Belly compresses then rebounds inward. Cape
settles closer to body. This frame should hand off cleanly into crouch_hold.
Expression: relieved but still alert.
Background pure #00FF00.
```

## Recommended Generation Settings

- Image model: `Flux 2 Dev LoRA` or `Gemini 3 (Nano Banana Pro)` (any img2img model)
- Image size: `1024x1024`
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
generatedSprites/crouch/
generatedSprites/crawl/
```
