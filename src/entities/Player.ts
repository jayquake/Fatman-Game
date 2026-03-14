import Phaser from 'phaser';

export interface PlayerAbilities {
  wallJump: boolean;
  doubleJump: boolean;
  dash: boolean;
}

type PlayerState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'double-jump'
  | 'fall'
  | 'crouch'
  | 'crawl'
  | 'attack'
  | 'climb'
  | 'wall-slide'
  | 'skid'
  | 'dash'
  | 'hurt'
  | 'dead';

const WALK_SPEED = 160;
const RUN_SPEED = 260;
const CRAWL_SPEED = 90;
const JUMP_VELOCITY = -380;
const WALL_SLIDE_SPEED = 60;
const WALL_JUMP_X = 250;
const WALL_JUMP_Y = -350;
const DASH_SPEED = 450;
const DASH_DURATION = 180;
const ATTACK_DURATION = 240;
const ATTACK_COOLDOWN = 150;
const COYOTE_TIME = 100;
const JUMP_BUFFER_TIME = 120;
const INVINCIBLE_DURATION = 1200;
const KNOCKBACK_X = 200;
const KNOCKBACK_Y = -200;

export class Player extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;

  state: PlayerState = 'idle';
  facingRight = true;
  abilities: PlayerAbilities = {
    wallJump: false,
    doubleJump: false,
    dash: false,
  };
  maxHP = 5;
  hp = 5;
  alive = true;

  private hasDoubleJumped = false;
  private isOnWall = false;
  private wallDirection = 0;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private invincibleTimer = 0;
  private wasOnGround = false;
  private attackTimer = 0;
  private attackCooldown = 0;
  private runFxCooldown = 0;
  private lastGrounded = false;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyZ!: Phaser.Input.Keyboard.Key;
  private keyX!: Phaser.Input.Keyboard.Key;
  private keyShift!: Phaser.Input.Keyboard.Key;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'fatman-idle');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(0.7);
    this.body.setSize(60, 90);
    this.body.setOffset(34, 30);
    this.setCollideWorldBounds(false);

    this.cursors = scene.input.keyboard!.createCursorKeys();
    this.keyZ = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.keyX = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.keyShift = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);

    this.play('fatman-idle');
  }

  update(_time: number, delta: number): void {
    if (!this.alive) return;

    this.updateTimers(delta);
    this.updateMovement();
    this.updateAnimation();
    this.updateInvincibility(delta);
    this.emitMovementFx(delta);
  }

  private updateTimers(delta: number): void {
    if (this.body.onFloor()) {
      this.coyoteTimer = COYOTE_TIME;
      this.hasDoubleJumped = false;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - delta);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - delta);
    }

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - delta);
    }

    if (this.dashCooldown > 0) {
      this.dashCooldown = Math.max(0, this.dashCooldown - delta);
    }
    if (this.attackTimer > 0) {
      this.attackTimer = Math.max(0, this.attackTimer - delta);
    }
    if (this.attackCooldown > 0) {
      this.attackCooldown = Math.max(0, this.attackCooldown - delta);
    }
    if (this.runFxCooldown > 0) {
      this.runFxCooldown = Math.max(0, this.runFxCooldown - delta);
    }

    this.wasOnGround = this.body.onFloor();
  }

  private updateMovement(): void {
    if (this.state === 'hurt' || this.state === 'dead') return;
    if (this.state === 'attack' && this.attackTimer > 0) return;
    if (this.state === 'attack' && this.attackTimer <= 0) {
      this.state = 'idle';
    }

    if (this.state === 'dash' && this.dashTimer > 0) {
      return;
    }
    if (this.state === 'dash' && this.dashTimer <= 0) {
      this.state = 'idle';
      this.body.setAllowGravity(true);
    }

    const onGround = this.body.onFloor();
    const left = this.cursors.left?.isDown ?? false;
    const right = this.cursors.right?.isDown ?? false;
    const jumpJustPressed = Phaser.Input.Keyboard.JustDown(this.cursors.up!) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space!);
    const running = this.keyShift.isDown;
    const dashPressed = Phaser.Input.Keyboard.JustDown(this.keyX);
    const attackPressed = Phaser.Input.Keyboard.JustDown(this.keyZ);
    const crouching = this.cursors.down?.isDown ?? false;

    this.checkWallContact();

    if (jumpJustPressed) {
      this.jumpBufferTimer = JUMP_BUFFER_TIME;
    }

    const baseSpeed = running ? RUN_SPEED : WALK_SPEED;
    const speed = crouching ? CRAWL_SPEED : baseSpeed;
    if (left && !right) {
      if (this.state !== 'wall-slide') {
        if (onGround && this.facingRight && Math.abs(this.body.velocity.x) > RUN_SPEED * 0.5) {
          this.state = 'skid';
        }
        this.facingRight = false;
        this.setFlipX(true);
      }
      this.setVelocityX(-speed);
    } else if (right && !left) {
      if (this.state !== 'wall-slide') {
        if (onGround && !this.facingRight && Math.abs(this.body.velocity.x) > RUN_SPEED * 0.5) {
          this.state = 'skid';
        }
        this.facingRight = true;
        this.setFlipX(false);
      }
      this.setVelocityX(speed);
    } else {
      if (onGround) {
        this.setVelocityX(this.body.velocity.x * 0.8);
        if (Math.abs(this.body.velocity.x) < 10) {
          this.setVelocityX(0);
        }
      } else {
        this.setVelocityX(this.body.velocity.x * 0.95);
      }
    }

    const canJump = this.coyoteTimer > 0 || onGround;
    const wantsJump = this.jumpBufferTimer > 0;

    if (wantsJump && canJump) {
      this.emitJumpTakeoffEffect();
      this.setVelocityY(JUMP_VELOCITY);
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.state = 'jump';
    } else if (wantsJump && this.isOnWall && this.abilities.wallJump) {
      this.setVelocityY(WALL_JUMP_Y);
      this.setVelocityX(WALL_JUMP_X * -this.wallDirection);
      this.facingRight = this.wallDirection < 0;
      this.setFlipX(!this.facingRight);
      this.jumpBufferTimer = 0;
      this.state = 'jump';
    } else if (wantsJump && !this.hasDoubleJumped && this.abilities.doubleJump && !onGround) {
      this.setVelocityY(JUMP_VELOCITY * 0.85);
      this.hasDoubleJumped = true;
      this.jumpBufferTimer = 0;
      this.state = 'double-jump';
      this.emitDoubleJumpEffect();
    }

    if (!onGround && this.cursors.up?.isUp && this.cursors.space?.isUp && this.body.velocity.y < JUMP_VELOCITY * 0.4) {
      if (this.state === 'jump') {
        this.setVelocityY(this.body.velocity.y * 0.6);
      }
    }

    if (this.isOnWall && !onGround && this.body.velocity.y > 0 && this.abilities.wallJump) {
      const holdingTowardWall = (this.wallDirection > 0 && right) || (this.wallDirection < 0 && left);
      if (holdingTowardWall) {
        this.setVelocityY(WALL_SLIDE_SPEED);
        this.state = 'climb';
      }
    }

    if (attackPressed && onGround && this.attackCooldown <= 0 && !crouching) {
      this.state = 'attack';
      this.attackTimer = ATTACK_DURATION;
      this.attackCooldown = ATTACK_COOLDOWN;
      this.setVelocityX(this.body.velocity.x * 0.35);
      return;
    }

    if (dashPressed && this.abilities.dash && this.dashCooldown <= 0) {
      this.performDash();
    }

    if (this.state !== 'dash' && this.state !== 'skid' && this.state !== 'wall-slide' && this.state !== 'climb') {
      if (onGround) {
        if (crouching) {
          if (Math.abs(this.body.velocity.x) > 15) {
            this.state = 'crawl';
          } else {
            this.state = 'crouch';
          }
        } else if (Math.abs(this.body.velocity.x) < 10) {
          this.state = 'idle';
        } else if (running && Math.abs(this.body.velocity.x) > WALK_SPEED * 0.5) {
          this.state = 'run';
        } else {
          this.state = 'walk';
        }
      } else {
        if (this.state === 'double-jump' && this.body.velocity.y < 0) {
          // Keep the dedicated double-jump state through the ascent.
          this.state = 'double-jump';
        } else if (this.body.velocity.y < 0) {
          this.state = 'jump';
        } else {
          this.state = 'fall';
        }
      }
    }

    if (this.state === 'skid' && (Math.abs(this.body.velocity.x) < 30 || !onGround)) {
      this.state = 'idle';
    }
    if (!this.isOnWall && this.state === 'climb') {
      this.state = this.body.velocity.y > 0 ? 'fall' : 'jump';
    }
  }

  private emitMovementFx(_delta: number): void {
    const onGround = this.body.onFloor();
    const vx = Math.abs(this.body.velocity.x);

    if (onGround && !this.lastGrounded) {
      this.emitLandingEffect();
    }

    if (onGround && (this.state === 'run' || vx > RUN_SPEED * 0.72) && this.runFxCooldown <= 0) {
      this.emitRunDustEffect();
      this.runFxCooldown = 75;
    }

    this.lastGrounded = onGround;
  }

  private emitRunDustEffect(): void {
    const dir = this.facingRight ? -1 : 1;
    for (let i = 0; i < 2; i++) {
      const puff = this.scene.add.circle(
        this.x + dir * Phaser.Math.Between(14, 24),
        this.y + Phaser.Math.Between(28, 34),
        Phaser.Math.Between(2, 4),
        0xd7d7cf,
        0.75
      );
      this.scene.tweens.add({
        targets: puff,
        x: puff.x + dir * Phaser.Math.Between(6, 12),
        y: puff.y - Phaser.Math.Between(4, 8),
        alpha: 0,
        scaleX: 0.2,
        scaleY: 0.2,
        duration: 260,
        ease: 'Sine.easeOut',
        onComplete: () => puff.destroy(),
      });
    }
  }

  private emitJumpTakeoffEffect(): void {
    for (let i = 0; i < 4; i++) {
      const spark = this.scene.add.circle(
        this.x + Phaser.Math.Between(-16, 16),
        this.y + 36,
        Phaser.Math.Between(2, 3),
        0xf2d384,
        0.8
      );
      this.scene.tweens.add({
        targets: spark,
        y: spark.y + Phaser.Math.Between(8, 16),
        x: spark.x + Phaser.Math.Between(-8, 8),
        alpha: 0,
        duration: 240,
        ease: 'Quad.easeOut',
        onComplete: () => spark.destroy(),
      });
    }
  }

  private emitLandingEffect(): void {
    for (let i = 0; i < 5; i++) {
      const dust = this.scene.add.circle(
        this.x + Phaser.Math.Between(-20, 20),
        this.y + 38,
        Phaser.Math.Between(2, 4),
        0xc9c9bd,
        0.75
      );
      this.scene.tweens.add({
        targets: dust,
        x: dust.x + Phaser.Math.Between(-22, 22),
        y: dust.y - Phaser.Math.Between(2, 8),
        alpha: 0,
        duration: 320,
        ease: 'Quad.easeOut',
        onComplete: () => dust.destroy(),
      });
    }
  }

  private checkWallContact(): void {
    this.isOnWall = false;
    this.wallDirection = 0;

    if (this.body.onFloor()) return;

    if (this.body.blocked.left) {
      this.isOnWall = true;
      this.wallDirection = -1;
    } else if (this.body.blocked.right) {
      this.isOnWall = true;
      this.wallDirection = 1;
    }
  }

  private performDash(): void {
    this.state = 'dash';
    this.dashTimer = DASH_DURATION;
    this.dashCooldown = DASH_DURATION + 300;
    const dir = this.facingRight ? 1 : -1;
    this.setVelocity(DASH_SPEED * dir, 0);
    this.body.setAllowGravity(false);
    this.emitDashEffect();
  }

  private emitDoubleJumpEffect(): void {
    for (let i = 0; i < 6; i++) {
      const particle = this.scene.add.circle(
        this.x + Phaser.Math.Between(-15, 15),
        this.y + 30,
        Phaser.Math.Between(3, 6),
        0xffcc00,
        0.8
      );
      this.scene.tweens.add({
        targets: particle,
        y: particle.y + 30,
        alpha: 0,
        scaleX: 0,
        scaleY: 0,
        duration: 400,
        ease: 'Power2',
        onComplete: () => particle.destroy(),
      });
    }
  }

  private emitDashEffect(): void {
    for (let i = 0; i < 4; i++) {
      const ghost = this.scene.add.sprite(this.x, this.y, 'fatman-idle');
      ghost.setScale(this.scaleX, this.scaleY);
      ghost.setFlipX(this.flipX);
      ghost.setAlpha(0.4);
      ghost.setTint(0x4488ff);
      this.scene.tweens.add({
        targets: ghost,
        alpha: 0,
        duration: 300,
        delay: i * 40,
        onComplete: () => ghost.destroy(),
      });
    }
  }

  private updateAnimation(): void {
    let animKey: string;

    switch (this.state) {
      case 'walk':
        animKey = 'fatman-walk';
        break;
      case 'run':
        animKey = 'fatman-run';
        break;
      case 'dash':
        animKey = 'fatman-rush';
        break;
      case 'skid':
        animKey = 'fatman-skid';
        break;
      case 'jump':
      case 'fall':
        animKey = 'fatman-jump';
        break;
      case 'double-jump':
        animKey = 'fatman-double-jump';
        break;
      case 'wall-slide':
      case 'climb':
        animKey = 'fatman-climb';
        break;
      case 'attack':
        animKey = 'fatman-attack';
        break;
      case 'crouch':
        animKey = 'fatman-crouch';
        break;
      case 'crawl':
        animKey = 'fatman-crawl';
        break;
      case 'idle':
      case 'hurt':
      case 'dead':
      default:
        animKey = 'fatman-idle';
    }

    if (this.anims.currentAnim?.key !== animKey) {
      this.play(animKey, true);
    }
  }

  private updateInvincibility(_delta: number): void {
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= _delta;
      this.setAlpha(Math.sin(this.invincibleTimer * 0.02) > 0 ? 1 : 0.3);
      if (this.invincibleTimer <= 0) {
        this.setAlpha(1);
        this.invincibleTimer = 0;
      }
    }
  }

  takeDamage(fromX: number): void {
    if (this.invincibleTimer > 0 || !this.alive) return;

    this.hp--;
    this.invincibleTimer = INVINCIBLE_DURATION;
    this.state = 'hurt';

    const knockDir = this.x < fromX ? -1 : 1;
    this.setVelocity(KNOCKBACK_X * knockDir, KNOCKBACK_Y);

    this.scene.cameras.main.shake(100, 0.01);

    this.scene.time.delayedCall(300, () => {
      if (this.alive) this.state = 'idle';
    });

    if (this.hp <= 0) {
      this.die();
    }

    this.scene.events.emit('player-damaged', this.hp, this.maxHP);
  }

  heal(amount: number): void {
    this.hp = Math.min(this.maxHP, this.hp + amount);
    this.scene.events.emit('player-healed', this.hp, this.maxHP);
  }

  die(): void {
    this.alive = false;
    this.state = 'dead';
    this.setVelocity(0, -300);
    this.setTint(0xff0000);
    this.body.setAllowGravity(true);

    this.scene.time.delayedCall(1500, () => {
      this.scene.events.emit('player-died');
    });
  }

  respawn(x: number, y: number): void {
    this.alive = true;
    this.hp = this.maxHP;
    this.state = 'idle';
    this.setPosition(x, y);
    this.setVelocity(0, 0);
    this.clearTint();
    this.setAlpha(1);
    this.invincibleTimer = INVINCIBLE_DURATION;
    this.scene.events.emit('player-healed', this.hp, this.maxHP);
  }

  unlockAbility(ability: keyof PlayerAbilities): void {
    this.abilities[ability] = true;
    this.scene.events.emit('ability-unlocked', ability);
  }

  get isInvincible(): boolean {
    return this.invincibleTimer > 0;
  }
}
