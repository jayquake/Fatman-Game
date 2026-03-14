import Phaser from 'phaser';
import { VintageFilmPipeline } from '../effects/VintageFilmPipeline';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.cameras.main;
    const barW = width * 0.6;
    const barH = 20;
    const barX = (width - barW) / 2;
    const barY = height / 2;

    const bg = this.add.graphics();
    bg.fillStyle(0x333355, 1);
    bg.fillRect(barX, barY, barW, barH);

    const fill = this.add.graphics();
    this.load.on('progress', (value: number) => {
      fill.clear();
      fill.fillStyle(0xffcc00, 1);
      fill.fillRect(barX + 2, barY + 2, (barW - 4) * value, barH - 4);
    });

    const loadText = this.add.text(width / 2, barY - 30, 'Loading...', {
      fontSize: '18px',
      color: '#cccccc',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.load.on('complete', () => {
      loadText.setText('Ready!');
    });

    this.load.spritesheet('fatman-idle', 'assets/sprites/fatman-idle.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-run', 'assets/sprites/fatman-run.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-rush', 'assets/sprites/fatman-rush.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-jump', 'assets/sprites/fatman-jump.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-double-jump', 'assets/sprites/fatman-double-jump.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-walk', 'assets/sprites/fatman-walk.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-skid', 'assets/sprites/fatman-skid.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-climb', 'assets/sprites/fatman-climb.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-attack', 'assets/sprites/fatman-attack.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-breakdance-combo', 'assets/sprites/fatman-breakdance-combo.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-crouch', 'assets/sprites/fatman-crouch.png', {
      frameWidth: 128,
      frameHeight: 128,
    });
    this.load.spritesheet('fatman-crawl', 'assets/sprites/fatman-crawl.png', {
      frameWidth: 128,
      frameHeight: 128,
    });

    this.load.spritesheet('enemy-grunt', 'assets/sprites/enemy-grunt.png', {
      frameWidth: 90,
      frameHeight: 90,
    });
    this.load.spritesheet('enemy-floater', 'assets/sprites/enemy-floater.png', {
      frameWidth: 77,
      frameHeight: 77,
    });
    this.load.spritesheet('enemy-boss', 'assets/sprites/enemy-boss.png', {
      frameWidth: 166,
      frameHeight: 166,
    });
    this.load.spritesheet('enemy-runner', 'assets/sprites/enemy-runner.png', {
      frameWidth: 90,
      frameHeight: 90,
    });
    this.load.spritesheet('enemy-spitter', 'assets/sprites/enemy-spitter.png', {
      frameWidth: 90,
      frameHeight: 90,
    });
    this.load.spritesheet('enemy-shield-guard', 'assets/sprites/enemy-shield-guard.png', {
      frameWidth: 100,
      frameHeight: 100,
    });
    this.load.spritesheet('enemy-mine-bug', 'assets/sprites/enemy-mine-bug.png', {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.load.image('enemy-spit-proj', 'assets/sprites/enemy-spit-proj.png');
    this.load.image('enemy-mine', 'assets/sprites/enemy-mine.png');

    this.load.image('tileset', 'assets/tiles/tileset.png');

    // --- Parallax background layers (8 rooms x 3 layers) ---
    const roomIds = ['entrance', 'corridor', 'shaft', 'cave', 'upper', 'boss', 'secret', 'final'];
    const layerNames = ['far', 'mid', 'near'] as const;
    for (const roomId of roomIds) {
      for (const layer of layerNames) {
        this.load.image(`bg-${roomId}-${layer}`, `assets/backgrounds/${roomId}-${layer}.png`);
      }
    }

    // --- Per-room tile textures ---
    const tileTypes = [
      'cobblestone', 'brick-wall', 'art-deco-platform', 'wood-floor',
      'peeling-wallpaper', 'cracked-plaster', 'broken-glass', 'dark-water',
      'shadow-wall',
    ];
    for (const t of tileTypes) {
      this.load.image(`tile-${t}`, `assets/tiles/${t}.png`);
    }

    // --- Prop / decoration sprites (base + variants where available) ---
    const propTypes = [
      'streetlamp', 'gramophone-save', 'vinyl-pickup', 'lightbulb',
      'wooden-door', 'fire-escape', 'park-bench', 'rain-puddle',
      'jazz-poster', 'saxophone', 'trash-can', 'pillar', 'velvet-curtain',
      'hanging-sign', 'newspaper-stack', 'drain-grate', 'window-glow', 'awning-stripe',
    ];
    const propVariants: Record<string, number> = {
      'streetlamp': 2, 'fire-escape': 2, 'jazz-poster': 2, 'lightbulb': 2,
      'pillar': 2, 'rain-puddle': 2, 'velvet-curtain': 2,
    };
    for (const p of propTypes) {
      this.load.image(`prop-${p}`, `assets/props/${p}.png`);
      const maxV = propVariants[p] ?? 1;
      for (let v = 2; v <= maxV; v++) {
        this.load.image(`prop-${p}-${v}`, `assets/props/${p}-${v}.png`);
      }
    }

    // --- CC0 VFX textures (Kenney particle pack) ---
    this.load.image('vfx-smoke-01', 'assets/vfx/kenney-particle-pack/PNG/smoke_01.png');
    this.load.image('vfx-smoke-03', 'assets/vfx/kenney-particle-pack/PNG/smoke_03.png');
    this.load.image('vfx-light-02', 'assets/vfx/kenney-particle-pack/PNG/light_02.png');
    this.load.image('vfx-circle-03', 'assets/vfx/kenney-particle-pack/PNG/circle_03.png');
    this.load.image('vfx-spark-03', 'assets/vfx/kenney-particle-pack/PNG/spark_03.png');

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.warn(`Asset not found (will use fallback): ${file.key}`);
    });
  }

  create(): void {
    if (this.game.renderer.type === Phaser.WEBGL) {
      const renderer = this.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
      const pipelineManager = renderer.pipelines as any;
      const hasVintage = Boolean(pipelineManager.postPipelineClasses?.has?.('VintageFilm'));
      if (!hasVintage) {
        renderer.pipelines.addPostPipeline('VintageFilm', VintageFilmPipeline);
      }
    }

    this.createAnimations();
    this.scene.start('TitleScene');
  }

  private createAnimations(): void {
    const fatmanAnims: Array<{
      key: string;
      texture: string;
      frameRate: number;
      repeat: number;
    }> = [
      { key: 'fatman-idle', texture: 'fatman-idle', frameRate: 4, repeat: -1 },
      { key: 'fatman-run', texture: 'fatman-run', frameRate: 12, repeat: -1 },
      { key: 'fatman-rush', texture: 'fatman-rush', frameRate: 14, repeat: -1 },
      { key: 'fatman-jump', texture: 'fatman-jump', frameRate: 10, repeat: 0 },
      { key: 'fatman-double-jump', texture: 'fatman-double-jump', frameRate: 10, repeat: 0 },
      { key: 'fatman-walk', texture: 'fatman-walk', frameRate: 8, repeat: -1 },
      { key: 'fatman-skid', texture: 'fatman-skid', frameRate: 8, repeat: 0 },
      { key: 'fatman-climb', texture: 'fatman-climb', frameRate: 8, repeat: -1 },
      { key: 'fatman-attack', texture: 'fatman-attack', frameRate: 11, repeat: 0 },
      { key: 'fatman-breakdance-combo', texture: 'fatman-breakdance-combo', frameRate: 11, repeat: 0 },
      { key: 'fatman-crouch', texture: 'fatman-crouch', frameRate: 6, repeat: -1 },
      { key: 'fatman-crawl', texture: 'fatman-crawl', frameRate: 8, repeat: -1 },
    ];

    for (const anim of fatmanAnims) {
      const tex = this.textures.get(anim.texture);
      const lastFrame = tex.frameTotal - 1;
      if (lastFrame < 0) continue;
      this.anims.create({
        key: anim.key,
        frames: this.anims.generateFrameNumbers(anim.texture, { start: 0, end: lastFrame }),
        frameRate: anim.frameRate,
        repeat: anim.repeat,
      });
    }

    this.anims.create({
      key: 'enemy-grunt-idle',
      frames: this.anims.generateFrameNumbers('enemy-grunt', { start: 0, end: 16 }),
      frameRate: 8,
      repeat: -1,
    });

    this.anims.create({
      key: 'enemy-floater-idle',
      frames: this.anims.generateFrameNumbers('enemy-floater', { start: 0, end: 16 }),
      frameRate: 8,
      repeat: -1,
    });

    this.anims.create({
      key: 'enemy-boss-idle',
      frames: this.anims.generateFrameNumbers('enemy-boss', { start: 0, end: 16 }),
      frameRate: 7,
      repeat: -1,
    });

    this.anims.create({
      key: 'enemy-runner-idle',
      frames: this.anims.generateFrameNumbers('enemy-runner', { start: 0, end: 16 }),
      frameRate: 10,
      repeat: -1,
    });

    this.anims.create({
      key: 'enemy-spitter-idle',
      frames: this.anims.generateFrameNumbers('enemy-spitter', { start: 0, end: 16 }),
      frameRate: 8,
      repeat: -1,
    });

    this.anims.create({
      key: 'enemy-shield-guard-idle',
      frames: this.anims.generateFrameNumbers('enemy-shield-guard', { start: 0, end: 16 }),
      frameRate: 7,
      repeat: -1,
    });

    this.anims.create({
      key: 'enemy-mine-bug-idle',
      frames: this.anims.generateFrameNumbers('enemy-mine-bug', { start: 0, end: 16 }),
      frameRate: 9,
      repeat: -1,
    });
  }
}
