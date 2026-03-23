import Phaser from 'phaser';
import type { EnemyType } from '../entities/Enemy';
import type { CollectibleType } from '../entities/Collectible';

export interface RoomDoor {
  x: number;
  y: number;
  width: number;
  height: number;
  targetRoom: string;
  targetX: number;
  targetY: number;
  requiredAbility?: string;
}

export interface RoomEnemy {
  type: EnemyType;
  x: number;
  y: number;
}

export interface RoomCollectible {
  type: CollectibleType;
  x: number;
  y: number;
  id: string;
}

export interface RoomSavePoint {
  x: number;
  y: number;
}

export interface ParallaxConfig {
  far: string;
  mid: string;
  near: string;
}

export interface TileTheme {
  platform: string;
  spike: string;
}

export interface RoomDecoration {
  type: string;
  x: number;
  y: number;
  depth?: number;
  scale?: number;
  flipX?: boolean;
}

export interface RoomLightSource {
  x: number;
  y: number;
  radius: number;
  color: number;
  intensity: number;
}

export interface RoomDef {
  id: string;
  width: number;
  height: number;
  gridX?: number;
  gridY?: number;
  tileData: number[][];
  tilemapData: RoomTilemapData;
  doors: RoomDoor[];
  enemies: RoomEnemy[];
  collectibles: RoomCollectible[];
  savePoint?: RoomSavePoint;
  bgColor?: number;
  bgLayers?: ParallaxConfig;
  tileTheme?: TileTheme;
  decorations?: RoomDecoration[];
  imageSpanning?: boolean;
  groundLineY?: number;
  playerScale?: number;
  lightSources?: RoomLightSource[];
}

export interface RoomTilemapData {
  cols: number;
  rows: number;
  solidLayer: number[][];
  hazardLayer: number[][];
}

const TILE_SIZE = 32;

function solid(rows: number, cols: number): number[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(0));
}

function createRoom(
  id: string,
  cols: number,
  rows: number,
  builder: (grid: number[][]) => void,
  extra: Partial<RoomDef> = {}
): RoomDef {
  const grid = solid(rows, cols);
  builder(grid);
  return {
    id,
    width: cols * TILE_SIZE,
    height: rows * TILE_SIZE,
    tileData: grid,
    tilemapData: toTilemapData(grid),
    doors: [],
    enemies: [],
    collectibles: [],
    ...extra,
  };
}

function toTilemapData(grid: number[][]): RoomTilemapData {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  const solidLayer = grid.map((row) => row.map((tile) => (tile !== 0 && tile !== 3 ? 1 : 0)));
  const hazardLayer = grid.map((row) => row.map((tile) => (tile === 3 ? 1 : 0)));

  return {
    cols,
    rows,
    solidLayer,
    hazardLayer,
  };
}

function setWalls(grid: number[][], top = true, bottom = true, left = true, right = true): void {
  const rows = grid.length;
  const cols = grid[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (top && r === 0) grid[r][c] = 1;
      if (bottom && r === rows - 1) grid[r][c] = 1;
      if (left && c === 0) grid[r][c] = 1;
      if (right && c === cols - 1) grid[r][c] = 1;
    }
  }
}

function addPlatform(grid: number[][], row: number, startCol: number, endCol: number, tile = 1): void {
  for (let c = startCol; c <= endCol; c++) {
    if (c >= 0 && c < grid[0].length && row >= 0 && row < grid.length) {
      grid[row][c] = tile;
    }
  }
}

export function buildRooms(): RoomDef[] {
  const rooms: RoomDef[] = [];

  // --- Alley Starting Rooms (New Beginnings) ---

  const alley1 = createRoom('alley-1', 64, 19, (g) => {
    setWalls(g, false, true, true, false);
    addPlatform(g, 17, 0, 63);
  }, {
    gridX: -5, gridY: 2,
    bgColor: 0x0d1117,
    bgLayers: { far: 'bg-alley-1-far', mid: 'bg-alley-1-mid', near: 'bg-alley-1-near' },
    tileTheme: { platform: 'tile-street', spike: 'tile-broken-glass' },
    imageSpanning: true,
    groundLineY: 544,
    playerScale: 1.5,
    doors: [{
      x: 63 * TILE_SIZE, y: 14 * TILE_SIZE,
      width: TILE_SIZE, height: 3 * TILE_SIZE,
      targetRoom: 'alley-2', targetX: 50, targetY: 15 * TILE_SIZE,
    }],
    savePoint: { x: 3 * TILE_SIZE, y: 16 * TILE_SIZE },
    enemies: [],
    lightSources: [
      { x: 5 * TILE_SIZE, y: 8 * TILE_SIZE, radius: 120, color: 0xffdd88, intensity: 0.25 },
      { x: 22 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 80, color: 0xffcc66, intensity: 0.2 },
      { x: 45 * TILE_SIZE, y: 10 * TILE_SIZE, radius: 100, color: 0xffeebb, intensity: 0.22 },
    ],
    decorations: [
      { type: 'prop-streetlamp', x: 5 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 2 },
      { type: 'prop-trash-can', x: 12 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 3 },
      { type: 'prop-rain-puddle', x: 20 * TILE_SIZE, y: 17 * TILE_SIZE, depth: -2 },
      { type: 'prop-jazz-poster', x: 2 * TILE_SIZE, y: 10 * TILE_SIZE, depth: -1 },
      { type: 'prop-window-glow', x: 22 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -1, scale: 0.9 },
      { type: 'prop-hanging-sign', x: 38 * TILE_SIZE, y: 7 * TILE_SIZE, depth: -1 },
    ],
  });
  rooms.push(alley1);

  const alley2 = createRoom('alley-2', 64, 19, (g) => {
    setWalls(g, false, true, true, false);
    addPlatform(g, 17, 0, 63);
  }, {
    gridX: -4, gridY: 2,
    bgColor: 0x0d1117,
    bgLayers: { far: 'bg-alley-2-far', mid: 'bg-alley-2-mid', near: 'bg-alley-2-near' },
    tileTheme: { platform: 'tile-street', spike: 'tile-broken-glass' },
    imageSpanning: true,
    groundLineY: 544,
    playerScale: 1.5,
    doors: [
      {
        x: 0, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-1', targetX: 62 * TILE_SIZE, targetY: 15 * TILE_SIZE,
      },
      {
        x: 63 * TILE_SIZE, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-3', targetX: 50, targetY: 15 * TILE_SIZE,
      },
    ],
    enemies: [
      { type: 'grunt', x: 35 * TILE_SIZE, y: 16 * TILE_SIZE },
    ],
    lightSources: [
      { x: 10 * TILE_SIZE, y: 7 * TILE_SIZE, radius: 100, color: 0xffdd88, intensity: 0.22 },
      { x: 40 * TILE_SIZE, y: 9 * TILE_SIZE, radius: 90, color: 0xffcc66, intensity: 0.2 },
      { x: 55 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 80, color: 0xffeebb, intensity: 0.18 },
    ],
    decorations: [
      { type: 'prop-streetlamp', x: 10 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 2 },
      { type: 'prop-trash-can', x: 25 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 3 },
      { type: 'prop-rain-puddle', x: 42 * TILE_SIZE, y: 17 * TILE_SIZE, depth: -2 },
      { type: 'prop-window-glow', x: 40 * TILE_SIZE, y: 8 * TILE_SIZE, depth: -1 },
      { type: 'prop-jazz-poster', x: 18 * TILE_SIZE, y: 9 * TILE_SIZE, depth: -1 },
    ],
  });
  rooms.push(alley2);

  const alley3 = createRoom('alley-3', 64, 19, (g) => {
    setWalls(g, false, true, true, false);
    addPlatform(g, 17, 0, 63);
  }, {
    gridX: -3, gridY: 2,
    bgColor: 0x0d1117,
    bgLayers: { far: 'bg-alley-3-far', mid: 'bg-alley-3-mid', near: 'bg-alley-3-near' },
    tileTheme: { platform: 'tile-street', spike: 'tile-broken-glass' },
    imageSpanning: true,
    groundLineY: 544,
    playerScale: 1.5,
    doors: [
      {
        x: 0, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-2', targetX: 62 * TILE_SIZE, targetY: 15 * TILE_SIZE,
      },
      {
        x: 63 * TILE_SIZE, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-4', targetX: 50, targetY: 15 * TILE_SIZE,
      },
    ],
    enemies: [
      { type: 'grunt', x: 25 * TILE_SIZE, y: 16 * TILE_SIZE },
      { type: 'grunt', x: 45 * TILE_SIZE, y: 16 * TILE_SIZE },
    ],
    lightSources: [
      { x: 8 * TILE_SIZE, y: 8 * TILE_SIZE, radius: 110, color: 0xffdd88, intensity: 0.24 },
      { x: 32 * TILE_SIZE, y: 7 * TILE_SIZE, radius: 90, color: 0xeeddaa, intensity: 0.2 },
      { x: 56 * TILE_SIZE, y: 9 * TILE_SIZE, radius: 100, color: 0xffcc66, intensity: 0.22 },
    ],
    decorations: [
      { type: 'prop-streetlamp', x: 8 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 2 },
      { type: 'prop-park-bench', x: 20 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 3 },
      { type: 'prop-trash-can', x: 38 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 3 },
      { type: 'prop-rain-puddle', x: 50 * TILE_SIZE, y: 17 * TILE_SIZE, depth: -2 },
      { type: 'prop-window-glow', x: 32 * TILE_SIZE, y: 7 * TILE_SIZE, depth: -1, scale: 0.85 },
      { type: 'prop-hanging-sign', x: 56 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -1, flipX: true },
    ],
  });
  rooms.push(alley3);

  const alley4 = createRoom('alley-4', 64, 19, (g) => {
    setWalls(g, false, true, true, false);
    addPlatform(g, 17, 0, 63);
  }, {
    gridX: -2, gridY: 2,
    bgColor: 0x0d1117,
    bgLayers: { far: 'bg-alley-4-far', mid: 'bg-alley-4-mid', near: 'bg-alley-4-near' },
    tileTheme: { platform: 'tile-street', spike: 'tile-broken-glass' },
    imageSpanning: true,
    groundLineY: 544,
    playerScale: 1.5,
    doors: [
      {
        x: 0, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-3', targetX: 62 * TILE_SIZE, targetY: 15 * TILE_SIZE,
      },
      {
        x: 63 * TILE_SIZE, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-5', targetX: 50, targetY: 15 * TILE_SIZE,
      },
    ],
    enemies: [
      { type: 'grunt', x: 15 * TILE_SIZE, y: 16 * TILE_SIZE },
      { type: 'runner', x: 40 * TILE_SIZE, y: 16 * TILE_SIZE },
      { type: 'lackey', x: 55 * TILE_SIZE, y: 16 * TILE_SIZE },
    ],
    lightSources: [
      { x: 12 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 100, color: 0xffdd88, intensity: 0.22 },
      { x: 35 * TILE_SIZE, y: 8 * TILE_SIZE, radius: 80, color: 0xffcc66, intensity: 0.18 },
      { x: 52 * TILE_SIZE, y: 7 * TILE_SIZE, radius: 110, color: 0xffeebb, intensity: 0.24 },
    ],
    decorations: [
      { type: 'prop-streetlamp', x: 12 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 2 },
      { type: 'prop-streetlamp', x: 52 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 2, flipX: true },
      { type: 'prop-trash-can', x: 28 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 3 },
      { type: 'prop-rain-puddle', x: 35 * TILE_SIZE, y: 17 * TILE_SIZE, depth: -2 },
      { type: 'prop-jazz-poster', x: 5 * TILE_SIZE, y: 9 * TILE_SIZE, depth: -1 },
      { type: 'prop-window-glow', x: 45 * TILE_SIZE, y: 7 * TILE_SIZE, depth: -1 },
    ],
  });
  rooms.push(alley4);

  const alley5 = createRoom('alley-5', 64, 19, (g) => {
    setWalls(g, false, true, true, false);
    addPlatform(g, 17, 0, 63);
  }, {
    gridX: -1, gridY: 2,
    bgColor: 0x0d1117,
    bgLayers: { far: 'bg-alley-5-far', mid: 'bg-alley-5-mid', near: 'bg-alley-5-near' },
    tileTheme: { platform: 'tile-street', spike: 'tile-broken-glass' },
    imageSpanning: true,
    groundLineY: 544,
    playerScale: 1.5,
    doors: [
      {
        x: 0, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-4', targetX: 62 * TILE_SIZE, targetY: 15 * TILE_SIZE,
      },
      {
        x: 63 * TILE_SIZE, y: 14 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'entrance', targetX: 50, targetY: 380,
      },
    ],
    enemies: [
      { type: 'grunt', x: 15 * TILE_SIZE, y: 16 * TILE_SIZE },
      { type: 'runner', x: 30 * TILE_SIZE, y: 16 * TILE_SIZE },
      { type: 'lackey', x: 42 * TILE_SIZE, y: 16 * TILE_SIZE },
      { type: 'grunt', x: 50 * TILE_SIZE, y: 16 * TILE_SIZE },
    ],
    lightSources: [
      { x: 6 * TILE_SIZE, y: 7 * TILE_SIZE, radius: 100, color: 0xffdd88, intensity: 0.22 },
      { x: 28 * TILE_SIZE, y: 9 * TILE_SIZE, radius: 90, color: 0xeeddaa, intensity: 0.2 },
      { x: 48 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 110, color: 0xffcc66, intensity: 0.24 },
      { x: 60 * TILE_SIZE, y: 8 * TILE_SIZE, radius: 80, color: 0xffeebb, intensity: 0.18 },
    ],
    decorations: [
      { type: 'prop-streetlamp', x: 6 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 2 },
      { type: 'prop-park-bench', x: 22 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 3 },
      { type: 'prop-trash-can', x: 42 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 3 },
      { type: 'prop-rain-puddle', x: 28 * TILE_SIZE, y: 17 * TILE_SIZE, depth: -2 },
      { type: 'prop-rain-puddle', x: 55 * TILE_SIZE, y: 17 * TILE_SIZE, depth: -2 },
      { type: 'prop-window-glow', x: 48 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -1, scale: 0.9 },
      { type: 'prop-hanging-sign', x: 14 * TILE_SIZE, y: 7 * TILE_SIZE, depth: -1 },
    ],
  });
  rooms.push(alley5);

  // --- Original Rooms ---

  // Entrance Hall - "The Lonesome Foyer"
  const entrance = createRoom('entrance', 30, 15, (g) => {
    setWalls(g);
    addPlatform(g, 12, 5, 10);
    addPlatform(g, 10, 14, 18);
    addPlatform(g, 8, 22, 26);
    g[11][29] = 0; g[12][29] = 0; g[13][29] = 0;
    g[11][0] = 0; g[12][0] = 0; g[13][0] = 0;
  }, {
    gridX: 0, gridY: 2,
    bgColor: 0x1a1a2e,
    bgLayers: { far: 'bg-entrance-static', mid: 'bg-entrance-static', near: 'bg-entrance-static' },
    tileTheme: { platform: 'tile-cobblestone', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-streetlamp', x: 4 * TILE_SIZE, y: 11 * TILE_SIZE, depth: 2 },
      { type: 'prop-window-glow', x: 6 * TILE_SIZE, y: 7 * TILE_SIZE, depth: -1, scale: 0.9 },
      { type: 'prop-streetlamp', x: 20 * TILE_SIZE, y: 13 * TILE_SIZE, depth: 2 },
      { type: 'prop-trash-can', x: 12 * TILE_SIZE, y: 13 * TILE_SIZE, depth: 3 },
      { type: 'prop-newspaper-stack', x: 10 * TILE_SIZE, y: 14 * TILE_SIZE, depth: 2, scale: 0.9 },
      { type: 'prop-hanging-sign', x: 16 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -1 },
      { type: 'prop-jazz-poster', x: 1 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -1 },
      { type: 'prop-jazz-poster', x: 23 * TILE_SIZE, y: 5 * TILE_SIZE, depth: -1 },
      { type: 'prop-awning-stripe', x: 8 * TILE_SIZE, y: 8 * TILE_SIZE, depth: -2, scale: 1.15 },
      { type: 'prop-rain-puddle', x: 15 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
      { type: 'prop-drain-grate', x: 18 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2, scale: 0.9 },
    ],
    doors: [
      {
        x: 0, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'alley-5', targetX: 62 * TILE_SIZE, targetY: 15 * TILE_SIZE,
      },
      {
        x: 29 * TILE_SIZE, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'corridor', targetX: 50, targetY: 380,
      },
    ],
    savePoint: { x: 3 * TILE_SIZE, y: 13 * TILE_SIZE },
    enemies: [
      { type: 'grunt', x: 8 * TILE_SIZE, y: 11 * TILE_SIZE },
    ],
  });
  rooms.push(entrance);

  // Room 2: Main Corridor - "Blue Fog Alley"
  const corridor = createRoom('corridor', 35, 15, (g) => {
    setWalls(g);
    addPlatform(g, 12, 4, 8);
    addPlatform(g, 9, 10, 15);
    addPlatform(g, 12, 18, 22);
    addPlatform(g, 7, 24, 28);
    addPlatform(g, 11, 30, 33);
    g[11][0] = 0; g[12][0] = 0; g[13][0] = 0;
    g[0][16] = 0; g[0][17] = 0; g[0][18] = 0;
    g[11][34] = 0; g[12][34] = 0; g[13][34] = 0;
  }, {
    gridX: 1, gridY: 2,
    bgColor: 0x16213e,
    bgLayers: { far: 'bg-corridor-far', mid: 'bg-corridor-mid', near: 'bg-corridor-near' },
    tileTheme: { platform: 'tile-brick-wall', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-fire-escape', x: 1 * TILE_SIZE, y: 5 * TILE_SIZE, depth: -1 },
      { type: 'prop-lightbulb', x: 10 * TILE_SIZE, y: 2 * TILE_SIZE, depth: 2 },
      { type: 'prop-lightbulb', x: 25 * TILE_SIZE, y: 2 * TILE_SIZE, depth: 2 },
      { type: 'prop-window-glow', x: 14 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -2, scale: 0.95 },
      { type: 'prop-window-glow', x: 28 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -2, scale: 0.95 },
      { type: 'prop-trash-can', x: 6 * TILE_SIZE, y: 13 * TILE_SIZE, depth: 3 },
      { type: 'prop-newspaper-stack', x: 23 * TILE_SIZE, y: 13 * TILE_SIZE, depth: 3, scale: 0.9 },
      { type: 'prop-hanging-sign', x: 31 * TILE_SIZE, y: 5 * TILE_SIZE, depth: -1, flipX: true },
      { type: 'prop-awning-stripe', x: 12 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -2, scale: 1.1 },
      { type: 'prop-jazz-poster', x: 1 * TILE_SIZE, y: 4 * TILE_SIZE, depth: -1 },
      { type: 'prop-jazz-poster', x: 34 * TILE_SIZE, y: 5 * TILE_SIZE, depth: -1, flipX: true },
      { type: 'prop-rain-puddle', x: 20 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
      { type: 'prop-rain-puddle', x: 27 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
      { type: 'prop-drain-grate', x: 17 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2, scale: 0.9 },
    ],
    doors: [
      {
        x: 0, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'entrance', targetX: 28 * TILE_SIZE, targetY: 380,
      },
      {
        x: 16 * TILE_SIZE, y: 0,
        width: 3 * TILE_SIZE, height: TILE_SIZE,
        targetRoom: 'shaft', targetX: 8 * TILE_SIZE, targetY: 18 * TILE_SIZE,
      },
      {
        x: 34 * TILE_SIZE, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'cave', targetX: 50, targetY: 380,
      },
    ],
    enemies: [
      { type: 'runner', x: 9 * TILE_SIZE, y: 11 * TILE_SIZE },
      { type: 'runner', x: 24 * TILE_SIZE, y: 11 * TILE_SIZE },
      { type: 'spitter', x: 12 * TILE_SIZE, y: 8 * TILE_SIZE },
      { type: 'spitter', x: 27 * TILE_SIZE, y: 6 * TILE_SIZE },
    ],
  });
  rooms.push(corridor);

  // Room 3: Vertical Shaft - "The Weeping Stairwell"
  const shaft = createRoom('shaft', 18, 22, (g) => {
    setWalls(g);
    addPlatform(g, 19, 3, 7);
    addPlatform(g, 16, 10, 14);
    addPlatform(g, 13, 3, 6);
    addPlatform(g, 10, 10, 14);
    addPlatform(g, 7, 4, 8);
    addPlatform(g, 4, 10, 14);
    g[21][7] = 0; g[21][8] = 0; g[21][9] = 0;
    g[0][8] = 0; g[0][9] = 0; g[0][10] = 0;
  }, {
    gridX: 1, gridY: 1,
    bgColor: 0x0f3460,
    bgLayers: { far: 'bg-shaft-far', mid: 'bg-shaft-mid', near: 'bg-shaft-near' },
    tileTheme: { platform: 'tile-peeling-wallpaper', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-lightbulb', x: 9 * TILE_SIZE, y: 2 * TILE_SIZE, depth: 2 },
      { type: 'prop-lightbulb', x: 9 * TILE_SIZE, y: 9 * TILE_SIZE, depth: 2 },
      { type: 'prop-lightbulb', x: 9 * TILE_SIZE, y: 16 * TILE_SIZE, depth: 2 },
      { type: 'prop-jazz-poster', x: 1 * TILE_SIZE, y: 11 * TILE_SIZE, depth: -1 },
      { type: 'prop-rain-puddle', x: 5 * TILE_SIZE, y: 21 * TILE_SIZE, depth: -2 },
    ],
    doors: [
      {
        x: 7 * TILE_SIZE, y: 21 * TILE_SIZE,
        width: 3 * TILE_SIZE, height: TILE_SIZE,
        targetRoom: 'corridor', targetX: 17 * TILE_SIZE, targetY: 50,
      },
      {
        x: 8 * TILE_SIZE, y: 0,
        width: 3 * TILE_SIZE, height: TILE_SIZE,
        targetRoom: 'upper', targetX: 5 * TILE_SIZE, targetY: 13 * TILE_SIZE,
        requiredAbility: 'wallJump',
      },
    ],
    collectibles: [
      { type: 'ability-walljump', x: 9 * TILE_SIZE, y: 3 * TILE_SIZE, id: 'walljump-pickup' },
    ],
    enemies: [
      { type: 'shield_guard', x: 7 * TILE_SIZE, y: 18 * TILE_SIZE },
      { type: 'mine_bug', x: 12 * TILE_SIZE, y: 15 * TILE_SIZE },
      { type: 'floater', x: 9 * TILE_SIZE, y: 11 * TILE_SIZE },
    ],
    savePoint: { x: 5 * TILE_SIZE, y: 18 * TILE_SIZE },
  });
  rooms.push(shaft);

  // Room 4: Lower Cave - "The Drowned Basement"
  const cave = createRoom('cave', 30, 15, (g) => {
    setWalls(g);
    addPlatform(g, 12, 4, 8);
    addPlatform(g, 10, 12, 16);
    addPlatform(g, 8, 20, 24);
    for (let c = 5; c < 25; c++) {
      g[13][c] = 3;
    }
    g[11][0] = 0; g[12][0] = 0; g[13][0] = 0;
    g[11][29] = 0; g[12][29] = 0; g[13][29] = 0;
  }, {
    gridX: 2, gridY: 2,
    bgColor: 0x1a1a1a,
    bgLayers: { far: 'bg-cave-far', mid: 'bg-cave-mid', near: 'bg-cave-near' },
    tileTheme: { platform: 'tile-brick-wall', spike: 'tile-dark-water' },
    decorations: [
      { type: 'prop-lightbulb', x: 15 * TILE_SIZE, y: 2 * TILE_SIZE, depth: 2 },
      { type: 'prop-pillar', x: 10 * TILE_SIZE, y: 6 * TILE_SIZE, depth: -1 },
      { type: 'prop-pillar', x: 20 * TILE_SIZE, y: 4 * TILE_SIZE, depth: -1 },
      { type: 'prop-rain-puddle', x: 8 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
      { type: 'prop-rain-puddle', x: 22 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
    ],
    doors: [
      {
        x: 0, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'corridor', targetX: 33 * TILE_SIZE, targetY: 380,
      },
      {
        x: 29 * TILE_SIZE, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'boss', targetX: 50, targetY: 380,
      },
    ],
    enemies: [
      { type: 'shield_guard', x: 8 * TILE_SIZE, y: 11 * TILE_SIZE },
      { type: 'shield_guard', x: 20 * TILE_SIZE, y: 7 * TILE_SIZE },
      { type: 'spitter', x: 12 * TILE_SIZE, y: 9 * TILE_SIZE },
      { type: 'spitter', x: 23 * TILE_SIZE, y: 7 * TILE_SIZE },
      { type: 'mine_bug', x: 14 * TILE_SIZE, y: 12 * TILE_SIZE },
      { type: 'runner', x: 17 * TILE_SIZE, y: 11 * TILE_SIZE },
    ],
    collectibles: [
      { type: 'maxhp', x: 22 * TILE_SIZE, y: 7 * TILE_SIZE, id: 'cave-maxhp' },
    ],
  });
  rooms.push(cave);

  // Room 5: Upper Platforms - "Rooftop Solitude"
  const upper = createRoom('upper', 25, 15, (g) => {
    setWalls(g);
    addPlatform(g, 12, 3, 7);
    addPlatform(g, 9, 9, 12);
    addPlatform(g, 6, 14, 17);
    addPlatform(g, 9, 19, 22);
    addPlatform(g, 12, 19, 22);
    g[14][4] = 0; g[14][5] = 0; g[14][6] = 0;
    g[11][24] = 0; g[12][24] = 0; g[13][24] = 0;
  }, {
    gridX: 1, gridY: 0,
    bgColor: 0x1a2a4a,
    bgLayers: { far: 'bg-upper-far', mid: 'bg-upper-mid', near: 'bg-upper-near' },
    tileTheme: { platform: 'tile-art-deco-platform', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-streetlamp', x: 5 * TILE_SIZE, y: 11 * TILE_SIZE, depth: 2 },
      { type: 'prop-park-bench', x: 20 * TILE_SIZE, y: 11 * TILE_SIZE, depth: 3 },
      { type: 'prop-rain-puddle', x: 7 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
      { type: 'prop-rain-puddle', x: 16 * TILE_SIZE, y: 14 * TILE_SIZE, depth: -2 },
    ],
    doors: [
      {
        x: 4 * TILE_SIZE, y: 14 * TILE_SIZE,
        width: 3 * TILE_SIZE, height: TILE_SIZE,
        targetRoom: 'shaft', targetX: 9 * TILE_SIZE, targetY: 50,
      },
      {
        x: 24 * TILE_SIZE, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'secret', targetX: 50, targetY: 300,
        requiredAbility: 'doubleJump',
      },
    ],
    collectibles: [
      { type: 'ability-doublejump', x: 16 * TILE_SIZE, y: 5 * TILE_SIZE, id: 'doublejump-pickup' },
    ],
    enemies: [
      { type: 'runner', x: 10 * TILE_SIZE, y: 11 * TILE_SIZE },
      { type: 'runner', x: 21 * TILE_SIZE, y: 11 * TILE_SIZE },
      { type: 'shield_guard', x: 16 * TILE_SIZE, y: 5 * TILE_SIZE },
    ],
    savePoint: { x: 5 * TILE_SIZE, y: 11 * TILE_SIZE },
  });
  rooms.push(upper);

  // Room 6: Boss Arena - "The Empty Ballroom"
  const boss = createRoom('boss', 25, 12, (g) => {
    setWalls(g);
    g[9][0] = 0; g[10][0] = 0; g[11][0] = 0;
  }, {
    gridX: 3, gridY: 2,
    bgColor: 0x2a0a0a,
    bgLayers: { far: 'bg-boss-far', mid: 'bg-boss-mid', near: 'bg-boss-near' },
    tileTheme: { platform: 'tile-wood-floor', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-velvet-curtain', x: 1 * TILE_SIZE, y: 2 * TILE_SIZE, depth: -1 },
      { type: 'prop-velvet-curtain', x: 24 * TILE_SIZE, y: 2 * TILE_SIZE, depth: -1, flipX: true },
      { type: 'prop-pillar', x: 6 * TILE_SIZE, y: 5 * TILE_SIZE, depth: -1 },
      { type: 'prop-pillar', x: 19 * TILE_SIZE, y: 5 * TILE_SIZE, depth: -1 },
      { type: 'prop-saxophone', x: 22 * TILE_SIZE, y: 10 * TILE_SIZE, depth: 3 },
    ],
    doors: [
      {
        x: 0, y: 9 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'cave', targetX: 28 * TILE_SIZE, targetY: 380,
      },
    ],
    enemies: [
      { type: 'boss', x: 16 * TILE_SIZE, y: 8 * TILE_SIZE },
    ],
    savePoint: { x: 3 * TILE_SIZE, y: 10 * TILE_SIZE },
  });
  rooms.push(boss);

  // Room 7: Secret Room - "The Forgotten Record Shop"
  const secret = createRoom('secret', 20, 12, (g) => {
    setWalls(g);
    addPlatform(g, 9, 4, 7);
    addPlatform(g, 7, 10, 13);
    addPlatform(g, 9, 15, 18);
    g[9][0] = 0; g[10][0] = 0; g[11][0] = 0;
    g[9][19] = 0; g[10][19] = 0; g[11][19] = 0;
  }, {
    gridX: 2, gridY: 0,
    bgColor: 0x2a1a3a,
    bgLayers: { far: 'bg-secret-far', mid: 'bg-secret-mid', near: 'bg-secret-near' },
    tileTheme: { platform: 'tile-wood-floor', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-gramophone-save', x: 10 * TILE_SIZE, y: 8 * TILE_SIZE, depth: 3 },
      { type: 'prop-saxophone', x: 16 * TILE_SIZE, y: 8 * TILE_SIZE, depth: 3 },
      { type: 'prop-jazz-poster', x: 1 * TILE_SIZE, y: 4 * TILE_SIZE, depth: -1 },
      { type: 'prop-jazz-poster', x: 5 * TILE_SIZE, y: 3 * TILE_SIZE, depth: -1 },
      { type: 'prop-jazz-poster', x: 14 * TILE_SIZE, y: 3 * TILE_SIZE, depth: -1 },
      { type: 'prop-lightbulb', x: 10 * TILE_SIZE, y: 1 * TILE_SIZE, depth: 2 },
    ],
    doors: [
      {
        x: 0, y: 9 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'upper', targetX: 23 * TILE_SIZE, targetY: 380,
      },
      {
        x: 19 * TILE_SIZE, y: 9 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'final', targetX: 50, targetY: 300,
        requiredAbility: 'dash',
      },
    ],
    collectibles: [
      { type: 'ability-dash', x: 10 * TILE_SIZE, y: 6 * TILE_SIZE, id: 'dash-pickup' },
    ],
  });
  rooms.push(secret);

  // Room 8: Final Chamber - "The Last Song"
  const final = createRoom('final', 22, 12, (g) => {
    setWalls(g);
    addPlatform(g, 9, 4, 7);
    addPlatform(g, 6, 9, 12);
    addPlatform(g, 9, 14, 17);
    g[9][0] = 0; g[10][0] = 0; g[11][0] = 0;
  }, {
    gridX: 3, gridY: 0,
    bgColor: 0x0a2a1a,
    bgLayers: { far: 'bg-final-far', mid: 'bg-final-mid', near: 'bg-final-near' },
    tileTheme: { platform: 'tile-art-deco-platform', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-velvet-curtain', x: 1 * TILE_SIZE, y: 2 * TILE_SIZE, depth: -1 },
      { type: 'prop-velvet-curtain', x: 21 * TILE_SIZE, y: 2 * TILE_SIZE, depth: -1, flipX: true },
      { type: 'prop-saxophone', x: 18 * TILE_SIZE, y: 10 * TILE_SIZE, depth: 3 },
      { type: 'prop-lightbulb', x: 11 * TILE_SIZE, y: 1 * TILE_SIZE, depth: 2 },
      { type: 'prop-wooden-door', x: 1 * TILE_SIZE, y: 8 * TILE_SIZE, depth: -1 },
    ],
    doors: [
      {
        x: 0, y: 9 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'secret', targetX: 18 * TILE_SIZE, targetY: 300,
      },
      {
        x: 21 * TILE_SIZE, y: 9 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'peanut-boss', targetX: 2 * TILE_SIZE, targetY: 12 * TILE_SIZE,
      },
    ],
    enemies: [
      { type: 'runner', x: 6 * TILE_SIZE, y: 8 * TILE_SIZE },
      { type: 'runner', x: 10 * TILE_SIZE, y: 5 * TILE_SIZE },
      { type: 'spitter', x: 14 * TILE_SIZE, y: 5 * TILE_SIZE },
      { type: 'spitter', x: 17 * TILE_SIZE, y: 8 * TILE_SIZE },
      { type: 'shield_guard', x: 12 * TILE_SIZE, y: 8 * TILE_SIZE },
      { type: 'mine_bug', x: 8 * TILE_SIZE, y: 8 * TILE_SIZE },
      { type: 'mine_bug', x: 18 * TILE_SIZE, y: 8 * TILE_SIZE },
    ],
    collectibles: [
      { type: 'maxhp', x: 11 * TILE_SIZE, y: 5 * TILE_SIZE, id: 'final-maxhp' },
    ],
  });
  rooms.push(final);

  // Room 9: Peanut Man Boss Arena - "The Peanut Gallery"
  const peanutBoss = createRoom('peanut-boss', 30, 14, (g) => {
    setWalls(g);
    addPlatform(g, 9, 8, 12);
    addPlatform(g, 7, 18, 22);
    addPlatform(g, 10, 24, 27);
    g[11][0] = 0; g[12][0] = 0; g[13][0] = 0;
  }, {
    gridX: 4, gridY: 0,
    bgColor: 0x1a0808,
    bgLayers: { far: 'bg-boss-far', mid: 'bg-boss-mid', near: 'bg-boss-near' },
    tileTheme: { platform: 'tile-dark-water', spike: 'tile-broken-glass' },
    decorations: [
      { type: 'prop-pillar', x: 5 * TILE_SIZE, y: 8 * TILE_SIZE, depth: -1 },
      { type: 'prop-pillar', x: 15 * TILE_SIZE, y: 8 * TILE_SIZE, depth: -1 },
      { type: 'prop-pillar', x: 25 * TILE_SIZE, y: 8 * TILE_SIZE, depth: -1 },
      { type: 'prop-velvet-curtain', x: 1 * TILE_SIZE, y: 2 * TILE_SIZE, depth: -1 },
      { type: 'prop-velvet-curtain', x: 29 * TILE_SIZE, y: 2 * TILE_SIZE, depth: -1, flipX: true },
    ],
    lightSources: [
      { x: 15 * TILE_SIZE, y: 3 * TILE_SIZE, radius: 120, color: 0xff4422, intensity: 0.08 },
      { x: 5 * TILE_SIZE, y: 5 * TILE_SIZE, radius: 80, color: 0xff6644, intensity: 0.05 },
      { x: 25 * TILE_SIZE, y: 5 * TILE_SIZE, radius: 80, color: 0xff6644, intensity: 0.05 },
    ],
    doors: [
      {
        x: 0, y: 11 * TILE_SIZE,
        width: TILE_SIZE, height: 3 * TILE_SIZE,
        targetRoom: 'final', targetX: 20 * TILE_SIZE, targetY: 300,
      },
    ],
    enemies: [],
    savePoint: { x: 3 * TILE_SIZE, y: 12 * TILE_SIZE },
  });
  rooms.push(peanutBoss);

  // Training Arena — flat ground, a couple platforms, no doors out.
  // Used for combat testing and Playwright-driven evaluation.
  const training = createRoom('training', 40, 15, (g) => {
    setWalls(g);
    addPlatform(g, 12, 2, 38);     // main ground
    addPlatform(g, 9, 6, 10);      // left platform
    addPlatform(g, 9, 18, 22);     // center platform
    addPlatform(g, 9, 30, 34);     // right platform
    addPlatform(g, 6, 14, 16);     // high center ledge
  }, {
    gridX: 99, gridY: 99,
    bgColor: 0x111118,
    bgLayers: { far: 'bg-alley-1-far', mid: 'bg-alley-1-mid', near: 'bg-alley-1-near' },
    tileTheme: { platform: 'tile-street', spike: 'tile-broken-glass' },
    groundLineY: 12 * TILE_SIZE,
    doors: [],
    enemies: [],
    savePoint: { x: 4 * TILE_SIZE, y: 11 * TILE_SIZE },
    lightSources: [
      { x: 10 * TILE_SIZE, y: 4 * TILE_SIZE, radius: 200, color: 0xffffff, intensity: 0.15 },
      { x: 30 * TILE_SIZE, y: 4 * TILE_SIZE, radius: 200, color: 0xffffff, intensity: 0.15 },
    ],
  });
  rooms.push(training);

  return rooms;
}

export { TILE_SIZE };
