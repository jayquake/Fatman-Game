# Metroidvania Visual Improvement - Quick Reference Cheat Sheet

## 🎯 Quick Diagnosis (1 minute)

```bash
npm run analyze:mesh
```

**Read the output for:**
- ✓ No errors = Good!
- ✗ "corrupted-bg-layer" = Backgrounds not loading
- ✗ "weak-parallax-spread" = Parallax factors too close
- ✗ "small-viewport" = Viewport too small (< 1024x576)
- ✗ "narrow-room" = Room too narrow (< 1500px)

## 📋 The 4-Step Fix

| Step | What | File | Target | Time |
|------|------|------|--------|------|
| 1 | Background loading | `BootScene.ts` + assets | Preload all 3 layers | 30 min |
| 2 | Widen rooms | `RoomManager.ts` | 50-56 columns | 20 min |
| 3 | Viewport size | Game init | 1024x576+ | 15 min |
| 4 | Parallax factors | `GameScene.ts` line 268 | Spread 0.5-0.6 | 15 min |

## 🔧 Step 1: Fix Backgrounds

**Problem:** All rooms show "corrupted-bg-layer" errors

**Check 1: Assets exist**
```bash
ls public/assets/backgrounds/*-far.png
ls public/assets/backgrounds/*-mid.png
ls public/assets/backgrounds/*-near.png
# Should list 8 each (entrance, corridor, shaft, cave, upper, boss, secret, final)
```

**If missing:** Generate them
```bash
npm run build:style-placeholders
```

**Check 2: Preloading is correct**

File: `src/scenes/BootScene.ts` line 114

```typescript
const roomIds = ['entrance', 'corridor', 'shaft', 'cave', 'upper', 'boss', 'secret', 'final'];
const layerNames = ['far', 'mid', 'near'] as const;
for (const roomId of roomIds) {
  for (const layer of layerNames) {
    this.load.image(`bg-${roomId}-${layer}`, `assets/backgrounds/${roomId}-${layer}.png`);
  }
}
```

✓ Room IDs match exactly
✓ Layer names are lowercase
✓ Path is correct

**Verify:** Run `npm run analyze:mesh` → Should have no "corrupted-bg-layer"

## 🏠 Step 2: Widen Rooms

**Problem:** Rooms 576-1120px (parallax needs 1500-2000px)

**File:** `src/systems/RoomManager.ts`

**Current:**
```typescript
const entrance = createRoom('entrance', 30, 15, ...);
// 30 columns × 32px = 960px ✗ too narrow
```

**Change to:**
```typescript
const entrance = createRoom('entrance', 50, 15, ...);
// 50 columns × 32px = 1600px ✓ good
```

**For all rooms:**
```
entrance:   30 cols → 50 cols (960px → 1600px)
corridor:   35 cols → 56 cols (1120px → 1792px)
shaft:      18 cols → 44 cols (576px → 1408px)
cave:       30 cols → 50 cols (960px → 1600px)
upper:      25 cols → 47 cols (800px → 1504px)
boss:       25 cols → 50 cols (800px → 1600px)
secret:     20 cols → 47 cols (640px → 1504px)
final:      22 cols → 50 cols (704px → 1600px)
```

**Verify:** Run `npm run analyze:mesh` → Should have no "narrow-room"

## 📺 Step 3: Increase Viewport

**Problem:** 800x480 is too small; parallax barely visible

**Find and change:**
```typescript
// OLD
width: 800,
height: 480,

// NEW (minimum)
width: 1024,
height: 576,

// NEW (better)
width: 1280,
height: 720,
```

Most likely locations:
- `src/main.ts`
- `index.html` (canvas attributes)
- `vite.config.ts` (game config)

**Verify:** Run `npm run analyze:mesh` → Should have no "small-viewport"

## 🎬 Step 4: Parallax Factors

**Problem:** Parallax feels flat or weak

**File:** `src/scenes/GameScene.ts` line 268-283

**Current vs. Recommended:**

```typescript
// CURRENT (OK but could be better)
const roomFactors =
  room.id === 'entrance'
    ? { far: 0.08, mid: 0.26, near: 0.62 }   // spread 0.54
    : room.id === 'corridor'
      ? { far: 0.08, mid: 0.26, near: 0.62 } // spread 0.54
      : { far: 0.1, mid: 0.3, near: 0.6 };   // spread 0.50

// RECOMMENDED (stronger effect)
const roomFactors =
  room.id === 'entrance'
    ? { far: 0.06, mid: 0.28, near: 0.65 }   // spread 0.59
    : room.id === 'corridor'
      ? { far: 0.08, mid: 0.26, near: 0.62 } // spread 0.54
      : room.id === 'shaft'
        ? { far: 0.08, mid: 0.28, near: 0.65 } // spread 0.57
        : room.id === 'cave'
          ? { far: 0.07, mid: 0.25, near: 0.60 } // spread 0.53
          : room.id === 'upper'
            ? { far: 0.08, mid: 0.32, near: 0.65 } // spread 0.57
            : { far: 0.06, mid: 0.30, near: 0.68 }; // spread 0.62 (boss/secret/final)
```

**Key rule:** Spread = near - far
- ✓ 0.4-0.65 range is good
- < 0.4 = too flat
- > 0.65 = too dizzying

**Verify:** Run `npm run analyze:mesh` → Check "Parallax factors:" all have spread >= 0.5

## ✅ After Each Step

```bash
npm run analyze:mesh
# Check: HIGH severity issues fixed?

npm run evaluate:stages
# Check: screenshots/stage-eval/ look good?
# Backgrounds visible? Parallax smooth? Decorations clear?

npm run evaluate:gameplay
# Check: Can play without crashing?
```

## 🎮 Final Testing

```bash
npm run dev
# Open in browser
# Play through a room
# Feel for:
#  ✓ Smooth scrolling
#  ✓ Visible parallax effect
#  ✓ Clear tiles
#  ✓ Proper depth separation
```

## 🚨 Common Mistakes

| Mistake | Symptom | Fix |
|---------|---------|-----|
| Wrong room IDs in BootScene | "corrupted-bg-layer" | Use exact room names: 'entrance', 'corridor', etc. |
| Forgot to save BootScene | No background change | Save file after editing |
| Rooms still too narrow | Parallax effect weak | Increase columns to 50+, not 30-35 |
| Viewport same size | Still can't see parallax | Check where width/height is set |
| Parallax factors not changed | Still feels flat | Edit all room branches, not just one |
| Assets don't exist | "corrupted-bg-layer" | Run `npm run build:style-placeholders` |

## 📊 Expected Progress

**Before any changes:**
```
analyze:mesh output:
  HIGH: 24 "corrupted-bg-layer" errors (backgrounds not loading)
  LOW: 22 errors (room size, viewport, atmosphere)
```

**After Step 1 (Fix backgrounds):**
```
analyze:mesh output:
  HIGH: 0 ✓
  LOW: 16 errors (room size, viewport still need fixing)
```

**After Steps 2-3 (Widen rooms + viewport):**
```
analyze:mesh output:
  HIGH: 0 ✓
  LOW: 0-4 errors (just atmosphere suggestions)
```

**After Step 4 (Parallax factors):**
```
analyze:mesh output:
  ✓ All checks passed!
```

## 📈 Measuring Success

**Run these and compare:**

```bash
# Before improvements
npm run analyze:mesh > before.txt
npm run evaluate:stages

# Make improvements (Steps 1-4)

# After improvements
npm run analyze:mesh > after.txt
npm run evaluate:stages
```

**Look for:**
1. HIGH severity issues → 24 down to 0 ✓
2. Screenshots → Backgrounds visible and moving ✓
3. Gameplay feel → Parallax depth noticeable ✓
4. No crashes or errors ✓

## ⏱️ Time Estimate

- **Step 1** (backgrounds): 30 minutes
- **Step 2** (rooms): 20 minutes
- **Step 3** (viewport): 15 minutes  
- **Step 4** (parallax): 15 minutes
- **Testing**: 20 minutes

**Total: ~100 minutes (1.5 hours)**

## 🎯 End Goal

A metroidvania that:
- ✓ Has visible, smooth parallax backgrounds
- ✓ Rooms feel spacious, not cramped
- ✓ Visual depth is clear (layers separate)
- ✓ Everything meshes together visually
- ✓ Plays smooth and feels polished

## 📚 Need More Details?

- `SKILL.md` – Deep dive into parallax theory
- `IMPROVEMENT-GUIDE.md` – Detailed step-by-step guide
- `PLAYWRIGHT-TOOLS.md` – How to use evaluation tools
