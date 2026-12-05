# All Queens Chess — Teknik Mimari

**Belge durumu:** İlk mimari temel  
**Kaynak:** `index.html` içindeki mevcut tek dosyalı prototip  
**İlke:** Önce davranışı koru, sonra ölçerek iyileştir. Bu belge tek başına kod değişikliği yetkisi vermez.

## 1. Mimari hedef

All Queens Chess; oyun kuralları, yapay zekâ, arayüz ve kalıcı kayıt sorumlulukları birbirinden ayrılabilen, test edilebilir ve sürdürülebilir bir tarayıcı oyunu olarak geliştirilecektir.

Mevcut sürüm tek HTML dosyasında çalışan bir prototiptir. İlk aşamada bu yapı korunur. Modüllere ayırma veya araç zinciri ekleme kararı, davranış eşdeğerliği testleri ve gerekçeli bir değişiklik planından sonra verilir.

## 2. Mevcut uygulamanın bileşenleri

| Bileşen | Mevcut sorumluluk |
|---|---|
| Oyun durumu | Tahta, sıra, hamle geçmişi, oyun sonu ve ayarlar |
| Kural motoru | Yasal hamle üretimi, kazanma çizgileri ve beraberlik kontrolleri |
| Yapay zekâ | Hamle değerlendirme, minimax ve alfa-beta budama |
| Arayüz | Tahta çizimi, taş etkileşimi, ayarlar ve oyun pencereleri |
| Kalıcılık | Tarayıcı `localStorage` alanına kayıt ve yükleme |
| Sunum efektleri | Ses, animasyon ve konfeti |
| Oyun saati | Yerel süre durumu ve hamle başına ek süre; çevrim içi modda sunucu tarafından doğrulanan clock_state |
| Çevrim içi istemci | multiplayer-client.js üzerinden oda durumu, Realtime bildirimi ve sunucu saati eşitlemesi |
| Çevrim içi sunucu | Supabase Edge Function; hamle ve saat durumunu sürüm kontrollü tek güncellemede kaydeder |

Bu tablo mevcut kodun mantıksal sorumluluklarını gösterir; henüz ayrı dosyalara veya modüllere ayrıldıkları anlamına gelmez.

## 3. Hedef sorumluluk sınırları

### 3.1 Kural ve oyun motoru
- Tahtanın ve başlangıç düzenlerinin oluşturulması.
- Hamlelerin yasal olup olmadığının belirlenmesi.
- Yasal hamlelerin üretilmesi.
- Kazanma ve beraberlik koşullarının hesaplanması.
- Hamle uygulama ve geri alma işlemlerinin tutarlı yürütülmesi.

Kural motoru DOM, ses, animasyon veya tarayıcı depolama API'lerine doğrudan bağımlı olmamalıdır.

### 3.2 Yapay zekâ
- Yalnızca kural motorunun ürettiği yasal hamleleri değerlendirmelidir.
- Anlık kazanma hamlelerini ve rakibin anlık kazanma tehditlerini ele almalıdır.
- Minimax ve alfa-beta budama sonuçları doğruluk testleriyle karşılaştırılmalıdır.
- Tekrarlı konum beraberliği arama ağacında doğru ele alınmalıdır.
- Arama derinliği ve süre bütçesi cihaz performansına göre ölçülmelidir.

İleride transposition table, iterative deepening veya arama işlemini ana iş parçacığından ayırma seçenekleri değerlendirilebilir. Bunlar ölçüm yapılmadan zorunlu tasarım kararı sayılmaz.

### 3.3 Arayüz
- Oyun durumunu kullanıcıya sunar.
- Kullanıcı girdilerini doğrular ve oyun motoruna iletir.
- Motorun sonuçlarına göre ekranı günceller.
- Oyun kurallarını ikinci kez ve farklı biçimde uygulamaz.
- Klavye erişimi, odak yönetimi, mobil görünüm ve erişilebilir adları destekler.

### 3.4 Kayıt ve yükleme
- Kayıt verisi açık bir şema ve sürüm numarası taşımalıdır.
- Yüklenen veri kullanılmadan önce yapısal ve anlamsal doğrulamadan geçmelidir.
- Bozuk veya desteklenmeyen kayıt uygulamayı çökertmemelidir.
- Eski kayıt biçimleri için gerekiyorsa açık geçiş (migration) işlevi tanımlanmalıdır.
- Depolama hataları sessizce yutulmamalı; kullanıcıya uygun geri bildirim verilmelidir.

### 3.5 Efektler
Ses, animasyon ve konfeti oyun kurallarından bağımsız olmalıdır. Efektlerin başarısız olması hamle veya oyun durumunu bozmamalıdır.

## 4. Veri ve durum ilkeleri

- Tahta durumu tek ve tutarlı bir doğruluk kaynağı olmalıdır.
- Hamle uygulama ve geri alma aynı durum modelini kullanmalıdır.
- Kazanan, beraberlik ve hamle sırası birbiriyle çelişen durumlara girememelidir.
- Tekrar sayımı hem tahta konumunu hem de hamle sırasını dikkate almalıdır.
- Arayüz, oyun durumunu doğrudan ve kontrolsüz biçimde değiştirmemelidir.

Kayıt şeması sürümlüdür. Yerel saat verisi schemaVersion 2 ile saklanır; schemaVersion 0/1 kayıtları varsayılan 3+5 zaman kontrolüne ve geri alma geçmişinde saat anlık görüntülerine yükseltilir. İlerideki şema değişiklikleri ayrıca geriye dönük uyumluluk testi gerektirir.

### 4.1 Oyun saati ve çevrim içi otorite

- Yerel modlarda her oyuncunun ayrı kalan süresi vardır. Yalnızca sırası gelen tarafın saati azalır.
- Zaman kontrolü dört sabit seçenekten biridir: 1+2, 3+5 (varsayılan), 5+5 veya 10+5. Süreler dakika, eklemeler saniye cinsindendir.
- Geçerli hamle tamamlandığında hamleyi yapan oyuncunun saatine ekleme eklenir; ardından rakibin saati başlar.
- Süre sıfıra geldiğinde oyun süre nedeniyle sona erer ve diğer oyuncu kazanır. Normal galibiyet veya beraberlikte iki saat durur.
- Yerel kayıt şeması seçilen zaman kontrolünü, her iki oyuncunun kalan süresini, çalışan tarafı ve başlama zamanını taşır. Eski kayıtlar 3+5 varsayılanıyla yükseltilir.
- Çevrim içi modda saat tek otorite olarak Supabase Edge Function tarafından hesaplanır. clock_state ile tahta durumu aynı sürüm kontrollü veritabanı güncellemesinde tutulur; istemci yalnızca sunucudan gelen süreyi görüntüler.
- Çevrim içi oda saati ikinci oyuncu katıldığında başlar. Yenileme/yeniden bağlanma sunucu saatini geri yükler; istemci saati sonucu belirleyemez.
- Migration 202612050002_chess_clocks.sql, mevcut odalara varsayılan 3+5 saat durumunu ekler.

## 5. Test mimarisi

### Birim testleri
- Başlangıç tahtası ve taş sayıları.
- Yatay, dikey ve çapraz hamleler.
- Taş engelleme ve taş alamama.
- Dört taşlık kazanma çizgileri.
- Hamlesiz kalma ve üçlü tekrar beraberliği.
- Hamle uygulama ve geri alma.

### Yapay zekâ testleri
- Üretilen her hamlenin yasal olması.
- Anlık kazanma fırsatının kaçırılmaması.
- Rakibin anlık kazanma tehdidinin engellenmesi.
- Minimax sonuçlarının doğruluk senaryolarında karşılaştırılması.
- Zorluk seviyelerinin sabit test konumları ve ölçümlerle değerlendirilmesi.
- Arama süresi ve arayüz yanıtlılığının ölçülmesi.

### Entegrasyon ve tarayıcı testleri
- Kayıt, yenileme ve yükleme.
- Bitmiş oyunun yeniden açılması.
- Geri alma, ipucu ve yeni oyun akışları.
- Masaüstü ve dar mobil ekranlar.
- Klavye ile kullanım ve ekran okuyucu temel kontrolleri.

## 6. Güvenilirlik ve hata yönetimi

- Kullanıcı verisi güvenilir kabul edilmemelidir; kayıtlar doğrulanmalıdır.
- Beklenmeyen hatalar sessizce yok sayılmamalıdır.
- Hata mesajları teknik ayrıntıları kullanıcıya gereksiz yere açığa çıkarmadan sorunu açıklamalıdır.
- Oyun motoru hatası, kayıt hatası ve görsel efekt hatası birbirinden ayrılmalıdır.
- Geliştirme sırasında kaynak prototip ve bilinen iyi sürüm korunmalıdır.

## 7. Güvenlik ve bağımlılıklar

- Gereksiz harici bağımlılık eklenmemelidir.
- Dinamik kod çalıştırma yaklaşımlarından kaçınılmalıdır.
- Kullanıcı girdileri HTML olarak güvenli biçimde işlenmelidir.
- Harici kaynaklar ve yazı tipleri belgelenmeli; çevrimdışı davranış ayrıca değerlendirilmelidir.

## 8. Aşamalı geliştirme sırası

1. Mevcut prototipi değiştirmeden koru ve temel davranışları doğrula.
2. Oyun kuralları için otomatik testler oluştur.
3. Kayıt/yükleme doğrulamasını ve hata yönetimini güçlendir.
4. Yapay zekâ doğruluğunu ve performansını ölç.
5. Erişilebilirlik ve mobil tarayıcı testlerini tamamla.
6. Ölçüm ve test sonuçları gerektiriyorsa modülerleştirme yap.

Her aşama ayrı değişiklik kümesi ve anlaşılır commit mesajıyla kaydedilmelidir. Davranışı etkileyen değişiklikler ilgili kabul ölçütleriyle test edilmeden tamamlanmış sayılmaz.

## 9. Mimari değişiklik kontrolü

Bir mimari değişiklikten önce:
- Etkilenen sorumluluk ve dosyalar belirlenir.
- Mevcut davranışa etkisi açıklanır.
- Geri dönüş yolu korunur.
- Uygun testler tanımlanır.

Bir değişiklikten sonra:
- Test sonuçları kaydedilir.
- Belgeler güncellenir.
- Bilinen sorunlar ve ertelenen işler durum belgesine aktarılır.

**Not:** Bu belge hedef mimariyi ve geliştirme ilkelerini tanımlar. Mevcut prototipin tamamının bu hedefe şimdiden uyduğu iddia edilmemektedir.
