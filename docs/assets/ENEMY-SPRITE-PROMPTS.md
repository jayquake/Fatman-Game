# Enemy Sprite Prompts (Grouped by Character)

This file is intentionally grouped by enemy so generation is reliable and easy.
If a model returns only one character when asked for many, that is expected.

Use this rule:

- Generate ONE enemy per prompt (one sheet per enemy).
- Use pure flat `#00FF00` background for easy chroma cut.
- Keep style and anchor consistency within each sheet.

## Global Style Lock (Use in every prompt)

```text
2D side-view game sprite, 1930s Cuphead/Fleischer watercolor style, bold black
ink outlines, expressive rubber-hose motion, readable silhouette at gameplay
scale, hand-painted texture feel. Distinct silhouette personality per enemy.
No logos, no text, no UI, no modern elements.
```

## Global Negative Prompt (Use every time)

```text
text, letters, words, watermark, UI, modern elements, photorealistic, anime,
pixel art, low quality, blurry, duplicate character, multiple characters,
busy background, gradient background, environment details, checkerboard pattern,
vignette, shadows on background, perspective shift, camera zoom, cropped body,
extra limbs, redesign, inconsistent proportions
```

## Character 1: enemy-runner

- **Sheet type:** spritesheet
- **Frame count:** 17
- **Cell size:** `90x90`
- **Sheet size:** `1530x90` (`17x1`)
- **Design pop:** asymmetrical torn coat tails + bright cuff accent

### Prompt: enemy_runner_sheet_17

```text
{GLOBAL_STYLE_LOCK}
Create ONE spritesheet for enemy-runner with exactly 17 sequential frames in one horizontal row.
Canvas must be exactly 1530x90 (17 cells of 90x90), no padding, no spacing.
Facing right, side view, full body visible, consistent scale/anchor in all frames.
Character: lean wiry street thug, sharp jaw, fingerless gloves, low predatory sprint posture,
ragged asymmetrical coat tails. Distinct visual flair: bright cuff accent and coat-tail speed arcs.
Motion: idle-to-run cadence with rubber-hose bounce and readable stride rhythm.
Every non-character pixel must be pure flat #00FF00.
```

## Character 2: enemy-spitter

- **Sheet type:** spritesheet
- **Frame count:** 17
- **Cell size:** `90x90`
- **Sheet size:** `1530x90` (`17x1`)
- **Design pop:** pulsing throat glow + drooping jaw telegraph

### Prompt: enemy_spitter_sheet_17

```text
{GLOBAL_STYLE_LOCK}
Create ONE spritesheet for enemy-spitter with exactly 17 sequential frames in one horizontal row.
Canvas must be exactly 1530x90 (17 cells of 90x90), no padding, no spacing.
Facing right, side view, full body visible, consistent scale/anchor in all frames.
Character: hunched alley creep, bulbous head, bulging cheeks, glowing throat sac, bony limbs, tattered vest.
Distinct visual flair: pulsing throat glow and jaw silhouette that telegraphs spit timing.
Motion: idle/attack-ready breathing preload with squash-stretch in chest/neck.
Every non-character pixel must be pure flat #00FF00.
```

## Character 3: enemy-shield-guard

- **Sheet type:** spritesheet
- **Frame count:** 17
- **Cell size:** `100x100`
- **Sheet size:** `1700x100` (`17x1`)
- **Design pop:** dented shield motif + broad triangular wall stance

### Prompt: enemy_shield_guard_sheet_17

```text
{GLOBAL_STYLE_LOCK}
Create ONE spritesheet for enemy-shield-guard with exactly 17 sequential frames in one horizontal row.
Canvas must be exactly 1700x100 (17 cells of 100x100), no padding, no spacing.
Facing right, side view, full body visible, consistent scale/anchor in all frames.
Character: stocky bruiser, barrel torso, tiny legs, oversized dented riot shield, stubby baton arm, heavy brow scowl.
Distinct visual flair: cracked shield face motif and broad triangular stance that reads defensive in silhouette.
Motion: heavy idle guard-shift cycle with clear weight transfer and shield micro-repositioning.
Every non-character pixel must be pure flat #00FF00.
```

## Character 4: enemy-mine-bug

- **Sheet type:** spritesheet
- **Frame count:** 17
- **Cell size:** `64x64`
- **Sheet size:** `1088x64` (`17x1`)
- **Design pop:** ticking antenna + tiny spark accents near mine pod

### Prompt: enemy_mine_bug_sheet_17

```text
{GLOBAL_STYLE_LOCK}
Create ONE spritesheet for enemy-mine-bug with exactly 17 sequential frames in one horizontal row.
Canvas must be exactly 1088x64 (17 cells of 64x64), no padding, no spacing.
Facing right, side view, full body visible, consistent scale/anchor in all frames.
Character: small mechanical crawler, riveted shell body, oversized mine pod on back, segmented legs, angry eyes.
Distinct visual flair: rhythmic ticking antenna and tiny spark accents by the mine pod.
Motion: low-profile scuttle cadence with jittery but readable leg timing.
Every non-character pixel must be pure flat #00FF00.
```

## Item 1: enemy-spit-proj

- **Type:** utility single frame
- **Size:** `16x16`
- **Design pop:** toxic ring halo + uneven droplet edge

### Prompt: enemy_spit_proj_item

```text
{GLOBAL_STYLE_LOCK}
Create ONE utility sprite for enemy-spit-proj.
Canvas must be exactly 16x16, single centered asset, no text.
Design: acidic spit orb with sickly core, uneven droplet edge, thin toxic ring halo.
Bold ink outline, high readability at tiny scale.
Every non-item pixel must be pure flat #00FF00.
```

## Item 2: enemy-mine

- **Type:** utility single frame
- **Size:** `16x16`
- **Design pop:** warning blink + tiny winding key nub

### Prompt: enemy_mine_item

```text
{GLOBAL_STYLE_LOCK}
Create ONE utility sprite for enemy-mine.
Canvas must be exactly 16x16, single centered asset, no text.
Design: compact timed mine with round metal casing, warning blink indicator, tiny winding-key nub.
Bold ink outline, high readability at tiny scale.
Every non-item pixel must be pure flat #00FF00.
```

## Export Paths

```text
public/assets/sprites/
    enemy-runner.png
    enemy-spitter.png
    enemy-shield-guard.png
    enemy-mine-bug.png
    enemy-spit-proj.png
    enemy-mine.png
```

## Runtime Notes

- `enemy-runner`, `enemy-spitter`, `enemy-shield-guard`, `enemy-mine-bug` use
  frame indices `0..16` (`17` total).
- `enemy-spit-proj` and `enemy-mine` are single-frame images.

## Validation

```bash
npm run build
npm run soak
```
