# ALL QUEENS CHESS — PROJE DURUMU

**Durum kaydı:** v035  
**Güncelleme tarihi:** 2026-12-03  
**Depo:** `beenmemed-design/all-queens-chess-v2`  
**Ana dal:** `main`  
**Kaynak kodun taşındığı eski dal:** `codex/ac026-ai-calibration-fix`

## 0. Kısa özet

- Yeni depo, eski depodaki All Queens Chess uygulaması ve Playwright test altyapısıyla oluşturuldu.
- Uygulama tek HTML dosyasıdır: `index.html` (gömülü CSS ve JavaScript).
- Ana CI; Playwright testleri, bağımlılık/gizli bilgi güvenlik taraması ve `ci-gate` işlerinden oluşur.
- **Main üzerindeki en son doğrulanmış başarılı CI:** #23; commit `6c768c3606b118ea90c784c9200544d0173ae4c1` için üç işin tamamı başarılıdır.
- **Mimari belge temizliği:** GitHub dosya eki bağlantısı main üzerindeki commit `6c768c3606b118ea90c784c9200544d0173ae4c1` ile zaten kaldırıldı.
- **Dokümantasyon düzenlemesi:** README giriş/depo yapısı PR #6'da güncellendi; ARCHITECTURE.md ilk satırındaki ek bağlantı main üzerindeki `6c768c3` commit'inde temizlendi.
- **Bu dokümantasyon değişikliğinin CI doğrulaması:** Güncel PR #6 HEAD için CI bekleniyor. Önceki PR #3 denemesindeki CI #21 farklı bir HEAD'i test ettiğinden bu PR'ın kanıtı olarak kullanılamaz.
- **Depo koruması:** Etkin `main-protection` ruleset'i yalnızca dal silme ve force-push işlemlerini yasaklıyor. GitHub Branch API'sinde `main` için `protected=false` dönüyor. PR zorunluluğu, zorunlu CI kontrolleri ve CODEOWNER incelemesi henüz etkin/doğrulanmış değil.
- **PR #2:** Güncel `main` ile ayrıştığı ve açıklaması eskidiği için kapatıldı; birleştirilmedi. Kaynak dalı `migration/bootstrap-lockfile` silinmedi, tarihçe korunuyor.
- **Windows EXE / Android:** Bu depoda henüz paket oluşturulmamıştır.
- **AI genel güç sıralaması:** Yeterli çeşitlilikte oyun ve başlangıç konumuyla kanıtlanmış değildir.

## 1. Main dalındaki doğrulanmış dosya envanteri

Aşağıdaki envanter 2026-12-03 tarihinde GitHub API üzerinden `main` dalında doğrulanmıştır.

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
- [x] `.github/workflows/generate-lockfile.yml` — main'de mevcut; `package-lock.json` main'de bulunduğundan artık gereksiz. Issue #4'te ön onay alındı; yalnızca bu dosyayı kaldıran [PR #5](https://github.com/beenmemed-design/all-queens-chess-v2/pull/5) açık, CI bekleniyor.
- `tests.yml` eski iş akışı yeni depoya taşınmadı; test işlevleri yeni `ci.yml` tarafından karşılanıyor.

### Bilinçli olarak taşınmayan standart belgeleri
Aşağıdaki üç dosya `main` dalında bulunmuyor:
- `standards/AI_ANAYASA.md`
- `standards/DURUM_SABLON.md`
- `standards/YZSS_KURALLARI.md`

Depo sahibi, yeni düzende yalnızca iki ajan (CODEX-DEV ve CODEX-AUDITOR) kullanılması ve yönetişim dosyalarının gereksiz çoğaltılmaması kararını verdi. Bu üç belgenin taşınmaması mevcut karardır; aktarım bekleyen iş olarak listelenmemelidir. PR #2'nin eski kaynak dalında bu belgeler bulunduğundan PR'ın birleştirilmesi mevcut kararla çelişen dosyaları yeniden ekleyebilir.

## 2. CI ve test doğrulaması

### Main üzerindeki son başarılı CI

**CI #23 — 2026-12-03**
Commit: `6c768c3606b118ea90c784c9200544d0173ae4c1`
Sonuç: **3/3 iş başarılı**
- Playwright Tests: success
- security-scan: success
- ci-gate: success

Çalışma: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47174952472

Bu koşum main dalındaki mimari belge temizliğini içeren commit'i doğrular. PR #5 veya PR #6 kaynak dalındaki değişiklikleri doğrulamaz; her PR için kendi HEAD ve CI Tested SHA kanıtı ayrıca değerlendirilir.

Önceki başarılı main doğrulamaları:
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

1. [x] README.md oyun tanımı ve Depo Yapısı bölümü PR #6 kapsamında güncellendi; PR denetim ve merge bekliyor.
2. [x] ARCHITECTURE.md ilk satırındaki GitHub user-attachment bağlantı kalıntısı main üzerindeki `6c768c3` commit'iyle kaldırıldı.
3. [ ] Main dalı için PR zorunluluğu, zorunlu CI kontrolleri ve yeni commit'te eski onayları düşürme kuralı uygulanmalı. CODEOWNER zorunluluğu bağımsız reviewer belirlenene kadar kapalı tutulmalı.
4. [ ] CODEOWNER incelemesini teknik olarak uygulanabilir kılacak, PR sahibinden farklı bağımsız GitHub reviewer hesabı/ekibi belirlenmeli.
5. [x] PR #2 kapatıldı ve birleştirilmedi; `migration/bootstrap-lockfile` dalı tarihçe için korunuyor.
6. [ ] Geçici `generate-lockfile.yml` workflow'unu kaldır: Issue #4 ön onayı kaydedildi; tek amaçlı PR #5 açık ve CI bekliyor.
7. [ ] AI genel güç sıralamasını daha geniş stratejik konumlar, açılış çeşitliliği ve daha fazla tamamlanmış oyunla yeniden değerlendir.
8. [ ] Windows EXE ve Android paketleme çalışmasını ayrıca planla.

## 6. Depo koruması — doğrulanmış mevcut durum

GitHub API'den 2026-12-03 tarihinde alınan sonuç:
- Ruleset: `main-protection`, ID `28666207`, enforcement `active`.
- Ruleset içindeki etkin kurallar yalnızca `deletion` ve `non_fast_forward`.
- Ruleset içinde `pull_request`, gerekli status check veya code-owner review kuralı bulunmuyor.
- Branch API yanıtında `main.protected=false`; dolayısıyla bu incelemede ayrıca etkin bir klasik branch protection doğrulanamadı.
- `CODEOWNERS` dosyasının varlığı tek başına zorunlu CODEOWNER incelemesi oluşturmaz.

### Önerilen koruma tasarımı — henüz uygulanmadı

Depo sahibinin onayına sunulacak tasarım:
1. Ruleset'i yalnızca `refs/heads/main` hedefleyecek şekilde sınırla.
2. PR olmadan `main` üzerine güncelleme yapılmasını engelle.
3. Aşağıdaki CI kontrollerinin başarılı olmasını zorunlu kıl: `Playwright Tests`, `security-scan`, `ci-gate`. GitHub'ın beklediği gerçek check-run adları uygulama öncesi doğrulanmalıdır.
4. Force-push ve dal silme yasaklarını koru.
5. CODEOWNER review zorunluluğunu, depo sahibinden farklı ve PR'ı açan kişi olmayan bir reviewer/ekip belirlendikten sonra etkinleştir. Tek CODEOWNER olarak yalnızca PR sahibi hesabını kullanmak bağımsız onay sağlamaz ve PR akışını kilitleyebilir.
6. Stale approval düşürme ve gerekli onay sayısı, bağımsız reviewer düzeni netleşince kararlaştırılsın.

**Bu bölüm bir öneridir; GitHub güvenlik ayarlarında bu kayıt hazırlanırken hiçbir değişiklik yapılmamıştır.**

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

`.github/workflows/generate-lockfile.yml` şu anda `main` dalında mevcuttur. Workflow manuel tetiklemeyle `npm install --package-lock-only` çalıştırıp `package-lock.json` üretir ve artefakt yükler. `package-lock.json` zaten main'de bulunduğundan bu geçici üretim workflow'una artık ihtiyaç yoktur.

- Workflow dosyası korumalı kapsamda olduğundan doğrudan main'den silinmeyecektir.
- Issue #4 açıldı ve yalnızca bu workflow dosyasının kaldırılması için Ürün Sahibinin ön onay yorumu kaydedildi: https://github.com/beenmemed-design/all-queens-chess-v2/issues/4
- Kaldırma PR'ı: https://github.com/beenmemed-design/all-queens-chess-v2/pull/5 — diff yalnızca `.github/workflows/generate-lockfile.yml` dosyasını siler; CI tamamlanmayı bekliyor.
- `migration/bootstrap-lockfile` dalı silinmedi; tarihçe için korunmaktadır.
- Kaldırma PR'ı birleştirildikten sonra DURUM.md ayrıca güncellenecektir.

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

**DURUM SONU v034**
