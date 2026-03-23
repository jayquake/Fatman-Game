import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Enemy, type EnemyType } from '../entities/Enemy';
import { PeanutManBoss } from '../entities/PeanutManBoss';
import { Collectible, type CollectibleType } from '../entities/Collectible';
import { type RoomDef, type RoomDecoration, buildRooms, TILE_SIZE } from '../systems/RoomManager';
import { SaveManager, type SaveData } from '../systems/SaveManager';
import { MinimapManager } from '../systems/MinimapManager';

export const ROOM_NAMES: Record<string, string> = {
  'alley-1': 'Back Alley',
  'alley-2': 'Dim Passage',
  'alley-3': 'Wet Pavement',
  'alley-4': 'Narrow Way',
  'alley-5': 'Dead End',
  'entrance': 'The Lonesome Foyer',
  'corridor': 'Blue Fog Alley',
  'shaft': 'The Weeping Stairwell',
  'cave': 'The Drowned Basement',
  'upper': 'Rooftop Solitude',
  'boss': 'The Empty Ballroom',
  'secret': 'The Forgotten Record Shop',
  'final': 'The Last Song',
  'peanut-boss': 'The Peanut Gallery',
  'training': 'Training Arena',
};

/** Vertical padding so the camera can center on the player without clamping at room edges. */
const CAMERA_BOUNDS_PAD = 120;

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private enemies: Enemy[] = [];
  private enemyProjectiles: Phaser.Physics.Arcade.Sprite[] = [];
  private enemyMines: Array<{ sprite: Phaser.Physics.Arcade.Sprite; explodeAt: number }> = [];
  private collectibles: Collectible[] = [];
  private roomMap?: Phaser.Tilemaps.Tilemap;
  private hazardMap?: Phaser.Tilemaps.Tilemap;
  private solidLayer?: Phaser.Tilemaps.TilemapLayer;
  private hazardLayer?: Phaser.Tilemaps.TilemapLayer;
  private doorZones: Phaser.GameObjects.Zone[] = [];

  private rooms: RoomDef[] = [];
  private currentRoom!: RoomDef;
  private minimap!: MinimapManager;

  private saveData!: SaveData;
  private lastSaveX = 100;
  private lastSaveY = 300;

  private debugMode = false;
  private debugGraphics?: Phaser.GameObjects.Graphics;
  private upKey?: Phaser.Input.Keyboard.Key;

  private transitioning = false;
  private doorCooldownUntil = 0;

  private parallaxLayers: Phaser.GameObjects.TileSprite[] = [];
  private parallaxFactors: number[] = [];
  private imageSpanningSprites: Phaser.GameObjects.Sprite[] = [];
  private groundOverlay?: Phaser.GameObjects.TileSprite;
  private atmosphereBands: Phaser.GameObjects.Rectangle[] = [];
  private ambientEmitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private lightSprites: Phaser.GameObjects.Arc[] = [];
  private paused = false;
  private pauseOverlay?: Phaser.GameObjects.Container;
  private peanutManBoss?: PeanutManBoss;
  private attackHitTargets = new Set<Phaser.GameObjects.GameObject>();
  private lastPlayerAttackId = -1;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    if (this.game.renderer.type === Phaser.WEBGL) {
      this.cameras.main.setPostPipeline('VintageFilm');
    }

    this.rooms = buildRooms();
    this.saveData = SaveManager.load() ?? SaveManager.createDefault();

    const startRoom = this.rooms.find(r => r.id === this.saveData.roomId) ?? this.rooms[0];
    this.loadRoom(startRoom, this.saveData.spawnX, this.saveData.spawnY);

    this.minimap = new MinimapManager(this, this.rooms);
    this.minimap.loadVisited(this.saveData.visitedRooms);
    this.minimap.setCurrentRoom(startRoom.id);

    this.scene.launch('UIScene');

    this.setupEvents();
    this.setupDebugToggle();
    this.upKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.UP);

    this.cameras.main.fadeIn(500);

    this.exposeTrainingAPI();
  }

  /**
   * Exposes `window.__FATMAN_TRAINING` — a Playwright-friendly API for
   * spawning enemies, resetting player state, and warping to the training arena.
   */
  private exposeTrainingAPI(): void {
    const scene = this;
    const api = {
      /** Warp to the training arena with full HP and all abilities. */
      warp: () => {
        const room = scene.rooms.find(r => r.id === 'training');
        if (!room) return 'training room not found';
        scene.saveData.hp = scene.saveData.maxHP;
        scene.loadRoom(room, 4 * TILE_SIZE, 11 * TILE_SIZE);
        scene.minimap.setCurrentRoom('training');
        scene.player.abilities = { wallJump: true, doubleJump: true, dash: true };
        return 'warped to training';
      },
      /** Spawn an enemy relative to the player. dx/dy are pixel offsets from the player. */
      spawn: (type: EnemyType, dx = 200, dy = 0) => {
        const x = scene.player.x + dx;
        const y = scene.player.y + dy;
        const enemy = new Enemy(scene, x, y, type);
        const s = scene.currentRoom.playerScale ?? 1;
        if (s !== 1) enemy.setScale(enemy.scaleX * s);
        scene.enemies.push(enemy);
        if (scene.solidLayer) {
          scene.physics.add.collider(enemy, scene.solidLayer);
          enemy.setSolidLayer(scene.solidLayer);
        }
        return { type, x: Math.round(x), y: Math.round(y), hp: enemy.hp };
      },
      /** Clear all enemies from the current room. */
      clearEnemies: () => {
        for (const e of scene.enemies) { if (e.active) e.destroy(); }
        scene.enemies = [];
        return 'enemies cleared';
      },
      /** Reset player: full HP, clear timers, teleport to spawn. */
      resetPlayer: () => {
        scene.player.hp = scene.player.maxHP;
        scene.player.setPosition(4 * TILE_SIZE, 11 * TILE_SIZE);
        scene.player.setVelocity(0, 0);
        return { hp: scene.player.hp, maxHP: scene.player.maxHP };
      },
      /** Set player abilities. Pass partial object, e.g. { dash: true }. */
      setAbilities: (a: Partial<typeof scene.player.abilities>) => {
        Object.assign(scene.player.abilities, a);
        return scene.player.abilities;
      },
      /** Set player HP directly. */
      setHP: (hp: number, maxHP?: number) => {
        if (maxHP !== undefined) scene.player.maxHP = maxHP;
        scene.player.hp = hp;
        scene.events.emit('player-healed', scene.player.hp, scene.player.maxHP);
        return { hp: scene.player.hp, maxHP: scene.player.maxHP };
      },
      /** Get a snapshot of the current combat state. */
      status: () => {
        const p = scene.player;
        const alive = scene.enemies.filter(e => e.alive);
        return {
          room: scene.currentRoom.id,
          player: {
            x: Math.round(p.x), y: Math.round(p.y),
            vx: Math.round(p.body.velocity.x), vy: Math.round(p.body.velocity.y),
            hp: p.hp, maxHP: p.maxHP, state: p.state,
            anim: p.anims?.currentAnim?.key,
            facingRight: p.facingRight,
            combo: p.comboStage,
            abilities: p.abilities,
          },
          enemies: alive.map(e => ({
            type: e.enemyType, x: Math.round(e.x), y: Math.round(e.y),
            hp: e.hp, maxHP: e.maxHP, alive: e.alive,
          })),
        };
      },
    };
    (window as any).__FATMAN_TRAINING = api;
  }

  private loadRoom(room: RoomDef, playerX: number, playerY: number): void {
    this.clearRoom();
    this.currentRoom = room;

    if (room.bgColor !== undefined) {
      this.cameras.main.setBackgroundColor(room.bgColor);
    }

    this.buildTilemap(room);
    this.createGroundOverlay(room);
    this.spawnEnemies(room);
    this.spawnPeanutManBoss(room);
    this.spawnCollectibles(room);
    this.createDoorZones(room);
    this.createSavePoint(room);
    this.createParallaxBg(room);
    this.createAtmosphere(room);
    this.createAmbientVfx(room);
    this.createLightSources(room);
    this.createDecorations(room);

    this.player = new Player(this, playerX, playerY);
    this.player.hp = this.saveData.hp;
    this.player.maxHP = this.saveData.maxHP;
    this.player.abilities = { ...this.saveData.abilities };

    if (room.playerScale && room.playerScale !== 1.0) {
      const s = room.playerScale;
      this.player.setBaseScale(0.56 * s);
      this.player.body.setSize(60, 90);
      this.player.body.setOffset(50, 58);
    }

    if (this.solidLayer) {
      this.physics.add.collider(this.player, this.solidLayer);
    }

    this.cameras.main.setZoom(1.0);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, 0, -20);
    this.cameras.main.setBounds(
      0,
      -CAMERA_BOUNDS_PAD,
      room.width,
      room.height + CAMERA_BOUNDS_PAD * 2,
    );
    this.physics.world.setBounds(0, 0, room.width, room.height);

    this.events.emit('player-healed', this.player.hp, this.player.maxHP);
    this.events.emit('room-changed', room.id, ROOM_NAMES[room.id] ?? room.id);
  }

  private clearRoom(): void {
    this.roomMap = undefined;
    this.hazardMap = undefined;
    this.solidLayer = undefined;
    this.hazardLayer = undefined;

    for (const e of this.enemies) {
      if (e.active) e.destroy();
    }
    this.enemies = [];

    for (const projectile of this.enemyProjectiles) {
      if (projectile.active) projectile.destroy();
    }
    this.enemyProjectiles = [];

    for (const mine of this.enemyMines) {
      if (mine.sprite.active) mine.sprite.destroy();
    }
    this.enemyMines = [];

    for (const c of this.collectibles) {
      if (c.active) c.destroy();
    }
    this.collectibles = [];

    for (const z of this.doorZones) z.destroy();
    this.doorZones = [];

    for (const tl of this.parallaxLayers) {
      if (tl.active) tl.destroy();
    }
    this.parallaxLayers = [];
    this.parallaxFactors = [];

    for (const sprite of this.imageSpanningSprites) {
      if (sprite.active) sprite.destroy();
    }
    this.imageSpanningSprites = [];

    if (this.groundOverlay) {
      this.groundOverlay.destroy();
      this.groundOverlay = undefined;
    }

    for (const band of this.atmosphereBands) {
      if (band.active) band.destroy();
    }
    this.atmosphereBands = [];

    for (const emitter of this.ambientEmitters) {
      if (emitter.active) emitter.destroy();
    }
    this.ambientEmitters = [];

    for (const light of this.lightSprites) {
      if (light.active) light.destroy();
    }
    this.lightSprites = [];

    if (this.peanutManBoss) {
      if (this.peanutManBoss.active) this.peanutManBoss.destroy();
      this.peanutManBoss = undefined;
    }

    this.attackHitTargets.clear();
    this.lastPlayerAttackId = -1;

    if (this.player) {
      this.player.destroy();
    }

    this.children.each(child => {
      if (child !== this.debugGraphics && child.getData?.('type') !== 'persistent') {
        child.destroy();
      }
    });
  }

  private buildTilemap(room: RoomDef): void {
    const platformTex = (room.tileTheme?.platform && this.textures.exists(room.tileTheme.platform))
      ? room.tileTheme.platform
      : 'tileset';
    const spikeTex = (room.tileTheme?.spike && this.textures.exists(room.tileTheme.spike))
      ? room.tileTheme.spike
      : 'tileset';

    this.roomMap = this.make.tilemap({
      data: room.tilemapData.solidLayer,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    const solidTileset = this.roomMap.addTilesetImage(platformTex, platformTex, TILE_SIZE, TILE_SIZE, 0, 0, 1);
    if (!solidTileset) {
      throw new Error(`Could not create tileset for solid layer: ${platformTex}`);
    }

    const solidLayer = this.roomMap.createLayer(0, solidTileset, 0, 0);
    if (!solidLayer) {
      throw new Error('Could not create solid tilemap layer');
    }
    this.solidLayer = solidLayer;
    this.solidLayer.setDepth(0);
    this.solidLayer.setCollisionBetween(1, 1024, true);

    this.hazardMap = this.make.tilemap({
      data: room.tilemapData.hazardLayer,
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    const hazardTileset = this.hazardMap.addTilesetImage(spikeTex, spikeTex, TILE_SIZE, TILE_SIZE, 0, 0, 1);
    if (!hazardTileset) {
      throw new Error(`Could not create tileset for hazard layer: ${spikeTex}`);
    }

    const hazardLayer = this.hazardMap.createLayer(0, hazardTileset, 0, 0);
    if (!hazardLayer) {
      throw new Error('Could not create hazard tilemap layer');
    }
    this.hazardLayer = hazardLayer;
    this.hazardLayer.setDepth(0);

    if (spikeTex === 'tileset') {
      this.hazardLayer.setTint(0xcc4444);
    }
  }

  private createGroundOverlay(room: RoomDef): void {
    if (room.tileTheme?.platform !== 'tile-street') return;
    if (!this.textures.exists('tile-street')) return;

    if (this.solidLayer) {
      this.solidLayer.setAlpha(0);
    }

    const tex = this.textures.get('tile-street').getSourceImage();
    const tileH = tex.height;

    const groundY = room.groundLineY ?? (room.tilemapData.rows - 2) * TILE_SIZE;
    const overlap = 24;

    const ts = this.add.tileSprite(
      room.width / 2,
      groundY - overlap + tileH / 2,
      room.width,
      tileH,
      'tile-street',
    );
    ts.setDepth(1);
    this.groundOverlay = ts;
  }

  private spawnEnemies(room: RoomDef): void {
    const s = room.playerScale ?? 1;
    for (const eDef of room.enemies) {
      const enemy = new Enemy(this, eDef.x, eDef.y, eDef.type);
      if (s !== 1) enemy.setScale(enemy.scaleX * s);
      this.enemies.push(enemy);
      if (this.solidLayer) {
        this.physics.add.collider(enemy, this.solidLayer);
        enemy.setSolidLayer(this.solidLayer);
      }
    }
  }

  private spawnPeanutManBoss(room: RoomDef): void {
    if (room.id !== 'peanut-boss') return;

    const boss = new PeanutManBoss(this, 22 * TILE_SIZE, 10 * TILE_SIZE);
    this.peanutManBoss = boss;

    if (this.solidLayer) {
      this.physics.add.collider(boss, this.solidLayer);
      boss.setSolidLayer(this.solidLayer);
    }
  }

  private spawnCollectibles(room: RoomDef): void {
    const s = this.currentRoom.playerScale ?? 1;
    for (const cDef of room.collectibles) {
      if (this.saveData.collectedItems.includes(cDef.id)) continue;
      const collectible = new Collectible(this, cDef.x, cDef.y, cDef.type);
      collectible.setData('collectId', cDef.id);
      if (s !== 1) collectible.setScale(s);
      this.collectibles.push(collectible);
    }
  }

  private createDoorZones(room: RoomDef): void {
    for (const door of room.doors) {
      const zone = this.add.zone(
        door.x + door.width / 2,
        door.y + door.height / 2,
        door.width,
        door.height
      );
      this.physics.add.existing(zone, true);
      zone.setData('door', door);
      this.doorZones.push(zone);
    }
  }

  private createSavePoint(room: RoomDef): void {
    if (!room.savePoint) return;
    const { x, y } = room.savePoint;
    const s = room.playerScale ?? 1;

    const glowR = 12 * s;
    const coreR = 6 * s;
    const glow = this.add.circle(x, y, glowR, 0xffcc00, 0.3);
    const core = this.add.circle(x, y, coreR, 0xffcc00, 0.8);

    this.tweens.add({
      targets: glow,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0.1,
      duration: 1200,
      yoyo: true,
      repeat: -1,
    });

    if (this.textures.exists('vfx-circle-03')) {
      const shimmer = this.add.particles(x, y, 'vfx-circle-03', {
        quantity: 1,
        frequency: 600,
        lifespan: { min: 1000, max: 1800 },
        speedX: { min: -8, max: 8 },
        speedY: { min: -20, max: -8 },
        scale: { start: 0.06 * s, end: 0.02 * s },
        alpha: { start: 0.4, end: 0 },
        blendMode: 'ADD',
        tint: [0xffcc00, 0xffe066],
      });
      shimmer.setDepth(2);
    }

    const label = this.add.text(x, y - 20 * s, 'SAVE', {
      fontSize: `${Math.round(8 * s)}px`,
      fontFamily: 'monospace',
      color: '#ffcc00',
    }).setOrigin(0.5);

    const zoneSize = 40 * s;
    const saveZone = this.add.zone(x, y, zoneSize, zoneSize);
    this.physics.add.existing(saveZone, true);
    saveZone.setData('isSavePoint', true);
    saveZone.setData('saveX', x);
    saveZone.setData('saveY', y);
    this.doorZones.push(saveZone);
  }

  private createParallaxBg(room: RoomDef): void {
    this.parallaxLayers = [];
    this.parallaxFactors = [];
    this.imageSpanningSprites = [];

    if (room.id === 'entrance') {
      if (this.textures.exists('bg-entrance-static')) {
        const viewW = this.cameras.main.width;
        const viewH = this.cameras.main.height;
        const ts = this.add.tileSprite(viewW / 2, viewH / 2, viewW, viewH, 'bg-entrance-static');
        ts.setScrollFactor(0);
        ts.setDepth(-10);
        ts.setAlpha(1.0);
        const tex = this.textures.get('bg-entrance-static').getSourceImage();
        const scale = viewH / tex.height;
        ts.setTileScale(scale, scale);
      }
      return;
    }

    if (!room.bgLayers) {
      this.createFallbackParallaxBg(room);
      return;
    }

    const hasLayers = [room.bgLayers.far, room.bgLayers.mid, room.bgLayers.near]
      .some(k => this.textures.exists(k));
    if (!hasLayers) {
      this.createFallbackParallaxBg(room);
      return;
    }

    if (room.imageSpanning) {
      this.createImageSpanningParallax(room);
    } else {
      this.createTiledParallax(room);
    }
  }

  private createImageSpanningParallax(room: RoomDef): void {
    const bg = room.bgLayers!;
    const sceneH = room.groundLineY ?? room.height;

    // Mid layer: full-size Sprite in world space -- the image IS the level
    if (this.textures.exists(bg.mid)) {
      const tex = this.textures.get(bg.mid).getSourceImage();
      const scaleX = room.width / tex.width;
      const midSprite = this.add.sprite(room.width / 2, (tex.height * scaleX) / 2, bg.mid);
      midSprite.setDepth(-9);
      midSprite.setScrollFactor(1.0);
      midSprite.setOrigin(0.5, 0.5);
      midSprite.setScale(scaleX, scaleX);
      this.imageSpanningSprites.push(midSprite);
    }

    if (this.textures.exists(bg.far)) {
      const tex = this.textures.get(bg.far).getSourceImage();
      const scaleX = room.width / tex.width;
      const farSprite = this.add.sprite(room.width / 2, (tex.height * scaleX) / 2, bg.far);
      farSprite.setDepth(-10);
      farSprite.setScrollFactor(0.85, 1.0);
      farSprite.setOrigin(0.5, 0.5);
      farSprite.setScale(scaleX, scaleX);
      farSprite.setAlpha(0.15);
      this.imageSpanningSprites.push(farSprite);
    }

    if (this.textures.exists(bg.near)) {
      const tex = this.textures.get(bg.near).getSourceImage();
      const scaleX = room.width / tex.width;
      const nearSprite = this.add.sprite(room.width / 2, (tex.height * scaleX) / 2, bg.near);
      nearSprite.setDepth(-7);
      nearSprite.setScrollFactor(1.05, 1.0);
      nearSprite.setOrigin(0.5, 0.5);
      nearSprite.setScale(scaleX, scaleX);
      nearSprite.setAlpha(0.12);
      this.imageSpanningSprites.push(nearSprite);
    }
  }

  private createTiledParallax(room: RoomDef): void {
    const bg = room.bgLayers!;
    const roomFactors = room.id === 'corridor'
      ? { far: 0.08, mid: 0.26, near: 0.62 }
      : { far: 0.1, mid: 0.3, near: 0.6 };

    const layerConfig = [
      { key: bg.far, factor: roomFactors.far, depth: -10 },
      { key: bg.mid, factor: roomFactors.mid, depth: -9 },
      { key: bg.near, factor: roomFactors.near, depth: -8 },
    ];

    const viewW = this.cameras.main.width;
    const viewH = this.cameras.main.height;

    for (const cfg of layerConfig) {
      if (!this.textures.exists(cfg.key)) continue;

      const ts = this.add.tileSprite(viewW / 2, viewH / 2, viewW, viewH, cfg.key);
      ts.setScrollFactor(0);
      ts.setDepth(cfg.depth);

      if (cfg.depth === -10) {
        ts.setAlpha(1.0);
      } else if (cfg.depth === -9) {
        ts.setAlpha(0.35);
        ts.setBlendMode(Phaser.BlendModes.MULTIPLY);
      } else if (cfg.depth === -8) {
        ts.setAlpha(0.25);
        ts.setBlendMode(Phaser.BlendModes.SCREEN);
      }

      const tex = this.textures.get(cfg.key).getSourceImage();
      const scale = viewH / tex.height;
      ts.setTileScale(scale, scale);

      this.parallaxLayers.push(ts);
      this.parallaxFactors.push(cfg.factor);
    }
  }

  private createAtmosphere(room: RoomDef): void {
    const isAlley = room.imageSpanning === true;
    if (!isAlley && room.id !== 'entrance' && room.id !== 'corridor') return;

    const bandColor = isAlley ? 0x1a2030 : 0x95a9b5;
    const lowColor = isAlley ? 0x151c28 : 0x7a8e9a;
    const topAlpha = isAlley ? 0.06 : 0.08;
    const lowAlpha = isAlley ? 0.10 : 0.12;

    const topBand = this.add.rectangle(room.width / 2, room.height * 0.28, room.width + 320, 130, bandColor, topAlpha);
    topBand.setDepth(-7);
    topBand.setScrollFactor(0.2, 0.2);

    const lowBand = this.add.rectangle(room.width / 2, room.height * 0.78, room.width + 320, 150, lowColor, lowAlpha);
    lowBand.setDepth(-6);
    lowBand.setScrollFactor(0.35, 0.25);

    this.tweens.add({
      targets: topBand,
      alpha: { from: topAlpha * 0.5, to: topAlpha * 1.5 },
      duration: 4200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: lowBand,
      alpha: { from: lowAlpha * 0.7, to: lowAlpha * 1.4 },
      duration: 3800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.atmosphereBands.push(topBand, lowBand);
  }

  private createAmbientVfx(room: RoomDef): void {
    const isAlley = room.imageSpanning === true;
    if (!isAlley && room.id !== 'entrance' && room.id !== 'corridor') return;
    if (!this.textures.exists('vfx-smoke-01') || !this.textures.exists('vfx-light-02')) return;

    const groundY = room.groundLineY ?? room.height;

    const smoke = this.add.particles(room.width / 2, groundY - 30, 'vfx-smoke-01', {
      quantity: 1,
      frequency: isAlley ? 500 : 380,
      lifespan: { min: 1800, max: 2800 },
      speedX: { min: -10, max: 10 },
      speedY: { min: -32, max: -18 },
      scale: { start: isAlley ? 0.08 : 0.06, end: isAlley ? 0.28 : 0.24 },
      alpha: { start: isAlley ? 0.10 : 0.16, end: 0 },
      rotate: { min: -30, max: 30 },
      blendMode: 'NORMAL',
      tint: isAlley ? [0x2a3040, 0x1e2832] : [0xb8c2c9, 0xaab6be],
    });
    smoke.setDepth(-5);
    smoke.setScrollFactor(isAlley ? 0.8 : 0.45, isAlley ? 0.8 : 0.45);

    const motes = this.add.particles(room.width / 2, groundY * 0.5, 'vfx-light-02', {
      quantity: 1,
      frequency: isAlley ? 220 : 140,
      lifespan: { min: 2200, max: 3600 },
      speedX: { min: -22, max: 22 },
      speedY: { min: -6, max: 6 },
      scale: { start: 0.04, end: 0.01 },
      alpha: { start: isAlley ? 0.08 : 0.12, end: 0 },
      blendMode: 'ADD',
      tint: isAlley ? [0xffe8a8, 0xffd488] : [0xfff4c6, 0xffe8a8],
    });
    motes.setDepth(-4);
    motes.setScrollFactor(isAlley ? 0.5 : 0.2, isAlley ? 0.5 : 0.2);

    this.ambientEmitters.push(smoke, motes);

    if (isAlley && this.textures.exists('vfx-smoke-03')) {
      const haze = this.add.particles(room.width / 2, groundY * 0.65, 'vfx-smoke-03', {
        quantity: 1,
        frequency: 800,
        lifespan: { min: 3000, max: 5000 },
        speedX: { min: -6, max: 6 },
        speedY: { min: -4, max: 4 },
        scale: { start: 0.15, end: 0.35 },
        alpha: { start: 0.06, end: 0 },
        rotate: { min: -10, max: 10 },
        blendMode: 'NORMAL',
        tint: [0x1a2030, 0x252e3e],
      });
      haze.setDepth(-5);
      haze.setScrollFactor(0.6, 0.6);
      this.ambientEmitters.push(haze);
    }
  }

  private createLightSources(room: RoomDef): void {
    if (!room.lightSources || room.lightSources.length === 0) return;

    for (const ls of room.lightSources) {
      const light = this.add.circle(ls.x, ls.y, ls.radius, ls.color, ls.intensity);
      light.setDepth(-6);
      light.setBlendMode(Phaser.BlendModes.ADD);

      this.tweens.add({
        targets: light,
        alpha: { from: ls.intensity, to: ls.intensity * 0.6 },
        scaleX: { from: 1.0, to: 1.05 },
        scaleY: { from: 1.0, to: 1.05 },
        duration: Phaser.Math.Between(1800, 2800),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      this.lightSprites.push(light);
    }
  }

  private createFallbackParallaxBg(room: RoomDef): void {
    const bgColor = room.bgColor ?? 0x1a1a2e;
    const r = (bgColor >> 16) & 0xff;
    const g = (bgColor >> 8) & 0xff;
    const b = bgColor & 0xff;

    for (let layer = 0; layer < 3; layer++) {
      const graphics = this.add.graphics();
      graphics.setDepth(-10 + layer);
      graphics.setScrollFactor(0.1 + layer * 0.15);

      const shade = 1 - layer * 0.15;
      const lr = Math.round(r * shade);
      const lg = Math.round(g * shade);
      const lb = Math.round(b * shade);
      const color = (lr << 16) | (lg << 8) | lb;

      for (let i = 0; i < 8 + layer * 3; i++) {
        const bx = Phaser.Math.Between(-100, room.width + 100);
        const by = Phaser.Math.Between(0, room.height);
        const bw = Phaser.Math.Between(60, 200 - layer * 40);
        const bh = Phaser.Math.Between(40, 120 - layer * 20);
        graphics.fillStyle(color, 0.15 + layer * 0.05);
        graphics.fillRect(bx, by, bw, bh);
      }
    }
  }

  private pickVariantTexture(baseType: string): string {
    const candidates = [baseType];
    for (let v = 2; v <= 4; v++) {
      const key = `${baseType}-${v}`;
      if (this.textures.exists(key)) {
        candidates.push(key);
      }
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  private static readonly PROP_DISPLAY_HEIGHTS: Record<string, number> = {
    'prop-streetlamp': 128,
    'prop-fire-escape': 128,
    'prop-velvet-curtain': 96,
    'prop-pillar': 96,
    'prop-rain-puddle': 32,
    'prop-drain-grate': 32,
    'prop-newspaper-stack': 40,
    'prop-awning-stripe': 48,
    'prop-trash-can': 48,
    'prop-window-glow': 56,
    'prop-hanging-sign': 40,
    'prop-park-bench': 48,
    'prop-jazz-poster': 56,
    'prop-saxophone': 48,
    'prop-gramophone-save': 56,
    'prop-wooden-door': 80,
    'prop-lightbulb': 24,
    'prop-vinyl-pickup': 40,
  };
  private static readonly DEFAULT_PROP_HEIGHT = 64;

  private createDecorations(room: RoomDef): void {
    if (!room.decorations) return;

    for (const dec of room.decorations) {
      if (!this.textures.exists(dec.type)) continue;

      const tex = this.pickVariantTexture(dec.type);
      const sprite = this.add.image(dec.x, dec.y, tex);
      sprite.setDepth(dec.depth ?? 1);

      const targetH = GameScene.PROP_DISPLAY_HEIGHTS[dec.type] ?? GameScene.DEFAULT_PROP_HEIGHT;
      const texH = this.textures.get(tex).getSourceImage().height;
      const baseScale = targetH / texH;
      sprite.setScale(baseScale * (dec.scale ?? 1));

      if (dec.flipX) {
        sprite.setFlipX(true);
      }

      sprite.setOrigin(0.5, 1);
    }
  }

  private setupEvents(): void {
    this.events.on('enemy-drop', (x: number, y: number) => {
      const drop = new Collectible(this, x, y, 'health');
      drop.setData('collectId', `drop-${Date.now()}`);
      this.collectibles.push(drop);
    });

    this.events.on('enemy-spit', (x: number, y: number, dirX: number, dirY: number) => {
      this.spawnEnemyProjectile(x, y, dirX, dirY);
    });

    this.events.on('enemy-mine', (x: number, y: number, fuseMs = 1800) => {
      this.spawnEnemyMine(x, y, fuseMs);
    });

    this.events.on('boss-stomp', (x: number, y: number) => {
      const blast = this.add.circle(x, y, 40, 0xff6644, 0.4);
      blast.setDepth(3);
      this.tweens.add({
        targets: blast,
        alpha: 0,
        scaleX: 2.5,
        scaleY: 1.5,
        duration: 400,
        onComplete: () => blast.destroy(),
      });

      if (this.player?.alive) {
        const dx = this.player.x - x;
        const dy = this.player.y - y;
        if (dx * dx + dy * dy < 60 * 60) {
          this.player.takeDamage(x);
        }
      }
    });

    this.events.on('boss-defeated', () => {
      this.showAbilityText('BOSS DEFEATED!');
    });

    this.events.on('player-died', () => {
      this.time.delayedCall(500, () => {
        this.saveData.hp = this.saveData.maxHP;
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
          const room = this.rooms.find(r => r.id === this.saveData.roomId) ?? this.rooms[0];
          this.loadRoom(room, this.saveData.spawnX, this.saveData.spawnY);
          this.minimap.setCurrentRoom(room.id);
          this.cameras.main.fadeIn(500);
        });
      });
    });

    this.input.keyboard!.on('keydown-M', () => {
      this.minimap.toggle();
    });

    this.input.keyboard!.on('keydown-ESC', () => {
      this.togglePause();
    });
  }

  private togglePause(): void {
    if (this.paused) {
      this.resumeGame();
    } else {
      this.pauseGame();
    }
  }

  private pauseGame(): void {
    this.paused = true;
    this.physics.world.pause();

    const { width, height } = this.cameras.main;

    const container = this.add.container(0, 0);
    container.setScrollFactor(0);
    container.setDepth(200);

    const dimBg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
    container.add(dimBg);

    const titleText = this.add.text(width / 2, height * 0.35, 'PAUSED', {
      fontSize: '32px',
      fontFamily: 'Impact, sans-serif',
      color: '#eee8ff',
      stroke: '#1a0a2e',
      strokeThickness: 4,
      letterSpacing: 6,
    }).setOrigin(0.5);
    container.add(titleText);

    const resumeText = this.add.text(width / 2, height * 0.55, 'RESUME  [ESC / ENTER]', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#c4b5fd',
      stroke: '#10131a',
      strokeThickness: 2,
    }).setOrigin(0.5);
    container.add(resumeText);

    const quitText = this.add.text(width / 2, height * 0.65, 'QUIT TO TITLE  [Q]', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#c4b5fd',
      stroke: '#10131a',
      strokeThickness: 2,
    }).setOrigin(0.5);
    container.add(quitText);

    this.tweens.add({
      targets: resumeText,
      alpha: { from: 1, to: 0.5 },
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    this.pauseOverlay = container;

    this.input.keyboard!.once('keydown-ENTER', () => {
      if (this.paused) this.resumeGame();
    });
    this.input.keyboard!.once('keydown-Q', () => {
      if (this.paused) {
        this.resumeGame();
        this.scene.stop('UIScene');
        this.scene.start('TitleScene');
      }
    });
  }

  private resumeGame(): void {
    this.paused = false;
    this.physics.world.resume();
    if (this.pauseOverlay) {
      this.pauseOverlay.destroy();
      this.pauseOverlay = undefined;
    }
  }

  private setupDebugToggle(): void {
    this.input.keyboard!.on('keydown-F1', () => {
      this.debugMode = !this.debugMode;
      this.physics.world.debugGraphic?.setVisible(this.debugMode);
      if (this.debugMode) {
        (this.physics.world as any).drawDebug = true;
        this.physics.world.createDebugGraphic();
      }
    });

    this.input.keyboard!.on('keydown-T', () => {
      (window as any).__FATMAN_TRAINING?.warp();
    });
  }

  private onSpikeHit(): void {
    if (this.player && this.player.alive) {
      this.player.takeDamage(this.player.x);
    }
  }

  update(time: number, delta: number): void {
    if (this.transitioning || this.paused) return;

    this.player?.update(time, delta);
    this.checkPlayerHazardTiles();

    for (const enemy of this.enemies) {
      if (enemy.active && enemy.alive) {
        enemy.update(time, delta, this.player);
        this.checkPlayerEnemyCollision(enemy);
      }
    }

    if (this.peanutManBoss?.active && this.peanutManBoss.alive) {
      this.peanutManBoss.update(time, delta, this.player);
      this.checkPlayerBossCollision();
    }

    this.updateEnemyProjectiles();
    this.updateEnemyMines();

    for (const collectible of this.collectibles) {
      if (collectible.active && !collectible.collected) {
        this.checkPlayerCollectibleOverlap(collectible);
      }
    }

    this.updateParallax();
    this.checkDoorOverlaps();
    this.checkPlayerBounds();
  }

  private checkPlayerHazardTiles(): void {
    if (!this.player?.alive || !this.hazardLayer) return;

    const body = this.player.body;
    const probeY = body.bottom - 2;
    const probes = [
      { x: body.center.x, y: probeY },
      { x: body.left + body.width * 0.25, y: probeY },
      { x: body.right - body.width * 0.25, y: probeY },
    ];

    for (const probe of probes) {
      const tile = this.hazardLayer.getTileAtWorldXY(probe.x, probe.y, true);
      if (tile && tile.index > 0) {
        this.onSpikeHit();
        return;
      }
    }
  }

  private updateParallax(): void {
    if (this.parallaxLayers.length === 0) return;

    const scrollX = this.cameras.main.scrollX;
    const scrollY = this.cameras.main.scrollY;

    for (let i = 0; i < this.parallaxLayers.length; i++) {
      this.parallaxLayers[i].tilePositionX = scrollX * this.parallaxFactors[i];
      this.parallaxLayers[i].tilePositionY = scrollY * this.parallaxFactors[i];
    }
  }

  private checkPlayerEnemyCollision(enemy: Enemy): void {
    if (!this.player?.alive || !enemy.alive) return;

    const s = this.currentRoom.playerScale ?? 1;

    if (this.player.isAttacking) {
      if (this.player.attackId !== this.lastPlayerAttackId) {
        this.lastPlayerAttackId = this.player.attackId;
        this.attackHitTargets.clear();
      }
      if (!this.attackHitTargets.has(enemy)) {
        const hb = this.player.attackHitbox;
        const aDx = enemy.x - this.player.x;
        const aDy = Math.abs(this.player.y - enemy.y);
        const fwd = hb.forward * s;
        const bck = hb.back * s;
        const inHitbox = this.player.facingRight
          ? (aDx > -bck && aDx < fwd)
          : (aDx < bck && aDx > -fwd);
        if (inHitbox && aDy < hb.height * s) {
          this.attackHitTargets.add(enemy);
          enemy.takeDamage(this.player.attackDamage, this.player.x);
          this.performHitStop(40);
          this.cameras.main.shake(50, 0.005);
          this.emitAttackHitEffect(enemy.x, enemy.y, s);
          return;
        }
      }
    }

    const dx = this.player.x - enemy.x;
    const dy = this.player.y - enemy.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const punchReach =
      enemy.gruntPunchDamageActive() &&
      (enemy.isFacingRight() ? dx >= -10 : dx <= 10);
    const minDist = (punchReach ? 58 : 36) * s;

    if (dist < minDist) {
      if (this.player.body.velocity.y > 0 && this.player.y < enemy.y - 10) {
        enemy.takeDamage(1, this.player.x);
        this.player.setVelocityY(-250);

        this.performHitStop(40);
        this.cameras.main.shake(50, 0.005);
        this.emitAttackHitEffect(enemy.x, enemy.y - 10, s);
      } else {
        this.player.takeDamage(enemy.x);
        this.doorCooldownUntil = this.time.now + 600;
        if (enemy.enemyType === 'shield_guard') {
          this.player.setVelocityX((this.player.x < enemy.x ? -1 : 1) * 220);
        }
      }
    }
  }

  private emitAttackHitEffect(x: number, y: number, s: number): void {
    if (this.textures.exists('vfx-spark-03')) {
      const burst = this.add.particles(x, y - 10, 'vfx-spark-03', {
        quantity: 5,
        lifespan: 280,
        speed: { min: 40, max: 120 },
        scale: { start: 0.09 * s, end: 0 },
        alpha: { start: 0.9, end: 0 },
        blendMode: 'ADD',
        tint: [0xffcc00, 0xff8800, 0xff6644],
        emitting: false,
      });
      burst.setDepth(5);
      burst.explode(5, x, y - 10);
      this.time.delayedCall(350, () => burst.destroy());
    }
  }

  private performHitStop(ms: number): void {
    this.physics.world.pause();
    this.tweens.pauseAll();
    this.time.delayedCall(ms, () => {
      this.physics.world.resume();
      this.tweens.resumeAll();
    });
  }

  private spawnEnemyProjectile(x: number, y: number, dirX: number, dirY: number): void {
    const key = this.textures.exists('enemy-spit-proj') ? 'enemy-spit-proj' : 'enemy-grunt-street';
    const projectile = this.physics.add.sprite(x, y, key);
    projectile.setDepth(2);
    projectile.setScale(key === 'enemy-spit-proj' ? 1 : 0.15);
    projectile.body.setAllowGravity(false);

    const speed = 80;
    const vx = dirX * speed;
    const vy = dirY * speed;
    projectile.setVelocity(vx, vy);
    projectile.setData('expireAt', this.time.now + 4000);

    if (this.solidLayer) {
      this.physics.add.collider(projectile, this.solidLayer, () => {
        if (projectile.active) projectile.destroy();
      });
    }

    this.enemyProjectiles.push(projectile);
  }

  private spawnEnemyMine(x: number, y: number, fuseMs: number): void {
    const key = this.textures.exists('enemy-mine') ? 'enemy-mine' : 'enemy-grunt-street';
    const mine = this.physics.add.sprite(x, y, key);
    mine.setDepth(2);
    mine.setScale(key === 'enemy-mine' ? 1 : 0.14);
    mine.body.setAllowGravity(false);
    mine.body.setImmovable(true);
    mine.setVelocity(0, 0);

    this.enemyMines.push({ sprite: mine, explodeAt: this.time.now + fuseMs });
  }

  private updateEnemyProjectiles(): void {
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const projectile = this.enemyProjectiles[i];
      if (!projectile.active) {
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      const expireAt = projectile.getData('expireAt') as number;
      if (this.time.now >= expireAt) {
        projectile.destroy();
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      if (!this.player?.alive) continue;
      const dx = this.player.x - projectile.x;
      const dy = this.player.y - projectile.y;
      if (dx * dx + dy * dy < 18 * 18) {
        this.player.takeDamage(projectile.x);
        projectile.destroy();
        this.enemyProjectiles.splice(i, 1);
      }
    }
  }

  private updateEnemyMines(): void {
    for (let i = this.enemyMines.length - 1; i >= 0; i--) {
      const mine = this.enemyMines[i];
      if (!mine.sprite.active) {
        this.enemyMines.splice(i, 1);
        continue;
      }

      if (this.time.now < mine.explodeAt) continue;
      this.explodeMine(mine.sprite);
      this.enemyMines.splice(i, 1);
    }
  }

  private explodeMine(mine: Phaser.Physics.Arcade.Sprite): void {
    const blast = this.add.circle(mine.x, mine.y, 28, 0xffaa55, 0.5);
    blast.setDepth(3);
    this.tweens.add({
      targets: blast,
      alpha: 0,
      scaleX: 1.6,
      scaleY: 1.6,
      duration: 200,
      onComplete: () => blast.destroy(),
    });

    if (this.player?.alive) {
      const dx = this.player.x - mine.x;
      const dy = this.player.y - mine.y;
      if (dx * dx + dy * dy < 34 * 34) {
        this.player.takeDamage(mine.x);
      }
    }

    this.cameras.main.shake(80, 0.004);
    mine.destroy();
  }

  private checkPlayerCollectibleOverlap(collectible: Collectible): void {
    if (!this.player?.alive) return;

    const dx = this.player.x - collectible.x;
    const dy = this.player.y - collectible.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 30) {
      this.handleCollect(collectible);
    }
  }

  private handleCollect(collectible: Collectible): void {
    const id = collectible.getData('collectId') as string;
    collectible.collect();

    switch (collectible.collectibleType) {
      case 'health':
        this.player.heal(1);
        break;
      case 'maxhp':
        this.player.maxHP++;
        this.player.hp = this.player.maxHP;
        this.saveData.maxHP = this.player.maxHP;
        this.events.emit('player-healed', this.player.hp, this.player.maxHP);
        break;
      case 'ability-walljump':
        this.player.unlockAbility('wallJump');
        this.saveData.abilities.wallJump = true;
        this.showAbilityText('WALL JUMP ACQUIRED!');
        break;
      case 'ability-doublejump':
        this.player.unlockAbility('doubleJump');
        this.saveData.abilities.doubleJump = true;
        this.showAbilityText('DOUBLE JUMP ACQUIRED!');
        break;
      case 'ability-dash':
        this.player.unlockAbility('dash');
        this.saveData.abilities.dash = true;
        this.showAbilityText('DASH ACQUIRED!');
        break;
    }

    if (id && !id.startsWith('drop-')) {
      this.saveData.collectedItems.push(id);
    }
  }

  private showAbilityText(text: string): void {
    const { width, height } = this.cameras.main;
    const cx = this.cameras.main.scrollX + width / 2;
    const cy = this.cameras.main.scrollY + height / 2;

    const bg = this.add.rectangle(cx, cy, width, 60, 0x000000, 0.8);
    const label = this.add.text(cx, cy, text, {
      fontSize: '24px',
      fontFamily: 'Impact, sans-serif',
      color: '#ffcc00',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: [bg, label],
      alpha: 0,
      delay: 2000,
      duration: 500,
      onComplete: () => {
        bg.destroy();
        label.destroy();
      },
    });
  }

  private checkDoorOverlaps(): void {
    if (!this.player?.alive || this.transitioning) return;
    if (this.time.now < this.doorCooldownUntil) return;

    for (const zone of this.doorZones) {
      if (zone.getData('isSavePoint')) {
        const dx = Math.abs(this.player.x - (zone.getData('saveX') as number));
        const dy = Math.abs(this.player.y - (zone.getData('saveY') as number));
        if (dx < 25 && dy < 25 && this.upKey && Phaser.Input.Keyboard.JustDown(this.upKey)) {
          this.performSave(zone.getData('saveX') as number, zone.getData('saveY') as number);
        }
        continue;
      }

      const door = zone.getData('door');
      if (!door) continue;

      const dx = Math.abs(this.player.x - zone.x);
      const dy = Math.abs(this.player.y - zone.y);
      if (dx < door.width / 2 + 10 && dy < door.height / 2 + 10) {
        if (door.requiredAbility && !this.player.abilities[door.requiredAbility as keyof typeof this.player.abilities]) {
          continue;
        }
        this.transitionToRoom(door.targetRoom, door.targetX, door.targetY);
        break;
      }
    }
  }

  private performSave(x: number, y: number): void {
    this.lastSaveX = x;
    this.lastSaveY = y;

    this.saveData.roomId = this.currentRoom.id;
    this.saveData.spawnX = x;
    this.saveData.spawnY = y;
    this.saveData.hp = this.player.maxHP;
    this.saveData.visitedRooms = this.minimap.getVisitedRooms();

    this.player.hp = this.player.maxHP;
    this.events.emit('player-healed', this.player.hp, this.player.maxHP);

    SaveManager.save(this.saveData);

    const { width } = this.cameras.main;
    const cx = this.cameras.main.scrollX + width / 2;
    const cy = this.cameras.main.scrollY + 30;
    const text = this.add.text(cx, cy, 'GAME SAVED', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#ffcc00',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: text,
      alpha: 0,
      y: cy - 20,
      duration: 1500,
      onComplete: () => text.destroy(),
    });
  }

  private transitionToRoom(roomId: string, targetX: number, targetY: number): void {
    this.transitioning = true;

    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(300, () => {
      const room = this.rooms.find(r => r.id === roomId);
      if (!room) {
        this.transitioning = false;
        return;
      }

      this.saveData.hp = this.player.hp;
      this.loadRoom(room, targetX, targetY);
      this.minimap.setCurrentRoom(roomId);
      this.cameras.main.fadeIn(300);

      this.showRoomCard(roomId);

      this.time.delayedCall(300, () => {
        this.transitioning = false;
      });
    });
  }

  private showRoomCard(roomId: string): void {
    const displayName = ROOM_NAMES[roomId] ?? roomId;
    const { width, height } = this.cameras.main;
    const cx = this.cameras.main.scrollX + width / 2;
    const cy = this.cameras.main.scrollY + height * 0.35;

    const cardBg = this.add.rectangle(cx, cy, width * 0.6, 44, 0x000000, 0.6);
    cardBg.setScrollFactor(0);
    cardBg.setDepth(90);
    cardBg.setAlpha(0);

    const cardText = this.add.text(cx, cy, displayName.toUpperCase(), {
      fontSize: '20px',
      fontFamily: 'Impact, sans-serif',
      color: '#eee8ff',
      stroke: '#1a0a2e',
      strokeThickness: 3,
      letterSpacing: 3,
    }).setOrigin(0.5);
    cardText.setScrollFactor(0);
    cardText.setDepth(91);
    cardText.setAlpha(0);

    this.tweens.add({
      targets: [cardBg, cardText],
      alpha: 1,
      duration: 400,
      ease: 'Cubic.easeOut',
    });

    this.time.delayedCall(1800, () => {
      this.tweens.add({
        targets: [cardBg, cardText],
        alpha: 0,
        duration: 500,
        onComplete: () => {
          cardBg.destroy();
          cardText.destroy();
        },
      });
    });
  }

  private checkPlayerBossCollision(): void {
    if (!this.player?.alive || !this.peanutManBoss?.alive) return;

    const boss = this.peanutManBoss;

    if (this.player.isAttacking) {
      if (this.player.attackId !== this.lastPlayerAttackId) {
        this.lastPlayerAttackId = this.player.attackId;
        this.attackHitTargets.clear();
      }
      if (!this.attackHitTargets.has(boss)) {
        const hb = this.player.attackHitbox;
        const aDx = boss.x - this.player.x;
        const aDy = Math.abs(this.player.y - boss.y);
        const inHitbox = this.player.facingRight
          ? (aDx > -hb.back && aDx < hb.forward)
          : (aDx < hb.back && aDx > -hb.forward);
        if (inHitbox && aDy < hb.height) {
          this.attackHitTargets.add(boss);
          boss.takeDamage(this.player.attackDamage);
          this.performHitStop(60);
          this.cameras.main.shake(80, 0.008);
          this.emitAttackHitEffect(boss.x, boss.y, 1);
          return;
        }
      }
    }

    const dx = this.player.x - boss.x;
    const dy = this.player.y - boss.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 50) {
      if (this.player.body.velocity.y > 0 && this.player.y < boss.y - 20) {
        boss.takeDamage(1);
        this.player.setVelocityY(-300);
        this.performHitStop(60);
        this.cameras.main.shake(80, 0.008);
        this.emitAttackHitEffect(boss.x, boss.y - 20, 1);
      } else {
        this.player.takeDamage(boss.x);
        this.doorCooldownUntil = this.time.now + 600;
      }
    }
  }

  private checkPlayerBounds(): void {
    if (!this.player?.alive) return;
    if (this.player.y > this.currentRoom.height + 100) {
      this.player.takeDamage(this.player.x);
      if (this.player.alive) {
        this.player.setPosition(this.lastSaveX, this.lastSaveY);
        this.player.setVelocity(0, 0);
      }
    }
  }
}
