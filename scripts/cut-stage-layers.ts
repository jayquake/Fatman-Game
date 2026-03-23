import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');

interface CliOptions {
  imagePath: string;
  depthMapPath: string;
  roomId: string;
  maxWidth: number;
  farBlur: number;
}

function parseArgs(argv: string[]): CliOptions {
  let imagePath = '';
  let depthMapPath = '';
  let roomId = 'alley-1';
  let maxWidth = 2048;
  let farBlur = 2.5;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--image' && argv[i + 1]) { imagePath = argv[++i]; }
    else if (arg === '--depth-map' && argv[i + 1]) { depthMapPath = argv[++i]; }
    else if (arg === '--room-id' && argv[i + 1]) { roomId = argv[++i]; }
    else if (arg === '--max-width' && argv[i + 1]) { maxWidth = Number(argv[++i]); }
    else if (arg === '--far-blur' && argv[i + 1]) { farBlur = Number(argv[++i]); }
  }

  if (!imagePath || !depthMapPath) {
    console.error('Usage: npx tsx scripts/cut-stage-layers.ts --image <path> --depth-map <path> --room-id <id> [--max-width 2048] [--far-blur 2.5]');
    process.exit(1);
  }

  const resolveP = (p: string) => path.isAbsolute(p) ? p : path.resolve(ROOT, p);
  return {
    imagePath: resolveP(imagePath),
    depthMapPath: resolveP(depthMapPath),
    roomId,
    maxWidth,
    farBlur,
  };
}

interface DepthCell {
  cx: number;
  cy: number;
  x: number;
  y: number;
  zone: 'far' | 'mid' | 'near' | 'ground';
}

interface DepthMap {
  groundLineY: number;
  imageWidth: number;
  imageHeight: number;
  cellSize: number;
  cellsX: number;
  cellsY: number;
  stats: Record<string, number>;
  cells: DepthCell[];
}

function buildZoneMask(
  cells: DepthCell[],
  targetZone: string,
  imgWidth: number,
  imgHeight: number,
  cellSize: number,
): Buffer {
  const mask = Buffer.alloc(imgWidth * imgHeight, 0);

  for (const cell of cells) {
    if (cell.zone !== targetZone) continue;
    const startX = cell.x;
    const startY = cell.y;
    const endX = Math.min(startX + cellSize, imgWidth);
    const endY = Math.min(startY + cellSize, imgHeight);

    for (let py = startY; py < endY; py++) {
      for (let px = startX; px < endX; px++) {
        mask[py * imgWidth + px] = 255;
      }
    }
  }

  return mask;
}

function featherMask(mask: Buffer, width: number, height: number, radius: number): Buffer {
  if (radius <= 0) return mask;

  const result = Buffer.alloc(mask.length, 0);
  const r = Math.ceil(radius);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (mask[idx] === 255) {
        result[idx] = 255;
        continue;
      }

      let minDist = r + 1;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny < 0 || ny >= height || nx < 0 || nx >= width) continue;
          if (mask[ny * width + nx] === 255) {
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < minDist) minDist = dist;
          }
        }
      }

      if (minDist <= r) {
        result[idx] = Math.round(255 * (1 - minDist / r));
      }
    }
  }

  return result;
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));

  console.log(`Loading depth map: ${opts.depthMapPath}`);
  const depthMap: DepthMap = JSON.parse(fs.readFileSync(opts.depthMapPath, 'utf-8'));
  console.log(`  Ground line Y: ${depthMap.groundLineY}`);
  console.log(`  Image: ${depthMap.imageWidth}x${depthMap.imageHeight}`);
  console.log(`  Stats:`, depthMap.stats);

  console.log(`\nLoading source image: ${opts.imagePath}`);
  const srcMeta = await sharp(opts.imagePath).metadata();
  console.log(`  Source: ${srcMeta.width}x${srcMeta.height}`);

  let resizeWidth = srcMeta.width!;
  let resizeHeight = srcMeta.height!;
  if (resizeWidth > opts.maxWidth) {
    const scale = opts.maxWidth / resizeWidth;
    resizeWidth = opts.maxWidth;
    resizeHeight = Math.round(resizeHeight * scale);
  }

  const { data: imgData, info: imgInfo } = await sharp(opts.imagePath)
    .resize(resizeWidth, resizeHeight, { fit: 'inside' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = imgInfo.width;
  const h = imgInfo.height;
  console.log(`  Resized: ${w}x${h}`);

  const cropH = Math.min(depthMap.groundLineY, h);
  console.log(`  Crop height (above ground): ${cropH}`);

  const outDir = path.join(ROOT, 'public', 'assets', 'backgrounds');
  fs.mkdirSync(outDir, { recursive: true });

  // --- FAR LAYER ---
  console.log('\nCutting FAR layer...');
  const farMask = buildZoneMask(depthMap.cells, 'far', w, h, depthMap.cellSize);
  const featheredFarMask = featherMask(farMask, w, h, 8);
  const farBuf = Buffer.alloc(w * cropH * 4);
  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 4;
      const dstIdx = (y * w + x) * 4;
      const maskVal = featheredFarMask[y * w + x];
      farBuf[dstIdx] = imgData[srcIdx];
      farBuf[dstIdx + 1] = imgData[srcIdx + 1];
      farBuf[dstIdx + 2] = imgData[srcIdx + 2];
      farBuf[dstIdx + 3] = maskVal;
    }
  }

  const farPath = path.join(outDir, `${opts.roomId}-far.png`);
  await sharp(farBuf, { raw: { width: w, height: cropH, channels: 4 } })
    .blur(opts.farBlur)
    .png()
    .toFile(farPath);
  console.log(`  -> ${farPath} (${w}x${cropH})`);

  // --- MID LAYER ---
  console.log('\nCutting MID layer...');
  const midPath = path.join(outDir, `${opts.roomId}-mid.png`);
  await sharp(imgData, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: 0, top: 0, width: w, height: cropH })
    .png()
    .toFile(midPath);
  console.log(`  -> ${midPath} (${w}x${cropH})`);

  // --- NEAR LAYER ---
  console.log('\nCutting NEAR layer...');
  const nearMask = buildZoneMask(depthMap.cells, 'near', w, h, depthMap.cellSize);
  const featheredNearMask = featherMask(nearMask, w, h, 6);
  const nearBuf = Buffer.alloc(w * cropH * 4);
  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < w; x++) {
      const srcIdx = (y * w + x) * 4;
      const dstIdx = (y * w + x) * 4;
      const maskVal = featheredNearMask[y * w + x];
      const r = imgData[srcIdx];
      const g = imgData[srcIdx + 1];
      const b = imgData[srcIdx + 2];
      nearBuf[dstIdx] = Math.min(255, Math.round(r * 1.1));
      nearBuf[dstIdx + 1] = Math.min(255, Math.round(g * 1.1));
      nearBuf[dstIdx + 2] = Math.min(255, Math.round(b * 1.1));
      nearBuf[dstIdx + 3] = maskVal;
    }
  }

  const nearPath = path.join(outDir, `${opts.roomId}-near.png`);
  await sharp(nearBuf, { raw: { width: w, height: cropH, channels: 4 } })
    .png()
    .toFile(nearPath);
  console.log(`  -> ${nearPath} (${w}x${cropH})`);

  // --- Summary ---
  const groundRow = Math.floor(depthMap.groundLineY / 32);
  const roomCols = Math.floor(w / 32);
  const roomRows = groundRow + 2;

  console.log('\n=== Layer Cutting Complete ===');
  console.log(`Room ID: ${opts.roomId}`);
  console.log(`Room dimensions: ${roomCols} cols x ${roomRows} rows (${roomCols * 32}px x ${roomRows * 32}px)`);
  console.log(`Ground row: ${groundRow} (Y=${groundRow * 32})`);
  console.log(`Ground line Y (from depth map): ${depthMap.groundLineY}`);
  console.log(`Output files:`);
  console.log(`  Far:  ${farPath}`);
  console.log(`  Mid:  ${midPath}`);
  console.log(`  Near: ${nearPath}`);
}

main().catch((err) => {
  console.error('cut-stage-layers failed:', err);
  process.exit(1);
});
