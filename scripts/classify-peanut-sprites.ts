import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const CUT_BASE = path.join(ROOT, 'fatmanSprites', 'cut', 'peanut-man');

interface SeqAnalysis {
  name: string;
  frameCount: number;
  avgHue: number;
  avgSat: number;
  avgBrightness: number;
  dominantRgb: [number, number, number];
  hasFireEffects: boolean;
  avgFrameHeight: number;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s * 100, l * 100];
}

async function analyzeSequence(seqDir: string): Promise<SeqAnalysis> {
  const framesDir = path.join(CUT_BASE, seqDir, 'frames');
  const frameFiles = fs.readdirSync(framesDir).filter(f => f.endsWith('.png')).sort();

  let totalR = 0, totalG = 0, totalB = 0, pixelCount = 0;
  let orangePixels = 0;
  const heights: number[] = [];

  // Sample first 3 frames and middle frame
  const sampleIndices = [0, 1, Math.floor(frameFiles.length / 2)].filter(i => i < frameFiles.length);

  for (const idx of sampleIndices) {
    const filePath = path.join(framesDir, frameFiles[idx]);
    const { data, info } = await sharp(filePath).raw().ensureAlpha().toBuffer({ resolveWithObject: true });
    heights.push(info.height);

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      totalR += r; totalG += g; totalB += b;
      pixelCount++;
      if (r > 180 && g > 100 && g < 200 && b < 80) orangePixels++;
    }
  }

  if (pixelCount === 0) pixelCount = 1;
  const avgR = totalR / pixelCount;
  const avgG = totalG / pixelCount;
  const avgB = totalB / pixelCount;
  const [hue, sat, brightness] = rgbToHsl(avgR, avgG, avgB);

  return {
    name: seqDir,
    frameCount: frameFiles.length,
    avgHue: Math.round(hue),
    avgSat: Math.round(sat),
    avgBrightness: Math.round(brightness),
    dominantRgb: [Math.round(avgR), Math.round(avgG), Math.round(avgB)],
    hasFireEffects: orangePixels > pixelCount * 0.02,
    avgFrameHeight: Math.round(heights.reduce((a, b) => a + b, 0) / heights.length),
  };
}

async function main() {
  const seqDirs = fs.readdirSync(CUT_BASE)
    .filter(d => fs.existsSync(path.join(CUT_BASE, d, 'manifest.json')))
    .sort();

  console.log(`Analyzing ${seqDirs.length} sequences...`);

  const results: SeqAnalysis[] = [];
  for (const dir of seqDirs) {
    try {
      const analysis = await analyzeSequence(dir);
      results.push(analysis);
    } catch (err: any) {
      console.log(`  ERROR ${dir}: ${err.message?.substring(0, 60)}`);
    }
  }

  // Group by color profile
  // The correct Peanut Man: dark olive/green armor (hue ~90-160, low brightness, saturation moderate)
  // Wrong characters: blue/teal (hue ~180-240), bright colors, superhero styles
  
  const peanutMan: SeqAnalysis[] = [];
  const rejected: SeqAnalysis[] = [];
  const uncertain: SeqAnalysis[] = [];

  for (const r of results) {
    const [avgR, avgG, avgB] = r.dominantRgb;
    
    // Peanut Man has dark olive/green tones: R and G are close, both moderate, B is lower
    // Blue character has high B relative to R
    const isBlueish = avgB > avgR * 1.3 && avgB > 80;
    const isBright = r.avgBrightness > 55;
    const isTooSaturated = r.avgSat > 50 && (r.avgHue > 180 && r.avgHue < 260);
    
    if (isBlueish || isTooSaturated) {
      rejected.push(r);
    } else if (isBright && avgR > 150) {
      uncertain.push(r);
    } else {
      peanutMan.push(r);
    }
  }

  console.log(`\n=== CLASSIFICATION ===`);
  console.log(`ACCEPTED (Peanut Man character): ${peanutMan.length} sequences`);
  for (const r of peanutMan) {
    console.log(`  ${r.name}: ${r.frameCount}f, hue=${r.avgHue}, rgb=(${r.dominantRgb}), fire=${r.hasFireEffects}`);
  }
  
  console.log(`\nUNCERTAIN: ${uncertain.length} sequences`);
  for (const r of uncertain) {
    console.log(`  ${r.name}: ${r.frameCount}f, hue=${r.avgHue}, rgb=(${r.dominantRgb}), fire=${r.hasFireEffects}`);
  }

  console.log(`\nREJECTED (wrong character): ${rejected.length} sequences`);
  for (const r of rejected) {
    console.log(`  ${r.name}: ${r.frameCount}f, hue=${r.avgHue}, rgb=(${r.dominantRgb})`);
  }

  // Write classification to JSON
  const classification = {
    accepted: peanutMan.map(r => ({ name: r.name, frameCount: r.frameCount, fire: r.hasFireEffects })),
    uncertain: uncertain.map(r => ({ name: r.name, frameCount: r.frameCount })),
    rejected: rejected.map(r => r.name),
    totalAcceptedFrames: peanutMan.reduce((s, r) => s + r.frameCount, 0),
  };
  
  const outPath = path.join(ROOT, 'peanut-man-classification.json');
  fs.writeFileSync(outPath, JSON.stringify(classification, null, 2));
  console.log(`\nClassification saved to ${outPath}`);
  console.log(`Total accepted frames: ${classification.totalAcceptedFrames}`);
}

main().catch(console.error);
