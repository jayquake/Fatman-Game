import Phaser from 'phaser';

type BossState = 'idle' | 'patrol' | 'shoot' | 'jump' | 'stomp' | 'hurt' | 'death';

const BOSS_HP = 14;
const PATROL_SPEED = 55;
const CHARGE_SPEED = 180;
const JUMP_VELOCITY = -420;
const SHOOT_COOLDOWN = 2800;
const JUMP_COOLDOWN = 5000;
const HURT_DURATION = 500;
const SHOOT_RANGE = 280;
const JUMP_RANGE = 160;
const CONTACT_DAMAGE = 2;
const PROJECTILE_DAMAGE = 1;
const INVINCIBLE_AFTER_HIT = 400;

export class PeanutManBoss extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  hp: number;
  maxHP: number;
  damage = CONTACT_DAMAGE;
  alive = true;

  private bossState: BossState = 'idle';
  private facing = -1;
  private stateTimer = 0;
  private shootTimer = 0;
  private jumpTimer = 0;
  private invincibleUntil = 0;
  private solidLayer?: Phaser.Tilemaps.TilemapLayer;
  private hasEnteredArena = false;
  private phaseTwo = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'peanut-man-idle');

    this.hp = BOSS_HP;
    this.maxHP = BOSS_HP;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(0.9);
    this.body.setSize(100, 130);
    this.body.setOffset(50, 50);
    this.body.setCollideWorldBounds(true);

    this.playAnim('idle');
  }

  setSolidLayer(layer: Phaser.Tilemaps.TilemapLayer): void {
    this.solidLayer = layer;
  }

  private playAnim(state: BossState): void {
    const key = `peanut-man-${state}`;
    try {
      if (this.anims.currentAnim?.key !== key) {
        this.play(key);
      }
    } catch {
      // fallback if animation doesn't exist
    }
  }

  update(_time: number, delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    if (!this.alive) return;

    this.stateTimer += delta;
    this.shootTimer += delta;
    this.jumpTimer += delta;

    if (!this.hasEnteredArena && player) {
      const dist = Math.abs(player.x - this.x);
      if (dist < 400) {
        this.hasEnteredArena = true;
        this.scene.events.emit('boss-fight-start', this);
        this.setBossState('patrol');
      }
      return;
    }

    switch (this.bossState) {
      case 'idle':
        this.updateIdle(delta, player);
        break;
      case 'patrol':
        this.updatePatrol(delta, player);
        break;
      case 'shoot':
        this.updateShoot(delta);
        break;
      case 'jump':
        this.updateJump(delta);
        break;
      case 'stomp':
        this.updateStomp(delta);
        break;
      case 'hurt':
        this.updateHurt(delta);
        break;
      case 'death':
        break;
    }
  }

  private setBossState(newState: BossState): void {
    this.bossState = newState;
    this.stateTimer = 0;
    this.playAnim(newState);
  }

  private facePlayer(player?: Phaser.Physics.Arcade.Sprite): void {
    if (!player) return;
    this.facing = player.x < this.x ? -1 : 1;
    this.setFlipX(this.facing < 0);
  }

  private updateIdle(_delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    this.setVelocityX(0);
    this.facePlayer(player);
    if (this.stateTimer > 800) {
      this.setBossState('patrol');
    }
  }

  private updatePatrol(delta: number, player?: Phaser.Physics.Arcade.Sprite): void {
    this.facePlayer(player);
    const speed = this.phaseTwo ? PATROL_SPEED * 1.4 : PATROL_SPEED;
    this.setVelocityX(speed * this.facing);

    if (this.body.blocked.right || this.body.blocked.left) {
      this.facing *= -1;
      this.setFlipX(this.facing < 0);
    }

    if (this.isLedgeAhead()) {
      this.facing *= -1;
      this.setFlipX(this.facing < 0);
    }

    if (!player) return;

    const dx = Math.abs(player.x - this.x);
    const dy = Math.abs(player.y - this.y);

    const shootCd = this.phaseTwo ? SHOOT_COOLDOWN * 0.6 : SHOOT_COOLDOWN;
    if (dx < SHOOT_RANGE && dy < 80 && this.shootTimer > shootCd) {
      this.facePlayer(player);
      this.setBossState('shoot');
      return;
    }

    const jumpCd = this.phaseTwo ? JUMP_COOLDOWN * 0.7 : JUMP_COOLDOWN;
    if (dx < JUMP_RANGE && this.body.blocked.down && this.jumpTimer > jumpCd) {
      this.facePlayer(player);
      this.setBossState('jump');
      return;
    }

    if (this.stateTimer > 3000 && Math.random() < 0.01) {
      this.setBossState('idle');
    }
  }

  private updateShoot(_delta: number): void {
    this.setVelocityX(0);

    if (this.stateTimer > 400 && this.stateTimer < 500) {
      this.fireProjectile();
      this.shootTimer = 0;
    }

    if (this.stateTimer > 900) {
      this.setBossState('patrol');
    }
  }

  private fireProjectile(): void {
    const originX = this.x + this.facing * 40;
    const originY = this.y - 10;
    this.scene.events.emit('enemy-spit', originX, originY, this.facing, 0);

    if (this.phaseTwo) {
      this.scene.time.delayedCall(200, () => {
        this.scene.events.emit('enemy-spit', originX, originY, this.facing, -0.3);
      });
    }

    this.scene.cameras.main.shake(50, 0.003);
  }

  private updateJump(_delta: number): void {
    if (this.stateTimer < 100 && this.body.blocked.down) {
      this.setVelocityY(JUMP_VELOCITY);
      this.setVelocityX(this.facing * CHARGE_SPEED);
      this.jumpTimer = 0;
    }

    if (this.stateTimer > 200 && this.body.blocked.down) {
      this.setBossState('stomp');
      this.scene.cameras.main.shake(200, 0.01);
      this.scene.events.emit('boss-stomp', this.x, this.body.bottom);
    }
  }

  private updateStomp(_delta: number): void {
    this.setVelocityX(0);

    if (this.stateTimer > 600) {
      this.setBossState('patrol');
    }
  }

  private updateHurt(_delta: number): void {
    if (this.stateTimer > HURT_DURATION) {
      this.clearTint();
      this.setBossState('patrol');
    }
  }

  private isLedgeAhead(): boolean {
    if (!this.solidLayer || !this.body.blocked.down) return false;
    const probeX = this.x + this.facing * (this.body.width / 2 + 6);
    const probeY = this.body.bottom + 4;
    const tile = this.solidLayer.getTileAtWorldXY(probeX, probeY, true);
    return !tile || tile.index <= 0;
  }

  takeDamage(amount: number): void {
    if (!this.alive) return;
    if (this.scene.time.now < this.invincibleUntil) return;
    if (this.bossState === 'hurt' || this.bossState === 'death') return;

    this.hp -= amount;
    this.invincibleUntil = this.scene.time.now + INVINCIBLE_AFTER_HIT;
    this.setTint(0xff8888);

    this.scene.events.emit('boss-damaged', this.hp, this.maxHP);

    if (!this.phaseTwo && this.hp <= this.maxHP / 2) {
      this.phaseTwo = true;
      this.setTint(0xff4444);
      this.scene.time.delayedCall(300, () => {
        if (this.alive && this.bossState !== 'death') this.clearTint();
      });
    }

    if (this.hp <= 0) {
      this.die();
      return;
    }

    this.setBossState('hurt');
    this.setVelocityX(-this.facing * 100);
  }

  private die(): void {
    this.alive = false;
    this.setBossState('death');
    this.body.setAllowGravity(false);
    this.body.setVelocity(0, 0);

    if (this.scene.textures.exists('vfx-spark-03')) {
      const burst = this.scene.add.particles(this.x, this.y, 'vfx-spark-03', {
        quantity: 12,
        lifespan: 600,
        speed: { min: 50, max: 200 },
        scale: { start: 0.15, end: 0 },
        alpha: { start: 1, end: 0 },
        blendMode: 'ADD',
        tint: [0xff6644, 0xffaa22, 0xffdd66, 0xff2200],
        emitting: false,
      });
      burst.setDepth(5);
      burst.explode(12, this.x, this.y);
      this.scene.time.delayedCall(700, () => burst.destroy());
    }

    this.scene.cameras.main.shake(500, 0.015);

    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => {
        this.scene.events.emit('boss-defeated', 'peanut-man');
        this.destroy();
      },
    });
  }

  destroy(fromScene?: boolean): void {
    super.destroy(fromScene);
  }
}
