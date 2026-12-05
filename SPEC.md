[SPEC.md](https://github.com/user-attachments/files/35822161/SPEC.md)
# All Queens Chess — Ürün ve Oyun Gereksinimleri

**Belge durumu:** İlk teknik temel  
**Kaynak sürüm:** `index.html` — özgün prototip, değiştirilmeden aktarılmıştır  
**Amaç:** Mevcut oyunun davranışını kayıt altına almak ve sonraki geliştirmeler için doğrulanabilir kabul ölçütleri tanımlamak.

## 1. Oyun tanımı

All Queens Chess, 5×5 karelik tahtada iki tarafın vezir benzeri taşlarla oynadığı, taş alma içermeyen bir hizalama strateji oyunudur.

## 2. Tahta ve taşlar

- Tahta 5 satır ve 5 sütundan oluşur.
- Toplam 12 taş bulunur: A tarafında 6, B tarafında 6 taş.
- Taşlar yatay, dikey ve çapraz doğrultularda hareket eder.
- Bir taş, seçtiği doğrultuda önündeki boş karelerden istediğine ilerleyebilir.
- Taşlar başka taşların üzerinden atlayamaz.
- Taş alma yoktur; dolu kareye hareket edilemez.

## 3. Kazanma ve beraberlik

- Bir taraf, kendi dört taşını yatay, dikey veya çapraz kesintisiz bir çizgide hizaladığında kazanır.
- Sırası gelen tarafın yasal hamlesi kalmazsa oyun berabere biter.
- Aynı tahta konumu ve aynı hamle sırası üç kez oluşursa oyun berabere biter.

## 4. Oyun modları ve seçenekler

- Yerel iki oyunculu oyun.
- Yapay zekâya karşı tek oyunculu oyun.
- Yapay zekâ zorlukları: Kolay, Orta, Zor.
- Başlangıç düzenleri: Klasik ve Köşe.
- Seçili başlangıç düzenindeki taş yuvaları kırmızı/siyah H sembollü helipad işaretleriyle gösterilir; taş başka kareye taşındıktan sonra da işaret başlangıç karesinde kalır.
- Tahta görünümü seçenekleri: Mermer ve ahşap.
- Koyu/açık arayüz tercihi ve ses açma/kapama.
- Satranç saati seçenekleri: Yıldırım 1+2, Standart 3+5 (varsayılan), Rahat 5+5 ve Uzun 10+5. İlk değer dakika, ikinci değer her geçerli hamle sonrası eklenecek saniyedir.
- Her oyuncunun bağımsız saati vardır; yalnızca sırası gelen oyuncunun saati azalır. Süresi sıfırlanan oyuncu kaybeder.
- Yerel iki oyunculu ve yapay zekâ modlarında saat tarayıcıda saklanır ve sayfa yenilemesinden sonra devam eder.
- Çevrim içi odada ev sahibi zaman kontrolünü seçer; ikinci oyuncu katılınca saat başlar. Süre ve hamleler sunucu tarafından birlikte doğrulanır; istemcinin yerel saati yetkili değildir.
- Oyun süresi seçeneği bulunur; süresiz oyun modu yoktur.

## 5. Oyuncu işlevleri

- Yeni oyun başlatma ve oyun ayarlarını değiştirme.
- Hamle geçmişini görüntüleme.
- Geri alma.
- İpucu alma.
- Kazanma, beraberlik ve kurallar pencerelerini görüntüleme.
- Oyun durumunu tarayıcı yerel depolamasına kaydetme ve yeniden yükleme.

## 6. Yapay zekâ

Mevcut prototipte yapay zekâ yasal hamleleri üretir, anlık kazanma hamlesini önceliklendirir ve Orta/Zor seviyelerde minimax ile alfa-beta budama kullanır. Kolay seviye sezgisel değerlendirme ve rastgelelik içerir.

Zorluk seviyelerinin gerçek oyun gücü henüz ölçülmüş ve doğrulanmış değildir. Bu nedenle seviyelerin dengesi bir geliştirme ve test konusudur.

## 7. Kabul ölçütleri

1. Tahta her yeni oyunda 25 kare olarak oluşturulmalıdır.
2. Başlangıç düzeninde A ve B taraflarının altışar taşı bulunmalıdır.
3. Yalnızca yatay, dikey veya çapraz doğrultudaki boş karelere hareket mümkün olmalıdır.
4. Taşlar başka taşların üzerinden geçememeli ve taş alamamalıdır.
5. Dört taşlık bütün geçerli yatay, dikey ve çapraz hizalamalar kazanma olarak algılanmalıdır.
6. Yasal hamlesi kalmayan taraf için beraberlik doğru algılanmalıdır.
7. Üçüncü tekrar beraberliği aynı tahta konumu ve aynı sıra bilgisine göre belirlenmelidir.
8. Geri alma, tahta, sıra, hamle geçmişi ve son hamle bilgisini tutarlı biçimde geri yüklemelidir.
9. Kaydedilmiş oyun yenileme sonrasında tutarlı biçimde yüklenmelidir.
10. Yapay zekâ yalnızca yasal hamle yapmalı; mümkünse anlık kazanmayı ve rakibin anlık kazanmasını engellemeyi doğru değerlendirmelidir.
11. Oyun masaüstü ve dar mobil ekranlarda taşma veya kullanılamazlık oluşturmamalıdır.
12. Klavye ile erişim ve ekran okuyucu etiketleri temel oyun etkileşimlerini desteklemelidir.
13. Her iki oyuncunun ayrı saati görünmeli; yalnızca sırası gelen oyuncunun saati azalmalıdır.
14. 1+2, 3+5, 5+5 ve 10+5 seçenekleri bulunmalı; yeni oyunda varsayılan 3+5 olmalıdır.
15. Her geçerli hamleden sonra hamleyi yapan oyuncuya seçilen ek süre eklenmeli ve sıra rakibe geçmelidir.
16. Süresi sıfırlanan oyuncu kaybetmeli; galibiyet, beraberlik ve süre bitişinde saatler durmalıdır.
17. Yerel oyun saati kayıt/yükleme ve eski kayıt migration'ı ile korunmalıdır.
18. Çevrim içi oyunda oda sahibi süreyi belirlemeli; saat ikinci oyuncu katılınca başlamalı ve sunucu saatine göre hesaplanmalıdır.
19. Çevrim içi hamle ile saat güncellemesi aynı sürüm kontrollü sunucu işlemiyle kaydedilmelidir; istemci saati süre kararını değiştirememelidir.

## 8. Doğrulanması gereken teknik konular

- Kayıtlı oyun verisinin bütünlüğü ve sürüm geçişleri.
- Kaydedilmiş bitmiş oyunun yeniden açıldığında bitiş durumunu doğru sunması.
- Yapay zekâ aramasında üçlü tekrar beraberliğinin hesaba katılması.
- Yapay zekâ hesaplamasının arayüzü uzun süre bloke etmemesi.
- Zorluk seviyelerinin ölçülebilir oyun testleriyle kalibre edilmesi.
- Hamle kuralları, kazanma çizgileri, beraberlik, geri alma ve kayıt/yükleme için otomatik testler.
- Dar ekran, klavye erişimi ve ekran okuyucu davranışlarının tarayıcı testleri.

## 9. Değişiklik ilkesi

Bu belge mevcut prototipin davranışını kaydeder; henüz yeni özellik onayı veya kod değişikliği anlamına gelmez. Kuralları değiştiren her geliştirme önce bu belgeyle ilişkilendirilmeli ve kabul ölçütleriyle test edilmelidir.

**Hamlesiz kalma koşulu hakkında doğrulama notu:** 5×5 tahtada her tarafta tam altı taş bulunduğu ve taş alma olmadığı varsayımı altında, rakibin bütün hareket edebileceği komşu kareleri kapatıldığında diğer tarafın zaten dört taşlık bir kazanma çizgisi oluşturduğu kombinatoryal testle doğrulanmıştır. Bu nedenle hamlesiz kalma beraberliği geçerli oyun durumlarında kazanma koşulundan önce oluşmuyor görünmektedir. Kural metni şimdilik korunur; uygulamadaki kontrol savunmacı bir son durum kontrolü olarak kalır. Otomatik kanıt: `tests/game.spec.js` içindeki invariant testi; GitHub Actions run 15.

## 10. AI kalibrasyon başlangıç ölçümü (2026-11-21)

**İlk ölçüm yöntemi:** Klasik resmî başlangıç düzeninden, kurallara uygun hamle dizileriyle iki sabit konum üretildi: anlık kazanma ve rakibin bir sonraki hamlede kazanmasını zorunlu olarak engelleme. CI #84 ölçümü, Kolay seviyedeki güvenli hamle seçimi düzeltilmeden önce alındı. Rastgelelik sabit tohumla kontrol edildi; her seviye/konum çifti iki kez çalıştırıldı. Süre, sayfanın yeniden yüklenmesinden AI hamlesinin kayıtlı hamle listesine yazılmasına kadar ölçüldü ve Chromium'a özgüdür.

| Zorluk | Anlık kazanma | Zorunlu savunma | Uçtan uca yanıt süresi |
|---|---|---|---:|
| Kolay | Başarılı | Başarısız | 974–1036 ms |
| Orta | Başarılı | Başarılı | 968–1067 ms |
| Zor | Başarılı | Başarılı | 955–1026 ms |

- Aynı tohum ve aynı konumla iki tekrarın seçtiği hamleler her üç seviyede de birebir aynı çıktı.
- Kolay seviye, test edilen zorunlu savunma konumunda tehdidi engellemedi; Orta ve Zor engelledi. Bu, bu konum için gözlenen sonuçtur; tüm oyunlarda seviye gücünün kesin sıralaması anlamına gelmez.
- Süreler yalnızca minimax hesaplama süresi değildir; sayfa yükleme, kayıt geri yükleme ve AI yanıtını da kapsar. Bu nedenle algoritma içi saf arama süresi olarak yorumlanmamalıdır.
- GitHub Actions #84: 86 başarılı, 4 bilinçli atlama (2026-11-21); ölçüm commit'i: `a686cc5c7462ed1bdfac8c925a726aeed83f0e27`.
- Bu başlangıç ölçümü algoritma değişikliği için tek başına yeterli değildir. Daha geniş sabit konum kümesi, daha fazla tekrar ve karşılıklı oyun sonuçları ölçülmeden zorluk dengesi hakkında genel hüküm verilmeyecektir.

### Güvenli hamle düzeltmesi sonrası ölçüm (GitHub Actions #93)

Ölçümde Kolay seviyenin güvenli hamleleri sıraladığı, fakat rastgele seçim havuzuna ilk üç sıralı hamleyi koşulsuz koyduğu bulundu. Güvenli hamle sayısı üçten az olduğunda havuza güvensiz hamleler de giriyordu. Uygulama artık güvenli hamle varsa rastgele seçimi yalnız güvenli hamlelerle sınırlar; güvenli hamle yoksa mevcut aday havuzunu kullanır.

| Zorluk | Anlık kazanma hamlesi (iki süre) | Zorunlu savunma hamlesi (iki süre) | Toplam uçtan uca süre aralığı |
|---|---|---|---:|
| Kolay | 2→14 · 963, 968 ms | 8→18 · 972, 929 ms | 929–972 ms |
| Orta | 2→14 · 935, 1014 ms | 8→18 · 968, 926 ms | 926–1014 ms |
| Zor | 2→14 · 929, 977 ms | 8→18 · 958, 929 ms | 929–977 ms |

- Aynı seed ve pozisyondaki iki tekrar, her zorlukta aynı hamleyi seçti. Altı zorluk/pozisyon eşleşmesinin tamamı taktik olarak başarılı oldu.
- Test fikstürü resmî klasik dizilimden başlar; sıra, taş sahibi, boş hedef, vezir doğrultusu ve aradaki engeller denetlenir. AI yanıtı öncesi kazanma veya üçlü tekrar oluşturan diziler reddedilir.
- GitHub Actions #93: 86 başarılı, 4 bilinçli atlama; Chromium, Firefox ve WebKit (2026-11-21). [Koşu #93](https://github.com/beenmemed-design/all-queens-chess/actions/runs/44936861298) · ölçülen kod: ecea357cb195b2744c8a24583bf143d8fba1463a.
- Süreler yalnız minimax arama zamanı değildir; sayfa yükleme, kayıt geri yükleme ve AI yanıtını içerir. İki konum ve iki tekrar, seviyelerin tüm oyunlardaki genel gücünü sıralamak için yeterli değildir. AÇ-026 açık kalır; daha geniş yasal pozisyon kümesi ve karşılıklı oyun ölçümleri gerekir.


## 11. Genişletilmiş AI kalibrasyonu ve arama maliyeti (GitHub Actions #100)

Altı yasal taktik konum kullanıldı: üç anlık kazanma, üç zorunlu savunma. Her konum Kolay/Orta/Zor düzeylerinde aynı seed ile iki kez çalıştırıldı. Her tekrar yasal hamle, aynı hamle ve aynı sayıda değerlendirilen konum kontrollerinden geçti. Toplam 18 zorluk/konum eşleşmesinin 18'i taktik başarı gösterdi.

| Zorluk | Taktik eşleşme | AI hesaplama süresi | Değerlendirilen konum sayısı | Chromium uçtan uca süre |
|---|---:|---:|---:|---:|
| Kolay | 6/6 | 0,1–3,6 ms | 1–48 | 678–1054 ms |
| Orta | 6/6 | 0–21,5 ms | 1–674 | 951–1052 ms |
| Zor | 6/6 | 0,1–125,3 ms | 1–7766 | 953–1046 ms |

Arama süresi, `bestMove` içindeki AI hesabının `performance.now()` ile ölçülen süresidir. Konum sayacı minimax düğümlerini, kolay seviyenin aday değerlendirmelerini ve taktik kazanma taramasında incelenen adayları sayar; bu nedenle farklı algoritmalar arasında aynı iş birimini temsil etmez, uygulama maliyeti için yaklaşık bir karşılaştırmadır. Eşit seed ve pozisyonda konum sayısı tekrarlanabilir; süre donanım ve runner yüküne göre değişir. Ölçüm kancası yalnız test modu açıkken çalışır.

**Karşılıklı oyun örneği:** Her seviyede aynı klasik açılıştan, seed sabitlenerek iki AI tarafı dönüşümlü oynatıldı; her karşılaşma en çok 12 ply sürdü. Kolay: 12 ply, örnek sınırında oyun sürüyordu, 11,847 ms. Orta: A galibiyeti, 5 ply, 4,902 ms. Zor: 12 ply, örnek sınırında oyun sürüyordu, 11,767 ms. Hamlelerin tümü yasal ve taraf sırası dönüşümlüydü. Bu tek açılış ve sınırlı örnek genel oyun gücü sıralaması veya kazanma oranı iddiasını desteklemez.

- CI #100: 87 başarılı, 6 bilinçli atlama; Chromium, Firefox ve WebKit regresyonları geçti. Kalibrasyon ve self-play ölçümleri Chromium'da alındı. [Koşu #100](https://github.com/beenmemed-design/all-queens-chess/actions/runs/44946945925) · kod: `8b42ef68db91408d101c356382b270e5099afd97`.
- Daha geniş stratejik konum örnekleri, birden fazla açılış tohumu ve tamamlanmış karşılıklı oyunlar olmadan seviye gücü dengesi sonuçlandırılamaz; AÇ-026 açık kalır.

### AÇ-026 devamı: üretim arama maliyeti ve seeded round-robin (GitHub Actions #103)

Üretim aramasında ölçüm işi test kancası kapalıyken yapılmıyor: `bestMove` çağrısı `performance.now()` çağırmıyor ve ölçüm nesnesi oluşturmuyor; minimax düğüm sayacı yalnızca test ölçüm nesnesi verildiğinde çalışıyor. Chromium regresyon testi, test kancaları kapalıyken yapılan normal AI hamlesinde `bestMove` kaynaklı saat çağrısı ve test istatistiği olmadığını denetliyor.

**Tamamlanmış seeded round-robin:** Kolay/Orta, Kolay/Zor ve Orta/Zor eşleşmelerinin her biri iki seed ve iki oturma düzeniyle dört oyun oynadı; toplam 12 oyun. Her oyun bitti (6–49 ply), beraberlik olmadı ve tüm hamleler yasal kaldı.

| Eşleşme | Sonuç |
|---|---|
| Kolay – Orta | Orta 4 galibiyet, 0 beraberlik |
| Kolay – Zor | Zor 4 galibiyet, 0 beraberlik |
| Orta – Zor | Zor 4 galibiyet, 0 beraberlik |

İki `Math.random` seed'i kullanıldı ancak tüm oyunlar aynı klasik başlangıç düzeninden başladı. Bu örnek, yalnızca bu başlangıç düzenindeki gözlenen sonucu gösterir; genel zorluk gücü sıralamasını kanıtlamaz. Daha geniş stratejik konumlar, farklı açılış düzenleri/tohumları ve daha fazla tamamlanmış oyun gerekir; AÇ-026 açık kalır.

- CI #103 (`npm test`): 91 başarılı, 8 bilinçli atlama; Chromium, Firefox ve WebKit. Round-robin kalibrasyonu Chromium'da; arama ölçümü üretim telemetrisi regresyonu üç motorlu CI'da. [Koşu #103](https://github.com/beenmemed-design/all-queens-chess/actions/runs/45012399911) · kod: `1d882c172ce5bd907a63d81da009745ff2da44cb`.
