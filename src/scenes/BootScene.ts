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
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-run', 'assets/sprites/fatman-run.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-jump', 'assets/sprites/fatman-jump.png', {
      frameWidth: 160,
      frameHeight: 215,
    });
    this.load.spritesheet('fatman-walk', 'assets/sprites/fatman-walk.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-attack', 'assets/sprites/fatman-attack.png', {
      frameWidth: 320,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-breakdance-combo', 'assets/sprites/fatman-breakdance-combo.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-belly-bounce', 'assets/sprites/fatman-belly-bounce.png', {
      frameWidth: 160,
      frameHeight: 361,
    });
    this.load.spritesheet('fatman-dash', 'assets/sprites/fatman-dash.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-skid', 'assets/sprites/fatman-skid.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-crouch', 'assets/sprites/fatman-crouch.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-crawl', 'assets/sprites/fatman-crawl.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-wall-slide', 'assets/sprites/fatman-wall-slide.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-double-jump', 'assets/sprites/fatman-double-jump.png', {
      frameWidth: 160,
      frameHeight: 215,
    });
    this.load.spritesheet('fatman-fall', 'assets/sprites/fatman-fall.png', {
      frameWidth: 160,
      frameHeight: 215,
    });
    this.load.spritesheet('fatman-hurt', 'assets/sprites/fatman-hurt.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('fatman-dead', 'assets/sprites/fatman-dead.png', {
      frameWidth: 160,
      frameHeight: 160,
    });

    this.load.spritesheet('enemy-grunt-tracksuit', 'assets/sprites/enemy-grunt-tracksuit.png', {
      frameWidth: 160,
      frameHeight: 160,
    });
    this.load.spritesheet('enemy-grunt-street', 'assets/sprites/enemy-grunt-street.png', {
      frameWidth: 160,
      frameHeight: 160,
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
    this.load.spritesheet('enemy-lackey', 'assets/sprites/enemy-lackey.png', {
      frameWidth: 90,
      frameHeight: 90,
    });
    this.load.image('enemy-spit-proj', 'assets/sprites/enemy-spit-proj.png');
    this.load.image('enemy-mine', 'assets/sprites/enemy-mine.png');

    const peanutManSheets = ['idle', 'walk', 'shoot', 'jump', 'stomp', 'hurt', 'death'];
    for (const state of peanutManSheets) {
      this.load.spritesheet(`peanut-man-${state}`, `assets/sprites/peanut-man-${state}.png`, {
        frameWidth: 200,
        frameHeight: 200,
      });
    }

    this.load.image('tileset', 'assets/tiles/tileset.png');

    // --- Title / intro ---
    this.load.image('fatman-intro', 'assets/fatman-intro.png');
    this.load.image('album-ciao', 'assets/album-ciao.png');
    this.load.audio('music-ciao', 'assets/music/Ciao.mp3');

    // --- Static background for entrance ---
    this.load.image('bg-entrance-static', 'assets/backgrounds/entrance-far.png');

    // --- Parallax background layers (alley starting rooms + remaining 7 rooms x 3 layers) ---
    const roomIds = [
      'alley-1', 'alley-2', 'alley-3', 'alley-4', 'alley-5',
      'corridor', 'shaft', 'cave', 'upper', 'boss', 'secret', 'final',
    ];
    const layerNames = ['far', 'mid', 'near'] as const;
    for (const roomId of roomIds) {
      for (const layer of layerNames) {
        this.load.image(`bg-${roomId}-${layer}`, `assets/backgrounds/${roomId}-${layer}.png`);
      }
    }

    // --- StreetTile for alley ground ---
    this.load.image('tile-street', 'assets/tiles/street-tile.png');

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
      { key: 'fatman-jump', texture: 'fatman-jump', frameRate: 10, repeat: 0 },
      { key: 'fatman-walk', texture: 'fatman-walk', frameRate: 8, repeat: -1 },
      { key: 'fatman-attack', texture: 'fatman-attack', frameRate: 11, repeat: 0 },
      { key: 'fatman-breakdance-combo', texture: 'fatman-breakdance-combo', frameRate: 11, repeat: 0 },
      { key: 'fatman-belly-bounce', texture: 'fatman-belly-bounce', frameRate: 10, repeat: 0 },
      { key: 'fatman-dash', texture: 'fatman-dash', frameRate: 14, repeat: 0 },
      { key: 'fatman-skid', texture: 'fatman-skid', frameRate: 10, repeat: 0 },
      { key: 'fatman-crawl', texture: 'fatman-crawl', frameRate: 6, repeat: -1 },
      { key: 'fatman-wall-slide', texture: 'fatman-wall-slide', frameRate: 6, repeat: -1 },
      { key: 'fatman-double-jump', texture: 'fatman-double-jump', frameRate: 12, repeat: 0 },
      { key: 'fatman-fall', texture: 'fatman-fall', frameRate: 8, repeat: -1 },
      { key: 'fatman-hurt', texture: 'fatman-hurt', frameRate: 12, repeat: 0 },
      { key: 'fatman-dead', texture: 'fatman-dead', frameRate: 8, repeat: 0 },
    ];

    for (const anim of fatmanAnims) {
      const tex = this.textures.get(anim.texture);
      const lastFrame = tex.frameTotal - 2;
      if (lastFrame < 0) continue;
      this.anims.create({
        key: anim.key,
        frames: this.anims.generateFrameNumbers(anim.texture, { start: 0, end: lastFrame }),
        frameRate: anim.frameRate,
        repeat: anim.repeat,
      });
    }

    this.anims.create({
      key: 'fatman-run-start',
      frames: this.anims.generateFrameNumbers('fatman-run', { start: 0, end: 2 }),
      frameRate: 12,
      repeat: 0,
    });
    this.anims.create({
      key: 'fatman-run-loop',
      frames: this.anims.generateFrameNumbers('fatman-run', { start: 0, end: 9 }),
      frameRate: 12,
      repeat: -1,
    });
    this.anims.create({
      key: 'fatman-run-stop',
      frames: this.anims.generateFrameNumbers('fatman-run', { start: 8, end: 9 }),
      frameRate: 12,
      repeat: 0,
    });

    const crouchTex = this.textures.get('fatman-crouch');
    if (crouchTex.frameTotal > 1) {
      this.anims.create({
        key: 'fatman-crouch-enter',
        frames: this.anims.generateFrameNumbers('fatman-crouch', { start: 0, end: 2 }),
        frameRate: 8,
        repeat: 0,
      });
      this.anims.create({
        key: 'fatman-crouch-hold',
        frames: this.anims.generateFrameNumbers('fatman-crouch', { start: 3, end: 4 }),
        frameRate: 8,
        repeat: -1,
      });
      this.anims.create({
        key: 'fatman-crouch-exit',
        frames: this.anims.generateFrameNumbers('fatman-crouch', { start: 5, end: 7 }),
        frameRate: 8,
        repeat: 0,
      });
    }

    // Tracksuit grunt (11 frames total): walk 0-3, telegraph 4-5, punch 6-9, hurt 10
    this.anims.create({
      key: 'enemy-grunt-tracksuit-walk',
      frames: this.anims.generateFrameNumbers('enemy-grunt-tracksuit', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'enemy-grunt-tracksuit-attack',
      frames: this.anims.generateFrameNumbers('enemy-grunt-tracksuit', { start: 4, end: 9 }),
      frameRate: 11,
      repeat: 0,
    });
    this.anims.create({
      key: 'enemy-grunt-tracksuit-hurt',
      frames: this.anims.generateFrameNumbers('enemy-grunt-tracksuit', { start: 10, end: 10 }),
      frameRate: 8,
      repeat: 0,
    });
    // Street grunt (9 frames): walk 0-4, idle 5-8
    this.anims.create({
      key: 'enemy-grunt-street-walk',
      frames: this.anims.generateFrameNumbers('enemy-grunt-street', { start: 0, end: 4 }),
      frameRate: 8,
      repeat: -1,
    });
    this.anims.create({
      key: 'enemy-grunt-street-idle',
      frames: this.anims.generateFrameNumbers('enemy-grunt-street', { start: 5, end: 8 }),
      frameRate: 6,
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

    this.anims.create({
      key: 'enemy-lackey-idle',
      frames: this.anims.generateFrameNumbers('enemy-lackey', { start: 0, end: 11 }),
      frameRate: 10,
      repeat: -1,
    });

    const peanutAnims: Array<{ state: string; frameRate: number; repeat: number }> = [
      { state: 'idle', frameRate: 4, repeat: -1 },
      { state: 'walk', frameRate: 8, repeat: -1 },
      { state: 'shoot', frameRate: 10, repeat: 0 },
      { state: 'jump', frameRate: 8, repeat: 0 },
      { state: 'stomp', frameRate: 8, repeat: 0 },
      { state: 'hurt', frameRate: 8, repeat: 0 },
      { state: 'death', frameRate: 6, repeat: 0 },
    ];
    for (const pa of peanutAnims) {
      const texKey = `peanut-man-${pa.state}`;
      const tex = this.textures.get(texKey);
      const lastFrame = tex.frameTotal - 2;
      if (lastFrame < 0) continue;
      this.anims.create({
        key: texKey,
        frames: this.anims.generateFrameNumbers(texKey, { start: 0, end: lastFrame }),
        frameRate: pa.frameRate,
        repeat: pa.repeat,
      });
    }
  }
}
