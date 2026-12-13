#!/usr/bin/env node
// Ofis için küçük statik sunucu + canlı olay akışı.
// ~/.ajans/son.jsonl izlenir, her satır SSE ile /olaylar üzerinden yayınlanır.
// Statik servis de gerekli: ES modülleri file:// üzerinden CORS'a takılıyor.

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
const satirlar = [];   // bu oturumun olayları; geç bağlanan istemciye tekrar oynatılır

const sunucu = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // ── canlı olay akışı ──
  if (url.pathname === '/olaylar') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive',
    });
    res.write(': bagli\n\n');
    // Geç bağlanan istemci yarı yolda kalmasın: o ana kadarki satırlar tekrar oynatılır.
    for (const satir of satirlar) res.write(`data: ${satir}\n\n`);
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

/** Olay dosyasını izler ve yeni satırları SSE ile yayınlar.
 *  Üç duruma dayanıklı olmak zorunda:
 *   - dosya henüz yok (ilk `/ajans` koşusundan önce) → oluşana kadar yoklar
 *   - dosya sıfırlandı (`oturum_basladi` son.jsonl'i baştan yazar) → baştan okur
 *   - fs.watch olayı kaçırdı (macOS'ta olur) → yedek yoklama
 */
function olaylariIzle() {
  let okunan = 0;
  let izleniyor = false;

  const yayinla = (satir) => {
    satirlar.push(satir);
    if (satirlar.length > 2000) satirlar.shift();
    for (const c of sseIstemciler) c.write(`data: ${satir}\n\n`);
  };

  const oku = async () => {
    let metin;
    try { metin = await readFile(OLAY_DOSYA, 'utf8'); } catch { return; }
    if (metin.length < okunan) { okunan = 0; satirlar.length = 0; }  // dosya sıfırlandı
    if (metin.length === okunan) return;
    const yeni = metin.slice(okunan);
    okunan = metin.length;
    for (const satir of yeni.split('\n')) {
      if (satir.trim()) yayinla(satir.trim());
    }
  };

  const izlemeyiBasla = () => {
    if (izleniyor) return;
    izleniyor = true;
    try { watch(OLAY_DOSYA, { persistent: false }, oku); } catch { izleniyor = false; }
    console.log(`  olay dosyası izleniyor: ${OLAY_DOSYA}`);
  };

  if (existsSync(OLAY_DOSYA)) { oku().then(izlemeyiBasla); }
  else console.log(`  olay dosyası yok (${OLAY_DOSYA}) — sahne sahte senaryoyla açılır`);

  // Yedek yoklama: dosya sonradan oluşursa yakalar, kaçan watch olayını telafi eder.
  const zamanlayici = setInterval(() => {
    if (!existsSync(OLAY_DOSYA)) return;
    izlemeyiBasla();
    oku();
  }, 1500);
  zamanlayici.unref();
}

sunucu.listen(PORT, () => {
  console.log(`\n  Ajans Ofisi → http://localhost:${PORT}`);
  olaylariIzle();
});
