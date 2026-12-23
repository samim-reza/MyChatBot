/**
 * The chat API as a plain Node server. The site itself is static files.
 *
 * `npm run build` bundles this into a single `dist/startup.js`.
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import {
  type IncomingMessage,
  type ServerResponse,
  createServer,
} from 'node:http';
import path from 'node:path';
import { Readable } from 'node:stream';

import { createChatHandler } from './chat/handler';

declare const PhusionPassenger:
  { configure(options: { autoInstall: boolean }): void } | undefined;

const CHAT_PATH = /\/api\/chat\/stream\/?$/;
const MAX_BODY_BYTES = 512 * 1024;

/** `process.loadEnvFile` would do this, but the host may run an older Node 20. */
function loadEnvFile(file: string) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i.exec(line);
    if (match)
      process.env[match[1]] ??= match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

// On the host everything sits next to `startup.js`. In the repo, settings and
// the profile are in `backend/`, which is where npm runs this from.
const folders = [__dirname, process.cwd()];
for (const folder of folders) {
  loadEnvFile(path.join(folder, '.env.local'));
  loadEnvFile(path.join(folder, '.env'));
}
process.env.CHAT_PROFILE_PATH ||=
  folders
    .map((folder) => path.join(folder, 'profile.json'))
    .find((file) => existsSync(file)) ?? path.join(__dirname, 'profile.json');

function logError(error: unknown) {
  const detail = error instanceof Error ? error.stack : String(error);
  try {
    appendFileSync(
      path.join(__dirname, 'stderr.log'),
      `${new Date().toISOString()} ${detail}\n`,
    );
  } catch {
    console.error(detail);
  }
}

const NOT_FOUND = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Page not found - Samim Reza</title>
<style>
  body { background: #0d0f12; color: #e8eaed; display: grid; font: 16px/1.6 system-ui, sans-serif; margin: 0; min-height: 100vh; place-content: center; text-align: center }
  a { color: #f5a524 }
</style>
<h1>Page not found</h1>
<p>This page does not exist or has moved. <a href="/">Go to the home page</a>.</p>
</html>`;

async function readBody(req: IncomingMessage): Promise<Buffer | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const handleChat = createChatHandler({ logError });

async function handle(req: IncomingMessage, res: ServerResponse) {
  const pathname = (req.url || '/').split('?')[0];
  if (!CHAT_PATH.test(pathname)) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(NOT_FOUND);
    return;
  }

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const body = hasBody ? await readBody(req) : undefined;
  if (body === null) {
    res.writeHead(413, {
      'Content-Type': 'application/json',
      Connection: 'close',
    });
    res.end(JSON.stringify({ error: 'That message is too long.' }));
    return;
  }

  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value)
      headers.set(name, Array.isArray(value) ? value.join(',') : value);
  }

  const abort = new AbortController();
  res.on('close', () => abort.abort());

  const response = await handleChat(
    new Request(`http://localhost${pathname}`, {
      method: req.method,
      headers,
      body: body?.length ? new Uint8Array(body) : undefined,
      signal: abort.signal,
    }),
  );

  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (!response.body) {
    res.end();
    return;
  }
  Readable.fromWeb(response.body as Parameters<typeof Readable.fromWeb>[0])
    .on('error', (error) => {
      if (!abort.signal.aborted) logError(error);
      res.end();
    })
    .pipe(res);
}

const server = createServer((req, res) => {
  handle(req, res).catch((error) => {
    logError(error);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
    }
    res.end(JSON.stringify({ error: 'Something went wrong.' }));
  });
});

process.on('uncaughtException', logError);
process.on('unhandledRejection', logError);

if (typeof PhusionPassenger !== 'undefined') {
  PhusionPassenger.configure({ autoInstall: false });
  server.listen('passenger');
} else {
  // cPanel can pass a socket path in PORT instead of a number.
  const port = process.env.PORT || '4000';
  server.listen(Number.isNaN(Number(port)) ? port : Number(port), () => {
    console.log(`Chat API listening on ${port}`);
  });
}
