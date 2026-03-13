import * as fs from 'fs';
import * as path from 'path';
import { launchGame } from './launch';
import { FatmanController } from './controller';

interface SoakSnapshot {
  timestamp: number;
  state: any;
  parallax?: {
    room: string;
    before: number[];
    after: number[];
    deltas: number[];
  } | null;
}

async function runSoak(): Promise<void> {
  const { page, browser } = await launchGame();
  const ctrl = new FatmanController(page);

  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console-error: ${msg.text()}`);
  });

  await page.evaluate(() => {
    localStorage.removeItem('fatman-save');
  });
  await page.reload();
  await page.waitForFunction(() => Boolean((window as any).__FATMAN_GAME), null, { timeout: 10000 });
  await ctrl.wait(1000);

  await ctrl.pressEnter();
  await ctrl.wait(1200);
  await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    const isGameRunning = game?.scene?.isActive('GameScene');
    if (!isGameRunning) {
      game?.scene?.start('GameScene');
    }
  });
  await ctrl.wait(900);

  const snapshots: SoakSnapshot[] = [];
  const shotsDir = path.join('screenshots', 'soak');
  fs.mkdirSync(shotsDir, { recursive: true });

  for (let i = 0; i < 12; i++) {
    const beforeParallax = await page.evaluate(() => {
      const game = (window as any).__FATMAN_GAME;
      const scene = game?.scene?.getScene('GameScene') as any;
      if (!scene?.parallaxLayers || scene.parallaxLayers.length === 0) return null;
      return {
        room: scene.currentRoom?.id ?? 'unknown',
        x: scene.parallaxLayers.map((layer: any) => layer.tilePositionX),
      };
    });

    await ctrl.runRight(1200);
    await ctrl.jumpHold(160);
    await ctrl.moveRight(500);
    await ctrl.wait(220);
    await ctrl.moveLeft(150);
    await ctrl.wait(120);

    const state = await ctrl.getGameState();
    const afterParallax = await page.evaluate(() => {
      const game = (window as any).__FATMAN_GAME;
      const scene = game?.scene?.getScene('GameScene') as any;
      if (!scene?.parallaxLayers || scene.parallaxLayers.length === 0) return null;
      return scene.parallaxLayers.map((layer: any) => layer.tilePositionX);
    });

    const parallax = beforeParallax && afterParallax
      ? {
          room: beforeParallax.room,
          before: beforeParallax.x,
          after: afterParallax,
          deltas: afterParallax.map((x: number, idx: number) => x - beforeParallax.x[idx]),
        }
      : null;

    snapshots.push({
      timestamp: Date.now(),
      state,
      parallax,
    });

    if (i % 3 === 0) {
      await ctrl.screenshot(path.join(shotsDir, `soak-${i}.png`));
    }
  }

  const summary = {
    startedAt: new Date().toISOString(),
    snapshots: snapshots.length,
    roomsVisited: Array.from(new Set(snapshots.map((s) => s.state?.room).filter(Boolean))),
    hadErrors: errors.length > 0,
    errors,
    finalState: snapshots[snapshots.length - 1]?.state ?? null,
    parallaxSamples: snapshots
      .map((s) => s.parallax)
      .filter(Boolean)
      .slice(0, 8),
  };

  fs.mkdirSync('recordings', { recursive: true });
  fs.writeFileSync(
    path.join('recordings', 'soak-report.json'),
    JSON.stringify(summary, null, 2),
    'utf-8',
  );

  console.log('Soak complete.');
  console.log('Rooms visited:', summary.roomsVisited.join(', '));
  console.log('Errors:', errors.length);

  await browser.close();
}

runSoak().catch((err) => {
  console.error('Soak failed:', err);
  process.exit(1);
});

