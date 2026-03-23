import * as fs from 'fs';
import * as path from 'path';
import { createServer, type IncomingMessage, type ServerResponse } from 'http';

const ROOT = path.resolve(import.meta.dirname, '..');

interface CliOptions {
  imagePath: string;
  port: number;
  maxWidth: number;
}

function parseArgs(argv: string[]): CliOptions {
  let port = 3500;
  let maxWidth = 2048;
  let imagePath = '';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--port' && argv[i + 1]) { port = Number(argv[i + 1]); i++; }
    else if (arg === '--max-width' && argv[i + 1]) { maxWidth = Number(argv[i + 1]); i++; }
    else if (!arg.startsWith('--') && !imagePath) { imagePath = arg; }
  }

  if (!imagePath) {
    console.error('Usage: npx tsx scripts/preview-stage-analysis.ts <image-path> [--port 3500] [--max-width 2048]');
    process.exit(1);
  }

  const resolved = path.isAbsolute(imagePath) ? imagePath : path.resolve(ROOT, imagePath);
  if (!fs.existsSync(resolved)) {
    console.error(`Image not found: ${resolved}`);
    process.exit(1);
  }

  return { imagePath: resolved, port, maxWidth };
}

function toDataUrl(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.webp' ? 'image/webp'
    : ext === '.png' ? 'image/png'
    : ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg'
    : 'application/octet-stream';
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function buildHtml(opts: CliOptions): string {
  const imgDataUrl = toDataUrl(opts.imagePath);
  const fileName = path.basename(opts.imagePath);

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Stage Analysis -- ${fileName}</title>
  <style>
    :root { color-scheme: dark; }
    body { margin:0; font:13px ui-monospace,Menlo,Consolas,monospace; background:#0a0c10; color:#e0e4ea; }
    .wrap { padding:16px; max-width:2200px; margin:0 auto; }
    h1 { font-size:18px; margin:0 0 12px; }
    .info { color:#8a9ab0; margin-bottom:12px; }
    .panel { background:#12161c; border:1px solid #252b35; border-radius:8px; padding:12px; margin-bottom:14px; }
    .panel h2 { margin:0 0 8px; font-size:15px; color:#a0b4cc; }
    .canvas-wrap { position:relative; overflow:auto; max-height:80vh; }
    canvas { display:block; }
    #overlayCanvas { position:absolute; top:0; left:0; pointer-events:none; }
    .controls { display:flex; gap:16px; align-items:center; flex-wrap:wrap; margin:10px 0; }
    .controls label { display:inline-flex; align-items:center; gap:6px; font-size:12px; }
    .controls input[type="range"] { width:180px; }
    .controls input[type="number"] { width:60px; background:#1a2030; border:1px solid #333; color:#e0e4ea; padding:2px 4px; border-radius:4px; }
    button.action { padding:8px 18px; border:none; border-radius:6px; background:#2563eb; color:#fff; cursor:pointer; font:inherit; font-weight:600; }
    button.action:hover { background:#3b82f6; }
    button.export-btn { background:#16a34a; }
    button.export-btn:hover { background:#22c55e; }
    .legend { display:flex; gap:16px; margin:8px 0; flex-wrap:wrap; }
    .legend-item { display:flex; align-items:center; gap:6px; font-size:12px; }
    .legend-swatch { width:16px; height:16px; border-radius:3px; border:1px solid #444; }
    .stats { font-size:12px; color:#8a9ab0; margin-top:8px; }
    #depthMapOutput { width:100%; min-height:60px; background:#0a0e14; border:1px solid #333; border-radius:4px; padding:8px; font-size:11px; color:#7a8a9a; max-height:200px; overflow:auto; margin-top:8px; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Stage Depth Analysis -- ${fileName}</h1>
    <div class="info" id="imgInfo">Loading image...</div>

    <div class="panel">
      <h2>Analysis Controls</h2>
      <div class="controls">
        <label>Brightness Far Threshold <input type="range" id="farBright" min="80" max="220" value="150" step="5" /><span id="farBrightVal">150</span></label>
        <label>Temperature Weight <input type="range" id="tempWeight" min="0" max="200" value="100" step="5" /><span id="tempWeightVal">100</span></label>
        <label>Edge Sensitivity <input type="range" id="edgeSens" min="10" max="150" value="50" step="5" /><span id="edgeSensVal">50</span></label>
        <label>Near Detail Threshold <input type="range" id="nearDetail" min="10" max="200" value="80" step="5" /><span id="nearDetailVal">80</span></label>
        <label>Ground Scan Rows <input type="number" id="groundRows" value="6" min="2" max="20" /></label>
      </div>
      <div class="controls">
        <button class="action" id="runAnalysis">Run Analysis</button>
        <button class="action export-btn" id="exportMap">Export Depth Map JSON</button>
      </div>
      <div class="legend">
        <div class="legend-item"><div class="legend-swatch" style="background:rgba(60,130,255,0.5)"></div> Far (blue)</div>
        <div class="legend-item"><div class="legend-swatch" style="background:rgba(100,200,100,0.35)"></div> Mid (green)</div>
        <div class="legend-item"><div class="legend-swatch" style="background:rgba(255,80,80,0.5)"></div> Near (red)</div>
        <div class="legend-item"><div class="legend-swatch" style="background:rgba(255,200,50,0.6)"></div> Ground (yellow)</div>
      </div>
      <div class="stats" id="stats"></div>
    </div>

    <div class="panel">
      <h2>Canvas (image + depth overlay)</h2>
      <div class="canvas-wrap" id="canvasWrap">
        <canvas id="stageCanvas"></canvas>
        <canvas id="overlayCanvas"></canvas>
      </div>
    </div>

    <div class="panel">
      <h2>Depth Map JSON</h2>
      <pre id="depthMapOutput">Run analysis first...</pre>
    </div>
  </div>

  <script>
    const MAX_WIDTH = ${opts.maxWidth};
    const CELL_SIZE = 32;
    const imgSrc = ${JSON.stringify(imgDataUrl)};

    const stageCanvas = document.getElementById('stageCanvas');
    const overlayCanvas = document.getElementById('overlayCanvas');
    const stageCtx = stageCanvas.getContext('2d');
    const overlayCtx = overlayCanvas.getContext('2d');

    const img = new Image();
    img.onload = () => {
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (w > MAX_WIDTH) {
        const scale = MAX_WIDTH / w;
        w = MAX_WIDTH;
        h = Math.round(h * scale);
      }
      stageCanvas.width = w;
      stageCanvas.height = h;
      overlayCanvas.width = w;
      overlayCanvas.height = h;
      stageCtx.drawImage(img, 0, 0, w, h);
      document.getElementById('imgInfo').textContent =
        'Image: ' + img.naturalWidth + 'x' + img.naturalHeight +
        ' -> Canvas: ' + w + 'x' + h +
        ' | Cells: ' + Math.ceil(w/CELL_SIZE) + 'x' + Math.ceil(h/CELL_SIZE);
    };
    img.src = imgSrc;

    // Wire slider value displays
    for (const id of ['farBright', 'tempWeight', 'edgeSens', 'nearDetail']) {
      const slider = document.getElementById(id);
      const valSpan = document.getElementById(id + 'Val');
      slider.addEventListener('input', () => { valSpan.textContent = slider.value; });
    }

    // Store last analysis result globally for export/browser_evaluate access
    window.__depthMap = null;
    window.__groundLineY = null;
    window.__analysisParams = null;

    function runPixelAnalysis() {
      const w = stageCanvas.width;
      const h = stageCanvas.height;
      if (w === 0 || h === 0) return null;

      const farBrightThresh = Number(document.getElementById('farBright').value);
      const tempWeight = Number(document.getElementById('tempWeight').value) / 100;
      const edgeSensitivity = Number(document.getElementById('edgeSens').value);
      const nearDetailThresh = Number(document.getElementById('nearDetail').value);
      const groundScanRows = Number(document.getElementById('groundRows').value);

      const imageData = stageCtx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const cellsX = Math.ceil(w / CELL_SIZE);
      const cellsY = Math.ceil(h / CELL_SIZE);
      const cells = [];

      for (let cy = 0; cy < cellsY; cy++) {
        for (let cx = 0; cx < cellsX; cx++) {
          const startX = cx * CELL_SIZE;
          const startY = cy * CELL_SIZE;
          const endX = Math.min(startX + CELL_SIZE, w);
          const endY = Math.min(startY + CELL_SIZE, h);
          const cellW = endX - startX;
          const cellH = endY - startY;
          const n = cellW * cellH;

          let rSum = 0, gSum = 0, bSum = 0, brightSum = 0;
          let brightSqSum = 0;
          let edgeCount = 0;

          for (let py = startY; py < endY; py++) {
            for (let px = startX; px < endX; px++) {
              const idx = (py * w + px) * 4;
              const r = data[idx], g = data[idx+1], b = data[idx+2];
              const lum = 0.299*r + 0.587*g + 0.114*b;
              rSum += r; gSum += g; bSum += b;
              brightSum += lum;
              brightSqSum += lum * lum;

              // Edge detection: compare with right and bottom neighbors
              if (px < endX - 1) {
                const nIdx = (py * w + px + 1) * 4;
                const nLum = 0.299*data[nIdx] + 0.587*data[nIdx+1] + 0.114*data[nIdx+2];
                if (Math.abs(lum - nLum) > edgeSensitivity) edgeCount++;
              }
              if (py < endY - 1) {
                const nIdx = ((py+1) * w + px) * 4;
                const nLum = 0.299*data[nIdx] + 0.587*data[nIdx+1] + 0.114*data[nIdx+2];
                if (Math.abs(lum - nLum) > edgeSensitivity) edgeCount++;
              }
            }
          }

          const avgBright = brightSum / n;
          const variance = (brightSqSum / n) - (avgBright * avgBright);
          const avgR = rSum / n, avgG = gSum / n, avgB = bSum / n;
          const temp = (avgR - avgB) * tempWeight;
          const edgeDensity = edgeCount / (n * 2);

          cells.push({
            cx, cy,
            x: startX, y: startY,
            brightness: Math.round(avgBright * 10) / 10,
            temp: Math.round(temp * 10) / 10,
            edgeDensity: Math.round(edgeDensity * 1000) / 1000,
            variance: Math.round(variance * 10) / 10,
            avgR: Math.round(avgR), avgG: Math.round(avgG), avgB: Math.round(avgB),
          });
        }
      }

      // Classify cells
      // Ground detection: scan from bottom, find rows with low variance (consistent texture)
      let groundLineY = h;
      for (let row = cellsY - 1; row >= cellsY - groundScanRows; row--) {
        const rowCells = cells.filter(c => c.cy === row);
        const avgVariance = rowCells.reduce((s, c) => s + c.variance, 0) / rowCells.length;
        const avgBright = rowCells.reduce((s, c) => s + c.brightness, 0) / rowCells.length;
        // Ground rows tend to be darker and less detailed at the bottom
        if (avgVariance < 800 && avgBright < 100) {
          groundLineY = row * CELL_SIZE;
        }
      }

      // If no ground detected from variance, use a heuristic: bottom ~15% of image
      if (groundLineY >= h) {
        groundLineY = Math.round(h * 0.85);
      }

      const classified = cells.map(cell => {
        let zone = 'mid';

        if (cell.y >= groundLineY) {
          zone = 'ground';
        } else if (cell.brightness > farBrightThresh && cell.temp < 0 && cell.edgeDensity < 0.15) {
          zone = 'far';
        } else if (cell.edgeDensity > 0.25 && cell.variance > nearDetailThresh && cell.temp > 5) {
          zone = 'near';
        } else if (cell.brightness > farBrightThresh * 0.9 && cell.temp < -5) {
          zone = 'far';
        } else if (cell.variance > nearDetailThresh * 1.5 && cell.edgeDensity > 0.2) {
          zone = 'near';
        }

        return { ...cell, zone };
      });

      // Stats
      const zoneCounts = { far: 0, mid: 0, near: 0, ground: 0 };
      for (const c of classified) zoneCounts[c.zone]++;
      const total = classified.length;

      const params = {
        farBrightThresh, tempWeight, edgeSensitivity, nearDetailThresh, groundScanRows,
      };

      const result = {
        cells: classified,
        groundLineY,
        imageWidth: w,
        imageHeight: h,
        cellSize: CELL_SIZE,
        cellsX,
        cellsY,
        stats: {
          total,
          far: zoneCounts.far,
          mid: zoneCounts.mid,
          near: zoneCounts.near,
          ground: zoneCounts.ground,
          farPct: Math.round(zoneCounts.far / total * 100),
          midPct: Math.round(zoneCounts.mid / total * 100),
          nearPct: Math.round(zoneCounts.near / total * 100),
          groundPct: Math.round(zoneCounts.ground / total * 100),
        },
        params,
      };

      window.__depthMap = result;
      window.__groundLineY = groundLineY;
      window.__analysisParams = params;

      return result;
    }

    function drawOverlay(depthMap) {
      const w = overlayCanvas.width;
      const h = overlayCanvas.height;
      overlayCtx.clearRect(0, 0, w, h);

      const zoneColors = {
        far:    'rgba(60,130,255,0.45)',
        mid:    'rgba(100,200,100,0.2)',
        near:   'rgba(255,80,80,0.45)',
        ground: 'rgba(255,200,50,0.55)',
      };

      for (const cell of depthMap.cells) {
        overlayCtx.fillStyle = zoneColors[cell.zone] || 'transparent';
        overlayCtx.fillRect(cell.x, cell.y, CELL_SIZE, CELL_SIZE);
      }

      // Draw ground line
      overlayCtx.strokeStyle = '#ffcc00';
      overlayCtx.lineWidth = 3;
      overlayCtx.setLineDash([8, 4]);
      overlayCtx.beginPath();
      overlayCtx.moveTo(0, depthMap.groundLineY);
      overlayCtx.lineTo(w, depthMap.groundLineY);
      overlayCtx.stroke();
      overlayCtx.setLineDash([]);

      // Label
      overlayCtx.fillStyle = '#ffcc00';
      overlayCtx.font = '14px monospace';
      overlayCtx.fillText('GROUND LINE Y=' + depthMap.groundLineY, 10, depthMap.groundLineY - 8);
    }

    document.getElementById('runAnalysis').addEventListener('click', () => {
      const result = runPixelAnalysis();
      if (!result) return;
      drawOverlay(result);
      document.getElementById('stats').textContent =
        'Cells: ' + result.stats.total +
        ' | Far: ' + result.stats.far + ' (' + result.stats.farPct + '%)' +
        ' | Mid: ' + result.stats.mid + ' (' + result.stats.midPct + '%)' +
        ' | Near: ' + result.stats.near + ' (' + result.stats.nearPct + '%)' +
        ' | Ground: ' + result.stats.ground + ' (' + result.stats.groundPct + '%)' +
        ' | Ground line Y: ' + result.groundLineY;
      document.getElementById('depthMapOutput').textContent = JSON.stringify(result, null, 2).slice(0, 3000) + '\\n... (truncated for display)';
    });

    document.getElementById('exportMap').addEventListener('click', () => {
      if (!window.__depthMap) { alert('Run analysis first'); return; }
      const json = JSON.stringify(window.__depthMap, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'depth-map.json';
      a.click();
    });
  </script>
</body>
</html>`;
}

function buildDepthMapEndpoint(req: IncomingMessage, res: ServerResponse): boolean {
  if (req.url === '/api/depth-map' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const outDir = path.join(ROOT, 'stage', 'depth-maps');
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, `depth-map-${Date.now()}.json`);
      fs.writeFileSync(outPath, body);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ saved: outPath }));
      console.log(`Depth map saved: ${outPath}`);
    });
    return true;
  }
  return false;
}

async function run(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const html = buildHtml(opts);

  const server = createServer((req, res) => {
    if (buildDepthMapEndpoint(req, res)) return;

    if (!req.url || req.url === '/' || req.url.startsWith('/?')) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });

  server.listen(opts.port, '127.0.0.1', () => {
    console.log(`Stage Analysis ready at http://127.0.0.1:${opts.port}`);
    console.log(`Image: ${opts.imagePath}`);
    console.log('Press Ctrl+C to stop.');
  });
}

run().catch((err) => {
  console.error('preview-stage-analysis failed:', err);
  process.exit(1);
});
