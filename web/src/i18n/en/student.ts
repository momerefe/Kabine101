// Student panel (StudentPanel.tsx, student-api.ts).
// Keys are the exact Turkish source text; values are the English translation.
export const student: Record<string, string> = {
  // student-api.ts: request errors
  'Bu avantaj bulunamadı veya artık erişilebilir değil.':
    'This benefit could not be found or is no longer available.',
  'Bu içeriğe erişilemiyor. Oturumunu ve hesap durumunu kontrol et.':
    'This content is not accessible. Check your session and account status.',
  'İşlem tamamlanamadı. Lütfen yeniden dene.':
    'The action could not be completed. Please try again.',

  // student-api.ts: categories, methods, statuses
  'Yeme & içme': 'Food & drink',
  'Giyim & moda': 'Clothing & fashion',
  Teknoloji: 'Technology',
  'Spor & fitness': 'Sports & fitness',
  'Eğlence & etkinlik': 'Entertainment & events',
  'Diğer avantajlar': 'Other benefits',
  'İndirim kodu': 'Discount code',
  'Avantaj bağlantısı': 'Benefit link',
  'QR kodu': 'QR code',
  'Üyelik kartı': 'Membership card',
  Aktif: 'Active',
  Yakında: 'Upcoming',
  'Süresi doldu': 'Expired',
  'Artık erişilemiyor': 'No longer available',

  // Navigation sections
  'Genel Bakış': 'Overview',
  'Avantajları Keşfet': 'Explore benefits',
  Keşfet: 'Explore',
  Favorilerim: 'My favorites',
  Favoriler: 'Favorites',
  'Kullanım Geçmişi': 'Usage history',
  Geçmiş: 'History',
  'Profil ve Hesap': 'Profile and account',
  Profil: 'Profile',
  'Yardım ve Destek': 'Help and support',
  Yardım: 'Help',

  // Shell
  'Henüz bir destek iletişim bilgisi tanımlanmadı.':
    'No support contact has been set up yet.',
  'Favorilerden çıkar': 'Remove from favorites',
  'Favorilere ekle': 'Add to favorites',
  Kaydedildi: 'Saved',
  Kaydet: 'Save',
  'Artık erişilemeyen avantaj': 'Benefit no longer available',
  'Bu avantajın bilgileri artık gösterilemiyor.':
    'The details of this benefit can no longer be shown.',
  'Kullanıma kapalı': 'Not available',
  Avantaj: 'Benefit',
  'Avantajlar yükleniyor…': 'Loading benefits…',
  'Avantajlara ulaşılamadı': 'Couldn’t load benefits',
  'Yeniden dene': 'Try again',
  'Henüz kaydettiğin bir avantaj yok.': 'You haven’t saved any benefits yet.',
  'Yeni keşifler için takipte kal.': 'Stay tuned for new finds.',
  'Aramana uygun bir avantaj bulunamadı.': 'No benefits match your search.',
  'Henüz yayımlanmış bir avantaj yok.': 'No benefits have been published yet.',
  'Avantajları keşfet': 'Explore benefits',
  'Sonuçların bir bölümü gösteriliyor. Arama veya kategori seçerek daraltabilirsin.':
    'Only some of the results are shown. You can narrow them down by searching or choosing a category.',
  'Avantajlarda ara': 'Search benefits',
  'Bir avantaj keşfet…': 'Explore a benefit…',
  Ara: 'Search',
  'Avantaj detayı': 'Benefit details',
  'Sayfa bulunamadı': 'Page not found',
  'İçeriğe geç': 'Skip to content',
  'ÖĞRENCİYE AYRICALIK': 'PERKS FOR STUDENTS',
  'ÖĞRENCİ PANELİ': 'STUDENT PANEL',
  'Birlikte, daha avantajlı.': 'Better together.',
  'Öğrencilerden, öğrencilere.': 'By students, for students.',
  'Yönetime dön': 'Back to management',
  'Öğrenci paneli': 'Student panel',
  'Mobil ana menü': 'Mobile main menu',

  // Overview
  'Merhaba, {name}.': 'Hi, {name}.',
  'Küçük ayrıcalıklar, güzel keşifler. Bugün ne yapmak istersin?':
    'Little perks, great finds. What would you like to do today?',
  'Kabineden duyuru': 'Announcement from the Cabinet',
  '{platform} İLE TANIŞ': 'MEET {platform}',
  'Koçlu olmanın': 'Being a Koç student',
  'bir de': 'comes with',
  'bu yanı var.': 'this side too.',
  'Kahve molandan hafta sonu planına,':
    'From your coffee break to your weekend plans,',
  'sana özel avantajlar burada.': 'benefits just for you are right here.',
  'Öğrencilerden,': 'By students,',
  'öğrencilere.': 'for students.',
  'BİRLİKTE, DAHA AVANTAJLI.': 'BETTER TOGETHER.',
  'Ne keşfetmek istersin?': 'What would you like to explore?',
  'Bir göz at, sevebilirsin.': 'Take a look, you might love these.',
  'Tümünü gör': 'See all',
  'Bir avantajı kullanmak çok kolay.': 'Using a benefit is easy.',
  'Keşfet. Koşulları incele. İşletmeye uygun yöntemi seç.':
    'Explore. Review the conditions. Choose the method that fits the business.',
  'Nasıl çalışır?': 'How does it work?',

  // Explore
  'Yeni favorini bul. Sana uygun avantajı kolayca keşfet.':
    'Find your new favorite. Easily explore the benefits that suit you.',
  'Yenileniyor…': 'Refreshing…',
  'Avantajları yenile': 'Refresh benefits',
  'Kategori filtresi': 'Category filter',
  Tümü: 'All',

  // Favorites and history
  'Beğendiğin avantajlar, yeniden keşfetmen için burada. Favorilerin hesabına bağlı saklanır.':
    'The benefits you liked are here for you to revisit. Your favorites are saved to your account.',
  'Doğrulanmış avantaj kullanımlarının yer alacağı bölüm.':
    'This is where your verified benefit uses will appear.',
  'Henüz doğrulanmış bir kullanım yok.': 'No verified uses yet.',
  'Kod görüntülemek, bağlantı açmak veya QR göstermek kullanım onayı değildir. Bu işlemler kullanım kaydı oluşturmaz.':
    'Viewing a code, opening a link or showing a QR code doesn’t confirm a use. These actions don’t create a usage record.',

  // Profile
  'Hesap bilgilerin ve oturumun.': 'Your account details and session.',
  'E-posta': 'Email',
  'E-postasız yönetici hesabı': 'Administrator account without email',
  'Hesap durumu': 'Account status',
  'İnceleme gerekiyor': 'Needs review',
  Rol: 'Role',
  Yönetici: 'Administrator',
  Öğrenci: 'Student',
  'Parolamı yenile': 'Reset my password',
  Oturum: 'Session',
  'Bu cihazdaki oturumunu güvenle kapat.':
    'Securely sign out of your session on this device.',

  // Help
  'Aradığın yanıtı bul, avantajları kolayca keşfet.':
    'Find the answer you need and explore benefits with ease.',
  'Avantajlardan nasıl yararlanabilirim?': 'How do I use benefits?',
  'Keşfet bölümünden bir avantaj seç. Koşullarını, geçerlilik tarihlerini ve varsa öğrenci doğrulama gereksinimini incele. Aktif avantajın kullanım düğmesine basarak işletmenin tanımladığı yöntemi aç.':
    'Pick a benefit in Explore. Review its conditions, validity dates and any student verification requirement. Then press the button on an active benefit to open the method set by the business.',
  'Kod veya QR görüntülediğimde kullanılmış sayılır mı?':
    'Does viewing a code or QR count as using it?',
  'Hayır. Görüntüleme ve bağlantı açma kullanım onayı değildir; kullanım geçmişinde kayıt oluşturmaz.':
    'No. Viewing and opening a link don’t confirm a use, and they don’t create a record in your usage history.',
  'Favorilerim nerede tutuluyor?': 'Where are my favorites kept?',
  'Favorilerin hesabına bağlı olarak sunucuda saklanır. Bir avantaj kaldırıldığında kayıtlı favorini listeden çıkarabilirsin.':
    'Your favorites are stored on the server and linked to your account. If a benefit is removed, you can remove the saved favorite from your list.',
  'Süresi dolan avantajlar kullanılabilir mi?': 'Can expired benefits be used?',
  'Hayır. Yakında başlayacak veya süresi dolmuş avantajların durumu gösterilir ve kullanım kapalıdır.':
    'No. Upcoming and expired benefits show their status, but they can’t be used.',
  'Bir sorunun mu var?': 'Have a question?',
  'Destek bilgileri yüklenemedi.': 'Support details couldn’t be loaded.',
  'Destek bilgileri yükleniyor…': 'Loading support details…',
  'Sayfa bulunamadı.': 'Page not found.',
  'Genel bakışa dön': 'Back to overview',

  // Benefit detail
  'Avantaj yükleniyor…': 'Loading benefit…',
  'Avantaja ulaşılamadı': 'Couldn’t load this benefit',
  'Kopyalandı.': 'Copied.',
  'Otomatik kopyalanamadı. Metni seçerek elle kopyalayabilirsin.':
    'Couldn’t copy automatically. You can select the text and copy it yourself.',
  'Geçerli ürünler': 'Eligible products',
  'Geçerli şubeler': 'Participating branches',
  İstisnalar: 'Exclusions',
  'Öğrenci doğrulaması': 'Student verification',
  'Minimum harcama': 'Minimum spend',
  Başlangıç: 'Starts',
  'Son geçerlilik': 'Valid until',
  'Avantajlara dön': 'Back to benefits',
  'Avantajı kullan': 'Use benefit',
  'Sana özel avantaj': 'A benefit just for you',
  '{method} ile kullanım': 'Redemption method: {method}',
  'Nasıl kullanılır?': 'How to use it',
  'Bu avantaj şu anda kullanıma açık değil.':
    'This benefit isn’t available to use right now.',
  'Kontrol ediliyor…': 'Checking…',
  'Kodu görüntüle': 'View code',
  'QR kodunu göster': 'Show QR code',
  'Üyelik bilgisini göster': 'Show membership details',
  'Avantaj bağlantısını getir': 'Get benefit link',
  'İndirim kodun': 'Your discount code',
  'Kodu kopyala': 'Copy code',
  'Avantaj bağlantısını aç': 'Open benefit link',
  'Geçerli bir bağlantı tanımlanmadı.': 'No valid link has been set up.',
  'Üyelik bilgisi tanımlanmadı.': 'No membership details have been set up.',
  'Görüntülemek veya bağlantıyı açmak kullanım onayı değildir. Kullanım kaydı oluşturmaz.':
    'Viewing or opening the link doesn’t confirm a use and doesn’t create a usage record.',
  'Avantajı paylaş · bağlantıyı kopyala': 'Share benefit · copy link',
  'Elle kopyalanacak metin': 'Text to copy manually',
  'Kullanım koşulları': 'Conditions of use',
  'Yararlanmadan önce bilmen gerekenler.':
    'What you need to know before you use it.',
  'Ek kullanım koşulu belirtilmedi.': 'No additional conditions specified.',
  'İşletme kimliği: {id}': 'Business ID: {id}',
  'İşletmenin tanımladığı kullanım QR kodu':
    'Redemption QR code set by the business',
  'Tanımlı içerik QR koduna dönüştürülemedi. İşletmenin destek bilgileri üzerinden yardım alabilirsin.':
    'The content couldn’t be turned into a QR code. You can get help using the business’s support details.',
  Yeni: 'New',
  'Bugün son gün': 'Last day today',
  'Yarın bitiyor': 'Ends tomorrow',
  'Son {days} gün': '{days} days left',
  'Bu hafta eklenenler': 'Added this week',
  'Bitmek üzere, kaçırma.': "Ending soon, don't miss out.",
  'Haritada aç': 'Open in maps',
  'İşletmeyi haritada ara': 'Find the business on the map',
  'Kasada göster': 'Show at checkout',
  'Bu ekranı kasadaki görevliye göster.': 'Show this screen to the cashier.',
  'Canlı ekran': 'Live screen',
  'Kişisel verilerin': 'Your personal data',
  'Hangi bilgilerinin neden saklandığını aydınlatma metninde okuyabilirsin.':
    'Read the privacy notice to see which of your details are stored and why.',
  'Aydınlatma metnini oku': 'Read the privacy notice',
  'Hesabımı sil': 'Delete my account',
  'Hesabın, favorilerin ve görüntüleme kayıtların kalıcı olarak silinir. Bu işlem geri alınamaz.':
    "Your account, favorites and view records are permanently deleted. This can't be undone.",
  'Hesabını silmek istediğine emin misin?':
    'Are you sure you want to delete your account?',
  'Daha sonra aynı okul e-postasıyla yeniden kayıt olabilirsin.':
    'You can sign up again later with the same school email.',
  'Onaylamak için parolanı yaz': 'Type your password to confirm',
  'Hesabımı kalıcı olarak sil': 'Delete my account permanently',
  'Hesap silinemedi. Bağlantını kontrol edip yeniden dene.':
    "The account couldn't be deleted. Check your connection and try again.",
  'Hayır. Kodu veya QR kodunu görüntülemek ve bağlantıyı açmak kullanım sayılmaz; istediğin kadar bakabilirsin.':
    "No. Viewing the code or QR and opening the link don't count as using it; you can look as often as you like.",
  'Hesabını, tercihlerini ve güvenliğini buradan yönet.':
    'Manage your account, preferences and security here.',
  'Hesap bilgileri': 'Account details',
  Adın: 'Your name',
  'Bu ad, “Kasada göster” ekranında da görünür.':
    'This name also appears on the “Show at checkout” screen.',
  'Adını düzenle': 'Edit your name',
  'Adın güncellendi.': 'Your name has been updated.',
  'Adın kaydedilemedi. Yeniden dene.':
    "Your name couldn't be saved. Try again.",
  '{date} tarihinden beri üye': 'Member since {date}',
  Favori: 'Favorites',
  'İncelenen avantaj': 'Benefits viewed',
  Tercihler: 'Preferences',
  Güvenlik: 'Security',
  Parola: 'Password',
  'Mevcut parolanla yeni bir parola belirle. Diğer cihazlardaki oturumların kapanır.':
    "Set a new password using your current one. You'll be signed out on your other devices.",
  'Parolayı değiştir': 'Change password',
  'Mevcut parola': 'Current password',
  'Yeni parola (tekrar)': 'New password (again)',
  'Yeni parola {min}–128 karakter olmalı.':
    'The new password must be {min}–128 characters.',
  'Yeni parolalar eşleşmiyor.': "The new passwords don't match.",
  '{min}–128 karakter. Boşluk ve Türkçe karakter kullanabilirsin.':
    '{min}–128 characters. Spaces and Turkish characters are allowed.',
  'Parolayı kaydet': 'Save password',
  'Parola değiştirilemedi. Yeniden dene.':
    "The password couldn't be changed. Try again.",
  'Mevcut parolanı hatırlamıyor musun?':
    "Don't remember your current password?",
  'E-postayla yenile': 'Reset it by email',
  'Bu cihaz': 'This device',
  'Tüm cihazlar': 'All devices',
  'Telefonunu kaybettiysen veya başka bir cihazda açık unuttuysan, hepsinden aynı anda çıkış yap.':
    'If you lost your phone or left yourself signed in somewhere else, sign out everywhere at once.',
  'Tüm cihazlardan çıkış yap': 'Sign out on all devices',
  'Evet, hepsinden çık': 'Yes, sign out everywhere',
  'Çıkış yapılıyor…': 'Signing out…',
  'Oturumlar kapatılamadı. Yeniden dene.': "Couldn't sign you out. Try again.",
  'Aydınlatma metni': 'Privacy notice',
  'Verilerimi indir': 'Download my data',
  'Hesap bilgilerin, favorilerin ve görüntüleme kayıtların tek bir dosya olarak iner.':
    'Your account details, favorites and view records download as a single file.',
  'Dosya hazırlanamadı. Bağlantını kontrol edip yeniden dene.':
    "The file couldn't be prepared. Check your connection and try again.",
  'Hazırlanıyor…': 'Preparing…',
  Tema: 'Theme',
  'Tema tercihin bu cihazda saklanır.':
    'Your theme preference is saved on this device.',
};
