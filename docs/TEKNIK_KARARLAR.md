# Teknik kararlar

Tarih: 22 Ekim 2026

## Avantaj görseli yükleme

Proje sahibi avantaj bilgileri bölümüne görsel yüklemeyi açıkça istedi. Her avantaja isteğe bağlı tek JPG/PNG eklenir; mevcut arayüz, yayın onayı ve taslak işleyişi kullanılır. Dosya seçimi yerel önizleme sağlar; kaydetme veya kaydet-yayımla işlemi görseli de aynı kayıt sürümüyle saklar. Değiştirme ve kaldırma aynı akışı izler.

Bu sınırlı ihtiyaç için mevcut PostgreSQL içinde ayrı `benefit_images` tablosu kullanılır (şema 7). Görsel içeriği katalog sorgularına taşınmaz; yalnızca korumalı görsel adresi gönderilir. Avantaj ve görsel aynı transaction içinde kaydedilir; ayrı nesne deposu, yükleme hizmeti veya sahipsiz geçici dosya temizleyicisi gerekmez. Avantaj başına tek dosya ve boyut sınırı büyümeyi sınırlar; yedekleme görselleri de kapsar. Üretim kapasitesi değerlendirilirken görsellerin veritabanı/yedek hacmine etkisi ölçülür.

Yalnızca JPEG/PNG, en fazla 5 MiB, 16 milyon piksel ve kenar başına 8192 piksel kabul edilir. Sunucu gerçek dosya içeriğini çözer ve yeniden kodlar; dosya adı veya bildirilen MIME türü güvenlik kararı değildir. Genel dosya yükleme ve harici görsel URL'si sunulmaz. Yönetici değişiklikleri oturum, CSRF ve kayıt sürümü kontrollerinden geçer. Öğrenci görsel uç noktası her istekte hesap uygunluğunu ve avantajın yayımlanmış/işletmenin aktif olmasını denetler; taslak ve askıdaki görseller açılmaz. Yanıtlar `no-store` ve `nosniff` kullanır. Görsel kaldırılırsa öğrenci arayüzü işletmenin mevcut görseline döner.

Yerel şema güncellemesi ve API başlatma proje sahibi tarafından yapılır. Bu istek 3F yayına alma onayı değildir.

## 3E devam kararı

Proje sahibi yönetim bütünlüğü ve sade analitik kapsamını onayladı. Go/Chi, PostgreSQL, React/Query ve mevcut CSS korunur; yeni hizmet, framework veya ölçüm sağlayıcısı eklenmez. Tasarruf ve alışveriş onayı geri alınmış olarak kalır.

- Şema 6 (`management_insights`) platform ayarlarına eşzamanlı düzenleme için `revision`, ölçümlere `benefit_daily_views`, günlük sorgularına tarih/kimlik indeksi ekler. Önceki geri alınan tasarruf migration'ı yerel veritabanına uygulanmamıştır; bu migration mevcut şema 5'in devamıdır.
- Öğrenci, görünür avantaj detayını açtıktan sonra CSRF korumalı ayrı bir `POST` gönderir. Sunucu hesap, rol ve avantaj görünürlüğünü yeniden kontrol eder. Bir hesap/avantaj/İstanbul günü en fazla bir kez sayılır; yöneticiler ölçüme katılmaz. IP, cihaz veya tarayıcı bilgisi saklanmaz. Günlük kayıt görüntüleme ölçümüdür, kullanım değildir.
- Analitik son 30 İstanbul takvim gününü kapsar; mevcut favori toplamı ayrı etiketlenir. Toplamlar bütün kayıtlardan, gösterilen en çok 20 avantajdan bağımsız hesaplanır. Görüntüleme ve favoriler aynı veritabanı görünümünden okunur.
- İşlem günlüğü yalnızca okunabilir. Arama/tarih/işlem filtresi, 50 satırlık sayfalama ve açık alan listesi kullanılır. Ayar değişikliği ve hesap durum değişikliği ilgili işlemle aynı transaction içinde günlüğe yazılır.
- Platform adı, destek iletişimi ve öne çıkan öneri tercihi düzenlenebilir. Okul alan adı dağıtım yapılandırmasında kalır; toplu hesap alan adı değişimi eklenmez. Eski `revision` ile kaydetme 409 verir; arayüzde girilmiş değerler korunur.
- Hesap kapatma/açma mevcut yönetici parolasıyla yeniden doğrulama gerektirir; mevcut yönetici yetkisi transaction içinde tekrar denetlenir. Son uygun yöneticinin kapatılması engellenir. Durum/rol değişimi hedef hesabın oturumlarını iptal eder. Bekleyen veya reddedilen hesaplar etkinleştirme üzerinden onay atlayamaz.
- Gerçek backend/DB/browser kabul testleri CI'da izole şemalarda yürütülür. Yerel API ve frontend'i proje sahibi başlatır.

## 3D devam kararı

Proje sahibi Yönetici Genel Bakış'ı kabul etti ve planlanan öğrenci deneyimi/avantaj detaylarının geliştirilmesini açıkça onayladı.

- Mevcut altı bölüm, HTML tasarım dili ve masaüstü/mobil navigasyonu korunur. React/Query ve mevcut hash yönlendirmesi yeterlidir; yeni router, durum veya form paketi eklenmez.
- Kalıcı detay adresi `#benefit/<UUID>` biçimindedir. Giriş hedefi yalnızca uygulama içindeki izinli yolları kabul eder; dış hedeflere yönlendirme yapılmaz.
- Liste, detay ve favori yanıtları açık bir alan listesi kullanır. İş ortaklığı notları/iletişim kişisi ve kod/bağlantı/QR/kart içeriği bu yanıtlarda bulunmaz. Kullanım bilgisi ayrı uç noktadan, o andaki tarih, yayın ve iş ortaklığı yeniden denetlenerek alınır.
- Favori sahibi oturumdan türetilir. Ekleme/çıkarma CSRF korumalı ve tekrarlanabilir; hesap/yayın değişiklikleriyle aynı kayıt kilidi sırasını izler. Görünürlük kalkınca favori silinmez; özel alanları olmayan erişilemez kayıt olarak çıkarılabilir.
- QR, işletmenin sağladığı içeriğin gerçek kodlamasıdır. Tarayıcıda çalışan, MIT lisanslı [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) **2.0.4** sabit sürümü bu ihtiyaç için eklendi; ek runtime bağımlılığı veya harici QR hizmeti yoktur. UTF-8 ve dört modüllük boş kenar kullanılır. Bu, tek kullanımlık hak veya işletmede doğrulama sistemi değildir.
- Kullanım içeriği kalıcı tarayıcı deposuna veya Query veri önbelleğine yazılmaz. Detaydan ayrılma, odak kaybı ve durum yenilenmesi içeriği kapatır. HTTP LAN'da otomatik kopyalama yoksa görünür metin üzerinden elle kopyalama sunulur.
- Şema sürümü 5 ve mevcut `favorites` tablosu yeterlidir; migration eklenmedi. Gerçek sponsor/öğrenci kayıtları test için değiştirilmez. Yerel backend/frontend süreçleri proje sahibinin talebiyle yalnızca kendisi tarafından başlatılır.

## 3C devam kararı

Proje sahibi 3B ve özel yönetici hesabını kabul ederek plana uygun devam edilmesini istedi. Bu teslim iş ortaklığı, işletme ve avantaj yönetimini kapsar; öğrenci kataloğu/favoriler 3D'de, diğer yönetim modüllerinin tamamlanması 3E'de kalır.

- Tek Go API, PostgreSQL ve mevcut React/CSS temeli korunur; yeni framework veya hizmet eklenmez. HTML prototipi tasarım referansı olarak değişmeden kalır.
- İşletme ve avantaj değişiklikleri kayıt sürümüyle denetlenir. İstemcinin oluşturduğu sabit UUID ve yeni kayıtta sürüm 0, tekrar gönderimde ikinci kayıt oluşmasını önler; eski sürümle güncelleme 409 yanıtı verir. Form içeriği korunarak güncel kayıtla karşılaştırma istenir.
- Avantaj düzenlemesi taslak olarak kaydedilir. İlk yayın ve yeniden yayın ayrı bir koşul kontrolü ve açık onay gerektirir. Yayınlanmış kaydı düzenleyip kaydetmenin yayını durdurduğu formda belirtilir.
- İş ortaklığını kapatma, bağlı yayımlanmış avantajları aynı veritabanı işlemi içinde askıya alır. Yeniden açma otomatik yayın yapmaz. İşletme/yayın değişiklikleri ve günlük kaydı birlikte tamamlanır.
- Tarihler İstanbul gününe göre değerlendirilir; bitiş günü dahildir. Sürenin dolması zamanlayıcıya bağlı değildir.
- Görsel yükleme/depolama kararı verilmediğinden mevcut yerel görsellerden seçim sunulur. Dosya yükleme, harici görsel URL'si veya tarama altyapısı eklenmez. Gerçek sponsor içerikleri uydurulmaz.
- Backend, React ekranları ve bağımsız PostgreSQL kabul testleri GPT‑6.1 Sol alt işlerine ayrılır. Ana ajan bütünleştirme, tarayıcı kontrolü ve teslimi yürütür.

## 3B devam kararı

**Sonraki hesap kararı:** Proje sahibi normal hesaplardan ayrı, e-postasız bir özel yönetici istedi. Şema 4, `email` veya `username` kimliğinden tam birini zorunlu kılar. Kullanıcı adı kimliği yalnızca yönetici olabilir; öğrenci rolüne dönüştürülemez. Ayrı yönetici giriş uç noktası aynı oturum, CSRF, deneme sınırı ve Argon2id kontrollerini kullanır. Özel yönetici parolası için 8–128 karakter; normal hesaplarda 7–128 uygulanır. Seçilen gerçek parola hiçbir kaynak veya dokümanda tutulmaz; yalnızca veritabanındaki özeti kullanılır. Bu istisna okul hesabını e-posta doğrulamasından muaf tutmaz.

Proje sahibi CelikPanel değerlendirmesinin ardından planlandığı şekilde devam edilmesini ve alt işlerin GPT‑6.1 Sol'e verilmesini onayladı. Ardından **`stu.koc.k12.tr`** okul alan adını ve **e-posta doğrulaması + yönetici onayı** kuralını belirledi. Aşağıdaki 3A bölümleri önceki teslimin tarihsel kaydıdır; güncel işlevler 3B teslim raporundadır.

- Go/Chi + PostgreSQL/sqlc/migrate korunur. CelikPanel kaynak kodu veya lisanslı parçaları kopyalanmaz.
- Parolalar Go `x/crypto/argon2` Argon2id ile; 64 MiB, üç geçiş, dört paralellik, rastgele salt kullanılarak saklanır. En fazla iki eşzamanlı parola işi bellek tüketimini sınırlar. Normal hesap parolaları 7–128 Unicode karakter olabilir; zorunlu sembol kuralı eklenmez. **Kasım 2026 kararı:** proje sahibi alt sınırı 15'ten 7'ye indirdi; kısa süre uygulanan 15 karakter üst sınırı, parola yöneticilerinin ürettiği uzun parolaları reddettiği için kaldırıldı. Kural yalnızca yeni parola belirlerken uygulanır. Kısa parolalara karşı koruma Argon2id özeti ve giriş deneme sınırına dayanır.
- **28 Kasım 2026 kararları:** `ELIGIBILITY_POLICY=auto` ile okul e-postasını doğrulayan bekleyen hesap aynı işlemde etkinleşir ve aktörsüz `account.auto_approved` kaydı yazılır; kural değişmeden önce doğrulanmış bekleyen hesap ilk girişte etkinleşir; reddedilen/devre dışı hesaplar etkilenmez. Öğrenci oturumu 30 gün, yönetici oturumu 24 saattir. Öğrenci kendi hesabını parola onayıyla silebilir; yönetici hesapları bu yolla silinemez.
- Oturum tokenı 32 rastgele bayttan üretilir, veritabanında SHA256 özeti tutulur. JWT veya refresh-token zinciri bu web uygulamasının ihtiyacı değildir. 24 saatlik sunucu oturumu iptal edilebilir; rol/hesap uygunluğu her korunan istekte sunucudan okunur.
- Doğrulama 24 saat, sıfırlama 30 dakika; ayrı amaçlarla, atomik tüketilen tek kullanımlık tokenlar. Sıfırlama bütün oturumları kapatır. Bağlantılardaki token URL fragment'ında taşınır; GET isteği hesabı değiştirmez, kullanıcı açıkça form gönderir.
- `Origin`, JSON içerik türü ve CSRF çerezi/başlığı birlikte denetlenir. Üretim çerezleri `__Host-`, `Secure`, `HttpOnly`, `SameSite=Lax`; yerel HTTP ayrı davranır. Giriş ve hassas işlemler sınırlanır. Üretimde güvenilecek ters vekil ve ortak okul IP bütçesi ayrıca sınanır.
- Yönetici onay/ret ve rol işlemleri parola teyidi ve işlem günlüğü kullanır. Son erişilebilir yönetici korunur. İlk yönetici yalnızca yerel/operatör CLI ile oluşturulur; e-posta doğrulamasını yine tamamlar.
- Basit SMTP gönderimi aynı API sürecindedir; worker/outbox kurulmaz. Yerelde yalnızca loopback Mailpit; uzak sunucuda doğrulanan STARTTLS. İstek kabulü gerçek teslimat garantisi değildir; SMTP hatasında yeniden gönderme mümkündür. Gerçek SMTP hizmeti henüz seçilmedi.
- React ve mevcut CSS ile sınırlı hesap ekranları taşındı. Bu teslimde yeni bir router/form/durum paketi eklemek gerekmedi. Daha kapsamlı katalog ve yönetim yönlendirmesi kendi tesliminde değerlendirilecek.
- Güvenlik kontrolleri ayrı PostgreSQL test şemaları ve gerçek HTTP istekleriyle; kullanıcı akışı ayrı test şemasında Chrome + Mailpit ile doğrulanır. Hiçbir test gerçek öğrenci e-postasına ileti göndermez.

Başvuru kaynakları: [OWASP kimlik doğrulama](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [OWASP oturum yönetimi](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html), [Go Argon2](https://pkg.go.dev/golang.org/x/crypto/argon2), [Mailpit kurulumu](https://mailpit.axllent.org/docs/install/). Bunlar tam güvenlik denetimi veya yayına hazır olma iddiası değildir.

## 3A başlangıç kaydı

Proje sahibi PostgreSQL kurulumunu ve `momerefe/Kabine101` deposunu bildirmiş, GitHub/README/lisans düzenlemelerine izin vermiş ve geliştirmeyi başlatmıştır. Bu talimat, daha önce görüşülen sade teknik temel üzerinden **3A teslimine başlama** yetkisi olarak uygulanmıştır. HTML prototipi görsel referans olarak aynen korunmuştur; sonraki ürün teslimlerinin kabul noktaları devam eder.

## Bu teslimde kullanılanlar

- Go + Chi; tek API uygulaması, JSON slog ve kontrollü kapanış.
- PostgreSQL 18; pgx, sqlc ve golang-migrate. Yerelde kurulu sunucu kullanılır.
- React + TypeScript + Vite; TanStack Query. Arayüz henüz başlangıç/bağlantı ekranıdır.
- OpenAPI'den Go yanıt tipleri ve TypeScript şeması; openapi-fetch ile tipli istemci.
- pnpm; Go testleri, gerçek PostgreSQL üzerinde entegrasyon testi, TypeScript/ESLint ve derleme kontrolleri.

Kesin bağımlılık sürümleri `go.mod`, `go.sum`, `package.json` ve `pnpm-lock.yaml` içindedir. TypeScript 5.9, kod üretimi ve lint araçlarının ortak uyum aralığında olduğu için seçilmiştir. Go araç bağımlılıklarında sqlc'nin kendi CEL/SQLite paketlerinin bulunması uygulamaya kural motoru veya ikinci veritabanı eklenmesi anlamına gelmez.

Router, form, Radix/Tailwind ve diğer arayüz araçları ilgili ekran tesliminde eklenir. Şimdiden kullanılmayan paketler kurulmaz. Native mobil, işçi/zamanlayıcı, kullanım doğrulaması ve çok kurumlu yapı ertelenmiştir.

## Veriler ve erişim

Şema: `accounts`, `sessions`, `account_tokens`, `businesses`, `benefits`, `favorites`, `audit_events`, `platform_settings`. E-posta sahipliği ile öğrenci uygunluğu ayrı alanlardır. Oturum/doğrulama kayıtları yalnızca özetlenmiş token saklayacak biçimdedir; kimlik doğrulama kodu 3B'de yazılacaktır.

Yayın durumu ile tarihten hesaplanacak geçerlilik ayrıdır. Şema tarih aralığı, rol/durum değerleri, yabancı anahtar ve favori benzersizliğini korur. Yayın iş kurallarının tamamı 3C'de sunucuda uygulanacak; bugün yalnızca sağlık/hazırlık API'leri vardır. Öğrenci veya yönetim verisi dışarı açılmaz.

Yerel `kocbenefits_local` hesabı süper kullanıcı değildir, iki proje veritabanının sahibidir. Bu **geliştirme düzenidir**; üretim öncesi migration sahibi ile sınırlı uygulama hesabı ayrılır. PostgreSQL yönetici parolası kaynakta ve `.env` dosyasında saklanmaz; uygulamanın ayrı rastgele parolası yalnızca Git dışında kalan `.env` içindedir.

## Lisans ve GitHub

Kullanıcının verdiği lisans düzenleme yetkisi kapsamında kaynak kodu için MIT seçilmiştir. Lisans, bildirim korunarak kullanım/değiştirme/dağıtıma izin verir. Okul ve işletme adlarına ilişkin marka izni veya gerçek sponsor/veri paylaşım izni sağlamaz. [MIT açıklaması](https://choosealicense.com/licenses/mit/)

CI dosyası test ve derlemeyi tanımlar; otomatik dağıtım yapmaz. Depo görünürlüğü değiştirilmez. Bağlı hesabın depo ayarlarını değiştirme veya gönderme yetkisi yoksa yerel hazırlık tamamlanır ve erişim eksikliği teslimde açıkça belirtilir.

## 3A sonunda açık kalanlar

3A sonunda okul alan adı ve uygunluk kuralı açıktı; yukarıdaki 3B kararıyla kesinleşti. Üretim e-posta hizmeti, dosya deposu, barındırma ve yayın kararı hâlâ kesinleşmedi. `ogrenci.example` yalnızca izole testlerde kullanılır ve üretime taşınamaz.
