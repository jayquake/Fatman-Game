import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const BG_DIR = path.join(ROOT, 'public', 'assets', 'backgrounds');
const TILE_DIR = path.join(ROOT, 'public', 'assets', 'tiles');
const PROP_DIR = path.join(ROOT, 'public', 'assets', 'props');

const ROOM_IDS = ['entrance', 'corridor', 'shaft', 'cave', 'upper', 'boss', 'secret', 'final'] as const;
const TILE_TYPES = [
  'cobblestone', 'brick-wall', 'art-deco-platform', 'wood-floor',
  'peeling-wallpaper', 'cracked-plaster', 'broken-glass', 'dark-water', 'shadow-wall',
] as const;
const PROPS = [
  'streetlamp', 'gramophone-save', 'vinyl-pickup', 'lightbulb',
  'wooden-door', 'fire-escape', 'park-bench', 'rain-puddle',
  'jazz-poster', 'saxophone', 'trash-can', 'pillar', 'velvet-curtain',
  'hanging-sign', 'newspaper-stack', 'drain-grate', 'window-glow', 'awning-stripe',
] as const;

function hasFile(filePath: string): boolean {
  return fs.existsSync(filePath);
}

async function ensureNearLayers(): Promise<void> {
  for (const room of ROOM_IDS) {
    const midPath = path.join(BG_DIR, `${room}-mid.png`);
    if (!hasFile(midPath)) {
      const farPath = path.join(BG_DIR, `${room}-far.png`);
      if (hasFile(farPath)) {
        const meta = await sharp(farPath).metadata();
        const width = meta.width ?? 4096;
        const height = meta.height ?? 2304;
        await sharp(farPath)
          .resize(width, height, { fit: 'cover' })
          .modulate({ brightness: 0.85, saturation: 0.95 })
          .linear(1.02, -3)
          .png()
          .toFile(midPath);
        console.log(`  -> generated ${room}-mid.png`);
      }
    }

    const nearPath = path.join(BG_DIR, `${room}-near.png`);
    if (hasFile(nearPath)) continue;

    const farPath = path.join(BG_DIR, `${room}-far.png`);
    const source = hasFile(midPath) ? midPath : farPath;
    if (!hasFile(source)) continue;

    const meta = await sharp(source).metadata();
    const width = meta.width ?? 4096;
    const height = meta.height ?? 2304;

    await sharp(source)
      .resize(width, height, { fit: 'cover' })
      .modulate({ brightness: 0.72, saturation: 0.9 })
      .linear(1.05, -6)
      .blur(0.6)
      .png()
      .toFile(nearPath);

    console.log(`  -> generated ${room}-near.png`);
  }
}

function hashColor(name: string): { r: number; g: number; b: number } {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash |= 0;
  }
  const base = Math.abs(hash);
  return {
    r: 40 + (base % 90),
    g: 40 + ((base >> 3) % 90),
    b: 40 + ((base >> 6) % 90),
  };
}

async function ensureTiles(): Promise<void> {
  fs.mkdirSync(TILE_DIR, { recursive: true });

  for (const tileName of TILE_TYPES) {
    const filePath = path.join(TILE_DIR, `${tileName}.png`);
    if (hasFile(filePath)) continue;

    const c = hashColor(tileName);
    const svg = `
<svg width="32" height="32" xmlns="http://www.w3.org/2000/svg">
  <rect width="32" height="32" fill="rgb(${c.r},${c.g},${c.b})"/>
  <rect x="1" y="1" width="30" height="30" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
  <path d="M0 16 H32 M16 0 V32" stroke="rgba(0,0,0,0.10)" stroke-width="1"/>
</svg>`;

    await sharp(Buffer.from(svg))
      .png()
      .toFile(filePath);
    console.log(`  -> generated tile ${tileName}.png`);
  }
}

async function ensureProps(): Promise<void> {
  fs.mkdirSync(PROP_DIR, { recursive: true });

  for (const propName of PROPS) {
    const filePath = path.join(PROP_DIR, `${propName}.png`);
    if (hasFile(filePath)) continue;

    const c = hashColor(propName);
    const svg = `
<svg width="96" height="96" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="12" width="80" height="80" rx="12" ry="12" fill="rgba(${c.r},${c.g},${c.b},0.45)"/>
  <rect x="8" y="12" width="80" height="80" rx="12" ry="12" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
</svg>`;

    await sharp(Buffer.from(svg))
      .png()
      .toFile(filePath);
    console.log(`  -> generated prop ${propName}.png`);
  }
}

async function main(): Promise<void> {
  console.log('=== Stylized Placeholder Asset Pass ===');
  await ensureNearLayers();
  await ensureTiles();
  await ensureProps();
  console.log('=== Done ===');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

