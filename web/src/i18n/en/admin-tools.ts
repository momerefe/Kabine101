// Administrator overview, audit log, settings, analytics, accounts tools and calendar (AdminTools.tsx, Overview.tsx, Calendar.tsx).
// Keys are the exact Turkish source text; values are the English translation.
export const adminTools: Record<string, string> = {
  // Audit action labels (auditActionLabels in AdminTools.tsx)
  'Hesap başvurusu oluşturuldu': 'Account application created',
  'Yönetici hesabı oluşturuldu': 'Administrator account created',
  'Özel yönetici hesabı oluşturuldu': 'Special administrator account created',
  'Hesaba giriş yapıldı': 'Signed in to account',
  'Hesaptan çıkış yapıldı': 'Signed out of account',
  'E-posta doğrulaması istendi': 'Email verification requested',
  'E-posta doğrulandı': 'Email verified',
  'Parola yenileme istendi': 'Password reset requested',
  'Parola yenilendi': 'Password reset',
  'İşletme kaydedildi': 'Business saved',
  'Avantaj kaydedildi': 'Benefit saved',
  'Avantaj yayımlandı': 'Benefit published',
  'Avantaj askıya alındı': 'Benefit suspended',
  'Öğrenci başvurusu onaylandı': 'Student application approved',
  'Öğrenci başvurusu reddedildi': 'Student application rejected',
  'Yönetici rolü verildi': 'Administrator role granted',
  'Öğrenci rolü verildi': 'Student role granted',
  'Hesap etkinleştirildi': 'Account activated',
  'Hesap devre dışı bırakıldı': 'Account disabled',
  'Platform ayarları kaydedildi': 'Platform settings saved',
  'Takvim etkinliği kaydedildi': 'Calendar event saved',
  'Takvim etkinliği silindi': 'Calendar event deleted',

  // Audit entity labels (entityLabels in AdminTools.tsx)
  İşletme: 'Business',
  Avantaj: 'Benefit',
  Hesap: 'Account',
  Platform: 'Platform',
  'Takvim etkinliği': 'Calendar event',
  Diğer: 'Other',

  // AdminTools.tsx: shared
  'Ayarlar başka bir yönetici tarafından değiştirildi. Girdiğin bilgiler korundu. Güncel ayarları yeniden yükleyerek karşılaştır.':
    'Another administrator changed the settings. Your entries were kept. Reload the latest settings to compare.',
  'Veriler alınamadı. Oturumunu ve bağlantını kontrol edip yeniden dene.':
    "Couldn't load the data. Check your session and connection, then try again.",
  'Yeniden dene': 'Try again',

  // AdminTools.tsx: audit log
  'Hesap ve yönetim işlemleri, en yeniden eskiye. Tarih filtreleri İstanbul saatine göre iki günü de kapsar.':
    'Account and administration actions, newest first. Date filters use Istanbul time and include both days.',
  'Günlükte ara': 'Search the log',
  'İşlemi yapan veya kayıt adı': 'Performed by or record name',
  'İşlem türü': 'Action type',
  'Tüm işlemler': 'All actions',
  'Başlangıç tarihi': 'Start date',
  'Bitiş tarihi': 'End date',
  'Bitiş tarihi başlangıçtan önce olamaz.':
    "The end date can't be before the start date.",
  'İşlem günlüğü yükleniyor…': 'Loading audit log…',
  '{count} işlem · Sayfa {page} / {pages}':
    'Actions: {count} · Page {page} of {pages}',
  'İşlem günlüğü': 'Audit log',
  'Tarih · İstanbul': 'Date · Istanbul',
  'İşlemi yapan': 'Performed by',
  İşlem: 'Action',
  Kayıt: 'Record',
  'Kayıt artık mevcut değil': 'Record no longer exists',
  'Eşleşen işlem bulunamadı.': 'No matching actions found.',
  'Arama veya tarih filtrelerini değiştirebilirsin.':
    'Try changing the search or date filters.',
  'Günlük sayfaları': 'Log pages',
  'Önceki sayfa': 'Previous page',
  'Sonraki sayfa': 'Next page',

  // AdminTools.tsx: platform settings
  'Platform ayarları yükleniyor…': 'Loading platform settings…',
  'Ayarlar alınamadı.': "Couldn't load the settings.",
  'Platform ayarları kaydedildi.': 'Platform settings saved.',
  'Platform adı boş olamaz.': "The platform name can't be empty.",
  'Destek iletişimi için e-posta, https bağlantısı veya telefon numarası gir.':
    'Enter an email, an https link or a phone number for support contact.',
  'PLATFORMUN KONTROLÜ SENDE': 'THE PLATFORM IS IN YOUR HANDS',
  'Öğrenci deneyimini düzenle.': 'Shape the student experience.',
  'Duyuruları, yardım bilgilerini ve ana sayfada gösterilen önerileri buradan yönet.':
    'Manage announcements, help information and home page recommendations here.',
  'Kayıt sürümü {revision}': 'Record version {revision}',
  'Platform kimliği': 'Platform identity',
  'Öğrenci ve yönetici panellerindeki platform adı.':
    'The platform name shown in the student and administrator panels.',
  'Platform adı': 'Platform name',
  'Öğrenci erişimi': 'Student access',
  'Okul e-posta alan adı': 'School email domain',
  'Alan adı sunucu yapılandırmasında korunur. Kayıtta okul e-postası doğrulaması ve yönetici onayı gerekir.':
    'The domain is kept in the server configuration. Sign-up requires school email verification and administrator approval.',
  'Yardım ve iletişim': 'Help and contact',
  'Öğrencilerin bir sorunla karşılaştığında göreceği bilgiler.':
    'Information students see when they run into a problem.',
  'Destek iletişimi': 'Support contact',
  'E-posta, https bağlantısı veya telefon; boş bırakılabilir.':
    'Email, https link or phone; can be left blank.',
  'Destek açıklaması': 'Support message',
  'Örneğin: Sorunu bildirirken işletme adını ve karşılaştığın hatayı paylaş.':
    'For example: When reporting a problem, include the business name and the error you saw.',
  'Yardım ve Destek sayfasında görünür. Boş bırakırsan gizlenir.':
    'Shown on the Help and Support page. Hidden if left blank.',
  'Öğrencilere duyuru': 'Announcement to students',
  'Giriş yapan öğrencilerin Genel Bakış sayfasında kısa bir mesaj göster.':
    'Show a short message on the Overview page for signed-in students.',
  'Duyuru metni': 'Announcement text',
  'Öğrencilerle paylaşmak istediğin güncel bilgiyi yaz.':
    'Write the latest news you want to share with students.',
  'Duyuruyu kaldırmak için metni temizleyip kaydet.':
    'To remove the announcement, clear the text and save.',
  'KAYDETMEDEN ÖNCE ÖNİZLEME': 'PREVIEW BEFORE SAVING',
  'Kabineden duyuru': 'Announcement from the cabinet',
  'Şu anda gösterilecek bir duyuru yok.':
    'There is no announcement to show right now.',
  'Ana sayfa önerileri': 'Home page recommendations',
  'Öğrencilerin avantajları keşfetmesine yardımcı ol.':
    'Help students discover benefits.',
  'Öne çıkan önerileri göster': 'Show featured recommendations',
  'Genel Bakış sayfasındaki “Bir göz at, sevebilirsin.” alanını açar. Kapatıldığında avantajlar Keşfet sayfasında erişilebilir kalır.':
    'Turns on the “Take a look, you might like it.” section on the Overview page. When it’s off, benefits remain available on the Explore page.',
  'Öne çıkarılacak avantajları yönet': 'Manage featured benefits',
  'Kaydettiğinde ne olur?': 'What happens when you save?',
  'Değişiklikler tüm öğrencilere sayfaları yenilendiğinde yansır. Kaydetme işlemi yönetici işlem günlüğüne eklenir.':
    'Changes reach all students when their pages refresh. Saving is recorded in the administrator audit log.',
  'Kaydediliyor…': 'Saving…',
  'Ayarları kaydet': 'Save settings',
  'Yükleniyor…': 'Loading…',
  'Güncel ayarları yeniden yükle': 'Reload latest settings',
  'Değişiklikler yalnızca “Ayarları kaydet” düğmesine bastığında uygulanır.':
    'Changes apply only when you press “Save settings”.',
  'Sunucudaki güncel ayarlar': 'Latest settings on the server',
  Belirtilmedi: 'Not specified',
  Gösterilmiyor: 'Not shown',
  'Öne çıkan öneriler': 'Featured recommendations',
  Gösteriliyor: 'Shown',
  Gizli: 'Hidden',
  'Formundaki bilgiler korundu. Güncel değerlerle devam etmek istersen aşağıdaki düğmeyi kullan.':
    'Your form entries were kept. To continue with the latest values, use the button below.',
  'Güncel ayarlar forma yüklendi.': 'Latest settings loaded into the form.',
  'Güncel değerleri forma uygula': 'Apply latest values to the form',

  // AdminTools.tsx: analytics
  Aktif: 'Active',
  Yakında: 'Upcoming',
  'Süresi doldu': 'Expired',
  Taslak: 'Draft',
  Askıda: 'Suspended',
  'İşletme etkin değil': 'Business inactive',
  Yayımlanmış: 'Published',
  'Görüntüleme ve favori istatistikleri': 'View and favorite statistics',
  'Bu veriler doğrulanmış avantaj kullanımını göstermez. Bir öğrencinin bir avantajı aynı İstanbul gününde tekrar açması tek görüntüleme sayılır. Favoriler mevcut toplamı gösterir; tarih aralığına bağlı değildir.':
    'This data doesn’t show verified benefit use. A student opening the same benefit again on the same Istanbul day counts as one view. Favorites show the current total and don’t depend on the date range.',
  'İstatistikleri yenile': 'Refresh statistics',
  'İstatistikler yükleniyor…': 'Loading statistics…',
  'Son 30 gün: {from} – {until} · İstanbul':
    'Last 30 days: {from} – {until} · Istanbul',
  'Son güncelleme: {time}': 'Last updated: {time}',
  'Görüntüleme · son 30 gün': 'Views · last 30 days',
  'Mevcut favori': 'Current favorites',
  'Toplam avantaj': 'Total benefits',
  'En çok görüntülenen {limit} avantaj': 'Top {limit} most viewed benefits',
  'Avantaj istatistikleri': 'Benefit statistics',
  'Avantaj / işletme': 'Benefit / business',
  Durum: 'Status',
  'Görüntüleme · 30 gün': 'Views · 30 days',
  'Henüz avantaj bulunmuyor.': 'No benefits yet.',
  'Avantajlar eklendiğinde görüntüleme ve favori sayıları burada gösterilecek.':
    'View and favorite counts will appear here once benefits are added.',

  // Overview.tsx
  'Yönetici erişimin doğrulanamadı. Oturumunu kontrol et.':
    "Couldn't verify your administrator access. Check your session.",
  'Genel bakış alınamadı. Bağlantını kontrol edip yeniden dene.':
    "Couldn't load the overview. Check your connection and try again.",
  'İş ortaklıkları, avantajlar ve öğrenci başvuruları tek bakışta.':
    'Partnerships, benefits and student applications at a glance.',
  'Son güncelleme:': 'Last updated:',
  İstanbul: 'Istanbul',
  'Yenileniyor…': 'Refreshing…',
  'Verileri yenile': 'Refresh data',
  'Yönetici erişimin doğrulanamadı. Oturumunu kontrol edip yeniden dene.':
    "Couldn't verify your administrator access. Check your session and try again.",
  'Veriler yenilenemedi. Son alınan bilgiler gösteriliyor.':
    "Couldn't refresh the data. Showing the last loaded information.",
  'Genel bakış hazırlanıyor': 'Preparing overview',
  'Güncel kayıtlar yükleniyor…': 'Loading latest records…',
  'Toplam işletme': 'Total businesses',
  '{count} aktif iş ortaklığı': 'Active partnerships: {count}',
  'Aktif avantaj': 'Active benefits',
  '{count} avantaj kaydı içinde': 'Out of {count} benefit records',
  'Aktif öğrenci': 'Active students',
  '{count} öğrenci hesabı içinde': 'Out of {count} student accounts',
  'Onay bekleyen başvuru': 'Applications awaiting approval',
  '{count} başvurunun e-postası doğrulandı':
    'Applications with verified email: {count}',
  'Yakında başlayacak': 'Upcoming',
  'Süresi dolmuş': 'Expired',
  'SIRADAKİ ADIMLAR': 'NEXT STEPS',
  'İlgi bekleyenler': 'Needs attention',
  'Öğrenci başvurularını incele': 'Review student applications',
  '{count} başvurunun e-postası doğrulandı.':
    'Applications with verified email: {count}.',
  'Avantaj taslaklarını tamamla': 'Finish benefit drafts',
  'Koşulları gözden geçir, yayına hazırla.':
    'Review the terms and get them ready to publish.',
  'Yaklaşan bitişleri kontrol et': 'Check upcoming end dates',
  'Bugün dahil 7 gün içinde bitecek aktif avantajlar.':
    'Active benefits ending within 7 days, including today.',
  '{count} öğrenci hesabında e-posta doğrulaması bekleniyor. Bu hesaplar onay bekleyen başvurularla örtüşebilir.':
    'Student accounts awaiting email verification: {count}. These accounts may overlap with applications awaiting approval.',
  AVANTAJLAR: 'BENEFITS',
  'Durum dağılımı': 'Status breakdown',
  Tümü: 'All',
  'Henüz avantaj kaydı yok. İlk avantajını ekleyerek başla.':
    'No benefit records yet. Start by adding your first benefit.',
  '{count} yayımlanmış avantaj · Aktif, yakında başlayacak ve süresi dolmuş kayıtları kapsar.':
    'Published benefits: {count} · Includes active, upcoming and expired records.',
  'İŞ ORTAKLIKLARI': 'PARTNERSHIPS',
  'Birlikte büyüyen ağ': 'A network growing together',
  'Görüşme sürecinde': 'In discussion',
  Sonlandırılmış: 'Ended',
  'İş ortaklıklarına git': 'Go to partnerships',
  'ÖNÜMÜZDEKİ 7 GÜN': 'NEXT 7 DAYS',
  'Yakında sona erecekler': 'Ending soon',
  'Önümüzdeki 7 gün içinde sona erecek aktif avantaj bulunmuyor.':
    'No active benefits end in the next 7 days.',
  'Bitiş tarihine göre ilk 5 kayıt gösteriliyor.':
    'Showing the first 5 records by end date.',
  'Aktif avantajları yönet': 'Manage active benefits',
  'SON HAREKETLER': 'RECENT ACTIVITY',
  'Yönetimden güncellemeler': 'Updates from administration',
  'Yönetim kaydı güncellendi': 'Administration record updated',
  'Henüz yönetim hareketi yok. Yeni işlemler burada görünecek.':
    'No administration activity yet. New actions will appear here.',

  // Calendar.tsx: event and milestone kinds, weekdays
  Görüşme: 'Meeting',
  'Anlaşma başlangıcı': 'Agreement start',
  'Anlaşma bitişi': 'Agreement end',
  'Avantaj başlıyor': 'Benefit starts',
  'Avantaj bitiyor': 'Benefit ends',
  'Son görüşme (işletme kaydı)': 'Last meeting (business record)',
  Pzt: 'Mon',
  Sal: 'Tue',
  Çar: 'Wed',
  Per: 'Thu',
  Cum: 'Fri',
  Cmt: 'Sat',
  Paz: 'Sun',

  // Calendar.tsx
  'Etkinlik başka bir işlemle değişti veya silindi. Takvimi yenileyip yeniden dene.':
    'The event was changed or deleted by another action. Refresh the calendar and try again.',
  'İşlem tamamlanamadı. Oturumunu ve bağlantını kontrol edip yeniden dene.':
    "Couldn't complete the action. Check your session and connection, then try again.",
  'Tüm gün': 'All day',
  'Görüşmeleri, anlaşma başlangıç ve bitiş tarihlerini buraya ekle. Avantajların geçerlilik tarihleri ve işletme kayıtlarındaki son görüşme tarihleri takvimde otomatik görünür. Saatler İstanbul saatidir.':
    'Add meetings and agreement start and end dates here. Benefit validity dates and last meeting dates from business records appear on the calendar automatically. Times are in Istanbul time.',
  'Önceki ay': 'Previous month',
  'Sonraki ay': 'Next month',
  Bugün: 'Today',
  'Otomatik tarihleri göster': 'Show automatic dates',
  '+ Etkinlik ekle': '+ Add event',
  'Renk açıklamaları': 'Color legend',
  'Bu dönemde çok fazla kayıt var; yalnızca ilk 1000 kayıt gösteriliyor.':
    'There are too many records in this period; only the first 1000 are shown.',
  'Aylık takvim': 'Monthly calendar',
  '{date}, {count} kayıt': '{date}, entries: {count}',
  '{date}, kayıt yok': '{date}, no entries',
  '+{count} daha': '+{count} more',
  '+ Bu güne ekle': '+ Add to this day',
  'Takvim yükleniyor…': 'Loading calendar…',
  'Bu gün için kayıt yok.': 'No entries for this day.',
  'İşletme: {name}': 'Business: {name}',
  'Yer: {location}': 'Location: {location}',
  Düzenle: 'Edit',
  otomatik: 'automatic',
  'Kaydı aç': 'Open record',
  'Yaklaşan etkinlikler': 'Upcoming events',
  'Bu ay görünümünde yaklaşan etkinlik yok.':
    'No upcoming events in this month view.',
  'Etkinlik takvime eklendi.': 'Event added to the calendar.',
  'Etkinlik güncellendi.': 'Event updated.',
  'Etkinlik silindi.': 'Event deleted.',
  'Başlık boş olamaz.': "The title can't be empty.",
  'Bitiş saati için önce başlangıç saatini gir.':
    'Enter a start time before the end time.',
  'Bitiş saati başlangıç saatinden önce olamaz.':
    "The end time can't be before the start time.",
  'Etkinlik ekle': 'Add event',
  'Etkinliği düzenle': 'Edit event',
  Tür: 'Type',
  Başlık: 'Title',
  'Örn. Kafe X ile sözleşme görüşmesi': 'E.g. Contract meeting with Cafe X',
  Tarih: 'Date',
  'Başlangıç saati': 'Start time',
  'Bitiş saati': 'End time',
  'Saat boş bırakılırsa tüm gün sayılır.':
    'If no time is set, the event lasts all day.',
  'İlgili işletme': 'Related business',
  'İşletme seçilmedi': 'No business selected',
  Yer: 'Location',
  'Örn. Okul toplantı odası veya çevrim içi':
    'E.g. School meeting room or online',
  Notlar: 'Notes',
  'Bu etkinlik kalıcı olarak silinecek. Emin misin?':
    'This event will be permanently deleted. Are you sure?',
  Vazgeç: 'Cancel',
  'Siliniyor…': 'Deleting…',
  'Evet, sil': 'Yes, delete',
  Sil: 'Delete',
  Kaydet: 'Save',
  'Hesap otomatik etkinleştirildi': 'Account activated automatically',
  'Hesap sahibi tarafından silindi': 'Deleted by the account owner',
  'Profil bilgisi güncellendi': 'Profile updated',
  'Parola değiştirildi': 'Password changed',
  'Tüm cihazlardan çıkış yapıldı': 'Signed out on all devices',
};
