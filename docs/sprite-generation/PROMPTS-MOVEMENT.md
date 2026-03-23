# Fatman Movement Sprite Prompts (Gemini 3 Nano Banana Pro)

All prompts below use the same character reference and Gemini-optimized format
as the attack prompts in [PROMPTS-ATTACKS.md](PROMPTS-ATTACKS.md).

---

## Character Reference (shared — see PROMPTS-ATTACKS.md for full detail)

Short, stocky superhero. Bright yellow mask with blue cheek pads, quilted dark
teal bodysuit with diamond cross-hatch, chunky Michelin-Man segmented arms and
legs with brown leather strap bands at joints, oversized yellow gloves, brown
belt with golden "F" buckle, red cape, red boots.

---

## 1. Walk Cycle — 8 frames (loop)

### Generation Instructions

- Generate a single horizontal sprite sheet image with exactly 8 character poses side by side, evenly spaced
- Every pose must show the SAME character at the SAME scale on the SAME grey (#808080) background
- Each pose occupies an equal-width cell — character centered within each cell
- Ground line is consistent across all 8 cells — a thin dark line at the same Y position
- Character's FEET stay on the same ground line in every pose
- No borders, no labels, no numbers between poses

### The 8 Poses (left to right)

**POSE 1 — RIGHT CONTACT (heel strike):**
Fatman is mid-stride facing right. His RIGHT red boot has just landed ahead of him, heel touching the ground first, toes angled up. His LEFT leg is behind, boot flat, pushing off. His body leans very slightly forward with weight shifting onto the right foot. Both arms swing naturally — the LEFT yellow-gloved fist is forward (opposite leg), the RIGHT fist is behind. The quilted teal arm segments compress and extend naturally with each swing. Red cape trails slightly to the left from forward motion. "F" buckle visible. Expression is a neutral determined look — not angry, not happy. Belly sways slightly forward ahead of the hips (one-beat lag).

**POSE 2 — RIGHT PASSING:**
Weight is fully on the RIGHT foot, which is flat on the ground. The LEFT leg lifts off the ground and swings forward, boot just clearing the ground. The body is upright — tallest point in the cycle. Both arms are roughly at the sides, transitioning between swing directions. Cape hangs mostly at rest. Belly centered over hips. This is the "tall" frame in the walk cycle.

**POSE 3 — RIGHT PUSH-OFF:**
The RIGHT foot is now behind, pushing off the ground with the ball of the foot. The LEFT leg is swinging forward, knee leading. Arms have swung to the opposite positions from Pose 1 — RIGHT fist forward, LEFT fist back. Body leans slightly forward from the push-off. Cape drifts slightly from the gentle motion. Belly sways slightly to the right (delayed follow-through from the step).

**POSE 4 — LEFT CONTACT (heel strike, mirrored stride):**
Mirror of Pose 1 — the LEFT red boot is now landing ahead, heel first. RIGHT leg is behind, pushing off. LEFT yellow-gloved fist is behind, RIGHT fist is forward. Same slight forward lean, same cape drift. This is the symmetrical counterpart to Pose 1.

**POSE 5 — LEFT PASSING:**
Mirror of Pose 2 — weight fully on LEFT foot. RIGHT leg lifts and swings forward. Tallest upright position. Arms at sides transitioning.

**POSE 6 — LEFT PUSH-OFF:**
Mirror of Pose 3 — LEFT foot pushing off behind, RIGHT leg swinging forward. Arms swapped again.

**POSE 7 — RETURN CONTACT (right heel strike, slight variation):**
Nearly identical to Pose 1 but with a subtle variation — the body is very slightly more upright, and the belly has a slightly different sway offset. This prevents the 4-frame loop from looking too mechanical. Same right-foot-forward stance.

**POSE 8 — RETURN PASSING (slight variation):**
Nearly identical to Pose 2 with a subtle variation — perhaps the cape has slightly more lift, or the arm swing is at a slightly different angle. This frame loops seamlessly back to Pose 1.

### Consistency Rules

1. Same character design in every pose — no costume changes, no proportion drift
2. Walk is HEAVY and DELIBERATE — Fatman is a big guy, his steps have weight. No bouncy/floaty motion
3. Belly and cape have one-beat follow-through lag behind the body's motion
4. The quilted diamond pattern is visible on the teal suit in every frame
5. Arms swing naturally opposite to legs (right arm forward when left leg forward)
6. Feet stay on the ground line — no floating or sinking between frames
7. Poses 1-3 and 4-6 are approximate mirrors (right step / left step)
8. Poses 7-8 are subtle variants of 1-2 to avoid mechanical repetition in the loop
9. Grey (#808080) background, consistent ground line, consistent scale

---

## 2. Run Cycle — 8 frames (loop)

### Generation Instructions

- Generate a single horizontal sprite sheet image with exactly 8 character poses side by side, evenly spaced
- Every pose must show the SAME character at the SAME scale on the SAME grey (#808080) background
- Each pose occupies an equal-width cell — character centered within each cell
- Ground line is consistent across all 8 cells — a thin dark line at the same Y position
- **CRITICAL — At least one foot must be touching the ground line in EVERY frame.** Fatman is too heavy to leave the ground during a run. This is a grounded power charge, NOT a sprint with an aerial phase.
- No borders, no labels, no numbers between poses

### The 8 Poses (left to right)

**POSE 1 — RIGHT HEEL STRIKE (double support):**
Fatman is mid-charge facing right. His RIGHT red boot SLAMS down heel-first ahead of him — the boot's heel is firmly on the ground line, toes angled up from the impact. His LEFT boot is still flat on the ground behind him, toes down, not yet lifted. BOTH feet touch the ground — the widest stance in the cycle. Body leans forward aggressively, about 15–20 degrees. His weight is transferring from back foot to front foot. Arms pumping hard opposite to legs — LEFT yellow-gloved fist drives forward at chest height, elbow bent 90 degrees, RIGHT fist pulled far back past his hip. You can see the quilted teal Michelin-Man arm segments compressing on the bent arm and stretching on the extended arm. Red cape streams behind and slightly upward from the forward momentum. "F" buckle visible. Expression is determined — gritted teeth, brow furrowed, EFFORT visible in the face. Belly pushes forward ahead of the hips from momentum, one beat ahead of the torso.

**POSE 2 — RIGHT LOADING (double support, weight transfer):**
Weight rolls forward onto the RIGHT foot — boot is now flat on the ground, bearing his full mass. LEFT foot is still on the ground but only the toe tip touches — about to peel off. Body still leaning forward. Arms are mid-swing, transitioning. The RIGHT knee absorbs the weight with a slight bend — you can feel the ground compressing under him. Cape settles slightly. Belly catches up to the torso. This is the heaviest-feeling frame: all his weight is slamming down through one leg.

**POSE 3 — RIGHT SINGLE SUPPORT (one foot planted):**
Full weight on the RIGHT foot, which is flat on the ground. The LEFT leg swings forward past the standing leg — knee drives forward, boot just barely clears the ground (maybe 2–3 inches off the ground line, NOT high). Body stays leaned forward. Arms continue swapping — RIGHT fist now moving forward, LEFT fist pulling back. Cape drifts. The standing RIGHT leg is slightly bent, load-bearing. Belly sways slightly right from the weight on that side. This is the only frame where one foot is off the ground, but the planted foot is FIRMLY grounded.

**POSE 4 — RIGHT PUSH-OFF (approaching double support):**
RIGHT foot pushes off the ground — the ball of the foot is still on the ground line, heel just lifted. The LEFT boot is reaching forward and about to make contact — heel approaching the ground line but not yet touching (very close). Arms are nearly at full swing — RIGHT fist forward, LEFT fist back. Body still leaning forward, driving momentum. Cape flares from the push. Belly leads the torso slightly. This frame transitions into the mirrored stride.

**POSE 5 — LEFT HEEL STRIKE (double support):**
Mirror of Pose 1 — LEFT boot SLAMS down heel-first, RIGHT boot still flat behind on the ground. Arms swapped: RIGHT fist forward, LEFT fist back. Same aggressive forward lean, same gritted-teeth effort. Widest stance in the left stride. Cape streams behind. Belly pushes forward. Both feet on the ground.

**POSE 6 — LEFT LOADING (double support, weight transfer):**
Mirror of Pose 2 — weight rolls onto LEFT foot, RIGHT toe tip still touching ground. Heavy compression through the left leg. Arms transitioning. Same weighty, stomping feel.

**POSE 7 — LEFT SINGLE SUPPORT (one foot planted):**
Mirror of Pose 3 — full weight on LEFT foot, RIGHT leg swings forward (boot barely clears ground). Arms continue swapping. LEFT leg load-bearing, slightly bent. The grounded foot is FIRMLY planted.

**POSE 8 — LEFT PUSH-OFF (approaching double support):**
Mirror of Pose 4 — LEFT foot pushing off (ball of foot on ground), RIGHT heel reaching to plant. Arms at full opposite swing. This frame loops cleanly back to Pose 1.

### Consistency Rules

1. Same character design, same scale, same costume in every frame
2. **GROUNDED ALWAYS** — at least one boot visibly touches the ground line in every single frame. No floating, no airborne phase. Fatman is too heavy to leave the ground when he runs — he CHARGES.
3. Running is HEAVY, STOMPING, and POWERFUL — each footfall should look like it shakes the ground. This is a tank charging, not a jogger bouncing
4. Arms swing OPPOSITE to legs (right arm forward when left leg forward) with visible Michelin-Man segment compression
5. Body maintains a consistent forward lean (15–20 degrees) through all 8 frames — he's leaning into the run with effort
6. Belly and cape have one-beat follow-through lag with more exaggeration than the walk
7. Poses 1-4 and 5-8 are exact mirrors (right stride / left stride) — the loop repeats seamlessly from Pose 8 back to Pose 1
8. The quilted diamond cross-hatch pattern on the teal bodysuit is visible in every frame
9. Grey (#808080) background, consistent ground line, consistent scale
10. Expression shows EFFORT in every frame — gritted teeth, furrowed brow, this guy is working hard to move his bulk

---

## 3. Jump Arc — 10 frames (non-loop)

### Generation Instructions

- Generate a single horizontal sprite sheet image with exactly 10 character poses side by side, evenly spaced
- Every pose must show the SAME character at the SAME scale on the SAME grey (#808080) background
- Each pose occupies an equal-width cell — character centered within each cell
- Poses 1-2 have the character ON the ground line; Poses 3-8 are AIRBORNE (no ground contact); Poses 9-10 show landing
- No borders, no labels, no numbers between poses

### The 10 Poses (left to right)

**POSE 1 — ANTICIPATION CROUCH:**
Fatman faces right, standing on the ground. He is in a preparatory crouch — knees deeply bent, torso compressed to about 80% normal height (classic squash). His body is wide and low. Both arms are pulled back and down, yellow gloves near his thighs, storing energy. Red cape bunches behind him from the crouch. "F" buckle visible, starting to glow faintly. Expression is focused — brow furrowed, mouth set. Belly compresses downward and outward from the crouch.

**POSE 2 — LAUNCH (maximum stretch):**
EXPLOSIVE launch frame. Legs are fully extending — pushing hard against the ground, feet still touching but about to leave. Body STRETCHES vertically to about 120% normal height (classic stretch after squash). Arms thrust upward, yellow fists punching toward the sky. Head tilts back slightly from the upward force. Red cape snaps downward and then begins trailing upward. "F" buckle glows brighter. Belly lags behind the upward thrust, still low while the upper body is already extending. White speed lines at the feet showing the launch force.

**POSE 3 — EARLY RISE:**
Feet have LEFT the ground — clear gap between boots and where the ground line was. Body is rising. Legs begin to tuck — knees bending, boots pulling up beneath him. Arms transition from the upward thrust to a forward-reaching position. Cape trails below from the upward velocity. Belly is catching up with the body, wobbling upward one beat late. Expression is determined — looking forward/upward.

**POSE 4 — MID-RISE:**
Higher in the air. Legs are modestly tucked — knees bent, boots beneath him but not tightly curled. Arms are out to the sides for stability, yellow gloves open. Body is slightly tilted forward in the direction of travel. Red cape streams downward and behind. Belly has caught up and is in its normal position. "F" buckle glow at medium brightness. Upward speed is slowing.

**POSE 5 — APEX (peak height):**
The highest point of the jump. Body has a brief, controlled hang — very slight stretch vertically. Arms are extended slightly to the sides, yellow gloves open. Legs are in a neutral tuck — not fully extended, not tightly curled. Red cape and belt sash reach peak upward lag (they're at their highest relative to the body, having caught up). "F" buckle at peak glow. Expression is calm and focused — eyes forward, jaw tight. This is a brief moment of zero vertical velocity.

**POSE 6 — START DESCENT:**
Body begins to tip downward. Slight forward-downward tilt. Legs start to extend below — boots reaching down, preparing for the possibility of landing. Arms lower to the sides or slightly behind. Red cape begins to lift upward relative to the body (it was trailing during rise, now trails during fall — so it floats above/behind). Belly drops slightly ahead of the body (leading the descent). Expression shifts to alert awareness — eyes scanning downward.

**POSE 7 — FALLING:**
Clear downward trajectory. Body is angled slightly forward-down. Legs are more extended — boots pointing down, almost fully stretched beneath him. Arms are out or behind for balance. Red cape lifts above and behind, buoyed by the fall. Belly is fully in its lag position — hanging slightly below the body's center. Speed lines appear above the character showing downward velocity. "F" buckle glow fading.

**POSE 8 — FALL ENTRY (pre-landing):**
Approaching the ground. Legs are fully extended straight down, boots reaching for the ground. Arms are forward or out to the sides in a bracing position. Body tenses — you can see the anticipation of impact. Red cape is fully lifted above from the fall speed. Belly is compressed slightly from the body tensing. Expression is bracing — teeth slightly gritted.

**POSE 9 — LANDING IMPACT (squash):**
Boots have hit the ground. Body COMPRESSES dramatically — classic squash on landing. Knees are deeply bent, body is wide and short (about 75% normal height). Arms are pushed outward from the impact. Red cape slams down from above, draping heavily. Belly squashes outward from the impact compression — wider than normal. A puff of dust/debris particles at the feet. White impact lines radiate from the landing point. "F" buckle dims. Expression shows the effort of absorbing the impact.

**POSE 10 — LANDING RECOVERY (stretch):**
Body springs back from the squash — rising toward normal height with a slight overshoot (about 105% height, the stretch after the squash). Knees are straightening. Arms return to sides. Red cape settles to its resting position. Belly oscillates back to normal shape with one last wobble. Dust settling at the feet. Expression relaxes to neutral/alert. This frame transitions cleanly into idle, walk, or run. "F" buckle at normal gold, no glow.

### Consistency Rules

1. Same character design in every pose — no costume drift
2. The jump follows classic Disney squash-and-stretch: compress on the ground (1, 9), stretch during launch and hang (2, 5), compress on landing (9), stretch in recovery (10)
3. Belly always lags the body's motion by one beat — compresses low during crouch, catches up during rise, leads during descent, squashes wide on landing
4. Red cape moves OPPOSITE to velocity — trails below during rise, lifts above during fall, slams down on landing
5. "F" buckle glow arc: faint at launch, peak at apex, fades during descent, dims on landing
6. Ground contact is clear — Poses 1-2 and 9-10 show feet on the ground line; Poses 3-8 show a gap between boots and where the ground was
7. The quilted diamond pattern is visible on the teal suit in every frame, including during squash/stretch distortions
8. Grey (#808080) background, consistent scale across all poses
