#!/usr/bin/env node
// A small static server for the office, plus the live event stream.
// It watches ~/.agency/latest.jsonl and publishes each line over SSE at /events.
// The static serving is required too: ES modules hit CORS over file://.

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream, existsSync, watch } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT) || 4717;
const EVENT_FILE = process.env.AGENCY_EVENTS
  || join(process.env.HOME || '', '.agency', 'latest.jsonl');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
};

const sseClients = new Set();
const lines = [];   // this session's events; replayed to a client that connects late

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // ── live event stream ──
  if (url.pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive',
    });
    res.write(': connected\n\n');
    // A client that connects mid-run should not start blind: replay what has happened.
    for (const line of lines) res.write(`data: ${line}\n\n`);
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  // ── static file ──
  let rel = normalize(url.pathname === '/' ? '/index.html' : url.pathname);
  if (rel.includes('..')) { res.writeHead(403).end('forbidden'); return; }
  const full = join(ROOT, rel);
  if (!existsSync(full)) { res.writeHead(404).end('not found: ' + rel); return; }
  const s = await stat(full);
  if (s.isDirectory()) { res.writeHead(403).end('directory'); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(full)] || 'application/octet-stream' });
  createReadStream(full).pipe(res);
});

/** Watches the event file and publishes new lines over SSE.
 *  It has to survive three situations:
 *   - the file does not exist yet (before the first `/agency` run) → poll until it does
 *   - the file was truncated (`session_started` rewrites latest.jsonl) → read from the top
 *   - fs.watch missed an event (happens on macOS) → a safety poll
 */
function watchEvents() {
  let read = 0;
  let watching = false;

  const publish = (line) => {
    lines.push(line);
    if (lines.length > 2000) lines.shift();
    for (const c of sseClients) c.write(`data: ${line}\n\n`);
  };

  const readNew = async () => {
    let text;
    try { text = await readFile(EVENT_FILE, 'utf8'); } catch { return; }
    if (text.length < read) { read = 0; lines.length = 0; }   // file was truncated
    if (text.length === read) return;
    const fresh = text.slice(read);
    read = text.length;
    for (const line of fresh.split('\n')) {
      if (line.trim()) publish(line.trim());
    }
  };

  const startWatching = () => {
    if (watching) return;
    watching = true;
    try { watch(EVENT_FILE, { persistent: false }, readNew); } catch { watching = false; }
    console.log(`  watching the event file: ${EVENT_FILE}`);
  };

  if (existsSync(EVENT_FILE)) { readNew().then(startWatching); }
  else console.log(`  no event file (${EVENT_FILE}) — the scene opens with the sample scenario`);

  // Safety poll: catches the file being created later, and makes up for a missed watch event.
  const timer = setInterval(() => {
    if (!existsSync(EVENT_FILE)) return;
    startWatching();
    readNew();
  }, 1500);
  timer.unref();
}

server.listen(PORT, () => {
  console.log(`\n  Agency Office → http://localhost:${PORT}`);
  watchEvents();
});
