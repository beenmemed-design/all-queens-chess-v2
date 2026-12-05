# All Queens Chess

5×5 tahtada oynanan All Queens Chess, tarayıcıda çalışan bir strateji oyunudur. Oyun arayüzü, oyun kuralları ve yapay zekâ mevcut sürümde `index.html` dosyasında bulunur.

## Oyunu açma

1. Depodaki `index.html` dosyasını bilgisayarınıza indirin.
2. Dosyayı güncel bir web tarayıcısında açın.

Oyunu yerel olarak denemek için Node.js veya ayrıca bir kurulum gerekmez. Google Fonts bağlantısı kullanılamadığında tarayıcı yedek yazı tipleriyle devam eder. **Çevrim içi oyun** ise yalnızca `index.html` dosyasıyla `file://` üzerinden çalışmaz: depo dosyalarının tamamını bir HTTP/HTTPS sunucusuyla açmak, Supabase projesini kurmak ve panelde Project URL ile publishable/anon key girmek gerekir.

## Seri skoru

Yerel iki oyunculu ve yapay zekâ maçlarında kazanan rengin galibiyet sayısı bir artar. Beraberlik puan kazandırmaz. Skorlar bu tarayıcıda ayrı bir yerel kayıt olarak saklanır; yeni oyun başlatmak veya sayfayı kapatmak skorları silmez. Skorları sıfırlamak için oyuncu kartlarının altındaki **Skorları sıfırla** işlemi ve onay penceresi kullanılır. Çevrim içi odalarda ortak skor henüz desteklenmediği için yerel seri skorları gösterilmez.

## Geliştirme ve test

Testleri çalıştırmak için Node.js 22 ve npm gerekir.

```bash
npm ci
npx playwright install chromium firefox webkit
npm test
```

Playwright test arayüzünü açmak için:

```bash
npm run test:ui
```

## Otomatik doğrulama (CI)

`.github/workflows/ci.yml` iş akışı, `main` dalına yapılan push işlemlerinde ve `main` hedefli pull request'lerde çalışır. Playwright testlerini ve güvenlik taramalarını yürütür; sonuçları ayrıca CI kapısında değerlendirir.

## Depo yapısı

- `index.html` — oyun arayüzü, oyun kuralları ve yapay zekâ mantığını içeren mevcut uygulama.
- `multiplayer-client.js` — Supabase Realtime istemcisi, oda oturumu ve yeniden bağlanma.
- `supabase/functions/multiplayer/index.ts` — oda ve hamle API'si; oyuncu token'ı ve sunucu tarafı hamle doğrulaması.
- `supabase/functions/_shared/game-rules.mjs` — Edge Function tarafından kullanılan saf oyun kuralları.
- `supabase/functions/_shared/clock-rules.mjs` — zaman seçenekleri, ek süre, sunucu saat hesabı ve süre dolumu.
- `supabase/migrations/` — oda tablosu, RLS ve süre sonu temizliği.
- `tests/game.spec.js`, `tests/multiplayer.spec.js` ve `tests/multiplayer-integration.spec.js` — Playwright tabanlı yerel oyun, çevrim içi panel, istemci/Edge Function entegrasyonu ve satranç saati regresyonları.
- `.github/workflows/ci.yml` — otomatik test, güvenlik taraması ve CI kapısı.
- `AGENTS.md` — ajanlar için genel çalışma kuralları.
- `DEV.md` ve `AUDITOR.md` — geliştirme ve bağımsız denetim süreçleri.
- `ARCHITECTURE.md` — teknik mimari ve hedef sorumluluk sınırları.
- `SPEC.md` — proje şartnamesi.
- `DURUM.md` — doğrulanmış proje durumu ve devir kaydı.
- `package.json` ve `package-lock.json` — geliştirme komutları ve sabitlenmiş bağımlılık ağacı.

## Proje belgeleri

- `AGENTS.md` — ajanlar için genel çalışma talimatları
- `DEV.md` — geliştirme süreci
- `AUDITOR.md` — denetim görevleri
- `ARCHITECTURE.md` — mimari açıklama
- `SPEC.md` — proje şartnamesi
- `DURUM.md` — güncel proje durumu ve devir notları

## Katkı ve değişiklikler

Değişiklikleri küçük ve gözden geçirilebilir tutun. Davranış değişikliklerinde ilgili Playwright testlerini güncelleyin veya yeni test ekleyin. Pull request açmadan önce yerel testleri çalıştırın; CI sonuçları başarılı olmalıdır.

## Çevrim içi çok oyunculu oyun

Çevrim içi oyun Supabase Realtime ve sunucu tarafında hamle doğrulayan Edge Function kullanır. İki oyuncu da oyun paneline aynı Supabase Project URL ve Publishable/anon key değerlerini girer; biri oda oluşturur, diğeri sekiz karakterli kodla katılır.

Supabase proje kurulumu, migration, Edge Function dağıtımı, güvenlik anahtarları ve CORS origin ayarı için [Supabase kurulum rehberine](supabase/README.md) bakın. Gerçek çevrim içi bağlantı için Supabase projesinin ayrıca kurulup dağıtılması gerekir; proje anahtarları depoya eklenmez.
