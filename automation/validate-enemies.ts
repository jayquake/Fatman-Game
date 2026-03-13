import * as fs from 'fs';
import * as path from 'path';
import { launchGame } from './launch';
import { FatmanController } from './controller';
import type { Page } from 'playwright';

interface EnemySnapshot {
  type: string;
  x: number;
  y: number;
  hp: number;
  alive: boolean;
}

interface RoomReport {
  room: string;
  enemyCount: number;
  enemies: EnemySnapshot[];
  playerState: any;
  issues: string[];
}

async function getEnemies(page: Page): Promise<EnemySnapshot[]> {
  return page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene?.enemies) return [];
    return scene.enemies
      .filter((e: any) => e.active)
      .map((e: any) => ({
        type: e.enemyType,
        x: Math.round(e.x),
        y: Math.round(e.y),
        hp: e.hp,
        alive: e.alive,
      }));
  });
}

async function getProjectiles(page: Page): Promise<number> {
  return page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    return (scene?.enemyProjectiles?.filter((p: any) => p.active)?.length) ?? 0;
  });
}

async function getMines(page: Page): Promise<number> {
  return page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    return (scene?.enemyMines?.filter((m: any) => m.sprite?.active)?.length) ?? 0;
  });
}

async function teleportToRoom(page: Page, roomId: string): Promise<void> {
  await page.evaluate((targetRoom: string) => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene) return;
    const room = scene.rooms.find((r: any) => r.id === targetRoom);
    if (!room) return;
    scene.loadRoom(room, 100, 100);
  }, roomId);
}

async function validateRoom(
  page: Page,
  ctrl: FatmanController,
  roomId: string,
  expectedTypes: string[],
  shotsDir: string,
): Promise<RoomReport> {
  const issues: string[] = [];

  await teleportToRoom(page, roomId);
  await ctrl.wait(800);

  const enemies = await getEnemies(page);
  const playerState = await ctrl.getGameState();

  await ctrl.screenshot(path.join(shotsDir, `${roomId}-spawn.png`));

  const foundTypes = enemies.map(e => e.type);
  for (const expected of expectedTypes) {
    if (!foundTypes.includes(expected)) {
      issues.push(`Missing expected enemy type: ${expected}`);
    }
  }

  if (enemies.length === 0) {
    issues.push('No enemies spawned in room');
  }

  for (const enemy of enemies) {
    if (!enemy.alive) issues.push(`Enemy ${enemy.type} spawned dead`);
    if (enemy.hp <= 0) issues.push(`Enemy ${enemy.type} spawned with 0 HP`);
    if (enemy.x < 0 || enemy.y < 0) issues.push(`Enemy ${enemy.type} at negative coords (${enemy.x}, ${enemy.y})`);
  }

  await ctrl.moveRight(1500);
  await ctrl.wait(500);

  const afterMove = await getEnemies(page);
  const stuckEnemies = enemies.filter(original => {
    const current = afterMove.find(
      e => e.type === original.type && e.alive,
    );
    return current && Math.abs(current.x - original.x) < 2 && current.type !== 'spitter';
  });
  if (stuckEnemies.length > 0) {
    issues.push(`${stuckEnemies.length} enemy/enemies appear stuck (no movement after 2s)`);
  }

  await ctrl.screenshot(path.join(shotsDir, `${roomId}-after-move.png`));

  return { room: roomId, enemyCount: enemies.length, enemies, playerState, issues };
}

async function validateSpitterFire(
  page: Page,
  ctrl: FatmanController,
  shotsDir: string,
): Promise<string[]> {
  const issues: string[] = [];

  await teleportToRoom(page, 'corridor');
  await ctrl.wait(800);

  const projBefore = await getProjectiles(page);
  await ctrl.wait(3000);
  const projAfter = await getProjectiles(page);

  if (projAfter <= projBefore) {
    issues.push('Spitter did not fire any projectiles within 3s window');
  } else {
    console.log(`  Spitter fired: ${projAfter - projBefore} projectile(s)`);
  }

  await ctrl.screenshot(path.join(shotsDir, 'spitter-fire.png'));
  return issues;
}

async function validateMineBug(
  page: Page,
  ctrl: FatmanController,
  shotsDir: string,
): Promise<string[]> {
  const issues: string[] = [];

  await teleportToRoom(page, 'shaft');
  await ctrl.wait(800);

  const minesBefore = await getMines(page);
  await ctrl.wait(4000);
  const minesAfter = await getMines(page);

  if (minesAfter <= minesBefore) {
    issues.push('Mine bug did not drop any mines within 4s window');
  } else {
    console.log(`  Mine bug dropped: ${minesAfter - minesBefore} mine(s)`);
  }

  await ctrl.screenshot(path.join(shotsDir, 'mine-drop.png'));
  return issues;
}

async function validateShieldBlock(
  page: Page,
  ctrl: FatmanController,
  shotsDir: string,
): Promise<string[]> {
  const issues: string[] = [];

  await teleportToRoom(page, 'upper');
  await ctrl.wait(800);

  const guards = (await getEnemies(page)).filter(e => e.type === 'shield_guard');
  if (guards.length === 0) {
    issues.push('No shield_guard found in upper room');
    return issues;
  }

  const guardBefore = guards[0];

  await ctrl.moveRight(800);
  await ctrl.jumpHold(250);
  await ctrl.wait(600);

  const guardsAfter = (await getEnemies(page)).filter(
    e => e.type === 'shield_guard' && e.alive,
  );

  if (guardsAfter.length > 0 && guardsAfter[0].hp === guardBefore.hp) {
    console.log('  Shield guard blocked frontal stomp (HP unchanged) -- expected');
  }

  await ctrl.screenshot(path.join(shotsDir, 'shield-block.png'));
  return issues;
}

async function run(): Promise<void> {
  const { page, browser } = await launchGame();
  const ctrl = new FatmanController(page);

  const errors: string[] = [];
  page.on('pageerror', err => errors.push(`pageerror: ${err.message}`));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console-error: ${msg.text()}`);
  });

  await page.evaluate(() => localStorage.removeItem('fatman-save'));
  await page.reload();
  await page.waitForFunction(() => Boolean((window as any).__FATMAN_GAME), null, { timeout: 10000 });
  await ctrl.wait(1000);

  await ctrl.pressEnter();
  await ctrl.wait(1200);
  await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    if (!game?.scene?.isActive('GameScene')) {
      game?.scene?.start('GameScene');
    }
  });
  await ctrl.wait(900);

  const shotsDir = path.join('screenshots', 'enemy-validation');
  fs.mkdirSync(shotsDir, { recursive: true });

  console.log('\n=== ENEMY VALIDATION ===\n');

  const roomTests: Array<{ room: string; expectedTypes: string[] }> = [
    { room: 'entrance', expectedTypes: ['grunt'] },
    { room: 'corridor', expectedTypes: ['runner', 'spitter'] },
    { room: 'shaft', expectedTypes: ['shield_guard', 'mine_bug', 'floater'] },
    { room: 'cave', expectedTypes: ['shield_guard', 'spitter', 'mine_bug', 'runner'] },
    { room: 'upper', expectedTypes: ['runner', 'shield_guard'] },
    { room: 'boss', expectedTypes: ['boss'] },
    { room: 'final', expectedTypes: ['runner', 'spitter', 'shield_guard', 'mine_bug'] },
  ];

  const reports: RoomReport[] = [];

  for (const test of roomTests) {
    console.log(`Testing room: ${test.room}`);
    const report = await validateRoom(page, ctrl, test.room, test.expectedTypes, shotsDir);
    reports.push(report);

    console.log(`  Enemies: ${report.enemyCount} (${report.enemies.map(e => e.type).join(', ')})`);
    if (report.issues.length > 0) {
      console.log(`  Issues: ${report.issues.join('; ')}`);
    } else {
      console.log('  No issues');
    }
  }

  console.log('\n--- Behavior Tests ---\n');

  console.log('Testing spitter fire...');
  const spitterIssues = await validateSpitterFire(page, ctrl, shotsDir);

  console.log('Testing mine bug drop...');
  const mineBugIssues = await validateMineBug(page, ctrl, shotsDir);

  console.log('Testing shield guard block...');
  const shieldIssues = await validateShieldBlock(page, ctrl, shotsDir);

  const allBehaviorIssues = [...spitterIssues, ...mineBugIssues, ...shieldIssues];

  const assetErrors = errors.filter(e => e.includes('Failed to process'));
  const runtimeErrors = errors.filter(e => !e.includes('Failed to process'));

  const summary = {
    timestamp: new Date().toISOString(),
    roomReports: reports,
    behaviorIssues: allBehaviorIssues,
    assetErrors: assetErrors.length,
    runtimeErrors,
    allIssues: [
      ...reports.flatMap(r => r.issues.map(i => `[${r.room}] ${i}`)),
      ...allBehaviorIssues,
    ],
  };

  fs.writeFileSync(
    path.join('recordings', 'enemy-validation.json'),
    JSON.stringify(summary, null, 2),
    'utf-8',
  );

  console.log('\n=== SUMMARY ===\n');
  console.log(`Rooms tested: ${reports.length}`);
  console.log(`Total enemies across all rooms: ${reports.reduce((s, r) => s + r.enemyCount, 0)}`);
  console.log(`Asset errors (expected, no sprites yet): ${assetErrors.length}`);
  console.log(`Runtime errors: ${runtimeErrors.length}`);
  console.log(`Room issues: ${reports.reduce((s, r) => s + r.issues.length, 0)}`);
  console.log(`Behavior issues: ${allBehaviorIssues.length}`);

  if (summary.allIssues.length > 0) {
    console.log('\nAll issues:');
    for (const issue of summary.allIssues) {
      console.log(`  - ${issue}`);
    }
  } else {
    console.log('\nNo issues found!');
  }

  await browser.close();
}

run().catch(err => {
  console.error('Validation failed:', err);
  process.exit(1);
});
