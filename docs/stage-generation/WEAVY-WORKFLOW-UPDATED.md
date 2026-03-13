# Fatman Metroidvania -- Weavy Workflow Guide
## Theme: "Something Blues" -- The Melancholy Metropolis
## Style: Cuphead / 1930s Hand-Painted Watercolor

Reference: [Weavy workflow tutorial](https://www.youtube.com/watch?v=D3GJ81-YnvQ)

---

## WEAVY WORKFLOW ARCHITECTURE

Build **3 reusable workflows** in Weavy. Each one is a node graph you build once, then swap parameters to generate all assets. Following the same pattern from the tutorial -- break prompts into separate parameter nodes, concatenate, run through an LLM, then generate and upscale.

```
WORKFLOW 1: Parallax Backgrounds  (generates 24 images -- 8 rooms x 3 layers)
WORKFLOW 2: Tileset Textures       (generates ~20 tiles)
WORKFLOW 3: Props & Decorations    (generates ~14 game sprites)
```

---

## WORKFLOW 1: PARALLAX BACKGROUNDS

### Node Layout in Weavy

```
[Art Style] ──┐
[Room Theme] ──┤──> [Prompt Concatenator] ──> [LLM] ──> [Flux Dev] ──> [Recraft Crisp Upscale] ──> [Output]
[Layer Depth] ─┘
```

### Node 1: ART STYLE -- LOCK this node (hidden from mini-app)

This stays the same for every single generation. Lock it in Weavy so users of your mini-app never see or touch it.

```
1930s Cuphead style hand-painted watercolor background, visible brushstrokes
and paper grain texture, slight color bleed, Fleischer Studios and early Disney
cartoon background art style, bold ink outlines, 2D side-scrolling platformer
Metroidvania game asset
```

---

### Node 2: ROOM THEME -- UNLOCK this node (visible as dropdown in mini-app)

Swap this value per room. Each one describes the scene for that room.

**Room 1 - The Lonesome Foyer:**
```
foggy city entrance at night, wet cobblestone street, solitary wrought iron
lamppost with warm amber glow, closed shuttered windows, blue-gray fog rolling
through empty streets, abandoned newspaper on ground
```

**Room 2 - Blue Fog Alley:**
```
narrow abandoned alley between tall dark buildings, boarded-up shop windows
with faded signs, dripping fire escapes, broken neon sign barely flickering,
steam rising from street grates, clotheslines with forgotten laundry
```

**Room 3 - The Weeping Stairwell:**
```
tall dark vertical stairwell, rain leaking through cracks creating thin
waterfalls, single bare bulb swinging on wire casting swaying shadows,
water-stained concrete walls, peeling blue floral wallpaper
```

**Room 4 - The Drowned Basement:**
```
flooded underground basement, dark water reflecting dim overhead lights,
partially submerged old furniture and crates, rusted pipes along low ceiling,
dripping echoing atmosphere
```

**Room 5 - Rooftop Solitude:**
```
nighttime city rooftop, distant art deco skyline fading into blue fog,
full moon behind clouds, water towers and antenna silhouettes, puddles
reflecting moonlight, sleeping pigeons
```

**Room 6 - The Empty Ballroom:**
```
grand abandoned art deco ballroom, dusty chandelier faintly glowing,
overturned chairs and music stands, lone grand piano in shadows, dust
floating in single spotlight beam, cracked mirrors
```

**Room 7 - The Forgotten Record Shop:**
```
tiny abandoned record shop interior, shelves of dusty vinyl records,
old gramophone on counter, faded jazz posters on walls, single desk lamp
casting warm amber circle, saxophone left in open case
```

**Room 8 - The Last Song:**
```
grand empty jazz club, rows of empty velvet seats, heavy curtains partially
drawn, single spotlight on empty stage, abandoned instruments -- upright bass,
drum kit with dust, saxophone on stand
```

---

### Node 3: LAYER DEPTH -- UNLOCK this node (visible as dropdown in mini-app)

Controls the parallax layer look. Create a dropdown with 3 options.

**IMPORTANT**: The far layer must NOT contain street-level detail from the
room theme. The LLM refiner should strip cobblestones, lampposts, shutters,
newspapers, and other mid-ground objects -- reducing the scene to distant
silhouettes dissolving into fog.

**Far (slowest scroll):**
```
ONLY distant silhouettes and skyline shapes, NO street-level detail,
NO lampposts, NO cobblestones, NO windows, NO objects. Heavy atmospheric
fog, simplified abstract shapes, muted colors, low detail like a
watercolor wash, deep background depth. Shapes dissolve into mist.
```

**Mid:**
```
medium detail, defined architectural shapes, moderate fog, key environmental
details visible, mid-ground depth. This is the main scene layer with
buildings, streets, lampposts, and architectural features.
```

**Near (fastest scroll):**
```
sharp foreground elements on dark or transparent background, high detail
with texture, objects partially overlapping the gameplay view, closest to
viewer. Wrought iron fences, bare branches, brick columns, railings --
elements that frame the scene from the front. Slight blur at edges.
```

---

### Node 4: PROMPT CONCATENATOR

This node combines the 3 inputs above. Set the template to:

```
Create a 2D side-scrolling game background. {art_style}. The scene is:
{room_theme}. This is the {layer_depth} layer of a parallax scrolling
background. Color palette: deep midnight blue, steel gray, warm amber
accents only. Melancholy lonely atmosphere, quiet sadness, the feeling
of rain and solitude. Seamless tileable horizontal. No characters.
Wide aspect ratio 16:9.
```

---

### Node 5: LLM (Prompt Refiner)

Add an LLM node after the concatenator to refine the prompt for the image model. Set the system instruction to:

```
You are an art director for a 2D Metroidvania video game in the style of
Cuphead's hand-painted watercolor backgrounds. Take the provided scene
description and rewrite it as an optimized image generation prompt.
Emphasize watercolor painting techniques, visible brushstrokes, paper
texture, and a melancholy blues atmosphere. Keep the color palette
strictly to midnight blues, steel grays, and warm amber accent lighting.
The mood is always lonely, quiet, and sad -- like a rainy night in an
empty city.
```

---

### Node 6: FLUX DEV (Image Generation)

Settings:
- **Model**: Flux Dev (or Flux Pro for higher quality)
- **Aspect ratio**: 16:9
- **Steps**: 30-40
- **Guidance scale**: 7-8

---

### Node 7: RECRAFT CRISP UPSCALE

Run the output through Recraft Crisp Upscale for sharper lines.

Optional: add a second Flux Dev node in img2img mode at low denoise (0.2-0.3) to enhance painterly detail on the upscaled result.

---

### Node 8: OUTPUT NODE

Add an output node to the final image. This is what creates the mini-app UI automatically.

### What to lock vs unlock for the mini-app:

| Node | Lock/Unlock | Why |
|------|-------------|-----|
| Art Style | LOCK | Same for every image |
| Room Theme | UNLOCK | User picks which room |
| Layer Depth | UNLOCK | User picks far/mid/near |
| Concatenator | LOCK | Template never changes |
| LLM system prompt | LOCK | Art direction stays consistent |
| Flux settings | LOCK | Quality settings stay fixed |
| Upscale | LOCK | Always upscale the same way |

Result: a mini-app with 2 dropdowns (Room + Layer) and a Generate button. Simple.

---

## WORKFLOW 2: TILESET TEXTURES

### Node Layout

```
[Tile Style] ──┐
[Tile Type] ───┤──> [Prompt Concatenator] ──> [Flux Dev] ──> [Crop 1:1] ──> [Output]
```

### Node 1: TILE STYLE -- LOCK

```
Seamless tileable 2D game texture, 1930s Cuphead style hand-painted watercolor
with visible brushstrokes, cartoon with bold ink outlines, video game tileset
asset, square format
```

### Node 2: TILE TYPE -- UNLOCK (dropdown in app)

**Cobblestone Ground:**
```
wet cobblestone street surface, dark blue-gray stones reflecting dim light,
rain puddles between stones, worn and uneven
```

**Brick Wall:**
```
old dark brick wall with crumbling mortar, water stains and moss in cracks,
faded blue-gray bricks, weathered
```

**Art Deco Platform:**
```
art deco styled platform with geometric patterns along edge, dark stone
with faded gold inlay on top surface, worn and aged
```

**Wood Floor:**
```
old dark wooden floorboards, warped and water-damaged, gaps between planks,
worn and creaky, nail heads visible
```

**Peeling Wallpaper:**
```
interior wall with faded blue floral wallpaper peeling away revealing dark
plaster underneath, old and forgotten
```

**Cracked Plaster (breakable):**
```
cracked plaster wall with visible fracture lines, lighter shade than
surrounding walls, pieces about to crumble, dust gathering at base
```

**Broken Glass (hazard):**
```
row of broken glass shards or jagged metal points sticking up from ledge,
glinting in dim light, dangerous
```

**Dark Water (hazard):**
```
surface of dark still water, faint reflection of light above, ominous
and deep, murky blue-black
```

**Shadow Wall (background decoration):**
```
distant dark wall fading into shadow, barely visible architectural detail,
muted dark blue, creates sense of depth
```

### Node 3: CONCATENATOR

```
{tile_style}. The texture is: {tile_type}. Color palette: deep midnight blue,
steel gray, warm amber highlights only. Seamless and tileable in all directions.
```

### Generation Settings
- **Model**: Flux Dev
- **Aspect ratio**: 1:1
- **Post-processing**: Crop to exact square, resize to 64x64 for the game

---

## WORKFLOW 3: PROPS & DECORATIONS

### Node Layout

```
[Prop Style] ──┐
[Prop Type] ───┤──> [Prompt Concatenator] ──> [Flux Dev] ──> [Mask Extract] ──> [Recraft Upscale] ──> [Output]
```

### Node 1: PROP STYLE -- LOCK

```
2D game sprite, 1930s Cuphead rubber hose cartoon style hand-painted
watercolor, bold ink outlines, side view, video game asset, melancholy
blues atmosphere, isolated on plain solid background for easy extraction
```

### Node 2: PROP TYPE -- UNLOCK (dropdown in app)

**Iron Streetlamp:**
```
ornate wrought iron streetlamp with warm amber glass lantern glowing softly,
surrounded by blue fog halo, art deco design
```

**Save Point Gramophone:**
```
antique brass gramophone with horn speaker emitting soft golden light and
faint musical note particles, magical warm amber glow
```

**Ability Pickup Vinyl:**
```
floating vinyl record spinning slowly with ethereal blue-white light
emanating from grooves, magical glow radiating outward
```

**Hanging Lightbulb:**
```
single bare incandescent lightbulb hanging from wire, warm dim amber glow,
moths circling around it
```

**Wooden Door:**
```
old dark wooden door with frosted glass panel, tarnished brass doorknob,
paint chipping, small sign hanging crooked
```

**Fire Escape Ladder:**
```
rusty iron fire escape ladder section bolted to brick wall, slightly bent
and worn, rain-wet
```

**Empty Park Bench:**
```
empty wet park bench, iron armrests with wooden slats, lonely and inviting,
rain droplets on surface
```

**Rain Puddle:**
```
oval rain puddle on ground reflecting a faint warm light from above,
ripples from occasional drip
```

**Jazz Poster:**
```
torn faded jazz concert poster on brick wall, barely readable text,
blue and cream colors, corners peeling
```

**Saxophone on Stand:**
```
alto saxophone resting on wire stand, brass with slight patina, as if
the player just stepped away
```

**Dented Trash Can:**
```
dented metal garbage can with lid slightly askew, wet from rain,
newspaper poking out the top
```

**Crumbling Pillar:**
```
art deco concrete pillar with geometric patterns, cracked and crumbling
at base, water stains running down sides
```

**Velvet Curtain:**
```
heavy dark navy velvet curtain, partially drawn, dusty, frayed gold
cord tie-back hanging loose
```

### Node 3: MASK EXTRACT

Use Weavy's **Mask Extract** node after generation to automatically cut out the prop from its background -- gives you a clean transparent PNG ready for the game.

### Node 4: RECRAFT CRISP UPSCALE

Final cleanup for sharp lines on the extracted sprite.

---

## BATCH GENERATION ORDER

### Round 1: Nail the style
1. Build Workflow 1 (backgrounds)
2. Generate Room 1 + Far Layer as your first test
3. Tweak the Art Style and LLM system prompt until you love the output
4. This becomes your style reference for everything else

### Round 2: Generate all backgrounds
1. Run all 8 rooms x 3 layers = **24 background images**
2. Save with naming: `room1-far.png`, `room1-mid.png`, `room1-near.png`, etc.

### Round 3: Generate all tiles
1. Build Workflow 2, generate each of the 9 tile types
2. Generate 2-3 variations of each by changing the seed
3. Total: **~20-27 tile images**

### Round 4: Generate all props
1. Build Workflow 3, generate each of the 13 prop types
2. Use Mask Extract for transparent PNGs
3. Total: **~13 prop images**

### Round 5: Publish mini-apps
1. Lock all fixed nodes, unlock creative choices
2. Publish via Weavy's share button
3. Anyone with the link can generate more assets in the same style

---

## WHERE TO SAVE FILES

```
public/assets/backgrounds/
    room1-far.png, room1-mid.png, room1-near.png
    room2-far.png, room2-mid.png, room2-near.png
    ... (through room8)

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

public/assets/props/
    streetlamp.png
    gramophone-save.png
    vinyl-pickup.png
    lightbulb.png
    wooden-door.png
    fire-escape.png
    park-bench.png
    rain-puddle.png
    jazz-poster.png
    saxophone.png
    trash-can.png
    pillar.png
    velvet-curtain.png
```

Drop the files into these folders and let me know -- I'll wire them into the Phaser engine's parallax system, tilemap renderer, and game entities.

---

## COLOR PALETTE

| Role | Color | Hex |
|------|-------|-----|
| Primary dark | Midnight blue | #1a1a2e |
| Primary mid | Steel blue | #4a6a8a |
| Secondary | Blue-gray | #6a7a8a |
| Fog | Pale blue | #8a9aaa |
| Accent warm | Amber | #cc9944 |
| Accent gold | Dusty gold | #aa8833 |
| Deepest dark | Near-black | #0a0a14 |
| Ground | Wet asphalt | #2a2a3a |
