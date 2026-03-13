# Far Layer Master Reference
## All 8 Rooms -- Parallax Deep Background Generation Guide

Use these as the **Room Theme** node value in Weavy when generating far layers.
These are stripped of close-up objects -- only distant, faded, atmospheric shapes.

**Art Style node** (locked, same for all):
```
1930s Cuphead style hand-painted watercolor background, visible brushstrokes
and paper grain texture, slight color bleed, Fleischer Studios and early Disney
cartoon background art style, bold ink outlines, 2D side-scrolling platformer
Metroidvania game asset
```

**Layer Depth node** (set to Far):
```
ONLY distant silhouettes and skyline shapes, NO street-level detail,
NO lampposts, NO cobblestones, NO windows, NO objects. Heavy atmospheric
fog, simplified abstract shapes, muted colors, low detail like a
watercolor wash, deep background depth. Shapes dissolve into mist.
```

**Output settings**: 16:9 aspect ratio, seamless tileable horizontal, no characters.

---

## OUTDOOR ROOMS (shared skyline family)

Rooms 1, 2, and 5 are outdoor city scenes. Their far layers should share
a consistent skyline silhouette style so they feel like the same city seen
from different vantage points.

---

### Room 1: "The Lonesome Foyer"
**File**: `entrance-far.png`

**Room Theme (far version):**
```
distant foggy city skyline at night, art deco building rooftops silhouetted
against deep midnight blue sky, faint glow of a single faraway streetlamp
below the skyline, heavy blue-gray fog obscuring lower buildings, rooftops
and chimneys barely visible through mist
```

**What the far layer shows**: A wide city skyline dissolving into fog. No street, no ground, no close buildings -- just the distant roofline of a sleeping city.

**Mood**: The city exists but feels impossibly far away.

---

### Room 2: "Blue Fog Alley"
**File**: `corridor-far.png`

**Room Theme (far version):**
```
narrow vertical slice of foggy night sky between tall dark building walls,
buildings towering on both sides creating a deep canyon, distant rooftops
and water towers silhouetted far above, heavy blue fog filling the gap,
clothesline wires crossing the sky as thin dark lines
```

**What the far layer shows**: Looking up through a narrow alley canyon. Tall building walls frame a sliver of foggy sky. Everything is vertical and oppressive.

**Mood**: Hemmed in, claustrophobic, the sky is far above and unreachable.

---

### Room 5: "Rooftop Solitude"
**File**: `upper-far.png`

**Room Theme (far version):**
```
vast open night sky above a distant city, full moon partially hidden behind
thin clouds, distant art deco skyline far below on the horizon, tiny water
tower silhouettes on faraway rooftops, stars barely visible through overcast
haze, expansive deep midnight blue sky dominates
```

**What the far layer shows**: Wide open sky. The city skyline is small and far below at the horizon. This is the one room where the sky is the main subject.

**Mood**: Freedom and solitude, high above the sadness below, but still alone.

---

## INTERIOR ROOMS

Interior rooms don't have skylines. Their far layers show the deepest
recesses of each space -- distant walls, ceilings, or darkness.

---

### Room 3: "The Weeping Stairwell"
**File**: `shaft-far.png`

**Room Theme (far version):**
```
deep vertical shaft disappearing upward into darkness, distant water-stained
concrete walls fading into shadow, faint light leaking from somewhere far
above, thin streams of water trickling down distant surfaces, oppressive
vertical emptiness
```

**What the far layer shows**: An endless vertical void. Distant concrete walls fade to nothing. Water trickles from unseen heights. Vertically tileable if possible.

**Mood**: Looking up into a bottomless darkness that goes forever.

**Note**: This room scrolls vertically. Consider seamless tileable vertical instead of horizontal.

---

### Room 4: "The Drowned Basement"
**File**: `cave-far.png`

**Room Theme (far version):**
```
deep flooded underground space stretching into darkness, distant dim lights
reflecting as blurred points on black water surface, shadowy ceiling with
thick pipes disappearing into the dark, murky blue-green darkness fading
to near-black at the edges
```

**What the far layer shows**: Dark water and darkness. A few distant light reflections. Pipes and ceiling vanish into shadow. Everything is murky and submerged.

**Mood**: Sunken, forgotten, the deepest part of the city no one remembers.

---

### Room 6: "The Empty Ballroom"
**File**: `boss-far.png`

**Room Theme (far version):**
```
distant far wall of a grand art deco hall, tall arched ceiling fading
upward into shadow, faint dusty golden glow from an unseen chandelier
above, ornate column silhouettes in a row receding into fog, vast empty
space filled with floating dust particles
```

**What the far layer shows**: The grand scale of the ballroom. Distant columns, a soaring ceiling, dusty golden light from above. No furniture, no floor detail -- just architectural grandeur dissolving into haze.

**Mood**: Former magnificence, now empty and echoing.

---

### Room 7: "The Forgotten Record Shop"
**File**: `secret-far.png`

**Room Theme (far version):**
```
shadowy back wall of a small dark room, faint outlines of tall shelving
units disappearing into darkness, single warm amber light source casting
a soft glow that fades quickly, deep shadows filling most of the space,
intimate and enclosed
```

**What the far layer shows**: A tiny, dark space. Just shadows and a distant warm glow. The room is so small that "far" just means "the dark corners."

**Mood**: Hidden, intimate, like discovering a secret.

**Note**: This is the smallest room. The far layer should feel close and warm, not vast.

---

### Room 8: "The Last Song"
**File**: `final-far.png`

**Room Theme (far version):**
```
distant rows of empty velvet theater seats receding into darkness, far
stage curtains heavy and still, single cone of spotlight cutting through
dusty air and landing on empty stage, art deco ceiling details barely
visible in the upper darkness
```

**What the far layer shows**: The empty vastness of a performance hall. Rows of seats disappearing into dark. A lonely spotlight illuminates nothing. The show is over.

**Mood**: The final silence after the last note. An ending.

---

## GENERATION CHECKLIST

For each room, verify the far layer output:

- [ ] NO street-level objects (lampposts, cobblestones, newspapers, benches)
- [ ] NO defined windows, shutters, or doorways
- [ ] Shapes are simplified and dissolve into fog/shadow
- [ ] Color palette stays within midnight blue / steel gray / amber accent
- [ ] Feels like it belongs BEHIND the mid and near layers
- [ ] Seamless tileable (horizontal for most rooms, vertical for Room 3)
- [ ] Paper grain texture and watercolor wash quality visible
- [ ] No characters

## GENERATION ORDER

Start with **Room 1** as the style test. If it looks right:
1. Room 1 (entrance-far.png)
2. Room 2 (corridor-far.png) -- should feel like same city as Room 1
3. Room 5 (upper-far.png) -- same skyline but from above
4. Room 3 (shaft-far.png) -- first interior
5. Room 4 (cave-far.png)
6. Room 6 (boss-far.png)
7. Room 8 (final-far.png)
8. Room 7 (secret-far.png) -- smallest/simplest, save for last

## FILE DROP

Save all outputs to:
```
public/assets/backgrounds/
    entrance-far.png
    corridor-far.png
    shaft-far.png
    cave-far.png
    upper-far.png
    boss-far.png
    secret-far.png
    final-far.png
```

The engine will pick them up automatically -- no code changes needed.
