# Placeholder Replacement -- Weavy Workflow

Set up this node graph once in Weavy and generate all placeholder assets by swapping
the unlocked dropdown values per asset.

## Node Graph

```text
[StyleLock] ──────────┐
[AssetCategory] ──────┤
[AssetName] ──────────┤
[SubjectDescription] ─┤──> [Prompt Concatenator] -> [Any LLM] -> [Image Model] -> [Mask Extract] -> [Output]
[LayerDepth*] ────────┤
[OutputSpec] ─────────┤                                              ↑        ↑
[Consistency] ────────┘                                    [Reference Image]  [Negative Prompt]
```

**Mask Extract** removes the chroma-key green background and outputs a clean
transparent PNG. Skip this node for `tile` and `background` assets (they keep
their backgrounds).

`* LayerDepth` is used only for `background` assets.

## Node Setup

### 1) StyleLock (LOCK)

```text
1930s noir hand-painted cartoon style, rainy city at night, moody blue/teal
palette, watercolor/gouache texture with visible brush strokes and paper grain,
soft lamp bloom, wet pavement reflections, slight film-grain mood, bold black
ink outlines, Fleischer Studios and early Disney background art influence,
Cuphead-era hand-painted watercolor look. No modern elements, no logos.
```

### 2) AssetCategory (UNLOCK -- dropdown)

- `prop`
- `tile`
- `background`

### 3) AssetName (UNLOCK -- dropdown)

Props:
- `streetlamp`
- `trash-can`
- `jazz-poster`
- `rain-puddle`
- `fire-escape`
- `lightbulb`
- `pillar`
- `velvet-curtain`
- `park-bench`
- `wooden-door`
- `saxophone`
- `gramophone-save`
- `vinyl-pickup`
- `hanging-sign`
- `newspaper-stack`
- `drain-grate`
- `window-glow`
- `awning-stripe`

Tiles:
- `cobblestone`
- `brick-wall`
- `art-deco-platform`
- `wood-floor`
- `peeling-wallpaper`
- `cracked-plaster`
- `broken-glass`
- `dark-water`
- `shadow-wall`

Backgrounds:
- `entrance-near`
- `corridor-near`
- `shaft-mid`
- `shaft-near`
- `cave-mid`
- `cave-near`
- `upper-mid`
- `upper-near`
- `boss-mid`
- `boss-near`
- `secret-mid`
- `secret-near`
- `final-mid`
- `final-near`

### 4) SubjectDescription (UNLOCK -- text field)

Paste the matching subject text from the **Asset Subject Table** below. Change
this every time you change AssetName. For `background` assets, use the full
room prompt blocks in the Backgrounds section.

Example for `streetlamp`:

```text
Tall cast-iron streetlamp with weathered metal, warm amber glow cone, rain
droplets and rust streaks, decorative foreground prop
```

Example for `trash-can`:

```text
Old dented steel trash can with grime, subtle wet highlights, grounded urban
silhouette
```

### 4.5) LayerDepth (LOCK for backgrounds)

Only applies when `AssetCategory = background`.

- `Mid` -> `Medium-distance architectural detail, readable shapes with bold outlines, some atmospheric haze, rich environmental storytelling. NOT foreground-close.`
- `Near` -> `Close foreground parallax layer, strongest contrast and sharpest detail, silhouettes and shapes partially frame the gameplay area, bold ink outlines, closest depth to camera.`

### 5) OutputSpec (UNLOCK -- dropdown)

- `prop` -> `256x256, centered, bottom-anchored composition. Background must be pure flat #00FF00 green, no gradients, no shadows on background, no paper texture.`
- `prop-tall` -> `256x384, centered, bottom-anchored composition. Background must be pure flat #00FF00 green, no gradients, no shadows on background, no paper texture.`
- `tile` -> `seamless tileable 32x32 PNG, all edges must tile`
- `background` -> `seamless tileable horizontal panoramic PNG, at least 4096px wide, 16:9 aspect ratio, no characters, no single centered focal point, distribute visual interest evenly across full width, left and right edges MUST connect perfectly with no visible seam when repeated`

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
text, letters, words, labels, watermark, UI, HUD, modern elements, 3D
rendering, photorealistic, anime, pixel art, low quality, blurry, duplicate,
extra objects, busy background, gradient background, characters, people,
paper texture background, parchment background, white background, cream
background, transparent grid, checkerboard pattern, vignette, shadows on
background, background detail, environmental background, centered composition,
single focal point, symmetrical layout
```

### 8) Prompt Concatenator

Assembles all locked/unlocked inputs. Use this template:

For **props** (need green-screen extraction):

```text
{stylelock}
Create a {assetcategory} asset: {assetname}.
{subjectdescription}
{outputspec}
{consistency}
Background must be pure flat #00FF00 green. No shadows cast onto background.
No paper texture. No gradients. Solid flat green only behind the object.
```

For **tiles** (no extraction needed):

```text
{stylelock}
Create a {assetcategory} asset: {assetname}.
{subjectdescription}
{outputspec}
{consistency}
```

For **backgrounds** (no extraction needed):

```text
{stylelock}
Create a {assetcategory} asset: {assetname}.
{layerdepth}
{subjectdescription}
{outputspec}
{consistency}
Seamless tileable horizontal. No single centered focal point.
Distribute visual elements evenly. Left and right edges must
connect perfectly when repeated.
```

Each `{variable}` maps directly to a Weavy node input:

| Variable | Node |
|----------|------|
| `{stylelock}` | Node 1 -- StyleLock |
| `{assetcategory}` | Node 2 -- AssetCategory |
| `{assetname}` | Node 3 -- AssetName |
| `{subjectdescription}` | Node 4 -- SubjectDescription |
| `{layerdepth}` | Node 4.5 -- LayerDepth (backgrounds only) |
| `{outputspec}` | Node 5 -- OutputSpec |
| `{consistency}` | Node 6 -- Consistency |

### 9) Any LLM (Prompt Refiner)

System prompt:

```text
You are a game art director for a 1930s noir Metroidvania. Rewrite the input
into a concise image generation prompt. Prioritize clean silhouette readability
at small game scale. Preserve the vintage painted watercolor mood. Do not add
characters or text. Keep it under 80 words.
```

Recommended model: `google/gemini-2.5-flash`

### 10) Image Model

Connect **Any LLM -> Text** to the image model's **Prompt** input.
Connect a style reference image to **Image 1** (use any existing far-layer background).

Recommended settings (Flux 2 Dev LoRA):
- image size: `1024x1024` (props/tiles) or `1920x1080` (backgrounds)
- inference steps: `24-30`
- guidance scale: `5.0-7.0`
- image strength (reference influence): `0.6-0.8`

### 11) Mask Extract (props only)

Removes the #00FF00 chroma-key green background and outputs transparent PNG.

**Use when:** AssetCategory is `prop` or `prop-tall`.
**Skip when:** AssetCategory is `tile` or `background`.

Methods (pick one):
- **Weavy background-removal node** -- connect Image Model output, set key
  color to `#00FF00`, tolerance `30-50`
- **Manual** -- open in any image editor, magic-wand select green, delete,
  export as PNG with alpha
- **CLI (ImageMagick):**
  ```bash
  magick input.png -fuzz 15% -transparent "#00FF00" output.png
  ```
- **CLI (sharp / Node.js)** -- already in the project toolchain:
  ```bash
  npx tsx -e "
    const sharp = require('sharp');
    sharp('input.png')
      .removeAlpha()
      .flatten({ background: '#00FF00' })
      .negate()  // not needed, use raw approach below
  "
  ```
  Or simpler with the threshold approach:
  ```bash
  magick input.png -fuzz 12% -transparent "#00FF00" -trim +repage output.png
  ```

**Quality check:** open the output on a dark background. No green fringing
should remain around edges. If there is fringing, increase fuzz/tolerance
or apply a 1px edge-erode.

---

## Asset Subject Table

Copy the `subject_description` for each asset into the concatenator.

### Props

| AssetName | Subject Description |
|-----------|-------------------|
| `streetlamp` | Tall cast-iron streetlamp with weathered metal, warm amber glow cone, rain droplets and rust streaks, decorative foreground prop |
| `trash-can` | Old dented steel trash can with grime, subtle wet highlights, grounded urban silhouette |
| `jazz-poster` | Torn vintage wall poster with jazz-era decorative motifs, faded inks, frayed edges, no readable words |
| `rain-puddle` | Irregular street puddle decal with reflective sheen, faint ripple rings, oily highlights, top-down shape |
| `fire-escape` | Cast-iron fire escape segment with ladder and platform silhouette, dark patina and rain wear, side-view (use `prop-tall` output) |
| `lightbulb` | Hanging exposed bulb with soft halo glow, old socket and wire, dusty glass, compact |
| `pillar` | Aged stone/plaster pillar, cracked surface, chipped corners, subtle moisture staining, vertical silhouette |
| `velvet-curtain` | Heavy velvet curtain panel with deep folds, dark burgundy/indigo, vintage theater mood (use `prop-tall` output) |
| `park-bench` | Old wooden bench with wrought-iron frame, rain-darkened wood, worn paint, side-view |
| `wooden-door` | Narrow weathered wooden door with chipped paint, old brass knob, gloomy storefront vibe |
| `saxophone` | Vintage brass saxophone on a small stand, muted metallic shine, decorative collectible |
| `gramophone-save` | Antique gramophone with brass horn and dark wooden base, stylized save-point silhouette |
| `vinyl-pickup` | Small stylized vinyl record icon with subtle glow rim, readable at small scale |
| `hanging-sign` | Suspended vintage shop sign board with metal chain supports, worn paint, wood grain, no text |
| `newspaper-stack` | Loose stacked old newspapers on wet pavement, curled corners, damp paper texture, ground prop |
| `drain-grate` | Street drain grate from slight top-down angle, wet metal highlights, grime, ground decal |
| `window-glow` | Window light patch with glass frame, soft warm glow bleed, subtle grime, wall-mounted |
| `awning-stripe` | Striped fabric awning segment, weathered cloth texture, muted colors, storefront decoration |

### Tiles

| AssetName | Subject Description |
|-----------|-------------------|
| `cobblestone` | Wet cobblestone street surface, dark mortar gaps, subtle rain reflection |
| `brick-wall` | Old narrow bricks, soot and rain grime, muted tones, visible mortar lines |
| `art-deco-platform` | Art-deco geometric trim platform, worn metallic accents, architectural edge detail |
| `wood-floor` | Aged wooden planks, damp stains, vintage floor look, subtle grain |
| `peeling-wallpaper` | Faded patterned wallpaper with peeling edges, stains, exposed plaster beneath |
| `cracked-plaster` | Cracked stucco/plaster wall, chalky texture, hairline fractures, subtle depth |
| `broken-glass` | Hazardous broken glass shard motif, sharp glints against dark base, danger feel |
| `dark-water` | Dark water surface with moody reflections, ripple hints, hazard feel |
| `shadow-wall` | Deep shadow wall filler, very low contrast texture, background use only |

### Backgrounds

#### `entrance-near`

```text
Close foreground parallax layer for the rain-soaked entrance street, seamless
tileable horizontal panoramic scene with no centered focal point. Emphasize
wet cobblestone curb stones, pooled rainwater, and large puddle reflections
across the full width. Let awning edges, lamp brackets, and wrought-iron fence
segments enter from top and side boundaries to frame gameplay space without
blocking it. Include wet newspaper clumps, gutter debris, and worn building
base moldings at close depth with crisp ink outlines and strong contrast.
Repeat-friendly rhythm of facades and curb detail only. Palette and lighting
must match the corresponding far and mid entrance layers: cool midnight blues
with restrained amber lamp bloom. Left and right edges must connect perfectly
with no visible seam when repeated.
```

#### `corridor-near`

```text
Close foreground alley layer, seamless tileable horizontal panoramic scene, no
single centered focal point. Show brick wall close-ups with peeling poster
corners, lower fire-escape rungs, steam grate lips, pipe brackets, and dripping
condensation details spread evenly across the width. Add broken glass clusters,
damp debris, and neon-tinted puddle reflections in repeating ground bands that
do not create unique landmarks. Keep silhouettes bold and readable at gameplay
scale, with stronger contrast than mid layer and edge framing elements entering
from top and sides. Convey a tight corridor rhythm through repeating vertical
masonry and iron accents. Match corridor far and mid palette: blue-gray shadows
with muted pink-amber highlights. Left and right edges must connect seamlessly
with no visible join when tiled.
```

#### `shaft-mid`

```text
Medium-distance interior stairwell layer, seamless tileable horizontal panoramic
composition with no centered focal point. Repeat a rhythm of worn landings,
cracked plaster, peeling wallpaper strips, and rain-streaked window intervals
so the environment reads as continuous decayed architecture. Include rusted
radiators, exposed conduit with cloth-wrapped wires, dark mineral leak trails,
and missing banister spindles as storytelling detail at moderate depth. Keep
shapes clear with bold ink outlines and subtle atmospheric softening behind
them, never foreground-close. Avoid singular hero objects that break tiling.
Color and mood must align with shaft far/near layers: cold blue-gray masonry,
damp shadows, and sparse amber practical light. Distribute visual weight evenly
from left to right; edges must connect perfectly when repeated.
```

#### `shaft-near`

```text
Close foreground stairwell parallax layer, seamless tileable horizontal panorama
with no single centered focal point. Focus on near-depth banister fragments,
spindle silhouettes, torn wallpaper curls, radiator edges, and exposed conduit
brackets crossing the frame in repeat-friendly patterns. Add water streams
running down plaster, damp grime bands, and cobweb strands catching small warm
highlights while preserving strong silhouette readability. Foreground elements
should partially frame gameplay space from sides and upper boundaries without
occluding core play area. Keep strongest contrast and sharpest texture reserved
for this near layer. Match shaft far and mid color family: cool desaturated
blues, deep charcoal shadows, and restrained amber leak-light accents. Left and
right borders must align perfectly with no seam on horizontal repetition.
```

#### `cave-mid`

```text
Medium-distance flooded basement passage, seamless tileable horizontal panoramic
scene with no centered focal point. Build repeating brick arch segments, rusted
pipe runs, corroded valve clusters, and damp wall staining that carries evenly
across the width. Include suspended bulbs at intervals, mineral buildup, and
fungus-darkened lower masonry above reflective standing water, keeping details
readable but not foreground-close. Balance cool cavern blues and green-black
decay with occasional warm amber bulb glows for depth. Environmental storytelling
should feel continuous: aged infrastructure, drips, and pooled water rhythms
rather than a single hero object. Match palette with cave far and near layers.
Left and right edges must connect perfectly when repeated with no visible seam.
```

#### `cave-near`

```text
Close foreground flooded-basement layer, seamless tileable horizontal panoramic
composition, no single centered focal point. Emphasize near brick arch lips,
pipe joint close-ups with condensation droplets, web strands catching light, and
water-surface reflections in broken repeating streaks along the bottom band.
Add submerged crate edges, corroded brackets, and grime-heavy mortar texture at
high contrast with crisp ink outlines to establish near-camera depth. Keep
framing silhouettes irregular but repeat-safe, entering from sides and upper
edges without creating obvious repeat markers. Atmosphere should remain damp,
heavy, and industrial. Match cave far and mid palette: cold blue-green shadows
with localized amber highlights. Distribute visual interest across the full
width; left and right edges must connect seamlessly when tiled.
```

#### `upper-mid`

```text
Medium-distance rooftop district layer, seamless tileable horizontal panorama
with no centered focal point. Repeat clusters of chimneys, vents, ductwork,
parapet walls, and antenna silhouettes in varied but stylistically consistent
intervals to create a believable continuous skyline. Include tar-paper seams,
puddle sheen, crumbling mortar caps, and occasional hanging wires as rich
environmental storytelling at moderate depth. Keep forms clearly readable with
bold outlines and mild haze in the most distant shapes, avoiding foreground
close-up treatment. Use cool moonlit blues and steel grays with sparse amber
window bounce to maintain nocturnal noir mood. Match palette and texture with
upper far and near layers. Spread detail evenly across width; left and right
edges must connect perfectly with no seam when repeated.
```

#### `upper-near`

```text
Close foreground rooftop parallax layer, seamless tileable horizontal panoramic
scene with no single centered focal point. Feature parapet edge close-ups,
chimney shoulders, rusted vent mouths, tar seam ridges, and tangled wire loops
as strong near-depth silhouettes framing gameplay space from sides and top.
Include reflective puddle strips, chipped mortar flakes, and rain-darkened
surface wear distributed in repeat-friendly patterns across the width. Keep
highest contrast and sharpest texture in this near layer, with bold ink outlines
and readable shapes at game scale. Avoid unique hero landmarks that break tiling.
Match upper far and mid color family: cool blue-silver moonlight with restrained
amber spill from lower windows. Left and right edges must connect cleanly with
no visible seam when tiled.
```

#### `boss-mid`

```text
Medium-distance decayed ballroom interior, seamless tileable horizontal panorama
with no centered focal point. Establish repeating architectural rhythm through
ornate columns, torn velvet curtain bays, cracked mirror panels, and art-deco
molding bands that continue naturally across the full width. Add parquet floor
sections with scattered sheet music, dusty chandeliers, and bent stands at
intervals to suggest abandoned performance history without singular hero staging.
Keep details rich but mid-depth: readable outlines, moderate haze in recesses,
no foreground-close props. Mood balances cool shadow mass with selective warm
amber fixture glow and desaturated burgundy accents. Match palette and style to
boss far and near layers for continuity. Distribute visual complexity evenly;
left and right edges must connect perfectly when repeated.
```

#### `boss-near`

```text
Close foreground ballroom parallax layer, seamless tileable horizontal panorama,
no single centered focal point. Use near-depth curtain folds, chipped column
bases, overturned chair legs, parquet edge fragments, and crystal glint clusters
as bold framing silhouettes with strong contrast and crisp outlines. Spread these
elements evenly in repeat-safe cadence so no unique object becomes a tiling scar.
Add dust haze streaks, plaster chips, and reflective floor accents near the
bottom band to reinforce close camera depth while preserving gameplay readability.
Foreground forms should enter from sides and upper margins, not block core play
space. Match boss far and mid palette: deep blue-charcoal shadows, muted burgundy
velvet, and controlled amber highlights. Left and right boundaries must connect
seamlessly with no visible join when repeated.
```

#### `secret-mid`

```text
Medium-distance abandoned record shop layer, seamless tileable horizontal
panorama with no centered focal point. Build repeating runs of shelving, record
crates, poster-patched wall segments, and counter silhouettes so the room reads
as continuous intimate clutter across the full width. Include gramophone forms,
cash-register profiles, sleeve edges, and dust-lit lamp pools at intervals, but
avoid one dominant visual anchor. Keep details rich and story-heavy while still
mid-depth: readable outlines, controlled texture density, slight atmospheric
softening in recesses. Mood should feel warm yet neglected. Match palette with
secret far and near layers: smoky blue-browns with localized amber lamp glow.
Distribute interest evenly across horizontal span; left and right edges must
connect perfectly with no seam when tiled.
```

#### `secret-near`

```text
Close foreground record-shop parallax layer, seamless tileable horizontal
panoramic composition with no single centered focal point. Emphasize crate rims,
vinyl sleeve stacks, peeling poster corners, lamp glow haze, sax case edges, and
dusty desk clutter in high-contrast near-depth silhouettes. Arrange objects in
repeat-safe alternating groups so tiling remains invisible and no singular icon
dominates the loop. Keep bold ink outlines and sharp material cues on cardboard,
wood grain, worn fabric, and metal latches for close readability. Foreground
forms should frame from sides/top while leaving gameplay space open. Match secret
far and mid color language: warm amber highlights against deep muted blue-brown
shadows. Left and right edges must align seamlessly with no visible join when
repeated.
```

#### `final-mid`

```text
Medium-distance jazz club performance hall layer, seamless tileable horizontal
panoramic scene with no centered focal point. Repeat stage segments, curtain
bays, hanging microphones, table clusters, and art-deco wall accents in a steady
rhythm that reads as a continuous venue across the full width. Include abandoned
instruments, ashtray-littered cocktail tables, and soft spotlight cones at
intervals for narrative atmosphere without singular hero composition. Keep detail
rich but mid-depth: clear outlines, balanced texture, slight haze in recesses,
no foreground-close clutter. Palette must match final far and near layers: deep
midnight blues, charcoal shadows, and selective amber stage lighting. Spread
visual weight evenly from edge to edge; left and right borders must connect with
no visible seam when repeated.
```

#### `final-near`

```text
Close foreground jazz-club parallax layer, seamless tileable horizontal panorama,
no single centered focal point. Focus on stage-edge board close-ups, microphone
stand bases, curtain hems, table rims with empty glasses, and tin-ceiling light
reflections translated into strong near-depth silhouettes. Distribute these
elements evenly in repeat-friendly cadence, avoiding unique centerpiece props
that create obvious loops. Keep the strongest contrast and cleanest outline
definition in this layer so foreground depth reads instantly in gameplay. Add
subtle reflective floor streaks and smoke-softened amber highlights while
preserving open play space. Match final far and mid palette: cool noir blues and
charcoal masses balanced by warm stage-light accents. Left and right edges must
connect perfectly with no visible seam when tiled.
```

---

## Export Folder Contract

Drop generated files directly into these paths (engine picks them up, no code changes):

```text
public/assets/props/
    streetlamp.png
    trash-can.png
    jazz-poster.png
    rain-puddle.png
    fire-escape.png
    lightbulb.png
    pillar.png
    velvet-curtain.png
    park-bench.png
    wooden-door.png
    saxophone.png
    gramophone-save.png
    vinyl-pickup.png
    hanging-sign.png
    newspaper-stack.png
    drain-grate.png
    window-glow.png
    awning-stripe.png

public/assets/tiles/
    cobblestone.png
    brick-wall.png
    art-deco-platform.png
    wood-floor.png
    peeling-wallpaper.png
    cracked-plaster.png
    broken-glass.png
    dark-water.png
    shadow-wall.png

public/assets/backgrounds/
    entrance-near.png
    corridor-near.png
    shaft-mid.png
    shaft-near.png
    cave-mid.png
    cave-near.png
    upper-mid.png
    upper-near.png
    boss-mid.png
    boss-near.png
    secret-mid.png
    secret-near.png
    final-mid.png
    final-near.png
```

---

## Generation Order

### Top 10 First Batch (Fastest Visual Win)

| # | Category | AssetName | OutputSpec |
|---|----------|-----------|-----------|
| 1 | prop | streetlamp | prop-tall |
| 2 | prop | rain-puddle | prop |
| 3 | prop | jazz-poster | prop |
| 4 | prop | trash-can | prop |
| 5 | prop | fire-escape | prop-tall |
| 6 | prop | lightbulb | prop |
| 7 | prop | hanging-sign | prop |
| 8 | prop | newspaper-stack | prop |
| 9 | background | entrance-near | background |
| 10 | background | corridor-near | background |

### Batch 2 (Remaining Props)

| # | Category | AssetName | OutputSpec |
|---|----------|-----------|-----------|
| 11 | prop | pillar | prop-tall |
| 12 | prop | velvet-curtain | prop-tall |
| 13 | prop | park-bench | prop |
| 14 | prop | wooden-door | prop-tall |
| 15 | prop | saxophone | prop |
| 16 | prop | gramophone-save | prop |
| 17 | prop | vinyl-pickup | prop |
| 18 | prop | drain-grate | prop |
| 19 | prop | window-glow | prop |
| 20 | prop | awning-stripe | prop |

### Batch 3 (Tiles)

All 9 tiles using `tile` OutputSpec.

### Batch 4 (Backgrounds)

All 14 backgrounds using `background` OutputSpec.

---

## Validation After Generation

```bash
npm run build
npm run soak
```

Check `recordings/soak-report.json` for `hadErrors: false` and `screenshots/soak/` for visual evidence.
