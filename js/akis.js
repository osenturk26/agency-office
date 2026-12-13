/**
 * akis.js — canlı olay akışını ofis sürücüsüne bağlar.
 *
 * Sunucu `/olaylar` üzerinden `~/.ajans/son.jsonl` satırlarını SSE ile
 * yayınlıyor. İlk gerçek olay geldiği anda sahne sahte senaryoyu bırakır ve
 * yalnızca akışı dinler — ikisi aynı anda oynarsa ofis yalan söylemiş olur.
 *
 * Şema v1: oturum_basladi · dalga_plani · ajan_basladi · ajan_bitti ·
 *          ajan_hata · onay_bekleniyor · tur_bitti
 */

const DEPT_AD = {
  istihbarat: 'İstihbarat', strateji: 'Strateji', marka: 'Marka & Ürün',
  teknik: 'Teknik', buyume: 'Büyüme', denetim: 'Denetim',
};

/** ms → "12 sn" / "3 dk 20 sn" */
export function sureYaz(ms) {
  if (typeof ms !== 'number' || !isFinite(ms) || ms < 0) return null;
  const sn = Math.round(ms / 1000);
  if (sn < 60) return sn + ' sn';
  const dk = Math.floor(sn / 60);
  return dk + ' dk' + (sn % 60 ? ' ' + (sn % 60) + ' sn' : '');
}

/**
 * @param {object} ofis   ana.js'teki sürücü: faz/ajanGir/ajanBitir/ajanHata/bastanBasla/gorevVer
 * @param {object} kanca  { canliyaGec(), durumYaz(metin) }
 */
export function akisBagla(ofis, kanca) {
  if (typeof EventSource === 'undefined') return null;

  let es;
  try { es = new EventSource('/olaylar'); } catch (_) { return null; }

  const plan = new Map();     // ajan → { departman, model, gorev, toplanti }
  let canli = false;
  let proje = null;

  const canliOl = () => {
    if (canli) return;
    canli = true;
    kanca.canliyaGec();
  };

  es.onopen = () => kanca.durumYaz('akışa bağlandı · olay bekleniyor');

  es.onerror = () => {
    // EventSource kendi kendine yeniden bağlanır; haber vermek yeterli.
    kanca.durumYaz(canli ? 'akış koptu · yeniden bağlanıyor' : 'akış yok · maket senaryosu');
  };

  es.onmessage = (e) => {
    let o;
    try { o = JSON.parse(e.data); } catch (_) { return; }
    if (!o || o.v !== 1 || typeof o.olay !== 'string') return;

    switch (o.olay) {
      case 'oturum_basladi':
        canliOl();
        proje = o.proje || null;
        plan.clear();
        ofis.bastanBasla();
        ofis.faz((proje ? proje + ' · ' : '') + 'Tur ' + (o.tur ?? '?') + ' başlıyor');
        break;

      case 'dalga_plani': {
        canliOl();
        if (o.proje) proje = o.proje;
        const liste = Array.isArray(o.ajanlar) ? o.ajanlar : [];
        for (const a of liste) {
          if (!a || !a.ajan) continue;
          plan.set(a.ajan, {
            departman: a.departman, model: a.model,
            gorev: a.gorev, toplanti: !!(a.toplanti ?? o.toplanti),
          });
          if (a.gorev) ofis.gorevVer(a.ajan, a.gorev);
        }
        const d = DEPT_AD[liste[0] && liste[0].departman] || '';
        ofis.faz((proje ? proje + ' · ' : '')
          + 'Tur ' + (o.tur ?? '?') + ' · Dalga ' + (o.dalga ?? '?')
          + ' — ' + liste.length + ' ajan' + (d ? ' · ' + d : ''));
        break;
      }

      case 'ajan_basladi': {
        canliOl();
        const p = plan.get(o.ajan);
        if (p && p.gorev) ofis.gorevVer(o.ajan, p.gorev);
        ofis.ajanGir(o.ajan, p ? p.toplanti : false);
        break;
      }

      case 'ajan_bitti': {
        canliOl();
        const s = sureYaz(o.sure_ms);
        ofis.ajanBitir(o.ajan, s ? 'bitti · ' + s : 'işi bitti');
        break;
      }

      case 'ajan_hata':
        canliOl();
        ofis.ajanHata(o.ajan);
        break;

      case 'onay_bekleniyor':
        canliOl();
        ofis.faz('karar kapısı — ' + (o.soru || 'onay bekleniyor'));
        break;

      case 'tur_bitti':
        canliOl();
        ofis.faz('Tur ' + (o.tur ?? '?') + ' bitti'
          + (proje ? ' · ' + proje + '/00-BRIEF.md' : ''));
        break;
    }
  };

  return es;
}
