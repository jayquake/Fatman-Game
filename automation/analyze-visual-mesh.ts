import * as fs from 'fs';
import * as path from 'path';
import { launchGame } from './launch';
import { FatmanController } from './controller';
import type { Page } from 'playwright';

interface VisualMeshIssue {
  roomId: string;
  issueType: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
  recommendation: string;
}

async function analyzeVisualMesh(page: Page, roomId: string): Promise<VisualMeshIssue[]> {
  const issues = await page.evaluate((rid: string) => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene?.currentRoom || !scene.cameras) return [];

    const room = scene.currentRoom;
    const issues: VisualMeshIssue[] = [];
    const camera = scene.cameras.main;

    // 1. Check parallax factor spread (too small causes flat look)
    if (scene.parallaxFactors) {
      const pf = scene.parallaxFactors;
      const totalSpread = pf[2] - pf[0];
      if (totalSpread < 0.4) {
        issues.push({
          roomId: rid,
          issueType: 'weak-parallax-spread',
          severity: 'high',
          description: `Parallax factor spread is ${totalSpread.toFixed(3)} (< 0.4) -- layers will feel flat`,
          recommendation: 'Increase spread: try { far: 0.05, mid: 0.3, near: 0.65 } (spread 0.6)',
        });
      }

      // Check mid-layer gap
      if (pf[1] - pf[0] < 0.1) {
        issues.push({
          roomId: rid,
          issueType: 'small-mid-gap',
          severity: 'medium',
          description: `Far-to-mid gap is ${(pf[1] - pf[0]).toFixed(3)} -- insufficient separation`,
          recommendation: 'Increase mid factor by 0.05-0.1 (e.g., 0.3 instead of 0.2)',
        });
      }

      // Check near-layer gap
      if (pf[2] - pf[1] < 0.25) {
        issues.push({
          roomId: rid,
          issueType: 'small-near-gap',
          severity: 'medium',
          description: `Mid-to-near gap is ${(pf[2] - pf[1]).toFixed(3)} -- foreground not prominent`,
          recommendation: 'Increase near factor to 0.65+ (e.g., 0.65 instead of 0.6)',
        });
      }
    }

    // 2. Check background layer health
    const bgLayers = (scene.parallaxLayers || []) as any[];
    if (bgLayers.length < 3) {
      issues.push({
        roomId: rid,
        issueType: 'missing-bg-layers',
        severity: 'high',
        description: `Only ${bgLayers.length} background layers loaded (expected 3)`,
        recommendation: 'Ensure all three background assets exist and are being loaded in BootScene preload()',
      });
    } else {
      // Check if layers have proper dimensions
      for (let i = 0; i < bgLayers.length; i++) {
        const layer = bgLayers[i];
        if (!layer || !layer.texture || !layer.texture.baseTexture) {
          issues.push({
            roomId: rid,
            issueType: 'corrupted-bg-layer',
            severity: 'high',
            description: `Background layer ${i} (${['far', 'mid', 'near'][i]}) has no texture data`,
            recommendation: 'Verify the background image files exist and are properly named',
          });
        }
      }
    }

    // 3. Check depth ordering
    const solidDepth = scene.solidLayer?.depth ?? 999;
    const bgDepths = bgLayers.map((l: any) => l.depth);
    if (bgDepths.some((d: number) => d >= solidDepth)) {
      issues.push({
        roomId: rid,
        issueType: 'bad-depth-order',
        severity: 'high',
        description: 'Background layers rendering on top of or level with tiles (depth issue)',
        recommendation: 'Ensure background layers have negative depth (-10, -9, -8) and solid layer is 0+',
      });
    }

    // 4. Check tile layer visibility
    const solidLayer = scene.solidLayer;
    if (solidLayer) {
      const tileCount = solidLayer.layer?.data?.flat?.().filter((t: any) => t?.index > 0)?.length ?? 0;
      if (tileCount < 10) {
        issues.push({
          roomId: rid,
          issueType: 'sparse-tiles',
          severity: 'low',
          description: `Only ${tileCount} visible tiles -- room may feel empty`,
          recommendation: 'Add more tile platforms for visual substance',
        });
      }

      // Check if tiles are actually visible (not clipped)
      const solideLayerAlpha = solidLayer.alpha ?? 1.0;
      if (solideLayerAlpha < 0.5) {
        issues.push({
          roomId: rid,
          issueType: 'low-tile-opacity',
          severity: 'medium',
          description: `Tile layer alpha is ${solideLayerAlpha} -- tiles are very faint`,
          recommendation: 'Check that solid tile layer alpha is set to 1.0 (fully opaque)',
        });
      }
    }

    // 5. Check decoration count (visual richness)
    const decorCount = room.decorations?.length ?? 0;
    if (decorCount < 3) {
      issues.push({
        roomId: rid,
        issueType: 'sparse-decorations',
        severity: 'medium',
        description: `Only ${decorCount} decoration(s) -- room lacks visual interest`,
        recommendation: 'Add 5-10 props at varying depths to add visual richness',
      });
    }

    // 6. Check atmosphere effects
    const hasAtmosphere = (scene.atmosphereBands?.length ?? 0) > 0;
    const hasAmbientVfx = (scene.ambientEmitters?.length ?? 0) > 0;
    if (!hasAtmosphere || !hasAmbientVfx) {
      issues.push({
        roomId: rid,
        issueType: 'missing-atmosphere',
        severity: 'low',
        description: `Missing ${!hasAtmosphere ? 'atmosphere bands' : ''}${!hasAtmosphere && !hasAmbientVfx ? ' and ' : ''}${!hasAmbientVfx ? 'ambient VFX' : ''} -- feels static`,
        recommendation: 'Add atmosphere bands and/or particle emitters for mood and movement',
      });
    }

    // 7. Check camera bounds (view size)
    const viewW = camera.width;
    const viewH = camera.height;
    if (viewW < 800 || viewH < 600) {
      issues.push({
        roomId: rid,
        issueType: 'small-viewport',
        severity: 'low',
        description: `Viewport is ${viewW}x${viewH} -- narrow view affects parallax perception`,
        recommendation: 'Parallax is more effective with viewport >= 1024x576',
      });
    }

    // 8. Check room width (should accommodate parallax)
    if (room.width < 1500) {
      issues.push({
        roomId: rid,
        issueType: 'narrow-room',
        severity: 'low',
        description: `Room width is only ${room.width}px -- limited space for parallax scrolling`,
        recommendation: 'Widen room to 1500-2000px to give parallax layers room to move',
      });
    }

    return issues;
  }, roomId);

  return issues as VisualMeshIssue[];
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

  console.log('\n=== VISUAL MESH ANALYSIS ===\n');
  console.log('Analyzing how well backgrounds, tiles, and decorations "mesh" together...\n');

  const allIssues: VisualMeshIssue[] = [];
  const roomIds = ['entrance', 'corridor', 'shaft', 'cave', 'upper', 'boss', 'secret', 'final'];

  for (const roomId of roomIds) {
    console.log(`Analyzing ${roomId}...`);
    
    await page.evaluate(({ r, px, py }: { r: string; px: number; py: number }) => {
      const game = (window as any).__FATMAN_GAME;
      const scene = game?.scene?.getScene('GameScene') as any;
      if (!scene) return;
      const room = scene.rooms.find((rm: any) => rm.id === r);
      if (!room) return;
      scene.loadRoom(room, px, py);
    }, { r: roomId, px: 100, py: 300 });

    await ctrl.wait(1500);
    const issues = await analyzeVisualMesh(page, roomId);
    allIssues.push(...issues);

    if (issues.length > 0) {
      console.log(`  Found ${issues.length} issue(s):`);
      for (const issue of issues) {
        console.log(`    [${issue.severity.toUpperCase()}] ${issue.issueType}`);
        console.log(`      ${issue.description}`);
        console.log(`      → ${issue.recommendation}`);
      }
    } else {
      console.log(`  ✓ No visual mesh issues detected`);
    }
  }

  // === REPORT ===
  const report = {
    timestamp: new Date().toISOString(),
    issues: allIssues,
    summary: {
      totalRooms: roomIds.length,
      roomsWithIssues: [...new Set(allIssues.map(i => i.roomId))].length,
      highSeverity: allIssues.filter(i => i.severity === 'high').length,
      mediumSeverity: allIssues.filter(i => i.severity === 'medium').length,
      lowSeverity: allIssues.filter(i => i.severity === 'low').length,
    },
  };

  fs.writeFileSync(
    path.join('recordings', 'visual-mesh-analysis.json'),
    JSON.stringify(report, null, 2),
    'utf-8',
  );

  // === SUMMARY ===
  console.log('\n=== SUMMARY ===\n');
  console.log(`Total rooms: ${report.summary.totalRooms}`);
  console.log(`Rooms with issues: ${report.summary.roomsWithIssues}`);
  console.log(`High severity issues: ${report.summary.highSeverity}`);
  console.log(`Medium severity issues: ${report.summary.mediumSeverity}`);
  console.log(`Low severity issues: ${report.summary.lowSeverity}`);

  if (report.summary.highSeverity > 0) {
    console.log('\n⚠️  HIGH SEVERITY ISSUES FOUND - These will cause visual problems');
    const highIssues = allIssues.filter(i => i.severity === 'high');
    for (const issue of highIssues) {
      console.log(`\n${issue.roomId}: ${issue.issueType}`);
      console.log(`  ${issue.description}`);
      console.log(`  Fix: ${issue.recommendation}`);
    }
  }

  if (report.summary.mediumSeverity > 0) {
    console.log('\n⚡ MEDIUM SEVERITY ISSUES - These affect smoothness and visual cohesion');
    const mediumIssues = allIssues.filter(i => i.severity === 'medium');
    for (const issue of mediumIssues) {
      console.log(`\n${issue.roomId}: ${issue.issueType}`);
      console.log(`  ${issue.description}`);
      console.log(`  Suggestion: ${issue.recommendation}`);
    }
  }

  if (allIssues.length === 0) {
    console.log('\n✓ All visual mesh checks passed!');
  }

  console.log('\nFull analysis saved to: recordings/visual-mesh-analysis.json');
  console.log('\nNext steps: Review SKILL.md for detailed guidance on parallax factors, background assets, and visual layering.\n');

  await browser.close();
}

run().catch(err => {
  console.error('Visual mesh analysis failed:', err);
  process.exit(1);
});
