// Landing page, sign-in, registration, account page and theme switcher (AuthApp.tsx, Landing.tsx, ThemeToggle.tsx).
// Keys are the exact Turkish source text; values are the English translation.
export const auth: Record<string, string> = {
  // Page titles (AuthApp.tsx `titles`, rendered through t()).
  'KoçBenefits ile tanış': 'Meet KoçBenefits',
  'Yeniden merhaba.': 'Welcome back.',
  'Yönetim alanına hoş geldin.': 'Welcome to the administration area.',
  'Aramıza hoş geldin.': 'Welcome aboard.',
  'Parolanı yenileyelim.': "Let's reset your password.",
  'E-postanı doğrula.': 'Verify your email.',
  'Son bir doğrulama.': 'One last verification.',
  'Yeni parolanı belirle.': 'Set your new password.',
  Hesabın: 'Your account',
  'Hesap yönetimi': 'Account management',
  'Sistem durumu': 'System status',
  'Genel Bakış': 'Overview',
  'Avantajları Keşfet': 'Explore benefits',
  Favorilerim: 'My favorites',
  'Kullanım Geçmişi': 'Usage history',
  'Profil ve Hesap': 'Profile and account',
  'Yardım ve Destek': 'Help and support',
  'Avantaj detayı': 'Benefit details',

  // Errors and notices.
  'İşlem tamamlanamadı. Bağlantını kontrol edip yeniden dene.':
    "The action couldn't be completed. Check your connection and try again.",
  'Giriş yapıldı.': 'Signed in.',
  'İşlem tamamlandı. Giriş yapabilirsin.': 'Done. You can sign in now.',
  'Oturum yenilenemedi. Sayfayı yeniden yükleyip giriş yap.':
    "Couldn't refresh your session. Reload the page and sign in.",

  // Brand and story panel.
  'KoçBenefits ana sayfa': 'KoçBenefits home',
  'ÖĞRENCİYE AYRICALIK': 'PERKS FOR STUDENTS',
  'KoçBenefits hakkında': 'About KoçBenefits',
  'ÖĞRENCİLERDEN, ÖĞRENCİLERE.': 'BY STUDENTS, FOR STUDENTS.',
  'Koçlu olmanın': 'Being a Koç student',
  'bir de': 'comes with',
  'bu yanı var.': 'this side too.',
  'Koç Okulu öğrencilerine özel işletme indirimleri ve ayrıcalıklar. Kabinenin kurduğu iş ortaklıklarını keşfet, koşulları incele ve sana uygun avantajı kullan.':
    'Business discounts and perks just for Koç School students. Explore the partnerships set up by the cabinet, check the terms and use the benefits that suit you.',
  'Sevdiğin yerler, yeni keşifler ve sana özel avantajlar. Hepsi tek bir yerde.':
    'Places you love, new discoveries and benefits just for you. All in one place.',
  'KoçBenefits’i tanı': 'Get to know KoçBenefits',
  'Öğrencilerden, öğrencilere.': 'By students, for students.',
  'TASARIM GÖRSELİ': 'DESIGN MOCKUP',
  'Küçük ayrıcalıklar. Güzel bir okul hayatı.':
    'Small perks. A great school life.',
  'KoçBenefits ile': 'With KoçBenefits',
  'Okuluna özel': 'Made for your school',
  'Koç öğrencileri için iş ortaklıkları': 'Partnerships for Koç students',
  'Hepsi bir arada': 'All in one place',
  'Avantajlar ve kullanım koşulları tek yerde':
    'Benefits and terms of use in one place',
  'Beğendiğini kaydet': 'Save what you like',
  'Favorilerine dilediğinde yeniden ulaş':
    'Come back to your favorites anytime',
  'Koç Okulu 10. sınıf kabinesi tarafından tasarlanan okul projesi.':
    'A school project designed by the Koç School 10th-grade cabinet.',

  // Local email notice.
  'YEREL E-POSTA TESTİ': 'LOCAL EMAIL TEST',
  'Bu ortamda e-posta gönderimi yerel posta kutusu üzerinden test edilir; gerçek adreslere gönderilmez.':
    'In this environment, emails go to a local test mailbox and are never sent to real addresses.',
  'Yerel posta kutusunu aç': 'Open local mailbox',
  'Test e-postalarını sunucunun çalıştığı bilgisayarda http://127.0.0.1:8025 adresinden açabilirsin.':
    'You can open test emails at http://127.0.0.1:8025 on the computer running the server.',

  // Sign-in, sign-up and email forms.
  'Okul e-posta adresi': 'School email address',
  'Sadece @ işaretinden önceki kısmı yaz.':
    'Enter only the part before the @ sign.',
  'Hesap oluştur': 'Create account',
  'Giriş yap': 'Sign in',
  'Parolayı yenile': 'Reset password',
  'E-postamı doğrula': 'Verify my email',
  'Yenileme bağlantısı gönder': 'Send reset link',
  'Doğrulama bağlantısı gönder': 'Send verification link',
  'Okul e-postanın yalnızca @ işaretinden önceki kısmını yaz.':
    'Enter only the part of your school email before the @ sign.',
  'Kayıt için @{domain} okul e-posta adresini kullan.':
    'Use your @{domain} school email address to sign up.',
  'Giriş alanı': 'Sign-in area',
  Öğrenci: 'Student',
  Yönetici: 'Administrator',
  '@{domain} adresinle kayıt ol. E-posta doğrulaması ve yönetici onayından sonra giriş yapabilirsin.':
    'Sign up with your @{domain} address. You can sign in after email verification and administrator approval.',
  'Yetkili yönetici hesabın ve parolanla giriş yap.':
    'Sign in with your authorized administrator account and password.',
  'Okul e-postan ve parolanla hesabına giriş yap.':
    'Sign in to your account with your school email and password.',
  'Hesabın için uzun ve benzersiz bir parola seç.':
    'Choose a long, unique password for your account.',
  'E-posta adresini doğrulamak için aşağıdaki düğmeye bas. Ardından yönetici onayı gerekir.':
    'Press the button below to verify your email address. Administrator approval is required after that.',
  'Okul e-posta adresini yaz. Uygun bir hesap varsa bağlantı göndereceğiz.':
    "Enter your school email address. If there's a matching account, we'll send you a link.",
  'Girişten sonra açmak istediğin sayfaya döneceksin.':
    "After signing in, you'll return to the page you wanted to open.",
  'Giriş veya kayıt seçimi': 'Sign in or sign up',
  'Kayıt ol': 'Sign up',
  'Bağlantıda doğrulama anahtarı bulunamadı. Yeni bir bağlantı iste.':
    'No verification token was found in the link. Request a new link.',
  'Ad soyad': 'Full name',
  'Kullanıcı adı veya okul e-postası': 'Username or school email',
  'Okul alan adı: @{domain}': 'School domain: @{domain}',
  'Yeni parola': 'New password',
  Parola: 'Password',
  'Kayıtlar şu anda kapalı.': 'Sign-ups are currently closed.',
  'İşlem sürüyor…': 'Working…',
  'Okul hesabımın parolasını unuttum': 'Forgot your school account password?',
  'Parolamı unuttum': 'Forgot your password?',
  'Yeni parola bağlantısı iste': 'Request a new password link',
  'Okul hesabı için doğrulama e-postası gönder':
    'Send a verification email for a school account',
  'Doğrulama e-postasını yeniden gönder': 'Resend verification email',
  'Girişe dön': 'Back to sign in',
  'Parola yenileme ve e-posta doğrulaması yalnızca okul e-postalı hesaplar içindir. Yönetici hesabı bu ekrandan oluşturulamaz.':
    "Password reset and email verification are only for accounts with a school email. Administrator accounts can't be created here.",
  'Hesabın e-posta doğrulaması ve yönetici onayı tamamlandığında etkinleşir. Yönetici hesabı bu ekrandan oluşturulamaz.':
    "Your account is activated once email verification and administrator approval are complete. Administrator accounts can't be created here.",

  // Account status labels (AuthApp.tsx `statusLabels` / `eligibilityLabels`).
  'Onay bekliyor': 'Awaiting approval',
  Etkin: 'Active',
  Reddedildi: 'Rejected',
  'Devre dışı': 'Disabled',
  Bekliyor: 'Pending',
  Onaylandı: 'Approved',

  // Account page.
  'Çıkılıyor…': 'Signing out…',
  'Çıkış yap': 'Sign out',
  'Çıkış yapılamadı. Bağlantını kontrol edip yeniden dene.':
    "Couldn't sign out. Check your connection and try again.",
  Hesabım: 'My account',
  HESABIN: 'YOUR ACCOUNT',
  'Merhaba, {name}.': 'Hi, {name}.',
  'KoçBenefits hesabına giriş yaptın.':
    "You're signed in to your KoçBenefits account.",
  'Kullanıcı adı': 'Username',
  'Okul e-postası': 'School email',
  'Hesap durumu': 'Account status',
  'Yönetici hesabı': 'Administrator account',
  'E-posta doğrulaması': 'Email verification',
  Doğrulandı: 'Verified',
  'Yönetici onayı': 'Administrator approval',
  Rol: 'Role',
  "Hesabınla KoçBenefits'e bağlısın.":
    'Your account is connected to KoçBenefits.',
  'Yayımlanmış avantajlara öğrenci panelinden ulaşabilir, koşullarını inceleyebilir ve favorilerine ekleyebilirsin.':
    'You can find published benefits in the student panel, check their terms and add them to your favorites.',
  'Öğrenci paneline git': 'Go to the student panel',
  'Hesap yönetimi için yönetici yetkisi gerekir.':
    'Account management requires administrator permission.',

  // Administrator account list.
  YÖNETİM: 'ADMINISTRATION',
  'Öğrenci başvuruları': 'Student applications',
  'Öğrenci başvurularını incele ve hesap rollerini yönet. E-posta doğrulanmadan verilen onay hesabı etkinleştirmez.':
    "Review student applications and manage account roles. Approval doesn't activate an account until its email is verified.",
  'İşletme ve avantaj yönetimine soldaki menüden ulaşabilirsin.':
    'You can manage businesses and benefits from the menu on the left.',
  'Hesaplarda ara': 'Search accounts',
  'Ad, e-posta veya kullanıcı adı': 'Name, email or username',
  'Hesap rolü': 'Account role',
  'Tüm roller': 'All roles',
  'Tüm durumlar': 'All statuses',
  'Başvuru onayı': 'Application approval',
  'Tüm başvurular': 'All applications',
  'Hesaplar yükleniyor…': 'Loading accounts…',
  'Hesaplar alınamadı. Oturumun veya bağlantın sona ermiş olabilir.':
    "Couldn't load accounts. Your session or connection may have expired.",
  'Yeniden dene': 'Try again',
  '{accounts} hesap · {pending} başvuru bekliyor':
    'Accounts: {accounts} · Pending applications: {pending}',
  'İlk 1000 eşleşme gösteriliyor. Arama ve filtrelerle sonuçları daralt.':
    'Showing the first 1000 matches. Use search and filters to narrow the results.',
  'Hesap türü': 'Account type',
  'Özel yönetici': 'Dedicated administrator',
  'E-posta': 'Email',
  Doğrulanmadı: 'Not verified',
  Onay: 'Approval',
  'Devre dışı bırak': 'Disable',
  'Hesabı etkinleştir': 'Activate account',
  'başvuru::Onayla': 'Approve',
  'E-posta doğrulaması bekleniyor': 'Awaiting email verification',
  Reddet: 'Reject',
  'Öğrenci rolü ver': 'Assign student role',
  'Yönetici rolü ver': 'Assign administrator role',
  'Eşleşen hesap bulunamadı.': 'No matching accounts found.',

  // Administrator confirmation dialog.
  'Başvuruyu onayla': 'Approve application',
  'Başvuruyu reddet': 'Reject application',
  'Bu hesap devre dışı bırakılacak ve mevcut oturumları kapatılacak.':
    'This account will be disabled and its current sessions will be signed out.',
  'Bu hesabın giriş erişimi yeniden etkinleştirilecek.':
    'Sign-in access for this account will be restored.',
  'Bu hesap diğer kullanıcıların başvurularını ve rollerini yönetebilecek.':
    "This account will be able to manage other users' applications and roles.",
  'Bu hesabın yönetim alanına erişimi kaldırılacak.':
    "This account's access to the administration area will be removed.",
  'E-posta doğrulaması da tamamlandığında bu hesap giriş yapabilecek.':
    'This account will be able to sign in once email verification is also complete.',
  'Bu başvuru reddedilecek ve öğrenci giriş yapamayacak.':
    "This application will be rejected and the student won't be able to sign in.",
  'Mevcut yönetici parolan': 'Your current administrator password',
  'Bu hesap için belirtilen işlemi onaylıyorum.':
    'I confirm this action for this account.',
  Vazgeç: 'Cancel',
  'İşleniyor…': 'Processing…',

  // System status and connection screens.
  'Bağlantı kontrol ediliyor…': 'Checking connection…',
  'API ve PostgreSQL şeması hazır': 'API and PostgreSQL schema are ready',
  'Bağlantı kurulamadı.': "Couldn't connect.",
  'Bağlantıyı yeniden kontrol et': 'Check connection again',
  'Merhaba, bağlantı kuruluyor…': 'Hi, connecting…',
  'Şu anda bağlantı kurulamıyor.': "Can't connect right now.",
  'Güvenli oturumun kontrol ediliyor.': 'Checking your secure session.',
  'Hesap hizmetine ulaşılamadı. Biraz sonra yeniden dene.':
    "Couldn't reach the account service. Try again in a moment.",
  'Bağlanıyor…': 'Connecting…',
  'Giriş formuna geç': 'Skip to sign-in form',
  'Giriş ve kayıt': 'Sign in and sign up',
  'Ana sayfaya dön': 'Back to home',

  // Landing page (Landing.tsx).
  'Üst menüyü göster': 'Show top menu',
  'KoçBenefits tanıtım': 'KoçBenefits introduction',
  'Neler var?': "What's inside?",
  'Nasıl çalışır?': 'How it works',
  'Kahve & yemek': 'Coffee & food',
  'Günün küçük molaları': 'Little breaks in your day',
  'Bir kahve molasından fazlası.': 'More than a coffee break.',
  'Restoran ve kafe avantajlarını aynı yerde incele. Geçerli şubeleri ve minimum harcama koşullarını gitmeden önce gör.':
    'Browse restaurant and café benefits in one place. See participating branches and minimum spend before you go.',
  'Günlük hayatına küçük bir katkı': 'A little boost to your everyday life',
  'Kültür & etkinlik': 'Culture & events',
  'Bir sonraki planın': 'Your next plan',
  'Bir sonraki planına ilham.': 'Inspiration for your next plan.',
  'Etkinlik avantajlarını keşfet; hangi tarihlerde ve hangi koşullarda geçerli olduklarını detay sayfasından öğren.':
    'Explore event benefits and check the details page to see which dates and terms they apply to.',
  'Okuldan sonraki planlara': 'For your after-school plans',
  'Alışveriş & daha fazlası': 'Shopping & more',
  'İhtiyacına göre keşfet': 'Explore what you need',
  'İhtiyacına uygun olanı bul.': 'Find what fits your needs.',
  'Giyim, teknoloji, spor ve diğer kategorileri incele. İlgini çeken avantajları favorilerine ekleyip daha sonra kolayca ulaş.':
    'Browse clothing, tech, sports and other categories. Add benefits you like to your favorites and find them easily later.',
  'Keşfet, kaydet, yeniden bul': 'Explore, save, find again',
  'Okuldan doğan bir fikir. Günlük hayatına uzanan avantajlar.':
    'An idea born at school. Benefits for your everyday life.',
  'Koç Okulu 10. sınıf kabinesinin, öğrenciler için geliştirdiği iş ortaklıkları tek bir yerde.':
    'Partnerships built for students by the Koç School 10th-grade cabinet, all in one place.',
  'SENİN OKULUN. SENİN AVANTAJLARIN.': 'YOUR SCHOOL. YOUR BENEFITS.',
  'Günün nereye götürürse.': 'Wherever your day takes you.',
  'İlgi alanına göre keşfet; her avantajın koşullarına tek yerden ulaş.':
    'Explore by interest and find the terms of every benefit in one place.',
  'Avantaj kategorilerini tanı': 'Benefit categories',
  'Bu alan kategorileri tanıtır. Güncel işletme ve avantajları giriş yaptıktan sonra görebilirsin.':
    'This section introduces the categories. You can see current businesses and benefits after you sign in.',
  'BAŞLAMAK KOLAY': 'GETTING STARTED IS EASY',
  'Okul e-postandan ilk keşfine.': 'From your school email to your first find.',
  'Okul adresinle katıl': 'Join with your school address',
  '@{domain} adresinle kayıt ol. E-posta adresini doğrula ve yönetici onayını bekle.':
    'Sign up with your @{domain} address. Verify your email and wait for administrator approval.',
  'Sana uygun olanı keşfet': 'Explore what suits you',
  'Kategorileri incele, koşulları oku. Beğendiğin avantajları favorilerine kaydet.':
    'Browse categories and read the terms. Save the benefits you like to your favorites.',
  'Talimatları izle, yararlan': 'Follow the steps and enjoy',
  'İşletmenin belirlediği kod, bağlantı, QR veya üyelik kartı yöntemini kullan. Her avantajın yöntemi kendi sayfasında açıklanır.':
    "Use the code, link, QR code or membership card method set by the business. Each benefit's method is explained on its own page.",
  'AKLINDA KALMASIN': 'GOOD TO KNOW',
  'Küçük sorular,': 'Small questions,',
  'net cevaplar.': 'clear answers.',
  'Katılmadan önce bilmek isteyebileceklerin.':
    'Things you might want to know before joining.',
  'KoçBenefits’i kimler kullanabilir?': 'Who can use KoçBenefits?',
  'İzin verilen okul e-posta adresine sahip, e-postasını doğrulamış ve yönetici onayı tamamlanmış öğrenciler kullanabilir.':
    'Students with an allowed school email address who have verified their email and received administrator approval.',
  'Kayıt olduktan hemen sonra giriş yapabilir miyim?':
    'Can I sign in right after signing up?',
  'Önce e-posta doğrulamasını tamamlamalısın. Yönetici onayı da tamamlandığında hesabın etkinleşir.':
    'First, complete email verification. Your account is activated once administrator approval is also complete.',
  'Her işletmede aynı şekilde mi kullanılıyor?':
    'Does it work the same way at every business?',
  'Hayır. Bazı avantajlarda kod, bazılarında bağlantı, QR veya üyelik kartı kullanılır. Geçerlilik tarihleri, şubeler ve istisnalar avantajın detayında yer alır.':
    "No. Some benefits use a code, others a link, QR code or membership card. Valid dates, branches and exclusions are listed in each benefit's details.",
  'Bu projeyi kim hazırlıyor?': 'Who is behind this project?',
  'KoçBenefits, Koç Okulu 10. sınıf kabinesinin öğrencilerin iş ortaklıklarından kolayca yararlanması için geliştirdiği bir okul projesidir.':
    'KoçBenefits is a school project built by the Koç School 10th-grade cabinet to help students easily make use of partnerships.',
  'BİRLİKTE, DAHA AVANTAJLI.': 'BETTER TOGETHER.',
  'Keşfetmeye okulundan başla.': 'Start exploring at your school.',
  'Okul e-postanla KoçBenefits’e katıl.':
    'Join KoçBenefits with your school email.',

  // Theme switcher (ThemeToggle.tsx).
  'Karanlık tema': 'Dark theme',
  'Aydınlık temaya geç': 'Switch to light theme',
  'Karanlık temaya geç': 'Switch to dark theme',
  Aydınlık: 'Light',
  Karanlık: 'Dark',
  '@{domain} adresinle kayıt ol ve e-posta adresini doğrula. Hesabın hemen açılır.':
    'Sign up with your @{domain} address and verify your email. Your account opens right away.',
  '@{domain} adresinle kayıt ol. E-postanı doğruladığın anda giriş yapabilirsin.':
    'Sign up with your @{domain} address. You can sign in as soon as you verify your email.',
  'E-posta adresini doğrulamak için aşağıdaki düğmeye bas. Ardından hemen giriş yapabilirsin.':
    'Press the button below to verify your email address. You can sign in right after.',
  'Hesabın, okul e-postanı doğruladığında etkinleşir. Yönetici hesabı bu ekrandan oluşturulamaz.':
    "Your account is activated when you verify your school email. Administrator accounts can't be created on this screen.",
  'Okul e-postana gelen bağlantıyla adresini doğruladığın anda giriş yapabilirsin.':
    'You can sign in as soon as you verify your address with the link sent to your school email.',
  'İzin verilen okul e-posta adresine sahip ve e-postasını doğrulamış öğrenciler kullanabilir.':
    'Students who have an allowed school email address and have verified it can use it.',
  'KVKK aydınlatma metnini': 'I have read the privacy notice',
  'okudum.': '(KVKK).',
  'Kişisel verilerin korunması': 'Privacy and personal data',
  'KVKK AYDINLATMA METNİ': 'PRIVACY NOTICE (KVKK)',
  'Profile dön': 'Back to profile',
  'KoçBenefits, okul öğrenci kabinesi tarafından öğrencilere avantaj sunmak için işletilir. Bu metin, platformu kullanırken hangi bilgilerinin neden saklandığını ve haklarını açıklar.':
    "KoçBenefits is run by the school's student cabinet to offer benefits to students. This notice explains which of your details are stored while you use the platform, why, and what your rights are.",
  'Hangi bilgilerin saklanıyor?': 'What is stored about you?',
  'Adın ve @{domain} uzantılı okul e-posta adresin.':
    'Your name and your @{domain} school email address.',
  'Parolan: yalnızca geri döndürülemeyen özeti saklanır; parolanı kimse göremez.':
    'Your password: only an irreversible hash is stored; nobody can see your password.',
  'Favorilerine eklediğin avantajlar ve dil tercihin.':
    'The benefits you add to your favorites and your language preference.',
  'Hangi avantajın detayını hangi gün açtığın (avantaj başına günde en fazla bir kayıt).':
    'Which benefit details you opened on which day (at most one record per benefit per day).',
  'Oturum kayıtların ve hesap işlemlerinin zamanı (kayıt, e-posta doğrulama, giriş, parola yenileme).':
    'Your sessions and the time of account actions (sign-up, email verification, sign-in, password reset).',
  'Konum, rehber, fotoğraf veya ödeme bilgisi toplanmaz. Kod ya da QR görüntülemen alışveriş kaydı oluşturmaz.':
    'No location, contacts, photos or payment details are collected. Viewing a code or QR does not create a purchase record.',
  'Neden saklanıyor?': 'Why is it stored?',
  'Okulun öğrencisi olduğunu doğrulamak ve hesabını korumak.':
    'To verify that you are a student of the school and to protect your account.',
  'Avantajları sana göstermek ve favorilerini hatırlamak.':
    'To show you the benefits and remember your favorites.',
  'Hangi avantajların ilgi gördüğünü toplu sayılarla görmek ve yeni iş ortaklıklarını buna göre planlamak.':
    'To see in aggregate numbers which benefits are popular and plan new partnerships accordingly.',
  'Kimler görebilir?': 'Who can see it?',
  'Bilgilerini yalnızca yetkili kabine yöneticileri görebilir. İşletmelerle adın, e-postan veya kişisel kullanımın paylaşılmaz; işletmelere yalnızca toplu sayılar aktarılabilir. Doğrulama ve parola yenileme e-postaları bir e-posta hizmeti üzerinden gönderilir. Bilgilerin reklam amacıyla kullanılmaz ve satılmaz.':
    'Only authorized cabinet administrators can see your details. Your name, email and personal usage are never shared with businesses; only aggregate numbers may be passed on to them. Verification and password reset emails are sent through an email service. Your details are not used for advertising and are never sold.',
  'Ne kadar süre saklanıyor?': 'How long is it kept?',
  'Bilgilerin, hesabın açık olduğu sürece saklanır. Hesabını sildiğinde hesabın, favorilerin, görüntüleme kayıtların ve oturumların kalıcı olarak silinir; işlem günlüğünde yalnızca kimliğinle ilişkilendirilemeyen bir kayıt numarası kalır.':
    'Your details are kept for as long as your account is open. When you delete your account, your account, favorites, view records and sessions are permanently deleted; only a record number that cannot be linked to your identity remains in the audit log.',
  Hakların: 'Your rights',
  '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında bilgilerine erişme, düzeltilmesini veya silinmesini isteme hakkın vardır. Hesabını istediğin zaman Profil ve Hesap sayfasındaki “Hesabımı sil” seçeneğiyle silebilirsin. Diğer istek ve soruların için Yardım ve Destek bölümündeki iletişim bilgisini kullanabilirsin.':
    'Under Turkish Personal Data Protection Law no. 6698 (KVKK) you have the right to access your details and to ask for them to be corrected or deleted. You can delete your account at any time with “Delete my account” on the Profile and account page. For other requests and questions, use the contact details under Help and support.',
  '18 yaşından küçüksen, bu metni velinle birlikte okumanı öneririz.':
    'If you are under 18, we recommend reading this notice together with your parent or guardian.',
  'Parolan 7–128 karakter uzunluğunda olmalı.':
    'Your password must be 7–128 characters long.',
  '7–128 karakter. Boşluk ve Türkçe karakter kullanabilirsin.':
    '7–128 characters. Spaces and Turkish characters are allowed.',
};
