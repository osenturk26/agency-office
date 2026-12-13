#!/usr/bin/env node
// Ofis için küçük statik sunucu.
// İleride: ~/.ajans/son.jsonl dosyasını izleyip SSE ile yayınlayacak.
// Şu an sahne kendi sahte senaryosuyla çalışıyor, sunucu yalnızca dosya servis ediyor
// (ES modülleri file:// üzerinden CORS'a takıldığı için gerekli).

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream, existsSync, watch } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT) || 4717;
const OLAY_DOSYA = process.env.AJANS_OLAY || join(process.env.HOME || '', '.ajans', 'son.jsonl');

const TIP = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
};

const sseIstemciler = new Set();

const sunucu = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // ── canlı olay akışı ──
  if (url.pathname === '/olaylar') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive',
    });
    res.write(': bagli\n\n');
    sseIstemciler.add(res);
    req.on('close', () => sseIstemciler.delete(res));
    return;
  }

  // ── statik dosya ──
  let yol = normalize(url.pathname === '/' ? '/index.html' : url.pathname);
  if (yol.includes('..')) { res.writeHead(403).end('yasak'); return; }
  const tam = join(KOK, yol);
  if (!existsSync(tam)) { res.writeHead(404).end('bulunamadı: ' + yol); return; }
  const s = await stat(tam);
  if (s.isDirectory()) { res.writeHead(403).end('dizin'); return; }
  res.writeHead(200, { 'Content-Type': TIP[extname(tam)] || 'application/octet-stream' });
  createReadStream(tam).pipe(res);
});

/** Olay dosyasını izle, yeni satırları SSE ile yayınla. */
function olaylariIzle() {
  if (!existsSync(OLAY_DOSYA)) {
    console.log(`  olay dosyası yok (${OLAY_DOSYA}) — sahne sahte senaryoyla çalışacak`);
    return;
  }
  let okunan = 0;
  const oku = async () => {
    try {
      const metin = await readFile(OLAY_DOSYA, 'utf8');
      const yeni = metin.slice(okunan);
      okunan = metin.length;
      for (const satir of yeni.split('\n')) {
        if (!satir.trim()) continue;
        for (const c of sseIstemciler) c.write(`data: ${satir}\n\n`);
      }
    } catch { /* dosya döndürülmüş olabilir */ }
  };
  oku();
  watch(OLAY_DOSYA, { persistent: false }, oku);
  console.log(`  olay dosyası izleniyor: ${OLAY_DOSYA}`);
}

sunucu.listen(PORT, () => {
  console.log(`\n  Ajans Ofisi → http://localhost:${PORT}`);
  olaylariIzle();
});
