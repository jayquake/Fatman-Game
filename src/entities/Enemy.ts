import Phaser from 'phaser';

export type EnemyType = 'grunt' | 'floater' | 'boss' | 'runner' | 'spitter' | 'shield_guard' | 'mine_bug';

interface EnemyConfig {
  spriteKey: string;
  animKey: string;
  hp: number;
  speed: number;
  damage: number;
  scale: number;
  bodyWidth: number;
  bodyHeight: number;
}

const ENEMY_CONFIGS: Record<EnemyType, EnemyConfig> = {
  grunt: {
    spriteKey: 'enemy-grunt',
    animKey: 'enemy-grunt-idle',
    hp: 1,
    speed: 60,
    damage: 1,
    scale: 0.8,
    bodyWidth: 50,
    bodyHeight: 60,
  },
  floater: {
    spriteKey: 'enemy-floater',
    animKey: 'enemy-floater-idle',
    hp: 2,
    speed: 40,
    damage: 1,
    scale: 0.9,
    bodyWidth: 45,
    bodyHeight: 50,
  },
  boss: {
    spriteKey: 'enemy-boss',
    animKey: 'enemy-boss-idle',
    hp: 8,
    speed: 100,
    damage: 2,
    scale: 1.0,
    bodyWidth: 80,
    bodyHeight: 100,
  },
  runner: {
    spriteKey: 'enemy-runner',
    animKey: 'enemy-runner-idle',
    hp: 1,
    speed: 100,
    damage: 1,
    scale: 0.9,
    bodyWidth: 50,
    bodyHeight: 60,
  },
  spitter: {
    spriteKey: 'enemy-spitter',
    animKey: 'enemy-spitter-idle',
    hp: 1,
    speed: 30,
    damage: 1,
    scale: 0.9,
    bodyWidth: 50,
    bodyHeight: 60,
  },
  shield_guard: {
    spriteKey: 'enemy-shield-guard',
    animKey: 'enemy-shield-guard-idle',
    hp: 3,
    speed: 35,
    damage: 1,
    scale: 0.95,
    bodyWidth: 60,
    bodyHeight: 72,
  },
  mine_bug: {
    spriteKey: 'enemy-mine-bug',
    animKey: 'enemy-mine-bug-idle',
    hp: 1,
    speed: 45,
    damage: 2,
    scale: 0.9,
    bodyWidth: 42,
    bodyHeight: 30,
  },
};

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  enemyType: EnemyType;
  hp: number;
  maxHP: number;
  damage: number;
  speed: number;
  alive = true;

  private patrolDirection = 1;
  private floatBase = 0;
  private floatAngle = 0;
  private chargeTimer = 0;
  private isCharging = false;
  private healthBar?: Phaser.GameObjects.Graphics;
  private shootTimer = 0;
  private mineTimer = 0;
  private leapCooldown = 0;
  private solidLayer?: Phaser.Tilemaps.TilemapLayer;

  constructor(scene: Phaser.Scene, x: number, y: number, type: EnemyType) {
    const config = ENEMY_CONFIGS[type];
    super(scene, x, y, config.spriteKey);

    this.enemyType = type;
    this.hp = config.hp;
    this.maxHP = config.hp;
    this.damage = config.damage;
    this.speed = config.speed;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(config.scale);
    this.body.setSize(config.bodyWidth, config.bodyHeight);
    this.body.setCollideWorldBounds(true);

    if (type === 'floater') {
      this.body.setAllowGravity(false);
      this.floatBase = y;
    }

    if (type === 'boss') {
      this.healthBar = scene.add.graphics();
      this.updateHealthBar();
    }

    try {
      this.play(config.animKey);
    } catch {
      // animation may not exist yet
    }
  }

  setSolidLayer(layer: Phaser.Tilemaps.TilemapLayer): void {
    this.solidLayer = layer;
  }

  private isLedgeAhead(): boolean {
    if (!this.solidLayer || !this.body.blocked.down) return false;
    const probeX = this.x + this.patrolDirection * (this.body.width / 2 + 4);
    const probeY = this.body.bottom + 4;
    const tile = this.solidLayer.getTileAtWorldXY(probeX, probeY, true);
    return !tile || tile.index <= 0;
  }

  update(_time: number, _delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    if (!this.alive) return;

    switch (this.enemyType) {
      case 'grunt':
        this.updateGrunt();
        break;
      case 'floater':
        this.updateFloater(_delta);
        break;
      case 'boss':
        this.updateBoss(_delta);
        break;
      case 'runner':
        this.updateRunner(_delta, player);
        break;
      case 'spitter':
        this.updateSpitter(_delta, player);
        break;
      case 'shield_guard':
        this.updateShieldGuard();
        break;
      case 'mine_bug':
        this.updateMineBug(_delta);
        break;
    }

    if (this.healthBar) {
      this.updateHealthBar();
    }
  }

  private updateGrunt(): void {
    this.setVelocityX(this.speed * this.patrolDirection);
    this.setFlipX(this.patrolDirection < 0);

    if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
      this.patrolDirection *= -1;
    }
  }

  private updateFloater(delta: number): void {
    this.floatAngle += delta * 0.003;
    const floatY = this.floatBase + Math.sin(this.floatAngle) * 30;
    this.setVelocityX(this.speed * this.patrolDirection);
    this.y = floatY;

    if (this.body.blocked.right || this.body.blocked.left) {
      this.patrolDirection *= -1;
    }
    this.setFlipX(this.patrolDirection < 0);
  }

  private updateBoss(delta: number): void {
    if (!this.isCharging) {
      this.chargeTimer += delta;
      this.setVelocityX(this.speed * 0.3 * this.patrolDirection);

      if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
        this.patrolDirection *= -1;
      }

      if (this.chargeTimer > 3000) {
        this.isCharging = true;
        this.chargeTimer = 0;
        this.setTint(0xff4444);
      }
    } else {
      this.setVelocityX(this.speed * 2 * this.patrolDirection);

      if (this.body.blocked.right || this.body.blocked.left) {
        this.isCharging = false;
        this.patrolDirection *= -1;
        this.clearTint();
      }

      this.chargeTimer += delta;
      if (this.chargeTimer > 1500) {
        this.isCharging = false;
        this.chargeTimer = 0;
        this.clearTint();
      }
    }

    this.setFlipX(this.patrolDirection < 0);
  }

  private updateRunner(delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    this.setVelocityX(this.speed * this.patrolDirection);
    this.setFlipX(this.patrolDirection < 0);

    if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
      this.patrolDirection *= -1;
    }

    if (this.leapCooldown > 0) {
      this.leapCooldown -= delta;
    }

    if (!player || this.leapCooldown > 0 || !this.body.blocked.down) return;

    const dx = player.x - this.x;
    const dy = Math.abs(player.y - this.y);
    if (Math.abs(dx) < 150 && dy < 40) {
      this.patrolDirection = dx >= 0 ? 1 : -1;
      this.setVelocityX(this.patrolDirection * (this.speed + 60));
      this.setVelocityY(-230);
      this.leapCooldown = 1800;
    }
  }

  private updateSpitter(delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    this.setVelocityX(this.speed * this.patrolDirection);
    this.setFlipX(this.patrolDirection < 0);

    if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
      this.patrolDirection *= -1;
    }

    this.shootTimer += delta;
    if (this.shootTimer < 2500) return;

    this.shootTimer = 0;
    const originX = this.x + this.patrolDirection * 14;
    const originY = this.y - 12;
    let dirX = this.patrolDirection;
    let dirY = 0;

    if (player) {
      const toX = player.x - this.x;
      const toY = player.y - this.y;
      const len = Math.max(Math.sqrt(toX * toX + toY * toY), 1);
      dirX = toX / len;
      dirY = toY / len;
      this.patrolDirection = dirX >= 0 ? 1 : -1;
      this.setFlipX(this.patrolDirection < 0);
    }

    this.scene.events.emit('enemy-spit', originX, originY, dirX, dirY);
  }

  private updateShieldGuard(): void {
    this.setVelocityX(this.speed * this.patrolDirection);
    this.setFlipX(this.patrolDirection < 0);

    if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
      this.patrolDirection *= -1;
    }
  }

  private updateMineBug(delta: number): void {
    this.setVelocityX(this.speed * this.patrolDirection);
    this.setFlipX(this.patrolDirection < 0);

    if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
      this.patrolDirection *= -1;
    }

    this.mineTimer += delta;
    if (this.mineTimer < 3000) return;
    this.mineTimer = 0;
    this.scene.events.emit('enemy-mine', this.x, this.y + 8, 2500);
  }

  private updateHealthBar(): void {
    if (!this.healthBar) return;
    this.healthBar.clear();

    const barWidth = 50;
    const barHeight = 5;
    const x = this.x - barWidth / 2;
    const y = this.y - this.displayHeight / 2 - 10;

    this.healthBar.fillStyle(0x333333, 0.8);
    this.healthBar.fillRect(x, y, barWidth, barHeight);

    const hpPercent = this.hp / this.maxHP;
    const color = hpPercent > 0.5 ? 0x44cc44 : hpPercent > 0.25 ? 0xcccc44 : 0xcc4444;
    this.healthBar.fillStyle(color, 1);
    this.healthBar.fillRect(x, y, barWidth * hpPercent, barHeight);
  }

  takeDamage(amount: number, attackerX?: number): void {
    if (!this.alive) return;

    if (this.enemyType === 'shield_guard' && attackerX !== undefined && this.isShieldFacingAttacker(attackerX)) {
      this.setTint(0x66aaff);
      this.scene.time.delayedCall(100, () => {
        if (this.alive && !this.isCharging) this.clearTint();
      });
      return;
    }

    this.hp -= amount;
    this.setTint(0xffffff);
    this.scene.time.delayedCall(100, () => {
      if (this.alive && !this.isCharging) this.clearTint();
    });

    if (this.hp <= 0) {
      this.die();
    }
  }

  private die(): void {
    this.alive = false;

    if (this.enemyType === 'mine_bug') {
      this.scene.events.emit('enemy-mine', this.x, this.y + 8, 800);
    }

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 0,
      scaleY: 0,
      duration: 300,
      onComplete: () => {
        this.healthBar?.destroy();
        this.destroy();
      },
    });

    if (Math.random() < 0.3) {
      this.scene.events.emit('enemy-drop', this.x, this.y);
    }

    this.scene.events.emit('enemy-killed', this.enemyType);
  }

  private isShieldFacingAttacker(attackerX: number): boolean {
    const facingRight = this.patrolDirection > 0;
    if (facingRight) {
      return attackerX >= this.x;
    }
    return attackerX <= this.x;
  }

  destroy(fromScene?: boolean): void {
    this.healthBar?.destroy();
    super.destroy(fromScene);
  }
}
