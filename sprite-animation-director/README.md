# Sprite Animation Director - Metroidvania Development Resources

This directory contains comprehensive documentation for improving sprite animations, stage visuals, and overall metroidvania feel of the Fatman game.

## 📚 Documentation Files

### Core Skills & Concepts
- **[SKILL.md](SKILL.md)** – Master guide for metroidvania stage/background layering
  - Parallax depth system (3-layer explained)
  - Tile themes and visual cohesion
  - Depth ordering and asset management
  - Comprehensive troubleshooting section
  - **Start here if:** Backgrounds look wrong, parallax doesn't work, tiles aren't cut well

### Implementation Guides
- **[IMPROVEMENT-GUIDE.md](IMPROVEMENT-GUIDE.md)** – Step-by-step 4-step plan to fix visual issues
  - Fix background loading
  - Widen rooms for parallax
  - Increase viewport
  - Fine-tune parallax factors
  - **Start here if:** You want a clear action plan with specific numbers/code

- **[PLAYWRIGHT-TOOLS.md](PLAYWRIGHT-TOOLS.md)** – How to use the evaluation automation tools
  - Overview of all 4 evaluation systems
  - How to run each tool
  - How to interpret results
  - Typical development workflows
  - **Start here if:** You want to evaluate your changes or debug issues

## 🎮 Evaluation Tools

Run these commands to evaluate your game:

```bash
# Quick visual check (30 seconds)
npm run analyze:mesh

# Full stage evaluation (4 minutes)
npm run evaluate:stages

# Gameplay testing (7 minutes)
npm run evaluate:gameplay

# Sprite animation validation (3 minutes)
npm run validate:sprites
```

**Output locations:**
- Reports: `recordings/`
- Screenshots: `screenshots/`
- Analysis: `recordings/*.json`

## 🔍 Current Status

As of March 14, 2026:

| Area | Status | Issues |
|------|--------|--------|
| Backgrounds | Configured | Not loading in game (HIGH) |
| Rooms | Too narrow | 576-1120px (should be 1500-2000px) |
| Viewport | Too small | 800x480 (should be 1024x576+) |
| Parallax | Configured | Weak effect (need to widen rooms first) |
| Tiles | Good | Could use more variety |
| Decorations | Good | 8 per room on average ✓ |

**To fix:** See [IMPROVEMENT-GUIDE.md](IMPROVEMENT-GUIDE.md) for the 4-step plan.

## 📋 Typical Development Workflow

### Before Making Changes
```bash
npm run analyze:mesh  # Baseline report
npm run evaluate:stages  # Baseline screenshots
```

### Make Your Changes
Edit files like:
- `src/scenes/GameScene.ts` – Parallax factors
- `src/systems/RoomManager.ts` – Room sizes, decorations
- `src/scenes/BootScene.ts` – Asset preloading

### Verify Changes
```bash
npm run analyze:mesh     # Did it improve?
npm run evaluate:stages  # How does it look?
npm run evaluate:gameplay # Does it still play well?
```

### Deploy When Ready
- All HIGH severity issues fixed
- MEDIUM issues addressed
- Playtesting feedback incorporated

## 🎯 Quick Reference

### Parallax Factors (for good depth)
- **Spread:** 0.4-0.65 (bigger = stronger effect)
- **Far layer:** 0.05-0.10 (moves slowest)
- **Mid layer:** 0.25-0.35 (moves medium)
- **Near layer:** 0.55-0.70 (moves fastest)

Example good spread: `{ far: 0.06, mid: 0.30, near: 0.65 }` (spread 0.59)

### Room Dimensions
- **Width:** 1500-2000px (currently 576-1120px)
- **Formula:** `columns * 32px = width`
- **Example:** 50 columns = 1600px ✓

### Viewport
- **Minimum:** 1024x576 (currently 800x480)
- **Better:** 1280x720
- **Best:** Match player's screen aspect ratio

### Tile Themes
Each room gets platform + spike tiles:
```typescript
tileTheme: {
  platform: 'tile-cobblestone',      // Pick one per room
  spike: 'tile-broken-glass'         // Hazard color
}
```

### Background Layers
Each room needs 3 images:
```
public/assets/backgrounds/
  {roomId}-far.png     (sky, 4096x2304px)
  {roomId}-mid.png     (clouds, 4096x2304px)
  {roomId}-near.png    (foreground, 4096x2304px)
```

## 📂 File Organization

```
sprite-animation-director/
  SKILL.md                    ← Core concepts & troubleshooting
  IMPROVEMENT-GUIDE.md        ← Step-by-step improvement plan
  PLAYWRIGHT-TOOLS.md         ← Automation tool guide
  README.md                   ← This file
```

Related but in other directories:
- `src/scenes/GameScene.ts` – Parallax creation
- `src/scenes/BootScene.ts` – Asset preloading
- `src/systems/RoomManager.ts` – Room definitions
- `docs/stage-generation/` – Background generation workflows
- `automation/evaluate-stages.ts` – Stage evaluation script
- `automation/analyze-visual-mesh.ts` – Visual analysis script

## 🚀 Getting Started

**If you have 5 minutes:**
```bash
npm run analyze:mesh
# Read the output for high-severity issues
```

**If you have 30 minutes:**
1. Read [IMPROVEMENT-GUIDE.md](IMPROVEMENT-GUIDE.md) (Section: Problem Statement + Step 1)
2. Fix background loading (if needed)
3. Run `npm run analyze:mesh` again

**If you have 2 hours:**
1. Read [IMPROVEMENT-GUIDE.md](IMPROVEMENT-GUIDE.md) (full)
2. Follow all 4 steps
3. Test with `npm run evaluate:stages`

**If you have unlimited time:**
1. Read [SKILL.md](SKILL.md) for deep understanding
2. Read [PLAYWRIGHT-TOOLS.md](PLAYWRIGHT-TOOLS.md) for automation
3. Read [IMPROVEMENT-GUIDE.md](IMPROVEMENT-GUIDE.md) for implementation
4. Execute improvements
5. Iterate based on feedback

## 🎬 Video of What Should Happen

When working correctly, you should see:

1. **Parallax effect** – Background moves slower than player movement
   - Pan left/right: background glides smoothly
   - Jump: background stays mostly in place while you float
   - Different layers move at different speeds

2. **Depth separation** – Three distinct layers feel layered
   - Far (sky) – barely moves
   - Mid (clouds) – moves some
   - Near (foreground) – moves with you
   - Tiles – crisp and clear

3. **No visual issues** – Smooth rendering
   - No jitter or stuttering
   - No stretching or misalignment
   - All decorations visible
   - Tiles don't overlap backgrounds

## ❓ FAQ

**Q: Why do I see "corrupted-bg-layer" errors?**
A: Your background images aren't loading into the game engine. See SKILL.md "Troubleshooting: Background layers not showing".

**Q: Why doesn't parallax feel smooth?**
A: Either (1) rooms too narrow, (2) viewport too small, or (3) parallax factors too close together. See IMPROVEMENT-GUIDE.md Step 2-4.

**Q: How often should I run these evaluation tools?**
A: After each significant change. At minimum before playtesting. See PLAYWRIGHT-TOOLS.md "When to Run These".

**Q: Can I customize parallax factors per room?**
A: Yes! See IMPROVEMENT-GUIDE.md Step 4 for room-specific recommendations.

**Q: Do I need to regenerate all background assets?**
A: No, they already exist in `public/assets/backgrounds/`. The issue is loading them correctly.

## 📞 Support

If stuck:
1. Check relevant troubleshooting section in SKILL.md
2. Run `npm run analyze:mesh` and read error messages
3. Check PLAYWRIGHT-TOOLS.md for tool-specific help
4. Review error messages in browser console (F12)

## Summary

This directory provides everything needed to understand and improve metroidvania visual layering:

- **SKILL.md** = Understanding (why things work the way they do)
- **IMPROVEMENT-GUIDE.md** = Action (step-by-step what to do)
- **PLAYWRIGHT-TOOLS.md** = Evaluation (how to measure if it worked)

Use these together to create a smooth, visually cohesive metroidvania experience.
