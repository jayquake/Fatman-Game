import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

interface Rect { left: number; top: number; right: number; bottom: number; }

interface Job {
  input: string;
  outDir: string;
  action: string;
  sprites: Rect[];
}

const ROOT = path.resolve(import.meta.dirname, '..');

// Coordinates from Playwright MCP canvas analysis
const JOBS: Job[] = [
  {
    input: 'fatmanSprites/Attack Sprites/Attack Sprites_0002.png',
    outDir: 'fatmanSprites/cut/rubber-jab-v2',
    action: 'rubber-jab-v2',
    sprites: [
      { left: 96, top: 107, right: 683, bottom: 832 },
      { left: 845, top: 107, right: 1456, bottom: 832 },
      { left: 1601, top: 107, right: 2660, bottom: 832 },
      { left: 2753, top: 107, right: 4096, bottom: 832 },
      { left: 82, top: 938, right: 1476, bottom: 1738 },
      { left: 1527, top: 938, right: 2666, bottom: 1738 },
      { left: 2714, top: 938, right: 4096, bottom: 1738 },
    ],
  },
  {
    input: 'fatmanSprites/Attack Sprites/Attack Sprites_0004.png',
    outDir: 'fatmanSprites/cut/breakdance-windmill',
    action: 'breakdance-windmill',
    // 5x2 equal grid: image is 4096x1738
    sprites: Array.from({ length: 10 }, (_, i) => {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const cellW = Math.floor(4096 / 5);
      const cellH = Math.floor(1738 / 2);
      return {
        left: col * cellW,
        top: row * cellH,
        right: (col + 1) * cellW,
        bottom: (row + 1) * cellH,
      };
    }),
  },
  {
    input: 'fatmanSprites/Attack Sprites/Attack Sprites_0005.png',
    outDir: 'fatmanSprites/cut/belly-bounce',
    action: 'belly-bounce',
    sprites: [
      { left: 72, top: 135, right: 613, bottom: 1738 },
      { left: 739, top: 135, right: 1249, bottom: 1738 },
      { left: 1315, top: 135, right: 2004, bottom: 1738 },
      { left: 2021, top: 135, right: 3359, bottom: 1738 },
      { left: 3431, top: 135, right: 4096, bottom: 1738 },
    ],
  },
  {
    input: 'fatmanSprites/Fatman-Sprites/BellyBounce.png',
    outDir: 'fatmanSprites/cut/new-belly-bounce',
    action: 'belly-bounce',
    sprites: [
      { left: 0,    top: 0, right: 276,  bottom: 672 },
      { left: 276,  top: 0, right: 478,  bottom: 672 },
      { left: 478,  top: 0, right: 744,  bottom: 672 },
      { left: 744,  top: 0, right: 952,  bottom: 672 },
      { left: 952,  top: 0, right: 1190, bottom: 672 },
      { left: 1190, top: 0, right: 1370, bottom: 672 },
      { left: 1370, top: 0, right: 1584, bottom: 672 },
    ],
  },
];

async function processJob(job: Job) {
  const inputPath = path.join(ROOT, job.input);
  const outPath = path.join(ROOT, job.outDir);
  fs.mkdirSync(path.join(outPath, 'frames'), { recursive: true });
  fs.mkdirSync(path.join(outPath, 'aligned-frames'), { recursive: true });

  const meta = await sharp(inputPath).metadata();
  const imgW = meta.width!;
  const imgH = meta.height!;

  // Read raw buffer once for fast repeated crops
  const rawBuf = await sharp(inputPath).ensureAlpha().raw().toBuffer();
  console.log(`${job.action}: ${imgW}x${imgH}, ${job.sprites.length} sprites`);

  let maxW = 0;
  let maxH = 0;
  const frameBufs: Buffer[] = [];

  for (let i = 0; i < job.sprites.length; i++) {
    const s = job.sprites[i];
    const w = Math.min(s.right, imgW) - s.left;
    const h = Math.min(s.bottom, imgH) - s.top;

    const buf = await sharp(rawBuf, { raw: { width: imgW, height: imgH, channels: 4 } })
      .extract({ left: s.left, top: s.top, width: w, height: h })
      .png()
      .toBuffer();

    await sharp(buf).toFile(path.join(outPath, 'frames', `frame_${String(i).padStart(2, '0')}.png`));
    frameBufs.push(buf);
    if (w > maxW) maxW = w;
    if (h > maxH) maxH = h;
    console.log(`  frame ${i}: ${w}x${h}`);
  }

  // Align: center horizontally, bottom-align vertically
  for (let i = 0; i < frameBufs.length; i++) {
    const fMeta = await sharp(frameBufs[i]).metadata();
    const fw = fMeta.width!;
    const fh = fMeta.height!;
    const padLeft = Math.max(0, Math.round((maxW - fw) / 2));
    const padTop = Math.max(0, maxH - fh);

    const aligned = await sharp({
      create: { width: maxW, height: maxH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([{ input: frameBufs[i], left: padLeft, top: padTop }])
      .png()
      .toBuffer();

    await sharp(aligned).toFile(path.join(outPath, 'aligned-frames', `frame_${String(i).padStart(2, '0')}.png`));
  }

  console.log(`  -> aligned at ${maxW}x${maxH}`);
}

async function main() {
  const target = process.argv[2];
  const jobs = target ? JOBS.filter(j => j.outDir.includes(target)) : JOBS;
  for (const job of jobs) {
    console.log(`\nProcessing ${job.action}...`);
    await processJob(job);
  }
  console.log('\nAll done.');
}

main().catch(console.error);
