import * as fs from 'fs';
import * as path from 'path';
import { launchGame } from './launch';
import { FatmanController } from './controller';
import type { Page } from 'playwright';

interface StageAnalysis {
  roomId: string;
  bgColor: string;
  hasBackgroundLayers: boolean;
  backgroundAssets: {
    far: string | null;
    mid: string | null;
    near: string | null;
  };
  tileTheme: {
    platform: string | null;
    spike: string | null;
  };
  decorations: number;
  parallaxFactors?: {
    far: number;
    mid: number;
    near: number;
  };
  issues: string[];
  observations: string[];
}

async function analyzeStage(page: Page, roomId: string): Promise<StageAnalysis | null> {
  return page.evaluate((rid: string) => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene?.currentRoom) return null;

    const room = scene.currentRoom;
    const issues: string[] = [];
    const observations: string[] = [];

    // Check background color
    const bgColor = scene.cameras.main.backgroundColor
      ? `#${scene.cameras.main.backgroundColor.toString(16).toUpperCase().padStart(8, '0')}`
      : 'not set';

    // Check for parallax layers
    const hasBackgroundLayers = (scene.parallaxLayers?.length ?? 0) > 0;
    if (!hasBackgroundLayers) {
      issues.push('No parallax background layers detected');
    }

    // Get background assets from room config
    const bgLayers = room.bgLayers || {};
    const backgroundAssets = {
      far: bgLayers.far || null,
      mid: bgLayers.mid || null,
      near: bgLayers.near || null,
    };

    // Check if all layers exist
    const missingLayers = Object.entries(backgroundAssets)
      .filter(([, v]) => v === null)
      .map(([k]) => k);
    if (missingLayers.length > 0) {
      issues.push(`Missing background layer(s): ${missingLayers.join(', ')}`);
    }

    // Get tile theme
    const tileTheme = room.tileTheme || {};
    const tileThemeAssets = {
      platform: tileTheme.platform || null,
      spike: tileTheme.spike || null,
    };

    // Count decorations
    const decorationCount = (room.decorations?.length ?? 0);
    if (decorationCount === 0) {
      issues.push('No decorations placed in room');
    }

    // Check parallax factors if available
    const parallaxFactors = scene.parallaxFactors ? {
      far: scene.parallaxFactors[0] ?? 0.1,
      mid: scene.parallaxFactors[1] ?? 0.3,
      near: scene.parallaxFactors[2] ?? 0.6,
    } : undefined;

    // Analyze visual layering
    if (hasBackgroundLayers && parallaxFactors) {
      const factorRange = parallaxFactors.near - parallaxFactors.far;
      if (factorRange < 0.4) {
        issues.push('Parallax factor range is too small (< 0.4) -- layers may not feel sufficiently separated');
      }
      if (parallaxFactors.mid - parallaxFactors.far < 0.15) {
        observations.push('Far-to-mid parallax gap is small -- may need stronger mid-layer separation');
      }
      if (parallaxFactors.near - parallaxFactors.mid < 0.25) {
        observations.push('Mid-to-near parallax gap is small -- may need stronger near-layer contrast');
      }
    }

    // Check tile layer visibility
    const solidLayer = scene.solidLayer;
    if (solidLayer) {
      const tileCount = solidLayer.layer?.data?.flat?.().filter((t: any) => t?.index > 0)?.length ?? 0;
      if (tileCount === 0) {
        issues.push('No tiles visible in solid layer');
      } else {
        observations.push(`Solid layer has ${tileCount} tiles`);
      }
    }

    // Depth checking - ensure background is behind everything
    const bgDepths = (scene.parallaxLayers || []).map((l: any) => l.depth);
    const tileDepth = solidLayer?.depth ?? 999;
    const hasProperDepthOrdering = bgDepths.every((d: number) => d < tileDepth);
    if (!hasProperDepthOrdering) {
      issues.push('Depth ordering issue: tiles may be rendering behind background');
    }

    // Check for atmosphere effects
    const hasAtmosphere = (scene.atmosphereBands?.length ?? 0) > 0;
    observations.push(`Atmosphere bands: ${hasAtmosphere ? 'yes' : 'no'}`);

    // Check for ambient VFX
    const hasAmbientVfx = (scene.ambientEmitters?.length ?? 0) > 0;
    observations.push(`Ambient VFX: ${hasAmbientVfx ? 'yes' : 'no'}`);

    return {
      roomId: rid,
      bgColor,
      hasBackgroundLayers,
      backgroundAssets,
      tileTheme: tileThemeAssets,
      decorations: decorationCount,
      parallaxFactors,
      issues,
      observations,
    };
  }, roomId);
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function teleportAndAnalyze(
  page: Page,
  ctrl: FatmanController,
  roomId: string,
  x: number = 100,
  y: number = 100,
): Promise<StageAnalysis | null> {
  await page.evaluate(({ r, px, py }: { r: string; px: number; py: number }) => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene) return;
    const room = scene.rooms.find((rm: any) => rm.id === r);
    if (!room) return;
    scene.loadRoom(room, px, py);
  }, { r: roomId, px: x, py: y });

  await ctrl.wait(1500);
  const analysis = await analyzeStage(page, roomId);
  return analysis;
}

async function run(): Promise<void> {
  const { page, browser } = await launchGame();
  const ctrl = new FatmanController(page);

  await page.evaluate(() => localStorage.removeItem('fatman-save'));
  await page.reload();
  await page.waitForFunction(() => Boolean((window as any).__FATMAN_GAME), null, { timeout: 10000 });
  await ctrl.wait(1000);
  await ctrl.pressEnter();
  await ctrl.wait(1200);
  await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    if (!game?.scene?.isActive('GameScene')) game?.scene?.start('GameScene');
  });
  await ctrl.wait(900);

  const shotsDir = path.join('screenshots', 'stage-eval');
  fs.mkdirSync(shotsDir, { recursive: true });

  console.log('\n=== STAGE & BACKGROUND EVALUATION ===\n');

  const stageAnalyses: StageAnalysis[] = [];
  const roomIds = ['entrance', 'corridor', 'shaft', 'cave', 'upper', 'boss', 'secret', 'final'];

  for (const roomId of roomIds) {
    console.log(`Analyzing room: ${roomId}...`);
    const analysis = await teleportAndAnalyze(page, ctrl, roomId, 100, 300);
    if (analysis) {
      stageAnalyses.push(analysis);
      await ctrl.screenshot(path.join(shotsDir, `stage-${roomId}-01-start.png`));

      // Pan and look around to showcase parallax
      await ctrl.moveRight(1500);
      await ctrl.wait(800);
      await ctrl.screenshot(path.join(shotsDir, `stage-${roomId}-02-pan-right.png`));

      await ctrl.moveLeft(1500);
      await ctrl.wait(800);
      await ctrl.screenshot(path.join(shotsDir, `stage-${roomId}-03-pan-left.png`));

      // Jump to see depth
      if (roomId !== 'shaft') {
        await ctrl.jumpHold(150);
        await ctrl.wait(600);
        await ctrl.screenshot(path.join(shotsDir, `stage-${roomId}-04-jump-view.png`));
      }

      console.log(`  ✓ Captured ${roomId}`);
      if (analysis.issues.length > 0) {
        console.log(`  Issues:`);
        for (const issue of analysis.issues) {
          console.log(`    - ${issue}`);
        }
      }
      if (analysis.observations.length > 0) {
        console.log(`  Observations:`);
        for (const obs of analysis.observations) {
          console.log(`    - ${obs}`);
        }
      }
    }
  }

  // === ANALYSIS & REPORT ===
  const report = {
    timestamp: new Date().toISOString(),
    stages: stageAnalyses,
    summary: {
      totalRooms: stageAnalyses.length,
      roomsWithBackgroundLayers: stageAnalyses.filter(s => s.hasBackgroundLayers).length,
      roomsWithIssues: stageAnalyses.filter(s => s.issues.length > 0).length,
      totalIssues: stageAnalyses.reduce((sum, s) => sum + s.issues.length, 0),
      avgDecorations: stageAnalyses.length
        ? (stageAnalyses.reduce((sum, s) => sum + s.decorations, 0) / stageAnalyses.length).toFixed(1)
        : 0,
    },
  };

  fs.writeFileSync(
    path.join('recordings', 'stage-eval.json'),
    JSON.stringify(report, null, 2),
    'utf-8',
  );

  // === CONSOLE REPORT ===
  console.log('\n=== STAGE EVALUATION SUMMARY ===\n');
  console.log(`Total rooms analyzed: ${report.summary.totalRooms}`);
  console.log(`Rooms with background layers: ${report.summary.roomsWithBackgroundLayers}/${report.summary.totalRooms}`);
  console.log(`Rooms with issues: ${report.summary.roomsWithIssues}/${report.summary.totalRooms}`);
  console.log(`Total issues found: ${report.summary.totalIssues}`);
  console.log(`Average decorations per room: ${report.summary.avgDecorations}`);

  console.log('\n=== DETAILED ISSUES ===\n');
  for (const stage of stageAnalyses) {
    if (stage.issues.length > 0) {
      console.log(`${stage.roomId.toUpperCase()}:`);
      for (const issue of stage.issues) {
        console.log(`  ✗ ${issue}`);
      }
    }
  }

  console.log('\n=== BACKGROUND LAYER STATUS ===\n');
  for (const stage of stageAnalyses) {
    const layers = stage.backgroundAssets;
    const status = [layers.far, layers.mid, layers.near].filter(l => l !== null).length;
    console.log(`${stage.roomId}: ${status}/3 layers configured`);
    if (!stage.hasBackgroundLayers) {
      console.log(`  → Parallax layers not loading in game`);
    } else {
      console.log(`  → Parallax factors: far=${stage.parallaxFactors?.far.toFixed(2)}, mid=${stage.parallaxFactors?.mid.toFixed(2)}, near=${stage.parallaxFactors?.near.toFixed(2)}`);
    }
  }

  console.log('\n=== TILE THEME STATUS ===\n');
  for (const stage of stageAnalyses) {
    const tiles = stage.tileTheme;
    console.log(`${stage.roomId}:`);
    console.log(`  Platform theme: ${tiles.platform || 'default (tileset)'}`);
    console.log(`  Spike theme: ${tiles.spike || 'default (tileset)'}`);
  }

  console.log('\n=== RECOMMENDATIONS ===\n');
  const recommendations: string[] = [];

  if (report.summary.roomsWithBackgroundLayers < report.summary.totalRooms) {
    recommendations.push('Not all rooms have parallax backgrounds. Generate missing background assets.');
  }

  const roomsWithoutDecorations = stageAnalyses.filter(s => s.decorations === 0);
  if (roomsWithoutDecorations.length > 0) {
    recommendations.push(
      `${roomsWithoutDecorations.length} room(s) have no decorations: ${roomsWithoutDecorations.map(s => s.roomId).join(', ')}. Add props for visual interest.`
    );
  }

  const lowDecorAvg = (report.summary.avgDecorations as any) as number < 5;
  if (lowDecorAvg) {
    recommendations.push('Average decorations per room is low. Consider adding more props for visual depth.');
  }

  const paralaxFactorIssues = stageAnalyses.filter(s => s.parallaxFactors && (s.parallaxFactors.near - s.parallaxFactors.far) < 0.4);
  if (paralaxFactorIssues.length > 0) {
    recommendations.push(
      `${paralaxFactorIssues.length} room(s) have weak parallax separation. Review parallax factors in GameScene.ts line ~280.`
    );
  }

  if (recommendations.length === 0) {
    console.log('✓ All major checks passed! Consider fine-tuning parallax factors and adding more decorative variety.');
  } else {
    for (let i = 0; i < recommendations.length; i++) {
      console.log(`${i + 1}. ${recommendations[i]}`);
    }
  }

  console.log('\nDetailed report saved to: recordings/stage-eval.json');
  console.log(`Screenshots saved to: ${shotsDir}\n`);

  await browser.close();
}

run().catch(err => {
  console.error('Stage eval failed:', err);
  process.exit(1);
});
