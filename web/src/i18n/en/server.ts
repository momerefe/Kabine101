// Messages returned by the Go API, matched exactly as the server writes them.
// Keys are the exact Turkish source text; values are the English translation.
export const server: Record<string, string> = {
  // internal/auth (access.go, http.go, admin.go)
  'Oturum açmanız gerekiyor.': 'You need to sign in.',
  'İşlem şu anda tamamlanamıyor. Lütfen yeniden deneyin.':
    "This action can't be completed right now. Please try again.",
  'İstek bir JSON nesnesi içermelidir.':
    'The request must contain a JSON object.',
  'Geçerli bir JSON isteği gönderin.': 'Send a valid JSON request.',
  'İstek tek bir JSON nesnesi içermelidir.':
    'The request must contain a single JSON object.',
  'İstek kaynağı doğrulanamadı.': "Couldn't verify the request origin.",
  'Güvenlik anahtarı eksik. Sayfayı yenileyin.':
    'Security token is missing. Refresh the page.',
  'Güvenlik anahtarı geçersiz. Sayfayı yenileyin.':
    'Security token is invalid. Refresh the page.',
  'Content-Type application/json olmalıdır.':
    'Content-Type must be application/json.',
  'Çok fazla deneme yapıldı. Lütfen daha sonra yeniden deneyin.':
    'Too many attempts. Please try again later.',
  'Bu işlem için yönetici yetkisi gerekiyor.':
    'Administrator permission is required for this action.',
  'Yeni hesap kaydı şu anda kapalı.':
    'New account registration is currently closed.',
  'İstek alındı. Gelen kutunuzu kontrol edin; ileti ulaşmazsa doğrulama iletisini yeniden isteyin.':
    "Request received. Check your inbox; if the email doesn't arrive, request the verification email again.",
  'Kimlik doğrulama yoğun. Lütfen yeniden deneyin.':
    'Authentication is busy. Please try again.',
  'E-posta veya parola hatalı.': 'Incorrect email or password.',
  'Kullanıcı adı veya parola hatalı.': 'Incorrect username or password.',
  'Giriş bilgileri hatalı.': 'Incorrect sign-in details.',
  'Önce e-posta adresinizi doğrulayın.': 'Verify your email address first.',
  'Hesabınız yönetici onayı bekliyor.':
    'Your account is awaiting administrator approval.',
  'Geçerli bir dil seçin.': 'Choose a valid language.',
  'Oturum kapatıldı.': 'Signed out.',
  'E-posta adresiniz doğrulandı. Yönetici onayınız tamamlandığında giriş yapabilirsiniz.':
    'Your email address is verified. You can sign in once administrator approval is complete.',
  'Parolanız yenilendi. Yeniden giriş yapın.':
    'Your password has been reset. Sign in again.',
  'Bağlantı geçersiz veya süresi dolmuş. Yeni bir ileti isteyin.':
    'The link is invalid or has expired. Request a new email.',
  'İstek alındı. Gelen kutunuzu kontrol edin; ileti ulaşmazsa yeniden deneyin.':
    "Request received. Check your inbox; if the email doesn't arrive, try again.",
  'Geçersiz hesap filtresi.': 'Invalid account filter.',
  'Durum active veya disabled olmalıdır.': 'Status must be active or disabled.',
  'Karar approved veya rejected olmalıdır.':
    'Decision must be approved or rejected.',
  'Rol student veya admin olmalıdır.': 'Role must be student or admin.',
  'Geçersiz hesap kimliği.': 'Invalid account ID.',
  'Mevcut parola doğrulanamadı.': "Couldn't verify your current password.",
  'Hesap güncellendi.': 'Account updated.',
  'Yönetici yetkisi veya oturum geçerli değil.':
    'Administrator permission or session is not valid.',
  'Son etkin yöneticinin erişimi kaldırılamaz.':
    "The last active administrator's access can't be removed.",
  'Hesabın mevcut durumu bu işleme uygun değil.':
    "The account's current status doesn't allow this action.",
  'Onaylamadan önce öğrencinin okul e-posta adresini doğrulaması gerekiyor.':
    'The student must verify their school email before approval.',
  'Hesap bulunamadı.': 'Account not found.',

  // internal/benefitimage/image.go
  'Görsel okunamadı. Geçerli bir PNG veya JPEG dosyası seçin.':
    "Couldn't read the image. Choose a valid PNG or JPEG file.",
  'Görsel en fazla 5 MiB olabilir. Daha küçük bir görsel seçin.':
    'Images can be up to 5 MiB. Choose a smaller image.',
  'Görsel en fazla 8192 piksel genişliğinde ve yüksekliğinde, toplam 16 milyon piksel olabilir. Görseli küçültün.':
    'Images can be at most 8192 pixels wide and 8192 pixels tall, with 16 million pixels in total. Make the image smaller.',

  // internal/student/service.go
  'Geçersiz istek.': 'Invalid request.',
  'Avantaj bulunamadı.': 'Benefit not found.',
  'Avantaj şu anda kullanılamıyor.': 'This benefit is currently unavailable.',
  'Avantaj bu tarihte kullanılamıyor.':
    "This benefit can't be used on this date.",
  'Oturum geçerli değil.': 'Your session is not valid.',
  'Görüntüleme kaydedildi.': 'View recorded.',

  // internal/management/service.go
  'Alanları kontrol edin.': 'Check the fields.',
  'Kayıt değişti. Güncel kaydı açıp yeniden deneyin.':
    'The record has changed. Open the latest version and try again.',
  'Kayıt bulunamadı.': 'Record not found.',
  'İşlem tamamlanamadı. Yeniden deneyin.':
    "The action couldn't be completed. Try again.",
  'İstek çok büyük. En fazla 5 MiB boyutunda bir PNG veya JPEG görsel seçin.':
    'The request is too large. Choose a PNG or JPEG image of up to 5 MiB.',
  'Kayıtlı avantajın işletmesi değiştirilemez. Diğer işletme için yeni bir avantaj oluşturun.':
    "A saved benefit's business can't be changed. Create a new benefit for the other business.",

  // Publish failures with a single issue ("Yayımlanamadı: " + issues joined by "; ").
  'Yayımlanamadı: İş ortaklığı aktif olmalıdır (mevcut durum: Görüşülüyor).':
    "Couldn't publish: The partnership must be active (current status: In discussion).",
  'Yayımlanamadı: İş ortaklığı aktif olmalıdır (mevcut durum: İletişim kuruldu).':
    "Couldn't publish: The partnership must be active (current status: Contacted).",
  'Yayımlanamadı: İş ortaklığı aktif olmalıdır (mevcut durum: Anlaşma bekleniyor).':
    "Couldn't publish: The partnership must be active (current status: Awaiting agreement).",
  'Yayımlanamadı: İş ortaklığı aktif olmalıdır (mevcut durum: Sonlandırıldı).':
    "Couldn't publish: The partnership must be active (current status: Ended).",
  'Yayımlanamadı: İş ortaklığı aktif olmalıdır (mevcut durum: Bilinmiyor).':
    "Couldn't publish: The partnership must be active (current status: Unknown).",
  'Yayımlanamadı: Bitiş tarihi geçmiş; bugünü veya sonraki bir tarihi seçin.':
    "Couldn't publish: The end date has passed; choose today or a later date.",
  'Yayımlanamadı: Açıklama alanını doldurun.':
    "Couldn't publish: Fill in the description.",
  'Yayımlanamadı: İndirim / ayrıcalık alanını doldurun.':
    "Couldn't publish: Fill in the discount / perk field.",
  'Yayımlanamadı: En az bir koşul ekleyin.':
    "Couldn't publish: Add at least one condition.",
  'Yayımlanamadı: Koşullar boş satır içermemelidir.':
    "Couldn't publish: Conditions must not contain blank lines.",
  'Yayımlanamadı: En az bir kullanım adımı ekleyin.':
    "Couldn't publish: Add at least one redemption step.",
  'Yayımlanamadı: Kullanım adımları boş satır içermemelidir.':
    "Couldn't publish: Redemption steps must not contain blank lines.",
  'Yayımlanamadı: İndirim kodunu girin.':
    "Couldn't publish: Enter the discount code.",
  'Yayımlanamadı: Hedef bağlantıyı girin.':
    "Couldn't publish: Enter the target link.",
  'Yayımlanamadı: Hedef bağlantı geçerli bir http:// veya https:// adresi olmalıdır.':
    "Couldn't publish: The target link must be a valid http:// or https:// address.",
  'Yayımlanamadı: QR içeriğini girin.':
    "Couldn't publish: Enter the QR content.",
  'Yayımlanamadı: Üyelik kartı metnini girin.':
    "Couldn't publish: Enter the membership card text.",
  'Yayımlanamadı: Geçerli bir kullanım yöntemi seçin.':
    "Couldn't publish: Choose a valid redemption method.",
  // Individual publish issues; several are joined with "; " after the prefix.
  'İş ortaklığı aktif olmalıdır (mevcut durum: Görüşülüyor).':
    'The partnership must be active (current status: In discussion).',
  'İş ortaklığı aktif olmalıdır (mevcut durum: İletişim kuruldu).':
    'The partnership must be active (current status: Contacted).',
  'İş ortaklığı aktif olmalıdır (mevcut durum: Anlaşma bekleniyor).':
    'The partnership must be active (current status: Awaiting agreement).',
  'İş ortaklığı aktif olmalıdır (mevcut durum: Sonlandırıldı).':
    'The partnership must be active (current status: Ended).',
  'İş ortaklığı aktif olmalıdır (mevcut durum: Bilinmiyor).':
    'The partnership must be active (current status: Unknown).',
  'Bitiş tarihi geçmiş; bugünü veya sonraki bir tarihi seçin.':
    'The end date has passed; choose today or a later date.',
  'Açıklama alanını doldurun.': 'Fill in the description.',
  'İndirim / ayrıcalık alanını doldurun.': 'Fill in the discount / perk field.',
  'En az bir koşul ekleyin.': 'Add at least one condition.',
  'Koşullar boş satır içermemelidir.':
    'Conditions must not contain blank lines.',
  'En az bir kullanım adımı ekleyin.': 'Add at least one redemption step.',
  'Kullanım adımları boş satır içermemelidir.':
    'Redemption steps must not contain blank lines.',
  'İndirim kodunu girin.': 'Enter the discount code.',
  'Hedef bağlantıyı girin.': 'Enter the target link.',
  'Hedef bağlantı geçerli bir http:// veya https:// adresi olmalıdır.':
    'The target link must be a valid http:// or https:// address.',
  'QR içeriğini girin.': 'Enter the QR content.',
  'Üyelik kartı metnini girin.': 'Enter the membership card text.',
  'Geçerli bir kullanım yöntemi seçin.': 'Choose a valid redemption method.',
  'E-posta adresiniz doğrulandı. Artık giriş yapabilirsiniz.':
    'Your email address has been verified. You can sign in now.',
  'Yönetici hesapları bu ekrandan silinemez.':
    "Administrator accounts can't be deleted from this screen.",
  'Parola hatalı.': 'Incorrect password.',
  'Bu hesap yönetim kayıtlarına bağlı olduğu için silinemedi. Bir yöneticiyle iletişime geçin.':
    "This account couldn't be deleted because it is linked to management records. Contact an administrator.",
  'Hesabınız ve hesabınıza bağlı kayıtlar silindi.':
    'Your account and the records linked to it have been deleted.',
  'Ad, okul e-posta adresi ve 7–128 karakterlik parola gerekiyor.':
    'A name, school email, and a 7–128 character password are required.',
  'Parola 7–128 karakter olmalıdır.': 'Password must be 7–128 characters.',
  'Ad 1–120 karakter olmalıdır.': 'Name must be 1–120 characters.',
  'Yeni parola 7–128 karakter olmalıdır.':
    'The new password must be 7–128 characters.',
  'Yeni parola 8–128 karakter olmalıdır.':
    'The new password must be 8–128 characters.',
  'Mevcut parola hatalı.': 'The current password is incorrect.',
  'Parolan değiştirildi. Diğer cihazlardaki oturumların kapatıldı.':
    "Your password has been changed. You've been signed out on your other devices.",
  'Tüm cihazlardaki oturumların kapatıldı.':
    "You've been signed out on all devices.",
};
