import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');

async function removeWhiteBackground(buf: Buffer): Promise<Buffer> {
  const image = sharp(buf).ensureAlpha();
  const metadata = await image.metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;

  const raw = await image.raw().toBuffer();
  const output = Buffer.from(raw);

  // Remove white/near-white pixels (set alpha to 0)
  for (let i = 0; i < output.length; i += 4) {
    const r = output[i];
    const g = output[i + 1];
    const b = output[i + 2];
    
    // If pixel is very close to white (r,g,b all > 240), make transparent
    if (r > 240 && g > 240 && b > 240) {
      output[i + 3] = 0;
    }
  }

  return sharp(output, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

async function run() {
  const srcDir = path.join(ROOT, 'stage', 'New Beginnings - Alley');
  if (!fs.existsSync(srcDir)) {
    console.error('Source folder not found:', srcDir);
    process.exit(1);
  }

  const files = fs.readdirSync(srcDir)
    .filter(f => /\.(png|webp|jpg|jpeg)$/i.test(f))
    .sort();

  if (files.length === 0) {
    console.error('No image files found in', srcDir);
    process.exit(1);
  }

  const images: { buf: Buffer; width: number; height: number; name: string }[] = [];
  for (const f of files) {
    const p = path.join(srcDir, f);
    const buf = fs.readFileSync(p);
    const cleaned = await removeWhiteBackground(buf);
    const meta = await sharp(cleaned).metadata();
    if (!meta.width || !meta.height) {
      console.error('Could not read image metadata for', p);
      process.exit(1);
    }
    images.push({ buf: cleaned, width: meta.width, height: meta.height, name: f });
  }

  // Normalize heights to the smallest height to avoid upscaling
  const targetH = Math.min(...images.map(i => i.height));
  const resizedBuffers: Buffer[] = [];
  const widths: number[] = [];
  for (const im of images) {
    const b = await sharp(im.buf).resize({ height: targetH }).png().toBuffer();
    const m = await sharp(b).metadata();
    resizedBuffers.push(b);
    widths.push(m.width ?? 0);
  }

  const totalW = widths.reduce((s, w) => s + w, 0);
  const outCanvas = {
    create: {
      width: totalW,
      height: targetH,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  } as any;

  let left = 0;
  const composites = resizedBuffers.map((buf, i) => {
    const comp = { input: buf, left, top: 0 };
    left += widths[i];
    return comp;
  });

  const outDir = path.join(ROOT, 'public', 'assets', 'backgrounds');
  fs.mkdirSync(outDir, { recursive: true });

  const outPathFar = path.join(outDir, 'entrance-far.png');

  await sharp(outCanvas).composite(composites).png().toFile(outPathFar);

  console.log('Created background image:');
  console.log('  ', path.relative(ROOT, outPathFar));
}

run().catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});
