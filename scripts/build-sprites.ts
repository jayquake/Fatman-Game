import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public', 'assets', 'sprites');
const GENERATED_ROOT = path.join(ROOT, 'generatedSprites');

// Runtime-locked sprite spec for Phaser.
const FRAME_SIZE = 160;
const ANCHOR_X = Math.floor(FRAME_SIZE / 2);
const ANCHOR_Y = 140;

type ActionName =
  | 'idle'
  | 'run'
  | 'jump'
  | 'walk'
  | 'attack'
  | 'breakdance-combo'
  | 'belly-bounce'
  | 'dash'
  | 'skid'
  | 'crouch'
  | 'crawl'
  | 'wall-slide'
  | 'double-jump'
  | 'fall'
  | 'hurt'
  | 'dead';

interface ActionSpec {
  name: ActionName;
  targetFrames: number;
  hasTransparentBg: boolean;
  generatedDir?: string;
  primaryFiles?: string[];
  fallbackFiles: string[];
  frameRate: number;
  repeat: number;
  frameWidth?: number;
  /** Scale by width only — height grows to fit. Use for airborne actions (jump, bounce). */
  scaleByWidth?: boolean;
}

interface BatchResult {
  frames: Buffer[];
  frameHeight: number;
}

const NEW_FATMAN_PRIMARY = {
  idle: Array.from({ length: 10 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-idle', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  run: Array.from({ length: 10 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-run', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  jump: Array.from({ length: 12 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-jump', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  walk: Array.from({ length: 12 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-walk', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  attack: Array.from({ length: 7 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-attack', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  breakdanceCombo: Array.from({ length: 10 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-breakdance-windmill', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  bellyBounce: Array.from({ length: 7 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-belly-bounce', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  dash: Array.from({ length: 16 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-dash', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  skid: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-skid', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  crouch: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-crouch', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  crawl: Array.from({ length: 16 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-crawl', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  wallSlide: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-wall-slide', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  doubleJump: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-double-jump', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  fall: Array.from({ length: 8 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-fall', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  hurt: Array.from({ length: 4 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-hurt', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
  dead: Array.from({ length: 16 }, (_, i) =>
    path.join(ROOT, 'fatmanSprites', 'cut', 'new-dead', 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`),
  ),
};

const ACTIONS: ActionSpec[] = [
  { name: 'idle', targetFrames: 10, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.idle, fallbackFiles: [], frameRate: 4, repeat: -1 },
  { name: 'run', targetFrames: 10, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.run, fallbackFiles: [], frameRate: 12, repeat: -1 },
  { name: 'jump', targetFrames: 12, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.jump, fallbackFiles: [], frameRate: 10, repeat: 0, scaleByWidth: true },
  { name: 'walk', targetFrames: 12, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.walk, fallbackFiles: [], frameRate: 8, repeat: -1 },
  { name: 'attack', targetFrames: 7, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.attack, fallbackFiles: [], frameRate: 11, repeat: 0, frameWidth: 320 },
  { name: 'breakdance-combo', targetFrames: 10, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.breakdanceCombo, fallbackFiles: [], frameRate: 11, repeat: 0 },
  { name: 'belly-bounce', targetFrames: 7, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.bellyBounce, fallbackFiles: [], frameRate: 10, repeat: 0, scaleByWidth: true },
  { name: 'dash', targetFrames: 16, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.dash, fallbackFiles: [], frameRate: 14, repeat: 0 },
  { name: 'skid', targetFrames: 8, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.skid, fallbackFiles: [], frameRate: 10, repeat: 0 },
  { name: 'crouch', targetFrames: 8, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.crouch, fallbackFiles: [], frameRate: 8, repeat: 0 },
  { name: 'crawl', targetFrames: 16, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.crawl, fallbackFiles: [], frameRate: 6, repeat: -1 },
  { name: 'wall-slide', targetFrames: 8, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.wallSlide, fallbackFiles: [], frameRate: 6, repeat: -1 },
  { name: 'double-jump', targetFrames: 8, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.doubleJump, fallbackFiles: [], frameRate: 12, repeat: 0, scaleByWidth: true },
  { name: 'fall', targetFrames: 8, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.fall, fallbackFiles: [], frameRate: 8, repeat: -1, scaleByWidth: true },
  { name: 'hurt', targetFrames: 4, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.hurt, fallbackFiles: [], frameRate: 12, repeat: 0 },
  { name: 'dead', targetFrames: 16, hasTransparentBg: true, primaryFiles: NEW_FATMAN_PRIMARY.dead, fallbackFiles: [], frameRate: 8, repeat: 0 },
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
  name: 'runner' | 'spitter' | 'shield-guard' | 'mine-bug' | 'lackey';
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
  {
    name: 'lackey',
    frameSize: 90,
    targetFrames: 12,
    fitScale: 0.9,
    framesDir: path.join(ROOT, 'fatmanSprites', 'cut', 'enemy-lackey', 'aligned-frames'),
    skipFrames: [9, 11],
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
  const maxH = ANCHOR_Y - 12;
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

async function processFramesBatch(
  files: string[],
  hasTransparentBg: boolean,
  frameW: number = FRAME_SIZE,
  scaleByWidth: boolean = false,
): Promise<BatchResult> {
  if (files.length <= 1) {
    const results: Buffer[] = [];
    for (const f of files) results.push(await processFrame(f, hasTransparentBg));
    return { frames: results, frameHeight: FRAME_SIZE };
  }

  const anchorX = Math.floor(frameW / 2);
  const anchorY = ANCHOR_Y;

  const transparentBuffers: Buffer[] = [];
  for (const f of files) {
    transparentBuffers.push(await ensureTransparentBg(f, hasTransparentBg));
  }

  const trimmedBuffers: Buffer[] = [];
  const trimmedMetas: { width: number; height: number }[] = [];
  for (const buf of transparentBuffers) {
    const tb = await sharp(buf).trim().png().toBuffer();
    const m = await sharp(tb).metadata();
    trimmedBuffers.push(tb);
    trimmedMetas.push({ width: m.width ?? 1, height: m.height ?? 1 });
  }

  const refW = Math.max(...trimmedMetas.map(m => m.width));
  const refH = Math.max(...trimmedMetas.map(m => m.height));

  const maxW = frameW - 12;
  const maxH = anchorY - 12;
  const scale = scaleByWidth
    ? Math.min(1, maxW / refW)
    : Math.min(1, maxW / refW, maxH / refH);

  const maxScaledH = Math.ceil(refH * scale);
  const frameH = scaleByWidth
    ? Math.max(FRAME_SIZE, maxScaledH + 20)
    : FRAME_SIZE;
  const footY = frameH - (FRAME_SIZE - anchorY);

  console.log(
    `    batch: ${files.length} frames, body ref ${refW}x${refH}, scale=${scale.toFixed(3)}${scaleByWidth ? ` (width-only, frameH=${frameH})` : ''}, cell ${frameW}x${frameH}`
  );

  const results: Buffer[] = [];
  for (let i = 0; i < trimmedBuffers.length; i++) {
    const tw = trimmedMetas[i].width;
    const th = trimmedMetas[i].height;
    const scaledW = Math.max(1, Math.round(tw * scale));
    const scaledH = Math.max(1, Math.round(th * scale));

    let resized = trimmedBuffers[i];
    if (scale < 1) {
      resized = await sharp(trimmedBuffers[i])
        .resize(scaledW, scaledH, { fit: 'fill' })
        .png()
        .toBuffer();
    }

    const compLeft = Math.max(0, Math.round(anchorX - scaledW / 2));
    const compTop = Math.max(0, Math.round(footY - scaledH));

    const frame = await sharp({
      create: {
        width: frameW,
        height: frameH,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: resized, left: compLeft, top: compTop }])
      .png()
      .toBuffer();

    results.push(frame);
  }

  return { frames: results, frameHeight: frameH };
}

const PHASE_ORDER: Record<string, string[]> = {
  attack: ['windup', 'strike', 'recovery'],
  'breakdance-combo': ['windup', 'strike', 'recovery'],
  idle: ['loop'],
  jump: ['takeoff', 'ascent', 'apex', 'fall', 'land'],
  run: ['start', 'loop', 'stop'],
  walk: ['loop'],
  'belly-bounce': ['tuck', 'drop', 'impact', 'bounce', 'recovery'],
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
  frameSize: number,
  frameWidth?: number,
  frameHeight?: number,
): Promise<void> {
  const cellW = frameWidth ?? frameSize;
  const cellH = frameHeight ?? frameSize;
  const sheetWidth = cellW * frames.length;
  const composites = frames.map((buf, i) => ({
    input: buf,
    left: i * cellW,
    top: 0,
  }));

  await sharp({
    create: {
      width: sheetWidth,
      height: cellH,
      channels: 4 as const,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toFile(outputPath);

  console.log(`  -> ${path.basename(outputPath)} (${frames.length} frames, ${sheetWidth}x${cellH})`);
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

  // Resolve files for each action first
  const resolvedActions: { action: ActionSpec; files: string[]; sourceType: string }[] = [];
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
    resolvedActions.push({ action, files: selectedFiles, sourceType });
    selectionData[action.name] = {
      source: sourceType as any,
      files: selectedFiles.map((file) => path.relative(ROOT, file)),
    };
  }

  const computedHeights: Record<string, number> = {};

  for (const { action, files: selectedFiles, sourceType } of resolvedActions) {
    console.log(`  ${action.name}: processing ${selectedFiles.length} frames (${sourceType})...`);
    let result: BatchResult = { frames: [], frameHeight: FRAME_SIZE };
    try {
      result = await processFramesBatch(selectedFiles, action.hasTransparentBg, action.frameWidth, action.scaleByWidth);
    } catch (err) {
      console.log(`    WARN: batch failed for ${action.name}: ${err}`);
    }

    if (result.frames.length > 0) {
      const outPath = path.join(OUT, `fatman-${action.name}.png`);
      await buildSpriteSheet(result.frames, outPath, FRAME_SIZE, action.frameWidth, result.frameHeight);
      computedHeights[action.name] = result.frameHeight;
    }
  }

  if (Object.values(computedHeights).some(h => h !== FRAME_SIZE)) {
    console.log('\n  Frame heights for BootScene:');
    for (const [name, h] of Object.entries(computedHeights)) {
      if (h !== FRAME_SIZE) console.log(`    fatman-${name}: frameHeight=${h}`);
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
    const cellW = action.frameWidth ?? FRAME_SIZE;
    const meta = await sharp(sheetPath).metadata();
    const numFrames = Math.round(meta.width! / cellW);
    for (let i = 0; i < numFrames; i++) {
      atlasData.frames[`${action.name}_${i}`] = {
        frame: { x: i * cellW, y: 0, w: cellW, h: FRAME_SIZE },
        sourceSize: { w: cellW, h: FRAME_SIZE },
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
