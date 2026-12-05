# ALL QUEENS CHESS — PROJE DURUMU

**Durum kaydı:** v039  
**Güncelleme tarihi:** 2026-12-05  
**Depo:** `beenmemed-design/all-queens-chess-v2`  
**Ana dal:** `main`  
**Kaynak kodun taşındığı eski dal:** `codex/ac026-ai-calibration-fix`

## 0. Kısa özet

- Yeni depo, All Queens Chess uygulaması ve Playwright test altyapısının etkin V2 deposudur.
- Uygulamanın ana arayüzü ve oyun mantığı `index.html` içindedir; çevrim içi istemci `multiplayer-client.js` dosyasındadır.
- Ana CI; Playwright testleri, güvenlik taraması ve `ci-gate` kararından oluşur.
- **Güncel main HEAD:** `25104d7b573ee702f8ce8bcbf457f10a696cf1af` — PR #13 merge commit'i.
- **Main üzerindeki son CI:** CI #56, 2026-12-05, push/main. Playwright Tests ve security-scan başarılı; `ci-gate` bir flaky test nedeniyle başarısız. Ayrıntı ve makine sayıları Bölüm 2'dedir. [CI #56](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47535370373).
- **Main üzerindeki son tamamen başarılı CI:** CI #47, PR #12 merge commit'i `a5b7972736af6ca7bd30f6560c958d4b6ad86c28` üzerinde 3/3 başarılıdır. [CI #47](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47530389112).
- **PR #7 ve #8:** Görsel/arayüz ve proje dokümantasyonu aşamasının önceki merge kayıtları korunmuştur; ayrıntılar Bölüm 2'dedir.
- **PR #10:** Supabase tabanlı çevrim içi çok oyunculu altyapı, sunucu taraflı hamle doğrulaması ve veritabanı migration'ı eklendi; PR #10 merge commit'i `5b4e8473c8936ee933bd5c64c1eaddee5111ca51`, merge sonrası CI #43 3/3 başarılıdır.
- **PR #11 ve #12:** Kırmızı/siyah vezir tasarımları geri getirildi ve iyileştirildi; PR #12 ile başlangıç kare işaretleri kaldırıldı. PR #12 merge commit'i `a5b7972736af6ca7bd30f6560c958d4b6ad86c28`; CI #45 ve #47 3/3 başarılıdır.
- **PR #13:** Çok oyunculu senkronizasyon ve oturum korumaları, Edge Function handler test edilebilirliği ve çevrim içi akış testleri iyileştirildi. PR #13, 2026-12-05 tarihinde `25104d7b573ee702f8ce8bcbf457f10a696cf1af` merge commit'iyle birleştirildi. AUDITOR kararı GEÇTİ; PR CI #55 3/3 başarılıdır. Merge sonrası main CI #56'da ayrı bir flaky test tespit edilmiştir.
- **Test tabanı:** 63 benzersiz test tanımı, üç tarayıcı projesinde 189 CI testi olarak çalıştırılır. PR CI #55'te 181 passed / 8 skipped / 0 failed / 0 flaky / 0 retry; merge sonrası CI #56'da 180 passed / 1 flaky / 8 skipped / 0 failed / 1 retry raporlandı.
- **Çevrim içi oyunun canlı durumu:** Kod ve migration depoda bulunur; ancak gerçek Supabase projesi, Edge Function dağıtımı, iki cihazlı Realtime ve canlı RLS doğrulaması henüz yapılmamıştır. Çevrim içi özellik canlı kullanıma hazır olarak işaretlenmemelidir.
- **İnsan görsel kabulü:** PR #13'ün çevrim içi galibiyet/beraberlik ve yerel oyuna dönüş ekranları kullanıcı tarafından henüz görsel olarak kabul edilmemiştir.
- **Depo koruması:** `main` için önceki API kontrolünde `protect-main` Ruleset ID `28685969` etkin ve üç zorunlu CI kontrolü tanımlıdır. Bu ayarların son yeniden doğrulama tarihi Bölüm 6'da belirtilmiştir.
- **PR #2:** Güncel `main` ile ayrıştığı için kapatıldı; birleştirilmedi. Kaynak dalı tarihçe için korunuyor.
- **Windows EXE / Android:** Bu depoda henüz paket oluşturulmamıştır.
- **AI genel güç sıralaması:** Yeterli oyun ve başlangıç konumu örneklemiyle kanıtlanmış değildir.

## 1. Main dalındaki doğrulanmış dosya envanteri

Aşağıdaki envanter 2026-12-05 tarihinde GitHub API üzerinden PR #13 merge commit'i `25104d7b573ee702f8ce8bcbf457f10a696cf1af` üzerindeki `main` dalında doğrulanmıştır.

### Uygulama ve test
- [x] `index.html`
- [x] `package.json`
- [x] `package-lock.json`
- [x] `playwright.config.js`
- [x] `tests/game.spec.js`
- [x] `.gitignore`
- [x] `multiplayer-client.js`
- [x] `tests/multiplayer.spec.js`
- [x] `tests/multiplayer-integration.spec.js`

### Supabase ve çevrim içi oyun
- [x] `supabase/config.toml`
- [x] `supabase/README.md`
- [x] `supabase/migrations/202612050001_online_multiplayer.sql`
- [x] `supabase/functions/_shared/game-rules.mjs`
- [x] `supabase/functions/_shared/multiplayer-handler.mjs`
- [x] `supabase/functions/multiplayer/index.ts`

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

### Main üzerindeki en son CI koşumu

**CI #56 — 2026-12-05 (push / main)**  
Commit / CI Tested SHA: `25104d7b573ee702f8ce8bcbf457f10a696cf1af`  
Sonuç: **2/3 iş başarılı; ci-gate başarısız**
- Playwright Tests: success
- security-scan: success
- ci-gate: failure — bir benzersiz test flaky olarak işaretlendiği için CI kapısı geçmedi.

**Makine raporu — benzersiz testler:** Toplanan=189, Çalışan=181, Passed=180, Failed=0, Flaky=1, Skipped=8, Interrupted=0 (`DidNotRun=0`), Retry=1.  
Flaky test: `tests/multiplayer-integration.spec.js:177` — `online client joins an existing room as the black player` (Chromium). Playwright işi retry sonrası success olsa da makine raporundaki `Flaky=1` nedeniyle `ci-gate` başarısız oldu.

Çalışma: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47535370373

### Main üzerindeki son tamamen başarılı CI

**CI #47 — 2026-12-05 (push / main)**  
PR #12 merge commit'i: `a5b7972736af6ca7bd30f6560c958d4b6ad86c28`  
Sonuç: **3/3 iş başarılı**
- Playwright Tests: success
- security-scan: success
- ci-gate: success

Çalışma: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47530389112

### Merge sonrası ve PR bazlı ek kanıtlar

- **PR #13 — PR CI #55:** Base SHA `a5b7972736af6ca7bd30f6560c958d4b6ad86c28`; PR HEAD SHA `9b9419171223247899a066ea94f92f3722c0e1f5`; CI Tested SHA `4b06a9c61ec68330a4bd22b786b3ebab08559ca7`. Playwright Tests, security-scan ve ci-gate 3/3 success. Makine raporu: 189 toplandı, 181 passed, 8 skipped, failed/flaky/interrupted/retry=0. AUDITOR teknik kararı GEÇTİ; ham JSON artefaktı AUDITOR tarafından doğrudan okunamadığı için bu sınırlama denetim raporunda ayrıca belirtilmiştir. [PR #13](https://github.com/beenmemed-design/all-queens-chess-v2/pull/13) · [CI #55](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47533841877).
- **PR #13 merge sonrası CI #56:** Merge commit `25104d7b573ee702f8ce8bcbf457f10a696cf1af` üzerinde push/main koşumu; Playwright Tests ve security-scan success, ci-gate failure. Bir flaky Chromium testi ve bir retry vardır; bu koşum başarılı main CI olarak gösterilmez. [CI #56](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47535370373).
- **PR #12 merge sonrası CI #47:** `a5b7972736af6ca7bd30f6560c958d4b6ad86c28`; 3/3 success. [CI #47](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47530389112).
- **PR #11 merge sonrası CI #45:** `f462eb7250bd53bd41449b0df253bc0dcb0c9230`; 3/3 success. [CI #45](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47525024232).
- **PR #10 merge sonrası CI #43:** `5b4e8473c8936ee933bd5c64c1eaddee5111ca51`; 3/3 success. [CI #43](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47524033551).

- **CI #28 — main push:** PR #6 merge commit'i `2a46caef8f775ada0023102d82fb9e73af24aa97`; 3/3 iş başarılı. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47179082714
- **CI #27 — PR #6:** PR HEAD `c7ecdeaa53e4bdee1465aea3a795fca4a2e03196`; 3/3 iş başarılı. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47176135259
- **CI #24 — PR #5:** `cancelled`; başarılı test kanıtı olarak sayılmaz. PR #5'in merge commit'i sonrasında main üzerinde çalışan CI #29, son durumu 3/3 başarılı olarak doğrulamıştır. https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47174969226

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
- Yerel iki oyunculu ve insan-yapay zekâ modları bulunur.
- Çevrim içi çok oyunculu kod yolu Supabase Realtime ve sunucu tarafında hamle doğrulayan Edge Function kullanır; oda oluşturma/katılma, durum geri yükleme, hamle sürüm kontrolü ve oturum koruması kodlanmıştır.
- Canlı çevrim içi kullanım, Supabase projesi ve Edge Function dağıtımına bağlıdır; bunların gerçek ortam doğrulaması henüz yapılmamıştır.
- Uygulama tek HTML dosyasıdır; CSS ve JavaScript dosyanın içine gömülüdür.
- Tarayıcı depolaması için `localStorage` kullanılır.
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

**Aşama 1 — Yerel oyun, arayüz ve temel depo düzeni: TAMAMLANDI (teknik entegrasyon ve main CI #47'ye kadar olan doğrulama).** PR #8, Depo Sahibi tarafından merge edildi; merge commit'i `a17854ec7ee1ae91cfccbff754c84593fe66707f` üzerinde CI #36 3/3 başarılı tamamlandı. Sonraki PR #10–#12 merge push CI'ları da #43, #45 ve #47 üzerinde 3/3 başarılıdır. İnsan görsel kabuline ilişkin ayrı bir kayıt bulunmayan aşamalar için görsel kabul yapılmış olduğu varsayılmaz.

**Çevrim içi çok oyunculu altyapı: KOD MAIN'E ALINDI / CANLI DOĞRULAMA BEKLİYOR.** PR #10 ve #13 birleştirildi. PR #13 AUDITOR tarafından GEÇTİ aldı ve PR CI #55 3/3 başarılı oldu. Bununla birlikte merge sonrası main CI #56'da `tests/multiplayer-integration.spec.js:177` testi flaky olarak raporlandı ve ci-gate başarısız oldu. Canlı Supabase ve iki cihazlı gerçek Realtime/RLS testi yapılmadı.

1. [x] README.md oyun tanımı ve Depo Yapısı bölümü PR #6 ile güncellendi ve birleştirildi.
2. [x] ARCHITECTURE.md ilk satırındaki GitHub user-attachment bağlantı kalıntısı main üzerindeki `6c768c3` commit'iyle kaldırıldı.
3. [x] `protect-main` Ruleset'i ID `28685969` etkin ve varsayılan dalı (`main`) hedefli; `pull_request` kuralı, `required_approving_review_count=0`, `dismiss_stale_reviews_on_push=true`, `require_code_owner_review=false`, üç zorunlu status check ve `deletion` / `non_fast_forward` kuralları önceki API kontrolünde doğrulandı. Bağımsız CODEOWNER incelemesi kararı ayrı madde 4'te bekliyor.
4. [ ] CODEOWNER incelemesini teknik olarak uygulanabilir kılacak, PR sahibinden farklı bağımsız GitHub reviewer hesabı/ekibi belirlenmeli.
5. [x] PR #2 kapatıldı ve birleştirilmedi; `migration/bootstrap-lockfile` dalı tarihçe için korunuyor.
6. [x] Geçici `generate-lockfile.yml` workflow'u PR #5 ile kaldırıldı; `package-lock.json` korundu.
7. [ ] AI genel güç sıralamasını daha geniş stratejik konumlar, açılış çeşitliliği ve daha fazla tamamlanmış oyunla yeniden değerlendir.
8. [ ] Windows EXE ve Android paketleme çalışmasını ayrıca planla.
9. [ ] CI #56'da flaky işaretlenen `tests/multiplayer-integration.spec.js:177` — `online client joins an existing room as the black player` testinin kararsızlık kaynağını incele; test gevşetmeden veya atlatmadan nedeni gider ve main CI'da üç zorunlu işi yeniden doğrula.
10. [ ] Supabase projesini kur, migration `202612050001_online_multiplayer.sql` dosyasını uygula, `SUPABASE_SERVICE_ROLE_KEY` ve `ALLOWED_ORIGIN` sırlarını yalnızca sunucu tarafında ayarla ve `multiplayer` Edge Function'ı dağıt.
11. [ ] İki gerçek cihaz/tarayıcı oturumuyla oda oluşturma, katılma, karşılıklı hamle, yeniden bağlanma ve oyun sonu akışlarını; canlı Realtime ve RLS davranışını doğrula.
12. [ ] İnsan görsel kabulü yap: çevrim içi galibiyet/beraberlik penceresi, gerçek oyuncu adı, bağlantıyı kesme ve yerel oyuna dönüş ekranlarını kontrol et.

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

## 8. Korunan kararlar ve güvenlik sınırları

- Eski depo silinmiştir; yeni `all-queens-chess-v2` etkin depodur.
- Sistemde yalnızca iki ajan vardır: CODEX-DEV ve CODEX-AUDITOR.
- AUDITOR bağımsız ve salt okunur kalır; kod değiştirmez, commit/push yapmaz, PR onaylamaz veya birleştirmez.
- DEV PR açabilir ve düzeltme yapabilir; hiçbir PR'ı onaylamaz veya birleştirmez.
- Kullanıcı açıkça izin vermeden ruleset/branch protection, erişim izinleri veya güvenlik ayarları değiştirilmez.
- Dosya, workflow, dal, PR veya depo silme/kapatma işlemleri yalnızca Ürün Sahibinin açık yetkisi kapsamında yapılır.
- Test edilmemiş davranış doğrulanmış olarak sunulmaz.
- Eski CI kanıtı yeni deponun güncel CI sonucu gibi gösterilmez.

## 9. DURUM.md güncelleme kuralı

- Önemli geliştirme, test, mimari veya depo taşıma aşamalarından sonra güncelle.
- Yalnızca doğrulanmış bilgileri kesin sonuç olarak yaz.
- CI sonucu için depo, run numarası, commit ve bağlantı belirt.
- Eski depodan devralınan kanıtı yeni depoda üretilmiş kanıttan açıkça ayır.
- Tamamlanan işleri işaretle; bekleyen işleri güncel tut.
- Belirsiz veya doğrulanmamış konuları açıkça etiketle.
- Belgeyi güncellemek tek başına kodun veya yayının onaylandığı anlamına gelmez.

---

**DURUM SONU v039**
