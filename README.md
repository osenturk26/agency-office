# Ajans Ofisi

[`ajans-os`](https://github.com/osenturk26/ajans-os) ajanlarının çalışmasını
3B bir ofiste gösterir. three.js, bağımlılık yok, kurulum yok.

```bash
node sunucu.js      # http://localhost:4717
```

## Ne gösteriyor

Her ajan bir karakter. Masası **modelinin büyüklüğüne göre**: `opus` en
geniş, `haiku` en dar. Departmanlar gömlek rengiyle ayrılıyor — İstihbarat,
Strateji, Marka & Ürün, Teknik, Büyüme, Denetim. Patron odanın başında, kendi
masasında.

Ajan çalışırken masasında, monitörüne dönük oturuyor. Birlikte çalışan ajanlar
toplantı masasında. İşi biten ajan molaya gidiyor: langırt, PlayStation, kahve
makinesi, telefon ya da birinin yanına geçip sohbet. Boş yer yoksa **ofisten
çıkıyor** — boş boş dikilen ajan yok.

Her karakterin kendi ritmi var, bu yüzden aynı anda aynı hareketi yapmıyorlar.

## Olay akışı

Paneli `~/.ajans/son.jsonl` besliyor (SSE ile `/olaylar` uç noktası).
`AJANS_OLAY` ile başka bir dosya verilebilir.

Şema v1 olayları:

| Olay | Ne der |
|---|---|
| `oturum_basladi` | Yeni tur başladı; panel sıfırlanır |
| `dalga_plani` | Bu dalgada kim var, hangi departman, hangi model, ne yapıyor |
| `ajan_basladi` | Ajan masaya oturdu |
| `ajan_bitti` | İşi bitti — `sure_ms` ile |
| `ajan_hata` | Ajan hata verdi |
| `onay_bekleniyor` | Karar kapısı; kullanıcı bekleniyor |
| `tur_bitti` | Tur kapandı |

Zamanlamanın kaynağı **hook'lar**: `PreToolUse`/`PostToolUse`, matcher `Task|Agent`.
Orkestratörün ne yaptığını söylemesi değil, harness'ın ne zaman gerçekten ajan
başlattığı. Orkestratör yalnızca anlamı yazar (`dalga_plani`).

Olay akışı yoksa panel örnek bir senaryo oynatır; düğmeler: oynat/duraklat,
hız, atla, sıfırla.

## Tasarım kararı: bütün sahne prosedural

Hazır 3B varlık kullanılmıyor. Masa, koltuk, monitör, langırt masası, kanepe,
kahve makinesi, kapı — hepsi kodda kutu ve silindirden kuruluyor, gerçek metrik
ölçülerle (masa 1.45 × 0.72 × 0.73 m).

Sebebi lisans: desk + bilgisayar + karakter içeren, lisansı net bir ücretsiz
izometrik ofis paketi bulunamadı. Lisansı belirsiz bir repodan kod almaktansa
sahneyi kodla kurmak daha ucuza geldi — ve ölçüleri değiştirmek tek satır.

## Bilinen eksikler

- **Mobilya çarpışması yok.** Ajanlar masaların içinden geçebiliyor.
  Yürüyen-yürüyene ayrışma kuvveti var, mobilya hesaba katılmıyor.
- Yüzler basit: göz var, ağız yok.

## Lisans

MIT. `vendor/` altındaki three.js kendi MIT lisansıyla gelir —
bkz. [vendor/LISANS.md](vendor/LISANS.md).
