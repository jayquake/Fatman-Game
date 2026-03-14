import * as fs from 'fs';
import * as path from 'path';
import { createServer } from 'http';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');

interface CliOptions {
  inputDir: string;
  port: number;
  fps: number;
}

interface FrameMeta {
  index: number;
  fileName: string;
  width: number;
  height: number;
  bbox: { left: number; top: number; right: number; bottom: number } | null;
  center: { x: number; y: number } | null;
  dataUrl: string;
}

function parseArgs(argv: string[]): CliOptions {
  if (!argv[0]) {
    throw new Error(
      'Usage: npx tsx scripts/preview-animation.ts <frames-dir|cut-output-dir> [--port <n>] [--fps <n>]',
    );
  }

  let port = 3333;
  let fps = 8;
  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--port' && argv[i + 1]) {
      port = Number(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--port=')) {
      port = Number(arg.split('=').slice(1).join('='));
    } else if (arg === '--fps' && argv[i + 1]) {
      fps = Number(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--fps=')) {
      fps = Number(arg.split('=').slice(1).join('='));
    }
  }

  if (!Number.isFinite(port) || port < 1 || port > 65535) throw new Error('--port must be 1..65535');
  if (!Number.isFinite(fps) || fps <= 0 || fps > 60) throw new Error('--fps must be in (0..60]');

  return {
    inputDir: argv[0],
    port: Math.round(port),
    fps,
  };
}

function resolveFramesDir(inputDir: string): string {
  const abs = path.isAbsolute(inputDir) ? inputDir : path.join(ROOT, inputDir);
  const nested = path.join(abs, 'frames');
  if (fs.existsSync(nested) && fs.statSync(nested).isDirectory()) return nested;
  return abs;
}

function listFrameFiles(framesDir: string): string[] {
  const files = fs.readdirSync(framesDir, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.toLowerCase().endsWith('.png'))
    .map((d) => d.name);
  files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  return files;
}

async function getBBoxAndCenter(buf: Buffer): Promise<{
  bbox: { left: number; top: number; right: number; bottom: number } | null;
  center: { x: number; y: number } | null;
}> {
  const rawObj = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const width = rawObj.info.width;
  const height = rawObj.info.height;
  const data = rawObj.data;

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  let weightedX = 0;
  let weightedY = 0;
  let alphaSum = 0;
  const alphaThreshold = 10;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > alphaThreshold) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
        weightedX += x * a;
        weightedY += y * a;
        alphaSum += a;
      }
    }
  }

  if (maxX < minX || alphaSum === 0) {
    return { bbox: null, center: null };
  }

  return {
    bbox: { left: minX, top: minY, right: maxX, bottom: maxY },
    center: { x: weightedX / alphaSum, y: weightedY / alphaSum },
  };
}

async function readFrames(framesDir: string): Promise<FrameMeta[]> {
  const names = listFrameFiles(framesDir);
  if (names.length === 0) throw new Error(`No PNG frames found in ${framesDir}`);

  const frames: FrameMeta[] = [];
  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    const full = path.join(framesDir, name);
    const fileBuf = fs.readFileSync(full);
    const meta = await sharp(fileBuf).metadata();
    const { bbox, center } = await getBBoxAndCenter(fileBuf);

    frames.push({
      index: i,
      fileName: name,
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      bbox,
      center,
      dataUrl: `data:image/png;base64,${fileBuf.toString('base64')}`,
    });
  }
  return frames;
}

function makeHtml(inputDir: string, frames: FrameMeta[], fps: number): string {
  const payload = {
    inputDir,
    frameCount: frames.length,
    fps,
    maxWidth: Math.max(...frames.map((f) => f.width)),
    maxHeight: Math.max(...frames.map((f) => f.height)),
    frames,
  };
  const payloadJson = JSON.stringify(payload);

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Sprite Animation Preview</title>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; font: 13px ui-monospace, Menlo, Consolas, monospace; background: #101215; color: #e8ebef; }
    .wrap { padding: 14px; max-width: 1500px; margin: 0 auto; }
    h1 { margin: 0 0 8px; font-size: 18px; }
    .meta { color: #9fa9b7; margin-bottom: 12px; }
    .controls { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin: 10px 0 14px; }
    .controls label { display: inline-flex; align-items: center; gap: 8px; }
    .controls input[type="range"] { width: 220px; }
    .preview-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .panel { background: #181d23; border: 1px solid #2a313b; border-radius: 8px; padding: 10px; }
    .panel h2 { margin: 0 0 8px; font-size: 14px; color: #c6d2e2; }
    .stage {
      position: relative;
      width: 100%;
      min-height: 360px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: repeating-conic-gradient(#1a1f26 0% 25%, #131820 0% 50%) 50% / 16px 16px;
      border-radius: 6px;
      overflow: hidden;
    }
    .stage img {
      image-rendering: pixelated;
      transform-origin: center bottom;
      filter: drop-shadow(0 1px 2px rgba(0,0,0,.45));
    }
    .frame-strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; margin-top: 10px; }
    .card { border: 1px solid #2c3440; border-radius: 6px; background: #11161d; padding: 6px; cursor: pointer; }
    .card.active { border-color: #6cb2ff; box-shadow: inset 0 0 0 1px #6cb2ff33; }
    .card img { width: 100%; height: 84px; object-fit: contain; image-rendering: pixelated; background: repeating-conic-gradient(#232a33 0% 25%, #1b2129 0% 50%) 50% / 10px 10px; border-radius: 4px; }
    .card .label { margin-top: 4px; color: #9fb2c9; font-size: 11px; }
    code { color: #8ecaff; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Sprite Animation Preview</h1>
    <div class="meta">
      Input: <code>${inputDir.replace(/</g, '&lt;')}</code><br/>
      Frames: <span id="frameCount"></span> | Base FPS: <span id="fpsValue"></span>
    </div>
    <div class="controls">
      <label>Playback <input id="playback" type="checkbox" checked /></label>
      <label>Speed <input id="speed" type="range" min="0.25" max="2.5" value="1" step="0.05" /> <span id="speedValue"></span>x</label>
      <label>Scale <input id="scale" type="range" min="0.5" max="4" value="2" step="0.1" /> <span id="scaleValue"></span>x</label>
      <label>Frame <input id="frameSlider" type="range" min="0" max="0" value="0" step="1" /> <span id="frameValue"></span></label>
    </div>

    <div class="preview-grid">
      <div class="panel">
        <h2>Animated Preview</h2>
        <div class="stage">
          <img id="mainImg" alt="frame" />
        </div>
      </div>
      <div class="panel">
        <h2>Frame Diagnostics</h2>
        <div id="diagnostics"></div>
      </div>
    </div>

    <div class="panel" style="margin-top:12px;">
      <h2>Filmstrip (click frame to inspect)</h2>
      <div id="strip" class="frame-strip"></div>
    </div>
  </div>

  <script>
    const data = ${payloadJson};
    const mainImg = document.getElementById('mainImg');
    const playback = document.getElementById('playback');
    const speed = document.getElementById('speed');
    const scale = document.getElementById('scale');
    const frameSlider = document.getElementById('frameSlider');
    const speedValue = document.getElementById('speedValue');
    const scaleValue = document.getElementById('scaleValue');
    const frameValue = document.getElementById('frameValue');
    const fpsValue = document.getElementById('fpsValue');
    const frameCount = document.getElementById('frameCount');
    const diagnostics = document.getElementById('diagnostics');
    const strip = document.getElementById('strip');

    frameCount.textContent = String(data.frameCount);
    fpsValue.textContent = String(data.fps);
    frameSlider.max = String(Math.max(0, data.frameCount - 1));

    const cards = [];
    data.frames.forEach((frame, i) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = '<img src="' + frame.dataUrl + '" alt="frame-'+i+'" /><div class="label">#' + i + ' ' + frame.fileName + '</div>';
      card.addEventListener('click', () => setFrame(i, false));
      strip.appendChild(card);
      cards.push(card);
    });

    let current = 0;
    let lastTime = performance.now();

    function updateDiagnostics(frame) {
      const bbox = frame.bbox
        ? '[' + frame.bbox.left + ',' + frame.bbox.top + '] -> [' + frame.bbox.right + ',' + frame.bbox.bottom + ']'
        : 'none';
      const center = frame.center
        ? '(' + frame.center.x.toFixed(2) + ', ' + frame.center.y.toFixed(2) + ')'
        : 'none';
      diagnostics.innerHTML =
        '<div>File: <code>' + frame.fileName + '</code></div>' +
        '<div>Size: ' + frame.width + 'x' + frame.height + '</div>' +
        '<div>BBox: ' + bbox + '</div>' +
        '<div>Center-of-mass: ' + center + '</div>';
    }

    function setFrame(i, syncSlider = true) {
      current = ((i % data.frameCount) + data.frameCount) % data.frameCount;
      const frame = data.frames[current];
      mainImg.src = frame.dataUrl;
      mainImg.style.transform = 'scale(' + Number(scale.value).toFixed(2) + ')';
      cards.forEach((c, idx) => c.classList.toggle('active', idx === current));
      frameValue.textContent = String(current);
      if (syncSlider) frameSlider.value = String(current);
      updateDiagnostics(frame);
    }

    frameSlider.addEventListener('input', () => setFrame(Number(frameSlider.value), false));
    speed.addEventListener('input', () => { speedValue.textContent = Number(speed.value).toFixed(2); });
    scale.addEventListener('input', () => {
      scaleValue.textContent = Number(scale.value).toFixed(2);
      mainImg.style.transform = 'scale(' + Number(scale.value).toFixed(2) + ')';
    });
    speedValue.textContent = Number(speed.value).toFixed(2);
    scaleValue.textContent = Number(scale.value).toFixed(2);

    function tick(now) {
      const frameDuration = 1000 / (data.fps * Number(speed.value));
      if (playback.checked && now - lastTime >= frameDuration) {
        setFrame(current + 1);
        lastTime = now;
      }
      requestAnimationFrame(tick);
    }

    setFrame(0);
    requestAnimationFrame(tick);
  </script>
</body>
</html>`;
}

async function run(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const framesDir = resolveFramesDir(options.inputDir);
  if (!fs.existsSync(framesDir)) throw new Error(`Input directory not found: ${framesDir}`);

  const frames = await readFrames(framesDir);
  const html = makeHtml(path.relative(ROOT, framesDir).replace(/\\/g, '/'), frames, options.fps);

  const server = createServer((req, res) => {
    if (!req.url || req.url === '/' || req.url.startsWith('/?')) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });

  server.listen(options.port, '127.0.0.1', () => {
    console.log(`Preview ready at http://127.0.0.1:${options.port}`);
    console.log(`Frames dir: ${path.relative(ROOT, framesDir)}`);
    console.log('Press Ctrl+C to stop.');
  });
}

run().catch((err) => {
  console.error('preview-animation failed:', err);
  process.exit(1);
});

