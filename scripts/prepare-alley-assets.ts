import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');

interface CliOptions {
  blurSigma: number;
  blueTint: { r: number; g: number; b: number };
  nearThreshold: number;
  alphaThreshold: number;
  desaturation: number;
  farBrightness: number;
}

function parseArgs(argv: string[]): CliOptions {
  let blurSigma = 10;
  let blueTintR = 180, blueTintG = 195, blueTintB = 220;
  let nearThreshold = 90;
  let alphaThreshold = 230;
  let desaturation = 0.55;
  let farBrightness = 0.65;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--blur-sigma' && argv[i + 1]) { blurSigma = Number(argv[i + 1]); i++; }
    else if (arg === '--near-threshold' && argv[i + 1]) { nearThreshold = Number(argv[i + 1]); i++; }
    else if (arg === '--alpha-threshold' && argv[i + 1]) { alphaThreshold = Number(argv[i + 1]); i++; }
    else if (arg === '--desaturation' && argv[i + 1]) { desaturation = Number(argv[i + 1]); i++; }
    else if (arg === '--far-brightness' && argv[i + 1]) { farBrightness = Number(argv[i + 1]); i++; }
    else if (arg === '--blue-tint' && argv[i + 1]) {
      const parts = argv[i + 1].split(',').map(Number);
      if (parts.length === 3) { [blueTintR, blueTintG, blueTintB] = parts; }
      i++;
    }
  }

  return {
    blurSigma,
    blueTint: { r: blueTintR, g: blueTintG, b: blueTintB },
    nearThreshold,
    alphaThreshold,
    desaturation,
    farBrightness,
  };
}

const MAX_TEX_WIDTH = 2048;

const ALLEY_DIR = path.join(ROOT, 'stage', 'New Beginnings - Alley');
const BG_OUT = path.join(ROOT, 'public', 'assets', 'backgrounds');
const TILE_OUT = path.join(ROOT, 'public', 'assets', 'tiles');
const STREET_TILE = path.join(ROOT, 'stage', 'StreetTile.png');

const ALLEY_SOURCES = [
  'New Beginnings - Alleys_0001.webp',
  'New Beginnings - Alleys_0002.webp',
  'New Beginnings - Alleys_0003.webp',
  'New Beginnings - Alleys_0004.webp',
  'New Beginnings - Alleys_0005.webp',
];

async function generateFarLayer(inputPath: string, outputPath: string, opts: CliOptions): Promise<void> {
  let pipeline = sharp(inputPath);
  const meta = await sharp(inputPath).metadata();
  if (meta.width! > MAX_TEX_WIDTH) {
    pipeline = pipeline.resize(MAX_TEX_WIDTH, undefined, { fit: 'inside' });
  }

  const resized = await pipeline.png().toBuffer({ resolveWithObject: true });
  const w = resized.info.width;
  const h = resized.info.height;

  const tintOverlay = Buffer.alloc(1 * 1 * 4);
  tintOverlay[0] = opts.blueTint.r;
  tintOverlay[1] = opts.blueTint.g;
  tintOverlay[2] = opts.blueTint.b;
  tintOverlay[3] = 40;

  const tintLayer = await sharp(tintOverlay, { raw: { width: 1, height: 1, channels: 4 } })
    .resize(w, h, { kernel: 'nearest' })
    .png()
    .toBuffer();

  await sharp(resized.data)
    .blur(opts.blurSigma)
    .modulate({ brightness: opts.farBrightness, saturation: opts.desaturation })
    .composite([{ input: tintLayer, blend: 'over' }])
    .png()
    .toFile(outputPath);

  console.log(`  FAR  -> ${path.basename(outputPath)} (${w}x${h})`);
}

async function generateMidLayer(inputPath: string, outputPath: string): Promise<void> {
  let pipeline = sharp(inputPath);
  const meta = await sharp(inputPath).metadata();
  if (meta.width! > MAX_TEX_WIDTH) {
    pipeline = pipeline.resize(MAX_TEX_WIDTH, undefined, { fit: 'inside' });
  }

  await pipeline.png().toFile(outputPath);

  const outMeta = await sharp(outputPath).metadata();
  console.log(`  MID  -> ${path.basename(outputPath)} (${outMeta.width}x${outMeta.height})`);
}

async function generateNearLayer(inputPath: string, outputPath: string, opts: CliOptions): Promise<void> {
  let pipeline = sharp(inputPath).ensureAlpha();
  const meta = await sharp(inputPath).metadata();
  if (meta.width! > MAX_TEX_WIDTH) {
    pipeline = pipeline.resize(MAX_TEX_WIDTH, undefined, { fit: 'inside' });
  }

  const { data, info } = await pipeline
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const out = Buffer.alloc(w * h * 4);

  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

    if (luminance < opts.nearThreshold) {
      const strength = 1.0 - (luminance / opts.nearThreshold);
      const alpha = Math.round(strength * 200);
      out[i * 4] = Math.min(255, Math.round(r * 0.7));
      out[i * 4 + 1] = Math.min(255, Math.round(g * 0.7));
      out[i * 4 + 2] = Math.min(255, Math.round(b * 0.7));
      out[i * 4 + 3] = alpha;
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toFile(outputPath);

  console.log(`  NEAR -> ${path.basename(outputPath)}`);
}

async function processStreetTile(opts: CliOptions): Promise<void> {
  console.log('\nProcessing StreetTile...');

  const { data, info } = await sharp(STREET_TILE)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const out = Buffer.alloc(w * h * 4);

  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const luminance = 0.299 * r + 0.587 * g + 0.114 * b;

    if (luminance < opts.alphaThreshold) {
      out[i * 4] = r;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = b;
      const fade = luminance > (opts.alphaThreshold - 30)
        ? Math.round(255 * (1 - (luminance - (opts.alphaThreshold - 30)) / 30))
        : 255;
      out[i * 4 + 3] = fade;
    }
  }

  const outPath = path.join(TILE_OUT, 'street-tile.png');
  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toFile(outPath);

  console.log(`  -> ${outPath}`);
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));

  console.log('Settings:', JSON.stringify(opts, null, 2));

  fs.mkdirSync(BG_OUT, { recursive: true });
  fs.mkdirSync(TILE_OUT, { recursive: true });

  for (let i = 0; i < ALLEY_SOURCES.length; i++) {
    const src = path.join(ALLEY_DIR, ALLEY_SOURCES[i]);
    const n = i + 1;
    console.log(`\nAlley ${n}: ${ALLEY_SOURCES[i]}`);

    if (!fs.existsSync(src)) {
      console.log(`  SKIP (file not found)`);
      continue;
    }

    await generateFarLayer(src, path.join(BG_OUT, `alley-${n}-far.png`), opts);
    await generateMidLayer(src, path.join(BG_OUT, `alley-${n}-mid.png`));
    await generateNearLayer(src, path.join(BG_OUT, `alley-${n}-near.png`), opts);
  }

  await processStreetTile(opts);

  console.log('\nDone! Generated assets:');
  console.log(`  Backgrounds: ${BG_OUT}/alley-{1..5}-{far,mid,near}.png`);
  console.log(`  StreetTile:  ${TILE_OUT}/street-tile.png`);
}

main().catch((err) => {
  console.error('prepare-alley-assets failed:', err);
  process.exit(1);
});
