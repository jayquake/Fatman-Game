import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const CUT_BASE = path.join(ROOT, 'fatmanSprites', 'cut', 'peanut-man');
const OUT = path.join(ROOT, 'public', 'assets', 'sprites');
const FRAME_SIZE = 200;

const classification = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'peanut-man-classification.json'), 'utf8')
);
const acceptedNames: string[] = classification.peanutMan.map((p: any) => p.name);

interface FrameRef {
  seq: string;
  frameFile: string;
  fullPath: string;
  width: number;
  height: number;
}

async function getAllFrames(): Promise<FrameRef[]> {
  const frames: FrameRef[] = [];
  for (const name of acceptedNames) {
    const framesDir = path.join(CUT_BASE, name, 'frames');
    if (!fs.existsSync(framesDir)) continue;
    const files = fs.readdirSync(framesDir).filter(f => f.endsWith('.png')).sort();
    for (const file of files) {
      const fullPath = path.join(framesDir, file);
      const meta = await sharp(fullPath).metadata();
      frames.push({
        seq: name,
        frameFile: file,
        fullPath,
        width: meta.width || 0,
        height: meta.height || 0,
      });
    }
  }
  return frames;
}

async function analyzeFrame(ref: FrameRef): Promise<{
  brightness: number;
  hasFireGlow: boolean;
  aspectRatio: number;
  opaquePixelCount: number;
}> {
  const { data, info } = await sharp(ref.fullPath)
    .resize({ width: 80, height: 80, fit: 'inside' })
    .raw()
    .ensureAlpha()
    .toBuffer({ resolveWithObject: true });

  let totalBright = 0, count = 0, firePixels = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    totalBright += (r + g + b) / 3;
    count++;
    if (r > 200 && g > 120 && b < 80) firePixels++;
  }

  return {
    brightness: count > 0 ? totalBright / count : 0,
    hasFireGlow: firePixels > count * 0.05,
    aspectRatio: ref.width / Math.max(ref.height, 1),
    opaquePixelCount: count,
  };
}

async function buildSpriteSheet(framePaths: string[], outputName: string): Promise<void> {
  const bufs: Buffer[] = [];
  for (const fp of framePaths) {
    const trimmed = await sharp(fp).ensureAlpha().trim().png().toBuffer();
    const maxFit = Math.round(FRAME_SIZE * 0.9);
    const resized = await sharp(trimmed).resize(maxFit, maxFit, { fit: 'inside' }).png().toBuffer();
    const { width: rw, height: rh } = await sharp(resized).metadata();
    const left = Math.round((FRAME_SIZE - (rw || 0)) / 2);
    const top = FRAME_SIZE - (rh || 0) - Math.round(FRAME_SIZE * 0.05);
    const centered = await sharp({
      create: { width: FRAME_SIZE, height: FRAME_SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    }).composite([{ input: resized, left: Math.max(0, left), top: Math.max(0, top) }]).png().toBuffer();
    bufs.push(centered);
  }

  const sheetWidth = bufs.length * FRAME_SIZE;
  const composites = bufs.map((buf, i) => ({ input: buf, left: i * FRAME_SIZE, top: 0 }));
  const outPath = path.join(OUT, outputName);
  await sharp({
    create: { width: sheetWidth, height: FRAME_SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  }).composite(composites).png().toFile(outPath);
  console.log(`  -> ${outputName} (${bufs.length} frames, ${sheetWidth}x${FRAME_SIZE})`);
}

async function main() {
  console.log('Building Peanut Man boss sprite sheets...');
  console.log(`${acceptedNames.length} accepted sequences`);

  const allFrames = await getAllFrames();
  console.log(`${allFrames.length} total accepted frames`);

  // Analyze all frames for classification
  console.log('Analyzing frames...');
  const analyzed: Array<FrameRef & { brightness: number; hasFireGlow: boolean; aspectRatio: number; opaquePixelCount: number }> = [];
  for (const frame of allFrames) {
    const analysis = await analyzeFrame(frame);
    analyzed.push({ ...frame, ...analysis });
  }

  // Filter out tiny fragments (too small to be useful sprites)
  const validFrames = analyzed.filter(f => f.opaquePixelCount > 200 && f.width > 60 && f.height > 60);
  console.log(`${validFrames.length} valid frames after filtering fragments`);

  // Classify frames by visual characteristics
  // Standing/idle: upright aspect ratio (0.5-0.9), no fire, moderate brightness
  // Walk: similar to idle but slight lean
  // Shoot: has fire glow effect (muzzle flash)
  // Jump: wider aspect ratio or unusual posture, no ground contact look
  // Stomp/impact: has fire glow at bottom, squished proportion
  // Hurt: slightly off-center or tumbling
  // Death: very bright fire effects or exploding

  const idle: typeof validFrames = [];
  const shoot: typeof validFrames = [];
  const action: typeof validFrames = [];
  const explosion: typeof validFrames = [];

  for (const f of validFrames) {
    if (f.hasFireGlow) {
      if (f.aspectRatio > 1.2 || f.brightness > 90) {
        explosion.push(f);
      } else {
        shoot.push(f);
      }
    } else if (f.aspectRatio >= 0.5 && f.aspectRatio <= 1.0) {
      idle.push(f);
    } else {
      action.push(f);
    }
  }

  console.log(`\nFrame classification:`);
  console.log(`  Idle/stand: ${idle.length}`);
  console.log(`  Shoot (fire glow): ${shoot.length}`);
  console.log(`  Action (wide/unusual): ${action.length}`);
  console.log(`  Explosion (bright fire): ${explosion.length}`);

  // Pick best frames for each animation state
  // Sort by quality (prefer darker, more consistent frames)
  idle.sort((a, b) => a.brightness - b.brightness);
  shoot.sort((a, b) => a.brightness - b.brightness);
  action.sort((a, b) => a.brightness - b.brightness);
  explosion.sort((a, b) => b.brightness - a.brightness);

  // Select diverse frames (avoid picking too many from same sequence)
  function selectDiverse(pool: typeof validFrames, count: number): string[] {
    const selected: string[] = [];
    const usedSeqs = new Set<string>();
    
    // First pass: one from each sequence
    for (const f of pool) {
      if (selected.length >= count) break;
      if (!usedSeqs.has(f.seq)) {
        selected.push(f.fullPath);
        usedSeqs.add(f.seq);
      }
    }
    // Second pass: fill remaining from any sequence
    for (const f of pool) {
      if (selected.length >= count) break;
      if (!selected.includes(f.fullPath)) {
        selected.push(f.fullPath);
      }
    }
    return selected;
  }

  // Build sheets
  const idleFrames = selectDiverse(idle, 8);
  const walkFrames = selectDiverse(idle.slice(Math.floor(idle.length / 3)), 6);
  const shootFrames = selectDiverse(shoot, 6);
  const jumpFrames = selectDiverse(action, 5);
  const stompFrames = selectDiverse(explosion.filter(f => f.aspectRatio > 1.0), 5);
  const hurtFrames = selectDiverse(action.slice(Math.floor(action.length / 2)), 4);
  const deathFrames = selectDiverse(explosion, 8);

  console.log('\nBuilding sprite sheets...');
  if (idleFrames.length > 0) await buildSpriteSheet(idleFrames, 'peanut-man-idle.png');
  if (walkFrames.length > 0) await buildSpriteSheet(walkFrames, 'peanut-man-walk.png');
  if (shootFrames.length > 0) await buildSpriteSheet(shootFrames, 'peanut-man-shoot.png');
  if (jumpFrames.length > 0) await buildSpriteSheet(jumpFrames, 'peanut-man-jump.png');
  if (stompFrames.length > 0) await buildSpriteSheet(stompFrames, 'peanut-man-stomp.png');
  if (hurtFrames.length > 0) await buildSpriteSheet(hurtFrames, 'peanut-man-hurt.png');
  if (deathFrames.length > 0) await buildSpriteSheet(deathFrames, 'peanut-man-death.png');

  // Also build a combined "all" sheet with the best 17 frames for a general idle loop
  const bestAll = selectDiverse(validFrames, 17);
  await buildSpriteSheet(bestAll, 'peanut-man-all.png');

  console.log('\nDone! Sprite sheets written to public/assets/sprites/');
}

main().catch(console.error);
