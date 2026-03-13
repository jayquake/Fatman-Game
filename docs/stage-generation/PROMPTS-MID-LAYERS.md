# Mid Layer Master Reference
## All 8 Rooms -- Parallax Mid-Ground Generation Guide

Use these as the **Room Theme** node value in Weavy when generating mid layers.
Mid layers sit between the distant far layer and the close near layer. They show
architectural detail, street-level objects, and environmental storytelling at
moderate depth -- readable shapes with some atmospheric softening.

**Art Style node** (locked, same for all):
```
1930s Cuphead style hand-painted watercolor background, visible brushstrokes
and paper grain texture, slight color bleed, Fleischer Studios and early Disney
cartoon background art style, bold ink outlines, 2D side-scrolling platformer
Metroidvania game asset
```

**Layer Depth node** (set to Mid):
```
Medium-distance architectural and environmental detail. Buildings, walls, and
structures are readable with defined edges and bold ink outlines. Some
atmospheric haze softens the furthest elements but objects are clearly
identifiable with texture and shadow. Street-level props visible but not
foreground-close. Rich environmental storytelling -- rust stains, water
damage, peeling paint, cracks, cobwebs, reflections. Moderate depth with
layered detail that rewards looking. NO characters. MUST be seamless
tileable horizontal -- left and right edges must connect perfectly with no
visible seam when repeated.
```

**Output settings**: 16:9 aspect ratio, seamless tileable horizontal, no characters.

**Tiling requirement**: Every prompt includes "seamless tileable horizontal" to
enforce clean left-right edge matching. Avoid strong unique focal points
(single lampposts, centered doorways) that would repeat obviously when tiled.
Distribute visual interest across the full width.

**Reference**: Use the corresponding far layer image as a style/palette reference
to ensure the mid layer feels like part of the same room.

---

## OUTDOOR ROOMS (shared city family)

Rooms 1, 2, and 5 share the same city. Their mid layers should use consistent
building styles, brick textures, and iron work so the world feels unified.

---

### Room 1: "The Lonesome Foyer"
**File**: `entrance-mid.png`

**Room Theme (mid version):**
```
empty rain-soaked city street at night, seamless tileable horizontal. Wet
cobblestone road with puddles reflecting dim amber light and rain ripple
rings. Row of dark building facades with closed wooden shutters, some hanging
crooked on broken hinges. Wrought iron railings along building fronts with
peeling black paint revealing rust underneath. Faded hand-painted shop signs
above darkened recessed doorways -- a bakery, a tailor, a pawnshop -- all
closed forever. Dripping awnings in tattered striped canvas. Iron drainpipes
running down building corners with green patina and mineral buildup at the
joints. Wet newspapers plastered to the curb. A forgotten umbrella leaning
against a wall, bent and broken. Warm amber glow from a distant wrought
iron lamppost diffuses through heavy blue-gray fog. Every surface glistens
with rain. Cracks in the cobblestones with weeds pushing through.
```

**What the mid layer shows**: A continuous rain-soaked street with repeating building facades, each slightly different but sharing the same architectural family. Iron details, wet surfaces, and warm-vs-cool lighting. Tiles seamlessly because the buildings form a natural repeating row.

**Mood**: Quiet, wet, abandoned. The warmth of distant lamplight makes the surrounding cold feel colder.

---

### Room 2: "Blue Fog Alley"
**File**: `corridor-mid.png`

**Room Theme (mid version):**
```
narrow abandoned alley between tall dark brick buildings, seamless tileable
horizontal. Boarded-up shop windows with faded hand-painted business signs
and layers of old peeling posters and wheat-paste ads. Rusted dripping fire
escape ladders and iron landings zigzagging up the walls with rust stains
streaking down the bricks below. Broken neon sign barely flickering a faint
pink-amber glow, wires dangling. Wet dark brick walls with visible mortar
lines, old painted advertisements fading through newer layers. Steam
billowing up from iron street grates in thick white clouds. Sagging
clotheslines with forgotten laundry hanging limp and damp between
buildings. Exposed copper and lead pipes running along walls at odd angles
with green patina at the joints. Trash and debris accumulated in corners --
crumpled newspapers, a dented tin can, broken glass. A wooden ladder leaning
against the wall near a boarded window. Puddles on uneven ground reflecting
the neon flicker. Dripping condensation on every metal surface.
```

**What the mid layer shows**: A continuous alley corridor with repeating vertical elements -- fire escapes, pipes, clotheslines creating rhythm. Steam columns and neon flicker add atmosphere. Rich surface detail (rust, peeling posters, patina) rewards close looking. Tiles because the alley walls form a natural repeating canyon.

**Mood**: Claustrophobic, forgotten, a place people used to walk through but stopped.

---

### Room 5: "Rooftop Solitude"
**File**: `upper-mid.png`

**Room Theme (mid version):**
```
city rooftop level at night, seamless tileable horizontal. Squat brick
chimneys with crumbling mortar caps trailing thin wisps of smoke. Rusted
sheet-metal ventilation ducts and exhaust hoods with dents and corrosion.
Old bent TV antennas and tangled wire aerials silhouetted against the sky.
Weathered wooden pigeon coops with sleeping pigeons huddled inside, feathers
and droppings on the surrounding tar paper. Puddles from recent rain pooled
in low spots reflecting cool moonlight and warm amber window glow from
stories below. Tar paper roofing with patched sections, exposed seams, and
bubbled spots from heat. Low brick parapet walls with crumbling mortar and
rusted iron cap rails. A forgotten folding chair and overturned milk crate
near a chimney. Coils of old wire and a rusted coffee can used as an
ashtray. Clothesline pole with a single forgotten sock. Cool blue-silver
moonlight on horizontal surfaces, warm amber rising from below.
```

**What the mid layer shows**: A continuous rooftop landscape with repeating chimneys, antennas, vents, and puddles. The mix of sky-adjacent industrial objects and small human traces (chair, ashtray, pigeon coop) tells stories. Warm-vs-cool lighting creates depth. Tiles because rooftops naturally repeat.

**Mood**: Peaceful melancholy. High enough to breathe but still surrounded by loneliness.

---

## INTERIOR ROOMS

Interior mid layers show the walls, structures, and objects that define each
space. More detail than the far layer but not foreground-close.

---

### Room 3: "The Weeping Stairwell"
**File**: `shaft-mid.png`

**Room Theme (mid version):**
```
interior of an old abandoned apartment building stairwell, seamless tileable
vertical. Peeling wallpaper in faded blue florals curling away from the wall
revealing dark cracked plaster and lath strips underneath. Broken wooden
banister with missing spindles, chipped dark varnish, and a handrail worn
smooth and pale from decades of gripping hands. Dusty framed photographs
hanging slightly crooked on water-stained walls -- faces too faded to read.
Rain-streaked windows at landing intervals letting in pale blue-gray light,
glass cracked in one pane with a spiderweb pattern. Cast iron radiators
below windows, rusted orange-brown with peeling silver paint. Wooden stair
treads worn concave in the center from decades of footsteps, edges splintered.
Thin streams of water running down walls from leaks above, leaving dark
mineral tracks. Exposed electrical conduit with frayed cloth-wrapped wires.
A pair of forgotten shoes on a landing, laces untied. Cobwebs in upper
corners catching dust. Plaster ceiling medallion cracked with chunks missing.
```

**What the mid layer shows**: A continuous vertical stairwell with repeating landings, wallpaper, banister, and windows. Each landing slightly different in its decay. Water damage, peeling layers, and personal traces (photos, shoes) tell stories of people who left. Tiles vertically because stairwell landings naturally repeat.

**Mood**: Melancholy and forgotten. Someone's home, slowly dissolving.

**Note**: This room scrolls vertically. Must be seamless tileable vertical, not horizontal.

---

### Room 4: "The Drowned Basement"
**File**: `cave-mid.png`

**Room Theme (mid version):**
```
underground passage with standing dark water covering the floor, seamless
tileable horizontal. Old brick archways crumbling at the edges with missing
bricks exposing rough stone behind. Exposed rusted iron pipes and corroded
green-patina brass valves running along the low vaulted ceiling, bolted to
the bricks with rusted brackets. Thick cobwebs spanning corners and pipe
junctions, catching dust and moisture droplets. Flickering bare bulbs on
frayed cloth-wrapped wires at intervals casting harsh warm pools of light
with deep shadows between. Water stains running down walls like dried tear
tracks, dark mineral streaks fanning out from cracks. Green-black fungus
and chalky mineral deposits on the lower bricks where standing water meets
stone. Dark water surface reflecting the bulb flickers as distorted amber
blurs. Dripping condensation from every pipe joint and ceiling crack. A
half-submerged wooden crate with rusted iron bands. Old ceramic electrical
insulators on the walls. Brick floor visible through shallow water in some
spots, deeply submerged in others.
```

**What the mid layer shows**: A continuous underground passage with repeating arches, pipe runs, and bulbs at intervals. Standing water creates a reflective floor layer. Every surface shows corrosion, mineral buildup, and biological growth. Tiles because the tunnel architecture naturally repeats.

**Mood**: Eerie, damp, sunken. The city's guts, exposed and rotting.

---

### Room 6: "The Empty Ballroom"
**File**: `boss-mid.png`

**Room Theme (mid version):**
```
abandoned grand art deco ballroom interior, seamless tileable horizontal.
Torn velvet curtains in deep navy and burgundy hanging from ornate tarnished
brass curtain rods, fabric moth-eaten with dangling threads. Tall cracked
mirrors in gilded frames reflecting distorted dim light, some frames missing
chunks of gold leaf. Ornate fluted columns with Corinthian capitals, plaster
chipped and cracked revealing brick beneath. Scattered yellowed sheet music
pages on a dusty herringbone parquet dance floor, some pages curled and
water-damaged. Cobwebbed brass microphone stands and bent wire music stands
at intervals. Dust particles floating through warm amber light from overhead
fixtures -- some working, most dark. Ornate plaster ceiling moldings and
wall medallions with sections crumbled to the floor. Overturned bentwood
chairs in shadows. A grand piano in the distance with its lid ajar, keys
yellowed. Chandeliers hanging at slight angles, crystal pendants dusty and
missing in patches.
```

**What the mid layer shows**: A continuous ballroom with repeating columns, mirrors, curtains, and light fixtures creating architectural rhythm. The parquet floor, sheet music, and overturned furniture fill the lower half. Art deco ornamentation on every surface, all damaged. Tiles because the column-and-curtain rhythm repeats naturally.

**Mood**: Haunted elegance. A place built for joy, now filled with dust and echoes.

---

### Room 7: "The Forgotten Record Shop"
**File**: `secret-mid.png`

**Room Theme (mid version):**
```
small abandoned record shop interior, seamless tileable horizontal. Narrow
wooden shelves packed tight with vinyl records in faded cardboard sleeves
reaching from floor to ceiling, some records pulled halfway out. Wooden
crates on the floor overflowing with LPs, spilling onto dusty floorboards.
Walls papered with layers of peeling band posters and faded concert flyers
from decades past -- jazz, blues, big band acts. A dusty alto saxophone
resting in an open velvet-lined case on the counter. Half-drunk coffee cup
leaving a dark ring stain on a stack of receipts. Handwritten "CLOSED" sign
hanging crooked on a string in a small dusty window. Old brass cash register
with ornate keys and a paper receipt roll. A wind-up gramophone with a
brass horn on a shelf between stacks of 78s. Single warm desk lamp casting
a golden amber circle, the only light source -- corners fade to deep warm
shadow. Dust motes floating in the lamp beam. A cat's empty food bowl in a
corner. Worn Persian rug on the floor, edges curled.
```

**What the mid layer shows**: A continuous wall of record shelves, crates, and posters. Intimate and cluttered -- every surface covered with music history. The warm desk lamp creates a single pool of light. Tiles because the shelving and poster-covered walls repeat naturally.

**Mood**: Nostalgic, intimate, a time capsule. Someone loved this place and left it exactly as it was.

**Note**: Smallest room. Mid layer should feel close and warm, almost cozy.

---

### Room 8: "The Last Song"
**File**: `final-mid.png`

**Room Theme (mid version):**
```
jazz club and concert hall interior, seamless tileable horizontal. A raised
wooden stage with scuffed boards worn from years of performances, stage
edge visible at mid-height. Abandoned instruments at intervals -- an upright
bass leaning against a shadowed wall, a drum kit with dusty cymbals and
cracked snare head, an alto saxophone on a wire stand, a muted trumpet on
a chair. Empty microphones hanging at slight angles under warm spotlights
at intervals, each casting a cone of amber light through lingering wisps of
old cigarette smoke. Heavy dark stage curtains in deep burgundy partially
drawn on brass rings, fabric heavy and dusty. In front of the stage: small
round cocktail tables with empty glasses, some overturned, ashtrays full.
Bentwood chairs pushed back from the tables as if the audience just stood
up and left. Art deco wall sconces with frosted glass shades, some still
dimly lit, others dark. Ornate tin ceiling tiles visible above, pressed
metal patterns catching faint light.
```

**What the mid layer shows**: A continuous stage-and-audience space with repeating spotlight cones, instruments, tables, and curtain sections. The stage runs across the full width with instruments and mics at intervals. Front-row tables with abandoned glasses tell the story. Tiles because the stage and seating pattern repeats naturally.

**Mood**: The quiet after the last note. Everything left exactly where it was when the music stopped. An ending.

---

## GENERATION CHECKLIST

For each room, verify the mid layer output:

- [ ] **Seamless tiling**: duplicate the image side-by-side -- no visible seam at the join
- [ ] **No obvious repeat**: no single dominant focal point that screams "copy" when tiled
- [ ] Readable architectural shapes with defined bold ink outlines
- [ ] Rich surface detail: rust, peeling paint, water damage, cracks, cobwebs, patina
- [ ] Some atmospheric haze on furthest elements, but objects are clearly identifiable
- [ ] Color palette matches the corresponding far layer (midnight blue / steel gray / amber accent)
- [ ] Warm amber accents from light sources contrast against cool blue surroundings
- [ ] Feels like it belongs IN FRONT of the far layer but BEHIND the near layer
- [ ] More detail than far layer: windows, doors, objects, textures are visible
- [ ] Paper grain texture and watercolor quality visible
- [ ] Bold ink outlines on main shapes
- [ ] No characters

## GENERATION ORDER

Use the corresponding far layer as a palette/style reference. Generate in the same order:
1. Room 1 (entrance-mid.png) -- style test, match to entrance-far.png
2. Room 2 (corridor-mid.png) -- same city as Room 1
3. Room 5 (upper-mid.png) -- same city, rooftop perspective
4. Room 3 (shaft-mid.png) -- first interior
5. Room 4 (cave-mid.png)
6. Room 6 (boss-mid.png)
7. Room 8 (final-mid.png)
8. Room 7 (secret-mid.png) -- smallest, save for last

## FILE DROP

Save all outputs to:
```
public/assets/backgrounds/
    entrance-mid.png
    corridor-mid.png
    shaft-mid.png
    cave-mid.png
    upper-mid.png
    boss-mid.png
    secret-mid.png
    final-mid.png
```

The engine will pick them up automatically -- no code changes needed.
