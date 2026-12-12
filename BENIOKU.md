# Kim Kazanır? – Ücretsiz otomatik video üretimi

GitHub Actions her gün 12:17 ve 19:17'de (Türkiye saati) `queue.json` sırasındaki bir sonraki maçı üretir.

* Video + başlık/açıklama **Releases** sayfasına düşer (telefondan indirip yükleyebilirsin).
* YouTube anahtarlarını eklersen video otomatik olarak kanala da yüklenir (aşağıya bak).
* Turnuva maçlarının kazananı `tournament.json`'a yazılır, final takımları kendiliğinden belirlenir.

## Kurulum (bir kerelik)
1. GitHub'da **yeni, herkese açık (Public)** bir repo aç: `kim-kazanir`.
2. Bu zip'in içindeki tüm dosyaları yükle (`.github` klasörü dahil).
3. Repo → **Settings → Actions → General → Workflow permissions → Read and write** seç, kaydet.
4. **Actions** sekmesi → "Kim Kazanir gunluk video" → **Run workflow** ile ilk videoyu hemen üretebilirsin.

## Sıraya maç eklemek
`queue.json`'a satır ekle: `{"id":"m-gs-fb2","type":"match","teams":["GS","FB"],"label":"DERBİ"}`
Kazananı sen belirlemek istersen `"winner":"GS"` ekle. Takım kodları `teams.json` içinde.

## YouTube'a otomatik yükleme (isteğe bağlı)
Secrets: `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` (Settings → Secrets and variables → Actions).
Not: Google, doğrulanmamış (audit'ten geçmemiş) API projelerinden yüklenen videoları **gizli** tutar.
Herkese açık otomatik yükleme için YouTube API denetim formu doldurulmalı; onay gelince
Variables'a `YT_PRIVACY = public` ekle.
