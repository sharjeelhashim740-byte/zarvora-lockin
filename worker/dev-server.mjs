// Run the Lockin Worker in Node on this computer (for browser tests and local trials), with a local
// SQLite file standing in for D1 and the built site served from STATIC_DIR.
//   PORT=4174 STATIC_DIR=dist DEV_LOGIN=1 node worker/dev-server.mjs
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import { createApp } from './app.js';
import { createD1 } from './d1-shim.mjs';
import { pickProvider } from './index.js';
import { createAiService } from './ai.js';
import { createFakeAiClient } from './ai-fake.mjs';
import { createFakeTtsAi } from './tts-fake.mjs';
import { createTts } from './tts.js';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

// Mimics Workers static assets: index.html for folders, a redirect when the trailing slash is missing.
export function staticAssets(dir) {
  const root = resolve(dir);
  return {
    async fetch(request) {
      const url = new URL(request.url);
      let decoded;
      try {
        decoded = decodeURIComponent(url.pathname);
      } catch {
        return new Response('Bad path', { status: 400 });
      }
      let file = resolve(join(root, normalize(decoded)));
      if (decoded.includes('\0') || (file !== root && !file.startsWith(root + sep)))
        return new Response('Not found', { status: 404 });
      let info = await stat(file).catch(() => null);
      if (info?.isDirectory()) {
        if (!url.pathname.endsWith('/'))
          return new Response(null, { status: 307, headers: { Location: url.pathname + '/' } });
        file = join(file, 'index.html');
        info = await stat(file).catch(() => null);
      }
      if (!info?.isFile()) return new Response('Not found', { status: 404 });
      const body = request.method === 'HEAD' ? null : Readable.toWeb(createReadStream(file));
      return new Response(body, {
        headers: {
          'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-cache',
        },
      });
    },
  };
}

const env = { ...process.env };
const db = createD1(env.DB_PATH || ':memory:');
const app = createApp({
  db,
  env,
  assets: staticAssets(env.STATIC_DIR || 'site-dist'),
  paymentProvider: pickProvider(env),
  // AI_FAKE=1 gives canned answers locally; otherwise the real helper runs if ANTHROPIC_API_KEY is set.
  ai: createAiService({ env, client: env.AI_FAKE === '1' ? createFakeAiClient() : null }),
  // TTS_FAKE=1 serves a short tone so the studio voice can be tried locally without Workers AI.
  tts: env.TTS_FAKE === '1' ? createTts({ ai: createFakeTtsAi() }) : null,
});
const port = Number(env.PORT || 8787);

createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const request = new Request(`http://${req.headers.host}${req.url}`, {
    method: req.method,
    headers: Object.entries(req.headers).flatMap(([key, value]) =>
      Array.isArray(value) ? value.map((v) => [key, v]) : [[key, value]],
    ),
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await app.handle(request);
  const headers = {};
  response.headers.forEach((value, key) => {
    if (key !== 'set-cookie') headers[key] = value;
  });
  const cookies = response.headers.getSetCookie();
  if (cookies.length) headers['set-cookie'] = cookies;
  res.writeHead(response.status, headers);
  if (response.body) Readable.fromWeb(response.body).pipe(res);
  else res.end();
}).listen(port, '127.0.0.1', () => console.log(`Zarvora Lockin (Worker, local) on http://127.0.0.1:${port}`));
