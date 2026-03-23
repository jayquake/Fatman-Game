import { chromium, type Page } from 'playwright';
import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';

interface SpriteSpec {
  name: string;
  relativeFile: string;
  frameWidth: number;
  frameHeight: number;
  expectedFrames?: number;
}

interface FrameBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface FrameReport {
  index: number;
  contentBox: FrameBox | null;
  coverage: number;
  clipped: { left: boolean; top: boolean; right: boolean; bottom: boolean };
  empty: boolean;
  issues: string[];
}

interface SheetReport {
  name: string;
  file: string;
  imageWidth: number;
  imageHeight: number;
  frameWidth: number;
  frameHeight: number;
  expectedFrames: number | null;
  actualFrames: number;
  widthDivisible: boolean;
  heightMatchesSpec: boolean;
  frames: FrameReport[];
  issues: string[];
}

interface SourceStripReport {
  enemyName: string;
  file: string;
  imageWidth: number;
  imageHeight: number;
  expectedFrames: number;
  detectedRegions: number;
  regions: Array<{ left: number; right: number }>;
  issues: string[];
}

interface CliOptions {
  nameFilter: string | null;
  includeSources: boolean;
}

const ROOT = path.resolve(import.meta.dirname, '..');
const SPRITE_DIR = path.join(ROOT, 'public', 'assets', 'sprites');
const ENEMY_SOURCE_DIR = path.join(ROOT, 'stage', 'enemies');
const RECORDINGS_DIR = path.join(ROOT, 'recordings', 'sprite-validation');
const SCREENSHOTS_DIR = path.join(ROOT, 'screenshots', 'sprite-validation');
const HTML_DIR = path.join(RECORDINGS_DIR, 'html');

const SPRITE_SPECS: SpriteSpec[] = [
  { name: 'fatman-idle', relativeFile: 'fatman-idle.png', frameWidth: 160, frameHeight: 160 },
  { name: 'fatman-run', relativeFile: 'fatman-run.png', frameWidth: 160, frameHeight: 160 },
  { name: 'fatman-jump', relativeFile: 'fatman-jump.png', frameWidth: 160, frameHeight: 215 },
  { name: 'enemy-grunt-tracksuit', relativeFile: 'enemy-grunt-tracksuit.png', frameWidth: 160, frameHeight: 160, expectedFrames: 11 },
  { name: 'enemy-grunt-street', relativeFile: 'enemy-grunt-street.png', frameWidth: 160, frameHeight: 160, expectedFrames: 9 },
  { name: 'enemy-floater', relativeFile: 'enemy-floater.png', frameWidth: 77, frameHeight: 77, expectedFrames: 17 },
  { name: 'enemy-boss', relativeFile: 'enemy-boss.png', frameWidth: 166, frameHeight: 166, expectedFrames: 17 },
  { name: 'enemy-runner', relativeFile: 'enemy-runner.png', frameWidth: 90, frameHeight: 90, expectedFrames: 17 },
  { name: 'enemy-spitter', relativeFile: 'enemy-spitter.png', frameWidth: 90, frameHeight: 90, expectedFrames: 17 },
  { name: 'enemy-shield-guard', relativeFile: 'enemy-shield-guard.png', frameWidth: 100, frameHeight: 100, expectedFrames: 17 },
  { name: 'enemy-mine-bug', relativeFile: 'enemy-mine-bug.png', frameWidth: 64, frameHeight: 64, expectedFrames: 17 },
];

const ENEMY_TARGET_FRAMES: Record<string, number> = {
  'enemy-runner': 17,
  'enemy-spitter': 17,
  'enemy-shield-guard': 17,
  'enemy-mine-bug': 17,
  'enemy-spit-proj': 1,
  'enemy-mine': 1,
};

function parseArgs(argv: string[]): CliOptions {
  let nameFilter: string | null = null;
  let includeSources = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--name' && argv[i + 1]) {
      nameFilter = argv[i + 1].toLowerCase();
      i += 1;
    } else if (arg.startsWith('--name=')) {
      nameFilter = arg.split('=')[1]?.toLowerCase() ?? null;
    } else if (arg === '--sources') {
      includeSources = true;
    }
  }
  return { nameFilter, includeSources };
}

function walkPngs(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) files.push(...walkPngs(fullPath));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.png')) files.push(fullPath);
  }
  return files;
}

function parseEnemyName(filePath: string): string | null {
  const parts = filePath.replace(/\\/g, '/').split('/');
  for (const part of parts) {
    const match = part.match(/_(enemy-[\w-]+?)\.png_/i);
    if (match) return match[1];
  }
  return null;
}

function toDataUrl(buffer: Buffer): string {
  return `data:image/png;base64,${buffer.toString('base64')}`;
}

function ensureDirs(): void {
  fs.mkdirSync(RECORDINGS_DIR, { recursive: true });
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  fs.mkdirSync(HTML_DIR, { recursive: true });
}

async function renderAndCapture(page: Page, html: string, htmlPath: string, screenshotPath: string): Promise<void> {
  await page.setViewportSize({ width: 1600, height: 1200 });
  await page.setContent(html, { waitUntil: 'load' });
  fs.writeFileSync(htmlPath, html, 'utf-8');
  await page.screenshot({ path: screenshotPath, fullPage: true });
}

async function createAnnotatedThumb(
  filePath: string,
  frame: { x: number; y: number; width: number; height: number },
  contentBox: FrameBox | null,
  hasIssues: boolean,
): Promise<string> {
  const outerStroke = hasIssues ? '#ff6f6f' : '#66cc88';
  const boxStroke = '#88c0ff';
  const content = contentBox
    ? `<rect x="${contentBox.left + 0.5}" y="${contentBox.top + 0.5}" width="${contentBox.right - contentBox.left + 1}" height="${contentBox.bottom - contentBox.top + 1}" fill="none" stroke="${boxStroke}" stroke-width="1"/>`
    : '';
  const overlay = `<svg width="${frame.width}" height="${frame.height}" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="${frame.width - 2}" height="${frame.height - 2}" fill="none" stroke="${outerStroke}" stroke-width="2"/>
    ${content}
  </svg>`;

  const png = await sharp(filePath)
    .extract({ left: frame.x, top: frame.y, width: frame.width, height: frame.height })
    .composite([{ input: Buffer.from(overlay) }])
    .png()
    .toBuffer();
  return toDataUrl(png);
}

function detectSourceRegions(rawData: Buffer, width: number, height: number): Array<{ left: number; right: number }> {
  const colDensity = new Float64Array(width);
  let maxDensity = 0;
  for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let y = 0; y < height; y++) {
      sum += rawData[(y * width + x) * 4 + 3];
    }
    colDensity[x] = sum;
    if (sum > maxDensity) maxDensity = sum;
  }

  if (maxDensity === 0) return [];

  const gapThreshold = maxDensity * 0.02;
  const isContent = new Uint8Array(width);
  for (let x = 0; x < width; x++) isContent[x] = colDensity[x] > gapThreshold ? 1 : 0;

  const closed = new Uint8Array(isContent);
  const closeRadius = 8;
  for (let x = 0; x < width; x++) {
    if (isContent[x] === 0) {
      let leftContent = false;
      let rightContent = false;
      for (let d = 1; d <= closeRadius * 2; d++) {
        if (x - d >= 0 && isContent[x - d]) leftContent = true;
        if (x + d < width && isContent[x + d]) rightContent = true;
      }
      if (leftContent && rightContent) closed[x] = 1;
    }
  }

  const regions: Array<{ left: number; right: number }> = [];
  let inRegion = false;
  let start = 0;
  for (let x = 0; x < width; x++) {
    if (closed[x] && !inRegion) {
      inRegion = true;
      start = x;
    } else if (!closed[x] && inRegion) {
      inRegion = false;
      regions.push({ left: start, right: x - 1 });
    }
  }
  if (inRegion) regions.push({ left: start, right: width - 1 });

  const minRegionWidth = height * 0.15;
  const filtered = regions.filter(r => (r.right - r.left + 1) >= minRegionWidth);
  if (filtered.length <= 2) return filtered;

  const widths = filtered.map(r => r.right - r.left + 1).sort((a, b) => a - b);
  const median = widths[Math.floor(widths.length / 2)];
  const sizeThreshold = median * 0.25;
  return filtered.filter(r => (r.right - r.left + 1) >= sizeThreshold);
}

async function analyzeSpriteSheet(spec: SpriteSpec, filePath: string): Promise<{ report: SheetReport; html: string }> {
  const relPath = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const raw = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const width = raw.info.width;
  const height = raw.info.height;
  const data = raw.data;

  const widthDivisible = width % spec.frameWidth === 0;
  const actualFrames = Math.floor(width / spec.frameWidth);
  const heightMatchesSpec = height === spec.frameHeight;
  const issues: string[] = [];
  if (!widthDivisible) issues.push(`Width ${width} is not divisible by frameWidth ${spec.frameWidth}`);
  if (!heightMatchesSpec) issues.push(`Height ${height} does not match expected frameHeight ${spec.frameHeight}`);
  if (typeof spec.expectedFrames === 'number' && actualFrames !== spec.expectedFrames) {
    issues.push(`Frame count mismatch: expected ${spec.expectedFrames}, got ${actualFrames}`);
  }

  const frames: FrameReport[] = [];
  const frameCards: string[] = [];
  for (let frameIndex = 0; frameIndex < actualFrames; frameIndex++) {
    const frameStartX = frameIndex * spec.frameWidth;
    let minX = spec.frameWidth;
    let minY = spec.frameHeight;
    let maxX = -1;
    let maxY = -1;
    let opaqueCount = 0;
    const alphaCutoff = 10;

    for (let y = 0; y < spec.frameHeight; y++) {
      for (let x = 0; x < spec.frameWidth; x++) {
        const idx = ((y * width) + (frameStartX + x)) * 4 + 3;
        const alpha = data[idx];
        if (alpha > alphaCutoff) {
          opaqueCount += 1;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    const empty = opaqueCount === 0;
    const coverage = opaqueCount / (spec.frameWidth * spec.frameHeight);
    const contentBox = empty ? null : { left: minX, top: minY, right: maxX, bottom: maxY };
    const clipped = {
      left: !empty && minX <= 0,
      top: !empty && minY <= 0,
      right: !empty && maxX >= spec.frameWidth - 1,
      bottom: !empty && maxY >= spec.frameHeight - 1,
    };
    const frameIssues: string[] = [];
    if (empty) frameIssues.push('empty frame');
    if (!empty && coverage < 0.02) frameIssues.push(`very low coverage (${(coverage * 100).toFixed(2)}%)`);
    if (clipped.left || clipped.top || clipped.right || clipped.bottom) {
      frameIssues.push('content touches frame edge (possible clipping)');
    }

    const frameReport: FrameReport = {
      index: frameIndex,
      contentBox,
      coverage,
      clipped,
      empty,
      issues: frameIssues,
    };
    frames.push(frameReport);

    const thumb = await createAnnotatedThumb(
      filePath,
      { x: frameStartX, y: 0, width: spec.frameWidth, height: spec.frameHeight },
      contentBox,
      frameIssues.length > 0,
    );
    const clipAxes = Object.entries(clipped).filter(([, v]) => v).map(([k]) => k).join(', ') || 'none';
    frameCards.push(`
      <div class="card ${frameIssues.length > 0 ? 'bad' : 'ok'}">
        <div class="idx">Frame ${frameIndex}</div>
        <img src="${thumb}" alt="frame-${frameIndex}" />
        <div class="fmeta">coverage: ${(coverage * 100).toFixed(2)}%<br/>clipped: ${clipAxes}<br/>issues: ${frameIssues.length > 0 ? frameIssues.join('; ') : 'none'}</div>
      </div>
    `);
  }

  const frameIssueCount = frames.reduce((sum, frame) => sum + frame.issues.length, 0);
  if (frameIssueCount > 0) issues.push(`Detected ${frameIssueCount} frame-level issue(s)`);

  const report: SheetReport = {
    name: spec.name,
    file: relPath,
    imageWidth: width,
    imageHeight: height,
    frameWidth: spec.frameWidth,
    frameHeight: spec.frameHeight,
    expectedFrames: typeof spec.expectedFrames === 'number' ? spec.expectedFrames : null,
    actualFrames,
    widthDivisible,
    heightMatchesSpec,
    frames,
    issues,
  };

  const html = `<!doctype html>
<html><head><meta charset="utf-8"/><title>${spec.name} sprite validation</title>
<style>
body{margin:12px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:#121212;color:#e8e8e8}
.meta{margin-bottom:12px;line-height:1.5}.meta b{color:#88c0ff}.issues{margin:8px 0 14px;padding-left:18px}.issues li{margin:3px 0;color:#ffc6c6}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.card{border:2px solid #3a3a3a;border-radius:8px;padding:8px;background:#1a1a1a}.card.ok{border-color:#3f9f5f}.card.bad{border-color:#c34a4a}
.idx{margin-bottom:6px;font-weight:700}.fmeta{margin-top:6px;font-size:11px;line-height:1.4;color:#bfc6d2}
img{width:100%;image-rendering:pixelated;background:repeating-conic-gradient(#222 0% 25%,#1b1b1b 0% 50%) 50% / 12px 12px;border-radius:4px}
</style></head><body>
<h2>${spec.name} (${relPath})</h2>
<div class="meta"><b>Image:</b> ${width}x${height} | <b>Frame:</b> ${spec.frameWidth}x${spec.frameHeight} | <b>Frames:</b> ${actualFrames}${typeof spec.expectedFrames === 'number' ? ` (expected ${spec.expectedFrames})` : ''}</div>
${issues.length > 0 ? `<ul class="issues">${issues.map(issue => `<li>${issue}</li>`).join('')}</ul>` : ''}
<div class="grid">${frameCards.join('')}</div>
</body></html>`;

  return { report, html };
}

async function analyzeSourceStrip(
  enemyName: string,
  filePath: string,
  expectedFrames: number,
): Promise<{ report: SourceStripReport; html: string }> {
  const relPath = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const raw = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const width = raw.info.width;
  const height = raw.info.height;
  const regions = detectSourceRegions(raw.data, width, height);

  const issues: string[] = [];
  if (regions.length === 0) issues.push('No regions detected in source strip');
  if (regions.length !== expectedFrames) issues.push(`Detected ${regions.length} region(s), expected ${expectedFrames}`);
  if (expectedFrames > 1 && regions.length > 0 && regions.length < Math.max(4, Math.floor(expectedFrames * 0.4))) {
    issues.push('Very low region detection count; strip may have merged characters');
  }

  const rects = regions.map(region =>
    `<rect x="${region.left + 0.5}" y="0.5" width="${region.right - region.left + 1}" height="${height - 1}" fill="none" stroke="#69afff" stroke-width="2"/>`,
  ).join('');
  const overlay = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
  const annotated = await sharp(filePath).composite([{ input: Buffer.from(overlay) }]).png().toBuffer();
  const previewDataUrl = toDataUrl(annotated);

  const report: SourceStripReport = {
    enemyName,
    file: relPath,
    imageWidth: width,
    imageHeight: height,
    expectedFrames,
    detectedRegions: regions.length,
    regions,
    issues,
  };

  const html = `<!doctype html>
<html><head><meta charset="utf-8"/><title>${enemyName} source-strip validation</title>
<style>
body{margin:12px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:#111;color:#eee}
.issues{color:#ff9f9f}.ok{color:#9fffb8}img{max-width:100%;background:#1b1b1b}
</style></head><body>
<h2>${enemyName} (${relPath})</h2>
<div>Image: ${width}x${height} | Regions: ${regions.length} | Expected: ${expectedFrames}</div>
<div class="${issues.length > 0 ? 'issues' : 'ok'}">${issues.length > 0 ? issues.join(' ; ') : 'No source-strip issues detected'}</div>
<div style="margin-top:10px;"><img src="${previewDataUrl}" alt="${enemyName}-source"/></div>
</body></html>`;

  return { report, html };
}

function writeIndexHtml(sheetReports: SheetReport[], sourceReports: SourceStripReport[]): void {
  const rows = sheetReports.map(report => {
    const status = report.issues.length > 0 ? 'issues' : 'ok';
    return `<tr>
      <td>${report.name}</td>
      <td>${report.imageWidth}x${report.imageHeight}</td>
      <td>${report.frameWidth}x${report.frameHeight}</td>
      <td>${report.actualFrames}${report.expectedFrames === null ? '' : ` / ${report.expectedFrames}`}</td>
      <td>${status}</td>
      <td>${report.issues.length > 0 ? report.issues.join('; ') : 'none'}</td>
      <td><a href="./${report.name}.html">${report.name}.html</a></td>
    </tr>`;
  }).join('\n');

  const sourceRows = sourceReports.map(report => {
    const status = report.issues.length > 0 ? 'issues' : 'ok';
    const safeName = report.enemyName.replace(/[^\w-]/g, '_');
    return `<tr>
      <td>${report.enemyName}</td>
      <td>${report.imageWidth}x${report.imageHeight}</td>
      <td>${report.detectedRegions}</td>
      <td>${report.expectedFrames}</td>
      <td>${status}</td>
      <td>${report.issues.length > 0 ? report.issues.join('; ') : 'none'}</td>
      <td><a href="./source-${safeName}.html">source-${safeName}.html</a></td>
    </tr>`;
  }).join('\n');

  const html = `<!doctype html>
<html><head><meta charset="utf-8"/><title>Sprite Validation Index</title>
<style>
body{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;margin:16px;background:#121212;color:#ececec}
h1,h2{margin:0 0 12px}table{border-collapse:collapse;width:100%;margin-bottom:20px}
th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top}th{background:#202020}
a{color:#8cc7ff;text-decoration:none}.note{margin-bottom:14px;color:#b8b8b8}
</style></head><body>
<h1>Sprite Validation Report</h1>
<div class="note">Generated ${new Date().toISOString()}</div>
<h2>Sprite Sheets</h2>
<table><thead><tr><th>Name</th><th>Image</th><th>Frame</th><th>Frames</th><th>Status</th><th>Issues</th><th>HTML</th></tr></thead>
<tbody>${rows || '<tr><td colspan="7">No sheet results</td></tr>'}</tbody></table>
<h2>Source Strips</h2>
<table><thead><tr><th>Enemy</th><th>Image</th><th>Detected</th><th>Expected</th><th>Status</th><th>Issues</th><th>HTML</th></tr></thead>
<tbody>${sourceRows || '<tr><td colspan="7">Source-strip validation not run</td></tr>'}</tbody></table>
</body></html>`;

  fs.writeFileSync(path.join(HTML_DIR, 'index.html'), html, 'utf-8');
}

async function run(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  ensureDirs();

  const specs = options.nameFilter
    ? SPRITE_SPECS.filter(spec => spec.name.includes(options.nameFilter as string))
    : SPRITE_SPECS;
  if (specs.length === 0) throw new Error(`No sprite specs matched filter "${options.nameFilter}"`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const sheetReports: SheetReport[] = [];
  const sourceReports: SourceStripReport[] = [];

  try {
    console.log('=== Sprite Sheet Validation ===\n');
    for (const spec of specs) {
      const filePath = path.join(SPRITE_DIR, spec.relativeFile);
      if (!fs.existsSync(filePath)) {
        console.log(`- ${spec.name}: missing file ${path.relative(ROOT, filePath)}`);
        continue;
      }
      const result = await analyzeSpriteSheet(spec, filePath);
      sheetReports.push(result.report);
      await renderAndCapture(
        page,
        result.html,
        path.join(HTML_DIR, `${spec.name}.html`),
        path.join(SCREENSHOTS_DIR, `${spec.name}.png`),
      );
      console.log(`- ${spec.name}: ${result.report.issues.length > 0 ? 'issues' : 'ok'} (${result.report.actualFrames} frames)`);
      if (result.report.issues.length > 0) console.log(`  Issues: ${result.report.issues.join('; ')}`);
    }

    if (options.includeSources) {
      console.log('\n=== Source Strip Validation ===\n');
      const allPngs = walkPngs(ENEMY_SOURCE_DIR);
      const sourceMap = new Map<string, string>();
      for (const png of allPngs) {
        const enemyName = parseEnemyName(png);
        if (enemyName && !sourceMap.has(enemyName)) sourceMap.set(enemyName, png);
      }

      for (const [enemyName, expectedFrames] of Object.entries(ENEMY_TARGET_FRAMES)) {
        const srcPath = sourceMap.get(enemyName);
        if (!srcPath) {
          console.log(`- ${enemyName}: no source strip found`);
          continue;
        }
        const result = await analyzeSourceStrip(enemyName, srcPath, expectedFrames);
        sourceReports.push(result.report);
        const safeName = enemyName.replace(/[^\w-]/g, '_');
        await renderAndCapture(
          page,
          result.html,
          path.join(HTML_DIR, `source-${safeName}.html`),
          path.join(SCREENSHOTS_DIR, `source-${safeName}.png`),
        );
        console.log(`- ${enemyName}: ${result.report.issues.length > 0 ? 'issues' : 'ok'} (${result.report.detectedRegions}/${result.report.expectedFrames} regions)`);
        if (result.report.issues.length > 0) console.log(`  Issues: ${result.report.issues.join('; ')}`);
      }
    }
  } finally {
    await context.close();
    await browser.close();
  }

  writeIndexHtml(sheetReports, sourceReports);

  const summary = {
    timestamp: new Date().toISOString(),
    options,
    totals: {
      sheetsChecked: sheetReports.length,
      sheetIssues: sheetReports.reduce((sum, report) => sum + report.issues.length, 0),
      sourceChecked: sourceReports.length,
      sourceIssues: sourceReports.reduce((sum, report) => sum + report.issues.length, 0),
    },
    sheets: sheetReports,
    sources: sourceReports,
  };
  fs.writeFileSync(path.join(RECORDINGS_DIR, 'sprite-validation.json'), JSON.stringify(summary, null, 2), 'utf-8');

  console.log('\n=== Done ===');
  console.log(`JSON: ${path.relative(ROOT, path.join(RECORDINGS_DIR, 'sprite-validation.json'))}`);
  console.log(`HTML index: ${path.relative(ROOT, path.join(HTML_DIR, 'index.html'))}`);
  console.log(`Screenshots: ${path.relative(ROOT, SCREENSHOTS_DIR)}`);
}

run().catch(err => {
  console.error('Sprite validation failed:', err);
  process.exit(1);
});
