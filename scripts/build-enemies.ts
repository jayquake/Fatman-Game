import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const ENEMY_SRC = path.join(ROOT, 'stage', 'enemies');
const SPRITE_OUT = path.join(ROOT, 'public', 'assets', 'sprites');

interface EnemySpriteSpec {
  type: 'spritesheet' | 'utility';
  frameSize: number;
  targetFrames: number;
}

const ENEMY_SPECS: Record<string, EnemySpriteSpec> = {
  'enemy-runner':       { type: 'spritesheet', frameSize: 90,  targetFrames: 17 },
  'enemy-spitter':      { type: 'spritesheet', frameSize: 90,  targetFrames: 17 },
  'enemy-shield-guard': { type: 'spritesheet', frameSize: 100, targetFrames: 17 },
  'enemy-mine-bug':     { type: 'spritesheet', frameSize: 64,  targetFrames: 17 },
  'enemy-spit-proj':    { type: 'utility',     frameSize: 16,  targetFrames: 1  },
  'enemy-mine':         { type: 'utility',     frameSize: 16,  targetFrames: 1  },
};

function walkPngs(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkPngs(fullPath));
    } else if (entry.name.toLowerCase().endsWith('.png')) {
      results.push(fullPath);
    }
  }
  return results;
}

function parseEnemyName(filePath: string): string | null {
  const parts = filePath.replace(/\\/g, '/').split('/');
  for (const part of parts) {
    const m = part.match(/_(enemy-[\w-]+?)\.png_/i);
    if (m) return m[1];
  }
  return null;
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rf = r / 255, gf = g / 255, bf = b / 255;
  const max = Math.max(rf, gf, bf);
  const min = Math.min(rf, gf, bf);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rf) h = ((gf - bf) / d) % 6;
    else if (max === gf) h = (bf - rf) / d + 2;
    else h = (rf - gf) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

async function removeGreenScreen(input: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  const image = sharp(input);
  const { width, height } = await image.metadata();
  if (!width || !height) throw new Error('Cannot read image dimensions');

  const raw = await image.ensureAlpha().raw().toBuffer();
  const output = Buffer.from(raw);

  // Pass 1: HSV-aware green detection
  for (let i = 0; i < output.length; i += 4) {
    const r = output[i], g = output[i + 1], b = output[i + 2];
    const [h, s, v] = rgbToHsv(r, g, b);

    // Green hue range with saturation + brightness thresholds
    if (h >= 60 && h <= 170 && s > 0.18 && v > 0.15) {
      const greenStrength = s * (1 - Math.min(Math.abs(h - 120) / 60, 1) * 0.5);
      if (greenStrength > 0.2) {
        output[i + 3] = 0;
      } else if (greenStrength > 0.1) {
        const t = (0.2 - greenStrength) / 0.1;
        output[i + 3] = Math.round(t * output[i + 3]);
      }
    }
  }

  // Pass 2: edge erosion — any opaque pixel adjacent to a transparent pixel
  // gets its alpha reduced to kill green fringe
  const eroded = Buffer.from(output);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      if (output[idx + 3] === 0) continue;

      let nearTransparent = false;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
        const nIdx = (ny * width + nx) * 4;
        if (output[nIdx + 3] === 0) { nearTransparent = true; break; }
      }

      if (nearTransparent) {
        const r = eroded[idx], g = eroded[idx + 1], b = eroded[idx + 2];
        const [h, s] = rgbToHsv(r, g, b);
        if (h >= 50 && h <= 180 && s > 0.1) {
          eroded[idx + 3] = Math.round(eroded[idx + 3] * 0.3);
        }
      }
    }
  }

  return { data: eroded, width, height };
}

/**
 * Content-aware frame detection: analyzes column-wise alpha density
 * to find gaps between characters, then extracts each character region.
 */
function detectFrameBoundaries(
  rawData: Buffer,
  width: number,
  height: number,
): Array<{ left: number; right: number }> {
  // Sum alpha per column
  const colDensity = new Float64Array(width);
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = 0; y < height; y++) {
      sum += rawData[(y * width + x) * 4 + 3];
    }
    colDensity[x] = sum;
  }

  // Find max density for threshold
  let maxDensity = 0;
  for (let x = 0; x < width; x++) {
    if (colDensity[x] > maxDensity) maxDensity = colDensity[x];
  }

  if (maxDensity === 0) return [];

  const gapThreshold = maxDensity * 0.02;
  const isContent = new Uint8Array(width);
  for (let x = 0; x < width; x++) {
    isContent[x] = colDensity[x] > gapThreshold ? 1 : 0;
  }

  // Close small gaps within characters (morphological close, 8px)
  const closed = new Uint8Array(isContent);
  const closeRadius = 8;
  for (let x = 0; x < width; x++) {
    if (isContent[x] === 0) {
      let hasNearby = false;
      for (let d = 1; d <= closeRadius; d++) {
        if ((x - d >= 0 && isContent[x - d]) || (x + d < width && isContent[x + d])) {
          hasNearby = true;
          break;
        }
      }
      // Only close if content on BOTH sides within range
      let leftContent = false, rightContent = false;
      for (let d = 1; d <= closeRadius * 2; d++) {
        if (x - d >= 0 && isContent[x - d]) leftContent = true;
        if (x + d < width && isContent[x + d]) rightContent = true;
      }
      if (leftContent && rightContent) closed[x] = 1;
    }
  }

  // Find contiguous content regions
  const regions: Array<{ left: number; right: number }> = [];
  let inRegion = false;
  let regionStart = 0;

  for (let x = 0; x < width; x++) {
    if (closed[x] && !inRegion) {
      inRegion = true;
      regionStart = x;
    } else if (!closed[x] && inRegion) {
      inRegion = false;
      regions.push({ left: regionStart, right: x - 1 });
    }
  }
  if (inRegion) {
    regions.push({ left: regionStart, right: width - 1 });
  }

  // Filter out very small regions (noise)
  const minRegionWidth = height * 0.15;
  const filtered = regions.filter(r => (r.right - r.left + 1) >= minRegionWidth);

  // Secondary filter: discard regions less than 25% the width of the median region
  if (filtered.length > 2) {
    const widths = filtered.map(r => r.right - r.left + 1).sort((a, b) => a - b);
    const median = widths[Math.floor(widths.length / 2)];
    const sizeThreshold = median * 0.25;
    return filtered.filter(r => (r.right - r.left + 1) >= sizeThreshold);
  }

  return filtered;
}

async function extractFrame(
  rawData: Buffer,
  imgWidth: number,
  imgHeight: number,
  left: number,
  right: number,
): Promise<Buffer> {
  const frameWidth = right - left + 1;
  return sharp(rawData, {
    raw: { width: imgWidth, height: imgHeight, channels: 4 },
  })
    .extract({ left, top: 0, width: frameWidth, height: imgHeight })
    .png()
    .toBuffer();
}

async function centerInSquare(frame: Buffer, targetSize: number): Promise<Buffer> {
  // Trim transparent edges
  const trimmed = await sharp(frame).trim().png().toBuffer();
  const meta = await sharp(trimmed).metadata();
  const tw = meta.width ?? targetSize;
  const th = meta.height ?? targetSize;

  // Scale to fit within target maintaining aspect ratio
  const scaleFactor = Math.min(targetSize / tw, targetSize / th) * 0.85;
  const newW = Math.round(tw * scaleFactor);
  const newH = Math.round(th * scaleFactor);

  const resized = await sharp(trimmed)
    .resize(newW, newH, { fit: 'inside' })
    .png()
    .toBuffer();

  // Center on transparent canvas
  const padLeft = Math.round((targetSize - newW) / 2);
  const padTop = Math.round((targetSize - newH) / 2);

  return sharp({
    create: {
      width: targetSize,
      height: targetSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized, left: Math.max(0, padLeft), top: Math.max(0, padTop) }])
    .png()
    .toBuffer();
}

function cycleToLength<T>(items: T[], target: number): T[] {
  if (items.length === 0 || target <= 0) return [];
  const result: T[] = [];
  for (let i = 0; i < target; i++) {
    result.push(items[i % items.length]);
  }
  return result;
}

async function buildSpriteSheet(frames: Buffer[], frameSize: number): Promise<Buffer> {
  const sheetWidth = frameSize * frames.length;
  const composites = frames.map((buf, i) => ({
    input: buf,
    left: i * frameSize,
    top: 0,
  }));

  return sharp({
    create: {
      width: sheetWidth,
      height: frameSize,
      channels: 4 as const,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toBuffer();
}

async function generatePlaceholder(name: string, spec: EnemySpriteSpec): Promise<Buffer> {
  const label = name.replace('enemy-', '').slice(0, 4).toUpperCase();
  const size = spec.frameSize;
  const count = spec.targetFrames;

  const frames: Buffer[] = [];
  for (let i = 0; i < count; i++) {
    const hue = (i / count) * 30 + 180;
    const svg = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 4}" fill="hsl(${hue},50%,35%)" stroke="hsl(${hue},60%,50%)" stroke-width="2"/>
  <text x="${size / 2}" y="${size / 2 + 4}" text-anchor="middle" font-size="${Math.max(8, size / 6)}" font-family="monospace" fill="white">${label}</text>
</svg>`;
    frames.push(await sharp(Buffer.from(svg)).png().toBuffer());
  }

  return buildSpriteSheet(frames, size);
}

async function processEnemy(name: string, srcPath: string, spec: EnemySpriteSpec): Promise<void> {
  const outPath = path.join(SPRITE_OUT, `${name}.png`);

  console.log(`  Processing ${name} (${spec.type}, ${spec.frameSize}px)...`);

  const srcBuf = fs.readFileSync(srcPath);
  const { data: rawData, width, height } = await removeGreenScreen(srcBuf);

  // Detect individual characters in the strip
  let regions = detectFrameBoundaries(rawData, width, height);
  console.log(`    Content-aware detection: ${regions.length} regions`);

  // Fallback: if too few regions detected (characters too close together),
  // use uniform splitting based on image height as frame width
  const minExpected = spec.type === 'spritesheet' ? 4 : 1;
  if (regions.length < minExpected) {
    const frameW = height;
    const uniformCount = Math.round(width / frameW);
    console.log(`    Fallback: uniform ${uniformCount}-frame split (${frameW}px per frame)`);
    regions = [];
    for (let i = 0; i < uniformCount; i++) {
      const left = i * frameW;
      const right = Math.min(left + frameW - 1, width - 1);
      regions.push({ left, right });
    }
  }

  if (regions.length === 0) {
    console.log(`    WARN: no characters detected, generating placeholder`);
    const placeholder = await generatePlaceholder(name, spec);
    await sharp(placeholder).toFile(outPath);
    return;
  }

  // Extract each detected character as an individual frame
  const sourceFrames: Buffer[] = [];
  for (const region of regions) {
    const frame = await extractFrame(rawData, width, height, region.left, region.right);
    const centered = await centerInSquare(frame, spec.frameSize);
    sourceFrames.push(centered);
  }

  if (spec.type === 'utility') {
    // Take the best (largest) frame for utility sprites
    await sharp(sourceFrames[0]).toFile(outPath);
    console.log(`    -> ${name}.png (single frame, ${spec.frameSize}x${spec.frameSize})`);
    return;
  }

  // Cycle detected frames to target count
  const cycled = cycleToLength(sourceFrames, spec.targetFrames);
  const sheet = await buildSpriteSheet(cycled, spec.frameSize);
  await sharp(sheet).toFile(outPath);
  console.log(`    -> ${name}.png (${spec.targetFrames} frames from ${sourceFrames.length} unique, ${spec.frameSize * spec.targetFrames}x${spec.frameSize})`);
}

async function main(): Promise<void> {
  fs.mkdirSync(SPRITE_OUT, { recursive: true });

  console.log('=== Enemy Sprite Pipeline ===\n');

  const allPngs = walkPngs(ENEMY_SRC);
  const sourceMap = new Map<string, string>();
  for (const png of allPngs) {
    const name = parseEnemyName(png);
    if (name) sourceMap.set(name, png);
  }

  console.log(`Found ${sourceMap.size} enemy sources in stage/enemies/\n`);

  for (const [name, spec] of Object.entries(ENEMY_SPECS)) {
    const srcPath = sourceMap.get(name);

    if (srcPath) {
      try {
        await processEnemy(name, srcPath, spec);
      } catch (err) {
        console.log(`    WARN: failed to process ${name}: ${err}`);
        console.log(`    Generating placeholder...`);
        const placeholder = await generatePlaceholder(name, spec);
        await sharp(placeholder).toFile(path.join(SPRITE_OUT, `${name}.png`));
      }
    } else {
      console.log(`  No source for ${name}, generating placeholder...`);
      const placeholder = await generatePlaceholder(name, spec);
      await sharp(placeholder).toFile(path.join(SPRITE_OUT, `${name}.png`));
      console.log(`    -> ${name}.png (placeholder)`);
    }
  }

  console.log('\n=== Done! ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
