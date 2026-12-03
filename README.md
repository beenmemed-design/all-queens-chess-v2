# All Queens Chess

**Durum:** Başlangıç geliştirme aşaması · **Varsayılan dal:** `main`

All Queens Chess, 5×5 bir tahtada iki tarafın vezir taşlarıyla oynadığı, dört taşı kesintisiz aynı çizgide hizalamaya dayalı strateji oyunudur.

## İlk sürümü çalıştırma

1. Depoyu klonlayın veya ZIP olarak indirin.
2. `index.html` dosyasını güncel bir masaüstü tarayıcısında açın.
3. Oyun harici bir derleme adımı veya paket kurulumu gerektirmez. Yazı tipleri için Google Fonts bağlantısı bulunur; çevrimdışı kullanımda sistem yazı tipleri devreye girer.

## Otomatik testler

Node.js 22 gerekir. CI, sabit Ubuntu 24.04 üzerinde Chromium, Firefox ve WebKit ile çalışır. Kaynak depodaki son doğrulama GitHub Actions #107'de 102 test yürütmesiyle tamamlandı: 94 geçti, 8 atlandı, başarısız test yok. Bu kanıt kaynak commit `d404320cd61d3ff12391454ff9ae6ebf6fbde7c8` içindir; V2 deposunun aktarım sonrası CI doğrulaması ayrıca yapılacaktır.

```bash
npm ci
npx playwright install chromium firefox webkit
npm test
```

Testler üç tarayıcı motorunda gerçek tarayıcı etkileşimleriyle çalışır. Playwright paketi 34 test senaryosunu Chromium, Firefox ve WebKit projelerinde yürütür. Chromium'a özgü kalibrasyon ve karşılıklı oyun ölçümleri diğer motorlarda koşullu olarak atlanır. Testler şunları kapsar: başlangıç tahtası, yasal hamle ve engelleme, geri alma, kayıt/yükleme, bozuk kayıt, kazanma, tekrar beraberliği, tahta invariantı, kayıt doğrulama, terminal ekranın geri yüklenmesi, eski kayıt geçişi, depolama hatası bildirimi, yapay zekânın yasal hamlesi, anlık kazanma ve tehdit engelleme davranışı, açılış yanıt süresi, klavye gezinmesi ve 320px mobil taşma kontrolü ve kayıtlı hamle-geçmişi tutarlılığı ve sonuç penceresinde klavye odak yönetimi ve üç yapay zekâ zorluk seviyesinde yasal hamle üretimi. Orta seviye yanıt süresi için ayrıca Chromium tabanlı bir performans eşiği uygulanır.

GitHub Actions, `main` dalına yapılan push ve pull request işlemlerinde aynı testleri otomatik çalıştırır.

## Proje belgeleri

- [SPEC.md](SPEC.md) — oyun kuralları, kapsam ve kabul kriterleri.
- [ARCHITECTURE.md](ARCHITECTURE.md) — mevcut teknik yapı, hedef mimari ve riskler.
- [DURUM.md](DURUM.md) — tek proje süreklilik kaydı.
- [standards/](standards/) — bu projede referans alınan mühendislik ve süreklilik belgelerinin sürümlenmiş kopyaları.

## Geliştirme ilkeleri

- Mevcut oyun davranışı başlangıç referansıdır; değişiklikler testlerle güvenceye alınır.
- Oyun kuralları `SPEC.md` içinde tek kaynak olarak tutulur.
- İş mantığı arayüzden ayrıştırılırken mevcut görünüm ve özellikler korunur.
- Her anlamlı değişiklik küçük, gözden geçirilebilir ve geri alınabilir commit'lerle yapılır.
- Test edilmemiş davranış doğrulanmış olarak raporlanmaz.

## Lisans ve varlıklar

Bu depoda başlangıçta lisans beyanı yapılmamıştır. Lisans, marka/isim hakları ve üçüncü taraf varlıkların kullanım koşulları ayrıca karara bağlanmalıdır.
