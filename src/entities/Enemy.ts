import Phaser from 'phaser';

export type EnemyType = 'grunt' | 'floater' | 'boss' | 'runner' | 'spitter' | 'shield_guard' | 'mine_bug' | 'lackey';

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
    spriteKey: 'enemy-grunt-street',
    animKey: 'enemy-grunt-street-walk',
    hp: 1,
    speed: 60,
    damage: 1,
    scale: 0.6,
    bodyWidth: 60,
    bodyHeight: 80,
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
  lackey: {
    spriteKey: 'enemy-lackey',
    animKey: 'enemy-lackey-idle',
    hp: 2,
    speed: 70,
    damage: 1,
    scale: 0.9,
    bodyWidth: 50,
    bodyHeight: 60,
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
  private dashCooldown = 0;
  private solidLayer?: Phaser.Tilemaps.TilemapLayer;

  /** Tracksuit grunt punches; street grunt is walk-only visual variety. */
  gruntVariant: 'tracksuit' | 'street' | null = null;
  private gruntAttackCooldown = 0;
  private gruntAttacking = false;
  private gruntHurtLock = false;

  constructor(scene: Phaser.Scene, x: number, y: number, type: EnemyType) {
    const config = ENEMY_CONFIGS[type];
    const textureKey =
      type === 'grunt'
        ? Math.random() < 0.5
          ? 'enemy-grunt-tracksuit'
          : 'enemy-grunt-street'
        : config.spriteKey;

    super(scene, x, y, textureKey);

    this.enemyType = type;
    if (type === 'grunt') {
      this.gruntVariant = textureKey === 'enemy-grunt-tracksuit' ? 'tracksuit' : 'street';
    }
    this.hp = config.hp;
    this.maxHP = config.hp;
    this.damage = config.damage;
    this.speed = config.speed;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(config.scale);
    this.body.setSize(config.bodyWidth, config.bodyHeight);
    if (type === 'grunt') {
      this.body.setOffset(
        Math.round((160 - config.bodyWidth) / 2),
        160 - config.bodyHeight - 6,
      );
    }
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
      if (type === 'grunt') {
        const walkKey =
          this.gruntVariant === 'tracksuit'
            ? 'enemy-grunt-tracksuit-walk'
            : 'enemy-grunt-street-walk';
        this.play(walkKey);
      } else {
        this.play(config.animKey);
      }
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
        this.updateGrunt(_delta, player);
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
      case 'lackey':
        this.updateLackey(_delta, player);
        break;
    }

    if (this.healthBar) {
      this.updateHealthBar();
    }
  }

  private updateGrunt(delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    if (this.gruntHurtLock) {
      this.setVelocityX(0);
      return;
    }

    if (this.gruntAttacking) {
      this.setVelocityX(0);
      return;
    }

    this.setVelocityX(this.speed * this.patrolDirection);
    this.setFlipX(this.patrolDirection < 0);

    if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
      this.patrolDirection *= -1;
    }

    if (this.gruntVariant !== 'tracksuit') return;

    const body = this.body as Phaser.Physics.Arcade.Body;
    if (!player?.active || !body.blocked.down) return;

    if (this.gruntAttackCooldown > 0) {
      this.gruntAttackCooldown -= delta;
      return;
    }

    const dx = Math.abs(player.x - this.x);
    const dy = Math.abs(player.y - this.y);
    if (dx > 130 || dy > 52) return;

    this.gruntAttacking = true;
    this.setVelocityX(0);
    this.play('enemy-grunt-tracksuit-attack');

    const onAttackDone = (anim: Phaser.Animations.Animation) => {
      if (anim.key !== 'enemy-grunt-tracksuit-attack') return;
      this.off('animationcomplete', onAttackDone);
      if (!this.alive || !this.active) return;
      this.gruntAttacking = false;
      this.gruntAttackCooldown = 2200;
      this.play('enemy-grunt-tracksuit-walk');
    };
    this.on('animationcomplete', onAttackDone);
  }

  /**
   * Tracksuit grunt punch: damage window on extended fist + impact frames (sheet indices 8–9).
   */
  gruntPunchDamageActive(): boolean {
    if (!this.alive || this.gruntVariant !== 'tracksuit') return false;
    const anim = this.anims.currentAnim;
    if (!anim || anim.key !== 'enemy-grunt-tracksuit-attack') return false;
    const f = this.anims.currentFrame?.textureFrame;
    return f === 8 || f === 9;
  }

  /** Facing from patrol / AI (+1 = right). */
  isFacingRight(): boolean {
    return this.patrolDirection > 0;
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

  private updateLackey(delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    if (this.dashCooldown > 0) {
      this.dashCooldown -= delta;
      this.setVelocityX(this.speed * 1.8 * this.patrolDirection);
      this.setFlipX(this.patrolDirection < 0);
      if (this.body.blocked.right || this.body.blocked.left) {
        this.dashCooldown = 0;
        this.patrolDirection *= -1;
      }
      return;
    }

    this.setVelocityX(this.speed * 0.4 * this.patrolDirection);
    this.setFlipX(this.patrolDirection < 0);

    if (this.body.blocked.right || this.body.blocked.left || this.isLedgeAhead()) {
      this.patrolDirection *= -1;
    }

    if (!player || !this.body.blocked.down) return;

    const dx = player.x - this.x;
    const dist = Math.abs(dx);
    if (dist < 200 && dist > 40) {
      this.patrolDirection = dx >= 0 ? 1 : -1;
      this.setFlipX(this.patrolDirection < 0);
      this.dashCooldown = 600;
      this.setVelocityX(this.patrolDirection * this.speed * 1.8);
    }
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

    if (attackerX !== undefined && this.enemyType !== 'floater') {
      const knockDir = this.x < attackerX ? -1 : 1;
      this.setVelocityX(knockDir * 120);
      if (this.body.blocked.down) {
        this.setVelocityY(-80);
      }
    }

    if (this.hp <= 0) {
      this.die();
      return;
    }

    if (this.enemyType === 'grunt' && this.gruntVariant === 'tracksuit') {
      this.gruntAttacking = false;
      this.removeAllListeners('animationcomplete');
      this.gruntHurtLock = true;
      this.setVelocityX(0);
      try {
        this.play('enemy-grunt-tracksuit-hurt');
      } catch {
        this.gruntHurtLock = false;
      }
      const onHurtDone = (anim: Phaser.Animations.Animation) => {
        if (anim.key !== 'enemy-grunt-tracksuit-hurt') return;
        this.gruntHurtLock = false;
        if (this.alive && this.active) {
          try {
            this.play('enemy-grunt-tracksuit-walk');
          } catch {
            /* ignore */
          }
        }
      };
      this.once('animationcomplete', onHurtDone);
    }
  }

  private die(): void {
    this.alive = false;
    this.scene.cameras.main.shake(60, 0.004);

    if (this.enemyType === 'mine_bug') {
      this.scene.events.emit('enemy-mine', this.x, this.y + 8, 800);
    }

    if (this.scene.textures.exists('vfx-spark-03')) {
      const burst = this.scene.add.particles(this.x, this.y, 'vfx-spark-03', {
        quantity: 6,
        lifespan: 350,
        speed: { min: 30, max: 120 },
        scale: { start: 0.1, end: 0 },
        alpha: { start: 1, end: 0 },
        blendMode: 'ADD',
        tint: [0xff6644, 0xffaa22, 0xffdd66],
        emitting: false,
      });
      burst.setDepth(5);
      burst.explode(6, this.x, this.y);
      this.scene.time.delayedCall(400, () => burst.destroy());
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
