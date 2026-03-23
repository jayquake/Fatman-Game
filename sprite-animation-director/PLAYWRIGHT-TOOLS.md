# Playwright Evaluation Tools - User Guide

This document explains how to use the Playwright-based automation tools to evaluate and improve your metroidvania stages.

## Overview

The Fatman game includes three evaluation systems:

| Tool | Command | Purpose | Output |
|------|---------|---------|--------|
| **Sprite Validator** | `npm run validate:sprites` | Check animation frame quality | `recordings/sprite-validation/` |
| **Gameplay Evaluator** | `npm run evaluate:gameplay` | Simulate gameplay, check difficulty | `recordings/gameplay-eval.json` |
| **Stage Evaluator** | `npm run evaluate:stages` | Check background/tile configuration | `recordings/stage-eval.json` + screenshots |
| **Visual Mesh Analyzer** | `npm run analyze:mesh` | Detect visual layering issues | `recordings/visual-mesh-analysis.json` |

## Quick Start

### 1. Full Evaluation Suite
```bash
npm run validate:sprites
npm run evaluate:stages  
npm run analyze:mesh
npm run evaluate:gameplay
```

Takes ~10-15 minutes total. Generates detailed reports in `recordings/` and screenshots in `screenshots/`.

### 2. Quick Stage Check
```bash
npm run analyze:mesh
```

30 seconds. Shows if backgrounds are loading and identifies visual issues.

### 3. Focused Gameplay Test
```bash
npm run evaluate:gameplay
```

2-3 minutes. Tests all rooms for combat difficulty and enemy behavior.

## Detailed Tools

### Stage Evaluator (`npm run evaluate:stages`)

**What it does:**
- Loads each of 8 rooms (entrance, corridor, shaft, cave, upper, boss, secret, final)
- Checks if parallax background layers are configured
- Verifies tile themes and decorations
- Takes screenshots showing the room from multiple angles
- Reports parallax factors and layer counts

**Output files:**
- `recordings/stage-eval.json` – Full data report
- `screenshots/stage-eval/stage-{roomId}-0{1-4}.png` – Visual captures

**How to interpret:**
```json
{
  "roomId": "entrance",
  "hasBackgroundLayers": true,     // ✓ Backgrounds are loaded
  "decorations": 11,               // ✓ Good visual richness (5-10 is good)
  "parallaxFactors": {
    "far": 0.06,                   // Too low, should be ~0.08-0.1
    "mid": 0.20,                   // Too low, should be ~0.3
    "near": 0.52                   // Good, around 0.6
  },
  "observations": [
    "Far-to-mid parallax gap is small -- may need stronger mid-layer separation"
  ]
}
```

**Issues to watch:**
- `hasBackgroundLayers: false` → Background images not loading
- `decorations < 3` → Room feels bare
- Parallax spread < 0.4 → Parallax effect too subtle
- Missing observations → Something might not be set up

### Visual Mesh Analyzer (`npm run analyze:mesh`)

**What it does:**
- Deep inspection of why backgrounds might not look good
- Checks if background textures actually have image data
- Tests parallax factor separation (far, mid, near should be distinct)
- Verifies depth ordering (backgrounds behind tiles behind player)
- Checks viewport and room size for parallax effectiveness
- Lists specific recommendations for each room

**Output files:**
- `recordings/visual-mesh-analysis.json` – Detailed analysis with severity levels

**Severity levels:**
- **HIGH** – Visual problems (textures missing, depth wrong, etc.)
- **MEDIUM** – Affects smoothness (weak separation, small gaps)
- **LOW** – Room for improvement (viewport, decorations, atmosphere)

**Example output:**
```
⚠️  HIGH SEVERITY ISSUES FOUND

entrance: corrupted-bg-layer
  Background layer 0 (far) has no texture data
  Fix: Verify the background image files exist and are properly named

entrance: weak-parallax-spread
  Parallax factor spread is 0.46 (< 0.4) -- layers will feel flat
  Increase spread: try { far: 0.05, mid: 0.3, near: 0.65 } (spread 0.6)
```

**Action items when you see this:**
1. HIGH severity → Fix immediately (background setup or assets)
2. MEDIUM severity → Fix before playtesting (affects feel)
3. LOW severity → Nice-to-have improvements

### Gameplay Evaluator (`npm run evaluate:gameplay`)

**What it does:**
- Simulates player engagement in each room
- Tracks HP, enemies, projectiles, mines
- Records positions and events
- Checks if game is too easy/hard
- Detects crashes or errors

**Output files:**
- `recordings/gameplay-eval.json` – Full playthrough data
- `screenshots/gameplay-eval/` – Screenshots at key moments

**Key metrics:**
```json
{
  "samples": [...],              // Tick-by-tick state data
  "observations": [
    "Entrance: Player took damage in easy room",
    "Corridor: Projectiles active 6, enemies alive 4"
  ],
  "gameplayNotes": [
    "High projectile count peak (8) -- spitter fire rate may flood screen",
    "Player died 2 time(s) -- check HP balance"
  ]
}
```

**What to look for:**
- Deaths → Game too hard, or spawn point bad
- Damage in "easy" room → Tuning issue
- Too many projectiles/mines → Enemy spawn rate too high
- "Player alive: false" → Fatal issue to fix

## Typical Workflow

### Scenario 1: "Stages don't mesh together"

```bash
# 1. Quick check
npm run analyze:mesh

# Output shows: "corrupted-bg-layer" errors on all rooms
# → Backgrounds not loading

# 2. Verify assets exist
ls public/assets/backgrounds/*-far.png
ls public/assets/backgrounds/*-mid.png
ls public/assets/backgrounds/*-near.png

# 3. Check preload in BootScene.ts (line 114)
# 4. Rebuild styles to generate missing layers
npm run build:style-placeholders

# 5. Re-check
npm run analyze:mesh
# Should now show: "✓ All visual mesh checks passed!"
```

### Scenario 2: "Parallax feels flat"

```bash
# 1. Run analyzer
npm run analyze:mesh

# Output shows: "small-parallax-spread" (spread < 0.4)
# → Parallax factors too close together

# 2. Edit src/scenes/GameScene.ts line 268
# Change: { far: 0.1, mid: 0.3, near: 0.6 }  (spread 0.5 ✓)
# If still flat, increase spread to 0.6:
# Try: { far: 0.05, mid: 0.3, near: 0.65 }

# 3. Also check room width (should be 1500+px)
# Edit src/systems/RoomManager.ts, increase COLS in createRoom()

# 4. Check viewport (should be 1024x576+)
# Currently 800x480 is small; consider increasing

# 5. Re-test
npm run analyze:mesh
npm run evaluate:stages  # Visual check
```

### Scenario 3: "Player experience feels bad"

```bash
# 1. Check gameplay
npm run evaluate:gameplay

# Output shows: "Player died 3 times in cave room"
# → Difficulty tuning needed

# 2. Check visual comfort (might be visual stress, not difficulty)
npm run analyze:mesh

# Look for:
# - Small viewport → might feel cramped
# - Narrow room → limited visibility
# - Missing atmosphere → feels empty
# - Few decorations → feels boring

# 3. Improve visuals first:
# - Widen rooms (RoomManager.ts)
# - Increase viewport (if possible)
# - Add atmosphere bands (GameScene.ts)
# - Add more decorations (RoomManager.ts)

# 4. If still too hard, tune enemies:
# - Reduce enemy count in room
# - Increase spawn distance from player
# - Lower projectile fire rate

# 5. Re-test
npm run evaluate:gameplay
```

## Performance Tips

### How long do these take?

- `validate:sprites` – 2-3 min (analyzes all animations)
- `evaluate:stages` – 3-4 min (loads each room, takes screenshots)
- `analyze:mesh` – 2-3 min (deep inspection each room)
- `evaluate:gameplay` – 5-7 min (simulates full playthrough with waits)

### Run them in sequence, not parallel

The game server (Vite) can only handle one test at a time. Wait for one to finish before starting another.

### Read output carefully

The console output is the quick summary. For details, open:
- `recordings/stage-eval.json`
- `recordings/visual-mesh-analysis.json`
- `recordings/gameplay-eval.json`

## Interpreting Screenshots

### Stage Eval Screenshots (`stage-eval/`)

Each room gets 4 shots:
1. `stage-{roomId}-01-start.png` – Starting position
2. `stage-{roomId}-02-pan-right.png` – After moving right
3. `stage-{roomId}-03-pan-left.png` – After moving back left
4. `stage-{roomId}-04-jump-view.png` – From a jump

**What to look for:**
- Does background move smoothly with panning?
- Are tiles visible and clear?
- Do layers separate when moving?
- Are decorations visible?
- Does anything look stretched or misaligned?

### Gameplay Eval Screenshots (`gameplay-eval/`)

Shows key gameplay moments:
- Entrance start → corridor mid → projectiles flying
- Shaft with mines → cave hard room → upper engagement
- Final boss room

**What to look for:**
- Is player visible?
- Are enemies spawning?
- Are attacks visible?
- Does game feel responsive?
- Any visual glitches?

## Tweaking Parameters

Common parameters to adjust based on eval results:

### Parallax Factors (src/scenes/GameScene.ts line 268)
```typescript
// Current
{ far: 0.1, mid: 0.3, near: 0.6 }

// Stronger parallax
{ far: 0.05, mid: 0.3, near: 0.65 }

// Subtle parallax
{ far: 0.12, mid: 0.35, near: 0.55 }
```

### Room Dimensions (src/systems/RoomManager.ts)
```typescript
// Narrow room (576px) – parallax can't move much
createRoom('shaft', 18, 15, ...)

// Medium room (1120px) – good parallax range
createRoom('corridor', 35, 15, ...)

// Wide room (1600px) – strong parallax effect
createRoom('wide-room', 50, 15, ...)
```

### Decoration Density (src/systems/RoomManager.ts each room)
```typescript
// Sparse (3-4 props)
decorations: [
  { type: 'prop-streetlamp', ... },
  { type: 'prop-window-glow', ... },
]

// Rich (10-15 props)
decorations: [
  { type: 'prop-streetlamp', ... },
  { type: 'prop-window-glow', ... },
  { type: 'prop-trash-can', ... },
  // ... more props ...
]
```

## When to Run These

### During Development
- After changing parallax factors → `npm run analyze:mesh`
- After adding/removing decorations → `npm run evaluate:stages`
- After tweaking enemy spawns → `npm run evaluate:gameplay`

### Before Major Check-in
- Run full suite: all 4 tools in sequence
- Review each JSON report
- Check screenshot galleries
- Fix any HIGH severity issues

### Before Playtesting with Others
- `npm run evaluate:gameplay` → Make sure no crashes
- `npm run analyze:mesh` → Make sure visuals are good
- `npm run evaluate:stages` → Visual showcase

## Troubleshooting the Tools

### "Game won't launch" / "Timeout waiting for __FATMAN_GAME"

**Check:**
1. Is dev server running? Run `npm run dev` in another terminal
2. Does `http://localhost:5173` load in browser?
3. Are there TypeScript errors? Run `npm run build`

**Fix:**
```bash
# Terminal 1
npm run dev

# Terminal 2 (wait for "VITE v..." message)
npm run evaluate:stages
```

### "Screenshots are blank"

**Cause:** Game loaded but not rendered yet
**Fix:** Add more wait time in the eval script (already set to 1500ms per room, should be enough)

### "analyze:mesh shows all rooms with HIGH errors"

**If it's "corrupted-bg-layer":**
- Backgrounds not loading
- Check BootScene.ts preload function (line 114)
- Verify image files exist: `ls public/assets/backgrounds/`

**If it's "small-parallax-spread":**
- Expected, means weak parallax
- Increase spread by editing GameScene.ts line 268

### "JSON files are empty or have `[OBJECT OBJECT]`"

**Cause:** Evaluate script finished but game crashed
**Fix:**
1. Check browser console for errors
2. Run with `npm run dev` running in background
3. Increase timeout values in the eval scripts

## Summary

Use these tools frequently during development:

1. **Quick check (30 sec):** `npm run analyze:mesh`
2. **Medium check (5 min):** `npm run evaluate:stages` + `npm run analyze:mesh`
3. **Full check (15 min):** All 4 tools in sequence
4. **Before release:** Full check + manual playtesting

The goal is to catch visual and gameplay issues early, before they become player-frustrating problems.
