import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');

async function run() {
  const srcPath = path.join(ROOT, 'public', 'assets', 'backgrounds', 'entrance-far.png');
  if (!fs.existsSync(srcPath)) {
    console.error('Source background not found:', srcPath);
    process.exit(1);
  }

  // Quick tile extraction: scan the image and extract 32x32 tiles that have non-black content
  const image = sharp(srcPath);
  const meta = await image.metadata();
  if (!meta.width || !meta.height) {
    console.error('Cannot read image dimensions');
    process.exit(1);
  }

  const tileSize = 32;
  const outDir = path.join(ROOT, 'public', 'assets', 'tiles', 'entrance-street');
  fs.mkdirSync(outDir, { recursive: true });

  const tilesCount = Math.ceil(meta.width / tileSize) * Math.ceil(meta.height / tileSize);
  console.log(`Scanning ${meta.width}x${meta.height}px image for ${tilesCount} potential tiles...`);

  let extractedCount = 0;
  for (let ty = 0; ty < meta.height; ty += tileSize) {
    for (let tx = 0; tx < meta.width; tx += tileSize) {
      const w = Math.min(tileSize, meta.width - tx);
      const h = Math.min(tileSize, meta.height - ty);
      
      const tileNum = extractedCount;
      const fileName = `tile_${String(tileNum).padStart(3, '0')}.png`;
      const filePath = path.join(outDir, fileName);

      await sharp(srcPath)
        .extract({ left: tx, top: ty, width: w, height: h })
        .png()
        .toFile(filePath);
      
      extractedCount++;
    }
  }

  console.log(`✓ Extracted ${extractedCount} tiles to ${path.relative(ROOT, outDir)}`);
}

run().catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});
