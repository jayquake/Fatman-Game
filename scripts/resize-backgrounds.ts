import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const BG_DIR = path.join(ROOT, 'public', 'assets', 'backgrounds');

const MAX_WIDTH = 4096;
const MAX_HEIGHT = 1080;

async function main(): Promise<void> {
  console.log('=== Resize Backgrounds ===\n');

  if (!fs.existsSync(BG_DIR)) {
    console.log('No backgrounds directory found, skipping.');
    return;
  }

  const pngs = fs.readdirSync(BG_DIR).filter(f => f.endsWith('.png'));
  let resized = 0;

  for (const file of pngs) {
    const filePath = path.join(BG_DIR, file);
    const meta = await sharp(filePath).metadata();
    const w = meta.width ?? 0;
    const h = meta.height ?? 0;

    if (w <= MAX_WIDTH && h <= MAX_HEIGHT) {
      console.log(`  ${file}: ${w}x${h} -- OK`);
      continue;
    }

    console.log(`  ${file}: ${w}x${h} -> resizing...`);
    const buf = await sharp(filePath)
      .resize(MAX_WIDTH, MAX_HEIGHT, { fit: 'inside', withoutEnlargement: true })
      .png()
      .toBuffer();

    await sharp(buf).toFile(filePath);
    const newMeta = await sharp(filePath).metadata();
    console.log(`    -> ${newMeta.width}x${newMeta.height}`);
    resized++;
  }

  console.log(`\nResized ${resized} / ${pngs.length} backgrounds.`);
  console.log('=== Done! ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
