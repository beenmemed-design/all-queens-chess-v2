# ALL QUEENS CHESS — PROJE DURUMU

**Durum kaydı:** v032  
**Güncelleme tarihi:** 2026-12-03  
**Depo:** `beenmemed-design/all-queens-chess-v2`  
**Ana dal:** `main`  
**Kaynak kodun taşındığı eski dal:** `codex/ac026-ai-calibration-fix`

## 0. Kısa özet

- Yeni depo, eski depodaki güncel oyun kodu ve gerekli test altyapısıyla oluşturuldu.
- Oyun, tek HTML dosyası olarak çalışır: `index.html` (gömülü CSS ve JavaScript).
- Yeni depoda Playwright tabanlı testler, güvenlik taraması ve CI kapısı bulunmaktadır.
- **Yeni depoda son tamamlanmış ve tüm işleri başarılı doğrulanan CI:** #14.
- **Genel AI güç sıralaması:** Henüz yeterli farklı oyun/başlangıç çeşitliliğiyle kanıtlanmış değil.
- **Yayın/paketleme:** Windows EXE veya Android uygulama paketi bu depoda henüz oluşturulmuş değil.

## 1. Yeni deponun doğrulanmış dosya envanteri

Aşağıdaki dosyalar 2026-12-03 tarihinde `main` dalında doğrulandı.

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

### Mimari ve proje durumu belgeleri
- [x] `ARCHITECTURE.md`
- [x] `SPEC.md`
- [x] `DURUM.md`

### GitHub Actions
- [x] `.github/workflows/ci.yml` — ana CI iş akışı.
- [ ] `.github/workflows/generate-lockfile.yml` — geçici yardımcı iş akışı; artık gerekli olup olmadığı değerlendirilecek, kullanıcı onayı olmadan silinmeyecek.
- `tests.yml` eski iş akışı yeni depoya taşınmadı; işlevleri yeni `ci.yml` tarafından karşılanıyor.

### Henüz taşınmayan / tamamlanmayan belgeler
- [ ] `README.md` — eski sürümdeki bilgiler güncel değil; yeni depo için hazırlanmalı.
- [ ] `standards/AI_ANAYASA.md`
- [ ] `standards/DURUM_SABLON.md`
- [ ] `standards/YZSS_KURALLARI.md`

Üç standart belgesi henüz karşılaştırılmadı. Yeni `AGENTS.md`, `DEV.md` ve `AUDITOR.md` ile çakışma/tekrar kontrolünden sonra aktarım kararı verilecek.

## 2. CI ve test doğrulaması

### Son tamamlanmış doğrulama

**CI #14 — 2026-12-03**  
Commit: `4f2b13ee16877ffe81ba9d2e50a7da083ef3766b`  
Sonuç: **3/3 iş başarılı**

- Playwright Tests: başarılı.
- security-scan: başarılı.
- ci-gate: başarılı.

Çalışma: https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47144222103

Önceki tam başarılı doğrulama:

**CI #11** — 3/3 iş başarılı.  
https://github.com/beenmemed-design/all-queens-chess-v2/actions/runs/47141142791

Not: CI #14, `SPEC.md` eklenmiş commit'i doğruladı. Daha sonra `DURUM.md` eklenmesi yeni bir push/CI çalışması başlattı. Bu belgeyi güncelleyen commit de CI'ı yeniden tetikleyecektir. Her yeni commit'in sonucu ayrıca Actions ekranından kontrol edilmelidir.

### Eski kaynak dalındaki test kanıtı

Eski depodaki kaynak dalında CI #103 için kaydedilmiş sonuç: 91 başarılı, 8 bilinçli atlama. Bu, yeni deponun CI sonucu değildir; kaynak kodun geliştirme geçmişine ait tarihsel test kanıtıdır.

Kaynak çalışma: https://github.com/beenmemed-design/all-queens-chess/actions/runs/45012399911

## 3. Projenin teknik çerçevesi

- 5×5 tahtada iki tarafın vezir taşlarıyla oynadığı strateji oyunu.
- Dört aynı renk taşın yatay, dikey veya çapraz kesintisiz çizgide hizalanması kazanma koşuludur.
- Yerel iki oyunculu ve insan-yapay zekâ modları bulunur.
- Uygulama şu anda tek HTML dosyasıdır; CSS ve JavaScript dosyanın içine gömülüdür.
- Tarayıcı depolaması için `localStorage` kullanılır.
- Test altyapısı Playwright, Chromium, Firefox ve WebKit kullanır.
- CI ortamında Node.js 22 ve Ubuntu 24.04 kullanılır.

## 4. AI geliştirme durumu — kaynak dalından devralınan

Kaynak dalının 2026-11-22 tarihli v031 kaydına göre:

- AI'nın anlık kazanma ve zorunlu savunma davranışları için taktik testler bulunuyor.
- Tekrarlanan konum ve üçlü tekrar beraberliği dikkate alınıyor.
- Test ölçümü kapalıyken üretim aramasında saat/sayaç ölçüm maliyeti kaldırılmış.
- Üç zorluk seviyesi, iki seed ve oturma değişimiyle 12 tamamlanmış oyunda karşılaştırılmış.
- Genel zorluk sıralaması için bu örneklem yeterli değil.

Bu bölüm eski kaynak dalındaki geliştirme kaydını özetler; yeni depoda ayrıca yeniden ölçülmüş bir AI performans sonucu anlamına gelmez.

## 5. Açık işler ve öncelik sırası

1. [ ] Güncel `README.md` hazırla: oyunu açma, testleri çalıştırma, depo yapısı ve CI açıklaması.
2. [ ] Üç eski standart belgesini mevcut ajan talimatlarıyla karşılaştır.
3. [ ] Gerekli ve çakışmayan standart belgelerini `standards/` altına aktar.
4. [ ] Geçici `generate-lockfile.yml` iş akışını değerlendir; silme için kullanıcı onayı al.
5. [ ] Dokümantasyon aktarımı bittikten sonra dosya ağacını ve CI sonucunu yeniden kontrol et.
6. [ ] AI genel güç sıralamasını daha geniş stratejik konumlar, açılış çeşitliliği ve daha fazla tamamlanmış oyunla yeniden değerlendir.

## 6. Korunan kararlar ve güvenlik sınırları

- Eski depo henüz arşivlenmeyecek veya silinmeyecek.
- Eski depodaki PR #2 birleştirilmeyecek.
- Kullanıcı açıkça izin vermeden dosya, iş akışı, dal veya depo silinmeyecek.
- Kaynak kod değişikliklerinde eski dalın geçmişi ve mevcut `main` davranışı referans alınacak.
- Test edilmemiş davranış doğrulanmış olarak sunulmayacak.
- Eski CI sonuçları yeni deponun güncel CI sonucu gibi gösterilmeyecek.
- Her aşamada tek iş yürütülecek ve yapılan değişiklik doğrulanacak.

## 7. DURUM.md güncelleme kuralı

- Önemli geliştirme, test, mimari veya depo taşıma aşamalarından sonra güncelle.
- Yalnızca doğrulanmış bilgileri kesin sonuç olarak yaz.
- CI sonucu için depo, run numarası, commit ve bağlantı belirt.
- Eski depodan devralınan kanıtı yeni depoda üretilmiş kanıttan açıkça ayır.
- Tamamlanan işleri işaretle; bekleyen işleri güncel tut.
- Git geçmişinde zaten bulunan commit ayrıntılarını gereksiz yere çoğaltma.
- Belirsiz veya doğrulanmamış konuları açıkça etiketle.
- Belgeyi güncellemek tek başına kodun veya yayının onaylandığı anlamına gelmez.

## 8. Kaynak dalındaki son geliştirme kaydı

Eski depodaki `DURUM.md` v031 ile sona eriyordu (2026-11-22). AÇ-026, AI seviyelerinin genel güç sıralamasını daha geniş konum ve oyun örnekleriyle değerlendirmek üzere açık bırakılmıştı. v001-v031 ayrıntılı tarihçe eski deponun Git geçmişinde korunmaktadır; bu yeni durum belgesi yalnızca devam etmek için gerekli özeti tutar.

---

**DURUM SONU v032**
