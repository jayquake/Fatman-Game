import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const CUT_BASE = path.join(ROOT, 'fatmanSprites', 'cut', 'peanut-man');

async function analyzeAspectAndDarkness(seqDir: string) {
  const framesDir = path.join(CUT_BASE, seqDir, 'frames');
  const frameFiles = fs.readdirSync(framesDir).filter(f => f.endsWith('.png')).sort();

  let totalBrightness = 0;
  let totalPixels = 0;
  let darkPixels = 0;
  const widths: number[] = [];
  const heights: number[] = [];

  const sampleIndices = [0, Math.floor(frameFiles.length / 3), Math.floor(frameFiles.length * 2 / 3)]
    .filter(i => i < frameFiles.length);

  for (const idx of sampleIndices) {
    const filePath = path.join(framesDir, frameFiles[idx]);
    const { data, info } = await sharp(filePath).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
    widths.push(info.width);
    heights.push(info.height);

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const brightness = (r + g + b) / 3;
      totalBrightness += brightness;
      totalPixels++;
      if (brightness < 80) darkPixels++;
    }
  }

  if (totalPixels === 0) totalPixels = 1;
  const avgBrightness = totalBrightness / totalPixels;
  const darkRatio = darkPixels / totalPixels;
  const avgWidth = widths.reduce((a, b) => a + b, 0) / widths.length;
  const avgHeight = heights.reduce((a, b) => a + b, 0) / heights.length;

  return {
    name: seqDir,
    frameCount: frameFiles.length,
    avgBrightness: Math.round(avgBrightness),
    darkRatio: Math.round(darkRatio * 100),
    avgWidth: Math.round(avgWidth),
    avgHeight: Math.round(avgHeight),
  };
}

async function main() {
  const prevClassification = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'peanut-man-classification.json'), 'utf8')
  );
  const accepted = prevClassification.accepted.map((a: any) => a.name);
  const uncertain = prevClassification.uncertain.map((a: any) => a.name);
  const allToCheck = [...accepted, ...uncertain];

  console.log(`Re-analyzing ${allToCheck.length} sequences for darkness profile...`);

  const results: any[] = [];
  for (const name of allToCheck) {
    try {
      const r = await analyzeAspectAndDarkness(name);
      results.push(r);
    } catch (err: any) {
      console.log(`  ERROR ${name}: ${err.message?.substring(0, 60)}`);
    }
  }

  // Peanut Man (dark armored enemy): average brightness < 85, dark pixel ratio > 55%
  // Fatman (superhero): brighter, more colorful, avg brightness > 85
  const peanutMan = results.filter(r => r.avgBrightness < 85 && r.darkRatio > 45);
  const fatman = results.filter(r => r.avgBrightness >= 85 || r.darkRatio <= 45);

  console.log(`\n=== REFINED CLASSIFICATION ===`);
  console.log(`\nPEANUT MAN (dark armored enemy): ${peanutMan.length} sequences`);
  for (const r of peanutMan) {
    console.log(`  ${r.name}: ${r.frameCount}f, brightness=${r.avgBrightness}, dark=${r.darkRatio}%, ${r.avgWidth}x${r.avgHeight}`);
  }

  console.log(`\nFATMAN/OTHER (superhero, wrong char): ${fatman.length} sequences`);
  for (const r of fatman) {
    console.log(`  ${r.name}: ${r.frameCount}f, brightness=${r.avgBrightness}, dark=${r.darkRatio}%`);
  }

  const classification = {
    peanutMan: peanutMan.map(r => ({ name: r.name, frameCount: r.frameCount, width: r.avgWidth, height: r.avgHeight })),
    rejected: [...prevClassification.rejected, ...fatman.map((r: any) => r.name)],
    totalPeanutManFrames: peanutMan.reduce((s: number, r: any) => s + r.frameCount, 0),
  };

  const outPath = path.join(ROOT, 'peanut-man-classification.json');
  fs.writeFileSync(outPath, JSON.stringify(classification, null, 2));
  console.log(`\nSaved refined classification. ${classification.totalPeanutManFrames} total Peanut Man frames.`);
}

main().catch(console.error);
