# Fatman Action Sprite Workflow (Weavy)

This add-on guide complements [WEAVY-WORKFLOW.md](../stage-generation/WEAVY-WORKFLOW.md) and focuses only on character sprite production.
For per-action/phase prompt blocks see [PROMPTS-SPRITES.md](PROMPTS-SPRITES.md).

Actions:

- `idle`
- `run`
- `jump`
- `climb`
- `attack`
- `crouch`
- `crawl`

Target runtime spec is fixed to Phaser requirements:
- frame size: `128x128`
- side-view
- right-facing master frames (left via flip when valid)
- stable foot anchor for no-jitter loops

## Node Graph

```text
[CharacterID] ─┐
[StyleLock] ────┤
[ActionType] ───┤
[PosePhase] ────┤──> [Prompt Concatenator] -> [Any LLM] -> [Image Model] -> [Mask Extract] -> [Output]
[Consistency] ──┘                                              ↑        ↑
                                                    [Reference Image]  [Negative Prompt]
```

## Node Setup

### 1) CharacterID (LOCK)

```text
Fatman: short and stout superhero, round bald yellow and blue cowl mask head with
large expressive eyebrows and grumpy frown, no helmet, dark teal/green quilted
bodysuit with brown utility belt and buckle, red circular "F" emblem on chest,
dark red cape flowing behind, red boots, yellow fists. Exaggerated cartoon
proportions -- oversized head, stubby limbs, barrel torso. Highly emotive face:
brow furrows, scowls, grimaces readable at small sprite scale.
```

### 2) StyleLock (LOCK)
Use as fixed text:

```text
2D side-view game character sprite, 1930s Cuphead / Fleischer-era hand-painted
watercolor, bold black ink outlines, visible brush texture and paper grain,
melancholy blue-teal palette, expressive rubber-hose animation style with
squash-and-stretch poses, cel-shaded shadows, thick confident line work.
```

### 3) ActionType (UNLOCK)
Dropdown:
- idle
- run
- jump
- climb
- attack
- crouch
- crawl

### 4) PosePhase (UNLOCK)
Use phase-specific labels so your clips can be packed as start/loop/end:

- idle: `loop_01`..`loop_08`
- run: `start`, `loop_01`..`loop_06`, `stop`
- jump: `takeoff`, `ascent`, `apex`, `fall`, `land`
- climb: `enter`, `loop`, `exit`
- attack: `windup`, `strike`, `recovery`
- crouch: `enter`, `hold`, `exit`
- crawl: `start`, `loop`, `stop`

### 5) Consistency (LOCK)

```text
single character only, side profile facing right, full body visible, no props,
no text, centered consistently, consistent body proportions, consistent head
size, consistent costume details, feet contact line stable for animation,
game-ready clean silhouette.
```

### 6) Negative Prompt (LOCK)

Paste into the image model's negative prompt field (if supported):

```text
checkerboard, transparency grid, background pattern, shadows, gradient,
vignette, paper texture background, motion blur, smear, perspective shift,
camera zoom, cropped body, redesign, different character, different face,
different proportions, different costume, distorted emblem, extra limbs,
text, watermark, UI
```

### 7) Prompt Concatenator

Assembles all locked/unlocked inputs into one prompt. Use the action/phase-specific
sentence from [PROMPTS-SPRITES.md](PROMPTS-SPRITES.md) (e.g. `idle_loop`, `jump_apex`)
or let the concatenator build a generic line from the ActionType and PosePhase values.

```text
Use the input reference as the exact character model sheet. Do not redesign.
{characterid}
{stylelock}
Create FRAME for {actiontype} phase: {posephase}.
{consistency}
Same scale/proportions as reference. Background must be pure flat #00FF00.
```

### 8) Any LLM (Prompt Refiner)

System prompt:

```text
You are a sprite animation art director. Rewrite the input into a concise
image generation prompt that preserves silhouette consistency and animation
readability. Prioritize clean pose readability at small gameplay scale.
Do not add environment details.
```

Recommended model: `google/gemini-2.5-flash`

### 9) Image Model (Flux 2 Dev LoRA / Gemini 3 / any img2img model)

Connect **Any LLM → Text** to the image model's **Prompt** input.
Connect your Fatman reference image to the image model's **Image 1** input.

Recommended settings (Flux 2 Dev LoRA):
- image size: `1024x1024`
- inference steps: `24-30`
- guidance scale: `4.5-6.0`
- image strength (reference influence): `0.8-0.9`
- keep seed fixed while building a single clip; vary seed for alternates
- LoRA weight: start around `0.8` (test `0.7-0.95`)

For other models (e.g. Gemini 3 Nano Banana Pro): use model defaults,
keep image size at `1024x1024`, and set image strength to `0.8-0.9`.

### 10) Mask Extract
Use this to isolate character silhouettes from generated outputs.

## Export Folder Contract

The packing script reads from:

```text
generatedSprites/
  idle/
  run/
  jump/
  climb/
  attack/
  crouch/
  crawl/
```

Filename pattern:

`<action>_<phase>_<index>.png`

Examples:
- `run_loop_01.png`
- `jump_apex_01.png`
- `attack_strike_02.png`

Then run:

```bash
npm run build:sprites
```

Outputs:
- `public/assets/sprites/fatman-idle.png`
- `public/assets/sprites/fatman-run.png`
- `public/assets/sprites/fatman-jump.png`
- `public/assets/sprites/fatman-climb.png`
- `public/assets/sprites/fatman-attack.png`
- `public/assets/sprites/fatman-crouch.png`
- `public/assets/sprites/fatman-crawl.png`
- `public/assets/sprites/fatman-animation-manifest.json`

## Frame Count Targets (MVP+)

- idle: `8-12`
- run: `6-10`
- jump: `5` (key phases)
- climb: `4-8`
- attack: `5-8`
- crouch: `3`
- crawl: `4-8`

If fewer frames are available, the build script cycles safely, but quality is best when targets are met.
