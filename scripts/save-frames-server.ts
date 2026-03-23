import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PORT = 3457;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  if (req.method === 'POST' && req.url === '/save-frames') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const { outDir, frames } = JSON.parse(body) as {
          outDir: string;
          frames: Array<{ index: number; base64: string }>;
        };

        const absDir = path.isAbsolute(outDir) ? outDir : path.join(ROOT, outDir);
        fs.mkdirSync(absDir, { recursive: true });

        for (const frame of frames) {
          const fname = `frame_${String(frame.index).padStart(2, '0')}.png`;
          fs.writeFileSync(path.join(absDir, fname), Buffer.from(frame.base64, 'base64'));
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ saved: frames.length, dir: absDir }));
      } catch (err: any) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Frame save server listening on http://127.0.0.1:${PORT}`);
});
