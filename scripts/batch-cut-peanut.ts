import { execSync } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

const ROOT = path.resolve(import.meta.dirname, '..');
const BATTLE_DIR = path.join(ROOT, 'Peanut Man battle');
const OUT_BASE = path.join(ROOT, 'fatmanSprites', 'cut', 'peanut-man');

function findAllPngs(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findAllPngs(full));
    } else if (entry.name.toLowerCase().endsWith('.png')) {
      results.push(full);
    }
  }
  return results;
}

async function main() {
  const allPngs = findAllPngs(BATTLE_DIR).sort();
  console.log(`Found ${allPngs.length} PNGs total in Peanut Man battle folder`);

  for (const png of allPngs) {
    const relPath = path.relative(BATTLE_DIR, png);
    const parts = relPath.replace(/\\/g, '/').split('/');
    // Build a short output dir name from folder structure
    const folderParts = parts.slice(0, -1).map(p => {
      const m = p.match(/_(\d+)$/);
      return m ? m[1] : p;
    });
    const fileNum = path.basename(png, '.png').match(/_(\d+)$/)?.[1] ?? '0000';
    const outName = `seq-${folderParts.join('-')}-img${fileNum}`;
    const outDir = path.join(OUT_BASE, outName);

    if (fs.existsSync(path.join(outDir, 'manifest.json'))) {
      console.log(`SKIP (already cut): ${outName}`);
      continue;
    }

    console.log(`Cutting: ${relPath} -> ${outName}`);
    try {
      const cmd = `npx tsx scripts/cut-spritesheet.ts "${png}" --output-dir "${outDir}" --action "${outName}"`;
      execSync(cmd, { cwd: ROOT, stdio: 'pipe', timeout: 30000 });
      const manifest = JSON.parse(fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8'));
      console.log(`  -> ${manifest.frameCount} frames detected`);
    } catch (err: any) {
      console.log(`  ERROR: ${err.message?.substring(0, 100)}`);
    }
  }

  // Summary
  const cutDirs = fs.readdirSync(OUT_BASE).filter(d => 
    fs.existsSync(path.join(OUT_BASE, d, 'manifest.json'))
  );
  console.log(`\n=== SUMMARY ===`);
  console.log(`Total sequences cut: ${cutDirs.length}`);
  let totalFrames = 0;
  for (const dir of cutDirs.sort()) {
    const manifest = JSON.parse(fs.readFileSync(path.join(OUT_BASE, dir, 'manifest.json'), 'utf8'));
    console.log(`  ${dir}: ${manifest.frameCount} frames`);
    totalFrames += manifest.frameCount;
  }
  console.log(`Total frames across all sequences: ${totalFrames}`);
}

main().catch(console.error);
