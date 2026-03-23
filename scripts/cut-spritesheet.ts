import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');

interface CliOptions {
  input: string;
  outputDir: string;
  action: string;
  padding: number;
  alphaThreshold: number;
  minAreaRatio: number;
  transparent: boolean;
}

interface Region {
  left: number;
  top: number;
  right: number;
  bottom: number;
  area: number;
}

interface Manifest {
  sourceFile: string;
  action: string;
  width: number;
  height: number;
  frameCount: number;
  alphaThreshold: number;
  minAreaRatio: number;
  padding: number;
  frames: Array<{
    index: number;
    file: string;
    bbox: { left: number; top: number; right: number; bottom: number };
    size: { width: number; height: number };
  }>;
}

function parseArgs(argv: string[]): CliOptions {
  if (!argv[0]) {
    throw new Error(
      'Usage: npx tsx scripts/cut-spritesheet.ts <input-image> [--output-dir <dir>] [--action <name>] [--padding <n>] [--alpha-threshold <n>] [--min-area-ratio <n>] [--transparent]',
    );
  }

  const input = argv[0];
  const inferredAction = path.basename(input, path.extname(input))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  let outputDir = path.join('fatmanSprites', inferredAction || 'cut-sprites');
  let action = inferredAction || 'cut-sprites';
  let padding = 8;
  let alphaThreshold = 18;
  let minAreaRatio = 0.0012;
  let transparent = false;

  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--transparent') {
      transparent = true;
    } else if (arg === '--output-dir' && argv[i + 1]) {
      outputDir = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--output-dir=')) {
      outputDir = arg.split('=').slice(1).join('=');
    } else if (arg === '--action' && argv[i + 1]) {
      action = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--action=')) {
      action = arg.split('=').slice(1).join('=');
    } else if (arg === '--padding' && argv[i + 1]) {
      padding = Number(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--padding=')) {
      padding = Number(arg.split('=').slice(1).join('='));
    } else if (arg === '--alpha-threshold' && argv[i + 1]) {
      alphaThreshold = Number(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--alpha-threshold=')) {
      alphaThreshold = Number(arg.split('=').slice(1).join('='));
    } else if (arg === '--min-area-ratio' && argv[i + 1]) {
      minAreaRatio = Number(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--min-area-ratio=')) {
      minAreaRatio = Number(arg.split('=').slice(1).join('='));
    }
  }

  if (!Number.isFinite(padding) || padding < 0) throw new Error('--padding must be >= 0');
  if (!Number.isFinite(alphaThreshold) || alphaThreshold < 1 || alphaThreshold > 255) {
    throw new Error('--alpha-threshold must be in [1..255]');
  }
  if (!Number.isFinite(minAreaRatio) || minAreaRatio <= 0 || minAreaRatio >= 1) {
    throw new Error('--min-area-ratio must be between 0 and 1');
  }

  return {
    input,
    outputDir,
    action,
    padding: Math.round(padding),
    alphaThreshold: Math.round(alphaThreshold),
    minAreaRatio,
    transparent,
  };
}

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

async function removeBackground(input: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  const image = sharp(input);
  const meta = await image.metadata();
  if (!meta.width || !meta.height) throw new Error('Cannot read image dimensions');
  const width = meta.width;
  const height = meta.height;

  const raw = await image.ensureAlpha().raw().toBuffer();

  const borderColors: Array<[number, number, number]> = [];
  const sampleStep = 4;
  for (let x = 0; x < width; x += sampleStep) {
    for (const y of [0, 1, Math.max(0, height - 2), height - 1]) {
      const idx = (y * width + x) * 4;
      borderColors.push([raw[idx], raw[idx + 1], raw[idx + 2]]);
    }
  }
  for (let y = 0; y < height; y += sampleStep) {
    for (const x of [0, 1, Math.max(0, width - 2), width - 1]) {
      const idx = (y * width + x) * 4;
      borderColors.push([raw[idx], raw[idx + 1], raw[idx + 2]]);
    }
  }

  const bgColors: Array<[number, number, number]> = [];
  if (borderColors.length > 0) {
    bgColors.push(borderColors[0]);
    for (const c of borderColors) {
      let isNew = true;
      for (const existing of bgColors) {
        if (colorDistance(c, existing) < 26) {
          isNew = false;
          break;
        }
      }
      if (isNew && bgColors.length < 4) bgColors.push(c);
    }
  }

  const output = Buffer.from(raw);
  const threshold = 42;
  const feather = 14;
  for (let i = 0; i < output.length; i += 4) {
    const rgb: [number, number, number] = [output[i], output[i + 1], output[i + 2]];
    let minDist = Infinity;
    for (const bg of bgColors) {
      const d = colorDistance(rgb, bg);
      if (d < minDist) minDist = d;
    }
    if (minDist < threshold) output[i + 3] = 0;
    else if (minDist < threshold + feather) {
      output[i + 3] = Math.round(((minDist - threshold) / feather) * 255);
    }
  }

  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = output[i * 4 + 3];
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];
  const fillCutoff = 200;

  for (let x = 0; x < width; x++) {
    if (alpha[x] < fillCutoff) { visited[x] = 1; queue.push(x); }
    const bottom = (height - 1) * width + x;
    if (alpha[bottom] < fillCutoff) { visited[bottom] = 1; queue.push(bottom); }
  }
  for (let y = 0; y < height; y++) {
    const left = y * width;
    if (alpha[left] < fillCutoff) { visited[left] = 1; queue.push(left); }
    const right = y * width + width - 1;
    if (alpha[right] < fillCutoff) { visited[right] = 1; queue.push(right); }
  }

  while (queue.length > 0) {
    const pos = queue.shift()!;
    const px = pos % width;
    const py = Math.floor(pos / width);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
      const nx = px + dx;
      const ny = py + dy;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
      const np = ny * width + nx;
      if (visited[np]) continue;
      if (alpha[np] < fillCutoff) {
        visited[np] = 1;
        queue.push(np);
      }
    }
  }

  for (let i = 0; i < alpha.length; i++) {
    if (alpha[i] < fillCutoff && !visited[i]) output[i * 4 + 3] = 255;
  }

  return { data: output, width, height };
}

function detectRegions(
  rgba: Buffer,
  width: number,
  height: number,
  alphaThreshold: number,
  minAreaRatio: number,
): Region[] {
  const visited = new Uint8Array(width * height);
  const regions: Region[] = [];
  const minArea = Math.max(20, Math.floor(width * height * minAreaRatio));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      if (visited[p]) continue;
      const alpha = rgba[p * 4 + 3];
      if (alpha <= alphaThreshold) continue;

      visited[p] = 1;
      const queue = [p];
      let head = 0;
      let minX = x, minY = y, maxX = x, maxY = y;
      let area = 0;

      while (head < queue.length) {
        const cur = queue[head++];
        const cx = cur % width;
        const cy = Math.floor(cur / width);
        area += 1;
        if (cx < minX) minX = cx;
        if (cy < minY) minY = cy;
        if (cx > maxX) maxX = cx;
        if (cy > maxY) maxY = cy;

        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const np = ny * width + nx;
          if (visited[np]) continue;
          const na = rgba[np * 4 + 3];
          if (na > alphaThreshold) {
            visited[np] = 1;
            queue.push(np);
          }
        }
      }

      if (area >= minArea) {
        regions.push({
          left: minX,
          top: minY,
          right: maxX,
          bottom: maxY,
          area,
        });
      }
    }
  }

  if (regions.length <= 1) return regions;

  // Group by rows first (top-to-bottom), then left-to-right in each row.
  const heights = regions.map((r) => r.bottom - r.top + 1).sort((a, b) => a - b);
  const medianH = heights[Math.floor(heights.length / 2)] ?? 1;
  const rowThreshold = Math.max(12, Math.round(medianH * 0.45));

  regions.sort((a, b) => a.top - b.top || a.left - b.left);
  const rows: Region[][] = [];
  for (const region of regions) {
    const row = rows.find((group) => Math.abs(group[0].top - region.top) <= rowThreshold);
    if (row) row.push(region);
    else rows.push([region]);
  }
  for (const row of rows) row.sort((a, b) => a.left - b.left);
  rows.sort((a, b) => a[0].top - b[0].top);
  return rows.flat();
}

async function extractPaddedRegion(
  rgba: Buffer,
  width: number,
  height: number,
  region: Region,
  padding: number,
): Promise<Buffer> {
  const left = Math.max(0, region.left - padding);
  const top = Math.max(0, region.top - padding);
  const right = Math.min(width - 1, region.right + padding);
  const bottom = Math.min(height - 1, region.bottom + padding);
  const w = right - left + 1;
  const h = bottom - top + 1;
  return sharp(rgba, { raw: { width, height, channels: 4 } })
    .extract({ left, top, width: w, height: h })
    .png()
    .toBuffer();
}

async function buildAlignedSheet(
  frames: Buffer[],
  outPath: string,
  alignedFramesDir: string,
): Promise<void> {
  if (frames.length === 0) return;
  fs.mkdirSync(alignedFramesDir, { recursive: true });
  const metas = await Promise.all(frames.map((b) => sharp(b).metadata()));
  const frameW = Math.max(...metas.map((m) => m.width ?? 1));
  const frameH = Math.max(...metas.map((m) => m.height ?? 1));

  const alignedFrames: Buffer[] = [];
  for (let i = 0; i < frames.length; i++) {
    const w = metas[i].width ?? frameW;
    const h = metas[i].height ?? frameH;
    const left = Math.max(0, Math.round((frameW - w) / 2));
    const top = Math.max(0, frameH - h);
    const aligned = await sharp({
      create: {
        width: frameW,
        height: frameH,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: frames[i], left, top }])
      .png()
      .toBuffer();
    alignedFrames.push(aligned);

    const alignedFile = path.join(alignedFramesDir, `frame_${String(i).padStart(2, '0')}.png`);
    await sharp(aligned).toFile(alignedFile);
  }

  const sheetWidth = frameW * alignedFrames.length;
  const composites = alignedFrames.map((input, i) => ({ input, left: i * frameW, top: 0 }));
  await sharp({
    create: {
      width: sheetWidth,
      height: frameH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toFile(outPath);
}

async function run(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const inputAbs = path.isAbsolute(opts.input) ? opts.input : path.join(ROOT, opts.input);
  if (!fs.existsSync(inputAbs)) {
    throw new Error(`Input image not found: ${inputAbs}`);
  }

  const outAbs = path.isAbsolute(opts.outputDir) ? opts.outputDir : path.join(ROOT, opts.outputDir);
  fs.mkdirSync(outAbs, { recursive: true });

  const srcBuf = fs.readFileSync(inputAbs);
  let data: Buffer;
  let width: number;
  let height: number;
  if (opts.transparent) {
    const image = sharp(srcBuf);
    const meta = await image.metadata();
    width = meta.width!;
    height = meta.height!;
    data = await image.ensureAlpha().raw().toBuffer();
  } else {
    const bg = await removeBackground(srcBuf);
    data = bg.data;
    width = bg.width;
    height = bg.height;
  }
  const regions = detectRegions(data, width, height, opts.alphaThreshold, opts.minAreaRatio);
  if (regions.length === 0) {
    throw new Error('No sprite regions detected. Try lowering --alpha-threshold or --min-area-ratio.');
  }

  console.log(`Detected ${regions.length} sprite region(s) in ${path.relative(ROOT, inputAbs)}.`);

  const framesDir = path.join(outAbs, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });

  const manifest: Manifest = {
    sourceFile: path.relative(ROOT, inputAbs).replace(/\\/g, '/'),
    action: opts.action,
    width,
    height,
    frameCount: regions.length,
    alphaThreshold: opts.alphaThreshold,
    minAreaRatio: opts.minAreaRatio,
    padding: opts.padding,
    frames: [],
  };

  const frameBuffers: Buffer[] = [];
  for (let i = 0; i < regions.length; i++) {
    const region = regions[i];
    const frame = await extractPaddedRegion(data, width, height, region, opts.padding);
    const fileName = `frame_${String(i).padStart(2, '0')}.png`;
    const filePath = path.join(framesDir, fileName);
    await sharp(frame).toFile(filePath);
    frameBuffers.push(frame);

    const m = await sharp(frame).metadata();
    manifest.frames.push({
      index: i,
      file: path.relative(ROOT, filePath).replace(/\\/g, '/'),
      bbox: { left: region.left, top: region.top, right: region.right, bottom: region.bottom },
      size: { width: m.width ?? 0, height: m.height ?? 0 },
    });
  }

  const alignedSheetPath = path.join(outAbs, `${opts.action}-aligned-sheet.png`);
  const alignedFramesDir = path.join(outAbs, 'aligned-frames');
  await buildAlignedSheet(frameBuffers, alignedSheetPath, alignedFramesDir);

  const alphaPreviewPath = path.join(outAbs, `${opts.action}-alpha-preview.png`);
  await sharp(data, { raw: { width, height, channels: 4 } }).png().toFile(alphaPreviewPath);

  const manifestPath = path.join(outAbs, 'manifest.json');
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8');

  console.log(`Frames: ${path.relative(ROOT, framesDir)}`);
  console.log(`Aligned frames: ${path.relative(ROOT, alignedFramesDir)}`);
  console.log(`Aligned sheet: ${path.relative(ROOT, alignedSheetPath)}`);
  console.log(`Alpha preview: ${path.relative(ROOT, alphaPreviewPath)}`);
  console.log(`Manifest: ${path.relative(ROOT, manifestPath)}`);
}

run().catch((err) => {
  console.error('cut-spritesheet failed:', err);
  process.exit(1);
});

