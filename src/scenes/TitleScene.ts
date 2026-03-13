import Phaser from 'phaser';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    if (this.game.renderer.type === Phaser.WEBGL) {
      this.cameras.main.setPostPipeline('VintageFilm');
    }

    const { width, height } = this.cameras.main;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, width, height);

    const title = this.add.text(width / 2, height * 0.3, 'FATMAN', {
      fontSize: '64px',
      fontFamily: 'Impact, sans-serif',
      color: '#ffcc00',
      stroke: '#000000',
      strokeThickness: 6,
      shadow: {
        offsetX: 3,
        offsetY: 3,
        color: '#000',
        blur: 8,
        fill: true,
      },
    }).setOrigin(0.5);

    const subtitle = this.add.text(width / 2, height * 0.3 + 55, 'METROIDVANIA', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#8888aa',
      letterSpacing: 8,
    }).setOrigin(0.5);

    const fatman = this.add.sprite(width / 2, height * 0.6, 'fatman-idle');
    fatman.setScale(1.5);
    fatman.play('fatman-idle');

    const startText = this.add.text(width / 2, height * 0.85, 'PRESS ENTER TO START', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#aaaacc',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: { from: 1, to: 0.3 },
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    this.tweens.add({
      targets: title,
      y: title.y - 5,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.input.keyboard!.once('keydown-ENTER', () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.scene.start('GameScene');
      });
    });

    this.cameras.main.fadeIn(500, 0, 0, 0);
  }
}
