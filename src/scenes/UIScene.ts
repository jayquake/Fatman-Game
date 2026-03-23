import Phaser from 'phaser';

export class UIScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Graphics[] = [];
  private abilityIcons: Phaser.GameObjects.Text[] = [];
  private roomLabel!: Phaser.GameObjects.Text;
  private roomBadge!: Phaser.GameObjects.Rectangle;
  private maxHP = 5;
  private bossBarContainer?: Phaser.GameObjects.Container;
  private bossBarFill?: Phaser.GameObjects.Rectangle;
  private bossNameLabel?: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'UIScene' });
  }

  create(): void {
    const topPanel = this.add.rectangle(130, 18, 248, 28, 0x121722, 0.68);
    topPanel.setStrokeStyle(1, 0x8ba0b0, 0.35);
    topPanel.setScrollFactor(0);

    this.drawHearts(5, 5);

    this.roomBadge = this.add.rectangle(62, this.cameras.main.height - 17, 104, 20, 0x151b28, 0.74);
    this.roomBadge.setStrokeStyle(1, 0x96a6b8, 0.35);
    this.roomBadge.setScrollFactor(0);

    this.roomLabel = this.add.text(10, this.cameras.main.height - 20, '', {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: '#c6d5e6',
      stroke: '#10131a',
      strokeThickness: 2,
      letterSpacing: 1,
    });
    this.roomLabel.setShadow(0, 1, '#000000', 2, true, true);
    this.roomLabel.setScrollFactor(0);

    const abilityY = 30;
    const abilities = [
      { key: 'wallJump', label: 'WJ', color: '#44ccff' },
      { key: 'doubleJump', label: 'DJ', color: '#ffcc00' },
      { key: 'dash', label: 'DA', color: '#ff44ff' },
    ];

    abilities.forEach((ab, i) => {
      const icon = this.add.text(10 + i * 28, abilityY, ab.label, {
        fontSize: '11px',
        fontFamily: 'monospace',
        color: '#5f6b7d',
        backgroundColor: '#0f1420',
        padding: { x: 4, y: 3 },
        stroke: '#1d2735',
        strokeThickness: 1,
      });
      icon.setData('abilityKey', ab.key);
      icon.setData('activeColor', ab.color);
      this.abilityIcons.push(icon);
    });

    const gameScene = this.scene.get('GameScene');

    gameScene.events.on('player-damaged', (hp: number, maxHP: number) => {
      this.updateHearts(hp, maxHP);
    });

    gameScene.events.on('player-healed', (hp: number, maxHP: number) => {
      this.updateHearts(hp, maxHP);
    });

    gameScene.events.on('ability-unlocked', (ability: string) => {
      this.activateAbilityIcon(ability);
    });

    gameScene.events.on('room-changed', (_roomId: string, displayName?: string) => {
      this.roomLabel.setText((displayName ?? _roomId).toUpperCase());
      this.hideBossBar();
    });

    gameScene.events.on('boss-fight-start', () => {
      this.showBossBar('PEANUT MAN');
    });

    gameScene.events.on('boss-damaged', (hp: number, maxHP: number) => {
      this.updateBossBar(hp, maxHP);
    });

    gameScene.events.on('boss-defeated', () => {
      this.tweens.add({
        targets: this.bossBarContainer,
        alpha: 0,
        duration: 800,
        onComplete: () => this.hideBossBar(),
      });
    });
  }

  private drawHearts(hp: number, maxHP: number): void {
    for (const h of this.hearts) h.destroy();
    this.hearts = [];
    this.maxHP = maxHP;

    for (let i = 0; i < maxHP; i++) {
      const g = this.add.graphics();
      const x = 12 + i * 20;
      const y = 12;

      if (i < hp) {
        g.fillStyle(0xc42b2b, 1);
        g.lineStyle(1, 0xffc8b4, 0.8);
      } else {
        g.fillStyle(0x252c3a, 1);
        g.lineStyle(1, 0x7f90a1, 0.24);
      }

      g.fillCircle(x - 3, y - 2, 5);
      g.fillCircle(x + 3, y - 2, 5);
      g.fillTriangle(x - 7, y, x + 7, y, x, y + 7);
      g.strokeCircle(x - 3, y - 2, 5);
      g.strokeCircle(x + 3, y - 2, 5);
      g.strokeTriangle(x - 7, y, x + 7, y, x, y + 7);

      if (i < hp) {
        g.fillStyle(0xffe0cf, 0.35);
        g.fillCircle(x - 4, y - 4, 2);
      }

      this.hearts.push(g);
    }
  }

  private updateHearts(hp: number, maxHP: number): void {
    this.drawHearts(hp, maxHP);
  }

  private showBossBar(name: string): void {
    this.hideBossBar();

    const { width, height } = this.cameras.main;
    const barWidth = width * 0.6;
    const barHeight = 12;
    const barX = width / 2;
    const barY = height - 36;

    const container = this.add.container(barX, barY);
    container.setScrollFactor(0);
    container.setDepth(100);
    container.setAlpha(0);

    const bg = this.add.rectangle(0, 0, barWidth + 4, barHeight + 4, 0x000000, 0.8);
    bg.setStrokeStyle(1, 0x8a6040, 0.6);
    container.add(bg);

    const barBg = this.add.rectangle(0, 0, barWidth, barHeight, 0x331a0a, 1);
    container.add(barBg);

    const fill = this.add.rectangle(-barWidth / 2, 0, barWidth, barHeight, 0xcc3311, 1);
    fill.setOrigin(0, 0.5);
    container.add(fill);
    this.bossBarFill = fill;

    const nameLabel = this.add.text(0, -14, name.toUpperCase(), {
      fontSize: '10px',
      fontFamily: 'Impact, sans-serif',
      color: '#ffcc88',
      stroke: '#1a0a00',
      strokeThickness: 2,
      letterSpacing: 3,
    }).setOrigin(0.5);
    container.add(nameLabel);
    this.bossNameLabel = nameLabel;

    this.bossBarContainer = container;

    this.tweens.add({
      targets: container,
      alpha: 1,
      duration: 600,
    });
  }

  private hideBossBar(): void {
    if (this.bossBarContainer) {
      this.bossBarContainer.destroy();
      this.bossBarContainer = undefined;
      this.bossBarFill = undefined;
      this.bossNameLabel = undefined;
    }
  }

  private updateBossBar(hp: number, maxHP: number): void {
    if (!this.bossBarFill) return;
    const barWidth = this.cameras.main.width * 0.6;
    const pct = Math.max(0, hp / maxHP);
    this.bossBarFill.width = barWidth * pct;

    if (pct <= 0.25) {
      this.bossBarFill.setFillStyle(0xff2200);
    } else if (pct <= 0.5) {
      this.bossBarFill.setFillStyle(0xff6622);
    }
  }

  private activateAbilityIcon(ability: string): void {
    for (const icon of this.abilityIcons) {
      if (icon.getData('abilityKey') === ability) {
        const color = icon.getData('activeColor') as string;
        icon.setColor(color);
        icon.setBackgroundColor('#1c2a3f');

        this.tweens.add({
          targets: icon,
          scaleX: 1.5,
          scaleY: 1.5,
          duration: 200,
          yoyo: true,
        });
      }
    }
  }
}
