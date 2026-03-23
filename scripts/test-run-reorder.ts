import sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';

const ROOT = path.resolve(import.meta.dirname, '..');
const alignDir = path.join(ROOT, 'fatmanSprites', 'cut', 'new-run', 'aligned-frames');
const testDir = path.join(ROOT, 'fatmanSprites', 'cut', 'new-run', 'test-reorder');
fs.mkdirSync(testDir, { recursive: true });

const picks = [0, 1, 3, 5, 6, 8];

for (let i = 0; i < picks.length; i++) {
  const src = path.join(alignDir, `frame_${String(picks[i]).padStart(2, '0')}.png`);
  const dst = path.join(testDir, `frame_${String(i).padStart(2, '0')}.png`);
  fs.copyFileSync(src, dst);
}

const bufs = await Promise.all(
  picks.map((p) => sharp(path.join(alignDir, `frame_${String(p).padStart(2, '0')}.png`)).toBuffer()),
);
const metas = await Promise.all(bufs.map((b) => sharp(b).metadata()));
const fw = Math.max(...metas.map((m) => m.width ?? 1));
const fh = Math.max(...metas.map((m) => m.height ?? 1));

const composites = [];
for (let i = 0; i < bufs.length; i++) {
  const w = metas[i].width ?? fw;
  const h = metas[i].height ?? fh;
  composites.push({
    input: bufs[i],
    left: i * fw + Math.round((fw - w) / 2),
    top: fh - h,
  });
}

await sharp({
  create: { width: fw * bufs.length, height: fh, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
})
  .composite(composites)
  .png()
  .toFile(path.join(testDir, 'test-sheet.png'));

console.log(`Test sheet: ${picks.length} frames from originals: ${picks.join(', ')}`);
