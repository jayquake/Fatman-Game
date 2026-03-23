# Fatman Sprite Prompts V3 — Full Character Overhaul

All prompts use **#00FF00** chroma-key background. Complex animations use two prompts (A + B) of 8 frames each for 16 total. Prompt B continues seamlessly from Prompt A's final frame.

Previous versions: [V2 (green chroma)](PROMPTS-FATMAN-V2.md) · [V1 (grey ground)](PROMPTS-MOVEMENT.md)

---

## Shared Character Reference (V3 Enhanced)

Paste this block into every prompt's Character Reference section.

```text
A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall. Every detail below must appear in EVERY frame.

HEAD
- Bright yellow full-head mask — smooth, matte, covers skull entirely to the jawline. No hair, no ears visible.
- Two circular BLUE pads sit where the ears would be, flush against the mask like headphone cups. Each pad is roughly fist-sized.
- Thick, dark, angry eyebrows — heavy and expressive, they shift with emotion (furrow when straining, rise when surprised, pinch when focused).
- Wide scowling mouth — default expression is a determined frown showing clenched teeth. Lips are visible. The scowl shifts per-frame (gritted teeth for effort, slight smirk for confidence, open yell for impact).
- Jaw is wide and blocky beneath the mask. Chin juts forward slightly.

TORSO
- Dark teal quilted bodysuit — the quilting forms a DIAMOND CROSS-HATCH pattern across the entire suit. Each diamond cell is roughly 1cm at character scale.
- The fabric is thick and padded — it compresses visibly at bent joints and stretches taut over the belly when inflated.
- The suit covers everything from neck to wrists to ankles. No skin visible except the face below the mask.
- BELLY: Large, round, prominent. It leads the body in motion (swings forward when running, drops when crouching, wobbles 1-2 frames after sudden stops). The belly is THE signature physics element.

BELT
- Brown leather belt sits at the natural waist, ABOVE the belly's widest point.
- Circular golden buckle stamped with a bold capital "F" — the buckle catches light and glows faintly gold during power moves, bright gold at impact moments.
- The belt creaks and shifts as the belly expands/contracts beneath it.

ARMS
- Chunky, puffy, segmented like the Michelin Man tire mascot. Three distinct puffy rolls per arm (upper arm, forearm, wrist area), each made of the same quilted dark teal fabric.
- Brown leather strap bands wrap tightly at each joint — shoulder, elbow, wrist. The straps create visible pinch points between the puffy segments.
- When arms bend: segments on the inside COMPRESS (diamond pattern tightens), segments on the outside STRETCH (diamonds widen). When arms extend or punch: segments PULL APART with thin gaps of dark shadow between rolls, straps stretch thin.
- Arms are thick — each upper arm is nearly the diameter of the character's head.

GLOVES
- Oversized bright yellow gloves matching the mask color. Matte finish.
- Each fist is roughly the SIZE OF HIS HEAD — comically large, like cartoon boxing gloves.
- Fingers are thick and stubby when open. When clenched, the fist is a solid yellow sphere with knuckle ridges.

LEGS
- Same chunky segmented construction as arms — three puffy quilted rolls per leg (thigh, shin, ankle area).
- Same brown leather strap bands at hip, knee, ankle joints.
- Same compression/stretch behavior at joints as arms.
- Legs are THICK — thighs wider than the head.

BOOTS
- Oversized dark red-brown leather boots. Chunky, rounded, heavy-looking.
- Each boot is nearly as wide as the character's head. Steel-toed look with a rounded cap.
- Soles are thick and flat — built for stomping. Visible tread when feet are off ground.
- Boots are the heaviest-looking element — they anchor every pose with visual weight.

CAPE
- Red fabric cape attached at BOTH shoulders with small gold clasps.
- Length reaches to just above the backs of the knees when at rest.
- The cape reacts to motion with a 1-frame delay:
  - Moving RIGHT → cape trails LEFT
  - Moving UP → cape trails DOWN
  - Sudden stop → cape billows FORWARD past the body, then settles
  - Standing still → cape hangs with gentle sway
- Cape fabric is lighter than the suit — it flutters more easily and shows wind ripples.
```

---

## Shared Critical Image Rules (V3)

Adjust frame count per animation. Paste into every prompt.

```text
## CRITICAL IMAGE RULES
- All N poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered horizontally within each cell
- Character's feet are at the same Y position across all N poses (unless the animation description specifies airborne vertical variation)
- SILHOUETTE TEST: Each frame's silhouette alone should clearly telegraph what the character is doing — avoid ambiguous or overlapping limb positions
- WEIGHT: This character is HEAVY. Every motion should convey mass — deep bends under load, slow follow-through on soft tissue, deliberate planted footwork
```

---

## Shared 2-Prompt Continuity Rules

For animations that use Prompt A + Prompt B, add this to Prompt B's Consistency Rules:

```text
- CONTINUITY: Pose 1 of this sheet MUST match Pose 8 of the FIRST sheet (Prompt A) exactly — same body angle, same limb positions, same expression, same cape/belly state. This is a direct continuation, not a new sequence.
```

---

# BATCH 1 — Core Movement

---

## 1. Idle (Fighter Ready) — 16 frames (loop, 4 fps)

### Prompt A — Frames 1-8: Inhale Arc

```
Generate a sprite sheet image of a character in 8 idle fighter-stance poses showing the first half of a breathing-puff intimidation cycle (inhale arc).

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered horizontally within each cell
- Character's feet are at the same Y position across all 8 poses
- SILHOUETTE TEST: Each frame's silhouette alone should clearly telegraph what the character is doing
- WEIGHT: This character is HEAVY. Every motion should convey mass

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth with clenched teeth. No hair.
- Body: Dark teal quilted bodysuit with visible diamond cross-hatch pattern covering torso, arms, legs entirely. Large, round, prominent belly.
- Belt: Brown leather belt at waist with circular golden "F" buckle that catches light during power moments.
- Arms: Chunky, puffy, Michelin-Man segmented. Three rolls per arm in quilted dark teal. Brown leather strap bands at shoulder, elbow, wrist joints. Compress when bent, stretch when extended.
- Gloves: Oversized bright yellow, each fist roughly head-sized.
- Legs: Same chunky segmented construction as arms. Brown leather straps at hip, knee, ankle.
- Boots: Oversized dark red-brown leather, chunky and rounded, heavy flat soles.
- Cape: Red fabric attached at both shoulders, reaches backs of knees, reacts to motion with 1-frame delay.

## Context

This is the COMBAT IDLE — the default stance when the player stands still. Fatman stands in a low boxer's guard and performs a slow, intimidating BREATHING PUFF cycle: he inhales deeply, inflating his body like a pufferfish, holds the expanded state, then exhales and deflates back to normal. This first prompt covers the INHALE ARC — from baseline through maximum inflation through the held-breath peak.

The puffing should make him look like he's swelling with coiled power. It's both intimidating and slightly comical — a fat guy inflating himself like a balloon to look even bigger and meaner.

## The 8 Poses (left to right)

POSE 1 — FIGHTER BASELINE:
Facing right in a boxer's ready stance. Knees bent 15 degrees, center of gravity low and forward — 60% of weight on the balls of his feet. LEFT fist forward at chin height as a jab guard, fingers wrapped tight, yellow glove angled 20 degrees inward. RIGHT fist tucked back near the right cheek, elbow pinned to ribs — the loaded power hand. Shoulders slightly hunched forward, traps engaged. Torso angled 15 degrees (right shoulder pulled back). Cape hangs behind with slight tension — pulled taut across the right shoulder from the twisted stance, left side drapes naturally. "F" buckle at normal gold — no glow. Belly at rest position: round, prominent, hanging slightly over the belt. Quilted diamond pattern at normal density. Expression: fierce determination — brow low creating a shadow over the eyes, teeth showing in a locked jaw, nostrils slightly flared. This is the REFERENCE POSE — all proportions measured from here.

POSE 2 — MICRO-SETTLE:
Nearly identical to Pose 1. Subtle shift: weight rocks back 5% onto heels for a micro-beat, like a boxer resettling between exchanges. Left guard fist drops 1 inch, then is coming back up. Cape sways 2 inches right from the weight shift. Belly has the faintest forward sway from the rock-back — center of mass adjusting. Expression unchanged. This frame prevents the loop from feeling robotic by adding human micro-movement before the inhale begins.

POSE 3 — INHALE ONSET:
Breath begins. Chest starts to EXPAND — ribcage pushes outward 5%. The quilted teal fabric across the chest begins to stretch, diamond pattern spacing increasing by 10% on the upper torso. Shoulders START to rise — traps pulling them upward 0.5 inches. Belly begins its forward swell: the bottom curve pushes out 8% from baseline, fabric tightening across the front. Belt starts to creak — "F" buckle catches light with a faint warm gold gleam. Arms still in guard but the expanding torso pushes elbows outward 5 degrees. Cape lifts 1 inch off the back as the upper body expands against it. Expression intensifies — nostrils flare wider, brow furrows deeper, jaw clenches harder. The inhale is just STARTING but already reads as building power.

POSE 4 — HALF INFLATION:
Midpoint of the inhale. Body is visibly 8% wider than Pose 1. Chest barrel-round and expanded — the quilted diamond pattern is clearly stretched wider, gaps between diamonds increased 20%. Shoulders 1 inch higher, wider apart. Belly has swelled forward and outward significantly — now protruding 15% past baseline, fabric taut, the bottom curve of the belly is rounder and more prominent. Brown leather belt straps on the legs look slightly snugger as the thighs plump from held breath tension. "F" buckle glowing soft gold. Arms pushed outward from torso expansion — elbows now 10 degrees wider, fists maintaining guard but slightly higher from rising shoulders. Cape pushed outward by expanding back, fabric tense. Puffy arm segments look rounder and tighter — the compression from inflation pushes air into the extremities. Expression: maximum focus — eyes slightly wider, brow at peak furrow, mouth opens slightly to show the inhale effort, teeth gritted behind parted lips.

POSE 5 — NEAR-PEAK INFLATION:
Body at 12% wider than baseline — approaching maximum puff. Chest fully barrel-round, quilted diamond pattern stretched to maximum — diamonds elongated horizontally, brown stitching visible between them. Shoulders at peak height, traps bulging. Belly at near-maximum swell — 25% forward of baseline, underside round and taut like a medicine ball, the diamond quilting stretched smooth across the front. Belt pulled to maximum tension — "F" buckle at bright gold glow, leather creaking visually (slight buckle cant). All Michelin-Man arm and leg segments at peak roundness — the puffy rolls are drum-tight against the brown strap bands, straps digging into the inflated fabric creating deeper pinch lines. Gloves pushed wider apart by the ballooning torso. Cape fully pushed out by the expanded back — fabric taut, no drape, pulled tight across shoulder width. Boots flat and planted — the ONLY thing that hasn't changed size; they anchor the pose with stability. Expression: intimidation — chin tucked slightly, looking UP from under the heavy brow, mouth pulled into a fierce snarl. He looks like a pufferfish trying to scare off a predator.

POSE 6 — MAXIMUM PUFF:
PEAK INFLATION. Body at 15% wider than Pose 1 — maximum expansion. He has PUFFED UP to maximum size. Every element at peak stretch: chest barrel-round, belly at 30% forward swell (the biggest single element in the frame — a massive round teal dome), diamonds stretched to maximum, straps at maximum tension with deep indentation into the puffy segments. Shoulders at peak width and height. "F" buckle at PEAK GLOW — bright warm gold, almost white-gold at center. Cape stretched to absolute limit across the back — fabric flat and taut with no wrinkles, pulled to the edges of his expanded width. Arms forced outward, guard still maintained but fists now 20% wider apart than Pose 1. He is visually a SPHERE with limbs — the roundest, widest, most inflated he gets. Expression: peak intimidation — eyes burning, teeth fully bared in a power snarl, brow creating deep shadow. He holds this like a cobra spreading its hood. This is the apex frame of the idle cycle.

POSE 7 — HELD BREATH (COILED POWER):
Same expanded size as Pose 6 but with a different energy. He's HOLDING the breath, not still inhaling. Micro-bounce: body shifts 3% upward — he rises slightly onto the balls of his feet from the internal pressure, adding 0.5 inches of height. Fists clench TIGHTER in guard — knuckle ridges visible on the yellow gloves. Left jab fist rotates 5 degrees, loading a potential strike. Cape has a subtle flutter from the held tension — one beat of ripple through the fabric. "F" buckle maintains peak glow with a subtle pulse. Belly sustains maximum swell with a micro-oscillation — the slightest quiver visible in the fabric, like a drum skin vibrating. Expression shifts subtly: snarl relaxes 5% into a controlled, confident grimace — he's mastering the held power rather than straining for it. This frame sells "coiled spring" — maximum potential energy.

POSE 8 — EXHALE ONSET:
The turn. Breath begins to release — chest starts its first 3% contraction. Shoulders drop 0.25 inches. The belly holds its maximum swell (it deflates LAST — 1-beat lag behind the torso). Quilted diamond pattern on the chest just beginning to tighten back. Arm segments maintaining their inflated roundness (they deflate on 2-beat lag). Cape relaxes 5% — first wrinkle returns at the center of the back. "F" buckle glow dims 10% from peak. Feet settle flat from the micro-rise. Fists relax 5% in the guard. Expression: the fierce snarl softens to a determined frown as the held tension begins its release. This is the TRANSITION FRAME — Prompt B continues from here.

## Consistency Rules
1. Same character design, same scale, same costume details in every pose — mask color, pad placement, quilting pattern, strap positions identical
2. This is a COMBAT IDLE — fists stay in a boxer's guard throughout, NEVER dangling at sides or behind the body
3. The inflation cycle is the STAR of this animation: Poses 1-2 baseline, 3-5 inflating progressively, 6-7 peak hold, 8 exhale onset
4. Inflation is measured from Pose 1 baseline: 5% (P3), 8% (P4), 12% (P5), 15% (P6-7), 14% (P8)
5. BELLY leads inflation (swells first) and will trail deflation (deflates last) — in this prompt the belly only starts, peaks, and holds
6. Michelin-Man segments inflate: normal → rounder → drum-tight against straps → straps dig in
7. "F" buckle glow arc: none (P1-2), faint (P3), soft (P4), bright (P5), peak (P6-7), dimming (P8)
8. Cape reacts to body volume: hangs naturally (P1-2), lifts as back expands (P3-4), pulled taut (P5-7), relaxing (P8)
9. Expression arc: determined (P1-2), intensifying (P3-4), intimidating snarl (P5-6), controlled confidence (P7), releasing (P8)
10. Feet FLAT and PLANTED in every frame except the micro-rise in P7
11. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Exhale and Settle Arc

```
Generate a sprite sheet image of a character in 8 idle fighter-stance poses showing the second half of a breathing-puff intimidation cycle (exhale and settle arc).

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered horizontally within each cell
- Character's feet are at the same Y position across all 8 poses
- SILHOUETTE TEST: Each frame's silhouette alone should clearly telegraph what the character is doing
- WEIGHT: This character is HEAVY. Every motion should convey mass

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth with clenched teeth. No hair.
- Body: Dark teal quilted bodysuit with visible diamond cross-hatch pattern covering torso, arms, legs entirely. Large, round, prominent belly.
- Belt: Brown leather belt at waist with circular golden "F" buckle that catches light during power moments.
- Arms: Chunky, puffy, Michelin-Man segmented. Three rolls per arm in quilted dark teal. Brown leather strap bands at shoulder, elbow, wrist joints. Compress when bent, stretch when extended.
- Gloves: Oversized bright yellow, each fist roughly head-sized.
- Legs: Same chunky segmented construction as arms. Brown leather straps at hip, knee, ankle.
- Boots: Oversized dark red-brown leather, chunky and rounded, heavy flat soles.
- Cape: Red fabric attached at both shoulders, reaches backs of knees, reacts to motion with 1-frame delay.

## Context

This is the SECOND HALF of the combat idle breathing cycle. In the first sheet (Prompt A), the character inhaled and puffed up to maximum inflation (15% wider than baseline). NOW he exhales — the body deflates, the belly settles with a wobble overshoot, and everything returns to baseline for a seamless loop.

## The 8 Poses (left to right)

POSE 1 — EXHALE CONTINUES (continuation of Prompt A, Pose 8):
Body has deflated to 12% wider than baseline (down from 15% peak). Chest contracting — diamond pattern tightening back. Shoulders dropping toward normal height. BELLY STILL AT NEAR-PEAK SWELL — it trails the torso by 1 beat, still at 25% forward of baseline even though the chest has started deflating. This creates a visible disconnect: the upper body is shrinking but the gut still bulges. Arm segments still rounded but beginning to soften — straps loosening 10%. Cape has returned to slight drape, first wrinkles visible. "F" buckle glow at 70%. Fists in guard, position settling back toward Pose 1 baseline. Expression: determined but relaxing from the snarl — jaw unclenching, brow softening from its deepest furrow.

POSE 2 — MID-DEFLATION:
Body at 8% wider than baseline. Chest nearly back to normal — diamond pattern approaching baseline density. Shoulders at normal height. BELLY NOW DEFLATING — dropping from 25% swell to 15%, the underside of the belly starting to sag back toward its resting curve. The quilted fabric across the belly has visible slack for the first time — diamonds compressing from their stretched state, creating slight fabric bunching at the sides. Belt eases — "F" buckle settles back to center, glow at 40%. Michelin-Man arm segments clearly deflating — straps at comfortable snugness, no longer digging in. Left jab guard drops 0.5 inches as shoulder lowers. Cape draping naturally, gentle sway leftward from the deflation-induced air current. Expression: alert determination — back to combat readiness rather than intimidation display.

POSE 3 — NEAR-BASELINE:
Body at 3% wider than baseline — almost fully deflated. Chest at normal proportions. Belly overshoots: it has deflated PAST its resting position to 5% BEHIND baseline — pulled inward slightly, like a deflated balloon going concave before bouncing back. This overshoot is the KEY PHYSICS FRAME — it shows the belly has momentum and doesn't just stop at neutral. The belt sags slightly as the belly pulls back beneath it. "F" buckle glow at 15% — almost out. All arm and leg segments at normal roundness, straps at default snugness. Cape hangs at rest. Fists back at baseline guard height and width. Expression: neutral determined — baseline combat face.

POSE 4 — BELLY BOUNCE-BACK:
Body at baseline width. BELLY REBOUNDS from its overshoot — it bounces forward to 8% past baseline, wobbling like gelatin. This is the jelly-belly physics frame: the rest of the body is at baseline but the belly has OVERSHOT forward from the rebound, creating a comical lag. The quilted fabric across the belly is stretched slightly forward again. Belt pulled forward 5 degrees by the belly bounce. "F" buckle at 5% glow — last flicker. Cape sways forward 1 inch from the belly's forward momentum. Arms unchanged at guard. Expression: the faintest micro-reaction to the belly wobble — a barely perceptible tightening of the jaw, as if he's aware of and slightly annoyed by his own belly physics.

POSE 5 — SECONDARY WOBBLE:
Body at baseline. Belly overshoots BACKWARD again — now at 3% behind baseline, a smaller version of the Pose 3 overshoot. This secondary oscillation is smaller amplitude (3% vs 5% initial) — the wobble is dampening. Belt settles back to center. "F" buckle glow fully extinguished — normal gold. Cape settles to hang position. All segments at rest. Expression: unchanged determination.

POSE 6 — FINAL SETTLE:
Body at baseline. Belly does one LAST tiny forward bounce — 2% past baseline. Nearly invisible but it prevents the wobble from having an abrupt stop. This is the damped oscillation tail-end. Belt micro-shifts. Cape at rest. Everything else at Pose 1 baseline. Expression: steady combat focus.

POSE 7 — REST HOLD:
IDENTICAL to the original Pose 1 fighter baseline from Prompt A. Boxer's guard, weight distributed 60/40 on balls of feet, torso angled 15 degrees, cape hanging with slight tension, belly at true rest position, "F" buckle normal gold. Fierce determination expression. This frame exists as a clean rest beat before the loop restarts — the audience gets one frame of true stillness.

POSE 8 — PRE-LOOP MICRO-SHIFT:
Near-identical to Pose 7 but with the subtlest anticipatory shift — weight slides forward 2% onto the toes, as if the body is unconsciously preparing for the next inhale. Right power hand rotates 3 degrees in its guard position. Cape sways 0.5 inches from the micro-shift. This frame ensures the loop from Pose 8 back to Prompt A's Pose 1 feels organic rather than a hard cut. The body is never truly still — there's always a living micro-movement.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 of this sheet MUST match Pose 8 of the FIRST sheet (Prompt A) exactly — same body angle, same limb positions, same expression, same cape/belly state
3. BELLY PHYSICS are the star of this half: deflation overshoot (P3), bounce-back (P4), secondary wobble (P5), final settle (P6), rest (P7-8)
4. Belly amplitude dampens: 25% → 15% → -5% → +8% → -3% → +2% → 0% → 0%
5. Everything else reaches baseline by Pose 3 — only the BELLY continues oscillating through Pose 6
6. "F" buckle glow fades: 70% (P1), 40% (P2), 15% (P3), 5% (P4), 0% (P5-8)
7. The 16-frame loop (A1 through B8) must be SEAMLESS — B8 flows back to A1
8. Expression arc: releasing (P1-2), neutral determined (P3-6), baseline fierce (P7-8)
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 2. Walk Cycle — 16 frames (loop, 8 fps)

### Prompt A — Frames 1-8: Right Stride

```
Generate a sprite sheet image of a character walking in 8 poses showing one complete right-foot stride cycle.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered horizontally within each cell
- Character's feet are at the same Y position across all 8 poses
- SILHOUETTE TEST: Each frame's silhouette alone should clearly telegraph what the character is doing
- WEIGHT: This character is HEAVY. Every motion should convey mass — deep bends, deliberate footfalls

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth with clenched teeth. No hair.
- Body: Dark teal quilted bodysuit with visible diamond cross-hatch pattern covering torso, arms, legs entirely. Large, round, prominent belly.
- Belt: Brown leather belt at waist with circular golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented. Three rolls per arm in quilted dark teal. Brown leather strap bands at shoulder, elbow, wrist joints.
- Gloves: Oversized bright yellow, each fist roughly head-sized.
- Legs: Same chunky segmented construction as arms. Brown leather straps at hip, knee, ankle.
- Boots: Oversized dark red-brown leather, chunky and rounded, heavy flat soles.
- Cape: Red fabric attached at both shoulders, reaches backs of knees, reacts to motion with 1-frame delay.

## Context

This is a HEAVY WALK — not a jaunty stroll. Fatman walks like a man who weighs 400 pounds: each step is deliberate, each footfall carries impact, and the ground feels his presence. Arms swing naturally opposite to legs. The belly swings with a 1-beat lag behind the torso. The cape sways gently behind. This first prompt covers the RIGHT FOOT stride (right foot steps forward and pushes off).

## The 8 Poses (left to right)

POSE 1 — RIGHT HEEL STRIKE:
Facing right, mid-stride moment. RIGHT boot has just landed ahead — heel planted firmly, toes angled up 20 degrees, the thick sole making first contact. LEFT leg is behind, boot flat on the ground, big toe pushing off. Stride width is moderate — about 1.5x hip width (he doesn't take long strides, he takes WIDE, PLANTED ones). Body leans forward 5 degrees — just enough to show forward momentum, not aggressive. LEFT arm swings forward (opposite the right leg) — yellow fist at hip height, elbow bent 90 degrees, puffy forearm segment compressed on the inside of the bend. RIGHT arm swings behind — fist near right hip, arm mostly extended, puffy segments stretched. Cape trails gently left and behind from the forward walk momentum — a slight S-curve in the fabric. Belly sways forward — it's 1 beat ahead of the torso, pulled by the forward lean, belly bottom curve leading. "F" buckle visible at center. Expression: neutral determination — mouth set, brow level, eyes forward. Weight is transferring TO the right foot — you can feel the impact coming.

POSE 2 — RIGHT FOOT LOADING:
Weight ROLLS onto the right foot — boot now FLAT on the ground, bearing the full 400-pound load. The right knee bends 10 degrees deeper as it absorbs the weight — the right thigh's puffy segment COMPRESSES visibly under the load, diamond pattern tightening on top, stretching on bottom. LEFT foot behind, ONLY the toe tip still touches ground — about to peel off. This is the HEAVIEST frame — maximum downward force through one leg. Body is most upright here — the loading phase pushes him vertical. Arms at mid-swing, roughly at sides, transitioning between directions. Cape hangs centered, minimal sway. Belly catches up to torso — centered over hips, slight upward compression from the loading impact (the belly squashes 3% shorter vertically from the downward force). "F" buckle normal. Expression: unchanged. The key visual: the right leg is LOADED — bent, compressed, bearing everything.

POSE 3 — RIGHT SINGLE SUPPORT:
Full weight on RIGHT foot, flat and stable. LEFT leg has lifted off the ground — knee drives forward, boot 3 inches above the ground (barely clears — he's too heavy for high steps). The left boot hangs with toe pointing slightly down from gravity. RIGHT leg is the sole support — knee still bent, the single-support compression is visible in the thigh segment. Arms continuing their swing: RIGHT fist now moving forward, LEFT fist pulling back. Body upright — this is the TALLEST point in the step cycle, fully extended on the supporting leg. Cape sways gently right from the left leg's forward momentum. Belly shifts right slightly — center of mass adjusting over the planted right foot. Expression: steady forward gaze. The silhouette clearly shows one foot planted, one foot lifted.

POSE 4 — RIGHT PUSH-OFF PREPARATION:
RIGHT foot begins push-off — heel lifts off ground, weight shifts to ball of foot. LEFT leg swings further forward — knee leading, boot nearly reaching the ground ahead but not touching yet. Arms at full swing extent: RIGHT fist forward at chest height, puffy forearm segment stretched; LEFT fist back near left hip, arm extended, segments stretched. Body leans forward 5 degrees again — momentum building for the step transfer. Cape drifts backward from the lean. Belly swings LEFT — it lags the torso's rightward lean with a wobble in the opposite direction, creating a satisfying contrary motion. Right leg puffy segments stretching as the leg extends for push-off. Brown leather strap at the right knee pulled taut.

POSE 5 — WEIGHT TRANSFER MID-POINT:
The transition moment — weight is BETWEEN feet. RIGHT foot on ball/toes, pushing off. LEFT boot reaching forward, heel approaching but NOT YET touching the ground. For one frame, neither foot is fully planted — the closest this heavy character gets to airborne, but it reads as a transfer, not a float. Both legs at moderate extension. Arms crossing center — both near the body's midline, mid-swing. Body momentarily at true center, not leaning. Cape hangs at center with the faintest forward sway from the previous lean change. Belly at center — neutral position between its left and right sways. This frame is the BALANCE POINT of the cycle.

POSE 6 — LEFT HEEL STRIKE:
Mirror-logic of Pose 1 but for the LEFT foot. LEFT boot lands ahead — heel plants firmly, toes up 20 degrees. RIGHT foot behind, flat, toe pushing off. RIGHT arm swings forward (opposite the left leg), LEFT arm swings behind. Cape trails right and behind. Belly sways forward again — leading the torso. Same neutral determination expression. The stride width, lean angle, and body mechanics mirror Pose 1 but with left/right swapped.

POSE 7 — LEFT FOOT LOADING:
Mirror of Pose 2 for the LEFT foot. Weight rolls onto the left boot — flat, bearing full load. LEFT knee bends and absorbs, left thigh segment COMPRESSES under the weight. RIGHT foot behind, only toe tip touching, about to lift. Arms at mid-swing transition. Most upright frame. Belly squashes 3% vertically from loading impact. Cape centered. This is the second HEAVIEST frame.

POSE 8 — LEFT SINGLE SUPPORT:
Mirror of Pose 3 for the LEFT foot. Full weight on LEFT foot, flat and stable. RIGHT leg lifted — knee drives forward, boot barely clears ground. LEFT leg sole support, knee bent, thigh compressed. Arms continuing swing. Tallest point. Belly shifts left over the planted foot. Cape sways left. This frame transitions seamlessly to Prompt B.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. Walk is HEAVY and DELIBERATE — each footfall has weight, no bouncy float, no peppy stride
3. Belly swings with a 1-beat lag — when torso leans right, belly swings left (and vice versa), creating contrary motion
4. Arms swing OPPOSITE to legs naturally — right arm forward when left leg forward
5. Cape trails motion with 1-frame delay — gentle S-curve sway, never dramatic
6. Poses 1-4 (right stride) and 5-8 (left stride) are approximate MIRRORS
7. LOADING frames (P2, P7) show the heaviest compression — the planted leg's puffy thigh segment visibly compresses
8. Feet NEVER both fully off the ground — at worst, one is on toe-tip while the other is mid-air
9. The lifted foot barely clears the ground — 3 inches maximum, not a high-stepping march
10. Expression stays CONSISTENT: neutral determination throughout — the walk is routine, not dramatic
11. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Left Stride and Return

```
Generate a sprite sheet image of a character walking in 8 poses showing a left-foot stride cycle and return to baseline.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered horizontally within each cell
- Character's feet are at the same Y position across all 8 poses
- SILHOUETTE TEST: Each frame's silhouette alone should clearly telegraph what the character is doing
- WEIGHT: This character is HEAVY. Every motion should convey mass

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth with clenched teeth. No hair.
- Body: Dark teal quilted bodysuit with visible diamond cross-hatch pattern covering torso, arms, legs entirely. Large, round, prominent belly.
- Belt: Brown leather belt at waist with circular golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented. Three rolls per arm in quilted dark teal. Brown leather strap bands at shoulder, elbow, wrist joints.
- Gloves: Oversized bright yellow, each fist roughly head-sized.
- Legs: Same chunky segmented construction as arms. Brown leather straps at hip, knee, ankle.
- Boots: Oversized dark red-brown leather, chunky and rounded, heavy flat soles.
- Cape: Red fabric attached at both shoulders, reaches backs of knees, reacts to motion with 1-frame delay.

## Context

This is the SECOND HALF of the walk cycle. Prompt A ended with the character in LEFT SINGLE SUPPORT (weight on left foot, right leg swinging forward). This prompt continues through the left push-off, right heel strike, and a second set of strides with subtle variation to break mechanical repetition. The 16-frame loop must be seamless — Pose 8 flows back to Prompt A's Pose 1.

## The 8 Poses (left to right)

POSE 1 — LEFT PUSH-OFF PREPARATION (continuation of Prompt A, Pose 8):
LEFT foot begins push-off — heel lifts, weight to ball of foot. RIGHT leg swings forward — knee leading, boot reaching toward ground. Arms at full swing: LEFT fist forward at chest height, RIGHT fist back near hip. Body leans forward 5 degrees. Cape drifts backward. Belly swings RIGHT with a contrary-motion lag. Left leg segments stretching as the leg extends.

POSE 2 — WEIGHT TRANSFER:
Transition moment — weight between feet. LEFT on ball/toes pushing off, RIGHT heel approaching ground. Arms crossing center. Body momentarily upright. Cape at center. Belly at center neutral. Balance point of this stride.

POSE 3 — RIGHT HEEL STRIKE (VARIATION):
RIGHT boot lands — heel first, firm plant. LEFT foot behind, toe pushing off. This mirrors Prompt A's Pose 1 but with SUBTLE VARIATION: the forward lean is 3 degrees instead of 5 (slightly more upright this stride). The right arm's forward swing reaches 2 inches less height. Cape has a slightly different S-curve — the trailing edge curls inward rather than outward. Belly sway is identical physics but the wobble catches at a slightly different phase. These micro-variations prevent the 16-frame loop from looking like a simple 8-frame loop played twice.

POSE 4 — RIGHT LOADING (VARIATION):
Weight rolls onto right foot — full load. Mirrors A's Pose 2 with variation: the knee bends 8 degrees instead of 10 (he's settled into the walk rhythm, slightly less impact absorption). Left toe lifts 1 frame earlier. Arm swing slightly more relaxed — fists not as tight, fingers slightly open on the gloves. Cape bounce has different timing. Belly compression from loading is 2% instead of 3%.

POSE 5 — RIGHT SINGLE SUPPORT (VARIATION):
Full weight on right foot. Left leg lifted, knee forward. Mirrors A's Pose 3 with variation: the lifted left boot is 4 inches off ground instead of 3 — slightly more confident stride. Head angle tilts 2 degrees upward — he's looking slightly UP rather than dead ahead, as if surveying. Belly shift amount identical but timed 1-beat differently.

POSE 6 — RIGHT PUSH-OFF:
Right foot pushing off — ball of foot on ground, heel lifted. Left leg reaching forward. Arms at full swing. Cape drifts back. Belly contrary-motion swing left. Mirrors A's Pose 4.

POSE 7 — PRE-LOOP TRANSFER:
Weight between feet, transitioning. This mirrors A's Pose 5 (the balance point) but with the body 1% more forward-leaning — unconsciously preparing for the next full cycle. Arms crossing center. Belly and cape at neutral center.

POSE 8 — LEFT HEEL STRIKE (LOOP POINT):
LEFT boot lands heel-first — this is the EXACT mirror-position of Prompt A's Pose 1 shifted to the left foot. When the animation loops back to A's Pose 1 (right heel strike), the left foot in this frame becomes the push-off foot and the right becomes the landing foot. The transition must be SEAMLESS. Same 5-degree forward lean, same arm swing angles (now LEFT arm back, RIGHT arm forward), same cape trail angle (mirrored), same belly lead. Expression: same neutral determination as every frame.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 of this sheet MUST match Pose 8 of the FIRST sheet (Prompt A) exactly — same body angle, same limb positions, same expression, same cape/belly state
3. Poses 3-5 are SUBTLE VARIATIONS of their Prompt A counterparts (P1-3) — same mechanics, micro-differences in lean angle, arm height, cape curl, and boot lift height
4. These variations prevent the 16-frame loop from looking like an 8-frame loop repeated
5. Walk remains HEAVY and DELIBERATE throughout — no change in energy or pace
6. Belly contrary-motion and cape 1-frame-delay rules apply identically
7. Pose 8 must flow seamlessly back to Prompt A's Pose 1 — the loop point
8. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 3. Run Cycle — 16 frames (split: start 4, loop 8, stop 4; 12 fps)

### Prompt A — Frames 1-8: Startup Through Early Loop

```
Generate a sprite sheet image of a character in 8 heavy running poses showing a run startup through the beginning of a run loop.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered horizontally within each cell
- Character's feet are at the same Y position across all 8 poses
- CRITICAL: At least one foot must be ON THE GROUND in EVERY frame. This character is too heavy to have an aerial phase while running. This is a grounded power charge, NOT a sprint.
- WEIGHT: This character is HEAVY. He CHARGES like a locomotive, not sprints like a track runner.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth with clenched teeth. No hair.
- Body: Dark teal quilted bodysuit with visible diamond cross-hatch pattern covering torso, arms, legs entirely. Large, round, prominent belly.
- Belt: Brown leather belt at waist with circular golden "F" buckle that catches light during power moments.
- Arms: Chunky, puffy, Michelin-Man segmented. Three rolls per arm in quilted dark teal. Brown leather strap bands at shoulder, elbow, wrist joints.
- Gloves: Oversized bright yellow, each fist roughly head-sized.
- Legs: Same chunky segmented construction as arms. Brown leather straps at hip, knee, ankle.
- Boots: Oversized dark red-brown leather, chunky and rounded, heavy flat soles.
- Cape: Red fabric attached at both shoulders, reaches backs of knees, reacts to motion with 1-frame delay.

## Context

Fatman transitions from standing to a full-speed grounded run. Frames 1-4 are the STARTUP (play once when the run begins), frames 5-8 are the first half of the RUN LOOP. The startup shows him leaning into the run with increasing commitment. The run loop shows a heavy, grounded, powerful charge — like a bowling ball with legs.

## The 8 Poses (left to right)

POSE 1 — LEAN-IN (start frame 1):
Standing position transitioning to run. Body begins tilting forward from the hips — torso at 8 degrees forward lean. RIGHT foot takes a short, choppy first step forward — boot barely ahead of the body, flat on ground, more of a shuffle than a stride. LEFT foot flat behind, stable. Arms beginning to pump — LEFT fist rising to waist height, RIGHT pulling back. Cape just starting to react — lifting off the back 1 inch. Belly shifts forward from the lean — leading the motion by 5%. "F" buckle catches first hint of golden glow. Expression shifts from idle to focused effort — brow drops, jaw sets, eyes narrow. He's COMMITTING to the run.

POSE 2 — BUILDING MOMENTUM (start frame 2):
Forward lean increases to 15 degrees — he's leaning INTO the run now, weight driving forward. RIGHT foot pushes off, LEFT foot takes a longer step ahead — boot landing heel-first with visible purpose. Stride is wider than Pose 1 but still not full speed. Arms pump higher — LEFT fist at chest height, RIGHT pulled back to hip. The body is lower — knees bending deeper as he builds power. Cape now streaming behind at 30 degrees from vertical. Belly bounces forward from the increasing speed — it leads the torso by 10%, swinging with momentum. "F" buckle glow brightening. Expression: gritted teeth, brow furrowed, cheeks puffed slightly from exertion. Each Michelin-Man leg segment compresses and stretches with the deeper knee bends.

POSE 3 — NEAR FULL SPEED (start frame 3):
Lean at 18 degrees — nearly at run-lean maximum. Full stride length now — RIGHT boot SLAMS down ahead with authority, heel strike that conveys impact. LEFT foot behind, toe pushing off hard. Arms at full pump — cycling fast, LEFT fist forward at chin height, RIGHT fist far back past hip. Body is at running height — lower than walk, knees bending deeper. Cape streams behind at 50 degrees — fully reacting to speed. Belly at full run-bounce amplitude — swinging forward 15% past baseline, the quilted fabric stretched across the front. Dust suggested at the landing foot (white speed marks near the boot). "F" buckle at medium glow. Expression: full effort — teeth bared in exertion, brow deeply furrowed, eyes burning forward. He's almost at full speed.

POSE 4 — FULL SPEED ACHIEVED (start frame 4 / loop transition):
Maximum lean of 20 degrees — this is his running angle. Full stride, full arm pump, full speed. This pose is the TRANSITION into the loop — it's the first frame that represents sustained running rather than acceleration. LEFT boot lands heel-first in a wide, powerful stride. RIGHT foot behind, pushing off. Arms at maximum pump amplitude. Cape fully streaming behind at 60 degrees. Belly at full run-bounce, leading the torso. "F" buckle at steady medium-bright glow. Expression locked into sustained effort — teeth gritted, brow set, focused. All segments compressing and stretching rhythmically. This frame could be the start of the looping section.

POSE 5 — RIGHT HEEL STRIKE (loop frame 1):
The run loop begins. RIGHT boot SLAMS down heel-first — heavy, stomping, POWERFUL footfall. The thick sole impacts flat. LEFT boot behind, flat on ground, toe pushing off. BOTH feet on ground — widest stride stance, double support. Body at sustained 20-degree forward lean. Arms pump HARD opposite to legs: LEFT fist forward at chest height, elbow bent 90 degrees; RIGHT fist pulled far back past the hip, arm nearly extended. Quilted arm segments compress on the bent left arm (diamonds tight), stretch on the extended right arm (diamonds wide, straps thinning). Cape streams behind at full extension. "F" buckle steady bright glow. Belly PUSHES forward ahead of hips — 15% forward overhang, momentum-driven, the belly's bottom curve is the most forward element of the body. Expression: EFFORT — gritted teeth visible, brow creating deep shadow, jaw muscles visible through the mask, cheeks slightly puffed. Boots FEEL heavy — you can sense each footfall shaking the ground.

POSE 6 — RIGHT LOADING (loop frame 2):
Weight ROLLS onto RIGHT foot — boot now flat, bearing full mass. LEFT foot still on ground but only toe tip touches, about to peel off. Right knee absorbs the weight — bends 15 degrees, right thigh segment COMPRESSES visibly (25% shorter, 15% wider), diamond pattern crushed tight on the top of the thigh, straps groaning. This is the HEAVIEST frame of the loop — maximum downward force through one leg. Arms at mid-swing, transitioning. Cape settles 5 degrees from maximum. Belly catches up to the torso — squashes 5% vertically from the loading impact, then immediately begins bouncing outward. "F" buckle pulsing at the downforce moment. Expression sustained effort.

POSE 7 — RIGHT SINGLE SUPPORT (loop frame 3):
Full weight on RIGHT foot, flat and firm. LEFT leg swings forward — knee drives ahead aggressively, boot BARELY clears the ground (2-3 inches, NOT a high kick). The left boot hangs heavy, toe pointing down from gravity pull. Right standing leg slightly bent, sole support, thigh segment bearing all load. Arms continue swap: RIGHT fist now driving forward, LEFT pulling back hard. Body maintains 20-degree lean. Cape maintains stream. Belly sways RIGHT — shifting center of mass over the planted right foot, contrary to the left leg's forward swing. Expression holds.

POSE 8 — RIGHT PUSH-OFF (loop frame 4):
RIGHT foot pushes off — ball of foot on ground, heel just lifted 2 inches. LEFT boot reaching forward, heel approaching ground (very close, not touching yet). Arms at near-full swap: RIGHT fist forward, LEFT fist back. Body drives forward — lean maintained. Cape flares slightly from the push-off energy. Belly leads the torso, swinging LEFT in contrary motion as the body weight shifts. "F" buckle steady. Expression holds sustained effort. This frame transitions to Prompt B.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. GROUNDED ALWAYS — at least one boot flat on the ground in EVERY frame. He charges like a tank, NEVER leaves the ground while running
3. Frames 1-4 (startup) show INCREASING lean, stride length, arm pump, and speed — acceleration arc
4. Frames 5-8 (loop) are at SUSTAINED maximum values — no acceleration, steady state
5. Running lean is 20 degrees at full speed — he leans INTO the run with his full weight
6. Arms swing OPPOSITE to legs with visible segment compression/stretch
7. Belly and cape lag 1 beat — belly leads forward, cape trails behind, both at larger amplitude than walking
8. LOADING frames (P2 build, P6 loop) show maximum compression in the weight-bearing thigh
9. Lifted feet barely clear ground — 2-3 inches max, heavy character
10. Expression shows SUSTAINED EFFORT in every frame — this isn't easy for him, it's a power move
11. "F" buckle glow builds during startup (P1-4), sustains during loop (P5-8)
12. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Loop Completion and Stop

```
Generate a sprite sheet image of a character in 8 heavy running poses showing the second half of a run loop and a run-stop deceleration.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered horizontally within each cell
- Character's feet are at the same Y position across all 8 poses
- CRITICAL: At least one foot must be ON THE GROUND in EVERY frame.
- WEIGHT: This character is HEAVY. Stopping has MOMENTUM — he can't just halt instantly.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

This continues the run. Frames 1-4 are the SECOND HALF of the run loop (left stride, mirroring Prompt A's frames 5-8 for the right stride). The loop section is A5-A8 + B1-B4 = 8 frames total. Frames 5-8 are the STOP SEQUENCE (play once when the player releases the run key) — deceleration from full speed to standing.

## The 8 Poses (left to right)

POSE 1 — LEFT HEEL STRIKE (loop frame 5, continuation of Prompt A Pose 8):
Mirror of A's Pose 5 for the LEFT foot. LEFT boot SLAMS down heel-first — heavy stomping footfall. RIGHT boot behind, flat, toe pushing off. Both feet on ground — double support. Body at 20-degree lean. Arms pumped: RIGHT fist forward, LEFT fist back (opposite of A5). Cape streams behind. Belly pushes forward. "F" buckle steady bright glow. Expression: sustained effort. IDENTICAL mechanics to A5 but with left/right swapped.

POSE 2 — LEFT LOADING (loop frame 6):
Mirror of A's Pose 6. Weight rolls onto LEFT foot. LEFT thigh segment COMPRESSES under load. RIGHT toe tip on ground, about to lift. Heaviest frame. Arms transitioning. Belly squashes from impact.

POSE 3 — LEFT SINGLE SUPPORT (loop frame 7):
Mirror of A's Pose 7. Full weight on LEFT foot. RIGHT knee drives forward, boot barely clears ground. Standing left leg bent, bearing all load. Arms swapping. Belly shifts left over planted foot.

POSE 4 — LEFT PUSH-OFF (loop frame 8 / stop transition):
Mirror of A's Pose 8. LEFT foot pushing off, RIGHT boot reaching forward. Full arm swing. Lean maintained. When LOOPING, this flows back to A's Pose 5. When STOPPING, it transitions to Pose 5 below.

POSE 5 — BRAKING PLANT (stop frame 1):
The STOP begins. RIGHT boot PLANTS ahead with authority — flat, wide, angled 10 degrees outward like a brake. The foot is further forward than a normal stride — he's reaching out to arrest momentum. LEFT foot still behind on ball/toes. Body lean DROPS from 20 degrees to 12 degrees — he's pulling upright against his forward momentum. Arms SPREAD outward for balance — both fists out to the sides at hip height instead of pumping. Cape BILLOWS FORWARD past the body — it was trailing behind and the sudden deceleration sends it surging forward like a parachute. Belly SLAMS forward — momentum carries it to 20% forward overshoot, fabric stretching. "F" buckle glow dims to 50%. Expression: jaw clenches for braking effort, eyes widen slightly.

POSE 6 — DECELERATION (stop frame 2):
Body lean at 5 degrees — nearly upright. LEFT foot comes forward and plants WIDE — both feet now flat, wider than shoulder width, like a sumo wrestler's stance. Knees bent deep absorbing remaining momentum. Arms still out for balance but lowering. Cape has swung forward and is now AHEAD of the body — draped over the right shoulder, wrapping forward, beginning to settle. Belly still forward at 15% overshoot — it hasn't settled yet. "F" buckle glow at 20%. Expression: braking strain easing.

POSE 7 — MOMENTUM SETTLE (stop frame 3):
Body upright — 0 degrees lean, full stop achieved. Feet planted wide but beginning to gather closer. Arms dropping to sides. Cape SETTLES — swings backward from its forward overshoot, passing through center. Belly OSCILLATES back — it passes through center to 5% BEHIND baseline (the post-run overshoot, like the idle wobble). "F" buckle glow extinguished. Expression: relief mixed with determination — the run effort fading.

POSE 8 — STOP COMPLETE (stop frame 4):
Standing still. Feet at normal width. Arms at rest, fists loosely at sides or coming up toward idle guard. Cape drapes naturally behind with one last gentle sway. Belly returns to true center — final micro-wobble of 2% forward as it settles. "F" buckle normal gold. Expression: back to neutral determined — baseline face. This frame transitions cleanly to the idle animation.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly — same mechanics, left/right mirrored from A5
3. Loop section (P1-4) maintains ALL running constants: 20-degree lean, full arm pump, grounded always, maximum belly lead
4. Poses 1-4 mirror A's Poses 5-8 with left/right swapped — the 8-frame loop (A5-B4) covers one complete bilateral stride
5. Stop section (P5-8) shows DECELERATION: lean decreases (12→5→0→0), arm pump stops, stride shortens
6. Cape SURGES FORWARD on deceleration (P5-6) then SETTLES (P7-8) — Newton's first law
7. Belly OVERSHOOTS on stop (P5-6 forward, P7 backward, P8 settles) — same damped oscillation as idle
8. "F" buckle glow fades during stop: steady (P1-4), 50% (P5), 20% (P6), off (P7-8)
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 4. Jump Arc — 16 frames (play-once, 10 fps)

### Prompt A — Frames 1-8: Anticipation Through Apex

```
Generate a sprite sheet image of a character in 8 jumping poses showing the anticipation, launch, rise, and apex of a heavy jump.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered within each cell
- VERTICAL POSITION VARIES: Poses 1-2 feet at cell bottom (ground), Poses 3-8 character rises HIGHER in the cell to show the jump arc
- WEIGHT: This character is HEAVY. Jumping takes EFFORT — deep crouch, explosive launch, he fights gravity with every frame

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

A HEAVY JUMP. This isn't graceful — it's an effort. Fatman has to WORK to get his mass off the ground. Classic squash-and-stretch animation principles: deep anticipation crouch (squash), explosive launch (stretch), then the body relaxes into the arc. The belly, cape, and arm segments all react to the forces with realistic lag and overshoot.

## The 8 Poses (left to right)

POSE 1 — ANTICIPATION CROUCH (deep squash):
Facing right, on the ground. DEEP preparatory crouch — body SQUASHED to 75% normal height and 120% normal width. Knees bent past 90 degrees, thighs nearly horizontal, puffy thigh segments CRUSHED against calf segments (diamond pattern tight, straps buried in compressed rolls). Hips dropped low — nearly sitting. Arms pulled down and back, yellow gloves near thighs behind the body, storing elastic energy in the wound-up arm segments. Torso bent forward, head ducked, eyes looking UP at the jump target. Belly COMPRESSED downward and outward — wider and flatter than normal, like a water balloon being squeezed, quilted fabric tight horizontally. Cape pools around the feet and behind the crouched body — bunched fabric. "F" buckle starts to glow faint gold — power building. Boots flat, toes gripping (slight toe-curl visible in the boot shape). Expression: intense focus — brow deeply furrowed, mouth set, eyes locked on the destination. This should read as a spring being compressed.

POSE 2 — LAUNCH EXPLOSION (extreme stretch):
EXPLOSIVE upward push. Body STRETCHES to 125% normal height and 85% normal width — the opposite of the squash. Legs FULLY extending, driving against the ground — feet still touching but the heels have lifted, only balls of feet remain. Knees nearly straight, thigh and calf segments PULLED APART with visible gaps between the rolls, brown straps stretched thin. Arms THRUST upward — both fists punching skyward past the head, arm segments stretched with gaps. Head tilts back 15 degrees from the upward force. Torso fully extended, narrow and tall. Belly LAGS — still compressed and low while the upper body has already stretched upward, creating a visible vertical disconnect between the expanded chest above and the still-squashed belly below. Cape SNAPS downward — it was pooled around the feet and the sudden upward motion drags it straight down, fabric taut. "F" buckle at bright glow. White speed lines shoot downward from the feet. Expression: explosive effort — mouth OPEN in an exertion yell, brow up and forward, eyes wide with effort. Maximum stored energy converting to kinetic.

POSE 3 — EARLY RISE:
Feet have LEFT the ground — clear 3-inch gap below boots. Body in early upward flight, momentum still strong. Legs begin to TUCK — knees bending, boots pulling up beneath him, creating a more compact airborne shape. Arms transition from the upward thrust to reaching forward and outward — fists opening, fingers spread, yellow gloves at shoulder height. Body returning from extreme stretch toward normal proportions — about 110% height now. Belly REBOUNDS — it was compressed during the crouch and now OVERSHOOTS downward, hanging 10% lower than normal as the body rises above it (belly lags the upward motion). Cape trails straight down below him, 1-beat behind the launch. "F" buckle glow sustained. Expression: effort transitioning to determination — mouth closes, brow steadies.

POSE 4 — MID-RISE:
Higher in the air — clear 6 inches below boots. Strong upward velocity. Legs in moderate tuck — knees at 90 degrees, boots beneath the body but not tightly curled. Arms out to sides slightly forward for aerodynamic stability — gloves open, fingers spread like he's feeling the wind. Body at normal proportions — the stretch has relaxed. Belly has caught up to normal position — centered, round, the quilted pattern at normal density. Cape streams downward and behind — trailing the upward + forward motion, fabric rippling. "F" buckle glow steady medium. Expression: focused and forward-looking — jaw set, eyes scanning the arc trajectory. He's reading where he'll land.

POSE 5 — NEAR APEX:
Almost at the highest point. Upward velocity slowing visibly. Legs in relaxed tuck — knees at 70 degrees, boots hang naturally below, not clenched. Arms at sides, slightly raised, gloves loosely open — the effort has converted to a calm float. Body relaxed — no squash or stretch, normal proportions with a slight vertical elongation from residual momentum. Belly has a micro-rise — it was lagging below and now overshoots slightly UPWARD past center as the body decelerates (the belly continues moving up while the body slows). Cape reaches its maximum upward lag — hanging below the body with the tip at maximum distance down, fabric smooth and flowing. "F" buckle at peak glow — the apex is the moment of zero velocity, maximum potential energy, and peak buckle brightness. Expression: calm focus — a moment of control at the top. Eyes scan forward. Jaw relaxed from effort.

POSE 6 — APEX (highest point):
The PEAK. Zero vertical velocity — perfectly balanced between rise and fall. Body at the highest position in the cell. Legs in a neutral, comfortable tuck — relaxed, not clenched. Arms slightly extended to the sides, gloves gently open, palms facing down — like balancing on an invisible wire. Body has a slight natural vertical stretch — 105% height from the last bit of upward momentum dissolving. Head tilts slightly forward, looking down at what's below. Belly at true center — no lag, no lead, perfectly aligned for one frame. Cape hangs below in a gentle curve — the peak of its pendulum swing downward. "F" buckle at peak glow — bright white-gold center. Expression: brief calm — the quiet moment before gravity reclaims him. Alert, scanning, mouth closed, brow level. A beat of serenity.

POSE 7 — APEX BREAK (descent begins):
Body tips forward-down. The moment breaks — gravity wins. Slight downward tilt of 5 degrees. Legs start extending below — boots reaching downward instinctively, preparing for what's to come. Arms lower to sides or drift slightly behind from the tipping. Body begins to compress 3% — anticipating the fall. Belly DROPS slightly ahead of the body — it reacts to the forward tip, swinging forward-down. Cape starts to LIFT relative to the body — as the body falls, the cape rises above it (trailing upward just as it trailed downward during the rise). "F" buckle glow begins dimming — 80%. Expression: alert shifts to scanning — eyes look downward, brow drops, jaw tightens slightly. He's reading the landing zone.

POSE 8 — EARLY DESCENT:
Clear downward trajectory. Body angled 10 degrees forward-down. Legs more extended — boots pointing down, reaching, knees at 120 degrees. Arms behind and slightly up from the body — trailing the fall. Body compressing slightly — 97% height, bracing. Belly hangs below center — the belly is the lowest element besides the boots, gravity pulling it down ahead of the body. Cape LIFTS significantly — now above the body's center, fabric spreading like a parachute, rippling upward. White speed lines above the character — showing downward velocity. "F" buckle glow at 60%. Expression: focused bracing — brow down, jaw clenched, eyes locked on landing spot. Transitions to Prompt B.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. SQUASH-AND-STRETCH: deep crouch squash (75% height, P1), explosive launch stretch (125% height, P2), normalize through flight (P3-8)
3. BELLY PHYSICS: compressed (P1-2), overshoots down (P3), catches up (P4), overshoots up at apex (P5-6), drops with gravity (P7-8). Always 1-beat behind the body's vertical motion
4. CAPE PHYSICS: pooled/bunched (P1), snaps down (P2), trails below (P3-5), hangs at peak (P6), begins rising (P7), lifts above (P8). Always opposite to motion direction
5. "F" BUCKLE GLOW: faint (P1), bright (P2), sustained (P3-4), peak at apex (P5-6), dimming (P7-8)
6. VERTICAL POSITION in cell shows the arc: ground level (P1-2), rising (P3-4), near peak (P5-6), peak (P6), descending (P7-8)
7. Expression arc: intense focus (P1) → explosive effort (P2) → determination (P3-4) → calm control (P5-6) → alert bracing (P7-8)
8. Jumping is HEAVY and requires EFFORT — not graceful or floaty
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Descent Through Landing Recovery

```
Generate a sprite sheet image of a character in 8 jumping poses showing the fall, landing impact, and recovery of a heavy jump.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered within each cell
- VERTICAL POSITION: Poses 1-3 character is ABOVE cell center (airborne, descending). Poses 4-5 character drops to cell bottom (landing). Poses 6-8 character at cell bottom (recovery on ground).
- WEIGHT: Landing HURTS the ground. Impact is dramatic.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

This is the SECOND HALF of the jump — from mid-fall through landing impact and recovery. The landing is the payoff: 400 pounds hitting the ground with dramatic squash compression, dust, and impact VFX. Recovery uses squash-and-stretch to spring back to standing.

## The 8 Poses (left to right)

POSE 1 — MID-FALL (continuation of Prompt A, Pose 8):
Falling with clear downward momentum. Body angled 10 degrees forward-down. Legs extended below — boots pointing down, knees at 130 degrees, reaching for the ground. Arms behind and up — trailing the fall direction. Cape billows ABOVE and behind the body — fully lifted by the fall, fabric spread wide like a skydiver's cape, rippling. Belly hangs at the bottom of the body — pulled down by gravity, protruding below the torso center. Body at 95% height — compressing slightly from acceleration. White speed lines above. "F" buckle glow at 50%. Expression: focused bracing — eyes locked downward, brow furrowed, jaw tight, mentally preparing for impact.

POSE 2 — LATE FALL:
Faster now. Body angled 12 degrees down. Legs FULLY extended straight down — boots pointing directly at the ground, knees nearly straight, thigh and calf segments pulled taut. Arms spread outward and up in a bracing V — gloves open, fingers spread, instinctive bracing position. Cape fully lifted — highest point relative to body, fabric horizontal. Belly drops further — hanging visibly below the belt line, the quilted fabric pulling down. Body at 93% height — compression increasing. Stronger speed lines. "F" buckle at 30%. Expression: bracing intensifies — teeth gritting, eyes wide with incoming-impact alertness.

POSE 3 — PRE-LANDING:
About to hit. Boots INCHES from the ground — clear gap but narrow. Legs reach down fully, knees locked, feet flexed. Arms thrust forward and out — big yellow gloves in front of the body for balance/bracing, forearm segments compressed. Body tenses to 90% height — pre-impact compression. Cape at maximum lift — fabric snapping in the fall wind. Belly compresses vertically — pulled in tight as the body braces, 90% normal belly height but wider. "F" buckle at 15%. Expression: MAXIMUM BRACE — teeth fully clenched, brow locked, whole face tenses.

POSE 4 — LANDING IMPACT (ground contact):
Boots HIT the ground. Body SQUASHES DRAMATICALLY — 70% normal height, 130% normal width. The most compressed frame in the entire animation. Knees bent past 90 degrees, thighs horizontal, all leg segments CRUSHED together (straps buried between compressed rolls). Arms flung outward and down from the impact force — gloves near the ground at either side. Head ducked between hunched shoulders. Belly SQUASHES outward — 140% normal width, flattened and spread like a pancake hitting a table, quilted fabric stretched in all directions horizontally. Cape SLAMS down — it was above and now whips down, draped heavily over the shoulders and pooling on the ground behind. Dust cloud puffs explode from both boots — white impact clouds and small debris particles. Golden starburst shockwave ring at foot level. "F" buckle dims completely — impact absorbs all energy. Expression: impact absorption — eyes squeeze, mouth open in a compressed grunt, cheeks puff from the force. This is the HIGHEST IMPACT frame — maximum squash, maximum drama, maximum dust.

POSE 5 — IMPACT HOLD:
Still squashed but stabilizing. Body at 75% height, 125% width — slightly less squashed than Pose 4 (the spring is beginning to release). Knees still deeply bent. Arms starting to pull inward from their flung position. Belly at 130% width — still very squashed but beginning to recover. Cape draped heavily, not moving yet. Dust clouds expanding and thinning. Small golden sparks linger at the impact point. Boots flat, pressing INTO the ground with the full weight. Expression: controlled grunt — eyes opening, jaw still clenched but less strain.

POSE 6 — RECOVERY PUSH:
Body SPRINGS BACK — stretching to 110% height, 90% width. The squash-stretch rebound. Knees straightening, legs pushing the body upward. Arms pulling inward toward the body, coming up. Belly REBOUNDS — it was squashed flat and now bounces OUTWARD to 115% normal roundness (overshoot from the compression), hanging forward. Cape lifts off the ground, swinging behind. Dust settling. No more sparks. "F" buckle returns to faint gold. Expression: recovery — mouth closes, brow relaxes, determination returns.

POSE 7 — STANDING RECOVERY:
Body at 105% height — slight residual stretch. Nearly upright. Knees at slight bend. Arms coming up toward idle guard position — fists forming. Belly wobbles — oscillating from the rebound, now at 5% past baseline forward (a final wobble). Cape swings behind, settling. Dust nearly gone. Expression: neutral determination returning.

POSE 8 — RECOVERY COMPLETE:
Standing fully upright at normal proportions — 100% height, 100% width. All elements at baseline. Feet flat, shoulder width. Arms moving toward boxer's guard or at relaxed sides. Cape drapes naturally behind with one last gentle sway. Belly at true center — final micro-wobble of 2%. "F" buckle normal gold. Expression: baseline determination — ready for next action. Clean transition to idle.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly
3. LANDING SQUASH is the climax: 70% height, 130% width (P4) — the most extreme squash in ANY Fatman animation
4. REBOUND STRETCH: 110% height after the squash (P6) — spring-back from compression
5. Belly squash/rebound arc: hanging (P1-3), squashed flat 140% width (P4), 130% (P5), overshoots round 115% (P6), wobble settles (P7-8)
6. Cape physics: lifted/billowing above (P1-3), SLAMS down (P4-5), lifts and settles behind (P6-8)
7. Dust VFX: explodes at impact (P4), expands (P5), settles (P6-7), gone (P8)
8. "F" buckle: dimming (P1-3), OFF at impact (P4-5), returns faint (P6), normal (P7-8)
9. Expression arc: bracing (P1-3), impact grunt (P4-5), recovery (P6-7), baseline (P8)
10. Vertical position in cell: above center descending (P1-3), at bottom (P4-8)
11. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 5. Fall — 8 frames (loop, 8 fps)

```
Generate a sprite sheet image of a character in 8 airborne falling poses for a looping descent animation.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered within each cell
- Character is AIRBORNE in all poses — no ground contact, feet never at the cell bottom
- WEIGHT: He's FALLING, not floating. Gravity is winning. The poses should read as heavy descent, not a gentle glide.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

This is a SUSTAINED FALL animation — used when the player walks off a ledge or after the jump's descent frames have played. It loops while the character is airborne and descending. Unlike the jump (which has anticipation and launch), this starts already in the air. The animation conveys heavy downward momentum with wind resistance effects, flailing arms, and billowing cape.

## The 8 Poses (left to right)

POSE 1 — FALLING NEUTRAL:
Facing right, airborne, falling. Body angled 8 degrees forward-down — slight forward tilt from horizontal momentum. Legs dangle below — knees at 110 degrees, boots hanging, toes pointing slightly down from gravity. NOT a rigid pose — legs are loose and heavy. Arms out to sides at shoulder height — gloves open, palms down, a reflexive stabilization pose. Cape BILLOWS UPWARD behind and above — fabric lifted by the rushing air, spread wide, rippling with 3-4 visible wave crests. Belly hangs low — pulled down by gravity, the underside of the belly is the lowest torso element, quilted fabric stretched downward. "F" buckle normal gold. Expression: alert concern — brow slightly raised, eyes wide, mouth in a tight line. Not panic, but awareness of the situation.

POSE 2 — ARM REACH (right):
Same fall trajectory. RIGHT arm reaches upward and right — yellow glove stretching toward where a ledge or handhold might be, fingers spread wide. LEFT arm stays out to the left for balance. Legs shift — RIGHT knee bends more (100 degrees), LEFT leg extends slightly. Body rotates 3 degrees clockwise from the arm reach — the mass shifts. Cape billows with a leftward bias from the body rotation. Belly sways right 3% — contrary motion to the left arm's balance. Expression: focused — eyes look toward the reaching hand, brow furrowed.

POSE 3 — BELLY DROP:
Arms return to both-sides stabilization. Belly does a PRONOUNCED DROP — it swings down 10% past its hanging position, a gravity-driven bounce in the soft tissue. The quilted fabric on the belly stretches downward, diamond pattern widening vertically. This is the belly's pendulum motion during sustained fall — it oscillates. Cape has a micro-settle, then lifts again. Legs at neutral dangle. Expression: the faintest wince from the belly drop — internal organs don't enjoy freefall.

POSE 4 — ARM REACH (left):
Mirror of Pose 2 — LEFT arm reaches up-left, RIGHT arm stabilizes. Body rotates 3 degrees counter-clockwise. Legs shift opposite to Pose 2. Cape billows with rightward bias. Belly sways left 3%. Expression: eyes track the left hand.

POSE 5 — LEGS KICK:
Both arms at sides for stability. Legs do a reflexive KICK — both knees straighten, boots push downward as if trying to find ground that isn't there. Right boot extends slightly ahead, left boot slightly behind — an asymmetric flailing kick. The kick causes body to compress 3% vertically — reaction force. Cape billows upward with extra lift from the kick's downward force. Belly bounces UP 5% from the kick — reactive upward motion from legs pushing down. Expression: effort — gritted teeth, brow down, actively trying to control the fall.

POSE 6 — KICK RECOIL:
Legs relax after the kick — returning to neutral dangle, knees at 110 degrees. Body has a micro-stretch 2% from the kick recoil. Arms drift slightly upward from the kick reaction. Cape settles from its extra lift. Belly drops back to hanging position. Expression: accepting — the kick didn't find ground, back to falling. Mouth relaxes.

POSE 7 — WIND BUFFER:
A gust of fall-wind catches the cape — it FLARES extra wide, spreading 20% beyond its Pose 1 width, fabric snapping taut. The wind buffer tilts the body 3 degrees backward — a brief aerodynamic push. Arms rise slightly from the gust. Belly swings forward 5% from the backward tilt. Legs sway backward slightly. Expression: surprise — brow lifts, eyes widen, the gust is felt.

POSE 8 — SETTLE TO LOOP:
Body returns to Pose 1's exact angle and position — 8 degrees forward-down tilt. Cape returns to Pose 1's exact billow pattern. Arms at sides at shoulder height, palms down. Legs at neutral dangle. Belly at hanging center. Expression: back to alert concern. This frame flows seamlessly back to Pose 1 for the loop. The cycle is: stabilize → reach → belly bounce → reach → kick → recoil → wind catch → stabilize.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. Character is AIRBORNE throughout — no ground contact, feet never at cell bottom
3. The fall is HEAVY — he's not floating or gliding, he's being PULLED DOWN by 400 pounds of mass
4. Cape billows UPWARD throughout — the most prominent secondary motion element, always above the body center
5. Belly hangs LOW and oscillates — gravity pulls it down, it bounces during leg kicks and body tilts
6. Arms alternate between stabilization (both out) and reaching (one up, one stabilizing)
7. Legs dangle loosely with one reflexive kick cycle (P5) — they're not rigidly posed
8. The 8-frame loop is seamless — P8 flows to P1
9. Expression cycle: alert concern → focused reaching → micro-wince → focused → effort → accepting → surprise → alert concern
10. This animation is DISTINCT from the jump — no anticipation, no launch energy, just sustained heavy descent
11. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 6. Double-Jump — 8 frames (play-once, 12 fps)

```
Generate a sprite sheet image of a character in 8 poses performing a mid-air double-jump boost.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered within each cell
- Character is AIRBORNE in all poses — this happens entirely in mid-air
- VERTICAL POSITION: Poses 1-2 at mid-cell (starting position), Poses 3-4 dropping slightly (crouch tuck), Poses 5-8 RISING higher in the cell (the boost)

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The DOUBLE JUMP — an unlockable ability. Fatman is already airborne (from a first jump or fall) and activates a second boost. He performs a rapid mid-air BELLY TUCK into an explosive UPWARD BURST, using his mass and a flash of "F" buckle energy to defy gravity one more time. The belly compresses like a spring and then LAUNCHES him upward. A golden shockwave ring explodes from the "F" buckle at the boost moment. This is quick — 0.67 seconds at 12fps — so every frame is dynamic.

## The 8 Poses (left to right)

POSE 1 — MID-AIR FALLING:
Starting position — already airborne from a first jump, at the peak or beginning to fall. Facing right. Body at neutral air pose — slight forward lean, legs dangling, arms at sides. Cape floating above-behind. Belly at natural hang. "F" buckle normal gold. Expression: alert — about to activate the ability. This frame reads as "in the air, about to do something."

POSE 2 — BELLY TUCK INITIATION:
The double-jump WINDS UP. Arms snap inward — both gloves grab the knees as the character begins curling into a ball. Knees drive toward chest. Body compresses — 90% height, getting smaller. Belly compresses forward and upward as the knees push into it. Cape lifts from the sudden change in momentum. "F" buckle begins a rapid golden glow — energy charging. Expression: focused intensity — brow drops, eyes narrow, mouth sets into a determined line.

POSE 3 — FULL TUCK (compressed spring):
Maximum compression. The character is a TIGHT BALL — knees pulled to chest, arms wrapped around legs, yellow gloves gripping shins. Body at 70% height, round like a cannonball. The quilted teal fabric is compressed everywhere — tight diamonds, straps squeezing into rolls. Belly is crushed between the thighs and chest — forced into the narrowest configuration, fabric bunching. Cape wraps around the outside of the ball. "F" buckle BLAZING gold — energy at critical point, bright golden glow visible even through the compressed pose. The character drops slightly in the cell — the tuck kills any remaining upward momentum. Expression: eyes squeezed shut in concentration, teeth clenched, gathering every ounce of power.

POSE 4 — BURST EXPLOSION:
The RELEASE. Body EXPLODES outward from the ball. Arms and legs thrust in all directions — fists punch upward, boots kick downward. Body STRETCHES to 130% height — maximum vertical stretch, even more extreme than the first jump's launch because there's no ground to push against. A GOLDEN SHOCKWAVE RING erupts from the "F" buckle — a perfect circle of golden energy expanding outward, with bright sparks and golden fragments radiating from the center. White speed lines shoot downward below the boots. Cape is BLOWN downward by the explosive force — snapping straight down, fabric taut. Belly LAUNCHES downward — it was compressed and now overshoots DOWN, stretching below the torso. The character ROCKETS UPWARD — rising in the cell. Expression: EXPLOSIVE YELL — mouth wide open, eyes blazing, brow up, the primal scream of defying gravity through sheer willpower.

POSE 5 — UPWARD ROCKET:
Soaring upward with intense velocity. Body in a streamlined upward pose — arms above the head, fists pointing up, body long and narrow. Legs extend below, boots pointing down. Cape trails far below — maximum downward extension. Golden shockwave ring has expanded and is fading below the character. Speed lines stream downward. Belly hanging below but pulled upward by the body's velocity — stretched between gravity and momentum. "F" buckle bright gold, dimming from peak. Character HIGHER in the cell than Pose 1. Expression: fierce triumph — teeth bared in a victory snarl, eyes forward-up.

POSE 6 — BOOST PEAK:
The double-jump's apex. Maximum height gained. Body relaxes from the rocket pose — arms spread to sides, legs in relaxed tuck. HIGHER in the cell than any other frame. Cape still below but beginning its return. Golden sparks dissipate around the body — last remnants of the shockwave. Belly catches up to normal position. "F" buckle dims to medium glow. Expression: confident satisfaction — one side of the mouth curls into a smirk. He pulled it off.

POSE 7 — AIR CONTROL:
Post-boost, transitioning to controlled flight. Body tilts into a forward-moving pose — arms out for steering, legs in gentle tuck. Cape begins to settle behind. No more VFX. Belly at normal. "F" buckle fading to faint. Expression: forward-looking determination — eyes scan the destination. Still high in the cell.

POSE 8 — FALL TRANSITION:
Ready to fall or land. Body assumes a neutral airborne pose — similar to the Fall animation's starting frame for smooth transition. Arms at sides, legs dangling slightly, body at slight forward lean. Cape floating above-behind. Belly at neutral hang. "F" buckle at normal gold — no glow. Expression: alert readiness. This frame transitions cleanly to either the Fall loop or the Jump landing sequence.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. The double-jump is a MID-AIR ABILITY — no ground contact in any frame
3. Sequence is: airborne (P1) → tuck/compress (P2-3) → EXPLOSIVE BURST (P4) → soar (P5-6) → transition (P7-8)
4. The "F" buckle golden shockwave (P4) is the signature VFX — a perfect expanding ring of golden energy with sparks
5. Body compression: 100% (P1) → 90% (P2) → 70% tuck (P3) → 130% stretch burst (P4) → normalize (P5-8)
6. Cape always trails opposite to motion — up when falling, DOWN when rocketing up
7. Belly acts as a compressed spring: compressed in tuck (P3), overshoots down at burst (P4), catches up (P5-6)
8. The character RISES in the cell from P4 onward — P6 is the highest point
9. This animation is FAST (12fps) — every frame is a dynamic action pose, no calm beats except P8
10. Expression arc: alert → intense → concentrated → explosive yell → triumph → satisfied → determined → ready
11. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

# BATCH 2 — Advanced Movement

---

## 7. Dash — 16 frames (play-once, 14 fps)

### Prompt A — Frames 1-8: Anticipation Through Burst

```
Generate a sprite sheet image of a character in 8 poses performing the first half of an explosive forward dash — from power-up through maximum burst speed.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere — pure green, no gradients, no shadows, no floor, no ground line
- No text, no labels, no captions, no pose names, no numbers, no borders anywhere in the image — ONLY the character poses on the green background
- The pose names in the descriptions below are for YOUR reference only — do NOT render any text in the image
- Every pose shows the SAME character at the SAME scale — consistent proportions across all frames
- Each pose occupies an equal-width cell — character centered within each cell
- Character's feet are at the same Y position across all 8 poses
- WEIGHT: This is an EXPLOSIVE burst of speed — a 400-pound man moving FASTER than he should be able to, powered by raw force

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The DASH is an unlockable ability — a short, explosive burst of forward speed that makes Fatman temporarily faster than anything in the game. It's powered by the "F" buckle energy. The animation shows: power charge (body tenses and glows), explosive launch (body stretches horizontally), sustained burst (afterimage speed), and begins deceleration. This first prompt covers the charge and the burst itself.

## The 8 Poses (left to right)

POSE 1 — POWER CROUCH:
Facing right, dropping into a sprinter's start position. Deep wide-legged crouch — knees bent past 90 degrees, right foot forward, left foot back. Body compressed to 80% height, 115% width — storing horizontal energy. Arms pulled back behind the body — both fists behind the hips, puffy arm segments wound tight. Head ducked, chin forward, eyes locked on the dash direction. Cape wraps tight around the body — compressed by the crouch, no billowing. "F" buckle begins BLAZING — intense golden glow, brighter than any other animation, golden energy particles starting to orbit the buckle. Belly compresses forward — pushed between the bent knees, quilted fabric bunching. Expression: explosive anticipation — eyes BURNING forward, brow in a V, teeth bared, nostrils flared. He's about to DETONATE horizontally.

POSE 2 — ENERGY SURGE:
Still in the crouch but VIBRATING with stored energy. Body at 78% height — even more compressed. A golden energy AURA flickers around the entire body — not solid, but visible golden shimmer at the edges of the silhouette. "F" buckle glow intensifies to white-gold center with golden rays extending 2 inches outward. Small golden lightning bolts arc between the puffy arm/leg segments — the energy is so intense it jumps between the Michelin-Man rolls. Eyes glow faintly gold from the power surge. Feet grip the ground — boot tread visible, toes curled inside. Cape has golden energy crackling across its surface. Expression: power overload — eyes widened by the energy coursing through him, mouth in a fierce grin, teeth bared with anticipation.

POSE 3 — LAUNCH EXPLOSION:
HORIZONTAL LAUNCH. Body EXPLODES forward — stretching to 130% normal width, 80% height. The body is HORIZONTALLY STRETCHED, not vertically — he's being pulled forward like taffy. Legs push off in a massive stride — both feet momentarily at maximum rear extension, pushing against the ground with visible ground-crack marks. Arms thrust forward — both fists leading like battering rams, arm segments stretched with gaps between rolls. Head tilted 5 degrees down — a battering ram leading with the skull. GOLDEN SHOCKWAVE BURST at the launch point — circular golden energy ring expanding backward from where he was standing. White speed lines streak behind the body. Cape SNAPS straight back from the explosive forward velocity — fully horizontal, rigid with air resistance. Belly stretches forward — pulled by the momentum, elongated horizontally. "F" buckle at PEAK white-gold brightness. Expression: BATTLE CRY — mouth wide open, eyes blazing, every facial muscle engaged. This is the FASTEST single moment in Fatman's animation library.

POSE 4 — FULL SPEED:
Maximum dash velocity. Body in a horizontal torpedo pose — torso at 30-degree forward lean, nearly horizontal, arms streamlined forward, legs in a powerful running extension. The body is a PROJECTILE. Arms ahead: LEFT fist leading like a spearpoint, RIGHT pulled back for balance. Legs in mid-stride but with impossible speed — blurred quality, boot positions suggesting they're cycling faster than the eye can track. Strong horizontal speed lines trail behind the ENTIRE body — 8-10 white lines. Cape fully horizontal, stretched to maximum, rippling violently from the speed. A GHOST AFTERIMAGE of the Pose 3 position lingers behind (a faint translucent echo of the body at the launch point). Belly is stretched horizontally — trailing the torso, quilted diamonds elongated horizontally. "F" buckle blazing. Expression: fierce joy — the grin of someone experiencing pure speed, teeth visible, eyes narrowed against the wind.

POSE 5 — SPEED SUSTAIN:
Still at maximum velocity but the body has found its rhythm. Pose nearly identical to 4 but with micro-variations: the leading fist has rotated 10 degrees (not a static held pose), the rear leg is at a different stride position. The afterimage is now further behind and more transparent — fading. Speed lines maintain full intensity. Cape still fully horizontal but with slightly different ripple pattern. Belly maintains horizontal stretch. "F" buckle still blazing but starting to flicker — the energy is finite. Expression: sustained fierce joy with the first hint of exertion — he can feel the energy burning.

POSE 6 — SPEED SUSTAIN 2:
Nearly identical to Pose 5 with further micro-variation: opposite arm/leg stride positions. The afterimage has fully faded. Speed lines begin to thin — 6 instead of 8. "F" buckle flickering faster — energy running low. Cape begins to droop from horizontal by 5 degrees. Belly horizontal stretch reducing by 5% — speed is starting to drop. Expression: joy mixing with effort — the grin tightens, brow furrows slightly.

POSE 7 — DECELERATION ONSET:
Speed dropping. Body lean reduces from 30 degrees to 22 degrees — pulling more upright. Arms break from the torpedo pose — LEFT fist dropping from spearpoint to chest height, RIGHT arm coming forward. Speed lines thin to 4. Cape drops to 45 degrees from horizontal — losing air resistance support. "F" buckle glow dims to medium gold — energy nearly spent. Belly begins to return to normal shape — the horizontal stretch converting to a forward momentum overshoot. Legs in a more normal (but still fast) stride. Expression: effort replacing joy — jaw sets, brow furrows, the burst is ending.

POSE 8 — DECELERATION MID:
Visibly slowing. Body lean at 15 degrees. Arms transitioning toward normal run pump or guard position. Speed lines down to 2, short. Cape at 30 degrees — settling toward normal drape. "F" buckle glow faint — last flickers. Belly at 10% forward overshoot — still carrying momentum. Legs in a normal fast stride. Expression: determined — transitioning from dash intensity back to combat focus. This transitions to Prompt B.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. The dash is EXPLOSIVE — the fastest Fatman ever moves, powered by "F" buckle energy
3. Energy arc: charge (P1-2), launch explosion (P3), peak speed (P4-6), deceleration start (P7-8)
4. Golden VFX: aura and lightning during charge (P1-2), shockwave burst at launch (P3), afterimage trail (P4-5 fading), buckle flicker at energy depletion (P6-8)
5. Body stretch is HORIZONTAL (not vertical) — he's being pulled forward like a bullet
6. Speed lines: none (P1-2), maximum (P3-5), thinning (P6-8)
7. Cape: wrapped tight (P1-2), snaps horizontal (P3-6), drooping as speed drops (P7-8)
8. Belly stretches horizontally during burst, returns to normal during deceleration
9. "F" buckle: charging (P1-2), PEAK white-gold (P3-4), sustained (P5), flickering (P6-7), faint (P8)
10. Expression: anticipation → power surge → battle cry → fierce joy → effort onset → determination
11. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Deceleration Through Recovery

```
Generate a sprite sheet image of a character in 8 poses showing the second half of a forward dash — deceleration, momentum absorption, and recovery to standing.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position across all 8 poses
- WEIGHT: 400 pounds of momentum doesn't stop easily

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The dash energy is SPENT. Fatman decelerates from explosive burst speed back to standing. His 400 pounds resist the stop — belly overshoots, cape surges forward, he plants his feet and leans back to brake.

## The 8 Poses (left to right)

POSE 1 — CONTINUED DECELERATION (continuation of Prompt A, Pose 8):
Body lean at 15 degrees, slowing from dash speed. Arms moving toward guard position. Last 2 short speed lines trailing behind. Cape at 30 degrees. "F" buckle glow faint. Belly at 10% forward overshoot. Expression: determined.

POSE 2 — HEAVY BRAKING:
RIGHT boot PLANTS forward with a ground-digging brake — heel first, angled inward, foot turned 15 degrees outward. Ground crack marks. Body lean drops to 8 degrees — fighting momentum, leaning back. LEFT foot behind, flat, anchoring. Arms pull BACK. Cape SURGES FORWARD past the body. Belly SLAMS forward — 20% overshoot past baseline. Last single faint speed line. "F" buckle extinguished. Expression: braking strain — jaw clenched, eyes narrowed.

POSE 3 — MOMENTUM FIGHT:
Near-stop. Body lean at 2 degrees. Both feet planted wide — sumo stance. Arms spread for balance. Cape draped across the right shoulder and chest — wrapping forward from the sudden stop. Belly at 15% forward overshoot. Knees bent deep. Expression: strain easing.

POSE 4 — STOP ACHIEVED:
Full stop. Body upright. Feet wide. Cape completing its forward swing — draped over both shoulders. Belly at 10% forward, oscillating. Arms at sides. Knees straightening. Dust around feet. Expression: relief.

POSE 5 — CAPE SETTLE-BACK:
Cape swings BACK from forward drape — passing through neutral, behind. Belly oscillates back — center to 5% behind baseline. Arms rising toward guard. Feet gathering closer. Expression: composure returning.

POSE 6 — POST-DASH WOBBLE:
Cape settles behind. Belly bounces forward — 3% past baseline, last oscillation. Feet at normal width. A few golden sparkles fall from the "F" buckle — dash energy remnants. Expression: slight satisfaction.

POSE 7 — RECOVERY BREATHE:
All elements at baseline. Last golden sparkle fades. Expression: quick exhale — mouth opens in a puff, then closes.

POSE 8 — READY:
Full baseline standing pose. Clean transition to idle. Expression: baseline determination.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly
3. Cape SURGES FORWARD on deceleration (P2-4) then SETTLES back (P5-6) — more dramatic than run-stop
4. Belly overshoots forward on stop (P1-4), oscillates (P5-7), settles (P8) — larger amplitude than run-stop
5. Golden sparkle remnants (P6-7) — visual trace of the special ability
6. Expression: determined → braking strain → easing → relief → composure → satisfaction → exhale → ready
7. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 8. Skid — 8 frames (play-once, 10 fps)

```
Generate a sprite sheet image of a character in 8 poses performing a heavy momentum skid-stop (changing direction while running).

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position across all 8 poses
- WEIGHT: 400 pounds sliding to a stop. Dust, friction, body physics all show mass resisting direction change.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The SKID triggers when the player reverses direction at high speed. Fatman was running RIGHT and pushes LEFT. His 400 pounds carry him forward while his feet brake. Rubber boot soles screech. Dust kicks up. Belly swings with massive contrary motion.

## The 8 Poses (left to right)

POSE 1 — DIRECTION SHOCK:
Still moving RIGHT but legs PLANT to brake. RIGHT foot slams ahead, boot turned 20 degrees outward, heel digging in — ground scrape marks. LEFT foot behind, flat, anchoring. Body at 15-degree RIGHT lean — upper body hasn't caught up. Arms flung LEFT — reacting to direction change. Cape WHIPS RIGHT — momentum carries it past the body. Belly swings RIGHT — 20% overshoot. Dust cloud behind braking boot. Expression: shock — eyes wide, mouth open.

POSE 2 — FULL SKID:
Both feet angled outward for maximum braking. Character SLIDES right while stopping — boots scrape with friction marks. Body upright. Knees deeply bent absorbing deceleration. Arms windmill left for balance. Cape streams RIGHT — maximum extension. Belly at PEAK rightward swing — 25% past center. Heavy dust trail. Expression: effort — teeth gritted.

POSE 3 — BRAKING PLANT:
Sliding nearly zero. RIGHT foot dug deep. LEFT foot plants alongside. Body begins leaning LEFT — overcorrecting toward new direction. Arms pulling inward. Cape swings through center. Belly passes through center. Dust thinning. Expression: controlled braking.

POSE 4 — MOMENTUM REVERSE:
Full stop. Body lean 5 degrees LEFT. LEFT foot slightly ahead. Belly overshoots LEFT — 10% past center. Cape swings left. Arms to guard. Last dust wisps. Expression: determined — eyes lock left.

POSE 5 — BELLY SETTLE 1:
Standing nearly neutral. Belly bounces RIGHT — 5% past center (damped oscillation). Cape settles with leftward drape. Expression: steady focus.

POSE 6 — BELLY SETTLE 2:
Belly bounces LEFT — 3%. Nearly still. Cape at rest. Expression: composure.

POSE 7 — NEAR-STILL:
Belly at 1% right. Nearly invisible wobble. Everything at baseline. Expression: calm determination.

POSE 8 — READY:
Full baseline. All elements at rest. Ready for next action. Expression: baseline fighter determination.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. The skid is a MOMENTUM FIGHT — body was going right, player wants left
3. Belly: massive rightward overshoot (P1-2), center (P3), leftward overshoot (P4), damped oscillation (P5-7), rest (P8)
4. Cape: whips right (P1-2), center (P3), swings left (P4-5), settles (P6-8)
5. Dust VFX: max (P1-2), thinning (P3-4), gone (P5-8)
6. Boot friction VISIBLE — ground scrapes, turned-out feet, digging heels
7. Expression: shock → effort → control → determination → settling → composure → calm → ready
8. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 9. Crouch — 8 frames (play-once with sub-ranges, 8 fps)

```
Generate a sprite sheet image of a character in 8 poses showing a crouch sequence — entering, holding, and exiting.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position (character gets SHORTER, not lower — boots stay planted)
- WEIGHT: Crouching is deliberate and heavy — he SINKS, not bounces down.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

Crouch has THREE sub-animations: ENTER (frames 1-3), HOLD LOOP (frames 4-5), EXIT (frames 6-8). Enter plays once when the player presses down. Hold loops while held. Exit plays once on release. The crouch makes Fatman shorter — his hitbox shrinks for dodging and entering low passages. He maintains a low guard throughout.

## The 8 Poses (left to right)

POSE 1 — CROUCH ENTER START:
Facing right, beginning to drop. Knees bend 30 degrees, body lowering 10%. Hips dropping backward. Arms shift to lower guard — fists at chest height, elbows in. Head tilts forward 5 degrees. Cape begins pooling behind. Belly compresses slightly — widening 5%. Expression: tactical focus.

POSE 2 — CROUCH ENTER MID:
Body at 75% height. Knees at 70-degree bend — deep squat forming. Thigh segments compressed against calf segments. Arms at LOW guard — fists at belly height. Head compensates — chin tilts up slightly for forward vision. Cape pooling on ground behind. Belly compressed to 110% width, 80% height — squashed between thighs and chest. Expression: focused.

POSE 3 — CROUCH FULL (enter complete):
Maximum depth — 60% height. Knees past 90 degrees. Body 130% width from the deep squat. Arms in tight low guard — fists at hip height. Head at lowest but chin UP 10 degrees for forward sight. Cape pooled behind. Belly fully compressed — 125% width, 65% height, squeezed outward between thighs. Boots at wide stance. Expression: alert and low — eyes angled upward.

POSE 4 — CROUCH HOLD A:
Same 60% depth. Body rocks FORWARD 2% — center of gravity shifts to balls of feet. Fists clench 5% tighter. Cape shifts 1 inch. Belly micro-wobbles. Expression: focused hold.

POSE 5 — CROUCH HOLD B:
Same depth, body rocks BACKWARD 2%. Fists relax 5%. Cape shifts back. Belly micro-wobbles opposite. These two hold frames create a subtle living loop. Expression: same, micro-shift in brow.

POSE 6 — CROUCH EXIT START:
Rising begins. Knees to 70 degrees. Body at 75%. Arms rising — fists to belly height. Head levels from chin-tilt. Cape lifting off ground. Belly decompressing — 115% width. Expression: transitioning to standing-alert.

POSE 7 — CROUCH EXIT MID:
Body at 85%. Knees at 40-degree bend. Segments decompressing. Arms at mid-guard — fists at chest height. Cape draping behind. Belly at 108% width — decompression overshoot. Expression: rising determination.

POSE 8 — CROUCH EXIT COMPLETE:
Full standing height. All elements at baseline. Arms at idle guard. Cape natural behind. Belly normal with 2% wobble. Expression: baseline determination — seamless idle transition.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. Sub-animations: ENTER (P1-3), HOLD LOOP (P4-5), EXIT (P6-8)
3. Height arc: 100% → 75% → 60% → 60% → 60% → 75% → 85% → 100%
4. Width arc: 100% → 110% → 130% → 130% → 130% → 115% → 108% → 100%
5. Belly COMPRESSED outward between thighs and chest during full crouch
6. Head compensates: chin UP when crouched for forward vision
7. Cape POOLS on ground during crouch, lifts during exit
8. Hold frames (P4-5) rock subtly for a living loop
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 10. Crawl — 16 frames (loop, 6 fps)

### Prompt A — Frames 1-8: Right Arm Pull

```
Generate a sprite sheet image of a character in 8 poses showing the first half of a belly-crawl cycle (right arm pull).

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position — character is LOW, prone throughout
- WEIGHT: 400 pounds dragging across the ground. Every arm pull is laborious.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The CRAWL is for low passages. Fatman drags himself forward on his belly using alternating arm pulls — like an army crawl but heavier. His massive belly acts as a sled while oversized gloves pull him forward. This prompt covers one right-arm pull cycle.

## The 8 Poses (left to right)

POSE 1 — PRONE BASELINE:
Facing right, belly-down prone. Body at 55% standing height. Legs splayed behind like a frog, boots flat at wide angles. Belly FLAT on ground — compressed to maximum width, diamond pattern stretched horizontally. Torso propped on forearms. Head up, chin at 15 degrees. RIGHT arm extended forward — glove reaching, fingers spread. LEFT arm bent, supporting under left shoulder. Cape flat across back like a blanket. Expression: determined effort — not dignified but uncomplaining.

POSE 2 — RIGHT GRIP:
RIGHT glove plants firmly ahead — fingers dig in. Arm begins pulling — forearm segment compresses. Body hasn't moved yet. Expression: concentration — jaw tightens.

POSE 3 — RIGHT PULL START:
RIGHT arm PULLS — elbow at 90 degrees, forearm compressed. Body starts sliding forward. Belly DRAGS — compression wave visible in quilted fabric. LEFT arm lifts, beginning forward reach. LEFT knee pushes for propulsion. Expression: exertion — mouth opens, brow furrows.

POSE 4 — RIGHT PULL MAXIMUM:
RIGHT arm fully pulled — fist under right shoulder. Maximum displacement. Belly SLID forward — fat bunches at front (travel direction), stretches at back. LEFT arm fully extended ahead. Cape bunched behind. Expression: peak effort — teeth gritted, neck strains.

POSE 5 — RIGHT ARM RELEASE:
RIGHT fist opens and lifts, beginning forward reach. LEFT glove plants ahead. Belly settled at new position. RIGHT leg micro-scoots. Expression: inter-pull relief.

POSE 6 — ARM TRANSITION:
Both arms mid-transition. REST FRAME. Head bobs — chin drops 3 degrees. Expression: tired determination.

POSE 7 — RIGHT REACHES:
RIGHT arm fully extended again. LEFT in support. Legs reposition. Belly wobbles 2%. Head rises. Expression: renewed focus.

POSE 8 — READY FOR LEFT PULL:
RIGHT glove touching down ahead. LEFT arm tensed for its pull. Transitions to Prompt B. Expression: determined.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. Character stays LOW — 55% height, belly on ground
3. ARM PULL CYCLE: reach → grip → pull → max → release → transition → reach → ready
4. Belly as SLED — drags with compression wave in quilted fabric
5. Arms are primary movers, legs assist with knee pushes
6. Cape flat across back — passive, no billowing
7. Head UP with chin tilt for forward vision, bobs with exertion
8. Expression: effort throughout — this is HARD for him
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Left Arm Pull

```
Generate a sprite sheet image of a character in 8 poses showing the second half of a belly-crawl cycle (left arm pull).

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position — character is LOW, prone throughout

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

Second half of crawl — LEFT arm pull, mirroring the right pull from Prompt A. The 16-frame loop alternates right and left pulls. Subtle variations prevent mechanical repetition.

## The 8 Poses (left to right)

POSE 1 — LEFT GRIP (continuation of Prompt A, Pose 8):
LEFT glove plants ahead — gripping. RIGHT arm extended forward, resting. LEFT forearm compresses for pull. Body prone, belly on ground, 55% height. Head up. Expression: determined.

POSE 2 — LEFT PULL START:
LEFT arm PULLS — elbow at 90 degrees. Body slides forward. RIGHT arm lifts, reaching forward. Belly drags — compression wave. RIGHT knee pushes. Expression: exertion.

POSE 3 — LEFT PULL MAXIMUM:
LEFT arm fully pulled. Maximum displacement. Belly compression wave at peak — mirror of A's Pose 4. RIGHT arm extended ahead. Body torques 2 degrees LEFT from pull bias. Expression: peak effort.

POSE 4 — LEFT ARM RELEASE:
LEFT releases, begins reaching. RIGHT glove plants. Belly settled. Expression: inter-pull relief.

POSE 5 — ARM TRANSITION:
Both mid-transition. REST FRAME. Head bobs. Slightly MORE tired expression than A's Pose 6.

POSE 6 — LEFT REACHES:
LEFT arm extends. RIGHT supports. Legs reposition. Expression: renewed but harder focus.

POSE 7 — READY FOR RIGHT PULL:
Mirrors A's Pose 1 with VARIATION — slight body roll, different belly contact. Expression: enduring determination.

POSE 8 — LOOP POINT:
Nearly identical to A's Pose 1 — subtle variation (2% wider chest from inhale, head 1 degree higher). Seamless loop to A1. Expression: baseline determined.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly
3. LEFT arm pull mirrors RIGHT — same mechanics, opposite arm
4. Subtle variations: body torque toward pulling side, different leg shuffle, progressive fatigue
5. 16-frame loop seamless — B8 flows to A1
6. Expression: progressive fatigue across the full 16-frame cycle
7. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 11. Wall-Slide — 8 frames (loop, 6 fps)

```
Generate a sprite sheet image of a character in 8 poses showing a wall-slide/wall-cling — pressed against a wall while sliding down slowly.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character is AIRBORNE — feet never at cell bottom, pressed against invisible wall to the RIGHT
- WEIGHT: 400 pounds clinging to a wall. The grip is desperate.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

WALL-SLIDE — unlockable. Fatman presses against a wall to his RIGHT and slides slowly down. Gloves and boot soles grip the surface. He's fighting gravity — 400 pounds on friction alone. The animation loops, showing grip-adjust and micro-slide cycles that convey effort.

## The 8 Poses (left to right)

POSE 1 — WALL CLING BASELINE:
Facing LEFT (away from wall). RIGHT arm UP and RIGHT — glove pressed flat against the wall above the head, fingers spread and gripping. LEFT arm at shoulder height against the wall. RIGHT boot sole pressed flat against wall at hip height. LEFT leg dangling below. Body angled — right side higher, left side droops 5 degrees. Belly hangs LEFT and DOWN — gravity pull. Cape hangs straight DOWN. Expression: strained determination.

POSE 2 — GRIP ADJUST:
Hands reposition — RIGHT hand lifts 1 inch and re-plants. Body drops 0.5 inches briefly. Belly swings 3% further left. Cape sways. Expression: flash of concern at grip slip.

POSE 3 — SLIDE DOWN:
Character has SLID 1-2 inches. Faint scrape suggestion above the right hand. Boot soles press harder. Body braces. Belly wobbles downward. Expression: renewed effort.

POSE 4 — GRIP TIGHTEN:
Slide arrested. RIGHT arm flexes — puffy segment bulges. Both boot soles at maximum contact. Body stabilized. Expression: controlled strain.

POSE 5 — FOOT ADJUST:
RIGHT boot lifts and repositions 3 inches higher. Body rotates 3 degrees during transition. LEFT leg swings. Belly shifts. Expression: focused on foot placement.

POSE 6 — STABILIZE:
All four contact points engaged. Maximum stability. Body at Pose 1 angle. Rest moment. Expression: steady determination.

POSE 7 — MICRO-SLIDE:
Another tiny 0.5-inch slide. Gravity persistent. Hands grip harder. Belly jiggles. Expression: continuous effort.

POSE 8 — REGAIN (loop point):
Returns to Pose 1 exact position. Seamless loop. Expression: strained determination.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. Faces LEFT, wall to RIGHT. Four contact points: both gloves, both boot soles
3. GRAVITY is the antagonist — character slowly slides despite gripping
4. Belly hangs LEFT and DOWN — pulled by gravity away from wall
5. Cape hangs straight DOWN — pure gravity
6. Cycle: stable → grip adjust → slide → arrest → foot adjust → stabilize → micro-slide → regain
7. Expression: STRAIN throughout — wall-clinging is exhausting at 400 pounds
8. Seamless loop — P8 to P1
9. Solid green (#00FF00) background, NO text, NO labels,no wall consistent scale
```

---

# BATCH 3 — Combat

---

## 12. Attack (Rubber Jab) — 16 frames (play-once, 12 fps)

### Prompt A — Frames 1-8: Windup Through Full Extension

```
Generate a sprite sheet image of a character in 8 poses performing the first half of a stretchy rubber punch — from ready stance through maximum arm extension and impact.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position across all 8 poses
- IMPORTANT: The character's arm STRETCHES to 2X normal length — the puffy Michelin-Man segments PULL APART with gaps between them. The arm does NOT change color or lose its quilted texture. The cells must be WIDE ENOUGH to contain the extended fist.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints. CRITICAL: the arm segments CAN stretch apart — gaps form between the puffy rolls, straps stretch thin.
- Gloves: Oversized bright yellow, head-sized fists. The punching fist GROWS to 1.5X head size at full extension.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The RUBBER JAB — Fatman's signature attack. His Michelin-Man arm STRETCHES like rubber, the puffy teal segments pulling apart with gaps between them while the brown leather straps stretch thin. The yellow glove at the end grows larger at full extension. On impact, a golden starburst explosion of energy erupts. The stretch follows cartoon rubber physics — windup compression, explosive extension, impact squash.

## The 8 Poses (left to right)

POSE 1 — BOXER READY:
Facing right, low boxer's crouch. Weight on back (left) foot, 65/35 rear bias. Both fists raised near chin — LEFT jab guard forward, RIGHT power hand tucked near right cheek. Elbows tight. Puffy arm segments compact and stacked — normal density. Cape hangs at rest. "F" buckle normal gold. Knees bent 20 degrees. Expression: fierce determination — ready to strike.

POSE 2 — WINDUP COMPRESSION:
Body COMPRESSES horizontally — torso 20% narrower, shoulders hunched toward ears. Storing elastic energy like a compressed spring. RIGHT fist pulled far BACK behind the body — elbow points straight behind, glove hidden behind the cape. The right arm's segments are ULTRA-COMPRESSED — squished together with no gaps, straps pushed outward by the compressed rolls, shorter and fatter than normal. LEFT arm maintains guard. Cape wraps tightly around right side, concealing the cocked fist. Legs widen for stability. Body torques — left shoulder forward, right shoulder FAR back, creating rotational stored energy. Belly compresses 5% as the torso tightens. "F" buckle starts faint golden glow. Expression: maximum concentration — brow deeply furrowed, teeth clenching, pupils dilated. Storing EVERYTHING.

POSE 3 — RELEASE ONSET:
The stored energy RELEASES. RIGHT arm begins rocketing forward. Arm at 1.2X normal length — the first visible stretch. Two gaps open between the three puffy segments — dark shadow visible between them. Straps stretched thin but still intact. Yellow glove at 1.1X head size — beginning to grow. LEFT arm guard steady. Body begins rotating — hips driving forward. Belly whips right from the torso rotation. Cape starts to flutter backward. "F" buckle glow brightening. White motion blur trail begins behind the extending fist. Expression: explosive YELL — mouth opens, brow forward, the scream of releasing stored power.

POSE 4 — HALF EXTENSION:
RIGHT arm at 1.5X length — clearly rubber-stretched. Three distinct gaps between segments — each gap shows dark shadow, the segments are individual floating puffy balls connected by thin stretched straps. Brown straps visibly thinned — like rubber bands being pulled. Yellow glove at 1.3X head size — growing as it accelerates. The fist is 60% of the way to the right edge of the cell. Motion blur trails from the glove back to the shoulder. Body has rotated — right shoulder driving forward, left shoulder back. Belly swings forward from the rotation. Cape streams backward from the punch force. "F" buckle at medium glow. Expression: committed — eyes locked on the target, mouth in fierce snarl.

POSE 5 — FULL EXTENSION:
RIGHT arm at MAXIMUM 2X length — extending far to the right, the fist near the right edge of the cell. Segments maximally separated — three floating puffy teal balls with wide dark gaps between them, straps stretched to absolute limit (thin dark lines). Yellow glove at 1.5X head size — MASSIVE, the biggest single element in the frame. Knuckle ridges prominent, fist squared off for maximum impact surface. Body compact, leaning slightly back from the punch's reactive force. LEFT arm in tight guard. Cape streams straight back. "F" buckle at bright gold. Strong motion lines from fist back to shoulder — 6-8 white speed lines. Expression: fierce, locked-on target tracking — eyes narrowed, jaw set.

POSE 6 — IMPACT:
Same full arm extension. The yellow glove has made CONTACT — the front of the fist SQUASHES slightly, becoming 10% wider and flatter at the impact surface. GOLDEN STARBURST EXPLOSION erupts from the knuckles — bright gold center with radiating white impact lines, golden sparks, small debris fragments, and golden energy fragments scattering from the point of contact. A circular golden shockwave ripple expands from the impact. Tiny vibration lines between the stretched arm segments — the impact shockwave traveling back through the rubber arm. Body shifts forward 3% — reactive follow-through. Cape whips forward from the impact shockwave. "F" buckle at PEAK brightness — white-gold flash. Expression: impact power — eyes wide, teeth bared, the split-second of contact.

POSE 7 — POST-IMPACT HOLD:
Impact aftermath. Fist still at full extension but the starburst is dissipating — golden sparks scatter outward, the shockwave ring has expanded and faded. Glove returns from squash to round — back to 1.5X head size. Arm segments still at 2X extension but the vibration lines have stopped. Lingering golden sparkle trail from fist to shoulder. Body holds the rotated position. Cape begins to settle. "F" buckle dimming from peak. Expression: satisfied power — the slight widening of a grin, knowing the hit landed.

POSE 8 — SNAP-BACK ONSET:
The arm begins RETRACTING. Right arm down to 1.7X length — segments starting to close their gaps. Straps thickening as they un-stretch. Glove at 1.4X, shrinking. The retraction has a SNAP quality — the segments are pulling together with elastic force, bouncing. Body starts to lurch FORWARD — the retracting rubber arm pulls the body toward the impact point (Newton's third law). Cape billows forward from the body lurch. Remaining golden sparkles trail behind the retracting fist. "F" buckle glow dimming fast. Expression: effort of absorbing the recoil — jaw tightens.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. ARM STRETCHES via Michelin-Man physics: segments PULL APART, straps stretch thin — the arm does NOT change color, does NOT become bare skin, does NOT lose the quilted diamond texture on each segment
3. Arm length: 1X (P1-2), 1.2X (P3), 1.5X (P4), 2X (P5-7), 1.7X retracting (P8)
4. Glove scale: 1X head (P1-2), 1.1X (P3), 1.3X (P4), 1.5X (P5-7), 1.4X (P8)
5. Golden VFX: buckle glow builds (P1-5), starburst EXPLOSION at impact (P6), dissipates (P7-8)
6. Body rotates into the punch: torso torques (P2-3), hips drive (P4-5), holds (P6-7), recoils (P8)
7. Feet stay PLANTED — body is the anchor, only the arm extends
8. Cape reacts: wraps tight in windup (P2), streams back during punch (P3-5), whips from impact (P6), settles (P7-8)
9. Expression: ready → concentrating → explosive yell → committed → fierce → impact power → satisfied → recoil effort
10. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Snap-Back and Recovery

```
Generate a sprite sheet image of a character in 8 poses showing the second half of a stretchy rubber punch — arm snap-back recoil and recovery to ready stance.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position
- The arm RETRACTS with elastic snap — segments compress together accordion-style, becoming FATTER and STUBBIER than normal before settling back

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The punch has landed. Now the rubber arm SNAPS BACK like a released rubber band — segments compress together accordion-style, bunching up and becoming shorter and fatter than normal. The recoil pulls the body forward. Then the arm and body settle back to normal.

## The 8 Poses (left to right)

POSE 1 — SNAP-BACK ACCELERATION (continuation of Prompt A, Pose 8):
Arm at 1.7X length, retracting fast. Segments closing gaps. Straps thickening. Glove at 1.4X, shrinking. Body lurching forward from recoil. Golden sparkles trailing behind retracting fist. "F" buckle dimming. Expression: recoil effort.

POSE 2 — RAPID RETRACTION:
Arm at 1.3X — retracting fast. Segments nearly touching but OVERSHOOTING — they're compressing PAST normal contact, starting to squeeze together. Straps buckling from the compression. Glove at 1.2X. Body lurches further forward — pulled by the rubber recoil, feet sliding forward 2 inches. Cape whips forward past the body. Belly swings forward from the lurch. Last golden sparkles dissipating. Expression: riding the recoil — eyes squinting from the force.

POSE 3 — ACCORDION COMPRESS:
Arm at 0.8X normal length — SHORTER and FATTER than normal. The segments have OVER-COMPRESSED — squished together so tightly the arm looks like a stubby, fat sausage. Each segment is wider and shorter than normal. Straps BUCKLED and bunched, pushed outward by the compressed rolls. Glove at 1.1X — still slightly oversized, pulled close to the shoulder. Body at maximum forward lurch — leaning past the feet, about to need to catch balance. Cape fully forward, draped across the front. Belly forward 15%. Expression: comedic recoil — eyes wide, cheeks puffed, the body being yanked by its own arm.

POSE 4 — ARM BOUNCE-BACK:
The compressed arm BOUNCES — extending back from 0.8X to 1.1X, overshooting normal by 10%. Segments decompressing with visible springy energy — each segment pops outward. Straps snap back to normal tension. Glove at 1X — normal head-sized. Body starts to recover balance — pulling back from the forward lurch. Cape begins swinging back. Belly oscillates. Expression: regaining composure — surprise fading.

POSE 5 — ARM SETTLES:
Arm returns to exactly 1X normal length. All segments at normal spacing, straps at normal snugness. Arm is at the character's side, no longer extended. Body upright — balance recovered. Glove at 1X. Cape swings behind. Belly at 5% forward — settling. The fist is coming back up toward guard position. A few last tiny golden sparkles float near the fist — remnants of the impact energy. Expression: composure — jaw relaxes.

POSE 6 — GUARD RECOVERY:
RIGHT fist rising toward chin guard — halfway between hip and chin. LEFT guard fist maintaining position. Body returning to boxer stance — weight settling to 65/35 rear bias. Cape settling behind. Belly at 2% forward — last wobble. Last sparkle fades. Expression: returning focus.

POSE 7 — NEAR-READY:
Both fists nearly at guard position — RIGHT fist at chin height, LEFT jab guard forward. Knees re-bending to combat crouch. Cape at rest. Belly at center. Weight distributed for combat. Expression: confident — one corner of the mouth slightly upturned. The punch LANDED.

POSE 8 — BOXER READY:
Full return to Pose 1 baseline from Prompt A — identical boxer's ready stance. Both fists in guard, knees bent, weight loaded, cape at rest, belly at center, "F" buckle normal gold. Expression: fierce determination — but with a subtle satisfied quality. Ready for the next punch or combo transition.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly
3. ARM RETRACTION uses ACCORDION PHYSICS: segments compress past normal (P2-3), bounce back (P4), settle (P5)
4. Arm length: 1.7X (P1), 1.3X (P2), 0.8X squished (P3), 1.1X bounce (P4), 1X normal (P5-8)
5. Glove shrinks: 1.4X (P1), 1.2X (P2), 1.1X (P3), 1X (P4-8)
6. Body LURCHES forward from recoil (P1-3), recovers balance (P4-5), returns to stance (P6-8)
7. Cape surges forward during lurch (P1-3), settles (P4-8) — same Newton's law pattern
8. Golden sparkle trail fades through P1-6
9. Expression: effort → squinting → comedic surprise → regaining → composure → focus → confident → ready
10. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 13. Breakdance Combo — 16 frames (play-once, 11 fps)

### Prompt A — Frames 1-8: Drop and Windmill

```
Generate a sprite sheet image of a character in 8 poses performing the first half of a breakdance windmill kick finisher — dropping to the ground and spinning.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position across all 8 poses
- The character's LEGS STRETCH during the windmill spin — Michelin-Man segments pull apart like the arm stretch in the punch, but for the legs

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build — they CAN stretch like the arms, segments pulling apart with straps thinning. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The BREAKDANCE COMBO FINISHER — triggered by pressing attack twice. Fatman drops to the ground and spins on his upper back in a windmill kick. His Michelin-Man legs STRETCH outward for extra reach during the spin. A golden energy ring forms around his spinning body, tracing the path of the extended boot tips. This first prompt covers the drop-to-ground and the main windmill rotation.

## The 8 Poses (left to right)

POSE 1 — DROP INITIATE:
Fatman drops from standing — RIGHT yellow glove plants on the ground for support. LEFT leg kicks out to begin the sweep. Body low and tilting toward ground. Cape swirls from the rapid drop. "F" buckle starts faint glow. Weight shifting to planted hand and shoulder. Expression: fierce commitment.

POSE 2 — BACK PLANT:
Rolls onto UPPER BACK — shoulders touching ground, hips rising. Both legs in the air, spreading apart. Leg segments START to EXTEND — pulling apart, straps thinning. Both red boots kick upward. Cape pinned beneath the back, fanning. Gloves brace against ground. "F" buckle brighter. A faint golden circular outline begins forming. Expression: focused intensity.

POSE 3 — WINDMILL START:
Full windmill rotation begins. Body on back, spinning. RIGHT leg at 12 o'clock (up), LEFT at 6 o'clock. Legs STRETCHED to 1.3X — segments separated with visible gaps, straps stretched. Golden ring half-formed, tracing boot path. Cape twists beneath. "F" buckle bright. Gloves push ground for momentum. Expression: battle grin.

POSE 4 — WINDMILL 90 DEGREES:
Quarter rotation. RIGHT leg at 3 o'clock (right), LEFT at 9 o'clock (left). Legs at MAXIMUM 1.5X stretch — segments widely spaced, diamonds stretched, straps thin. Golden energy ring is now FULL CIRCLE with spark particles orbiting along it. Belly points upward. "F" buckle peak glow. Cape swirls beneath. Expression: fierce joy.

POSE 5 — WINDMILL 180 DEGREES:
Half rotation. Legs swapped — RIGHT at 6, LEFT at 12. Maximum extension maintained. Golden ring at full intensity — thick, bright, sparks at boot tips. PEAK POWER frame. Centrifugal force pulls segments taut. Expression: savage grin — teeth bared, eyes wild.

POSE 6 — WINDMILL 270 DEGREES:
Three-quarter rotation. LEFT at 3, RIGHT at 9 (mirror of P4). Legs still extended. Golden ring beginning to fade. Spin slowing. Cape still whirling. Expression: effort maintaining.

POSE 7 — FINAL SWEEP:
Last sweep. Legs RETRACTING — 1.5X back toward 1.2X, segments compressing closer. Golden ring breaking apart — fragments of golden energy arc outward. Spin momentum converting to finale. Expression: determination.

POSE 8 — SLAM SETUP:
RIGHT leg extended (1.2X) reaching toward the ground for the slam. LEFT leg retracting. Body pivoting from back-spin toward low crouch. Golden ring partially shattered. Cape whipping from the rotation change. Expression: impact preparation — eyes lock on the ground target. Transitions to Prompt B.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. LEGS STRETCH via Michelin-Man physics — same as the arm punch but for legs
3. Leg length: 1X (P1), 1.1X (P2), 1.3X (P3), 1.5X (P4-6), 1.2X (P7), 1.2X (P8)
4. Golden energy ring: forming (P2-3), full circle (P4-6), breaking apart (P7-8)
5. The windmill is on UPPER BACK — not head, not belly. Hands brace against ground
6. Rotation: start (P3), 90° (P4), 180° (P5), 270° (P6), final sweep (P7)
7. Cape wraps beneath during spin, whips during transition
8. "F" buckle glow builds through rotation, peaks at P5
9. Expression: commitment → focus → battle grin → fierce joy → savage → effort → determination → preparation
10. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Ground Slam and Victory

```
Generate a sprite sheet image of a character in 8 poses showing the second half of a breakdance windmill finisher — ground slam impact and victory pose.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position across all 8 poses

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The windmill spin ends with a dramatic ground slam — the extended boot impacts the ground with a golden shockwave. Then Fatman rises into a victorious combo-finish pose.

## The 8 Poses (left to right)

POSE 1 — GROUND SLAM (continuation of Prompt A, Pose 8):
RIGHT leg SLAMS into the ground — boot impacts with a GOLDEN SHOCKWAVE BURST. Bright golden starburst at impact point. Dust cloud explosion. LEFT leg still slightly elevated, retracting to normal length. Body pivots from spin to low crouch. Golden ring fragments EXPLODE outward. "F" buckle peak flash. Arms brace against ground. Cape slaps ground from sudden stop. Expression: impact satisfaction — teeth bared, eyes blazing.

POSE 2 — IMPACT AFTERMATH:
Both legs on ground, retracting to normal length (1X). In a deep crouch — knees bent, hands on ground. Golden shockwave ring expanding and fading. Dust settling. Remaining golden sparks scatter outward. "F" buckle bright. Cape spread on ground behind. Expression: fierce triumph.

POSE 3 — RISING START:
Pushes up from ground. ONE glove pushes off, other fist clenches at side. Legs normal. Rising from crouch toward standing. Cape begins lifting. Golden sparkles linger around the body. "F" buckle dimming. Expression: confident power.

POSE 4 — RISING MID:
Halfway to standing. Knees at 45-degree bend. Arms rising — one fist coming up for a flex. Body straightening. Cape lifting and settling behind. Sparkles fading. Expression: growing smirk.

POSE 5 — VICTORY POSE:
Standing FULLY UPRIGHT in a victorious stance — chest PUFFED, chin UP, one fist RAISED in a dramatic flex. The raised fist is at full height above the head, arm slightly stretched (1.1X — a tiny stretch flex). Body at 105% height — slight victory stretch. Cape settles dramatically behind — one final billow. Last golden sparkles fade like firefly embers. "F" buckle normal gold but polished bright. Belly puffed with pride — 5% wider than normal. Expression: FULL CONFIDENT SMIRK — one side of the mouth pulled up in a cocky grin, eyes half-lidded with satisfaction, brow relaxed. He KNOWS that combo landed.

POSE 6 — VICTORY HOLD:
Same pose as P5 but with micro-variation: the raised fist rotates 5 degrees, the chest deflates 2% from the puff, the smirk deepens slightly. If this frame loops with P5, it creates a brief victory-hold animation. Cape settles to rest. No more sparkles.

POSE 7 — RECOVERY:
Arm lowers from the flex. Body returns to 100% normal proportions. The smirk softens to a determined frown. Arms beginning to move toward idle guard or resting position. Feet adjusting to normal stance width. Expression: transitioning from victory to readiness.

POSE 8 — READY:
Full baseline pose — identical to idle start. Guard or ready stance. All elements normal. Expression: baseline determination. Clean transition to idle.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly
3. Ground slam (P1) is the CLIMAX — golden shockwave, dust, maximum VFX
4. Legs return to normal length by P2 — no more stretch
5. Rising arc: ground (P1-2), crouching (P3), standing (P4), VICTORY POSE (P5-6), recovery (P7-8)
6. Victory pose (P5-6) is iconic: chest puffed, fist raised, cocky smirk
7. Golden VFX: slam burst (P1), expanding (P2), sparkles (P3-4), embers (P5), gone (P6-8)
8. Expression: satisfaction → triumph → confident → smirk → smirk deepened → softening → determined → ready
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 14. Air Belly Bounce — 16 frames (play-once, 10 fps)

### Prompt A — Frames 1-8: Tuck Through Belly Slam

```
Generate a sprite sheet image of a character in 8 poses performing the first half of an air belly-slam bounce — from mid-air tuck through belly-first impact.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character is AIRBORNE in all poses — no ground contact
- VERTICAL POSITION: Neutral height (P1-2), dropping LOWER (P3-6), impact at LOWEST (P7-8)
- The character's BELLY STRETCHES DOWNWARD — Michelin-Man physics, the belly elongates below the body like a wrecking ball on a chain

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent BELLY that can STRETCH downward.
- Belt: Brown leather belt with golden "F" buckle — acts as the stretch anchor at the top of the belly.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The BELLY BOUNCE — both combat move AND movement tool. Fatman slams his belly downward like a wrecking ball, damaging enemies below, then bounces HIGHER than where he started. The belly follows Michelin-Man stretchy physics — the quilted fabric stretches, creating an elongated belly-drop. The "F" buckle is the anchor point at the top.

## The 8 Poses (left to right)

POSE 1 — MID-AIR READY:
Airborne, falling pose. Body slightly forward, arms out for balance, legs dangling. Cape floating upward behind. Looking DOWN — tactical, scanning for a bounce target. Belly at normal round shape. Expression: focused downward scanning.

POSE 2 — TUCK:
Curls into tight ball. Arms wrap around knees, gloves grip shins. Knees to chest. Body spherical — a teal cannonball. Cape wraps around outside. "F" buckle hidden. White compression lines showing stored energy. Expression: concentrated power.

POSE 3 — BELLY EXTENDS (stretch start):
UNFURLS explosively. Arms snap outward, legs kick up and apart above. Belly STRETCHES DOWNWARD — 1.3X normal size, elongated below the body. Quilted diamonds stretching. "F" buckle at belly top, glowing faint gold. Cape flies upward. Boots kicked above belly. Character LOWER in cell. Expression: fierce determination — looking down.

POSE 4 — BELLY MAXIMUM DROP:
Belly at FULL EXTENSION — 1.5X normal, hanging below like a massive teal wrecking ball. Diamond pattern stretched wide. Belly is the LARGEST and LOWEST element. "F" buckle bright gold. Arms spread above, legs above belly. Cape straight up. Strong downward motion lines. Golden glow around belly bottom. Character at LOWEST position. Expression: battle yell — mouth wide open.

POSE 5 — ACCELERATING:
Same belly extension. Falling faster. Body angled more steeply downward. Speed lines intensify — 8+ downward lines. The belly's bottom surface is TAUT and rounded — a wrecking ball at terminal velocity. Golden glow at belly bottom intensifies. Cape at maximum upward billow. Expression: fierce commitment.

POSE 6 — PRE-IMPACT:
About to hit. Belly bottom approaching the impact zone. Body compressed — bracing for impact, arms spreading wide for balance. Legs kicked up high. Everything focused on the belly as the impact instrument. "F" buckle blazing. Maximum speed lines. Expression: IMPACT READY — eyes wide, teeth clenched.

POSE 7 — IMPACT:
Belly SLAMS. Bottom surface SQUASHES FLAT — much wider and flatter. GOLDEN STARBURST EXPLOSION from the squashed surface — sparks, white impact lines, debris, golden shockwave rings spreading outward. "F" buckle at PEAK brightness. Arms flung upward. Cape whips up. Body already starting to LAUNCH UPWARD — elastic energy converting to vertical velocity. Expression: impact absorption — eyes wide, teeth clenched, the split-second of massive force.

POSE 8 — BOUNCE INITIATION:
Belly SNAPS BACK — retracting from the squash, segments bunching accordion-style. Body starts ROCKETING UPWARD. Cape trails far below from upward velocity. "F" buckle dimming. Lingering golden sparks at the impact point below. Strong UPWARD speed lines — more prominent than the downward lines. Character begins to RISE in the cell. Expression: excited power — the bounce is launching him. This transitions to Prompt B.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. BELLY is the weapon — stretches DOWNWARD (P3-6), squashes flat on impact (P7), snaps back (P8)
3. Belly stretch: 1X (P1-2), 1.3X (P3), 1.5X (P4-6), squash flat (P7), retracting (P8)
4. "F" buckle at TOP of belly is the stretch anchor — glows from P3, peaks at P7
5. VERTICAL POSITION: neutral (P1-2), dropping (P3-6), lowest at impact (P7), rising (P8)
6. Speed lines: none (P1-2), downward building (P3-6), impact burst (P7), UPWARD (P8)
7. Cape opposite to velocity: up when falling, snaps down when bouncing up
8. Expression: scanning → concentrated → fierce → yelling → committed → bracing → impact → excited
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Bounce Launch and Recovery

```
Generate a sprite sheet image of a character in 8 poses showing the second half of an air belly-slam bounce — upward launch, peak height, and air recovery.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character is AIRBORNE — VERTICAL POSITION: Rising ABOVE starting height (P1-5) then at peak (P6-8). The bounce GAINS height — Poses 5-8 should be HIGHER in the cell than Prompt A's Pose 1

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

The belly bounce has LAUNCHED Fatman upward with MORE force than a normal jump. This is the movement payoff — he gains height, reaches platforms, chains bounces. The upward velocity is intense, the belly snaps back to normal, and he reaches a height ABOVE where the bounce started.

## The 8 Poses (left to right)

POSE 1 — BOUNCE LAUNCH (continuation of Prompt A, Pose 8):
Body ROCKETING upward. Belly retracting — segments bunching accordion-style, shortening from the snap-back. Entire body launching with intense upward velocity. Cape trails FAR below from violent upward speed. "F" buckle dimming. Lingering golden sparks at impact point below (lower in the cell). Strong UPWARD speed lines — 8+ white lines. Expression: excited determination — the launch is powered by the belly's elastic energy.

POSE 2 — RAPID ASCENT:
Soaring upward FAST. Belly nearly retracted to normal — 1.1X, final bunching. Body in streamlined upward pose — arms reaching up, legs below. Cape trails straight down — maximum downward extension from the violent upward velocity. Speed lines strong. Golden sparks left behind far below. "F" buckle fading. Character significantly HIGHER than Prompt A's Pose 1 height. Expression: fierce joy.

POSE 3 — BELLY NORMAL:
Belly fully retracted to normal 1X size. Normal round shape. Body still ascending but decelerating. Arms transition from upward reach to forward/outward — reaching for a destination platform. Cape still below but shortening as velocity drops. Speed lines thinning. No more sparkle VFX. Character HIGHER in cell. Expression: confident determination — scanning where to go.

POSE 4 — HIGH SOAR:
Well ABOVE starting height — the movement payoff is clear. Body in a dynamic reaching pose — one arm forward, one at side, like a superhero in flight. Legs in comfortable tuck. Cape streaming behind and below — less extreme now. Minimal speed lines. Belly normal. Expression: confident grin — he's going somewhere good.

POSE 5 — PEAK APPROACH:
Near the top of the bounce arc. Velocity slowing. Body relaxing from the dynamic pose — arms at sides, legs dangling. Cape floating gently below. No speed lines. HIGHEST point in the cell. Expression: satisfied — the bounce worked perfectly.

POSE 6 — BOUNCE APEX:
Absolute peak height. Zero vertical velocity — brief float. Body relaxed and upright mid-air. Arms slightly out, palms down. Legs dangling naturally. Cape hangs below in gentle curve. Belly at rest. "F" buckle normal gold. Expression: satisfied smirk — calm confidence at peak altitude. Still clearly HIGHER than Pose 1 of Prompt A.

POSE 7 — BEGINNING DESCENT:
Body tips slightly forward-down — gravity reclaiming him. Arms adjust for the descent — out for balance. Legs start extending downward. Cape begins to lift as the body descends. Belly shifts slightly downward. Expression: alert readiness — scanning for landing spot or next bounce target.

POSE 8 — AIR RECOVERY:
Ready for what's next — falling, landing, or chaining another bounce. Neutral airborne pose — arms out, legs dangling, slight forward lean. Cape floating gently above-behind. Belly at neutral. Expression: tactical awareness — eyes scanning, mouth set, ready for the next action. Clean transition to fall animation or another belly bounce.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly
3. The bounce is STRONGER than the fall — upward motion more prominent than the downward approach
4. Belly returns to normal by P3 — the snap-back completes early in this half
5. Vertical position tells the story: rising fast (P1-3), high soar (P4-5), peak (P6), descending (P7-8)
6. All poses P4-8 are HIGHER in the cell than Prompt A's Pose 1 — the height gain is visible
7. Cape trails DOWN during ascent (opposite to motion), lifts during descent
8. Speed lines: strong upward (P1-2), thinning (P3-4), gone (P5-8)
9. Expression: excited → joy → determined → confident → satisfied → smirk → alert → tactical
10. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

# BATCH 4 — Reactions

---

## 15. Hurt/Flinch — 4 frames (play-once, 12 fps)

```
Generate a sprite sheet image of a character in 4 poses showing a quick hit-reaction flinch.

## CRITICAL IMAGE RULES
- All 4 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position
- This is FAST — 4 frames at 12fps = 0.33 seconds. Every frame is a distinct, readable action beat.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

Fatman takes a HIT. This is the damage reaction — it must be FAST (0.33 seconds) so it doesn't lock the player out of control for too long. The flinch shows impact absorption, recoil, and rapid recovery. Despite being hurt, he stays on his feet — he's tough.

## The 4 Poses (left to right)

POSE 1 — IMPACT HIT:
Fatman has just been HIT from the left side. His head SNAPS to the right from the impact. Body recoils backward — leaning RIGHT at 15 degrees away from the hit source. Both arms fling outward and back — yellow gloves open, fingers spread, a reflexive startle. Left shoulder dips forward from where the hit landed. White IMPACT STARS around the head — 3-4 small star shapes. The body COMPRESSES 5% — the impact squash. Belly swings RIGHT from the recoil — 15% overshoot. Cape billows LEFT — pushed by the impact shockwave toward the hit source. Knees buckle slightly — bending 10 extra degrees. Expression: SHOCK and PAIN — eyes squeezed shut, mouth open in a gasp/grunt, brow twisted in pain, cheeks compressed.

POSE 2 — MAXIMUM RECOIL:
Peak backward lean — 20 degrees right. The body is at maximum displacement from the hit. Arms still flung outward. Head turned right, still reacting. Body compresses further — 8% squash. Belly at peak rightward swing — 20%. Cape at peak leftward billow. One foot lifts slightly — nearly staggering. Impact stars fading. Expression: peak pain — eyes still shut, mouth wide, facial muscles contracted.

POSE 3 — RECOVERY SNAP:
Fatman fights BACK to center — determination overriding pain. Body snaps from 20-degree lean back to 5 degrees. Head turning back forward. Arms pulling inward — beginning to form a guard. Belly passes through center, 5% leftward overshoot. Cape swings right. The squashed body stretches back — 102% height momentarily. Feet planted firmly — regaining stance. Impact stars gone. Expression: ANGER overriding pain — eyes SNAP open, furious, brow drops into a V, mouth shifts from gasp to snarl. He's MAD about being hit.

POSE 4 — RECOVERY READY:
Nearly back to baseline. Body at 1-degree lean — almost upright. Fists clenching in rising guard position. Belly at 2% overshoot — last micro-wobble. Cape settling. Feet planted. Body at normal proportions. Expression: FIERCE RAGE — more angry than before the hit. Eyes burning, jaw clenched, teeth bared. Being hit made him MEANER. Ready to retaliate. Clean transition to idle or attack.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. The flinch is EXACTLY 4 frames — no padding, no filler. Every frame has a distinct visual beat.
3. Arc: impact (P1), maximum recoil (P2), recovery snap (P3), ready (P4)
4. Expression transforms: shock/pain (P1) → peak pain (P2) → anger overriding pain (P3) → fierce rage (P4)
5. Being hit makes him ANGRIER, not weaker — the recovery expression is MORE fierce than his normal idle
6. Belly: right swing (P1-2), passes through center (P3), settles (P4)
7. Cape: pushed toward hit source (P1-2), swings opposite (P3), settles (P4)
8. Body squash on impact (P1-2), stretch on recovery (P3), normal (P4)
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

---

## 16. Death/KO — 16 frames (play-once, 8 fps)

### Prompt A — Frames 1-8: Stagger and Collapse

```
Generate a sprite sheet image of a character in 8 poses showing the first half of a dramatic death/knockout — from the final hit through collapsing to the ground.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character's feet at the same Y position across all 8 poses
- WEIGHT: 400 pounds falling to the ground. This is HEAVY, DRAMATIC, and FINAL.

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows. Wide scowling mouth. No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large, round, prominent belly.
- Belt: Brown leather belt with golden "F" buckle.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps at joints.
- Gloves: Oversized bright yellow, head-sized fists.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather, heavy flat soles.
- Cape: Red, attached at both shoulders, 1-frame motion delay.

## Context

Fatman has been DEFEATED. HP at zero. This is his death animation — a dramatic, heavy, tragic collapse. He staggers, knees buckle, he falls forward, and hits the ground with the full weight of 400 pounds. The "F" buckle loses all glow and goes dark. The animation should be emotionally impactful — a hero falling.

## The 8 Poses (left to right)

POSE 1 — FINAL HIT STAGGER:
Facing right, staggering from a devastating blow. Body leans BACKWARD at 25 degrees. Arms limp at sides — fists unclenched for the first time, fingers loose, gloves open. Head tilted back, chin up, eyes looking at the sky. Knees deeply bent, feet shuffling backward. Belly hangs forward loosely — no tension, pure gravity. Cape spreads behind from the backward lean. "F" buckle FLICKERS — the gold light stuttering, dying. Expression: DEFEAT — eyes half-closed, mouth open and slack, brow raised in disbelief. He knows he's done.

POSE 2 — KNEES BUCKLE:
Knees GIVE WAY — bending past 90 degrees, collapsing inward. The body drops — height decreasing to 80%. Arms dangle — no guard, no fight left, hands hanging limp at hip height. Head bows forward — chin dropping toward chest, the fight leaving him. Body tilting forward now — the backward stagger overcorrecting into a forward collapse. Belly swings forward heavily — pure dead weight. Cape drapes loosely, no tension. "F" buckle light DIES — goes dark grey, completely extinguished. Expression: acceptance — eyes closing, mouth relaxing from the slack gasp, brow unfurrowing. Surrendering.

POSE 3 — FORWARD FALL:
Falling FORWARD — body past the tipping point. Knees on the ground or nearly so. Torso at 45-degree forward lean. Arms swinging forward from the momentum — limp pendulums, gloves reaching toward the ground. Head drops — looking at the ground. Belly swings under the falling torso. Cape lifts from the forward fall — rising behind as the body drops. "F" buckle dark and lifeless. Height at 60%. Expression: eyes closed, mouth slightly open, peaceful — the fight is over.

POSE 4 — HANDS BRACE:
Yellow gloves HIT the ground — palms down, arms partially bracing the fall but unable to support 400 pounds. Elbows bending under the weight. Knees on ground. Torso at 60 degrees forward. Belly beginning to contact the ground — the front of the belly touches first. Cape at peak lift — highest it will go. "F" buckle dark. Dust puffs where the hands and knees hit. Height at 45%. Expression: eyes closed, slight grimace from the ground contact.

POSE 5 — ARMS COLLAPSE:
Arms GIVE OUT — elbows buckle, forearm segments compress as they fail to hold the weight. The body crashes forward. Torso at 80 degrees — nearly horizontal. Belly FLATTENS against the ground — spreading outward as 400 pounds compresses it. Face approaching the ground. Cape falling back down over the body. Major dust cloud from the body's impact. Height at 35%. Expression: unconscious acceptance.

POSE 6 — BELLY IMPACT:
Full belly SLAMS the ground — the biggest impact. Body nearly horizontal, face-down. Belly compressed flat — maximum width spread, quilted diamonds stretched. The ground absorbs 400 pounds. Dust cloud EXPLODES outward. Arms splayed to the sides, gloves palm-up. Legs extending behind. Cape drapes over the fallen body. "F" buckle pressed against the ground, dark and lifeless. Height at 25%. Expression: eyes closed, face at ground level.

POSE 7 — SETTLING:
The body has hit and is SETTLING — the initial bounce/recoil from the belly impact. Body lifts 2 inches from the elastic belly bounce, then settles back. Last of the impact dust expanding. Arms in final resting position — splayed out at 45 degrees. Cape pooled over and around the body. Belly compresses into final flat state. Expression: fully unconscious, slack.

POSE 8 — FALLEN (final pose):
STILL. Face-down on the ground, completely prone. Arms splayed. Legs behind. Cape draped over the body like a funeral shroud — covering the upper back and shoulders, red fabric spread across the fallen hero. Belly compressed flat beneath, widest spread. "F" buckle hidden beneath, DARK. Dust has settled. No movement. This frame holds — it's the death state. Expression: eyes closed, mouth slightly open, peaceful. He fought hard and fell. Height at 20% standing.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. The death is DRAMATIC and HEAVY — 400 pounds hitting the ground in stages
3. Collapse sequence: stagger back (P1), knees buckle (P2), fall forward (P3-4), arms fail (P5), belly slam (P6), settle (P7), still (P8)
4. "F" buckle DIES: flickering (P1), extinguished (P2), dark and lifeless (P3-8) — the light going out symbolizes the defeat
5. Expression: disbelief → acceptance → peace → grimace → unconscious → unconscious → slack → peaceful final
6. Height decreases: 100% → 80% → 60% → 45% → 35% → 25% → 22% → 20%
7. Cape drapes over the fallen body like a shroud in the final frames
8. Belly compresses against the ground progressively — the heaviest element making the heaviest impact
9. Dust VFX: small at knee/hand contact (P4), major at belly impact (P6-7), settled (P8)
10. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```

### Prompt B — Frames 9-16: Final Rest and Fade

```
Generate a sprite sheet image of a character in 8 poses showing the second half of a death/KO animation — the final settling, last breath, and complete stillness.

## CRITICAL IMAGE RULES
- All 8 poses in a SINGLE HORIZONTAL ROW — one row only, no stacking, no grid
- SOLID BRIGHT GREEN (#00FF00) chroma-key background everywhere
- No text, no labels, no captions, no pose names, no numbers, no borders
- Every pose shows the SAME character at the SAME scale
- Each pose occupies an equal-width cell — character centered
- Character is PRONE (face-down on the ground) in ALL poses — boots at the same Y position

## Character Reference (use for ALL poses)

A short, very stocky, round-bodied male superhero built like a fire hydrant crossed with a sumo wrestler. Proportions: roughly 3.5 heads tall, almost as wide as he is tall.
- Head: Bright yellow full-head mask. Two circular blue pads on ears. Thick angry eyebrows (now relaxed). Wide mouth (now slack). No hair.
- Body: Dark teal quilted bodysuit with diamond cross-hatch pattern. Large belly compressed against the ground.
- Belt: Brown leather belt with golden "F" buckle — DARK and lifeless.
- Arms: Chunky, puffy, Michelin-Man segmented in quilted dark teal. Brown leather straps.
- Gloves: Oversized bright yellow — palm-up, fingers loose.
- Legs: Same chunky segmented build. Brown leather straps.
- Boots: Oversized dark red-brown leather.
- Cape: Red, draped over the fallen body like a shroud.

## Context

Fatman is DOWN. This half shows the final micro-settling — a last breath that raises the body slightly, then complete stillness. These frames sell the emotional weight of the defeat. The "F" buckle is dark. The cape covers him like a blanket. One final breath creates a tiny rise-and-fall, then nothing.

## The 8 Poses (left to right)

POSE 1 — PRONE STILL (continuation of Prompt A, Pose 8):
Face-down, completely prone. Arms splayed at 45 degrees, gloves palm-up, fingers loose. Legs behind. Cape draped over upper back and shoulders. Belly flat beneath. "F" buckle dark, hidden. Dust settled. No movement. Expression: eyes closed, peaceful.

POSE 2 — MICRO-SETTLE:
Body shifts 1% to the right — the last settling from the impact, the body finding its final resting position on the uneven ground. One arm slides 0.5 inches outward. Cape adjusts with the shift. Otherwise identical to P1. Expression: unchanged.

POSE 3 — LAST BREATH INHALE:
A FINAL BREATH — the body rises 3%. The chest lifts slightly off the ground. The belly beneath expands 2% — the last inhale. The right hand's fingers twitch — a tiny 5-degree curl. Cape lifts 0.5 inches from the chest expansion. This is the HOPE FRAME — for a split second, it looks like he might get up. Expression: brow twitches — the faintest micro-furrow, as if he's trying to wake up.

POSE 4 — LAST BREATH EXHALE:
The breath releases. Body drops back to full prone — the 3% rise collapses back down. Belly deflates the 2%. Fingers relax from their twitch — returning to fully loose. Cape settles flat. The hope dies. This is the EMOTIONAL PUNCH — the audience thought he might recover, and he doesn't. Expression: brow smooths out. Complete relaxation. Truly done.

POSE 5 — ABSOLUTE STILL:
No movement whatsoever. Identical to the post-exhale state. Every element at rest. Cape flat. Arms flat. Belly flat. This frame and the remaining frames are the HELD STATE — the character stays in this pose on screen. Expression: peaceful finality.

POSE 6 — HELD STATE:
Identical to P5. The stillness is the point. In-game, this frame can hold indefinitely or loop between P5-P8 as a subtle "game over" state.

POSE 7 — CAPE FLUTTER:
The ONLY movement: a tiny breeze catches the cape edge — 1 inch of the cape's right edge lifts and flutters. Everything else is perfectly still. This micro-movement is the life-affirming contrast — the wind moves but the hero doesn't. Expression: unchanged.

POSE 8 — FINAL REST:
Cape settled from the flutter. Complete stillness again. This is the absolute final frame. The fallen hero at rest. Cape draped, arms splayed, belly flat, "F" buckle dark, eyes closed. Expression: peaceful. Nothing more to animate.

## Consistency Rules
1. Same character design, same scale, same costume in every pose
2. CONTINUITY: Pose 1 matches Prompt A's Pose 8 exactly
3. The character is PRONE throughout — face-down, 20% standing height, no rising
4. Last breath (P3-4) is the emotional beat: inhale hope (P3), exhale finality (P4)
5. "F" buckle remains DARK in every frame — the light is gone
6. Cape flutter (P7) is the ONLY movement in the final 4 frames — poetic contrast
7. Poses 5-8 are the HELD STATE — can loop as game-over pose
8. Expression: peaceful stillness throughout, except the micro-brow twitch in P3
9. Solid green (#00FF00) background, NO text, NO labels, consistent scale
```
