# All Queens Chess

5×5 tahtada oynanan All Queens Chess, tarayıcıda çalışan bir strateji oyunudur. Oyun arayüzü, oyun kuralları ve yapay zekâ mevcut sürümde `index.html` dosyasında bulunur.

## Oyunu açma

1. Depodaki `index.html` dosyasını bilgisayarınıza indirin.
2. Dosyayı güncel bir web tarayıcısında açın.

Oyunu denemek için Node.js veya ayrıca bir kurulum gerekmez. Google Fonts bağlantısı kullanılamadığında tarayıcı yedek yazı tipleriyle devam eder.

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
- `tests/game.spec.js` — Playwright tabanlı oyun, arayüz ve regresyon testleri.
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
