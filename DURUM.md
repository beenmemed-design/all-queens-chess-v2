# ALL QUEENS CHESS — PROJE DURUMU

**Durum kaydı:** v039  
**Güncelleme tarihi:** 2026-12-05  
**Depo:** `beenmemed-design/all-queens-chess-v2`  
**Ana dal:** `main`  
**Kaynak kodun taşındığı eski dal:** `codex/ac026-ai-calibration-fix`


## 0. Kısa özet

- Yeni depo, eski depodaki All Queens Chess uygulaması ve Playwright test altyapısıyla oluşturuldu.
- Uygulamanın ana arayüzü `index.html` içinde gömülü CSS/JavaScript ile çalışır; çevrim içi oyun istemcisi `multiplayer-client.js` ve Supabase Edge Function modülleriyle desteklenir.
- Ana CI; Playwright testleri, bağımlılık/gizli bilgi güvenlik taraması ve `ci-gate` işlerinden oluşur.
- **Main üzerindeki en son doğrulanmış başarılı CI:** #73; PR #16 merge commit'i `ebd264ebb8fc5bca23c913a4a9154124a5fe5de9` için `Playwright Tests`, `security-scan` ve `ci-gate` işlerinin tamamı başarılıdır. 222 benzersiz test toplandı; 214 geçti, 8 geçerli şekilde atlandı, 0 başarısız, 0 flaky, 0 kesildi ve 0 retry oluştu.
- **PR #15 birleştirildi:** 2026-12-05 tarihinde `f2fee2ae6ab4b7471a22af0717c3f99f9e618cca` merge commit'i main'e alındı. Satranç saatleri ve yerel seri galibiyet skoru artık main kapsamındadır.
- **PR #15 CI:** CI #70, PR HEAD `ff009bce8733079b042845a59336d8cbc2b88478` için Playwright Tests, security-scan ve ci-gate kontrollerini 3/3 başarılı tamamladı. Merge sonrası main CI #71 ayrıca başarılıdır.
- **Tam depo bağımsız denetimi:** AUDITOR, PR #16 merge commit'i `ebd264ebb8fc5bca23c913a4a9154124a5fe5de9` üzerinde tam depo incelemesi yaptı ve `KALDI` kararı verdi. 3 doğrudan kod/UX bulgusu (yerel modda çevrim içi düğmelerin görünmesi, bitmiş oyunda Geri Al'ın skoru bozması, çevrim içi durum satırında gerçek adların kullanılmaması), 2 düşük öncelikli kod/istemci bulgusu, 1 oda temizliği işletim kararı ve 1 dokümantasyon/PR hijyeni bulgusu raporlandı. Düzeltmeler PR #17 ve PR #18'de hazırlanıyor; henüz main'e alınmadı.
- **Canlı çevrim içi kurulum:** Supabase migration uygulaması, Edge Function deploy ve iki gerçek cihazla Realtime/RLS doğrulaması henüz yapılmış sayılmaz.
- **İnsan görsel kabulü:** Güncel zaman kontrolleri, oyuncu kartları/seri skorları ve mobil yerleşim için depo sahibinin gerçek tarayıcı kontrolü beklenmektedir.
- **Mimari belge temizliği:** GitHub dosya eki bağlantısı main üzerindeki commit `6c768c3606b118ea90c784c9200544d0173ae4c1` ile kaldırıldı.
- **Dokümantasyon düzenlemesi:** README giriş/depo yapısı PR #6 ile güncellendi; PR #6, 2026-12-03 tarihinde `2a46caef8f775ada0023102d82fb9e73af24aa97` merge commit'iyle birleştirildi. ARCHITECTURE.md ilk satırındaki ek bağlantı daha önce `6c768c3` commit'inde temizlenmişti.
- **Depo koruması:** `main` için son kaydedilmiş Ruleset incelemesinde etkin `protect-main` ID `28685969`; PR zorunluluğu, `deletion`, `non_fast_forward` ve üç zorunlu CI kontrolü içeriyordu. Bu ayarların kaydı 2026-12-04 tarihli doğrulamadır; v038 görevi sırasında kurallar değiştirilmedi.
- **PR #2:** Güncel `main` ile ayrıştığı ve açıklaması eskidiği için kapatıldı; birleştirilmedi. Kaynak dalı `migration/bootstrap-lockfile` tarihçe için korunuyor.
- **PR #14:** PR #16 merge sonrası geçersiz kaldığından 2026-12-05 tarihinde kapatıldı; birleştirilmedi.
- **PR #17:** Köşe başlangıç düzenini kaldırır; [PR #17](https://github.com/beenmemed-design/all-queens-chess-v2/pull/17). CI #75 Playwright Tests başarılı, security-scan npm audit uç noktasının `UNKNOWN` hatası nedeniyle başarısız oldu (ilk yeniden deneme de aynı servis hatasını verdi); ek yeniden deneme başlatıldı. PR açık, birleştirilmedi.
- **PR #18:** AUDITOR bulgularının kod/test/dokümantasyon düzeltmeleri; [PR #18](https://github.com/beenmemed-design/all-queens-chess-v2/pull/18). Güncel HEAD ve CI sonuçları PR açıklamasındaki güncel kanıt bölümünden izlenir. PR açık, birleştirilmedi.
- **Windows EXE / Android:** Bu depoda henüz paket oluşturulmamıştır.
- **AI genel güç sıralaması:** Yeterli çeşitlilikte oyun ve başlangıç konumuyla kanıtlanmış değildir.


## 1. Main dalındaki doğrulanmış dosya envanteri

Aşağıdaki dosya ve modüller 2026-12-05 tarihinde GitHub API üzerinden `main` dalında doğrulanmıştır.

### Uygulama ve test
- [x] `index.html` — yerel oyun, AI, arayüz, oyuncu saatleri ve yerel seri skor görünümü.
- [x] `multiplayer-client.js` — Supabase çevrim içi oda istemcisi, Realtime ve sunucu saat eşitlemesi.
- [x] `package.json`
- [x] `package-lock.json`
- [x] `playwright.config.js`
- [x] `tests/game.spec.js`
- [x] `tests/multiplayer.spec.js`
- [x] `tests/multiplayer-integration.spec.js`
- [x] `.gitignore`

### Sunucu ve veritabanı
- [x] `supabase/functions/multiplayer/index.ts`
- [x] `supabase/functions/_shared/game-rules.mjs`
- [x] `supabase/functions/_shared/clock-rules.mjs`
- [x] `supabase/functions/_shared/multiplayer-handler.mjs`
- [x] `supabase/migrations/202612050001_online_multiplayer.sql`
- [x] `supabase/migrations/202612050002_chess_clocks.sql`

### Ajan ve depo yönetişimi
- [x] `AGENTS.md`
- [x] `DEV.md`
- [x] `AUDITOR.md`
- [x] `.github/CODEOWNERS`
- [x] `.github/dependabot.yml`
- [x] `.github/pull_request_template.md`

### Mimari ve proje belgeleri
- [x] `README.md`
- [x] `ARCHITECTURE.md`
- [x] `SPEC.md`
- [x] `DURUM.md`

### GitHub Actions
- [x] `.github/workflows/ci.yml` — ana CI iş akışı.
- `.github/workflows/generate-lockfile.yml` — [PR #5](https://github.com/beenmemed-design/all-queens-chess-v2/pull/5) ile main'den kaldırıldı; `package-lock.json` korunuyor.
- `tests.yml` eski iş akışı yeni depoya taşınmadı; test işlevleri yeni `ci.yml` tarafından karşılanıyor.

### Bilinçli olarak taşınmayan standart belgeleri
Aşağıdaki üç dosya `main` dalında bulunmuyor:
- `standards/AI_ANAYASA.md`
- `standards/DURUM_SABLON.md`
- `standards/YZSS_KURALLARI.md`

Depo sahibi, yeni düzende yalnızca iki ajan (CODEX-DEV ve CODEX-AUDITOR) kullanılması ve yönetişim dosyalarının gereksiz çoğaltılmaması kararını verdi. Bu üç belgenin taşınmaması mevcut karardır; aktarım bekleyen iş olarak listelenmemelidir. PR #2'nin eski kaynak dalında bu belgeler bulunduğundan PR'ın birleştirilmesi mevcut kararla çelişen dosyaları yeniden ekleyebilir.


## 2. CI ve test doğrulaması

### Main üzerindeki son başarılı CI

**CI #73 — 2026-12-05 (push / main)**  
Commit / CI Tested SHA: `ebd264ebb8fc5bca23c913a4a9154124a5fe5de9`  
Sonuç: **3/3 iş başarılı**
- Playwright Tests: success
- security-scan: success
- ci-gate: success

Benzersiz Playwright test özeti (retry hariç):
- Toplanan: 222
- Çalışan: 214
- Passed: 214
- Failed: 0
- Flaky: 0
- Skipped: 8
- Interrupted: 0 (DidNotRun=0)
- Retry denemeleri: 0

Çalışma: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47564755679

CI #73 push olayıdır. Bu nedenle Base SHA ve PR HEAD SHA uygulanamaz; CI Tested SHA yukarıdaki main commit'idir.

### PR #16 ve merge sonrası ek CI kanıtları

- **PR #16:** `DURUM.md` v038 güncellemesi birleştirildi. Base SHA `f2fee2ae6ab4b7471a22af0717c3f99f9e618cca`; PR HEAD `ad7477ca2be853a9ae8d1c39665f0e3597c1e91e`; merge commit `ebd264ebb8fc5bca23c913a4a9154124a5fe5de9`. https://github.com/beenmemed-design/all-queens-chess-v2/pull/16
- **CI #72 — PR #16:** Playwright Tests, security-scan ve ci-gate 3/3 başarılı. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47563992854
- **CI #73 — PR #16 merge sonrası main:** 3/3 başarılı, test özeti 222/214/0 failed/0 flaky/8 skipped/0 interrupted/0 retry. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47564755679

### PR #15 ve merge sonrası ek CI kanıtları

- **CI #70 — PR #15:** PR HEAD `ff009bce8733079b042845a59336d8cbc2b88478`; Playwright Tests, security-scan ve ci-gate 3/3 başarılı. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47558977167
- **CI #71 — merge sonrası main:** PR #15 merge commit'i `f2fee2ae6ab4b7471a22af0717c3f99f9e618cca`; 3/3 başarılı ve 222/214/0/0/8/0/0 test metrikleri yukarıda kaydedildi. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47562966750
- **CI #66 — PR #15'in önceki saat özelliği sürümü:** PR HEAD `311764b5e246045e433f14487a6b3720813c9778`, CI Tested SHA `01bc429546c789455b0f25b99ed78cfb6629ea35`; 3/3 iş başarılı, 219 toplandı, 211 geçti, 0 başarısız, 0 flaky, 8 atlandı, 0 kesinti ve 0 retry. Bu koşum seri skor özelliği henüz eklenmeden önceki HEAD'i doğrular. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47556015308
- **CI #29 — eski main doğrulaması:** commit `c4b8408b2ef01d6f7c75f05c5e644bd491c9003f`, 3/3 başarılı. CI #71 daha yeni main doğrulaması olduğundan #29 artık son başarılı CI değildir. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47179165053

### Önceki merge sonrası ve PR bazlı tarihsel kanıtlar

- **CI #28 — main push:** PR #6 merge commit'i `2a46caef8f775ada0023102d82fb9e73af24aa97`; 3/3 iş başarılı. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47179082714
- **CI #27 — PR #6:** PR HEAD `c7ecdeaa53e4bdee1465aea3a795fca4a2e03196`; 3/3 iş başarılı. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47176135259
- **CI #24 — PR #5:** `cancelled`; başarılı test kanıtı olarak sayılmaz. PR #5'in merge commit'i sonrasında main CI #29, son durumu 3/3 başarılı olarak doğrulamıştır. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47174969226

Önceki başarılı main doğrulamaları:
- CI #23 — commit `6c768c3606b118ea90c784c9200544d0173ae4c1`: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47174952472
- CI #18 — commit `10ea8e8e98a2fbdc18ff77126782fb303c8c8c69`: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47168322125
- CI #17 — commit `ab130c13e39d3d3a9874ac65eef66a0054f5c78f`: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47146719326
- CI #16 — commit `ceb6b5038f6945caf280260b814d9a173bc9e68a`: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47145405828

### Eski kaynak dalındaki tarihsel test kanıtı

Eski depodaki kaynak dalında CI #107 için PR #2 açıklamasında 102 test yürütmesi, 94 passed ve 8 skipped bilgisi verilmiştir. Bu tarihsel kaynak kanıtıdır; yeni deponun güncel CI sonucu değildir. Eski depo silindiğinden bu bağlantının erişilebilirliği garanti edilmez.


## 3. Projenin teknik çerçevesi

- 5×5 tahtada iki tarafın vezir taşlarıyla oynadığı strateji oyunu.
- Dört aynı renk taşın yatay, dikey veya çapraz kesintisiz çizgide hizalanması kazanma koşuludur.
- Yerel iki oyunculu ve insan-yapay zekâ modları bulunur; ayrıca Supabase tabanlı çevrim içi oda altyapısı vardır.
- Ana arayüz `index.html` içindedir; çevrim içi istemci `multiplayer-client.js` dosyasındadır.
- Yerel oyun ve tarayıcı ayarları `localStorage` kullanır.
- Yerel oyun kayıtları satranç saati durumunu da saklar; kayıt şeması schemaVersion 2'dir. Eski kayıtlar varsayılan 3+5 zaman kontrolüne yükseltilir.
- Zaman kontrolü seçenekleri 1+2, 3+5 (varsayılan), 5+5 ve 10+5'tir. Her oyuncunun bağımsız saati vardır; geçerli hamle sonrası hamleyi yapan tarafa ek süre eklenir.
- Yerel iki oyunculu ve AI maçlarının galibiyet serisi skorları `all_queens_chess_scores_v1` ayrı localStorage kaydında tutulur. Beraberlik skor kazandırmaz; sıfırlama açık onay ister. Çevrim içi modda ortak skor olmadığı için yerel skorlar gizlenir.
- Çevrim içi saat hesabının otoritesi Supabase Edge Function'dır. Saat ikinci oyuncu katıldığında başlar; hamle ve clock_state aynı sürüm kontrollü sunucu güncellemesiyle saklanır.
- Çevrim içi oda ve saat kalıcılığı için `supabase/migrations/202612050001_online_multiplayer.sql` ve `supabase/migrations/202612050002_chess_clocks.sql` migration'ları gerekir. Canlı Supabase projesinde uygulanıp uygulanmadıkları CI kaydından çıkarılamaz.
- Test altyapısı Playwright ile Chromium, Firefox ve WebKit projelerini çalıştırır.
- CI ortamında Node.js 22 ve Ubuntu 24.04 kullanılır.
- Paketleme hedefleri (Windows EXE ve Android uygulaması) henüz uygulanmamıştır.

## 4. AI geliştirme durumu — kaynak dalından devralınan

Eski kaynak dalının 2026-11-22 tarihli v031 kaydına göre:
- AI'nın anlık kazanma ve zorunlu savunma davranışları için taktik testler bulunuyordu.
- Tekrarlanan konum ve üçlü tekrar beraberliği dikkate alınıyordu.
- Test ölçümü kapalıyken üretim aramasında saat/sayaç ölçüm maliyeti kaldırılmıştı.
- Üç zorluk seviyesi, iki seed ve oturma değişimiyle 12 tamamlanmış oyunda karşılaştırılmıştı.
- Genel zorluk sıralaması için örneklem yeterli değildi.

Bu bölüm eski kaynak kaydını özetler; yeni depoda yeniden yapılmış AI performans ölçümü değildir.


## 5. Açık işler ve karar bekleyen konular

1. [x] README.md oyun tanımı ve Depo Yapısı bölümü PR #6 ile güncellendi ve birleştirildi.
2. [x] ARCHITECTURE.md ilk satırındaki GitHub user-attachment bağlantı kalıntısı main üzerindeki `6c768c3` commit'iyle kaldırıldı.
3. [x] `protect-main` Ruleset'i ID `28685969` etkin ve varsayılan dalı (`main`) hedefli; `pull_request` kuralı, `required_approving_review_count=0`, `dismiss_stale_reviews_on_push=true`, `require_code_owner_review=false`, üç zorunlu status check ve `deletion` / `non_fast_forward` kuralları 2026-12-04 tarihinde API ile doğrulandı. Bağımsız CODEOWNER incelemesi kararı ayrı madde 4'te bekliyor.
4. [ ] CODEOWNER incelemesini teknik olarak uygulanabilir kılacak, PR sahibinden farklı bağımsız GitHub reviewer hesabı/ekibi belirlenmeli.
5. [x] PR #2 kapatıldı ve birleştirilmedi; `migration/bootstrap-lockfile` dalı tarihçe için korunuyor.
6. [x] Geçici `generate-lockfile.yml` workflow'u PR #5 ile kaldırıldı; `package-lock.json` korundu.
7. [ ] AI genel güç sıralamasını daha geniş stratejik konumlar, açılış çeşitliliği ve daha fazla tamamlanmış oyunla yeniden değerlendir.
8. [ ] Windows EXE ve Android paketleme çalışmasını ayrıca planla.
9. [x] Tam depo bağımsız AUDITOR denetimi main `ebd264ebb8fc5bca23c913a4a9154124a5fe5de9` üzerinde yapıldı; karar `KALDI`. Bulgular PR #17 ve PR #18'de düzeltiliyor. Yeni nihai denetim, bu PR'lar main'e alındıktan sonra güncel HEAD için tekrarlanmalı.
10. [ ] PR #17 (Köşe başlangıç düzeninin kaldırılması) zorunlu CI ve güvenlik kontrolleri başarılı olduktan sonra Ürün Sahibi tarafından incelenip birleştirilmeli.
11. [ ] PR #18 (AUDITOR kod/UX bulguları ve dokümantasyon düzeltmeleri) PR #17 main'e alındıktan sonra güncel main tabanına göre tekrar doğrulanmalı, bağımsız AUDITOR denetiminden geçmeli ve Ürün Sahibi tarafından incelenmeli.
12. [ ] Supabase migration `202612050001_online_multiplayer.sql` ve `202612050002_chess_clocks.sql` canlı projeye uygulanmalı; `multiplayer` Edge Function deploy edilmeli ve `ALLOWED_ORIGIN` / sunucu secret ayarları doğrulanmalı.
13. [ ] İki gerçek cihazla çevrim içi Realtime, saat eşitlemesi, hamle çakışması ve RLS davranışı doğrulanmalı.
14. [ ] Depo sahibi gerçek tarayıcıda yerel modda online oda düğmelerinin gizlendiğini, oyuncu kartları/seri skorları, dört saat seçeneği, timeout penceresi ve mobil yerleşimi görsel olarak kabul etmeli.
15. [ ] PR #17 security-scan npm audit servis hatası nedeniyle doğrulanamadı; GitHub Actions servis/registry yanıtı düzeldikten sonra güvenlik işi yeniden başarılı olmalı.

## 6. Depo koruması — doğrulanmış mevcut durum

GitHub API'den 2026-12-04 tarihinde alınan Ruleset listesi ve ayrıntılarından doğrulanan sonuç:

**API erişim notu:** İstenen `GET /repos/beenmemed-design/all-queens-chess-v2/rules/branches/main` uç noktası bu oturumdaki GitHub bağlantısının URL izin filtresi tarafından reddedildi. Bunun yerine `GET /repos/beenmemed-design/all-queens-chess-v2/rulesets` ve iki Ruleset'in ID ayrıntıları okundu. Aşağıdaki ayarlar bu API yanıtlarından doğrudan doğrulandı.

- **Etkin Ruleset:** `protect-main`, ID `28685969`, enforcement `active`. `conditions.ref_name.include=["~DEFAULT_BRANCH"]` ve `exclude=[]`; depodaki varsayılan dal `main` olduğundan bu Ruleset `main` dalını hedefliyor.
- **Dal kuralları:** `deletion` ve `non_fast_forward`; dal silme ve force-push korumaları etkin.
- **PR kuralı (`pull_request`):** `required_approving_review_count=0`; `dismiss_stale_reviews_on_push=true`; `require_code_owner_review=false`. Dolayısıyla PR zorunlu, ancak zorunlu onay sayısı sıfır ve CODEOWNER onayı zorunlu değil.
- **Zorunlu kontroller (`required_status_checks`):** `Playwright Tests`, `security-scan` ve `ci-gate`.
- **Eski Ruleset:** `main-protection`, ID `28666207`, enforcement `active` olarak hâlâ mevcut. `conditions.ref_name.include` ve `exclude` dizileri boş; kural listesi yalnızca `deletion` ve `non_fast_forward` içeriyor. Bu Ruleset üzerinde değişiklik yapılmadı.
- `CODEOWNERS` dosyasının varlığı tek başına zorunlu CODEOWNER incelemesi oluşturmaz; etkin `protect-main` kuralında `require_code_owner_review=false` olarak dönüyor.

### Kalan yönetişim kararı

- `require_code_owner_review=false` ve `required_approving_review_count=0`; bu nedenle bağımsız CODEOWNER/reviewer düzeni netleştirilene kadar PR'larda zorunlu insan onayı uygulanmıyor.
- Bağımsız reviewer hesabı veya ekibi belirleme işi Bölüm 5, madde 4'te bekliyor.
- `dismiss_stale_reviews_on_push=true` ayarı etkin; yeni commit gönderildiğinde mevcut onaylar düşürülüyor.

**Not:** Bu kayıt güncellenirken GitHub Ruleset veya branch protection ayarlarında değişiklik yapılmadı; yalnızca mevcut ayarlar okundu.

## 7. Kapatılan PR #2 ve geçici workflow incelemesi

PR: https://github.com/beenmemed-design/all-queens-chess-v2/pull/2

2026-12-03 tarihinde doğrulanan durum:
- Başlık: `Initial V2 import: All Queens Chess application and project docs`
- Durum: closed; merged değil. Kapatma tarihi: 2026-12-03.
- Base: `main`; PR Base SHA: `e1f89d637330b10d118c408695d47a5599d2be73`.
- Head: `migration/bootstrap-lockfile`; PR HEAD SHA: `b5bc2aae7ec9facf673cce015b47375290325d68`.
- Kapatılmadan önce PR API yanıtı: `mergeable=false`, `mergeable_state=dirty`.
- Compare API: dal, güncel `main` dalının 13 commit gerisinde ve 7 commit ilerisinde; ortak taban `e1f89d637330b10d118c408695d47a5599d2be73`.
- PR açıklamasındaki CI ve standart belgelerle ilgili eski ifadeler güncel main durumunu yansıtmıyordu; PR kapatıldı ve birleştirilmedi.

### Geçici workflow

`.github/workflows/generate-lockfile.yml` artık güncel `main` dalında bulunmuyor. Dosya yalnızca bu kaldırma işini içeren [PR #5](https://github.com/beenmemed-design/all-queens-chess-v2/pull/5) ile silindi.

- PR #5: merged — 2026-12-03 18:54:56.
- PR #5 HEAD SHA: `628b10f5246d099161186e3b89eacf9dfa3fa191`.
- PR #5 merge commit: `c4b8408b2ef01d6f7c75f05c5e644bd491c9003f`.
- PR #5 diff yalnızca `.github/workflows/generate-lockfile.yml` dosyasının kaldırılmasını içeriyordu.
- PR #5 için PR workflow'u CI #24 `cancelled` oldu; bu koşum başarı olarak gösterilmez. Merge sonrası main CI #29, merge commit'ini 3/3 başarılı işle doğruladı.
- `package-lock.json` main'de korunuyor.
- Issue #4'te yalnızca bu workflow dosyasının kaldırılması için Ürün Sahibinin ön onay yorumu kaydedildi: https://github.com/beenmemed-design/all-queens-chess-v2/issues/4#issuecomment-7388268294
- PR #6, 2026-12-03 18:54:29'da `2a46caef8f775ada0023102d82fb9e73af24aa97` merge commit'iyle birleştirildi; PR HEAD `c7ecdeaa53e4bdee1465aea3a795fca4a2e03196`.
- `migration/bootstrap-lockfile` dalı silinmedi; tarihçe için korunmaktadır.


## 8. PR #15 — satranç saatleri ve yerel seri skoru

PR: https://github.com/beenmemed-design/all-queens-chess-v2/pull/15

2026-12-05 tarihinde doğrulanan durum:
- Başlık: `feat: add chess clocks to every game mode`
- Durum: **merged**.
- Base SHA: `25104d7b573ee702f8ce8bcbf457f10a696cf1af`.
- PR HEAD SHA: `ff009bce8733079b042845a59336d8cbc2b88478`.
- Merge commit ve yeni main HEAD: `f2fee2ae6ab4b7471a22af0717c3f99f9e618cca`.
- PR CI #70: üç zorunlu iş (Playwright Tests, security-scan, ci-gate) başarılı.
- Merge sonrası main CI #71: üç zorunlu iş başarılı; test sayıları Bölüm 2'de kayıtlıdır.

### Birleştirilen işlevler
- Dört zaman kontrolü (1+2, 3+5 varsayılan, 5+5, 10+5), bağımsız oyuncu saatleri, hamle başına ek süre ve süre aşımı sonucu.
- Yerel oyunlarda saat durumunun kayıt/yükleme ve eski kayıt migration'ı.
- Çevrim içi saatin sunucu tarafında hesaplanması; ikinci oyuncu katıldığında başlaması; hamle ve clock_state'in sürüm kontrollü güncellemesi.
- Yerel ve AI galibiyetlerinde renk bazlı seri skor artışı; beraberlikte puan verilmemesi; skorun tarayıcıda kalıcı tutulması; onaylı sıfırlama.
- Çevrim içi modda ortak skor henüz desteklenmediğinden yerel seri skorlarının gizlenmesi.

### Bağımsız denetim kapsamı ve canlı doğrulama
- Önceki bağımsız `GEÇTİ` raporu yalnızca PR HEAD `311764b5e246045e433f14487a6b3720813c9778` için geçerliydi; bu rapor güncel main kapsamına taşınmadı.
- Tam depo denetimi 2026-12-05 tarihinde main HEAD `ebd264ebb8fc5bca23c913a4a9154124a5fe5de9` üzerinde yapıldı ve `KALDI` kararı verildi. Doğrudan kullanıcı etkili kusurlar ile düşük önem düzeyli bakım/dokümantasyon bulguları raporlandı.
- Düzeltmeler PR #17 ve PR #18'de hazırlanıyor. Her iki PR da açık ve main'e birleştirilmemiştir. Bu nedenle denetim bulgularının giderildiği henüz main üzerinde doğrulanmış değildir.
- PR #15 ve PR #16 merge commit'i `ebd264...` CI #73'te 3/3 başarılı kontrol aldı; bu, bağımsız AUDITOR yeniden denetiminin veya canlı Supabase kurulum testinin yerine geçmez.
- Canlı Supabase migration/deploy, iki cihazlı Realtime/RLS testi ve insan görsel kabulü tamamlanmış sayılmaz.

## 9. Korunan kararlar ve güvenlik sınırları

- Eski depo silinmiştir; yeni `all-queens-chess-v2` etkin depodur.
- Sistemde yalnızca iki ajan vardır: CODEX-DEV ve CODEX-AUDITOR.
- AUDITOR bağımsız ve salt okunur kalır; kod değiştirmez, commit/push yapmaz, PR onaylamaz veya birleştirmez.
- DEV PR açabilir ve düzeltme yapabilir; hiçbir PR'ı onaylamaz veya birleştirmez.
- Kullanıcı açıkça izin vermeden ruleset/branch protection, erişim izinleri veya güvenlik ayarları değiştirilmez.
- Dosya, workflow, dal, PR veya depo silme/kapatma işlemleri yalnızca Ürün Sahibinin açık yetkisi kapsamında yapılır.
- Test edilmemiş davranış doğrulanmış olarak sunulmaz.
- Eski CI kanıtı yeni deponun güncel CI sonucu gibi gösterilmez.

## 10. DURUM.md güncelleme kuralı

- Önemli geliştirme, test, mimari veya depo taşıma aşamalarından sonra güncelle.
- Yalnızca doğrulanmış bilgileri kesin sonuç olarak yaz.
- CI sonucu için depo, run numarası, commit ve bağlantı belirt.
- Eski depodan devralınan kanıtı yeni depoda üretilmiş kanıttan açıkça ayır.
- Tamamlanan işleri işaretle; bekleyen işleri güncel tut.
- Belirsiz veya doğrulanmamış konuları açıkça etiketle.
- Belgeyi güncellemek tek başına kodun veya yayının onaylandığı anlamına gelmez.

---

**DURUM SONU v039**
