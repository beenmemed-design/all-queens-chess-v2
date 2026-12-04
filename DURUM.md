# ALL QUEENS CHESS — PROJE DURUMU

**Durum kaydı:** v038  
**Güncelleme tarihi:** 2026-12-04  
**Depo:** `beenmemed-design/all-queens-chess-v2`  
**Ana dal:** `main`  
**Kaynak kodun taşındığı eski dal:** `codex/ac026-ai-calibration-fix`

## 0. Kısa özet

- Yeni depo, eski depodaki All Queens Chess uygulaması ve Playwright test altyapısıyla oluşturuldu.
- Uygulama tek HTML dosyasıdır: `index.html` (gömülü CSS ve JavaScript).
- Ana CI; Playwright testleri, bağımlılık/gizli bilgi güvenlik taraması ve `ci-gate` işlerinden oluşur.
- **Main üzerindeki en son doğrulanmış başarılı CI:** #36 — commit `a17854ec7ee1ae91cfccbff754c84593fe66707f`; `Playwright Tests`, `security-scan` ve `ci-gate` 3/3 başarılıdır. Benzersiz test özeti: 120 toplandı, 112 passed, 8 skipped; failed/flaky/interrupted/retry=0. [CI #36](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47404169293).
- **Mimari belge temizliği:** GitHub dosya eki bağlantısı main üzerindeki commit `6c768c3606b118ea90c784c9200544d0173ae4c1` ile kaldırıldı.
- **PR #7 birleştirme kaydı:** PR #7, `2026-12-04T15:13:47Z` tarihinde `cdbcf96defaf8fe7b396dfac095abcf5ad23accb` merge commit'iyle `main` dalına alındı (Base `c4b8408b2ef01d6f7c75f05c5e644bd491c9003f`; PR HEAD `4fbb77c1ab210d282b39641ddad78c13a29ab5fb`). Merge sonrası CI #32 bu commit'te 3/3 başarılıdır; 102 toplandı, 94 passed, 8 skipped; failed/flaky/interrupted/retry=0. [PR #7](https://github.com/beenmemed-design/all-queens-chess-v2/pull/7) · [CI #32](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47362490551).
- **PR #8 birleştirme kaydı:** PR #8, Depo Sahibi hesabı `beenmemed-design` tarafından `2026-12-04T19:02:57Z` tarihinde `a17854ec7ee1ae91cfccbff754c84593fe66707f` merge commit'iyle `main` dalına alındı (Base `cdbcf96defaf8fe7b396dfac095abcf5ad23accb`; PR HEAD `36ea3024bef88c54026b5d6526277c58013f08fe`). Merge sonrası CI #36 bu commit'te 3/3 başarılıdır. [PR #8](https://github.com/beenmemed-design/all-queens-chess-v2/pull/8) · [CI #36](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47404169293).
- **Güncel test tabanı:** `tests/game.spec.js` içinde 40 test tanımı vardır; Chromium, Firefox ve WebKit projeleriyle 120 benzersiz test çalıştırması oluşur. CI #36: 112 passed, 8 mevcut koşullu skipped, failed=0, flaky=0, interrupted=0, retry=0. Dört Chromium-only koşullu test korunmuştur; 8 skip bu tarayıcı koşullarından kaynaklanır.
- **Aşama 1 kapanışı:** PR #8'in Depo Sahibi tarafından birleştirilmesi ve merge sonrası CI #36'nın 3/3 başarılı olmasıyla mevcut sürümün teknik entegrasyon/kapanış adımları tamamlandı. Ayrı bir ekran görüntüsü veya görsel kabul yorumu GitHub PR yorumlarında kayıtlı değildir; merge yapan hesabın Depo Sahibi olduğu API ile doğrulanmıştır. Bu kayıt, ayrıca yapılmış bir görsel incelemenin ayrıntılarını varsaymaz.
- **Dokümantasyon düzenlemesi:** README giriş/depo yapısı PR #6 ile güncellendi; PR #6, 2026-12-03 18:54:29'da `2a46caef8f775ada0023102d82fb9e73af24aa97` merge commit'iyle birleştirildi. ARCHITECTURE.md ilk satırındaki ek bağlantı daha önce `6c768c3` commit'inde temizlenmişti.
- **PR #6 CI doğrulaması:** CI #27, PR HEAD `c7ecdeaa53e4bdee1465aea3a795fca4a2e03196` için başarılıdır; merge sonrasında main CI #28 de `2a46caef8f775ada0023102d82fb9e73af24aa97` commit'inde 3/3 iş başarıyla tamamlamıştır.
- **Depo koruması:** `main` (deponun varsayılan dalı) için etkin `protect-main` Ruleset'i ID `28685969`; `deletion`, `non_fast_forward`, PR zorunluluğu ve `Playwright Tests`, `security-scan`, `ci-gate` gerekli kontrollerini içeriyor. `required_approving_review_count=0`, `dismiss_stale_reviews_on_push=true` ve `require_code_owner_review=false`. Eski `main-protection` Ruleset'i ID `28666207` de hâlâ `active`; yalnızca `deletion` ve `non_fast_forward` kuralları içeriyor.
- **PR #2:** Güncel `main` ile ayrıştığı ve açıklaması eskidiği için kapatıldı; birleştirilmedi. Kaynak dalı `migration/bootstrap-lockfile` silinmedi, tarihçe korunuyor.
- **Windows EXE / Android:** Bu depoda henüz paket oluşturulmamıştır.
- **AI genel güç sıralaması:** Yeterli çeşitlilikte oyun ve başlangıç konumuyla kanıtlanmış değildir.

## 1. Main dalındaki doğrulanmış dosya envanteri

Aşağıdaki envanter 2026-12-04 tarihinde GitHub API üzerinden PR #8 merge commit'i `a17854ec7ee1ae91cfccbff754c84593fe66707f` üzerindeki `main` dalında doğrulanmıştır.

### Uygulama ve test
- [x] `index.html`
- [x] `package.json`
- [x] `package-lock.json`
- [x] `playwright.config.js`
- [x] `tests/game.spec.js`
- [x] `.gitignore`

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

**CI #36 — 2026-12-04 (push / main)**  
Commit / CI Tested SHA: `a17854ec7ee1ae91cfccbff754c84593fe66707f`  
Sonuç: **3/3 iş başarılı**
- Playwright Tests: success
- security-scan: success
- ci-gate: success

Çalışma: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47404169293

**Makine raporu — benzersiz testler:** 40 test tanımı × 3 tarayıcı = 120 toplandı; 112 passed, 8 skipped, failed=0, flaky=0, interrupted=0 (`DidNotRun=0`), retry=0. `ci-gate` logu: `Toplanan=120, Çalışan=112, Passed=112, Failed=0, Flaky=0, Skipped=8, Interrupted=0`; `ci-gate: GEÇTİ`.

Makine raporları: [playwright-json-report](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47404169293/artifacts/15879746219) · [security-scan-reports](https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47404169293/artifacts/15879660962).

**CI #32 — 2026-12-04 (push / main)**  
PR #7 merge commit'i: `cdbcf96defaf8fe7b396dfac095abcf5ad23accb`  
Sonuç: **3/3 iş başarılı**; 102 toplandı, 94 passed, 8 skipped; failed/flaky/interrupted/retry=0.

Çalışma: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47362490551

### Merge sonrası ve PR bazlı ek kanıtlar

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

**Aşama 1 — Mevcut sürümü tamamlamak: TAMAMLANDI (teknik entegrasyon ve ana dal doğrulaması).** PR #8 Depo Sahibi `beenmemed-design` tarafından merge edildi; merge commit'i `a17854ec7ee1ae91cfccbff754c84593fe66707f` üzerinde CI #36 3/3 başarılı tamamlandı. İnsan görsel kabulüne ilişkin ayrı ekran görüntüsü/yorum bağlantısı API'de bulunmadığından, bu belge yalnızca merge kararını ve teknik CI kapanışını doğrular.

1. [x] README.md oyun tanımı ve Depo Yapısı bölümü PR #6 ile güncellendi ve birleştirildi.
2. [x] ARCHITECTURE.md ilk satırındaki GitHub user-attachment bağlantı kalıntısı main üzerindeki `6c768c3` commit'iyle kaldırıldı.
3. [x] `protect-main` Ruleset'i ID `28685969` etkin ve varsayılan dalı (`main`) hedefli; `pull_request` kuralı, `required_approving_review_count=0`, `dismiss_stale_reviews_on_push=true`, `require_code_owner_review=false`, üç zorunlu status check ve `deletion` / `non_fast_forward` kuralları API'de doğrulandı. Bağımsız CODEOWNER incelemesi kararı ayrı madde 4'te bekliyor.
4. [ ] CODEOWNER incelemesini teknik olarak uygulanabilir kılacak, PR sahibinden farklı bağımsız GitHub reviewer hesabı/ekibi belirlenmeli.
5. [x] PR #2 kapatıldı ve birleştirilmedi; `migration/bootstrap-lockfile` dalı tarihçe için korunuyor.
6. [x] Geçici `generate-lockfile.yml` workflow'u PR #5 ile kaldırıldı; `package-lock.json` korundu.
7. [ ] AI genel güç sıralamasını daha geniş stratejik konumlar, açılış çeşitliliği ve daha fazla tamamlanmış oyunla yeniden değerlendir.
8. [ ] Windows EXE ve Android paketleme çalışmasını ayrıca planla.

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

**DURUM SONU v038**
