import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROP_SRC = path.join(ROOT, 'stage', 'Quilted Metroplis props');
const TILE_SRC = path.join(ROOT, 'stage', 'Tiles');
const PROP_OUT = path.join(ROOT, 'public', 'assets', 'props');
const TILE_OUT = path.join(ROOT, 'public', 'assets', 'tiles');

const TALL_PROPS = new Set([
  'fire-escape', 'velvet-curtain', 'pillar', 'streetlamp',
]);

const PROP_SIZE = { w: 256, h: 256 };
const PROP_TALL_SIZE = { w: 256, h: 384 };
const TILE_SIZE = 32;

interface AssetEntry {
  baseName: string;
  variantNum: number;
  filePath: string;
}

function walkFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

function parseAssetName(filePath: string): AssetEntry | null {
  const parts = filePath.replace(/\\/g, '/').split('/');
  for (const part of parts) {
    const m = part.match(/_(\w[\w-]*?)(\d*)\.png_/i);
    if (m) {
      let baseName = m[1];
      const variantNum = m[2] ? Number.parseInt(m[2], 10) : 1;
      if (baseName.endsWith('-green')) {
        baseName = baseName.replace(/-green$/, '');
      }
      return { baseName, variantNum, filePath };
    }
  }
  return null;
}

function groupByBase(entries: AssetEntry[]): Map<string, AssetEntry[]> {
  const map = new Map<string, AssetEntry[]>();
  for (const e of entries) {
    const arr = map.get(e.baseName) ?? [];
    arr.push(e);
    map.set(e.baseName, arr);
  }
  for (const arr of map.values()) {
    arr.sort((a, b) => a.variantNum - b.variantNum);
  }
  return map;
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

async function removeGreenScreen(inputPath: string): Promise<Buffer> {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width, h = info.height;

  // Pass 1: HSV-aware green detection
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const [hue, sat, val] = rgbToHsv(r, g, b);
    if (hue >= 60 && hue <= 170 && sat > 0.18 && val > 0.15) {
      const greenStrength = sat * (1 - Math.min(Math.abs(hue - 120) / 60, 1) * 0.5);
      if (greenStrength > 0.2) {
        data[i + 3] = 0;
      } else if (greenStrength > 0.1) {
        data[i + 3] = Math.round(((0.2 - greenStrength) / 0.1) * data[i + 3]);
      }
    }
  }

  // Pass 2: 1px edge erosion to remove green fringe
  const eroded = Buffer.from(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (data[idx + 3] === 0) continue;
      let nearTransparent = false;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        if (data[(ny * w + nx) * 4 + 3] === 0) { nearTransparent = true; break; }
      }
      if (nearTransparent) {
        const r = eroded[idx], g = eroded[idx + 1], b = eroded[idx + 2];
        const [hue, sat] = rgbToHsv(r, g, b);
        if (hue >= 50 && hue <= 180 && sat > 0.1) {
          eroded[idx + 3] = Math.round(eroded[idx + 3] * 0.3);
        }
      }
    }
  }

  return sharp(eroded, {
    raw: { width: w, height: h, channels: 4 },
  })
    .png()
    .toBuffer();
}

async function processProps(): Promise<void> {
  fs.mkdirSync(PROP_OUT, { recursive: true });

  const pngs = walkFiles(PROP_SRC).filter((f) => f.toLowerCase().endsWith('.png'));
  const entries = pngs.map(parseAssetName).filter((e): e is AssetEntry => e !== null);
  const groups = groupByBase(entries);

  console.log(`  Found ${entries.length} prop images in ${groups.size} groups\n`);

  for (const [baseName, variants] of groups) {
    const isTall = TALL_PROPS.has(baseName);
    const targetSize = isTall ? PROP_TALL_SIZE : PROP_SIZE;

    for (let i = 0; i < variants.length; i++) {
      const variant = variants[i];
      const suffix = i === 0 ? '' : `-${i + 1}`;
      const outName = `${baseName}${suffix}.png`;
      const outPath = path.join(PROP_OUT, outName);

      const keyed = await removeGreenScreen(variant.filePath);

      await sharp(keyed)
        .resize(targetSize.w, targetSize.h, { fit: 'inside', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toFile(outPath);

      console.log(`  -> ${outName} (from variant ${variant.variantNum})`);
    }
  }
}

async function processTiles(): Promise<void> {
  fs.mkdirSync(TILE_OUT, { recursive: true });

  const pngs = walkFiles(TILE_SRC).filter((f) => f.toLowerCase().endsWith('.png'));
  const entries = pngs.map(parseAssetName).filter((e): e is AssetEntry => e !== null);
  const groups = groupByBase(entries);

  console.log(`  Found ${entries.length} tile images in ${groups.size} groups\n`);

  for (const [baseName, variants] of groups) {
    for (let i = 0; i < variants.length; i++) {
      const variant = variants[i];
      const suffix = i === 0 ? '' : `-${i + 1}`;
      const outName = `${baseName}${suffix}.png`;
      const outPath = path.join(TILE_OUT, outName);

      await sharp(variant.filePath)
        .resize(TILE_SIZE, TILE_SIZE, { fit: 'cover' })
        .png()
        .toFile(outPath);

      console.log(`  -> ${outName} (from variant ${variant.variantNum})`);
    }
  }
}

async function main(): Promise<void> {
  console.log('=== Weavy Asset Pipeline ===\n');

  console.log('--- Props (green-screen removal + resize) ---');
  await processProps();

  console.log('\n--- Tiles (resize to 32x32) ---');
  await processTiles();

  console.log('\n=== Done! ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
