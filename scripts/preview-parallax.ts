import * as fs from 'fs';
import * as path from 'path';
import { createServer } from 'http';

const ROOT = path.resolve(import.meta.dirname, '..');
const BG_DIR = path.join(ROOT, 'public', 'assets', 'backgrounds');
const TILE_DIR = path.join(ROOT, 'public', 'assets', 'tiles');

interface CliOptions {
  port: number;
}

function parseArgs(argv: string[]): CliOptions {
  let port = 3400;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--port' && argv[i + 1]) { port = Number(argv[i + 1]); i++; }
  }
  return { port };
}

function toDataUrl(filePath: string, mime = 'image/png'): string {
  if (!fs.existsSync(filePath)) return '';
  const buf = fs.readFileSync(filePath);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

function buildHtml(): string {
  const alleys: Array<{ n: number; far: string; mid: string; near: string }> = [];
  for (let n = 1; n <= 5; n++) {
    alleys.push({
      n,
      far: toDataUrl(path.join(BG_DIR, `alley-${n}-far.png`)),
      mid: toDataUrl(path.join(BG_DIR, `alley-${n}-mid.png`)),
      near: toDataUrl(path.join(BG_DIR, `alley-${n}-near.png`)),
    });
  }

  const streetTile = toDataUrl(path.join(TILE_DIR, 'street-tile.png'));

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Parallax Layer Preview</title>
  <style>
    :root { color-scheme: dark; }
    body { margin:0; font:13px ui-monospace,Menlo,Consolas,monospace; background:#0a0c10; color:#e0e4ea; }
    .wrap { padding:16px; max-width:1600px; margin:0 auto; }
    h1 { font-size:20px; margin:0 0 6px; }
    .nav { display:flex; gap:8px; margin:12px 0; flex-wrap:wrap; }
    .nav button { padding:6px 14px; border:1px solid #333; border-radius:6px; background:#181d23; color:#c0c8d4; cursor:pointer; font:inherit; }
    .nav button.active { border-color:#6cb2ff; background:#1a2a44; color:#fff; }
    .section { display:none; }
    .section.active { display:block; }
    .panel { background:#12161c; border:1px solid #252b35; border-radius:8px; padding:12px; margin-bottom:14px; }
    .panel h2 { margin:0 0 8px; font-size:15px; color:#a0b4cc; }
    .layer-row { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; }
    .layer-cell { text-align:center; }
    .layer-cell h3 { margin:0 0 4px; font-size:12px; color:#8a9ab0; }
    .layer-cell img { width:100%; max-height:240px; object-fit:contain; border-radius:4px; background:repeating-conic-gradient(#1a1f26 0% 25%,#0f1318 0% 50%) 50%/12px 12px; }
    .composite-stage { position:relative; width:100%; height:350px; overflow:hidden; border-radius:6px; background:#0a0c10; }
    .composite-stage img { position:absolute; top:0; left:0; width:100%; height:100%; object-fit:cover; }
    .composite-stage .far-layer { z-index:1; }
    .composite-stage .mid-layer { z-index:2; mix-blend-mode:multiply; opacity:0.35; }
    .composite-stage .near-layer { z-index:3; mix-blend-mode:screen; opacity:0.25; }
    .scroll-sim { position:relative; width:100%; height:350px; overflow:hidden; border-radius:6px; background:#0a0c10; }
    .scroll-sim img { position:absolute; top:0; height:100%; object-fit:cover; will-change:transform; }
    .scroll-sim .far-layer { z-index:1; }
    .scroll-sim .mid-layer { z-index:2; mix-blend-mode:multiply; opacity:0.35; }
    .scroll-sim .near-layer { z-index:3; mix-blend-mode:screen; opacity:0.25; }
    .controls { display:flex; gap:14px; align-items:center; margin:10px 0; flex-wrap:wrap; }
    .controls label { display:inline-flex; align-items:center; gap:6px; }
    .controls input[type="range"] { width:280px; }
    .tile-preview { display:flex; gap:0; background:repeating-conic-gradient(#1a1f26 0% 25%,#0f1318 0% 50%) 50%/12px 12px; border-radius:6px; overflow:hidden; min-height:120px; align-items:flex-end; }
    .tile-preview img { height:128px; image-rendering:auto; }
    .tile-dark { background:#111; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Parallax Layer Preview -- Stage Designer</h1>
    <div class="nav" id="nav"></div>
    <div id="sections"></div>
  </div>

  <script>
    const alleys = ${JSON.stringify(alleys)};
    const streetTile = ${JSON.stringify(streetTile)};

    const nav = document.getElementById('nav');
    const sections = document.getElementById('sections');

    function createAlleySection(alley) {
      const sec = document.createElement('div');
      sec.className = 'section';
      sec.id = 'section-alley-' + alley.n;

      sec.innerHTML = \`
        <div class="panel">
          <h2>Alley \${alley.n} -- Individual Layers</h2>
          <div class="layer-row">
            <div class="layer-cell"><h3>FAR (blur + blue tint + desaturated)</h3><img src="\${alley.far}" /></div>
            <div class="layer-cell"><h3>MID (original)</h3><img src="\${alley.mid}" /></div>
            <div class="layer-cell"><h3>NEAR (dark edge extraction)</h3><img src="\${alley.near}" /></div>
          </div>
        </div>

        <div class="panel">
          <h2>Alley \${alley.n} -- Composited (game blend modes)</h2>
          <div class="composite-stage">
            <img class="far-layer" src="\${alley.far}" />
            <img class="mid-layer" src="\${alley.mid}" />
            <img class="near-layer" src="\${alley.near}" />
          </div>
        </div>

        <div class="panel">
          <h2>Alley \${alley.n} -- Scroll Simulation</h2>
          <div class="controls">
            <label>Scroll offset <input type="range" min="0" max="500" value="0" step="1" class="scroll-slider" data-n="\${alley.n}" /> <span class="scroll-val">0</span>px</label>
            <label><input type="checkbox" class="auto-scroll" data-n="\${alley.n}" /> Auto-scroll</label>
          </div>
          <div class="scroll-sim" id="sim-\${alley.n}">
            <img class="far-layer" src="\${alley.far}" style="width:200%;" />
            <img class="mid-layer" src="\${alley.mid}" style="width:200%;" />
            <img class="near-layer" src="\${alley.near}" style="width:200%;" />
          </div>
        </div>
      \`;

      sections.appendChild(sec);

      const slider = sec.querySelector('.scroll-slider');
      const valSpan = sec.querySelector('.scroll-val');
      const autoCheck = sec.querySelector('.auto-scroll');
      const sim = sec.querySelector('#sim-' + alley.n);
      const layers = sim.querySelectorAll('img');
      const factors = [0.1, 0.3, 0.6];

      function updateScroll(offset) {
        layers.forEach((img, i) => {
          img.style.transform = 'translateX(' + (-offset * factors[i]) + 'px)';
        });
        valSpan.textContent = String(Math.round(offset));
      }

      slider.addEventListener('input', () => updateScroll(Number(slider.value)));

      let autoFrame = 0;
      function autoTick() {
        if (!autoCheck.checked) return;
        autoFrame = (autoFrame + 1.5) % 500;
        slider.value = String(Math.round(autoFrame));
        updateScroll(autoFrame);
        requestAnimationFrame(autoTick);
      }
      autoCheck.addEventListener('change', () => { if (autoCheck.checked) { autoFrame = Number(slider.value); autoTick(); } });
    }

    function createStreetTileSection() {
      const sec = document.createElement('div');
      sec.className = 'section';
      sec.id = 'section-streettile';
      sec.innerHTML = \`
        <div class="panel">
          <h2>StreetTile -- Transparency Check (checker background)</h2>
          <div class="tile-preview">
            <img src="\${streetTile}" />
            <img src="\${streetTile}" />
            <img src="\${streetTile}" />
          </div>
        </div>
        <div class="panel">
          <h2>StreetTile -- On Dark Background</h2>
          <div class="tile-preview tile-dark">
            <img src="\${streetTile}" />
            <img src="\${streetTile}" />
            <img src="\${streetTile}" />
          </div>
        </div>
      \`;
      sections.appendChild(sec);
    }

    alleys.forEach(a => {
      const btn = document.createElement('button');
      btn.textContent = 'Alley ' + a.n;
      btn.dataset.target = 'section-alley-' + a.n;
      nav.appendChild(btn);
      createAlleySection(a);
    });

    const tileBtn = document.createElement('button');
    tileBtn.textContent = 'StreetTile';
    tileBtn.dataset.target = 'section-streettile';
    nav.appendChild(tileBtn);
    createStreetTileSection();

    nav.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON') return;
      nav.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      sections.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
      e.target.classList.add('active');
      const sec = document.getElementById(e.target.dataset.target);
      if (sec) sec.classList.add('active');
    });

    if (nav.children.length > 0) {
      nav.children[0].click();
    }
  </script>
</body>
</html>`;
}

async function run(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const html = buildHtml();

  const server = createServer((req, res) => {
    if (!req.url || req.url === '/' || req.url.startsWith('/?')) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(html);
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });

  server.listen(opts.port, '127.0.0.1', () => {
    console.log(`Parallax preview ready at http://127.0.0.1:${opts.port}`);
    console.log('Press Ctrl+C to stop.');
  });
}

run().catch((err) => {
  console.error('preview-parallax failed:', err);
  process.exit(1);
});
