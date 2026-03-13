import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public', 'assets', 'sprites');
const GENERATED_ROOT = path.join(ROOT, 'generatedSprites');

// Runtime-locked sprite spec for Phaser.
const FRAME_SIZE = 128;
const ANCHOR_X = Math.floor(FRAME_SIZE / 2);
const ANCHOR_Y = 112;

type ActionName =
  | 'idle'
  | 'run'
  | 'jump'
  | 'walk'
  | 'skid'
  | 'climb'
  | 'attack'
  | 'crouch'
  | 'crawl';

interface ActionSpec {
  name: ActionName;
  targetFrames: number;
  hasTransparentBg: boolean;
  generatedDir?: string;
  primaryFiles?: string[];
  fallbackFiles: string[];
  frameRate: number;
  repeat: number;
}

const LEGACY_FALLBACKS = {
  idle: Array.from({ length: 17 }, (_, i) => path.join(ROOT, 'Idle', `FatmanIdle${i}.png`)),
  run: [
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman run frame 1', '3_01', 'Copy of Fatman Character Sprites_Fatman run frame 1', '3_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman run frame 2', '3_01', 'Copy of Fatman Character Sprites_Fatman run frame 2', '3_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman run frame 3', '3_01', 'Copy of Fatman Character Sprites_Fatman run frame 3', '3_0001.png'),
  ],
  walk: [
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman walk fram 1', '3_01', 'Copy of Fatman Character Sprites_Fatman walk fram 1', '3_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman walk fram 2', '3_01', 'Copy of Fatman Character Sprites_Fatman walk fram 2', '3_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman walk fram 3', '3_01', 'Copy of Fatman Character Sprites_Fatman walk fram 3', '3_0001.png'),
  ],
  skid: [
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman skid frame 1', '2_01', 'Copy of Fatman Character Sprites_Fatman skid frame 1', '2_0002.png'),
    path.join(ROOT, 'fatmanSprites', 'Copy of Fatman Character Sprites_Fatman skid frame 2', '2_01', 'Copy of Fatman Character Sprites_Fatman skid frame 2', '2_0001.png'),
  ],
};

const NEW_FATMAN_PRIMARY = {
  idle: [
    path.join(ROOT, 'fatmanSprites', 'idle', 'Fatman_idle 1', '3_01', 'Fatman_idle 1', '3_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'idle', 'Fatman_idle 2', '3_01', 'Fatman_idle 2', '3_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'idle', 'Fatman_idle 3', '3_01', 'Fatman_idle 3', '3_0001.png'),
  ],
  run: [
    path.join(ROOT, 'fatmanSprites', 'run', 'Fatman_Run 1', '5_01', 'Fatman_Run 1', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'run', 'Fatman_Run 2', '5_01', 'Fatman_Run 2', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'run', 'Fatman_Run 3', '5_01', 'Fatman_Run 3', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'run', 'Fatman_Run 4', '5_01', 'Fatman_Run 4', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'run', 'Fatman_Run 5', '5_01', 'Fatman_Run 5', '5_0001.png'),
  ],
  jump: [
    path.join(ROOT, 'fatmanSprites', 'jump', 'Fatman_Jump 1', '5_01', 'Fatman_Jump 1', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'jump', 'Fatman_Jump 2', '5_01', 'Fatman_Jump 2', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'jump', 'Fatman_Jump 3', '5_01', 'Fatman_Jump 3', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'jump', 'Fatman_Jump 4', '5_01', 'Fatman_Jump 4', '5_0001.png'),
    path.join(ROOT, 'fatmanSprites', 'jump', 'Fatman_Jump 5', '5_01', 'Fatman_Jump 5', '5_0001.png'),
  ],
};

const ACTIONS: ActionSpec[] = [
  { name: 'idle', targetFrames: 12, hasTransparentBg: false, generatedDir: 'idle', primaryFiles: NEW_FATMAN_PRIMARY.idle, fallbackFiles: LEGACY_FALLBACKS.idle, frameRate: 10, repeat: -1 },
  { name: 'run', targetFrames: 8, hasTransparentBg: false, generatedDir: 'run', primaryFiles: NEW_FATMAN_PRIMARY.run, fallbackFiles: LEGACY_FALLBACKS.run, frameRate: 12, repeat: -1 },
  { name: 'jump', targetFrames: 5, hasTransparentBg: false, generatedDir: 'jump', primaryFiles: NEW_FATMAN_PRIMARY.jump, fallbackFiles: [...LEGACY_FALLBACKS.run, LEGACY_FALLBACKS.idle[0]], frameRate: 8, repeat: 0 },
  { name: 'walk', targetFrames: 6, hasTransparentBg: false, generatedDir: 'walk', fallbackFiles: [...LEGACY_FALLBACKS.walk, ...NEW_FATMAN_PRIMARY.run, ...LEGACY_FALLBACKS.run], frameRate: 8, repeat: -1 },
  { name: 'skid', targetFrames: 3, hasTransparentBg: false, generatedDir: 'skid', fallbackFiles: [...LEGACY_FALLBACKS.skid, ...NEW_FATMAN_PRIMARY.run, ...LEGACY_FALLBACKS.run], frameRate: 8, repeat: 0 },
  { name: 'climb', targetFrames: 4, hasTransparentBg: false, generatedDir: 'climb', fallbackFiles: [...NEW_FATMAN_PRIMARY.jump, ...NEW_FATMAN_PRIMARY.run], frameRate: 8, repeat: -1 },
  { name: 'attack', targetFrames: 5, hasTransparentBg: false, generatedDir: 'attack', fallbackFiles: [...NEW_FATMAN_PRIMARY.run, ...NEW_FATMAN_PRIMARY.jump], frameRate: 11, repeat: 0 },
  { name: 'crouch', targetFrames: 3, hasTransparentBg: false, generatedDir: 'crouch', fallbackFiles: [NEW_FATMAN_PRIMARY.idle[0], ...NEW_FATMAN_PRIMARY.run], frameRate: 6, repeat: -1 },
  { name: 'crawl', targetFrames: 4, hasTransparentBg: false, generatedDir: 'crawl', fallbackFiles: [...NEW_FATMAN_PRIMARY.run, ...NEW_FATMAN_PRIMARY.jump], frameRate: 8, repeat: -1 },
];

interface EnemyVariant {
  name: string;
  hueShift: number;
  frameSize: number;
  targetFrames: number;
  fitScale: number;
  brightness: number;
}

const ENEMY_VARIANTS: EnemyVariant[] = [
  { name: 'grunt', hueShift: 0, frameSize: 90, targetFrames: 17, fitScale: 0.72, brightness: 0.9 },
  { name: 'floater', hueShift: 180, frameSize: 77, targetFrames: 17, fitScale: 0.62, brightness: 1.1 },
  { name: 'boss', hueShift: 90, frameSize: 166, targetFrames: 17, fitScale: 0.95, brightness: 0.8 },
];

async function removeBackground(input: Buffer): Promise<Buffer> {
  const image = sharp(input);
  const { width, height } = await image.metadata();
  if (!width || !height) throw new Error('Cannot read image dimensions');

  const raw = await image.ensureAlpha().raw().toBuffer();

  // Sample a grid of points around the border to find background colors
  const borderColors: Array<[number, number, number]> = [];
  const sampleStep = 5;
  for (let x = 0; x < width; x += sampleStep) {
    for (const y of [0, 1, height - 2, height - 1]) {
      const idx = (y * width + x) * 4;
      borderColors.push([raw[idx], raw[idx + 1], raw[idx + 2]]);
    }
  }
  for (let y = 0; y < height; y += sampleStep) {
    for (const x of [0, 1, width - 2, width - 1]) {
      const idx = (y * width + x) * 4;
      borderColors.push([raw[idx], raw[idx + 1], raw[idx + 2]]);
    }
  }

  // Cluster border colors into up to 2 groups (for checkerboard patterns)
  const bgColors: Array<[number, number, number]> = [];
  if (borderColors.length > 0) {
    const first = borderColors[0];
    bgColors.push(first);

    for (const c of borderColors) {
      let isNew = true;
      for (const bg of bgColors) {
        const d = Math.sqrt((c[0] - bg[0]) ** 2 + (c[1] - bg[1]) ** 2 + (c[2] - bg[2]) ** 2);
        if (d < 30) { isNew = false; break; }
      }
      if (isNew && bgColors.length < 3) {
        bgColors.push(c);
      }
    }
  }

  const THRESHOLD = 40;
  const FEATHER = 12;
  const output = Buffer.from(raw);

  for (let i = 0; i < output.length; i += 4) {
    const r = output[i], g = output[i + 1], b = output[i + 2];

    let minDist = Infinity;
    for (const bg of bgColors) {
      const d = Math.sqrt((r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2);
      if (d < minDist) minDist = d;
    }

    if (minDist < THRESHOLD) {
      output[i + 3] = 0;
    } else if (minDist < THRESHOLD + FEATHER) {
      output[i + 3] = Math.round(((minDist - THRESHOLD) / FEATHER) * 255);
    }
  }

  // Flood fill from edges to only remove connected background regions
  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) {
    alpha[i] = output[i * 4 + 3];
  }

  const visited = new Uint8Array(width * height);
  const queue: number[] = [];

  // Seed from edges
  for (let x = 0; x < width; x++) {
    if (alpha[x] === 0) { queue.push(x); visited[x] = 1; }
    const bottom = (height - 1) * width + x;
    if (alpha[bottom] === 0) { queue.push(bottom); visited[bottom] = 1; }
  }
  for (let y = 0; y < height; y++) {
    const left = y * width;
    if (alpha[left] === 0) { queue.push(left); visited[left] = 1; }
    const right = y * width + width - 1;
    if (alpha[right] === 0) { queue.push(right); visited[right] = 1; }
  }

  // BFS flood fill - only pixels connected to edges stay transparent
  while (queue.length > 0) {
    const pos = queue.shift()!;
    const px = pos % width;
    const py = Math.floor(pos / width);

    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nx = px + dx;
      const ny = py + dy;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const npos = ny * width + nx;
      if (visited[npos]) continue;
      if (alpha[npos] === 0) {
        visited[npos] = 1;
        queue.push(npos);
      }
    }
  }

  // Restore alpha for interior transparent pixels (keep the character)
  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i] === 0 && !visited[i]) {
      output[i * 4 + 3] = 255;
    }
  }

  return sharp(output, { raw: { width, height, channels: 4 } })
    .png()
    .toBuffer();
}

async function normalizeToAnchoredFrame(input: Buffer): Promise<Buffer> {
  const trimmed = sharp(input).trim();
  const trimmedBuffer = await trimmed.png().toBuffer();
  const meta = await sharp(trimmedBuffer).metadata();
  const width = meta.width ?? FRAME_SIZE;
  const height = meta.height ?? FRAME_SIZE;

  const maxW = FRAME_SIZE - 12;
  const maxH = FRAME_SIZE - 8;
  let normalized = trimmedBuffer;
  let finalW = width;
  let finalH = height;

  if (width > maxW || height > maxH) {
    normalized = await sharp(trimmedBuffer)
      .resize(maxW, maxH, { fit: 'inside' })
      .png()
      .toBuffer();
    const resizedMeta = await sharp(normalized).metadata();
    finalW = resizedMeta.width ?? maxW;
    finalH = resizedMeta.height ?? maxH;
  }

  const left = Math.max(0, Math.round(ANCHOR_X - finalW / 2));
  const top = Math.max(0, Math.round(ANCHOR_Y - finalH));

  return sharp({
    create: {
      width: FRAME_SIZE,
      height: FRAME_SIZE,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: normalized, left, top }])
    .png()
    .toBuffer();
}

async function processFrame(filePath: string, hasTransparentBg: boolean): Promise<Buffer> {
  let buf: Buffer = Buffer.from(await fs.promises.readFile(filePath));
  if (!hasTransparentBg) {
    buf = Buffer.from(await removeBackground(buf));
  }
  return normalizeToAnchoredFrame(buf);
}

const PHASE_ORDER: Record<string, string[]> = {
  attack: ['windup', 'strike', 'recovery'],
  climb: ['enter', 'loop', 'exit'],
  crawl: ['start', 'loop', 'stop'],
  crouch: ['enter', 'hold', 'exit'],
  idle: ['loop'],
  jump: ['takeoff', 'ascent', 'apex', 'fall', 'land'],
  run: ['start', 'loop', 'stop'],
  walk: ['loop'],
  skid: ['enter', 'hold', 'exit'],
};

function listGeneratedPngs(folderPath: string, actionName?: string): string[] {
  if (!fs.existsSync(folderPath)) return [];
  const files = fs
    .readdirSync(folderPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.png'))
    .map((entry) => path.join(folderPath, entry.name));

  const order = actionName ? PHASE_ORDER[actionName] : undefined;
  if (!order) {
    return files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  }

  return files.sort((a, b) => {
    const nameA = path.basename(a).toLowerCase();
    const nameB = path.basename(b).toLowerCase();
    let idxA = order.findIndex((phase) => nameA.includes(phase));
    let idxB = order.findIndex((phase) => nameB.includes(phase));
    if (idxA === -1) idxA = order.length;
    if (idxB === -1) idxB = order.length;
    if (idxA !== idxB) return idxA - idxB;
    return nameA.localeCompare(nameB, undefined, { numeric: true, sensitivity: 'base' });
  });
}

function cycleToLength<T>(items: T[], target: number): T[] {
  if (items.length === 0 || target <= 0) return [];
  if (items.length >= target) return items.slice(0, target);
  const result: T[] = [];
  for (let i = 0; i < target; i++) {
    result.push(items[i % items.length]);
  }
  return result;
}

async function buildSpriteSheet(
  frames: Buffer[],
  outputPath: string,
  frameSize: number
): Promise<void> {
  const sheetWidth = frameSize * frames.length;
  const composites = frames.map((buf, i) => ({
    input: buf,
    left: i * frameSize,
    top: 0,
  }));

  await sharp({
    create: {
      width: sheetWidth,
      height: frameSize,
      channels: 4 as const,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toFile(outputPath);

  console.log(`  -> ${path.basename(outputPath)} (${frames.length} frames, ${sheetWidth}x${frameSize})`);
}

async function generateEnemyVariant(
  sourceSheet: string,
  variant: EnemyVariant,
  sourceFrameSize: number
): Promise<void> {
  const sheetMeta = await sharp(sourceSheet).metadata();
  const sourceWidth = sheetMeta.width ?? 0;
  const sourceHeight = sheetMeta.height ?? 0;
  if (!sourceWidth || !sourceHeight) {
    throw new Error(`Could not read source sheet dimensions for ${sourceSheet}`);
  }

  const sourceFrames = Math.max(1, Math.floor(sourceWidth / sourceFrameSize));
  const maxSpriteSize = Math.round(variant.frameSize * variant.fitScale);
  const frames: Buffer[] = [];

  for (let i = 0; i < sourceFrames; i++) {
    const left = i * sourceFrameSize;
    const width = Math.min(sourceFrameSize, sourceWidth - left);
    if (width <= 0) continue;

    const tinted = await sharp(sourceSheet)
      .extract({ left, top: 0, width, height: sourceHeight })
      .modulate({
        hue: variant.hueShift,
        brightness: variant.brightness,
        saturation: 1.2,
      })
      .resize(maxSpriteSize, maxSpriteSize, { fit: 'inside' })
      .png()
      .toBuffer();

    const centered = await sharp({
      create: {
        width: variant.frameSize,
        height: variant.frameSize,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: tinted, gravity: 'center' }])
      .png()
      .toBuffer();

    frames.push(centered);
  }

  if (frames.length === 0) {
    throw new Error(`No frames extracted from ${sourceSheet}`);
  }

  const cycledFrames = cycleToLength(frames, variant.targetFrames);
  const outPath = path.join(OUT, `enemy-${variant.name}.png`);
  await buildSpriteSheet(cycledFrames, outPath, variant.frameSize);
  console.log(
    `  -> enemy-${variant.name}.png (${cycledFrames.length} frames from ${frames.length} source, hue+${variant.hueShift})`,
  );
}

async function generateTileset(): Promise<void> {
  const tileSize = 32;
  const cols = 8;
  const rows = 4;
  const colors = [
    { r: 60, g: 60, b: 80, alpha: 255 },    // dark stone
    { r: 80, g: 70, b: 55, alpha: 255 },    // brown rock
    { r: 45, g: 85, b: 45, alpha: 255 },    // mossy stone
    { r: 90, g: 40, b: 40, alpha: 255 },    // red brick
    { r: 50, g: 50, b: 70, alpha: 255 },    // dark blue stone
    { r: 100, g: 90, b: 60, alpha: 255 },   // sandstone
    { r: 30, g: 30, b: 30, alpha: 255 },    // void/dark
    { r: 0, g: 0, b: 0, alpha: 0 },         // empty/air
    { r: 70, g: 70, b: 90, alpha: 255 },    // platform top
    { r: 55, g: 55, b: 75, alpha: 255 },    // platform body
    { r: 40, g: 80, b: 100, alpha: 255 },   // ice
    { r: 120, g: 60, b: 30, alpha: 255 },   // lava border
    { r: 200, g: 80, b: 20, alpha: 255 },   // lava
    { r: 180, g: 160, b: 60, alpha: 255 },  // save point
    { r: 100, g: 50, b: 120, alpha: 255 },  // ability pickup
    { r: 80, g: 80, b: 100, alpha: 255 },   // breakable wall
    { r: 50, g: 60, b: 50, alpha: 255 },    // background stone 1
    { r: 40, g: 50, b: 40, alpha: 255 },    // background stone 2
    { r: 60, g: 55, b: 45, alpha: 255 },    // background brick
    { r: 35, g: 45, b: 55, alpha: 255 },    // background dark
    { r: 70, g: 90, b: 70, alpha: 255 },    // door top
    { r: 60, g: 80, b: 60, alpha: 255 },    // door body
    { r: 90, g: 60, b: 90, alpha: 255 },    // spike
    { r: 50, g: 70, b: 90, alpha: 255 },    // water top
    { r: 40, g: 55, b: 80, alpha: 255 },    // water body
    { r: 30, g: 40, b: 60, alpha: 255 },    // water deep
    { r: 100, g: 100, b: 110, alpha: 255 }, // chain/decoration
    { r: 85, g: 75, b: 65, alpha: 255 },    // pillar
    { r: 0, g: 0, b: 0, alpha: 128 },       // shadow
    { r: 200, g: 200, b: 100, alpha: 255 }, // light/torch
    { r: 90, g: 90, b: 90, alpha: 255 },    // metal
    { r: 60, g: 40, b: 30, alpha: 255 },    // wood
  ];

  const width = cols * tileSize;
  const height = rows * tileSize;

  const composites: sharp.OverlayOptions[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      if (idx >= colors.length) break;
      const c = colors[idx];

      const tileBuf = await sharp({
        create: {
          width: tileSize,
          height: tileSize,
          channels: 4,
          background: c,
        },
      })
        .png()
        .toBuffer();

      const borderBuf = await sharp(tileBuf)
        .composite([
          {
            input: await sharp({
              create: {
                width: tileSize - 2,
                height: tileSize - 2,
                channels: 4,
                background: {
                  r: Math.min(255, c.r + 15),
                  g: Math.min(255, c.g + 15),
                  b: Math.min(255, c.b + 15),
                  alpha: c.alpha,
                },
              },
            })
              .png()
              .toBuffer(),
            left: 1,
            top: 1,
          },
        ])
        .png()
        .toBuffer();

      composites.push({
        input: borderBuf,
        left: col * tileSize,
        top: row * tileSize,
      });
    }
  }

  const outPath = path.join(ROOT, 'public', 'assets', 'tiles', 'tileset.png');
  await sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toFile(outPath);

  console.log(`  -> tileset.png (${cols}x${rows} tiles, ${tileSize}px each)`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'public', 'assets', 'tiles'), { recursive: true });

  console.log('=== Fatman Sprite Pipeline ===\n');

  console.log('Processing player animations...');
  const selectionData: Record<string, { source: 'fatman' | 'generated' | 'fallback'; files: string[] }> = {};

  for (const action of ACTIONS) {
    const primaryFiles = (action.primaryFiles ?? []).filter((f) => fs.existsSync(f));
    const generatedFiles = action.generatedDir
      ? listGeneratedPngs(path.join(GENERATED_ROOT, action.generatedDir), action.name)
      : [];
    const fallbackFiles = action.fallbackFiles.filter((f) => fs.existsSync(f));
    let chosen: string[] = [];
    let sourceType: 'fatman' | 'generated' | 'fallback' = 'fallback';

    if (primaryFiles.length > 0) {
      chosen = primaryFiles;
      sourceType = 'fatman';
    } else if (generatedFiles.length > 0) {
      chosen = generatedFiles;
      sourceType = 'generated';
    } else {
      chosen = fallbackFiles;
      sourceType = 'fallback';
    }

    if (chosen.length === 0) {
      console.log(`  SKIP: ${action.name} (no files found in generated or fallback sources)`);
      continue;
    }

    const selectedFiles = sourceType === 'fatman' ? chosen : cycleToLength(chosen, action.targetFrames);
    selectionData[action.name] = {
      source: sourceType,
      files: selectedFiles.map((file) => path.relative(ROOT, file)),
    };

    console.log(`  ${action.name}: processing ${selectedFiles.length} frames (${sourceType})...`);
    const frames: Buffer[] = [];
    for (const file of selectedFiles) {
      try {
        const frame = await processFrame(file, action.hasTransparentBg);
        frames.push(frame);
      } catch (err) {
        console.log(`    WARN: skipping ${path.basename(file)}: ${err}`);
      }
    }

    if (frames.length > 0) {
      const outPath = path.join(OUT, `fatman-${action.name}.png`);
      await buildSpriteSheet(frames, outPath, FRAME_SIZE);
    }
  }

  console.log('\nGenerating enemy variants from idle sheet...');
  const idleSheet = path.join(OUT, 'fatman-idle.png');
  if (fs.existsSync(idleSheet)) {
    for (const variant of ENEMY_VARIANTS) {
      try {
        await generateEnemyVariant(idleSheet, variant, FRAME_SIZE);
      } catch (err) {
        console.log(`  WARN: enemy ${variant.name}: ${err}`);
      }
    }
  }

  console.log('\nGenerating tileset...');
  await generateTileset();

  console.log('\nBuilding sprite atlas JSON...');
  const atlasData = {
    frames: {} as Record<string, object>,
    meta: {
      app: 'fatman-sprite-pipeline',
      version: '1.0',
      image: '',
      format: 'RGBA8888',
      size: { w: 0, h: FRAME_SIZE },
    },
  };

  for (const action of ACTIONS) {
    const sheetPath = path.join(OUT, `fatman-${action.name}.png`);
    if (!fs.existsSync(sheetPath)) continue;
    const meta = await sharp(sheetPath).metadata();
    const numFrames = Math.round(meta.width! / FRAME_SIZE);
    for (let i = 0; i < numFrames; i++) {
      atlasData.frames[`${action.name}_${i}`] = {
        frame: { x: i * FRAME_SIZE, y: 0, w: FRAME_SIZE, h: FRAME_SIZE },
        sourceSize: { w: FRAME_SIZE, h: FRAME_SIZE },
      };
    }
  }

  const atlasPath = path.join(OUT, 'sprite-atlas.json');
  fs.writeFileSync(atlasPath, JSON.stringify(atlasData, null, 2));
  console.log('  -> sprite-atlas.json');

  const manifestPath = path.join(OUT, 'fatman-animation-manifest.json');
  const manifest = {
    spec: {
      frameWidth: FRAME_SIZE,
      frameHeight: FRAME_SIZE,
      anchor: { x: ANCHOR_X, y: ANCHOR_Y },
      facing: 'right-master',
    },
    actions: ACTIONS.map((action) => ({
      name: action.name,
      sheet: `fatman-${action.name}.png`,
      targetFrames: action.targetFrames,
      frameRate: action.frameRate,
      repeat: action.repeat,
      source: selectionData[action.name]?.source ?? 'fallback',
    })),
    selection: selectionData,
  };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log('  -> fatman-animation-manifest.json');

  console.log('\n=== Done! ===');
}

main().catch(console.error);
