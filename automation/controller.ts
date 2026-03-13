import type { Page } from 'playwright';
import { launchGame } from './launch';

export class FatmanController {
  constructor(private page: Page) {}

  async pressEnter(): Promise<void> {
    await this.page.keyboard.press('Enter');
  }

  async moveRight(durationMs = 500): Promise<void> {
    await this.page.keyboard.down('ArrowRight');
    await this.page.waitForTimeout(durationMs);
    await this.page.keyboard.up('ArrowRight');
  }

  async moveLeft(durationMs = 500): Promise<void> {
    await this.page.keyboard.down('ArrowLeft');
    await this.page.waitForTimeout(durationMs);
    await this.page.keyboard.up('ArrowLeft');
  }

  async runRight(durationMs = 500): Promise<void> {
    await this.page.keyboard.down('Shift');
    await this.page.keyboard.down('ArrowRight');
    await this.page.waitForTimeout(durationMs);
    await this.page.keyboard.up('ArrowRight');
    await this.page.keyboard.up('Shift');
  }

  async runLeft(durationMs = 500): Promise<void> {
    await this.page.keyboard.down('Shift');
    await this.page.keyboard.down('ArrowLeft');
    await this.page.waitForTimeout(durationMs);
    await this.page.keyboard.up('ArrowLeft');
    await this.page.keyboard.up('Shift');
  }

  async jump(): Promise<void> {
    await this.page.keyboard.press('Space');
  }

  async jumpHold(durationMs = 300): Promise<void> {
    await this.page.keyboard.down('Space');
    await this.page.waitForTimeout(durationMs);
    await this.page.keyboard.up('Space');
  }

  async attack(): Promise<void> {
    await this.page.keyboard.press('z');
  }

  async dash(): Promise<void> {
    await this.page.keyboard.press('x');
  }

  async moveRightAndJump(moveDuration = 400, jumpDelay = 200): Promise<void> {
    await this.page.keyboard.down('ArrowRight');
    await this.page.waitForTimeout(jumpDelay);
    await this.page.keyboard.press('Space');
    await this.page.waitForTimeout(moveDuration - jumpDelay);
    await this.page.keyboard.up('ArrowRight');
  }

  async wait(ms: number): Promise<void> {
    await this.page.waitForTimeout(ms);
  }

  async screenshot(path: string): Promise<void> {
    await this.page.screenshot({ path });
    console.log(`Screenshot saved: ${path}`);
  }

  async getGameState(): Promise<any> {
    return this.page.evaluate(() => {
      const game = (window as any).__FATMAN_GAME;
      if (!game) return null;
      const scene = game.scene.getScene('GameScene') as any;
      if (!scene?.player) return null;
      const p = scene.player;
      return {
        x: Math.round(p.x),
        y: Math.round(p.y),
        hp: p.hp,
        maxHP: p.maxHP,
        state: p.state,
        alive: p.alive,
        abilities: { ...p.abilities },
        room: scene.currentRoom?.id,
      };
    });
  }

  async runSequence(steps: Array<{ action: string; args?: any[] }>): Promise<void> {
    for (const step of steps) {
      const fn = (this as any)[step.action];
      if (typeof fn === 'function') {
        await fn.apply(this, step.args ?? []);
      } else {
        console.warn(`Unknown action: ${step.action}`);
      }
    }
  }
}

if (process.argv[1]?.endsWith('controller.ts')) {
  (async () => {
    const { page } = await launchGame();
    const ctrl = new FatmanController(page);

    await ctrl.wait(3000);
    await ctrl.pressEnter();
    await ctrl.wait(1000);

    console.log('Game started! Running demo sequence...');

    await ctrl.moveRight(1000);
    await ctrl.jump();
    await ctrl.wait(500);
    await ctrl.moveRight(800);
    await ctrl.runRight(1200);
    await ctrl.moveRightAndJump(600, 200);
    await ctrl.wait(1000);

    const state = await ctrl.getGameState();
    console.log('Game state:', JSON.stringify(state, null, 2));

    await ctrl.screenshot('screenshots/demo.png');
    console.log('Demo sequence complete!');
  })();
}
