# Enemy Sprite Replacement -- Weavy Workflow

Set up this node graph once in Weavy, then generate all enemy sprites by swapping
the unlocked values per asset.

## Node Graph

```text
[StyleLock] ───────────┐
[EnemyCategory] ───────┤
[EnemyName] ───────────┤
[EnemyDescription] ────┤──> [Prompt Concatenator] -> [Any LLM] -> [Image Model] -> [Mask Extract] -> [Output]
[OutputSpec] ──────────┤                                              ↑        ↑
[Consistency] ─────────┘                                    [Reference Image]  [Negative Prompt]
```

**Mask Extract** removes the chroma-key green background and outputs transparent PNG.
Use it for all enemy outputs in this workflow.

## Node Setup

### 1) StyleLock (LOCK)

```text
2D side-view game character sprite, 1930s Cuphead / Fleischer-era hand-painted
watercolor, bold black ink outlines, visible brush texture and paper grain,
moody blue-teal palette, expressive rubber-hose animation style with
squash-and-stretch poses, cel-shaded shadows, thick confident line work.
Exaggerated cartoon proportions -- oversized heads, stubby limbs, emotive
faces readable at small sprite scale. No modern elements, no logos.
```

### 2) EnemyCategory (UNLOCK -- dropdown)

- `spritesheet`
- `utility`

### 3) EnemyName (UNLOCK -- dropdown)

Spritesheets:

- `enemy-runner`
- `enemy-spitter`
- `enemy-shield-guard`
- `enemy-mine-bug`

Utility:

- `enemy-spit-proj`
- `enemy-mine`

### 4) EnemyDescription (UNLOCK -- text field)

Paste the matching description from the **Enemy Subject Table** below each time
you change EnemyName.

Example for `enemy-runner`:

```text
Lean wiry street thug with exaggerated cartoon proportions, oversized head with
mean squinting eyes and sharp jaw, stubby rubber-hose legs in rapid sprint,
ragged trench coat tails flapping, fingerless gloves, aggressive low dash
posture, side-view idle/run cycle.
```

Example for `enemy-spit-proj`:

```text
Small acidic spit projectile orb with sickly green glow core and subtle liquid
splash edge, bold ink outlines, readable at gameplay scale.
```

### 5) OutputSpec (UNLOCK -- dropdown)

- `spritesheet` -> `PNG strip on flat #00FF00 green background, exactly 17 frames in one horizontal row, side-view silhouette, centered character per frame, consistent scale/position, frame size by enemy: enemy-runner 90x90, enemy-spitter 90x90, enemy-shield-guard 100x100, enemy-mine-bug 64x64. Green background removed in Mask Extract to produce final transparent PNG.`
- `utility` -> `single frame PNG on flat #00FF00 green background, 16x16 canvas, centered silhouette, no text. Green background removed in Mask Extract to produce final transparent PNG.`

### 6) Consistency (LOCK)

```text
Single isolated game asset, no characters, no text labels, no letters, no UI,
no watermarks. Clean readable silhouette optimized for small-scale 2D
side-scrolling game. Consistent with 1930s noir city theme. Game-ready asset.
For props: background must be pure flat solid #00FF00 green with zero texture,
zero gradients, zero shadows -- the green will be keyed out in post.
```

### 7) Negative Prompt (LOCK)

Paste into the image model's negative prompt field (if supported):

```text
text, letters, words, labels, watermark, UI, modern elements, 3D rendering,
photorealistic, anime, pixel art, low quality, blurry, duplicate character,
multiple characters, busy background, gradient background, environment details,
paper texture background, parchment background, cream background, white
background, transparent grid, checkerboard pattern, vignette, shadows on
background, perspective shift, camera zoom, cropped body, extra limbs,
redesign, different character proportions, different costume details
```

### 8) Prompt Concatenator

Assemble all locked/unlocked inputs with these templates:

For **spritesheets**:

```text
{stylelock}
Create a {enemycategory} asset: {enemyname}.
{enemydescription}
{outputspec}
{consistency}
Generate exactly 17 sequential frames in one horizontal strip.
Background must be pure flat #00FF00 green.
```

For **utility** sprites:

```text
{stylelock}
Create a {enemycategory} asset: {enemyname}.
{enemydescription}
{outputspec}
{consistency}
Generate one single frame only.
Background must be pure flat #00FF00 green.
```

Each variable maps directly to a node:

- `{stylelock}` -> Node 1 -- StyleLock
- `{enemycategory}` -> Node 2 -- EnemyCategory
- `{enemyname}` -> Node 3 -- EnemyName
- `{enemydescription}` -> Node 4 -- EnemyDescription
- `{outputspec}` -> Node 5 -- OutputSpec
- `{consistency}` -> Node 6 -- Consistency

### 9) Any LLM (Prompt Refiner)

System prompt:

```text
You are a game art director for a 1930s noir Metroidvania. Rewrite the input
into a concise enemy sprite generation prompt. Prioritize clean silhouette
readability at small gameplay scale and animation consistency across frames.
Preserve the vintage painted watercolor mood. Do not add text or environment
details. Keep it under 90 words.
```

Recommended model: `google/gemini-2.5-flash`

### 10) Image Model

Connect **Any LLM -> Text** to the image model's **Prompt** input.
Connect a style reference image to **Image 1** if available.

Recommended settings (Flux 2 Dev LoRA):

- image size: `1024x1024`
- inference steps: `24-30`
- guidance scale: `5.0-7.0`
- image strength (reference influence): `0.7-0.9`
- keep seed fixed while iterating one enemy set for consistency

### 11) Mask Extract

Removes the #00FF00 chroma-key green background and outputs transparent PNG.

Methods:

- **Weavy background-removal node** -> key color `#00FF00`, tolerance `30-50`
- **CLI (ImageMagick)** -> `magick input.png -fuzz 15% -transparent "#00FF00" output.png`
- **Manual** -> magic-wand select green, delete, export PNG with alpha

Quality check: place output on a dark background and confirm no green fringe.

---

## Enemy Subject Table

Copy the `EnemyDescription` text into Node 4.

### Spritesheets

- `enemy-runner` (`90x90`) -> Lean wiry street thug with exaggerated cartoon proportions, oversized head with mean squinting eyes and sharp jaw, stubby rubber-hose legs in rapid sprint, ragged trench coat tails flapping, fingerless gloves, aggressive low dash posture, side-view idle/run cycle
- `enemy-spitter` (`90x90`) -> Hunched alley creep with exaggerated cartoon proportions, bulbous head with bulging cheeks and glowing throat sac, bony rubber-hose limbs, tattered vest, subtle chest inflation as if preparing to spit, side-view idle/attack-ready cycle
- `enemy-shield-guard` (`100x100`) -> Stocky bruiser guard with exaggerated cartoon proportions, squat barrel body, tiny legs, oversized battered riot shield and stubby baton arm, heavy brow scowl, rubber-hose limbs, shield-forward defensive stance, side-view idle/guard cycle
- `enemy-mine-bug` (`64x64`) -> Small mechanical insect crawler with exaggerated cartoon proportions, round riveted shell body, oversized ticking mine pod on back, stubby segmented legs, beady angry eyes, low profile scuttle pose, side-view idle/scuttle cycle

### Utility

- `enemy-spit-proj` (`16x16`) -> Small acidic spit projectile orb with sickly green glow core, subtle liquid splash edge, bold ink outlines, high readability at small scale
- `enemy-mine` (`16x16`) -> Small timed mine with round metal casing, tiny blinking indicator light, bold ink outlines, compact hazard silhouette

---

## Export Folder Contract

After Mask Extract, drop the final transparent PNGs into these exact paths:

```text
public/assets/sprites/
    enemy-runner.png
    enemy-spitter.png
    enemy-shield-guard.png
    enemy-mine-bug.png
    enemy-spit-proj.png
    enemy-mine.png
```

Runtime notes:

- `enemy-runner`, `enemy-spitter`, `enemy-shield-guard`, `enemy-mine-bug` are
  loaded as spritesheets and animated as `0..16` frames (`17` total).
- `enemy-spit-proj` and `enemy-mine` are loaded as single-frame images.

---

## Generation Order

### Batch 1 (Highest Visual Impact)

- 1) `spritesheet` - `enemy-runner` - `spritesheet`
- 1) `spritesheet` - `enemy-spitter` - `spritesheet`
- 1) `spritesheet` - `enemy-shield-guard` - `spritesheet`
- 1) `spritesheet` - `enemy-mine-bug` - `spritesheet`

### Batch 2 (Utility Effects)

- 1) `utility` - `enemy-spit-proj` - `utility`
- 1) `utility` - `enemy-mine` - `utility`

---

## Validation After Generation

```bash
npm run build
npm run soak
```

Check `recordings/soak-report.json` for `hadErrors: false` and verify enemy
sprites render correctly in gameplay.
