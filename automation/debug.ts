import { launchGame } from './launch';

async function debugSession(): Promise<void> {
  const { page, browser } = await launchGame();

  await page.waitForTimeout(3000);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1000);

  await page.evaluate(() => {
    const game = (window as any).__FATMAN_GAME;
    if (!game) return;

    const scene = game.scene.getScene('GameScene') as any;
    if (!scene) return;
    scene.physics.world.drawDebug = true;
    scene.physics.world.createDebugGraphic();

    const debugText = scene.add.text(10, 50, '', {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: '#00ff00',
      backgroundColor: '#000000aa',
      padding: { x: 4, y: 2 },
    }).setScrollFactor(0).setDepth(9999);

    scene.events.on('update', () => {
      if (!scene.player) return;
      const p = scene.player;
      debugText.setText([
        `POS: ${Math.round(p.x)}, ${Math.round(p.y)}`,
        `VEL: ${Math.round(p.body.velocity.x)}, ${Math.round(p.body.velocity.y)}`,
        `STATE: ${p.state}`,
        `HP: ${p.hp}/${p.maxHP}`,
        `ON_FLOOR: ${p.body.onFloor()}`,
        `ABILITIES: ${Object.entries(p.abilities).filter(([, v]) => v).map(([k]) => k).join(', ') || 'none'}`,
        `ROOM: ${scene.currentRoom?.id}`,
        `FPS: ${Math.round(game.loop.actualFps)}`,
      ].join('\n'));
    });
  });

  console.log('Debug overlay enabled! Press F1 in game to toggle physics debug.');
  console.log('Press Ctrl+C to close.');

  process.on('SIGINT', async () => {
    await browser.close();
    process.exit(0);
  });

  await new Promise(() => {});
}

debugSession();
