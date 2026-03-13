import Phaser from 'phaser';
import type { PlayerAbilities } from './Player';

export type CollectibleType = 'health' | 'ability-walljump' | 'ability-doublejump' | 'ability-dash' | 'maxhp';

interface CollectibleConfig {
  color: number;
  size: number;
  label: string;
  abilityKey?: keyof PlayerAbilities;
}

const CONFIGS: Record<CollectibleType, CollectibleConfig> = {
  health: { color: 0xff4444, size: 8, label: '' },
  'ability-walljump': { color: 0x44ccff, size: 14, label: 'WALL JUMP' },
  'ability-doublejump': { color: 0xffcc00, size: 14, label: 'DOUBLE JUMP' },
  'ability-dash': { color: 0xff44ff, size: 14, label: 'DASH' },
  maxhp: { color: 0xff8888, size: 10, label: '+HP' },
};

export class Collectible extends Phaser.GameObjects.Container {
  collectibleType: CollectibleType;
  collected = false;
  abilityKey?: keyof PlayerAbilities;

  private glow: Phaser.GameObjects.Arc;
  private icon: Phaser.GameObjects.Arc;
  private collider: Phaser.Physics.Arcade.Body;

  constructor(scene: Phaser.Scene, x: number, y: number, type: CollectibleType) {
    super(scene, x, y);

    this.collectibleType = type;
    const config = CONFIGS[type];
    this.abilityKey = config.abilityKey;

    this.glow = scene.add.circle(0, 0, config.size + 6, config.color, 0.2);
    this.add(this.glow);

    this.icon = scene.add.circle(0, 0, config.size, config.color, 1);
    this.add(this.icon);

    if (config.label) {
      const label = scene.add.text(0, -config.size - 12, config.label, {
        fontSize: '8px',
        fontFamily: 'monospace',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
      }).setOrigin(0.5);
      this.add(label);
    }

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.collider = this.body as Phaser.Physics.Arcade.Body;
    this.collider.setSize(config.size * 2, config.size * 2);
    this.collider.setOffset(-config.size, -config.size);

    scene.tweens.add({
      targets: this.glow,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0.1,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });

    scene.tweens.add({
      targets: this,
      y: y - 5,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  collect(): void {
    if (this.collected) return;
    this.collected = true;

    this.scene.tweens.add({
      targets: this,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      y: this.y - 30,
      duration: 400,
      ease: 'Power2',
      onComplete: () => this.destroy(),
    });
  }
}

CONFIGS['ability-walljump'].abilityKey = 'wallJump';
CONFIGS['ability-doublejump'].abilityKey = 'doubleJump';
CONFIGS['ability-dash'].abilityKey = 'dash';
