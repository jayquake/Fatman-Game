# Metroidvania Stage & Background Layering Guide

## ⚠️ CRITICAL STATUS (as of March 14, 2026)

**Current Issue:** Background assets are configured in code but **not loading into the game engine**. This is why stages don't mesh well—the parallax layers are invisible, leaving only flat tiles.

### Quick Diagnosis
Run `npm run analyze:mesh` to see current state. Expected output for working stages:
- ✓ No "corrupted-bg-layer" errors
- ✓ Room width 1500px+ for parallax effect
- ✓ Viewport 1024x576+ to showcase parallax

**Next Steps (in order):**
1. Debug why background textures aren't loading
2. Widen rooms to 1500-2000px (currently 576-1120px)
3. Increase viewport to 1024x576 (currently 800x480)
4. Generate missing mid-layer variations
5. Tune parallax factors for smoother depth

## Overview

This document explains how to create cohesive, visually layered metroidvania stages using parallax backgrounds, tiles, and decorations. The goal is to achieve a smooth visual experience where elements mesh seamlessly together rather than feeling oddly stacked.

## Core Concepts

### 1. Parallax Layering (Depth Through Movement)

Parallax is the key to metroidvania visual depth. As the camera moves, background layers move at **different speeds**, creating the illusion of depth.

**The three-layer system:**

```
Depth Layer     Factor Range    Purpose                    Visual Effect
────────────────────────────────────────────────────────────────────────
Far Layer       0.08-0.12       Sky, distant mountains     Barely moves
Mid Layer       0.25-0.35       Clouds, mid-ground         Moderate movement  
Near Layer      0.55-0.70       Foreground, obstacles      Moves with player
Solid Layer     1.0             Tiles, collision           Fully aligned with player
```

**Parallax factor rules:**
- **Lower factor = slower movement** (farther away visually)
- **Higher factor = faster movement** (closer to camera)
- **Gap between factors matters**: Need at least 0.15 between each for visible separation
- **Total range should be 0.4-0.65** for strong depth without extreme distortion

**Example configuration (entrance room):**
```typescript
// In GameScene.ts around line 280
const roomFactors = room.id === 'entrance'
  ? { far: 0.08, mid: 0.26, near: 0.62 }
  : room.id === 'corridor'
    ? { far: 0.08, mid: 0.26, near: 0.62 }
    : { far: 0.1, mid: 0.3, near: 0.6 };
```

### 2. Background Asset Resolution & Scaling

**Critical issue:** If backgrounds don't mesh, it's usually one of these:

1. **Resolution mismatch** – Far, Mid, Near layers have different dimensions
   - Should all be same width for seamless scrolling
   - Height can vary, but should match viewport roughly

2. **Scale factor wrong** – Tile sprite scale not matching image height
   - See `GameScene.ts` line ~308: `ts.setTileScale(scale, scale)`
   - Scale should be: `viewportHeight / imageHeight`

3. **Positioning offset** – Background not centered properly
   - Use `viewW / 2, viewH / 2` as center for tile sprites
   - Must set `scrollFactor(0)` so background doesn't move with world

4. **Tint/Blend mode fighting colors**
   - Far layer: Alpha 1.0, no blend mode (fully opaque sky)
   - Mid layer: Alpha 0.35, MULTIPLY blend (darkens, creates shadow effect)
   - Near layer: Alpha 0.25, SCREEN blend (brightens, highlights foreground)

### 3. Tile Layering & Visual Cohesion

**Depth order (from back to front):**
```
Depth    Layer Type              Purpose
─────────────────────────────────────────────────────
-10      Far background          Sky / distant mountains
-9       Mid background          Clouds / mid-ground (MULTIPLY blend)
-8       Near background         Foreground / platforms (SCREEN blend)
-7/-6    Atmosphere bands        Optional fog / lighting
0        Solid tile layer        Collision tiles
1-3      Decorations             Props, hazards, visual detail
5-10     Player entity           Drawn on top
```

**Why this order matters:**
- Player must be on top so they don't disappear behind scenery
- Decorations at 1-3 add detail without obscuring tiles
- Atmosphere at -7/-6 creates mood lighting without destroying visibility
- The -10/-9/-8 stack creates **true depth separation**

### 4. Tile Theme Consistency

Each room should have **two tile textures**:

```typescript
tileTheme: {
  platform: 'tile-cobblestone',      // Walkable surfaces
  spike: 'tile-broken-glass'         // Hazards
}
```

**Why two themes?**
- Makes hazards visually distinct (red-tinted spikes vs gray platforms)
- Helps player understand danger at a glance
- Creates visual rhythm and contrast

**Available themes:**
- `tile-cobblestone` – Grey, urban
- `tile-brick-wall` – Red/brown, industrial
- `tile-art-deco-platform` – Geometric, jazz-age
- `tile-wood-floor` – Warm, organic
- `tile-peeling-wallpaper` – Decayed, abandoned
- `tile-cracked-plaster` – Weathered, cave-like
- Default `tileset` – Colored placeholder

### 5. Decoration Placement Strategy

Props add visual interest and help "ground" a room in its environment.

**Placement guidelines:**

| Type | Depth | Purpose | Count |
|------|-------|---------|-------|
| Background scenery | -1/-2 | Supports parallax, hidden depth | 1-2 |
| Wall-mounted props | 1-2 | Large props that player interacts around | 2-4 |
| Ground-level props | 2-3 | Clutter, visual noise, breakability | 3-6 |
| Foreground effects | 3-5 | Vines, light sources, emphasis | 1-3 |

**Example (entrance room):**
```typescript
decorations: [
  // Background: support the "lonesome foyer" feel
  { type: 'prop-window-glow', x: 6 * TILE_SIZE, y: 7 * TILE_SIZE, depth: -1, scale: 0.9 },
  
  // Wall/structure props
  { type: 'prop-streetlamp', x: 4 * TILE_SIZE, y: 11 * TILE_SIZE, depth: 2 },
  { type: 'prop-hanging-sign', x: 16 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -1 },
  
  // Ground clutter
  { type: 'prop-trash-can', x: 12 * TILE_SIZE, y: 13 * TILE_SIZE, depth: 3 },
  { type: 'prop-newspaper-stack', x: 10 * TILE_SIZE, y: 14 * TILE_SIZE, depth: 2, scale: 0.9 },
  { type: 'prop-rain-puddle', x: 15 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
]
```

### 6. Color & Atmosphere Cohesion

**Background color + layer tint should work together:**

```typescript
bgColor: 0x1a1a2e,    // Dark blue for entrance (lonely)
bgLayers: {
  far: 'bg-entrance-far',      // Should be light (sky)
  mid: 'bg-entrance-mid',      // Should be medium (clouds)
  near: 'bg-entrance-near',    // Should be darker (foreground)
}
```

**Blend mode effects:**
- **MULTIPLY** (mid layer) darkens where it overlaps → creates shadow/depth
- **SCREEN** (near layer) brightens where it overlaps → creates glow/highlight
- Neither should completely obscure what's below (use alpha < 0.5 for both)

### 7. Common Problems & Solutions

#### Problem: "Layers look separated, not cohesive"
**Cause:** Parallax factors too different (gap > 0.4 total)
**Solution:** Reduce spread. Use 0.1, 0.3, 0.6 instead of 0.05, 0.3, 0.8

#### Problem: "Backgrounds jitter or stutter when scrolling"
**Cause:** Tile sprite scale calculated wrong, or asset resolution mismatch
**Solution:** 
1. Ensure all three BG assets are same width (e.g., 4096px)
2. Check scale calculation: `viewHeight / imagHeight` must be exact
3. Verify tile sprite is centered: `viewW/2, viewH/2`

#### Problem: "Tiles look misaligned with background"
**Cause:** Depth ordering issue or tile layer being clipped
**Solution:** Check that `solidLayer.setDepth(0)` is higher than all background layers (0 > -10/-9/-8)

#### Problem: "Props disappear behind tiles"
**Cause:** Decoration depth too low
**Solution:** Use depth 1-3 for ground props, -1/-2 for background support

#### Problem: "Everything looks flat, no depth feel"
**Cause:** Missing background layers or all factors same
**Solution:** 
1. Generate or place all three background images
2. Verify factors: far < mid < near (and spread across 0.08-0.65 range)
3. Add decorations at varying depths

### 8. Evaluation Checklist

Use `npm run evaluate:stages` to run the automated stage evaluator. It checks:

- ✓ All three parallax layers configured
- ✓ Parallax factor range (should be 0.4-0.65)
- ✓ Depth separation between layers (gaps of 0.15+)
- ✓ Tiles visible and not behind background
- ✓ Decorations placed (at least 3-5 per room)
- ✓ Color scheme set
- ✓ Tile theme assigned

## Implementation Steps

### Step 1: Fix Parallax Factors
Review `src/scenes/GameScene.ts` lines 268-283. Ensure spread between far/mid/near is 0.4-0.65:

```typescript
{ far: 0.08, mid: 0.26, near: 0.62 }  // ✓ Good (spread 0.54)
{ far: 0.1, mid: 0.3, near: 0.6 }     // ✓ Good (spread 0.5)
{ far: 0.05, mid: 0.08, near: 0.1 }   // ✗ Bad (spread 0.05, all too close)
```

### Step 2: Generate Missing Background Assets
Run Weavy stage generation workflow (see `docs/stage-generation/`) to create:
- `public/assets/backgrounds/{roomId}-far.png`
- `public/assets/backgrounds/{roomId}-mid.png`
- `public/assets/backgrounds/{roomId}-near.png`

All should be **same width** (e.g., 4096px) for seamless parallax.

### Step 3: Verify Tile Themes
Check `src/systems/RoomManager.ts` that each room has a unique `tileTheme`:

```typescript
tileTheme: {
  platform: 'tile-cobblestone',      // Walkable
  spike: 'tile-broken-glass'         // Hazardous
}
```

### Step 4: Add Decorations
Enhance each room with 5-10 props at varying depths (see section 5 for placement guide).

### Step 5: Fine-Tune Atmosphere
For special rooms (entrance, boss lair), add atmosphere bands and ambient VFX:

```typescript
private createAtmosphere(room: RoomDef): void {
  const topBand = this.add.rectangle(
    room.width / 2, room.height * 0.28,
    room.width + 320, 130,
    0x95a9b5, 0.08  // Color, alpha
  );
  topBand.setDepth(-7);
  topBand.setScrollFactor(0.2, 0.2);  // Subtle parallax
}
```

### Step 6: Run Evaluation
```bash
npm run evaluate:stages
```

Review `recordings/stage-eval.json` and `screenshots/stage-eval/` for visual issues.

## Asset Creation Guidelines

### Background Layer Specifications

| Layer | Resolution | Content | Color Range |
|-------|-----------|---------|-------------|
| Far   | 4096x2304 | Sky, horizon, distant shapes | Bright, desaturated |
| Mid   | 4096x2304 | Clouds, mid-ground detail | Medium brightness |
| Near  | 4096x2304 | Foreground, overlap hazards | Dark, saturated |

**Critical:** All three must have **transparent pixels** where they don't contribute, so lower layers show through.

### Tile Set Guidelines

- **Size:** 32px × 32px minimum
- **Consistency:** All tiles in a theme should feel related (color palette, texture style)
- **Contrast:** Spike/hazard tiles should be visually distinct from platform tiles
- **Seamlessness:** Edges should tile smoothly (no obvious repeats in a 4×4 grid)

## Performance Notes

Parallax is cheap (just scrolling the same image layer), but watch:

1. **Background image size** – 4096px wide is fine; don't go above 8192px
2. **Number of decorations** – 10-15 per room is good; avoid 50+
3. **Blend modes** – MULTIPLY and SCREEN are GPU-friendly; avoid custom shaders
4. **Atmosphere bands** – Keep to 2-3 per room; animated bands use tweens (not shaders)

## Troubleshooting: Common Issues & Fixes

### Issue: "Background layers not showing (only tiles visible)"

**Diagnosis:**
```bash
npm run analyze:mesh
```
Look for "corrupted-bg-layer" errors.

**Root causes & fixes:**

1. **Background images not in assets**
   - Check: `public/assets/backgrounds/` should have `{roomId}-far.png`, `{roomId}-mid.png`, `{roomId}-near.png`
   - Fix: Generate missing backgrounds using Weavy stage workflow (see `docs/stage-generation/`)

2. **Images not preloaded in BootScene**
   - File: `src/scenes/BootScene.ts` line 114
   - Should have:
   ```typescript
   for (const roomId of roomIds) {
     for (const layer of layerNames) {
       this.load.image(`bg-${roomId}-${layer}`, `assets/backgrounds/${roomId}-${layer}.png`);
     }
   }
   ```
   - Verify room IDs and layer names match exactly

3. **Tile sprites not getting texture**
   - File: `src/scenes/GameScene.ts` line 303
   - Check: `if (!this.textures.exists(cfg.key)) continue;`
   - This skips missing textures; ensure all are preloaded

4. **Scale or positioning wrong**
   - If background loads but looks stretched/shifted:
   - Scale calculation (line 308): `const scale = viewH / tex.height;`
   - Center position (line 302): `this.add.tileSprite(viewW / 2, viewH / 2, ...)`
   - Verify these match your background image height

### Issue: "Parallax doesn't feel smooth or separated"

**Check 1: Parallax factor spread**
- Run: `npm run analyze:mesh`
- Look for "weak-parallax-spread" errors
- Current entrance: spread=0.46 ✓ (should be 0.4-0.65)
- Current corridor: spread=0.54 ✓ (good)
- Current shaft: spread=0.5 ✓ (good)

**If spread is low (<0.35):**
- File: `src/scenes/GameScene.ts` lines 268-283
- Increase the range. Example:
```typescript
// Bad: only 0.1 spread
{ far: 0.1, mid: 0.15, near: 0.2 }

// Good: 0.55 spread
{ far: 0.05, mid: 0.3, near: 0.6 }
```

**Check 2: Room width limiting parallax effect**
- Run: `npm run analyze:mesh`
- Current rooms: 576-1120px width
- Recommendation: **1500-2000px** for parallax to feel effective
- File: `src/systems/RoomManager.ts` 
- Look for: `createRoom('roomId', COLS, ROWS, ...)`
- COLS should be 46-62 (not 18-35)

### Issue: "Viewport too small to see parallax"

**Diagnosis:**
- Current: 800x480 (too small)
- Recommended: 1024x576 (minimum for parallax showcase)

**Fix:**
- File: `src/scenes/GameScene.ts` (check camera setup)
- Or: `index.html` or `main.ts` (if viewport set at game init)
- Look for:
```typescript
// Bad
width: 800, height: 480

// Good
width: 1024, height: 576
// or even better
width: 1280, height: 720
```

### Issue: "Mid-layer missing or not generated"

**Check:**
```bash
ls public/assets/backgrounds/*-mid.png
```

**Expected:**
All 8 rooms should have a `-mid.png` file:
- entrance-mid.png ✓
- corridor-mid.png ✓
- shaft-mid.png ✓
- cave-mid.png ✓
- upper-mid.png ✓
- boss-mid.png ✓
- secret-mid.png ✓
- final-mid.png ✓

**If missing:**
- File: `scripts/build-style-placeholders.ts`
- Function: `ensureNearLayers()`
- Run: `npm run build:style-placeholders`
- This auto-generates missing mid/near layers from far layers

### Issue: "Tiles look clipped or misaligned with background"

**Check depth ordering:**
- Background depths: -10, -9, -8
- Solid tiles: 0
- Decorations: 1-3
- Player: 5+

If tiles appear behind background:
- File: `src/scenes/GameScene.ts` line 176
- Should be: `this.solidLayer.setDepth(0);`
- Verify background created with negative depths (lines 308-312)

### Issue: "Background jitters when scrolling"

**Common cause:** Scale factor mismatch

**Debug:**
1. Check background image size: `file public/assets/backgrounds/entrance-far.png`
   - Should be ~4096px wide, 2304px tall
2. Check viewport height
3. Calculate scale: `viewportHeight / backgroundHeight`
   - E.g., 480 / 2304 = 0.208

If scale calculation is off, background won't align properly.

**Fix:**
- File: `src/scenes/GameScene.ts` line 308
- Verify: `const scale = viewH / tex.height;` is exact
- Test with console: `console.log(scale, viewH, tex.height)`

## Related Files & Tools

### Source Code
- `src/scenes/GameScene.ts` – Parallax creation, depth ordering, background setup
- `src/scenes/BootScene.ts` – Asset preloading (line 114 for background images)
- `src/systems/RoomManager.ts` – Room definitions, decoration lists, parallax config
- `scripts/build-style-placeholders.ts` – Auto-generates missing mid/near layers

### Evaluation & Analysis Tools
- **`npm run evaluate:stages`** – Runs `automation/evaluate-stages.ts`
  - Checks all 8 rooms for background configuration
  - Captures screenshots with parallax effect
  - Reports which layers are missing
  
- **`npm run analyze:mesh`** – Runs `automation/analyze-visual-mesh.ts`
  - Checks if backgrounds are actually loading (texture data)
  - Tests parallax factor spread and depth ordering
  - Identifies viewport/room size issues
  - Shows specific recommendations for each room

### Documentation
- `docs/stage-generation/` – Weavy workflows for background/tile generation
- `docs/stage-generation/PROMPTS-FAR-LAYERS.md` – Themes for far-layer generation
- `docs/stage-generation/PROMPTS-MID-LAYERS.md` – Themes for mid-layer generation

### Run Evaluation Workflow

1. **Check current state:**
   ```bash
   npm run analyze:mesh
   ```
   Look for "HIGH SEVERITY" issues (corrupted layers, missing assets)

2. **Fix critical issues** (see Troubleshooting section above)

3. **Re-evaluate:**
   ```bash
   npm run evaluate:stages
   npm run analyze:mesh
   ```
   
4. **Review screenshots:**
   - `screenshots/stage-eval/` – Room panorama views
   - `screenshots/` – Any issue-specific shots
   
5. **Tune fine details:**
   - Parallax factors (spread and separation)
   - Room widths and viewport size
   - Decoration placement
   - Atmosphere effects

## Summary

A smooth metroidvania feel comes from:
1. **Three parallax layers** with proper spacing (factor spread 0.4-0.65)
2. **Cohesive background assets** that don't jitter or misalign
3. **Distinct tile themes** that telegraph danger vs safety
4. **Varied decorations** that add visual interest without clutter
5. **Proper depth ordering** ensuring nothing gets hidden accidentally

Start with parallax factors, then background assets, then decorations. Evaluate often with the stage evaluation script to catch visual issues early.
