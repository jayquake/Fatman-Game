import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public', 'assets', 'sprites');
const FRAME_DIR = path.join(ROOT, 'fatmanSprites', 'cut', 'grunt-frames');

const CELL_SIZE = 160;
const ANCHOR_X = Math.floor(CELL_SIZE / 2);
const ANCHOR_Y = CELL_SIZE - 8;
const ALPHA_THRESH = 20;

interface BBox { left: number; right: number; top: number; bottom: number; }

interface GruntSheet {
  source: string;
  outName: string;
  expectedFrames: number;
}

const SHEETS: GruntSheet[] = [
  {
    source: path.join(ROOT, 'enemy sprites', 'Grunts', 'Grunt.png'),
    outName: 'enemy-grunt-tracksuit.png',
    expectedFrames: 11,
  },
  {
    source: path.join(ROOT, 'enemy sprites', 'Grunts', 'BigGruntStreet.png'),
    outName: 'enemy-grunt-street.png',
    expectedFrames: 9,
  },
];

function detectRegions(
  data: Buffer, w: number, h: number
): BBox[] {
  // --- 1. Row density (count of opaque pixels per row) ---
  const rowDensity = new Float64Array(h);
  for (let y = 0; y < h; y++) {
    let c = 0;
    for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > ALPHA_THRESH) c++;
    rowDensity[y] = c;
  }

  // Content extent
  let contentTop = 0, contentBot = h - 1;
  while (contentTop < h && rowDensity[contentTop] < 3) contentTop++;
  while (contentBot > 0 && rowDensity[contentBot] < 3) contentBot--;

  // Row-gaps (>=6 consecutive near-empty rows within content area)
  const rowGaps: { start: number; end: number }[] = [];
  let gStart = -1;
  for (let y = contentTop; y <= contentBot; y++) {
    if (rowDensity[y] < 3) {
      if (gStart < 0) gStart = y;
    } else {
      if (gStart >= 0 && y - gStart > 5) rowGaps.push({ start: gStart, end: y - 1 });
      gStart = -1;
    }
  }
  if (gStart >= 0 && contentBot - gStart > 5) rowGaps.push({ start: gStart, end: contentBot });

  // Split into row-bands
  const bands: { y0: number; y1: number }[] = [];
  let bandStart = contentTop;
  for (const g of rowGaps) {
    bands.push({ y0: bandStart, y1: g.start });
    bandStart = g.end + 1;
  }
  bands.push({ y0: bandStart, y1: contentBot + 1 });

  // --- 2. Per-band column density → column-gaps → sprite regions ---
  const allRegions: BBox[] = [];

  for (const band of bands) {
    const bh = band.y1 - band.y0;
    if (bh < 10) continue;

    const colDensity = new Float64Array(w);
    for (let x = 0; x < w; x++) {
      let c = 0;
      for (let y = band.y0; y < band.y1; y++) if (data[(y * w + x) * 4 + 3] > ALPHA_THRESH) c++;
      colDensity[x] = c;
    }

    const colGaps: { start: number; end: number }[] = [];
    let cs = -1;
    for (let x = 0; x < w; x++) {
      if (colDensity[x] === 0) {
        if (cs < 0) cs = x;
      } else {
        if (cs >= 0 && x - cs >= 2) colGaps.push({ start: cs, end: x - 1 });
        cs = -1;
      }
    }
    if (cs >= 0 && w - cs >= 2) colGaps.push({ start: cs, end: w - 1 });

    const colRegions: { left: number; right: number }[] = [];
    let rStart = 0;
    for (const g of colGaps) {
      if (g.start > rStart) colRegions.push({ left: rStart, right: g.start - 1 });
      rStart = g.end + 1;
    }
    if (rStart < w) colRegions.push({ left: rStart, right: w - 1 });

    // Refine vertical bounds per detected column region
    for (const cr of colRegions) {
      let top = band.y1, bot = band.y0;
      for (let y = band.y0; y < band.y1; y++) {
        for (let x = cr.left; x <= cr.right; x++) {
          if (data[(y * w + x) * 4 + 3] > ALPHA_THRESH) {
            if (y < top) top = y;
            if (y > bot) bot = y;
          }
        }
      }
      if (bot >= top) {
        allRegions.push({ left: cr.left, right: cr.right, top, bottom: bot });
      }
    }
  }

  return allRegions;
}

async function processGruntSheet(spec: GruntSheet): Promise<void> {
  if (!fs.existsSync(spec.source)) {
    console.log(`  SKIP: ${path.basename(spec.source)} not found`);
    return;
  }

  const { data, info } = await sharp(spec.source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  console.log(`  ${path.basename(spec.source)}: ${w}x${h}`);

  const regions = detectRegions(data, w, h);
  console.log(`    Detected ${regions.length} sprite regions (expected ${spec.expectedFrames})`);

  if (regions.length !== spec.expectedFrames) {
    console.warn(`    WARNING: expected ${spec.expectedFrames} frames, got ${regions.length}`);
  }

  // Extract each detected region as an individual frame buffer
  const trimmedBuffers: Buffer[] = [];
  const trimmedSizes: { w: number; h: number }[] = [];

  const baseName = spec.outName.replace('.png', '');
  const frameOutDir = path.join(FRAME_DIR, baseName);
  fs.mkdirSync(frameOutDir, { recursive: true });

  for (let i = 0; i < regions.length; i++) {
    const r = regions[i];
    const rw = r.right - r.left + 1;
    const rh = r.bottom - r.top + 1;
    console.log(`    [${i}] bbox: x=[${r.left},${r.right}] y=[${r.top},${r.bottom}] ${rw}x${rh}`);

    const extracted = await sharp(spec.source)
      .extract({ left: r.left, top: r.top, width: rw, height: rh })
      .ensureAlpha()
      .png()
      .toBuffer();

    // Additional trim to remove any stray edge alpha
    const trimmed = await sharp(extracted).trim({ threshold: ALPHA_THRESH }).png().toBuffer();
    const tm = await sharp(trimmed).metadata();

    // Save individual frame for inspection
    await sharp(trimmed).toFile(path.join(frameOutDir, `frame-${String(i).padStart(2, '0')}.png`));

    trimmedBuffers.push(trimmed);
    trimmedSizes.push({ w: tm.width ?? 1, h: tm.height ?? 1 });
  }

  // Uniform scale: use the LARGEST frame to guarantee no frame overflows the cell
  const maxW = Math.max(...trimmedSizes.map(s => s.w));
  const maxH = Math.max(...trimmedSizes.map(s => s.h));

  const maxFit = CELL_SIZE - 16;
  const uniformScale = Math.min(1, maxFit / maxW, maxFit / maxH);
  console.log(`    Max body: ${maxW}x${maxH}, uniformScale: ${uniformScale.toFixed(3)}`);

  const frames: Buffer[] = [];
  for (let i = 0; i < trimmedBuffers.length; i++) {
    const tw = trimmedSizes[i].w;
    const th = trimmedSizes[i].h;
    const scaledW = Math.max(1, Math.round(tw * uniformScale));
    const scaledH = Math.max(1, Math.round(th * uniformScale));

    const resized = uniformScale < 1
      ? await sharp(trimmedBuffers[i]).resize(scaledW, scaledH, { fit: 'fill' }).png().toBuffer()
      : trimmedBuffers[i];

    let compLeft = Math.round(ANCHOR_X - scaledW / 2);
    let compTop = Math.round(ANCHOR_Y - scaledH);
    let inputBuf = resized;

    // Clamp to cell bounds
    if (compLeft < 0 || compTop < 0 || compLeft + scaledW > CELL_SIZE || compTop + scaledH > CELL_SIZE) {
      const cropLeft = Math.max(0, -compLeft);
      const cropTop = Math.max(0, -compTop);
      const cropW = Math.min(scaledW - cropLeft, CELL_SIZE - Math.max(0, compLeft));
      const cropH = Math.min(scaledH - cropTop, CELL_SIZE - Math.max(0, compTop));
      if (cropW > 0 && cropH > 0) {
        inputBuf = await sharp(resized).extract({ left: cropLeft, top: cropTop, width: cropW, height: cropH }).png().toBuffer();
      }
      compLeft = Math.max(0, compLeft);
      compTop = Math.max(0, compTop);
    }

    const frame = await sharp({
      create: { width: CELL_SIZE, height: CELL_SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: inputBuf, left: compLeft, top: compTop }])
      .png()
      .toBuffer();

    frames.push(frame);
  }

  // Build horizontal strip
  const stripW = CELL_SIZE * frames.length;
  const composites = frames.map((buf, i) => ({ input: buf, left: i * CELL_SIZE, top: 0 }));
  const outPath = path.join(OUT, spec.outName);
  await sharp({
    create: { width: stripW, height: CELL_SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(composites)
    .png()
    .toFile(outPath);

  console.log(`  -> ${spec.outName} (${frames.length} frames, ${stripW}x${CELL_SIZE})`);
}

async function main() {
  console.log('=== Grunt Sprite Processing (content-based cutting) ===\n');
  fs.mkdirSync(FRAME_DIR, { recursive: true });
  for (const spec of SHEETS) {
    await processGruntSheet(spec);
  }
  console.log('\n=== Done! ===');
}

main().catch(console.error);
