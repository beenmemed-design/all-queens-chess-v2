## 1. Değişikliğin Amacı
- **Çözülen ihtiyaç / görev / issue:** 
- **Beklenen sonuç:** 
- **İş kapsamı:** Küçük iş / Büyük iş *(Büyük veya riskli işse plan onay referansı: ...)*
- **Kabul kriterleri ve kanıtları:**
  - Kriter 1: `<durum — dosya:satır veya doğrulama kanıtı>`

## 2. Değişiklik Kapsamı
- **Eklenen / değiştirilen / kaldırılanlar:** 
- **Etkilenen önemli dosya ve modüller:** 
- **Davranış veya geriye dönük uyumluluk etkisi:** Yok / `<açıklama>`
- **Korumalı dosya değişikliği (`DEV.md` §5):** Yok / Var
  - **Değişen korumalı dosyaların listesi:** Yok / `<dosya listesi>`
  - **Ürün Sahibi ön onay kaydı (yetkili GitHub hesabıyla ilgili issue veya PR üzerindeki doğrudan URL):** Ön onay yok / `<doğrudan URL>` *(PR açıklamasındaki sözlü veya yazılı beyan ön onay kanıtı sayılmaz.)*
  - **Ayrı ve tek amaçlı PR açıklaması:** Uygulanamaz / Evet / Hayır — `<gerekçe>`
- **Dependabot `github-actions` workflow güncellemesi (koşullu — `AUDITOR.md` §4.E):** Uygulanamaz / Var
  - `Base SHA`'daki `.github/dependabot.yml` içinde açık action kimliği + tam sürüm/SHA izin kaydı ve onaylı geçmişi mevcut mu? Evet / Hayır *(Yalnızca standart `package-ecosystem`, `schedule`, `allow` veya `ignore` ayarları ön onay sayılmaz; açık izin kaydı ve onay geçmişi doğrulanamıyorsa genel yetkili GitHub ön onay URL'si ve tek amaçlı PR kuralı geçerlidir.)*
  - Değişiklik yalnızca bu izin kayıtlarıyla birebir eşleşen `uses:` satırlarıyla mı sınırlı? Evet / Hayır *(Referans / kanıt: `<...>`)*
- **Yıkıcı veri işlemi *(yalnızca `DEV.md` tarafından izin verilen yıkıcı veri işlemleri için geçerlidir)*:** Yok / Var
  - **İşlemin kapsamı ve gerekçesi:** `<açıklama>`
  - **Ürün Sahibi ön onay kaydı (yetkili GitHub hesabıyla ilgili issue veya PR üzerindeki doğrudan URL):** Uygulanamaz / Ön onay yok / `<doğrudan URL>` *(PR açıklamasındaki sözlü veya yazılı beyan ön onay kanıtı sayılmaz.)*

## 3. Test ve Doğrulama
- **Çalıştırılan komutlar ve sonuçları:**
  - `<komut>`: `<geçti / kaldı / çalıştırılamadı>`
- **Benzersiz test sayıları (retry hariç):** Toplanan=`<N>`, Skipped dışındaki testler=`<N>`, Passed=`<N>`, Failed=`<N>`, Flaky=`<N>`, Skipped=`<N>`, Interrupted=`<N>` (`DidNotRun=<M>` dahil) *(Retry denemeleri: `<N>`)*
  - `Toplanan = Skipped dışındaki testler + Skipped`
  - `Skipped dışındaki testler = Passed + Failed + Flaky + Interrupted`
  - `DidNotRun`, `Interrupted` alt kategorisidir; ayrı bir ana kategori gibi toplama eklenmez ve aynı test iki kez sayılmaz.
  - Retry denemeleri benzersiz test sayısına dahil edilmez; ayrı metrik olarak gösterilir.
- **Test bütünlüğü beyanı:**
  - **`.only` durumu:** `.only` (veya eşdeğer odaklanmış test) yok. *(Varsa eklemeyin — yasaktır.)*
  - **Yeni `skip` / `skipif` kullanımı:** Yok / Var *(Varsa test adı ve zorunlu teknik gerekçesi: `<...>`)*.
  - **`xfail` / `test.fail()` / `expectedStatus='failed'` durumu:** Yok / **İHLAL BİLDİRİMİ** *(Proje standardında yasaktır ve sıradan `skip` değildir; varsa açıkça ihlal olarak bildirilir.)*
  - **Test silme, assertion azaltma veya kapsam daraltma:** Yok / Var *(Varsa etkilenen test/assertion, teknik gerekçesi ve kanıtı: `<...>`)*.
- **Ana dal (`Base SHA`) önceden mevcut hataları (varsa):** Yok / `<PR kaynaklı değişimden ayrılmış bilgi>`
- **Çalıştırılamayan kontroller ve nedenleri (`DOĞRULANAMADI`):** Yok / `<adım ve neden>`
- **CI job durumları *(Henüz çalışmadıysa başarılı yazmayın)*:**
  - `test`: Bekliyor / Başarılı / Başarısız / İptal / Atlandı / Doğrulanamadı
  - `security-scan`: Bekliyor / Başarılı / Başarısız / İptal / Atlandı / Doğrulanamadı
  - `ci-gate`: Bekliyor / Başarılı / Başarısız / İptal / Atlandı / Doğrulanamadı
- **Test ve CI raporunun üretildiği SHA eşleşmesi:** `PR HEAD SHA = <tam 40 haneli SHA>` | `CI Tested SHA = <tam 40 haneli SHA>`

## 4. Güvenlik, Bağımlılık ve Risk
- **Güvenlik, veri bütünlüğü, gizlilik, performans ve uyumluluk etkisi:** Bilinen önemli risk yok / `<risk ve alınan önlem>`
- **Yeni veya güncellenen bağımlılık:** Yok / `<paket, sürüm sabitlemesi, gerekçe ve etki>`
- **Bağımlılık taraması (`security-scan` / `npm audit` Base–HEAD farkı):** Başarılı / Başarısız / İptal / Atlandı / Doğrulanamadı
  - Yeni yüksek/kritik bulgu (`YENİ BULGU`): Yok / Var (`<sayı ve özet>`) | Önceden var (`ÖNCEDEN VAR`): `<sayı>`
- **Gizli veri kontrolü *(PR'ın tüm commit aralığını, ilgili CI loglarını ve artefaktları kapsar)*:** Yapıldı / Yapılmadı / Doğrulanamadı — Sonuç: Temiz / Bulgu var / Doğrulanamadı
  - Bulgu varsa maskelenmiş konum/tür ve alınan aksiyon *(sırların ham değerlerini kesinlikle PR açıklamasına yazmayın)*: `<yok / ayrıntı ve iptal-yenileme aksiyonu>`

## 5. Denetim Kanıtları
- **Base SHA:** `<tam 40 haneli commit SHA — PR hedef dalının temel commit'i>`
- **PR HEAD SHA:** `<tam 40 haneli commit SHA — PR kaynak dalının gerçek commit'i; yeni commit gönderildiğinde güncellenir>`
- **CI Tested SHA:** `<tam 40 haneli commit SHA — CI'ın fiilen test ettiği commit (github.sha); pull_request olayında GitHub tarafından oluşturulan birleştirme commit'idir>`
- *(Bu üç SHA değeri birbirinin yerine kullanılamaz: `Base SHA` hedef dalın temelini, `PR HEAD SHA` kaynak daldaki gerçek commit'i, `CI Tested SHA` ise CI koşumunun test ettiği commit'i gösterir.)*
- **GitHub Actions run bağlantısı:** `<GitHub Actions run linki — PR HEAD SHA ve CI Tested SHA ile eşleşen koşum>`
- **Makine tarafından okunabilir test ve güvenlik raporları / artefakt bağlantıları:** `<playwright-json-report (results.json) ve security-scan-reports (npm-audit-base/head/comparison.json, gitleaks-report.json) bağlantıları>`
- **Ön onay kanıtı URL'si (korumalı dosya / yıkıcı veri işlemi varsa):** Uygulanamaz / `<Ürün Sahibinin yetkili GitHub hesabıyla ilgili issue veya PR üzerindeki doğrudan URL'si; Dependabot dar istisnasıysa Base SHA .github/dependabot.yml açık izin kaydı + onay geçmişi referansı>`
- *(Hatırlatma: Bu PR'a yeni commit gönderildiğinde önceki `AUDITOR` denetim raporu otomatik olarak geçersiz sayılır; güncel `PR HEAD SHA` ve karşılık gelen `CI Tested SHA` üzerinden yeniden denetim gerekir. Eski insan onaylarının düşmesi depo Ruleset ayarına bağlıdır.)*

## 6. Repo Owner Kararı
- **Denetime hazır mı? *(DEV tarafından doldurulan hazırlık beyanıdır; yetkili insanın merge kararının yerine geçmez)*:** Evet / Hayır
- **İnsan görsel kabulü *(UI/UX — `AUDITOR`'ın teknik denetim kararından ayrıdır; `AUDITOR` insan görsel kabulünü yapmış gibi gösterilmez)*:**
  - Görsel kontrol gerekli mi? Evet / Hayır
  - İnsan görsel kabulü: Bekliyor / Tamamlandı / Gerekmiyor
  - Tamamlandıysa kontrol eden insan ve kanıt/bağlantı: `<insan adı/hesabı ve ekran görüntüsü/yorum bağlantısı veya Uygulanamaz>`
  - Kontrol edilecek ekran, cihaz veya kullanıcı akışı (gerekiyorsa): `<kısa açıklama veya Uygulanamaz>`
- **Workflow değişikliği varsa Repo Sahibinin GitHub üzerindeki gerçek PR diff'inden manuel incelemesi:** Gerekmiyor / Bekleniyor / Tamamlandı (`<not/bağlantı>`)
- **Bilinen eksikler, yerel/görsel doğrulama gereksinimi veya bekleyen işler:** Yok / `<açıklama>`
- **Repo Owner inceleme ve merge kararı *(yalnızca yetkili insana — Ürün Sahibi / Depo Sahibi — aittir; `DEV` ve `AUDITOR` onay veya merge yapamaz)*:** *(Repo Owner tarafından doldurulur)*
