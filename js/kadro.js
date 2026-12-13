// Kadro ve senaryo verisi — ofis sahnesinin beslendiği yer.
// Gerçekte bu veri ~/.ajans/son.jsonl olay akışından gelecek.

export const DEPTS = {
  istihbarat: { ad: 'İstihbarat', renk: 0x4FC3F7, gomlek: 0x3d6b86, zone: [1.0, 1.0, 6.4, 5.2] },
  teknik:     { ad: 'Teknik',     renk: 0x4DB6AC, gomlek: 0x3a6b66, zone: [8.0, 1.0, 13.4, 5.2] },
  strateji:   { ad: 'Strateji',   renk: 0xBA68C8, gomlek: 0x6b4a73, zone: [1.0, 6.3, 6.4, 10.3] },
  marka:      { ad: 'Marka/Ürün', renk: 0xFFB74D, gomlek: 0x8a6433, zone: [1.0, 10.9, 6.4, 14.9] },
  buyume:     { ad: 'Büyüme',     renk: 0x81C784, gomlek: 0x4d6b50, zone: [7.6, 10.9, 13.4, 14.9] },
  denetim:    { ad: 'Denetim',    renk: 0xE57373, gomlek: 0x7d4444, zone: [15.2, 6.3, 19.2, 9.9] },
};

export const ODA      = { x: 20, z: 16.4, h: 3.2 };
export const PATRON_Z = [15.2, 1.0, 19.2, 5.2];
export const TOPLANTI = [7.6, 6.4, 13.2, 10.2];
export const MOLA     = [14.4, 10.4, 19.5, 15.9];   // mola odası
export const KAPI     = { x: 0.3, z: 7.6 };   // kapı boşluğunun tam içi
export const KAHVE    = { x: 14.9, z: 15.3 };

const a = (id, dept, model, tur, gorev) => ({ id, dept, model, tur, gorev });

export const AJANLAR = [
  // ── Tur 1 · keşif ────────────────────────────────────────────────
  a('pazar-analisti',            'istihbarat', 'sonnet', 1, 'TAM/SAM/SOM hesaplanıyor'),
  a('rakip-avcisi',              'istihbarat', 'sonnet', 1, 'rakip kartları çıkarılıyor'),
  a('musteri-sesi',              'istihbarat', 'sonnet', 1, 'Reddit + G2 yorumları taranıyor'),
  a('pazar-secici',              'istihbarat', 'sonnet', 1, 'ülke skor tablosu kuruluyor'),
  a('trend-avcisi',              'istihbarat', 'haiku',  1, 'arama hacmi eğrisi çekiliyor'),
  a('marka-mimari',              'marka',      'sonnet', 1, 'domain müsaitliği sorgulanıyor'),
  a('is-modeli',                 'strateji',   'sonnet', 1, 'fiyat paketleri kuruluyor'),
  // ── Tur 1 · sentez ───────────────────────────────────────────────
  a('firsat-avcisi',             'istihbarat', 'opus',   1.5, 'FIRSAT-MATRISI.md yazılıyor'),
  a('musteri-paneli',            'istihbarat', 'sonnet', 1.5, '100 sentetik müşteri · SSR skorlaması'),
  // ── Tur 2 · blueprint ────────────────────────────────────────────
  a('meta-reklam-arsivi',        'istihbarat', 'sonnet', 2, 'Meta Ads Library · aktif reklamlar'),
  a('rakip-reklam-casusu',       'istihbarat', 'haiku',  2, 'Google Transparency taranıyor'),
  a('regulasyon-analisti',       'istihbarat', 'sonnet', 2, 'KVKK + GDPR kontrol ediliyor'),
  a('konumlandirma-stratejisti', 'strateji',   'opus',   2, 'mesaj mimarisi kuruluyor'),
  a('finans-modelcisi',          'strateji',   'sonnet', 2, '24 aylık nakit projeksiyonu'),
  a('premortem-analisti',        'strateji',   'opus',   2, '10 batış senaryosu yazılıyor'),
  a('moat-analisti',             'strateji',   'sonnet', 2, 'kopyalanma süresi ölçülüyor'),
  a('urun-mimari',               'marka',      'sonnet', 2, 'MVP kapsamı · RICE sıralaması'),
  a('ux-mimari',                 'marka',      'sonnet', 2, 'ekran listesi çıkarılıyor'),
  a('tasarim-yonu',              'marka',      'sonnet', 2, 'görsel dil referansları'),
  a('teknik-mimar',              'teknik',     'opus',   2, 'stack kararı gerekçelendiriliyor'),
  a('altyapi-mimari',            'teknik',     'sonnet', 2, 'aylık maliyet tablosu'),
  a('repo-avcisi',               'teknik',     'haiku',  2, 'GitHub kütüphaneleri taranıyor'),
  a('entegrasyon-arastirmacisi', 'teknik',     'sonnet', 2, 'Iyzico / Stripe / Paddle'),
  a('guvenlik-mimari',           'teknik',     'sonnet', 2, 'tehdit modeli çıkarılıyor'),
  a('devops-planci',             'teknik',     'sonnet', 2, 'CI/CD + ortamlar planlanıyor'),
  // ── Tur 3 · lansman ──────────────────────────────────────────────
  a('kanal-stratejisti',         'buyume',     'sonnet', 3, 'kanal bütçesi dağıtılıyor'),
  a('seo-stratejisti',           'buyume',     'sonnet', 3, 'keyword cluster kuruluyor'),
  a('geo-stratejisti',           'buyume',     'sonnet', 3, 'AI arama görünürlüğü'),
  a('icerik-planci',             'buyume',     'sonnet', 3, '90 günlük içerik takvimi'),
  a('reklam-planci',             'buyume',     'sonnet', 3, 'kampanya mimarisi'),
  a('sosyal-medya-stratejisti',  'buyume',     'sonnet', 3, 'platform post şablonları'),
  a('lansman-planci',            'buyume',     'sonnet', 3, 'PH/HN günü planlanıyor'),
  a('satis-planci',              'buyume',     'sonnet', 3, 'funnel + demo akışı'),
  // ── Denetim ──────────────────────────────────────────────────────
  a('celiski-denetcisi',         'denetim',    'opus',   9, 'notlar arası tutarlılık'),
  a('kaynak-dogrulayici',        'denetim',    'script', 9, 'kaynak etiketleri denetleniyor'),   // ajan değil, deterministik script
];

export const SEFLER = [
  { id: 'şef · istihbarat', dept: 'istihbarat' },
  { id: 'şef · teknik',     dept: 'teknik' },
  { id: 'şef · strateji',   dept: 'strateji' },
  { id: 'şef · marka',      dept: 'marka' },
  { id: 'şef · büyüme',     dept: 'buyume' },
  { id: 'şef · denetim',    dept: 'denetim' },
];

export const DURUM = {
  GELMEDI: 'gelmedi', YURUYOR: 'yürüyor', CALISIYOR: 'çalışıyor',
  TOPLANTI: 'toplantıda', LANGIRT: 'langırtta', KONSOL: 'PlayStation',
  KAHVE: 'kahvede', SOHBET: 'sohbette', TELEFON: 'telefonda',
  MOLA: 'molada', HATA: 'hata', CIKTI: 'çıktı',
};

export const DURUM_RENK = {
  [DURUM.CALISIYOR]: 0x5BC98B, [DURUM.TOPLANTI]: 0x6AA9FF,
  [DURUM.LANGIRT]: 0xB388FF, [DURUM.KONSOL]: 0xB388FF, [DURUM.MOLA]: 0x8c94a8,
  [DURUM.KAHVE]: 0xC08457, [DURUM.SOHBET]: 0x7FCFC4, [DURUM.TELEFON]: 0x9FA8DA,
  [DURUM.HATA]: 0xE5635F,
  [DURUM.YURUYOR]: 0xC9A227, [DURUM.GELMEDI]: 0x3a4052, [DURUM.CIKTI]: 0x3a4052,
};

/** Molada sayılan durumlar. */
export const MOLADA = [DURUM.LANGIRT, DURUM.KONSOL, DURUM.KAHVE,
                       DURUM.SOHBET, DURUM.TELEFON, DURUM.MOLA];

// Masa boyutu modele göre — tasarım dokümanı §16
// Masa genişliği modele göre. `script` modelsiz çalışan kaynak-dogrulayici için:
// kadroda görünür ama bir model çalıştırmaz, en dar masada oturur.
export const MODEL_OLCU = { opus: 1.14, sonnet: 1.0, haiku: 0.88, script: 0.88 };

/** Senaryo: gerçek olay akışının yerine geçen sahte zaman çizelgesi. */
export function senaryoKur(ofis) {
  const s = [];
  const at = (t, fn) => s.push({ t, fn });
  const ids = (tur) => AJANLAR.filter(x => x.tur === tur).map(x => x.id);

  const gonder = (liste, t0, toplanti) => liste.forEach((id, i) =>
    at(t0 + i * 1.0, () => ofis.ajanGir(id, toplanti)));   // dalga tek seferde dökülmesin
  const bitir = (liste, t0, hatalar = []) => liste.forEach((id, i) =>
    at(t0 + i * 0.6, () => hatalar.includes(i) ? ofis.ajanHata(id) : ofis.ajanBitir(id)));

  at(0.5,  () => ofis.faz('ofis açıldı · brief bekleniyor'));
  at(2.0,  () => ofis.faz('Tur 1 — Keşif · 7 ajan sahada'));
  const t1 = ids(1);
  gonder(t1, 2.4, true);
  bitir(t1, 17.0, [4]);

  at(22.0, () => ofis.faz('Tur 1 — Sentez · fırsat matrisi + müşteri paneli'));
  const s1 = ids(1.5);
  gonder(s1, 22.4, false);
  bitir(s1, 29.0);

  at(32.0, () => ofis.faz('Denetim · tutarlılık kontrolü'));
  const dn = ids(9);
  gonder(dn, 32.3, false);
  bitir(dn, 38.0);

  at(42.0, () => ofis.faz('Tur 2 — Blueprint · 16 ajan sahada'));
  const t2 = ids(2);
  gonder(t2, 42.4, false);
  bitir(t2, 66.0, [7, 13]);

  at(80.0, () => ofis.faz('Tur 3 — Lansman · büyüme kadrosu'));
  const t3 = ids(3);
  gonder(t3, 80.4, true);
  bitir(t3, 95.0);

  at(106.0, () => ofis.faz('iş bitti · 00-BRIEF.md hazır'));
  at(130.0, () => ofis.bastanBasla());
  return s;
}
