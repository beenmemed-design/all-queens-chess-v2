# All Queens Chess
YZSS: 1.4 | Sürüm: v032 | Durum: TASLAK | Taban: v031 | Tarih: 2026-12-03 | Kaynak: GitHub Actions + Aktarım | Onay: yok
Kayıtlar: KESİN=0 | DOĞRULANDI=0 | VARSAYIM=0 | DENENECEK=0 | İPTAL=0 | AÇIK=1 | TAMAM=25 | ARŞİV=0

## 0. Kısa kapsül
- **Amaç:** 5×5 tahtada vezir taşlarıyla oynanan All Queens Chess oyununu güvenilir, test edilebilir ve sürdürülebilir biçimde geliştirmek.
- **Ölçek / Faz:** Seviye 2 (Uygulama) · Faz 1
- **Son yapılan:** H içermeyen yerleşim işareti tasarımıyla çelişen test beklentisi boş işaret metni olarak düzeltildi. V2 deposuna uygulama ve proje belgelerinin aktarımı başlatıldı.
- **Son doğrulanmış kaynak temel:** `npm test` → 94 geçti, 8 atlandı; toplam 102 test yürütmesi (2026-12-03) · [Kaynak GitHub Actions #107](https://github.com/beenmemed-design/all-queens-chess/actions/runs/47119807612) · kaynak HEAD: `d404320cd61d3ff12391454ff9ae6ebf6fbde7c8`. Chromium, Firefox ve WebKit regresyonları; AI kalibrasyon/round-robin Chromium'da.
- **Sıradaki ilk iş:** AÇ-026 — Daha geniş stratejik konumlar, farklı açılış düzenleri ve tohumlarıyla daha fazla tamamlanmış oyun topla; genel seviye sıralamasını yeniden değerlendir.
- **Kritik kararlar:** Kullanıcı tarafından kaydedilmiş kesin karar yok.
- **Dikkat:** Oyun kodu kayıt doğrulama, terminal pencere, mobil taşma ve geçmiş tutarlılığı için güncellendi; mimari hâlâ tek HTML dosyası. Yukarıdaki #107 kanıtı kaynak depodaki commit içindir; V2 deposunun aktarım sonrası CI koşumu henüz tamamlanmadı.

## 1. Proje Özeti ve Teknik Çerçeve
- **Kapsam:** 5×5 tahtada iki tarafın vezir taşlarıyla oynadığı, dört aynı renk taşın kesintisiz yatay, dikey veya çapraz çizgide hizalanmasıyla kazanılan strateji oyunu. Yerel iki oyunculu ve insan-yapay zekâ oyun modları bulunur.
- **Teknoloji yığını:** Tek HTML dosyası; gömülü CSS ve JavaScript; tarayıcı `localStorage`. Google Fonts harici kaynağı kullanılır.
- **Çalıştırma:** `index.html` dosyasını güncel bir tarayıcıda aç.
- **Test ve kontrol:** Playwright + Chromium/Firefox/WebKit; Node.js 22, sabit Ubuntu 24.04; `npm ci`, `npx playwright install --with-deps chromium firefox webkit`, `npm test`. Kaynak GitHub Actions #107: 94 başarılı, 8 atlandı; V2 aktarım CI doğrulaması bekliyor.
- **Referans belgeler:** `standards/AI_ANAYASA.md` · `standards/YZSS_KURALLARI.md` · `standards/DURUM_SABLON.md` · `SPEC.md` · `ARCHITECTURE.md`
- **Yayın durumu:** HAZIR DEĞİL (Son denetim: DENETİMDEN GEÇEMEDİ; DÜŞÜK ölçüm maliyeti bulgusu giderildi; genel güç kanıtı yetersiz, yeni denetim yapılmadı)

## 2. Kararlar
Henüz kullanıcı tarafından kesinleştirilmiş proje kararı kaydedilmedi.

## 3. Vazgeçilen Fikirler
Henüz kayıt yok.

## 4. Mevcut Durum ve Bilinen Sorunlar
- **Hazır olanlar:** Uygulama dosyaları (`index.html`, `package.json`, `package-lock.json`, `playwright.config.js`, `tests/game.spec.js`), proje belgeleri (`README.md`, `SPEC.md`, `ARCHITECTURE.md`, `DURUM.md`), `standards/` altındaki üç referans belgesi ve yeni yönetim katmanı (`AGENTS.md`, `DEV.md`, `AUDITOR.md`, `.github/workflows/ci.yml`, PR şablonu, CODEOWNERS, Dependabot) V2 aktarım dalında yer alıyor.
- **Bilinen sorunlar / sınırlar:**
  - Kayıt şeması, eski kayıt geçişi, taraf başına taş sayısı, terminal metadata ve hamle-geçmişi tutarlılığı doğrulanıyor. Hamleli kayıtların hamleleri ilk geçmiş görüntüsünden itibaren gerçek kurallarla yeniden oynatılıyor; ilk görüntü artık seçili resmî `layoutMode` başlangıç düzeniyle birebir eşleştiriliyor.
  - Minimax tekrar-konum farkındalığı ve AI'nın üçüncü tekrar beraberliğini doğuran hamleden kaçınması CI #65'te doğrulandı.
  - Üç seviye altı yasal taktik konumda ölçüldü; 18/18 zorluk-konum eşleşmesi başarılı ve seed tekrarları aynı hamleyi/konum sayısını verdi. CI #103'te üretim aramasının ölçüm kancası kapalıyken saat/sayaç işi yapmadığı; üç zorluk eşleşmesinin iki seed ve oturma değişimiyle 12 tamamlanmış oyunda karşılaştırıldığı doğrulandı. CI #107'de son test düzeltmesi üç tarayıcı motorunda yeniden geçti. Sonuçlar tek klasik başlangıç düzenine bağlı olduğundan genel güç sıralaması için yetersiz; daha geniş stratejik konumlar ve başlangıç çeşitliliği gerekiyor.
  - CI ortamında orta seviye açılış yanıtı yaklaşık 1,2 sn; düşük donanımlı cihaz performansı ölçülmedi.
  - Mobil taşma 320px'de giderildi; ok tuşu gezinmesi ve modal odak tuzağı Chromium, Firefox ve WebKit'te test edildi. Ekran okuyucu testleri ve ek viewport aralıkları henüz yapılmadı.
  - [DOĞRULANDI] 5×5 tahtada altışar taşlı tüm B yerleşimleri tarandığında, B'nin bütün komşu kareleri kapalıysa A tarafında zaten dört taşlık kazanma çizgisi bulunuyor. Hamlesiz kalma beraberliği geçerli 6'ya 6 oyun durumunda kazanma öncesi oluşmuyor; mevcut kontrol koruyucu durumda kalıyor.
  - Bu maddeler ön inceleme bulgularıdır; test sonucu değildir.

## 5. Açık İşler
- [ ] AÇ-026: Altı yasal taktik konum, hesaplama maliyeti ve seeded self-play ölçümü eklendi. CI #103'te üretim ölçüm maliyeti regresyonu ve iki seed/oturma düzeninde 12 tamamlanmış oyun doğrulandı; kaynak CI #107'de 94 test geçti, 8 atlandı. Genel seviye sıralaması henüz kanıtlanmadı; daha geniş stratejik konumlar ve başlangıç çeşitliliği gerekiyor.

## 6. Tamamlanan İşler
- [x] AÇ-001: Proje deposu için başlangıç README dosyasını oluştur. (Commit: `dede6cbd390eb5ec34971b76a645605dc25b5607`)
- [x] AÇ-002: Mevcut oyunu kaynak içeriğini değiştirmeden `index.html` olarak aktar. (Kaynak SHA: `2893c0edb0a41f7f01b02aec53c119aa9e69c4aa`; aktarım commit: `aa98f222`)
- [x] AÇ-003: Oyun kapsamı, kuralları ve kabul ölçütleri için `SPEC.md` oluştur.
- [x] AÇ-004: Teknik mimari ve kalite sınırları için `ARCHITECTURE.md` oluştur.
- [x] AÇ-005: `AI_ANAYASA.md` dosyasının proje kopyasını ekle. (Kaynak SHA: `d555ef1c2f12e03bac852e174e2aad8853fc60d1`)
- [x] AÇ-006: `YZSS_KURALLARI.md` ve `DURUM_SABLON.md` dosyalarının proje kopyalarını ekle. (Kaynak SHA'lar: `f4b1d64d065d249418910428abe602511dce1d03`, `87dd72aff6c6313edaf0168129fe3db9639ed66c`)
- [x] AÇ-007: Hamle, engelleme, kazanma, tekrar beraberliği, kayıt/yükleme ve geri alma testlerini CI'da çalıştır. (22 test başarılı; CI run 57.)
- [x] AÇ-010: Playwright tarayıcı test altyapısını, ilk beş regresyon testini ve GitHub Actions CI iş akışını ekle. (CI doğrulandı.)
- [x] AÇ-011: README'ye test kurulum/çalıştırma yönergelerini ekle ve yerel test çıktıları için `.gitignore` oluştur.
- [x] AÇ-012: Dört taşlık çapraz kazanma ve üçlü tekrar beraberliği için iki tarayıcı regresyon testi ekle. (İkisi de CI'da geçti.)
- [x] AÇ-013: 6'ya 6 geçerli tahta durumlarında hamlesiz kalma beraberliğinin kazanma koşulundan önce oluşamayacağını sınayan kombinatoryal invariant testi ekle. (CI'da geçti.)
- [x] AÇ-014: Doğrulanan hamlesiz-kalma invariantını `SPEC.md` içinde açıklama ve test referansıyla belgele.
- [x] AÇ-008: Kayıt şeması sürümleme, sürümsüz eski kayıt geçişi ve depolama hatası bildirimi ekle. (22 test CI'da geçti.)
- [x] AÇ-015: Kayıtlı tahtanın taş sayısını ve terminal durum metadata'sını doğrula; bitmiş oyunun sonuç penceresini yükleme sonrasında geri aç. (14 test CI'da geçti.)
- [x] AÇ-009: Yapay zekânın yasal hamlesini, anlık kazanma/tehdit engelleme davranışını ve orta seviye açılış yanıt süresini ölç. (22 test CI'da geçti; açılış yanıtı 1,2 sn.)
- [x] AÇ-016: Yapay zekânın anlık kazanma ve rakibin anlık kazanma tehdidini engelleme davranışlarını tarayıcı testleriyle doğrula. (22 test CI'da geçti.)
- [x] AÇ-017: 320px mobil görünümde yatay taşmayı gider ve klavye ok tuşlarıyla tahta gezinmesini doğrula. (22 test CI'da geçti.)
- [x] AÇ-018: Kayıtlı hamle listesi ile geçmiş kayıtlarının uzunluk, sıra ve hamle kopyası tutarlılığını doğrula. (22 test CI'da geçti.)
- [x] AÇ-019: Sonuç penceresinde klavye odak döngüsü ve Escape ile kapatmayı test et. (22 test CI'da geçti.)
- [x] AÇ-020: Kolay, Orta ve Zor yapay zekâ seviyelerinde yasal hamle üretimini ve yanıt süresini doğrula. (22 test CI'da geçti.)
- [x] AÇ-021: Test bağımlılıklarını sabitle ve Playwright ile uyumlu Ubuntu 24.04 CI ortamını seç. (64 test geçti, 2 test diğer motorlarda bilinçli atlandı.)
- [x] AÇ-022: 22 tarayıcı regresyon testini Chromium, Firefox ve WebKit üzerinde çalıştır. (64 başarılı, 2 bilinçli atlama.)
- [x] AÇ-023: Minimax aramasında geçmiş ve arama yolu tekrarlarını hesaba kat; AI'nın üçüncü tekrar beraberliğini doğuran hamleden kaçınmasını doğrula. (GitHub Actions #65: 64 başarılı, 2 bilinçli atlama.)
- [x] AÇ-024: Kayıtlı hamle geçmişini ilk kayıtlı görüntüden itibaren yeniden oynatarak hamle yasallığını, sıra bilgisini, ara durumları ve bitiş koşullarını doğrula. Sıfır hamleli kayıtların seçili başlangıç düzeniyle eşleşmesini denetle. (GitHub Actions #75: 70 başarılı, 2 bilinçli atlama; Chromium, Firefox, WebKit.)

- [x] AÇ-025: Hamleli kayıtların ilk geçmiş görüntüsünü seçili resmî `layoutMode` başlangıç tahtasıyla birebir eşleştir; geçersiz düzen adlarını reddet. Klasik/köşe düzeni, değiştirilmiş başlangıç görüntüsü ve resmî köşe düzeninden eski kayıt uyumluluğu regresyon testleri eklendi. (GitHub Actions #80: Chromium, Firefox, WebKit; 79 başarılı, 2 bilinçli atlama.)

## 7. Çalışma Kuralları
- **Dil ve üslup:** Türkçe; kısa, açık ve teknik.
- **Ortam ve araçlar:** Yeni GitHub deposu `beenmemed-design/all-queens-chess-v2`, varsayılan dal `main`; kaynak depo `beenmemed-design/all-queens-chess` aktarım doğrulaması tamamlanana kadar korunur. Tarayıcıda doğrudan açılan tek HTML uygulaması.
- **Korunan alanlar:** Mevcut `index.html` davranış referansıdır. Değişiklik öncesinde yedek/geri dönüş yolu korunur.
- **Dosya ve veri güvenliği:** Kullanıcı verisi ve çalışan kaynak korunur; fiziksel silme yapılmaz. Değişiklikler küçük, ayrı ve geri alınabilir commit'lerle kaydedilir.
- **Kalite ve doğrulama:** Test edilmemiş davranış doğrulanmış diye sunulmaz. Mantık değişiklikleri uygun testlerle doğrulanır. Durum dosyası kullanıcı onayı olmadan ONAYLI yapılmaz.
- **İş akışı:** Her seferinde tek aşama yürütülür; yapılan iş ve sıradaki adım kullanıcıya kısa biçimde bildirilir.

## 8. Değişiklik Notu
- v026 (2026-11-21): Hamleli kayıtların ilk geçmiş görüntüsü seçili resmî başlangıç düzeniyle eşleştirildi; geçersiz `layoutMode` değerleri reddedildi. Klasik/köşe düzeni ve eski kayıt uyumluluğu dâhil 27 test üç tarayıcıda çalıştırıldı; GitHub Actions #80'de 79 başarılı, 2 bilinçli atlama sonucu alındı. AÇ-025 kapatıldı.
- v027 (2026-11-21): Kullanıcının genel çalışma yetkisi doğrultusunda AÇ-026 açıldı. Yapay zekâ algoritması değiştirilmeden önce zorluk seviyeleri için ölçüm ve karşılaştırma planı kaydedildi.
- v028 (2026-11-21): AI kalibrasyon başlangıç testi eklendi. CI #84'te 86 başarılı, 4 bilinçli atlama; Kolay anlık kazanmayı buldu ancak zorunlu savunmayı kaçırdı, Orta/Zor ikisini de buldu. Sabit tohumla tekrarlar tutarlı; uçtan uca yanıt süreleri 955–1067 ms aralığında. AÇ-026 açık bırakıldı.
- v029 (2026-11-21): Kolay AI güvenli hamle havuzu düzeltildi. CI #93'te 86 başarılı, 4 bilinçli atlama (Chromium/Firefox/WebKit); altı taktik eşleşme başarılı, seed tekrarları aynı hamleyi seçti, Chromium uçtan uca süreleri 926–1014 ms. Sayaçlar yeniden sayıldı; `check.ps1` depoda bulunmadığından otomatik doğrulayıcıyla doğrulanmadı. AÇ-026 daha geniş pozisyon ve karşılıklı oyun ölçümleri için açık kaldı.
- v030 (2026-11-21): Test modunda AI hesaplama süresi ve değerlendirilen konum sayısı ölçüldü; altı taktik pozisyon/üç zorluk, iki seed tekrarı ve sınırlı seeded self-play eklendi. CI #100'de Chromium/Firefox/WebKit: 87 başarılı, 6 bilinçli atlama. 18/18 taktik eşleşme başarılı; arama, uçtan uca süre ve self-play sonuçları SPEC.md §11'de. AÇ-026 açık; karşılıklı örnek genel seviye sıralaması için yetersiz. v025 değişiklik notu arşive taşındı; durum TASLAK ve Onay: yok.
- v031 (2026-11-22): Test kancası kapalı üretim AI aramasından saat ve sayaç işini kaldıran düzeltme; seeded round-robin'de üç zorluk eşleşmesi, iki seed/oturma düzeni ve 12 tamamlanmış oyun. CI #103: 91 başarılı, 8 bilinçli atlama; kod `1d882c172ce5bd907a63d81da009745ff2da44cb`. Daha geniş stratejik konumlar ve açılış çeşitliliğiyle genel güç sıralaması kanıtlanmadığından AÇ-026 açık. Durum TASLAK, Onay: yok.
- v032 (2026-12-03): H içermeyen başlangıç işareti tasarımına uygun test beklentisi düzeltildi. Kaynak CI #107'de 102 test yürütmesi: 94 geçti, 8 atlandı, hata yok; kaynak HEAD `d404320cd61d3ff12391454ff9ae6ebf6fbde7c8`. V2 deposuna temiz aktarım başladı; aktarım sonrası CI henüz doğrulanmadı. AÇ-026 genel AI güç sıralaması için açık; durum TASLAK, Onay: yok.

## Arşiv
### Değişiklik notları (v001-v025)
- v025 (2026-11-21): Kayıtlı hamle geçmişi gerçek kurallarla yeniden oynatılarak doğrulandı; GitHub Actions #75'te 70 test geçti, 2 performans testi Firefox/WebKit'te bilinçli atlandı. İlk geçmiş görüntüsünün resmî başlangıç düzenine bağlanması AÇ-025 olarak açıldı.
- v024 (2026-11-21): GitHub Actions #65 ile 64 test geçti, 2 performans testi bilinçli atlandı; AI tekrar-konum değişikliği doğrulandı ve kayıt geçmişinin gerçek kurallarla yeniden oynatılması sıradaki iş oldu.
- v001 (2026-11-21): İlk proje süreklilik kaydı oluşturuldu; mevcut depo dosyaları ve sıradaki işler kaydedildi.
- v002 (2026-11-21): Playwright test altyapısı, beş temel tarayıcı regresyon testi ve GitHub Actions CI eklendi; testlerin çalıştırılması ve kapsamın genişletilmesi açık bırakıldı.
- v003 (2026-11-21): README test yönergeleriyle güncellendi; `.gitignore` eklendi. CI çalışması sırada.
- v004 (2026-11-21): CI'daki `setup-node` npm cache hatası tespit edilerek cache ayarı kaldırıldı.
- v005 (2026-11-21): GitHub Actions CI başarılı; beş Playwright tarayıcı regresyon testi geçti.
- v006 (2026-11-21): Kazanma ve üçlü tekrar beraberliği için iki yeni test eklendi; yeni CI doğrulaması bekleniyor.
- v007 (2026-11-21): Hamlesiz kalma beraberliği için hazırlanan test düzeneğinin başlangıçta kazanma çizgisi içerdiği CI'da görüldü.
- v008 (2026-11-21): Geçersiz test düzeneği kaldırıldı; yerine tüm 6'lı B yerleşimlerini tarayan kombinatoryal invariant testi eklendi.
- v009 (2026-11-21): Sekiz Playwright testi CI'da geçti; hamlesiz kalma beraberliğinin geçerli 6'ya 6 konumda kazanma öncesi oluşmadığı doğrulandı.
- v010 (2026-11-21): Kombinatoryal bulgu `SPEC.md` içine eklendi.
- v011 (2026-11-21): Kayıt doğrulaması ve bitmiş oyun penceresi düzeltildi; 11 Playwright testi CI'da geçti.
- v012 (2026-11-21): Şema sürümleme, eski kayıt geçişi ve depolama hatası bildirimi eklendi; 14 Playwright testi CI'da geçti.
- v013 (2026-11-21): Yapay zekâ kazanma ve savunma testleri eklendi; 16 Playwright testi CI'da geçti.
- v014 (2026-11-21): Yapay zekâ hamle yasallığı ve açılış yanıt süresi test edildi; 17 test CI'da geçti.
- v015 (2026-11-21): 320px mobil taşma giderildi; klavye gezinmesi doğrulandı; 19 test CI'da geçti.
- v016 (2026-11-21): Hamle-geçmişi tutarlılık denetimi eklendi; 20 test CI'da geçti.
- v017 (2026-11-21): Sonuç penceresi klavye erişilebilirliği doğrulandı; 21 test CI'da geçti.
- v018 (2026-11-21): Üç yapay zekâ zorluk seviyesinin yasal hamle üretimi ve süre sınırları doğrulandı; 22 test CI'da geçti.
- v019 (2026-11-21): Playwright/http-server sürümleri sabitlendi; CI Ubuntu 24.04'e alındı; 22 test yeniden geçti.
- v020 (2026-11-21): Durum kayıtları güncel test kapsamıyla eşitlendi; sıradaki işler Firefox/WebKit ve AI tekrar beraberliği denetimi olarak belirlendi.
- v021 (2026-11-21): 22 test üç tarayıcı motorunda çalıştırıldı; 64 geçti, Chromium'a özgü iki performans testi diğer motorlarda atlandı.
- v022 (2026-11-21): Test kanıtı ve sıradaki iş kaydı üç motorlu CI sonucu ile eşitlendi.
- v023 (2026-11-21): Minimax tekrar-konum farkındalığı eklendi; AI'nın beraberlikten kaçınma testi CI doğrulamasına alındı.

=== DURUM SONU v031 ===
