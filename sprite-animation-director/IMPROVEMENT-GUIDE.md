# Complete Metroidvania Visual Improvement Guide

This guide walks you through systematically improving how your stages look and feel, using the Playwright evaluation tools and SKILL.md documentation.

## Problem Statement

**Current issues (as of March 14, 2026):**
- Stages feel "oddly layered" – backgrounds not properly loaded
- Tiles aren't well-cut – viewport too small and rooms too narrow
- Visual doesn't feel like smooth metroidvania – missing parallax effect
- Things don't mesh together – no cohesive visual progression

**Root causes identified by `npm run analyze:mesh`:**
1. Background texture assets not loading (HIGH severity)
2. Room widths 576-1120px (should be 1500-2000px) (LOW severity)
3. Viewport 800x480 (should be 1024x576+) (LOW severity)
4. Some rooms missing atmosphere effects (LOW severity)
5. Parallax factor spread could be larger (fine-tune level)

## Solution: 4-Step Improvement Plan

### Step 1: Fix Background Loading (30 minutes)

**Goal:** Get all background layers actually rendering in the game.

**Diagnosis:**
```bash
npm run analyze:mesh
```

Look for "corrupted-bg-layer" errors.

**Check 1: Assets exist**
```bash
ls -la public/assets/backgrounds/
# Should show:
# entrance-far.png, entrance-mid.png, entrance-near.png
# corridor-far.png, corridor-mid.png, corridor-near.png
# ... etc for all 8 rooms
```

If missing any:
```bash
npm run build:style-placeholders
# Generates missing mid/near layers from far layers
```

**Check 2: Preload is correct**

File: `src/scenes/BootScene.ts` line 114

Should have:
```typescript
const roomIds = ['entrance', 'corridor', 'shaft', 'cave', 'upper', 'boss', 'secret', 'final'];
const layerNames = ['far', 'mid', 'near'] as const;
for (const roomId of roomIds) {
  for (const layer of layerNames) {
    this.load.image(`bg-${roomId}-${layer}`, `assets/backgrounds/${roomId}-${layer}.png`);
  }
}
```

Verify:
- Room IDs match exactly (all lowercase)
- Layer names are 'far', 'mid', 'near' (lowercase)
- Path is correct: `assets/backgrounds/`

**Check 3: Verify load succeeded**

File: `src/scenes/GameScene.ts` line 301-304

Debug code (temporary):
```typescript
for (const cfg of layerConfig) {
  const exists = this.textures.exists(cfg.key);
  console.log(`Checking ${cfg.key}: ${exists ? '✓' : '✗'}`);
  if (!exists) continue;
  // ... rest of code
}
```

Run game with dev console open. Check if all backgrounds show `✓`.

**Verify fix:**
```bash
npm run analyze:mesh
# Should no longer show "corrupted-bg-layer" errors
```

### Step 2: Widen Rooms for Parallax Effect (20 minutes)

**Goal:** Give parallax layers room to scroll. Currently rooms are 576-1120px wide; need 1500-2000px.

**File:** `src/systems/RoomManager.ts`

Look for each room's `createRoom()` call:
```typescript
// Current (too narrow)
const entrance = createRoom('entrance', 30, 15, ...);
// 30 cols * 32px = 960px wide (too narrow)

// Better
const entrance = createRoom('entrance', 50, 15, ...);
// 50 cols * 32px = 1600px wide (good for parallax)
```

**Recommended widths by room difficulty:**

| Room | Difficulty | Current | Target | Columns |
|------|-----------|---------|--------|---------|
| entrance | Easy | 960px | 1600px | 50 |
| corridor | Medium | 1120px | 1800px | 56 |
| shaft | Vertical | 576px | 1400px | 44 |
| cave | Hard | 960px | 1600px | 50 |
| upper | Medium | 800px | 1500px | 47 |
| boss | Hard | 800px | 1600px | 50 |
| secret | Secret | 640px | 1500px | 47 |
| final | Hardest | 704px | 1600px | 50 |

**Implementation:**
For each room, change the second parameter in `createRoom()`:
```typescript
// Entrance
const entrance = createRoom('entrance', 50, 15, (g) => {
  // ... room layout code ...
}, {
  // ... rest of config ...
});

// Corridor
const corridor = createRoom('corridor', 56, 15, (g) => {
  // ... room layout code ...
}, {
  // ... rest of config ...
});

// etc.
```

**Important:** When you change columns (width), your `addPlatform()` calls might go out of bounds. Example:
```typescript
// Old (30 cols wide)
addPlatform(g, 12, 5, 10);      // ✓ OK (within 0-29)

// New (50 cols wide) - same code still works
addPlatform(g, 12, 5, 10);      // ✓ OK (within 0-49)

// But you can now use more space
addPlatform(g, 12, 35, 48);     // ✓ OK (new space in room)
```

**After widening:** Update platforms to use the new space (optional but recommended for better level design).

**Verify fix:**
```bash
npm run analyze:mesh
# Should no longer show "narrow-room" warnings
```

### Step 3: Increase Viewport (15 minutes)

**Goal:** Make viewport bigger so parallax effect is more visible. Currently 800x480; target 1024x576+.

**File:** Find where game is initialized.

Most likely locations:
- `src/main.ts` – If game config here
- `index.html` – If canvas size specified
- `vite.config.ts` – If game init config

**Search for:**
```typescript
width: 800, height: 480
```

**Change to:**
```typescript
width: 1024, height: 576
```

**Better yet:**
```typescript
width: 1280, height: 720
```

**Update camera bounds:**
If you increase viewport, might also need to increase camera bounds. File: `src/scenes/GameScene.ts` line 94-95

```typescript
this.cameras.main.setBounds(0, 0, room.width, room.height);
```

This should be fine as-is; camera will scroll to show viewport within room.

**Verify fix:**
```bash
npm run analyze:mesh
# Should no longer show "small-viewport" warnings
```

### Step 4: Fine-Tune Parallax Factors (15 minutes)

**Goal:** Optimize parallax spread for each room. Should feel smooth, not flat, not dizzying.

**File:** `src/scenes/GameScene.ts` lines 268-283

Current config:
```typescript
const roomFactors =
  room.id === 'entrance'
    ? { far: 0.08, mid: 0.26, near: 0.62 }
    : room.id === 'corridor'
      ? { far: 0.08, mid: 0.26, near: 0.62 }
      : { far: 0.1, mid: 0.3, near: 0.6 };
```

**Analysis of current factors:**

| Room | Far | Mid | Near | Spread | Status |
|------|-----|-----|------|--------|--------|
| entrance | 0.08 | 0.26 | 0.62 | 0.54 | ✓ Good |
| corridor | 0.08 | 0.26 | 0.62 | 0.54 | ✓ Good |
| others | 0.10 | 0.30 | 0.60 | 0.50 | ✓ Good |

All are in the 0.4-0.65 range, which is good. But we can optimize further.

**Recommended adjustments:**

For **entrance** (easiest room, should be most immersive):
```typescript
{ far: 0.06, mid: 0.28, near: 0.65 }  // Spread 0.59 (stronger)
```

For **corridor** (atmospheric, fog effect):
```typescript
{ far: 0.08, mid: 0.26, near: 0.62 }  // Keep current (0.54 is good)
```

For **shaft** (vertical, faster scrolling):
```typescript
{ far: 0.08, mid: 0.28, near: 0.65 }  // Stronger separation
```

For **cave** (dark, mysterious):
```typescript
{ far: 0.07, mid: 0.25, near: 0.60 }  // Subtle, moody
```

For **upper** (bright, fast):
```typescript
{ far: 0.08, mid: 0.32, near: 0.65 }  // Stronger to match pace
```

For **boss** & **secret** & **final** (intense):
```typescript
{ far: 0.06, mid: 0.30, near: 0.68 }  // Maximum spread
```

**Implementation:**
```typescript
const roomFactors =
  room.id === 'entrance'
    ? { far: 0.06, mid: 0.28, near: 0.65 }
    : room.id === 'corridor'
      ? { far: 0.08, mid: 0.26, near: 0.62 }
      : room.id === 'shaft'
        ? { far: 0.08, mid: 0.28, near: 0.65 }
        : room.id === 'cave'
          ? { far: 0.07, mid: 0.25, near: 0.60 }
          : room.id === 'upper'
            ? { far: 0.08, mid: 0.32, near: 0.65 }
            : { far: 0.06, mid: 0.30, near: 0.68 };  // boss, secret, final
```

**Verify spread:**
```bash
npm run analyze:mesh
# Check "Parallax factors:" for each room
# All should show spread >= 0.5
```

### Bonus Step 5: Optimize Tile Cutting (optional, 30 minutes)

**Goal:** Ensure tiles are cut neatly and display well.

**Current tile themes:**
```typescript
entrance: { platform: 'tile-cobblestone', spike: 'tile-broken-glass' }
corridor: { platform: 'tile-brick-wall', spike: 'tile-broken-glass' }
shaft: { platform: 'tile-peeling-wallpaper', spike: 'tile-broken-glass' }
cave: { platform: 'tile-brick-wall', spike: 'tile-broken-glass' }
upper: { platform: 'tile-art-deco-platform', spike: 'tile-broken-glass' }
boss: { platform: 'tile-wood-floor', spike: 'tile-broken-glass' }
secret: { platform: 'tile-wood-floor', spike: 'tile-broken-glass' }
final: { platform: 'tile-art-deco-platform', spike: 'tile-broken-glass' }
```

These are good, but can be varied more:

**Suggestions:**
```typescript
secret:     { platform: 'tile-cracked-plaster', spike: 'tile-broken-glass' }   // More eerie
boss:       { platform: 'tile-wood-floor', spike: 'tile-peeling-wallpaper' }  // More threatening
final:      { platform: 'tile-art-deco-platform', spike: 'tile-brick-wall' }  // Climactic
```

**Regenerate tilesets if needed:**
```bash
npm run build:sprites  # Regenerates tileset.png
```

## Quick Checklist

```bash
# Step 1: Fix backgrounds
npm run build:style-placeholders
npm run analyze:mesh  # Should show no "corrupted-bg-layer"

# Step 2: Widen rooms
# Edit: src/systems/RoomManager.ts
# Change each createRoom() to wider column count

# Step 3: Increase viewport
# Edit: src/main.ts (or wherever game is initialized)
# Change: width: 800, height: 480 → width: 1024, height: 576

# Step 4: Fine-tune parallax
# Edit: src/scenes/GameScene.ts line 268-283
# Use recommended factors from Step 4 above

# Step 5 (optional): Vary tile themes
# Edit: src/systems/RoomManager.ts
# Adjust tileTheme for each room

# Final check
npm run analyze:mesh      # No HIGH severity issues
npm run evaluate:stages   # Visual screenshots look good
npm run evaluate:gameplay # Game is playable and fun
```

## Expected Results

**Before:**
- Backgrounds invisible (only see tiles)
- Rooms feel cramped (narrow width)
- Parallax barely noticeable (if visible at all)
- Visual feel is disconnected, "flat"

**After:**
- Backgrounds render smoothly with parallax
- Rooms feel spacious, exploration-friendly
- Parallax creates clear depth separation
- Visual feel is cohesive, "metroidvania-like"

## Testing Your Changes

### Test 1: Visual Smoothness
```bash
npm run evaluate:stages
# Open: screenshots/stage-eval/
# Look for:
#  ✓ Backgrounds visible and moving with parallax
#  ✓ Tiles clear and well-separated from background
#  ✓ No stretching or misalignment
#  ✓ Decorations visible at correct depths
```

### Test 2: Gameplay Feel
```bash
npm run evaluate:gameplay
# Open: recordings/gameplay-eval.json
# Look for:
#  ✓ No crashes or errors
#  ✓ Player can move and jump
#  ✓ Enemies spawn and engage
#  ✓ HP doesn't drop unexpectedly
```

### Test 3: Manual Playtesting
```bash
npm run dev
# Open browser, play through each room
# Feel for:
#  ✓ Smooth scrolling (no jitter)
#  ✓ Good parallax separation
#  ✓ Comfortable viewport
#  ✓ Balanced difficulty
```

## Troubleshooting

See `SKILL.md` "Troubleshooting" section for detailed fixes, or `PLAYWRIGHT-TOOLS.md` for tool-specific issues.

## Summary

Following this guide will:
1. **Get backgrounds visible** (fix HIGH severity issues)
2. **Widen rooms** for parallax to be effective
3. **Increase viewport** for better visual presentation
4. **Optimize parallax factors** for smooth depth effect
5. **Refine tile themes** for visual cohesion

Result: A genuine metroidvania feel with smooth, layered visuals that mesh together.

Estimated time: **1-2 hours total**
