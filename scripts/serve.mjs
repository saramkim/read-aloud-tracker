import { files } from './site.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.bin': 'application/octet-stream',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
};
const root = new URL('../site/', import.meta.url);

// Serve only demo assets. Never accept an upload or expose the checkout.
export function serve(port = 0) {
  return new Promise((resolve, reject) => {
    const server = createServer(async (req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
      if (req.url === '/demo/') return res.writeHead(302, { location: '/' }).end();
      if (!req.url?.startsWith('/') || req.url.startsWith('//')) return res.writeHead(400).end();
      const file = req.url.split('?')[0].slice(1) || 'index.html';
      if (!files.includes(file)) return res.writeHead(404).end();
      try {
        const bytes = await readFile(new URL(file, root));
        res.writeHead(200, {
          'Content-Type': mime[extname(file)] || 'text/plain; charset=utf-8',
          'Content-Length': bytes.length,
          'Cache-Control': 'no-cache',
          'Content-Security-Policy':
            "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'no-referrer',
          'Permissions-Policy': 'microphone=(self), camera=(), geolocation=()',
        });
        res.end(req.method === 'HEAD' ? undefined : bytes);
      } catch {
        res.writeHead(404).end();
      }
    });
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = await serve(Number(process.argv[2] ?? 4178));
  console.log('Read Aloud Tracker · http://127.0.0.1:' + server.address().port + '/');
}
