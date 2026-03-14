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
  | 'rush'
  | 'jump'
  | 'double-jump'
  | 'walk'
  | 'skid'
  | 'climb'
  | 'attack'
  | 'breakdance-combo'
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
  idle: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'idle', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  run: Array.from({ length: 9 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'run', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  jump: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'jump', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  doubleJump: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'double-jump', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  rush: Array.from({ length: 10 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'rush-jump', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  skid: Array.from({ length: 3 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'skid', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  attack: Array.from({ length: 5 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'attack', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  breakdanceCombo: Array.from({ length: 12 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'breakdance-combo', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  crouch: Array.from({ length: 3 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'crouch', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
};

const ACTIONS: ActionSpec[] = [
  { name: 'idle', targetFrames: 8, hasTransparentBg: true, generatedDir: 'idle', primaryFiles: NEW_FATMAN_PRIMARY.idle, fallbackFiles: LEGACY_FALLBACKS.idle, frameRate: 8, repeat: -1 },
  { name: 'run', targetFrames: 9, hasTransparentBg: true, generatedDir: 'run', primaryFiles: NEW_FATMAN_PRIMARY.run, fallbackFiles: LEGACY_FALLBACKS.run, frameRate: 12, repeat: -1 },
  { name: 'rush', targetFrames: 10, hasTransparentBg: true, generatedDir: 'run', primaryFiles: NEW_FATMAN_PRIMARY.rush, fallbackFiles: NEW_FATMAN_PRIMARY.run, frameRate: 14, repeat: -1 },
  { name: 'jump', targetFrames: 8, hasTransparentBg: true, generatedDir: 'jump', primaryFiles: NEW_FATMAN_PRIMARY.jump, fallbackFiles: [...LEGACY_FALLBACKS.run, LEGACY_FALLBACKS.idle[0]], frameRate: 10, repeat: 0 },
  { name: 'double-jump', targetFrames: 8, hasTransparentBg: true, generatedDir: 'jump', primaryFiles: NEW_FATMAN_PRIMARY.doubleJump, fallbackFiles: NEW_FATMAN_PRIMARY.jump, frameRate: 10, repeat: 0 },
  { name: 'walk', targetFrames: 6, hasTransparentBg: false, generatedDir: 'walk', fallbackFiles: [...LEGACY_FALLBACKS.walk, ...NEW_FATMAN_PRIMARY.run, ...LEGACY_FALLBACKS.run], frameRate: 8, repeat: -1 },
  { name: 'skid', targetFrames: 3, hasTransparentBg: true, generatedDir: 'skid', primaryFiles: NEW_FATMAN_PRIMARY.skid, fallbackFiles: [...LEGACY_FALLBACKS.skid, ...NEW_FATMAN_PRIMARY.run, ...LEGACY_FALLBACKS.run], frameRate: 8, repeat: 0 },
  { name: 'climb', targetFrames: 4, hasTransparentBg: false, generatedDir: 'climb', fallbackFiles: [...NEW_FATMAN_PRIMARY.jump, ...NEW_FATMAN_PRIMARY.run], frameRate: 8, repeat: -1 },
  { name: 'attack', targetFrames: 5, hasTransparentBg: true, generatedDir: 'attack', primaryFiles: NEW_FATMAN_PRIMARY.attack, fallbackFiles: [...NEW_FATMAN_PRIMARY.run, ...NEW_FATMAN_PRIMARY.jump], frameRate: 11, repeat: 0 },
  { name: 'breakdance-combo', targetFrames: 12, hasTransparentBg: true, generatedDir: 'attack', primaryFiles: NEW_FATMAN_PRIMARY.breakdanceCombo, fallbackFiles: NEW_FATMAN_PRIMARY.attack, frameRate: 11, repeat: 0 },
  { name: 'crouch', targetFrames: 3, hasTransparentBg: true, generatedDir: 'crouch', primaryFiles: NEW_FATMAN_PRIMARY.crouch, fallbackFiles: [NEW_FATMAN_PRIMARY.idle[0], ...NEW_FATMAN_PRIMARY.run], frameRate: 6, repeat: -1 },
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

interface EnemyCutSource {
  name: 'runner' | 'spitter' | 'shield-guard' | 'mine-bug';
  frameSize: number;
  targetFrames: number;
  fitScale: number;
  framesDir: string;
  skipFrames?: number[];
}

const ENEMY_VARIANTS: EnemyVariant[] = [
  { name: 'grunt', hueShift: 0, frameSize: 90, targetFrames: 17, fitScale: 0.72, brightness: 0.9 },
  { name: 'floater', hueShift: 180, frameSize: 77, targetFrames: 17, fitScale: 0.62, brightness: 1.1 },
  { name: 'boss', hueShift: 90, frameSize: 166, targetFrames: 17, fitScale: 0.95, brightness: 0.8 },
];

const ENEMY_CUT_SOURCES: EnemyCutSource[] = [
  {
    name: 'runner',
    frameSize: 90,
    targetFrames: 17,
    fitScale: 0.9,
    framesDir: path.join(ROOT, 'fatmanSprites', 'cut', 'enemy-runner', 'aligned-frames'),
    skipFrames: [8],
  },
  {
    name: 'spitter',
    frameSize: 90,
    targetFrames: 17,
    fitScale: 0.9,
    framesDir: path.join(ROOT, 'fatmanSprites', 'cut', 'enemy-spitter', 'aligned-frames'),
  },
  {
    name: 'shield-guard',
    frameSize: 100,
    targetFrames: 17,
    fitScale: 0.92,
    framesDir: path.join(ROOT, 'fatmanSprites', 'cut', 'enemy-shield-guard', 'aligned-frames'),
  },
  {
    name: 'mine-bug',
    frameSize: 64,
    targetFrames: 17,
    fitScale: 0.95,
    framesDir: path.join(ROOT, 'fatmanSprites', 'cut', 'enemy-mine-bug', 'aligned-frames'),
  },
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

  // Flood fill from edges to only remove connected background regions.
  // Use a generous alpha cutoff so feather-zone pixels don't block the fill
  // (critical for checkerboard backgrounds where feather pixels sit between
  // alternating background colors).
  const FILL_ALPHA_CUTOFF = 200;
  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) {
    alpha[i] = output[i * 4 + 3];
  }

  const visited = new Uint8Array(width * height);
  const queue: number[] = [];

  for (let x = 0; x < width; x++) {
    if (alpha[x] < FILL_ALPHA_CUTOFF) { queue.push(x); visited[x] = 1; }
    const bottom = (height - 1) * width + x;
    if (alpha[bottom] < FILL_ALPHA_CUTOFF) { queue.push(bottom); visited[bottom] = 1; }
  }
  for (let y = 0; y < height; y++) {
    const left = y * width;
    if (alpha[left] < FILL_ALPHA_CUTOFF) { queue.push(left); visited[left] = 1; }
    const right = y * width + width - 1;
    if (alpha[right] < FILL_ALPHA_CUTOFF) { queue.push(right); visited[right] = 1; }
  }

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
      if (alpha[npos] < FILL_ALPHA_CUTOFF) {
        visited[npos] = 1;
        queue.push(npos);
      }
    }
  }

  // Restore alpha for interior transparent pixels not connected to edges
  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i] < FILL_ALPHA_CUTOFF && !visited[i]) {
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

async function ensureTransparentBg(filePath: string, hasTransparentBg: boolean): Promise<Buffer> {
  let buf: Buffer = Buffer.from(await fs.promises.readFile(filePath));
  if (!hasTransparentBg) {
    // Flatten onto a magenta background first so removeBackground gets a
    // consistent, character-distinct color to detect -- even for frames that
    // already have a (possibly broken) alpha channel.
    const meta = await sharp(buf).metadata();
    buf = await sharp({
      create: {
        width: meta.width!,
        height: meta.height!,
        channels: 4,
        background: { r: 255, g: 0, b: 255, alpha: 255 },
      },
    })
      .composite([{ input: buf, blend: 'over' }])
      .removeAlpha()
      .png()
      .toBuffer();

    buf = Buffer.from(await removeBackground(buf));
  }
  return sharp(buf).ensureAlpha().png().toBuffer();
}

async function processFrame(filePath: string, hasTransparentBg: boolean): Promise<Buffer> {
  const buf = await ensureTransparentBg(filePath, hasTransparentBg);
  return normalizeToAnchoredFrame(buf);
}

interface BBox { left: number; top: number; right: number; bottom: number; }

async function findTrimBounds(buf: Buffer): Promise<BBox> {
  const { width, height } = await sharp(buf).metadata() as { width: number; height: number };
  const raw = await sharp(buf).ensureAlpha().raw().toBuffer();

  const ALPHA_THRESHOLD = 40;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = raw[(y * width + x) * 4 + 3];
      if (a > ALPHA_THRESHOLD) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return { left: 0, top: 0, right: width, bottom: height };
  return { left: minX, top: minY, right: maxX + 1, bottom: maxY + 1 };
}

async function processFramesBatch(
  files: string[],
  hasTransparentBg: boolean,
): Promise<Buffer[]> {
  if (files.length <= 1) {
    const results: Buffer[] = [];
    for (const f of files) results.push(await processFrame(f, hasTransparentBg));
    return results;
  }

  const transparentBuffers: Buffer[] = [];
  for (const f of files) {
    transparentBuffers.push(await ensureTransparentBg(f, hasTransparentBg));
  }

  const allBounds: BBox[] = [];
  for (const buf of transparentBuffers) {
    allBounds.push(await findTrimBounds(buf));
  }

  // Filter out frames with broken/incomplete background removal.
  // Sort bounds by area, take the tightest half, then use their union.
  const firstMeta = await sharp(transparentBuffers[0]).metadata();
  const imgW = firstMeta.width ?? 1024;
  const imgH = firstMeta.height ?? 1024;

  const boundsWithArea = allBounds.map((b) => ({
    ...b,
    area: (b.right - b.left) * (b.bottom - b.top),
  }));
  boundsWithArea.sort((a, b) => a.area - b.area);

  const medianArea = boundsWithArea[Math.floor(boundsWithArea.length / 2)].area;
  const maxAllowedArea = Math.min(medianArea * 2, imgW * imgH * 0.5);

  const cleanBounds = boundsWithArea.filter((b) => b.area <= maxAllowedArea);
  const refBounds = cleanBounds.length > 0 ? cleanBounds : boundsWithArea;

  let unionLeft = Infinity, unionTop = Infinity, unionRight = 0, unionBottom = 0;
  for (const bbox of refBounds) {
    if (bbox.left < unionLeft) unionLeft = bbox.left;
    if (bbox.top < unionTop) unionTop = bbox.top;
    if (bbox.right > unionRight) unionRight = bbox.right;
    if (bbox.bottom > unionBottom) unionBottom = bbox.bottom;
  }

  // Add padding around the union to catch slight overflows from non-reference frames
  const PAD = 10;
  unionLeft = Math.max(0, unionLeft - PAD);
  unionTop = Math.max(0, unionTop - PAD);
  unionRight = Math.min(imgW, unionRight + PAD);
  unionBottom = Math.min(imgH, unionBottom + PAD);

  const cropW = unionRight - unionLeft;
  const cropH = unionBottom - unionTop;
  if (cropW <= 0 || cropH <= 0) {
    const results: Buffer[] = [];
    for (const buf of transparentBuffers) results.push(await normalizeToAnchoredFrame(buf));
    return results;
  }

  const maxW = FRAME_SIZE - 12;
  const maxH = FRAME_SIZE - 8;
  const scale = Math.min(1, maxW / cropW, maxH / cropH);
  const scaledW = Math.round(cropW * scale);
  const scaledH = Math.round(cropH * scale);
  const placeLeft = Math.max(0, Math.round(ANCHOR_X - scaledW / 2));
  const placeTop = Math.max(0, Math.round(ANCHOR_Y - scaledH));

  console.log(
    `    clean frames: ${cleanBounds.length}/${allBounds.length}, ` +
    `crop: [${unionLeft},${unionTop}]->[${unionRight},${unionBottom}] ${cropW}x${cropH} ` +
    `-> ${scaledW}x${scaledH}, scale=${scale.toFixed(3)}`
  );

  const results: Buffer[] = [];
  for (const buf of transparentBuffers) {
    const cropped = await sharp(buf)
      .extract({ left: unionLeft, top: unionTop, width: cropW, height: cropH })
      .resize(scaledW, scaledH, { fit: 'fill' })
      .png()
      .toBuffer();

    const frame = await sharp({
      create: {
        width: FRAME_SIZE,
        height: FRAME_SIZE,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: cropped, left: placeLeft, top: placeTop }])
      .png()
      .toBuffer();

    results.push(frame);
  }

  return results;
}

const PHASE_ORDER: Record<string, string[]> = {
  attack: ['windup', 'strike', 'recovery'],
  'breakdance-combo': ['windup', 'strike', 'recovery'],
  climb: ['enter', 'loop', 'exit'],
  crawl: ['start', 'loop', 'stop'],
  crouch: ['enter', 'hold', 'exit'],
  'double-jump': ['takeoff', 'ascent', 'apex', 'fall', 'land'],
  idle: ['loop'],
  jump: ['takeoff', 'ascent', 'apex', 'fall', 'land'],
  rush: ['start', 'loop', 'stop'],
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

async function generateEnemyFromCut(source: EnemyCutSource): Promise<void> {
  const frameFiles = listGeneratedPngs(source.framesDir);
  if (frameFiles.length === 0) {
    throw new Error(`No cut frames found in ${path.relative(ROOT, source.framesDir)}`);
  }

  const skip = new Set(source.skipFrames ?? []);
  const usableFiles = frameFiles.filter((file) => {
    const m = path.basename(file).match(/frame_(\d+)\.png$/i);
    const idx = m ? Number(m[1]) : -1;
    return !skip.has(idx);
  });

  if (usableFiles.length === 0) {
    throw new Error(`All frames skipped for enemy-${source.name}`);
  }

  const maxSpriteSize = Math.round(source.frameSize * source.fitScale);
  const frames: Buffer[] = [];

  for (const filePath of usableFiles) {
    const trimmed = await sharp(filePath).ensureAlpha().trim().png().toBuffer();
    const resized = await sharp(trimmed).resize(maxSpriteSize, maxSpriteSize, { fit: 'inside' }).png().toBuffer();
    const centered = await sharp({
      create: {
        width: source.frameSize,
        height: source.frameSize,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: resized, gravity: 'center' }])
      .png()
      .toBuffer();
    frames.push(centered);
  }

  const cycled = cycleToLength(frames, source.targetFrames);
  const outPath = path.join(OUT, `enemy-${source.name}.png`);
  await buildSpriteSheet(cycled, outPath, source.frameSize);
  console.log(`  -> enemy-${source.name}.png (${cycled.length} frames from ${frames.length} cleaned cut frames)`);
}

async function generateEnemyProjectileFromCut(): Promise<void> {
  const source = path.join(ROOT, 'fatmanSprites', 'cut', 'enemy-spit-proj', 'aligned-frames', 'frame_00.png');
  if (!fs.existsSync(source)) return;
  await sharp(source)
    .ensureAlpha()
    .trim()
    .resize(48, 32, { fit: 'inside' })
    .png()
    .toFile(path.join(OUT, 'enemy-spit-proj.png'));
  console.log('  -> enemy-spit-proj.png (cleaned from cut output)');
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
    let frames: Buffer[] = [];
    try {
      frames = await processFramesBatch(selectedFiles, action.hasTransparentBg);
    } catch (err) {
      console.log(`    WARN: batch failed for ${action.name}: ${err}`);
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

  console.log('\nGenerating staged enemy sheets...');
  for (const source of ENEMY_CUT_SOURCES) {
    try {
      await generateEnemyFromCut(source);
    } catch (err) {
      console.log(`  WARN: enemy-${source.name}: ${err}`);
    }
  }
  await generateEnemyProjectileFromCut();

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
