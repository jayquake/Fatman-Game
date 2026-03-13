import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const MID_ROOT = path.join(ROOT, 'stage', 'quiltMe', 'Quilted Metroplis mid');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'backgrounds');

type RoomId = 'entrance' | 'corridor';

const ROOM_MATCHERS: Record<RoomId, RegExp> = {
  entrance: /entrance-mid/i,
  corridor: /corridor-mid/i,
};

function walkFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const results: string[] = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
      continue;
    }
    results.push(fullPath);
  }
  return results;
}

function parseSortKey(filePath: string): number {
  const name = path.basename(filePath).toLowerCase();
  const match = name.match(/mid[-_]?(\d+)/i);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return Number.parseInt(match[1], 10);
}

function pickRoom(room: RoomId, files: string[]): string[] {
  const matcher = ROOM_MATCHERS[room];
  return files
    .filter((file) => matcher.test(path.basename(file)))
    .sort((a, b) => {
      const aKey = parseSortKey(a);
      const bKey = parseSortKey(b);
      if (aKey !== bKey) return aKey - bKey;
      return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    });
}

async function stitchHorizontal(files: string[], outPath: string): Promise<void> {
  if (files.length === 0) {
    console.log(`  SKIP: ${path.basename(outPath)} (no variants found)`);
    return;
  }

  const metas = await Promise.all(files.map((file) => sharp(file).metadata()));
  const minHeight = Math.min(...metas.map((meta) => meta.height ?? 0).filter((h) => h > 0));
  if (!Number.isFinite(minHeight) || minHeight <= 0) {
    throw new Error(`Could not determine a valid height for ${path.basename(outPath)}`);
  }

  const resizedBuffers: Buffer[] = [];
  const resizedWidths: number[] = [];

  for (const file of files) {
    const buf = await sharp(file)
      .resize({ height: minHeight, fit: 'inside' })
      .png()
      .toBuffer();
    const meta = await sharp(buf).metadata();
    const width = meta.width ?? 0;
    if (width <= 0) {
      throw new Error(`Could not determine width for resized file: ${file}`);
    }
    resizedBuffers.push(buf);
    resizedWidths.push(width);
  }

  const outWidth = resizedWidths.reduce((sum, width) => sum + width, 0);
  const composites: sharp.OverlayOptions[] = [];
  let offsetX = 0;

  for (let i = 0; i < resizedBuffers.length; i++) {
    composites.push({
      input: resizedBuffers[i],
      left: offsetX,
      top: 0,
    });
    offsetX += resizedWidths[i];
  }

  await sharp({
    create: {
      width: outWidth,
      height: minHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toFile(outPath);

  console.log(`  -> ${path.basename(outPath)} (${files.length} variants, ${outWidth}x${minHeight})`);
}

async function main(): Promise<void> {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const pngFiles = walkFiles(MID_ROOT).filter((file) => file.toLowerCase().endsWith('.png'));
  const entranceVariants = pickRoom('entrance', pngFiles);
  const corridorVariants = pickRoom('corridor', pngFiles);

  console.log('=== Stage Mid-Layer Pipeline ===\n');

  await stitchHorizontal(entranceVariants, path.join(OUT_DIR, 'entrance-mid.png'));
  await stitchHorizontal(corridorVariants, path.join(OUT_DIR, 'corridor-mid.png'));

  console.log('\n=== Done! ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
