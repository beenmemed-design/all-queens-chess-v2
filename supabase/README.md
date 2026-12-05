# Supabase çevrim içi oyun kurulumu

Bu özellik Supabase Realtime Broadcast ve PostgreSQL üzerinde çalışan Edge Function kullanır. Tarayıcıdaki oyun kurallarını sunucuya güvenilir kabul ettirmez; her hamle sunucudaki `game-rules.mjs` tarafından yeniden doğrulanır.

## Gereksinimler

- Supabase projesi
- Supabase CLI
- Uygulamanın yayınlandığı tam origin (ör. `https://kullanici.github.io`)
- Tarayıcıya verilecek Project URL ve Publishable/anon key

**Önemli:** `service_role` anahtarı hiçbir zaman tarayıcıya, GitHub deposuna veya PR'a konulmaz. Yalnızca Supabase Edge Function ortam değişkeni olarak saklanır. Tarayıcıda yalnızca publishable/anon anahtar kullanılır.

## Kurulum

1. Supabase CLI ile projeye giriş yap ve bu depoyu çalışma dizinine al.
2. `supabase link --project-ref <PROJECT_REF>` komutuyla projeyi bağla.
3. `supabase db push` ile bekleyen migration'ları uygula. İlk kurulumda `202612050001_online_multiplayer.sql` oda tablosunu/RLS'yi, `202612050002_chess_clocks.sql` ise kalıcı satranç saatini ekler. İkinci migration eski odalara da varsayılan 3+5 saat alanı ekler.
4. Supabase Dashboard → Edge Functions → Secrets bölümünde `SUPABASE_SERVICE_ROLE_KEY` ve `ALLOWED_ORIGIN` değerlerini ayarla. `ALLOWED_ORIGIN`, uygulamanın gerçek origin'i olmalıdır. Birden fazla origin virgülle ayrılabilir. Yerel geliştirme için varsayılan olarak `http://localhost:4173,http://127.0.0.1:4173` izinlidir.
5. `supabase functions deploy multiplayer` ile Edge Function'ı dağıt.
6. Uygulamayı HTTPS üzerinden yayınla veya yerel geliştirme sunucusuyla aç. Oyun paneline Project URL, publishable/anon key ve oyuncu adını gir.

## Satranç saati

- Her oyuncunun ayrı süresi vardır; sırası gelen oyuncunun saati işler.
- Oda oluşturulurken ev sahibi şu zaman kontrollerinden birini seçer: Yıldırım 1+2, Standart 3+5 (varsayılan), Rahat 5+5 veya Uzun 10+5.
- İlk oyuncunun saati, ikinci oyuncu odaya katıldığında başlar. Bekleyen oda süresiz olarak saat tüketmez.
- Her geçerli hamle sonrası sunucu hamleyi yapan oyuncunun kalan süresine seçilen ek süreyi ekler ve rakibin saatini başlatır.
- Süre dolumu, istemci geri sayımından değil Edge Function'ın sunucu saatinden belirlenir. Hamle ve saat aynı sürüm kontrollü veritabanı güncellemesinde kaydedilir.
- Sayfa yenileme ve yeniden bağlanma mevcut sunucu saatini geri yükler; tarayıcının yerel saati veya saat alanını değiştirmesi süre sonucunu değiştirmez.

## Oda akışı

- Oda sahibi 8 karakterli kod alır; ilk oyuncu A/kırmızı olur.
- İkinci oyuncu kodla katılır; B/siyah olur.
- Oda kimliği ve oyuncu token'ı her oyuncuya ayrı verilir. Veritabanında token'ın yalnızca SHA-256 özeti saklanır.
- Hamle sunucuya gönderilir. Sunucu oyuncu kimliğini, sırayı, taş sahipliğini, vezir hareketini, engelleri ve oyun sonunu kontrol eder.
- Hamle ve saat durumu, sürüm numarası karşılaştırılarak atomik biçimde kaydedilir. Eşzamanlı hamle çakışmasında istemci güncel tahta ve saati yeniden alır.
- Realtime kanalı yalnızca sürüm bildirimi yayınlar; tahta durumu oyuncu token'ı doğrulandıktan sonra Edge Function'dan alınır.
- Oda 24 saat sonra geçersiz olur. Süresi dolan satırlar `cleanup_expired_multiplayer_rooms()` fonksiyonuyla temizlenebilir.

### Süresi dolan odaların temizliği

Migration, otomatik zamanlayıcı (pg_cron veya harici scheduler) kurmaz. Başlangıç işletim kararı, gereksiz zamanlayıcı/altyapı eklememek için **elle bakım** yapmaktır. Yetkili Supabase SQL Editor oturumunda aşağıdaki sorgu çalıştırılarak silinen satır sayısı alınabilir:

```sql
select public.cleanup_expired_multiplayer_rooms();
```

Canlı kullanımda oda hacmi ve biriken süresi dolmuş satırlar izlenmeli; hacim düzenli bakımı gerektirirse ayrıca zamanlanmış görev planlanmalıdır. Bu depo değişikliği canlı projede otomatik bir temizleme görevi kurulduğu anlamına gelmez.

## Güvenlik sınırları ve canlı doğrulama

- Oda tablosunda RLS açıktır ve anon/authenticated için doğrudan tablo politikası yoktur.
- Edge Function, service-role anahtarını sunucu tarafında kullanır.
- Oyuncu token'ı bearer sırrıdır; tarayıcıdaki bu cihazın localStorage alanında yeniden bağlanma için tutulur. Tarayıcı profili paylaşılmamalı, cihaz güvenli tutulmalıdır.
- `ALLOWED_ORIGIN` dağıtım öncesi gerçek site origin'ine ayarlanmalıdır.
- Bu depodaki testler kural motorunu ve arayüzün yerel regresyonunu doğrular. Gerçek iki cihazlı Realtime, veritabanı migration'ı ve Edge Function uçtan uca testi ancak Supabase proje bilgileriyle dağıtım yapıldıktan sonra doğrulanabilir.
