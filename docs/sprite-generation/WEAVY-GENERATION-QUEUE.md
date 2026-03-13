# Fatman Sprite Generation Queue (Weavy)

Use this document to generate missing Fatman action sprites batch-by-batch.
Generate each frame **in the listed order** so animation stays fluid and sequential.

For the full Weavy node-graph setup see [WEAVY-SPRITE-WORKFLOW.md](WEAVY-SPRITE-WORKFLOW.md).
For per-frame prompt blocks see [PROMPTS-SPRITES.md](PROMPTS-SPRITES.md).

## Already Done (from fatmanSprites source art)

| Action | Frames | Source |
|--------|--------|--------|
| idle | 3 | `fatmanSprites/idle/` |
| run | 5 | `fatmanSprites/run/` |
| jump | 5 | `fatmanSprites/jump/` |

These are hand-drawn and should NOT be regenerated.
Use them as **reference images** in every Weavy generation run.

---

## Generation Rules (apply to EVERY frame)

### Locked Settings (do not change between frames)

**CharacterID:**
```
Fatman: short and stout superhero, round bald yellow and blue cowl mask head with
large expressive eyebrows and grumpy frown, no helmet, dark teal/green quilted
bodysuit with brown utility belt and buckle, red circular "F" emblem on chest,
dark red cape flowing behind, red boots, yellow fists. Exaggerated cartoon
proportions -- oversized head, stubby limbs, barrel torso. Highly emotive face:
brow furrows, scowls, grimaces readable at small sprite scale.
```

**StyleLock:**
```
2D side-view game character sprite, 1930s Cuphead / Fleischer-era hand-painted
watercolor, bold black ink outlines, visible brush texture and paper grain,
melancholy blue-teal palette, expressive rubber-hose animation style with
squash-and-stretch poses, cel-shaded shadows, thick confident line work.
```

**Consistency suffix (append to every prompt):**
```
single character only, side profile facing right, full body visible, no props,
no text, centered consistently, consistent body proportions, consistent head
size, consistent costume details, feet contact line stable for animation,
game-ready clean silhouette.
```

**Background:**
```
Background must be pure flat #00FF00.
```

**Negative prompt:**
```
checkerboard, transparency grid, background pattern, shadows, gradient,
vignette, paper texture background, motion blur, smear, perspective shift,
camera zoom, cropped body, redesign, different character, different face,
different proportions, different costume, distorted emblem, extra limbs,
text, watermark, UI
```

### Reference Image

Attach one of these existing sprites as reference for every generation:
- `fatmanSprites/idle/Fatman_idle 2/3_01/Fatman_idle 2/3_0001.png`
- `fatmanSprites/run/Fatman_Run 2/5_01/Fatman_Run 2/5_0001.png`

### Output

- Image size: 1024x1024
- One frame per generation (not a spritesheet)
- Right-facing side view only
- Same scale and foot anchor line every frame

---

## Batch 1 -- Walk + Skid (9 frames)

Core locomotion variety. Generate and validate before moving on.

| # | Action | Filename | Prompt Block | Save To |
|---|--------|----------|--------------|---------|
| 1 | walk | `walk_loop_01.png` | Heavy heel-plant contact RIGHT foot ahead, LEFT behind rolling off toes. Belly leads with soft outward sway. Cape hangs low with backward drag. Tired but stubborn expression. | `generatedSprites/walk/` |
| 2 | walk | `walk_loop_02.png` | Weight transfer over RIGHT leg, LEFT knee lifting through. Arms swing short pendulum arcs. Belly wobbles inward a beat late. Cape bounces from step. Focused march grimace. | `generatedSprites/walk/` |
| 3 | walk | `walk_loop_03.png` | RIGHT push-off, LEFT foot reaching forward. Torso stretches, belt and belly drag behind. Cape trails at widest arc. Determined trudge, eyes narrowed. | `generatedSprites/walk/` |
| 4 | walk | `walk_loop_04.png` | Mirror of frame 1 -- LEFT foot ahead, RIGHT trailing. Shoulders tilt opposite. Belly sways forward with overshoot. Cape drifts backward. Weary concentration. | `generatedSprites/walk/` |
| 5 | walk | `walk_loop_05.png` | Weight over LEFT leg, RIGHT knee passing through. Arms swapping mid-swing. Belly rebounds with delayed wobble. Cape secondary bounce. Small exhale face. | `generatedSprites/walk/` |
| 6 | walk | `walk_loop_06.png` | LEFT push-off, RIGHT foot reaching ahead. Belly and cape lag then settle toward frame 1. Must loop seamlessly back to walk_loop_01. Grumpy, no smile. | `generatedSprites/walk/` |
| 7 | skid | `skid_enter.png` | Sudden braking -- lead foot slams, trailing foot driving. Torso snaps backward. Arms throw forward. Belly compresses forward. Cape whips forward. Startled effort eyes. | `generatedSprites/skid/` |
| 8 | skid | `skid_hold.png` | Peak skid pressure -- front leg braced, rear leg dragging. Torso leaned back. Belly squashes against belt. Cape swings in front of body. Grit-teeth strain. | `generatedSprites/skid/` |
| 9 | skid | `skid_exit.png` | Momentum resolved -- rear foot catches up, torso returning upright. Belly rebounds backward. Cape falls behind. Flows into idle. Controlled recovery scowl. | `generatedSprites/skid/` |

**After exporting:** `npm run build:sprites`

### Quality Check -- Batch 1

- [ ] All 6 walk frames loop smoothly (frame 6 -> frame 1 no pop)
- [ ] Foot contact line stable across all walk frames
- [ ] Skid reads as braking, not jumping
- [ ] Character scale consistent across all 9 frames
- [ ] No green fringe on character edges
- [ ] Cape direction matches momentum in each frame

---

## Batch 2 -- Climb + Crouch (7 frames)

Vertical traversal and ducking. Validate climb loop and crouch transitions.

| # | Action | Filename | Prompt Block | Save To |
|---|--------|----------|--------------|---------|
| 1 | climb | `climb_enter.png` | First ladder grab -- near hand at chest rung, far hand lower. One foot on rung, trailing foot near ground. Belly compresses toward ladder. Cape folds inward. Focused concentration. | `generatedSprites/climb/` |
| 2 | climb | `climb_loop_01.png` | Upward pull -- top hand pulling, opposite knee to next rung. Torso stretched vertically. Belly lags below chest. Cape hangs with downward drag. Jaw clenched exertion. | `generatedSprites/climb/` |
| 3 | climb | `climb_loop_02.png` | Mirror alternating step -- opposite hand pulls, opposite knee lifted. Same centerline and scale. Belly sways side to side. Cape shifts opposite pulling arm. Same effort expression. | `generatedSprites/climb/` |
| 4 | climb | `climb_exit.png` | Stepping off top edge -- hand on ledge, lead leg on platform, trailing leg on rung. Torso pitches forward. Belly leads onto platform. Cape trails and settles. Relieved but stern. | `generatedSprites/climb/` |
| 5 | crouch | `crouch_enter.png` | Lowering into compact stance -- knees bending, hips dropping, torso tilts forward. Belly compresses toward thighs. Cape folds and bunches. Alert caution, brows lowered. | `generatedSprites/crouch/` |
| 6 | crouch | `crouch_hold.png` | Stable low profile -- heels grounded, knees deep, torso compact. Belly compressed with wobble. Cape in tight fold with idle drift. Strong silhouette. Tense vigilance. | `generatedSprites/crouch/` |
| 7 | crouch | `crouch_exit.png` | Rising from low stance -- legs extending, torso lifting, arms opening. Belly rebounds upward. Cape unfolds to drape. Transitions to idle. Determined neutral scowl. | `generatedSprites/crouch/` |

**After exporting:** `npm run build:sprites`

### Quality Check -- Batch 2

- [ ] Climb loop frames alternate cleanly (loop_01 -> loop_02 -> loop_01)
- [ ] Climb enter/exit transition naturally from/to standing
- [ ] Crouch hold reads as "ducking" at small game scale
- [ ] Crouch enter -> hold -> exit flows without jitter
- [ ] Character scale matches Batch 1 frames

---

## Batch 3 -- Crawl (4 frames)

Low-profile ground traversal. Validate loop cycle.

| # | Action | Filename | Prompt Block | Save To |
|---|--------|----------|--------------|---------|
| 1 | crawl | `crawl_start.png` | Transition from crouch to crawl -- one hand plants ahead, opposite knee sliding forward. Torso near thigh line. Belly drags low. Cape tucks tight. Focused, slightly embarrassed grit. | `generatedSprites/crawl/` |
| 2 | crawl | `crawl_loop_01.png` | RIGHT hand and LEFT knee advance, opposite pair supports. Torso low to ground. Belly lags then settles. Cape trails backward compressed. Strained determination. | `generatedSprites/crawl/` |
| 3 | crawl | `crawl_loop_02.png` | Mirror -- LEFT hand and RIGHT knee advance. Same scale and anchor. Belly sways side-to-side. Cape shifts opposite hand. Clenched mouth. Loops back to crawl_loop_01. | `generatedSprites/crawl/` |
| 4 | crawl | `crawl_stop.png` | Decelerating -- hands drawing back, knees tucking, torso lifting toward crouch. Belly compresses then rebounds. Cape settles close. Hands off to crouch_hold. Relieved but alert. | `generatedSprites/crawl/` |

**After exporting:** `npm run build:sprites`

### Quality Check -- Batch 3

- [ ] Crawl loop frames cycle smoothly
- [ ] Crawl start transitions from crouch_hold
- [ ] Crawl stop transitions into crouch_hold
- [ ] Character clearly lower than crouch pose
- [ ] Belly visible and expressive in low posture

---

## Batch 4 -- Attack (5 frames)

Combat punch sequence. Validate windup -> strike -> recovery arc.

| # | Action | Filename | Prompt Block | Save To |
|---|--------|----------|--------------|---------|
| 1 | attack | `attack_windup.png` | Anticipation coil -- hips/shoulders twist back, striking arm pulled far behind, knees bent. Belly and chest twist with squash. Cape gathers behind. Fierce scowl, teeth clenched. | `generatedSprites/attack/` |
| 2 | attack | `attack_strike_01.png` | Explosive release -- fist shooting forward, rear heel lifting. Belly lags then snaps forward. Cape trails behind. Side-view impact line readable. Aggressive shout face. | `generatedSprites/attack/` |
| 3 | attack | `attack_strike_02.png` | Full extension impact -- fist at max reach, torso stretched, hips forward, support leg braced. Squash at shoulder and belly. Cape widest arc. Strongest contact frame. | `generatedSprites/attack/` |
| 4 | attack | `attack_recovery_01.png` | Recoil -- striking arm retracting, torso rotating back. Belly overshoots past center. Cape swings forward from inertia. Tight grimace, effort visible. | `generatedSprites/attack/` |
| 5 | attack | `attack_recovery_02.png` | Controlled reset -- feet grounded, torso neutral, arms to ready stance. Belly and cape settle. Compatible with transition to idle/walk/run. Default grumpy determination. | `generatedSprites/attack/` |

**After exporting:** `npm run build:sprites`

### Quality Check -- Batch 4

- [ ] Windup reads as "winding up" not idle
- [ ] Strike frames show clear forward punch extension
- [ ] Recovery settles naturally into idle-compatible pose
- [ ] Impact frame (strike_02) reads at small scale
- [ ] Full sequence: windup -> strike_01 -> strike_02 -> recovery_01 -> recovery_02 no pops

---

## Final Validation

After all 4 batches are complete and `build:sprites` has run:

- [ ] Run `npm run dev` and test all actions in-game
- [ ] Walk animation loops without stutter
- [ ] Skid plays on direction change at speed
- [ ] Climb plays on wall contact
- [ ] Crouch/crawl plays when pressing down
- [ ] Attack plays on Z key press
- [ ] No animation "pops" between any state transitions
- [ ] Character scale consistent across ALL actions
- [ ] All sprites face right (left via engine flipX)
