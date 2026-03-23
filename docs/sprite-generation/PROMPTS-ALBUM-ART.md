# Album Cover Art Generation Prompts

All 6 album covers + vinyl record pickup sprite. 1930s rubber hose cartoon poster aesthetic consistent with Fatman character design.

---

## Shared Style Reference

Paste this into every prompt:

```text
Art style: 1930s rubber hose cartoon, Fleischer Studios / Cuphead aesthetic. Hand-drawn ink outlines (thick, confident, slightly uneven). Watercolor-painted fills with visible brush texture. Sepia-tinted paper background showing through. Warm vintage color palette with pops of saturated color. Halftone dot patterns on shadows. Art deco lettering and border elements. The character is a short, very stocky, round-bodied male superhero in a dark teal quilted diamond-pattern bodysuit, bright yellow full-head mask with blue ear pads, oversized yellow boxing-glove fists, chunky red-brown boots, red cape, and a brown belt with gold "F" buckle. His belly is enormous and round.
```

---

## VINYL RECORD PICKUP SPRITE

**Output**: 160x160 PNG, transparent background

```text
[Paste shared style reference]

Subject: A single vinyl record seen at a slight 3/4 angle, floating. Black vinyl with visible ink-drawn grooves spiraling inward. Center label is circular, bright gold, with a bold "FM" monogram in art deco lettering. Subtle rainbow light reflection across the vinyl surface. Thick ink outline around the entire record. Small musical note symbols floating away from the edges. No background -- fully transparent (#00FF00 chroma key). The record should look hand-drawn with slightly imperfect circular edges, like a cartoon prop.

Composition: Single object, centered, filling ~80% of the frame. No text except the "FM" on the label.
```

---

## ALBUM COVER 1: RUSH HOUR (Dash)

**Output**: 512x512 PNG

```text
[Paste shared style reference]

Subject: Fatman mid-dash, body tilted forward at 30 degrees, legs blurred with speed lines. He's bursting through a brick wall, debris flying. Behind him: a neon city street at night with blurred buildings. Speed lines radiate from his body in all directions. His cape streams behind him like a red comet tail. His face shows intense determination -- gritted teeth, furrowed brows. Motion blur on his fists.

Text: "RUSH HOUR" in bold art deco block lettering across the top, gold with dark outline. Smaller text at bottom: "FATMAN" in thin serif font.

Border: Geometric art deco frame with radiating lines from center, like a sunburst. Colors: orange, gold, dark teal.
```

---

## ALBUM COVER 2: PLAYING HOOKY (Grappling Hook + Wall-Slide)

**Output**: 512x512 PNG

```text
[Paste shared style reference]

Subject: Fatman swinging on a grappling hook cable over a moonlit cityscape. He's mid-swing, body arced gracefully, one arm extended holding the cable, the other arm behind him for balance. His face has a cocky smirk -- one eyebrow raised, slight grin. Below him: rooftops, water towers, neon signs. The moon is huge behind him, art deco rays emanating from it. His cape billows dramatically. The hook at the cable's end is embedded in a building ledge above frame.

Text: "PLAYING HOOKY" in playful carnival-style hand-lettered font, arcing over the top. "FATMAN" at bottom in small caps.

Border: Rope-twist border with grappling hooks in the four corners. Colors: green, silver, midnight blue.
```

---

## ALBUM COVER 3: DOUBLE FEATURE (Double-Jump)

**Output**: 512x512 PNG

```text
[Paste shared style reference]

Subject: Two Fatmans stacked vertically -- the lower one at the peak of his first jump (legs tucked), the upper one mid-second-jump with arms spread wide and a triumphant expression. Ghost trail connects them showing the arc of motion. The background is a movie theater marquee border with light bulbs. Stars and sparkle effects around the upper Fatman. The lower Fatman's face shows focus, the upper one shows joy.

Text: "DOUBLE FEATURE" in movie marquee lettering with individual light-bulb dots around each letter, centered at top. "FATMAN" at bottom in theater playbill serif font.

Border: Movie theater marquee frame with alternating light bulbs (circles) along all four edges. Colors: royal blue, gold, warm white.
```

---

## ALBUM COVER 4: LOW RIDER (Crawl)

**Output**: 512x512 PNG

```text
[Paste shared style reference]

Subject: Fatman crawling low to the ground, belly dragging, through a narrow passage lit by a single swinging bare lightbulb overhead. Dramatic low camera angle -- we see him from ground level, making him look even more massive. His eyes peer forward with cunning intensity. The passage walls close in around him. His cape drags behind on the ground. Dust particles float in the light beam. Jazz club atmosphere -- smoky, warm golden light.

Text: "LOW RIDER" in neon script cursive lettering, glowing yellow-green, across the top. "FATMAN" at bottom in small serif.

Border: Art deco geometric frame with horizontal lines suggesting low clearance. Colors: amber, warm brown, deep purple.
```

---

## ALBUM COVER 5: DROP THE BASS (Belly Bounce / Ground Pound)

**Output**: 512x512 PNG

```text
[Paste shared style reference]

Subject: Fatman mid-belly-bounce impact -- he's just slammed into the ground belly-first. Massive shockwave rings expand outward from the impact point. The ground cracks in a starburst pattern beneath him. Speakers and amplifiers on either side of him are shattering, cones blown out, screws flying. Musical notes and treble clefs scatter through the air. His face shows fierce power -- mouth open in a battle cry. His body compressed at the moment of impact, belly pancaked against the ground.

Text: "DROP THE BASS" in massive bold block letters, each letter slightly vibrating/offset as if shaken by the impact. Centered at top. "FATMAN" at bottom.

Border: Concentric shockwave circles radiating from center bottom. Colors: deep purple, electric blue, bass speaker black.
```

---

## ALBUM COVER 6: FLOOR BURN (Breakdance Combo)

**Output**: 512x512 PNG

```text
[Paste shared style reference]

Subject: Fatman mid-breakdance windmill -- spinning on his back with legs extended in a circle, creating a blurred ring of motion. Sparks fly from the floor where his body contacts. His face shows fierce concentration and joy simultaneously. The scene is a dance hall with a checkered floor, disco ball reflections, and graffiti on the walls behind him. His cape wraps around his spinning body like a red tornado. Sweat drops fly off in spiral patterns.

Text: "FLOOR BURN" in graffiti/street art style lettering, spray-paint texture, angled diagonally across the top. "FATMAN" at bottom in stencil font.

Border: Spray-paint splatter border with drip effects. Colors: hot red, orange, electric yellow, black.
```

---

## Generation Notes

- Use Flux LyCORIS "1930s rubber hose cartoon style" model if available (trigger: "rubber hose aesthetic, cuphead character design")
- Alternatively use any model that produces hand-drawn cartoon illustrations
- All covers should feel like they belong on vinyl records from a fictional 1930s-meets-modern cartoon universe
- After generation, add a subtle paper texture overlay and slight sepia tint for cohesion
- Each cover should be cropped to perfect square (512x512) for the AlbumRevealUI
