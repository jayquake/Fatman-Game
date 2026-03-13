import * as fs from 'fs';
import * as path from 'path';
import { launchGame } from './launch';
import { FatmanController } from './controller';
import type { Page } from 'playwright';

interface TickSample {
  tick: number;
  room: string;
  playerX: number;
  playerY: number;
  playerHP: number;
  alive: boolean;
  enemiesAlive: number;
  enemyTypes: string[];
  projectiles: number;
  mines: number;
}

async function sample(page: Page, tick: number): Promise<TickSample | null> {
  return page.evaluate((t: number) => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene?.player) return null;
    const p = scene.player;
    const enemies = (scene.enemies ?? []).filter((e: any) => e.active && e.alive);
    return {
      tick: t,
      room: scene.currentRoom?.id ?? 'unknown',
      playerX: Math.round(p.x),
      playerY: Math.round(p.y),
      playerHP: p.hp,
      alive: p.alive,
      enemiesAlive: enemies.length,
      enemyTypes: enemies.map((e: any) => e.enemyType),
      projectiles: (scene.enemyProjectiles?.filter((p: any) => p.active)?.length) ?? 0,
      mines: (scene.enemyMines?.filter((m: any) => m.sprite?.active)?.length) ?? 0,
    };
  }, tick);
}

async function teleport(page: Page, roomId: string, x = 100, y = 100): Promise<void> {
  await page.evaluate(({ r, px, py }: { r: string; px: number; py: number }) => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene) return;
    const room = scene.rooms.find((rm: any) => rm.id === r);
    if (!room) return;
    scene.loadRoom(room, px, py);
  }, { r: roomId, px: x, py: y });
}

async function restoreHP(page: Page): Promise<void> {
  await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    const scene = game?.scene?.getScene('GameScene') as any;
    if (!scene?.player) return;
    scene.player.hp = scene.player.maxHP;
  });
}

async function run(): Promise<void> {
  const { page, browser } = await launchGame();
  const ctrl = new FatmanController(page);

  const consoleErrors: string[] = [];
  page.on('pageerror', err => consoleErrors.push(`pageerror: ${err.message}`));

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

  const shotsDir = path.join('screenshots', 'gameplay-eval');
  fs.mkdirSync(shotsDir, { recursive: true });

  const samples: TickSample[] = [];
  const observations: string[] = [];
  let tick = 0;

  async function snap(): Promise<TickSample | null> {
    const s = await sample(page, tick++);
    if (s) samples.push(s);
    return s;
  }

  // --- Entrance (easy) ---
  console.log('\n--- Entrance (easy) ---');
  await teleport(page, 'entrance', 100, 400);
  await restoreHP(page);
  await ctrl.wait(500);
  await snap();
  await ctrl.screenshot(path.join(shotsDir, '01-entrance-start.png'));

  await ctrl.runRight(2500);
  await ctrl.wait(400);
  const s1 = await snap();
  await ctrl.screenshot(path.join(shotsDir, '02-entrance-after-run.png'));
  if (s1 && s1.playerHP < 5) {
    observations.push(`Entrance: Player took damage (HP ${s1.playerHP}/5) in easy room -- might be too punishing for first room`);
  }

  // --- Corridor (medium: runners + spitters) ---
  console.log('\n--- Corridor (medium) ---');
  await teleport(page, 'corridor', 60, 400);
  await restoreHP(page);
  await ctrl.wait(500);
  await snap();
  await ctrl.screenshot(path.join(shotsDir, '03-corridor-start.png'));

  await ctrl.runRight(1500);
  await ctrl.jumpHold(200);
  await ctrl.wait(400);
  await ctrl.moveRight(1000);
  await ctrl.jumpHold(180);
  await ctrl.wait(300);
  await ctrl.moveLeft(500);
  await ctrl.wait(800);
  const s2 = await snap();
  await ctrl.screenshot(path.join(shotsDir, '04-corridor-mid.png'));

  await ctrl.wait(3500);
  const s3 = await snap();
  await ctrl.screenshot(path.join(shotsDir, '05-corridor-projectiles.png'));
  if (s3) {
    observations.push(`Corridor: After ~6s, projectiles active: ${s3.projectiles}, enemies alive: ${s3.enemiesAlive}`);
    if (s3.playerHP <= 2) {
      observations.push('Corridor: Player HP dropped to 2 or below quickly -- runners + spitters may be overwhelming');
    }
  }

  // --- Shaft (medium: shield_guard + mine_bug + floater) ---
  console.log('\n--- Shaft (medium) ---');
  await teleport(page, 'shaft', 280, 600);
  await restoreHP(page);
  await ctrl.wait(500);
  await snap();
  await ctrl.screenshot(path.join(shotsDir, '06-shaft-start.png'));

  await ctrl.moveRight(800);
  await ctrl.jumpHold(200);
  await ctrl.wait(400);
  await ctrl.moveLeft(600);
  await ctrl.wait(4500);
  const s4 = await snap();
  await ctrl.screenshot(path.join(shotsDir, '07-shaft-mines.png'));
  if (s4) {
    observations.push(`Shaft: mines on field: ${s4.mines}, enemies alive: ${s4.enemiesAlive}, HP: ${s4.playerHP}`);
  }

  // --- Cave (hard: 6 mixed enemies) ---
  console.log('\n--- Cave (hard) ---');
  await teleport(page, 'cave', 60, 200);
  await restoreHP(page);
  await ctrl.wait(500);
  await snap();
  await ctrl.screenshot(path.join(shotsDir, '08-cave-start.png'));

  await ctrl.runRight(1200);
  await ctrl.jumpHold(200);
  await ctrl.wait(300);
  await ctrl.moveRight(800);
  await ctrl.jumpHold(200);
  await ctrl.wait(200);
  await ctrl.moveLeft(600);
  await ctrl.wait(500);
  const s5 = await snap();

  await ctrl.wait(4000);
  const s6 = await snap();
  await ctrl.screenshot(path.join(shotsDir, '09-cave-mid.png'));
  if (s6) {
    observations.push(`Cave: After ~7s engagement, HP: ${s6.playerHP}, enemies alive: ${s6.enemiesAlive}, projectiles: ${s6.projectiles}, mines: ${s6.mines}`);
    if (!s6.alive) {
      observations.push('Cave: Player DIED during hard room engagement -- may need HP rebalancing or fewer simultaneous enemies');
    }
  }

  // --- Upper (medium: runners + shield_guard) ---
  console.log('\n--- Upper (medium) ---');
  await teleport(page, 'upper', 100, 400);
  await restoreHP(page);
  await ctrl.wait(500);
  await snap();

  await ctrl.runRight(2000);
  await ctrl.jumpHold(200);
  await ctrl.wait(600);
  const s7 = await snap();
  await ctrl.screenshot(path.join(shotsDir, '10-upper-engagement.png'));
  if (s7) {
    observations.push(`Upper: HP: ${s7.playerHP}, enemies alive: ${s7.enemiesAlive}`);
  }

  // --- Final (hard: 7 mixed) ---
  console.log('\n--- Final (hard) ---');
  await teleport(page, 'final', 60, 300);
  await restoreHP(page);
  await ctrl.wait(500);
  await snap();
  await ctrl.screenshot(path.join(shotsDir, '11-final-start.png'));

  await ctrl.runRight(1000);
  await ctrl.jumpHold(200);
  await ctrl.wait(300);
  await ctrl.moveRight(600);
  await ctrl.wait(300);
  await ctrl.moveLeft(400);
  await ctrl.jumpHold(180);
  await ctrl.wait(5000);
  const s8 = await snap();
  await ctrl.screenshot(path.join(shotsDir, '12-final-mid.png'));
  if (s8) {
    observations.push(`Final: After ~7s, HP: ${s8.playerHP}, enemies alive: ${s8.enemiesAlive}, projectiles: ${s8.projectiles}, mines: ${s8.mines}`);
    if (!s8.alive) {
      observations.push('Final: Player DIED -- hardest room may need difficulty tuning');
    }
  }

  // --- Analysis ---
  const hpHistory = samples.filter(s => s !== null).map(s => ({ tick: s.tick, room: s.room, hp: s.playerHP, alive: s.alive }));
  const deathCount = samples.filter(s => !s.alive).length;
  const maxProjectiles = Math.max(...samples.map(s => s.projectiles), 0);
  const maxMines = Math.max(...samples.map(s => s.mines), 0);

  const gameplay: string[] = [];

  if (maxProjectiles > 4) {
    gameplay.push(`High projectile count peak (${maxProjectiles}) -- spitter fire rate may flood the screen`);
  }
  if (maxMines > 3) {
    gameplay.push(`High mine count peak (${maxMines}) -- mine_bug drop rate may clutter the ground`);
  }
  if (deathCount > 0) {
    gameplay.push(`Player died ${deathCount} time(s) during automated play -- check HP balance`);
  }

  const runtimeErrors = consoleErrors.filter(e => !e.includes('Failed to process'));

  const report = {
    timestamp: new Date().toISOString(),
    samples,
    hpHistory,
    observations,
    gameplayNotes: gameplay,
    runtimeErrors,
  };

  fs.writeFileSync(
    path.join('recordings', 'gameplay-eval.json'),
    JSON.stringify(report, null, 2),
    'utf-8',
  );

  console.log('\n=== GAMEPLAY EVALUATION ===\n');
  console.log(`Samples collected: ${samples.length}`);
  console.log(`Deaths: ${deathCount}`);
  console.log(`Peak projectiles on screen: ${maxProjectiles}`);
  console.log(`Peak mines on field: ${maxMines}`);
  console.log(`Runtime errors: ${runtimeErrors.length}`);

  console.log('\nObservations:');
  for (const obs of observations) {
    console.log(`  - ${obs}`);
  }
  if (gameplay.length > 0) {
    console.log('\nGameplay notes:');
    for (const note of gameplay) {
      console.log(`  - ${note}`);
    }
  }

  await browser.close();
}

run().catch(err => {
  console.error('Gameplay eval failed:', err);
  process.exit(1);
});
