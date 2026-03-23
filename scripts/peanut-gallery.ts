import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const CUT_BASE = path.join(ROOT, 'fatmanSprites', 'cut', 'peanut-man');
const OUT_HTML = path.join(ROOT, 'peanut-gallery.html');
const THUMB_SIZE = 80;

async function main() {
  const seqDirs = fs.readdirSync(CUT_BASE)
    .filter(d => fs.existsSync(path.join(CUT_BASE, d, 'manifest.json')))
    .sort();

  let html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Peanut Man Sprite Gallery</title>
<style>
  body { background: #1a1a2e; color: #eee; font-family: monospace; margin: 16px; }
  h1 { color: #ffcc00; }
  .seq { border: 1px solid #333; padding: 8px; margin: 8px 0; border-radius: 6px; }
  .seq.selected { border-color: #4f4; background: #1a3a1a; }
  .seq-header { display: flex; align-items: center; gap: 12px; cursor: pointer; }
  .seq-header:hover { background: #252545; }
  .filmstrip { display: flex; gap: 4px; flex-wrap: wrap; padding: 4px 0; }
  .filmstrip img { height: ${THUMB_SIZE}px; border: 1px solid #444; border-radius: 3px; background: #2a2a3a; }
  .controls { position: sticky; top: 0; background: #1a1a2e; padding: 8px; z-index: 10; border-bottom: 2px solid #333; }
  .tag-btn { padding: 4px 8px; margin: 2px; border: 1px solid #555; background: #333; color: #eee; cursor: pointer; border-radius: 3px; font-size: 12px; }
  .tag-btn.active { background: #4a4; border-color: #6f6; }
  .tag-btn.reject { background: #a44; border-color: #f66; }
  label { font-size: 13px; margin-right: 8px; }
  .count { color: #888; font-size: 12px; }
  #export-btn { padding: 8px 16px; background: #ffcc00; color: #000; border: none; cursor: pointer; font-weight: bold; border-radius: 4px; }
  .tag-row { margin-top: 4px; }
</style></head><body>
<h1>Peanut Man Battle - Sprite Evaluation Gallery</h1>
<div class="controls">
  <p>Click tags to classify each sequence. Use "REJECT" for wrong character designs.</p>
  <button id="export-btn" onclick="exportMapping()">Export Classification JSON</button>
  <span id="stats" class="count"></span>
</div>
<div id="gallery">`;

  const tags = ['idle', 'walk', 'shoot', 'jump', 'stomp', 'hurt', 'death', 'REJECT'];

  for (const dir of seqDirs) {
    const manifest = JSON.parse(fs.readFileSync(path.join(CUT_BASE, dir, 'manifest.json'), 'utf8'));
    const framesDir = path.join(CUT_BASE, dir, 'frames');
    const frameFiles = fs.readdirSync(framesDir)
      .filter(f => f.endsWith('.png'))
      .sort();

    const frameDataUrls: string[] = [];
    for (const f of frameFiles) {
      const buf = await sharp(path.join(framesDir, f))
        .resize({ height: THUMB_SIZE, withoutEnlargement: false })
        .png()
        .toBuffer();
      frameDataUrls.push(`data:image/png;base64,${buf.toString('base64')}`);
    }

    html += `\n<div class="seq" id="seq-${dir}" data-name="${dir}">
  <div class="seq-header" onclick="toggleSelect('${dir}')">
    <strong>${dir}</strong>
    <span class="count">${manifest.frameCount} frames</span>
    <div class="tag-row">`;

    for (const tag of tags) {
      const cls = tag === 'REJECT' ? 'tag-btn reject-btn' : 'tag-btn';
      html += `<button class="${cls}" data-tag="${tag}" data-seq="${dir}" onclick="event.stopPropagation();toggleTag(this,'${dir}','${tag}')">${tag}</button>`;
    }

    html += `</div>
  </div>
  <div class="filmstrip">`;

    for (let i = 0; i < frameDataUrls.length; i++) {
      html += `<img src="${frameDataUrls[i]}" title="frame_${String(i).padStart(2, '0')}">`;
    }

    html += `</div></div>`;
  }

  html += `</div>
<script>
const classification = {};

function toggleTag(btn, seq, tag) {
  if (!classification[seq]) classification[seq] = [];
  const idx = classification[seq].indexOf(tag);
  if (idx >= 0) {
    classification[seq].splice(idx, 1);
    btn.classList.remove('active');
    if (tag === 'REJECT') btn.classList.remove('reject');
  } else {
    if (tag === 'REJECT') {
      classification[seq] = ['REJECT'];
      document.querySelectorAll('[data-seq="'+seq+'"]').forEach(b => {
        b.classList.remove('active');
        b.classList.remove('reject');
      });
      btn.classList.add('reject');
    } else {
      classification[seq] = classification[seq].filter(t => t !== 'REJECT');
      document.querySelectorAll('[data-seq="'+seq+'"][data-tag="REJECT"]').forEach(b => {
        b.classList.remove('reject');
      });
      classification[seq].push(tag);
      btn.classList.add('active');
    }
  }
  updateStats();
}

function toggleSelect(seq) {
  document.getElementById('seq-' + seq).classList.toggle('selected');
}

function updateStats() {
  const total = Object.keys(classification).length;
  const rejected = Object.values(classification).filter(t => t.includes('REJECT')).length;
  const classified = Object.values(classification).filter(t => t.length > 0 && !t.includes('REJECT')).length;
  document.getElementById('stats').textContent = 
    ' Classified: ' + classified + ' | Rejected: ' + rejected + ' | Remaining: ' + (${seqDirs.length} - total);
}

function exportMapping() {
  const json = JSON.stringify(classification, null, 2);
  const blob = new Blob([json], {type: 'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'peanut-man-classification.json';
  a.click();
  console.log(json);
}

updateStats();
</script></body></html>`;

  fs.writeFileSync(OUT_HTML, html, 'utf8');
  console.log(`Gallery written to ${OUT_HTML}`);
  console.log(`${seqDirs.length} sequences, ${seqDirs.reduce((sum, d) => {
    const m = JSON.parse(fs.readFileSync(path.join(CUT_BASE, d, 'manifest.json'), 'utf8'));
    return sum + m.frameCount;
  }, 0)} total frames`);
}

main().catch(console.error);
