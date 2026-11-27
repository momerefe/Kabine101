import { LanguageToggle } from '../LanguageToggle';
import { Symbol } from '../Symbol';
import { ThemeToggle } from '../ThemeToggle';
import { t } from '../i18n';

/**
 * Public privacy notice. It describes what the application actually stores;
 * the school must review the legal wording before launch (see README).
 */
export function PrivacyPage({
  domain,
  signedIn,
}: {
  domain: string;
  signedIn: boolean;
}) {
  return (
    <main className="foundation privacy-page" id="privacy-content">
      <header className="foundation-header">
        <a className="text-link" href={signedIn ? '#profile' : '#welcome'}>
          <Symbol name="left" />{' '}
          {signedIn ? t('Profile dön') : t('Ana sayfaya dön')}
        </a>
        <div className="account-header-actions">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>
      <article className="foundation-card privacy-card">
        <p className="eyebrow">{t('KVKK AYDINLATMA METNİ')}</p>
        <h1>{t('Kişisel verilerin korunması')}</h1>
        <p>
          {t(
            'KoçBenefits, okul öğrenci kabinesi tarafından öğrencilere avantaj sunmak için işletilir. Bu metin, platformu kullanırken hangi bilgilerinin neden saklandığını ve haklarını açıklar.',
          )}
        </p>

        <h2>{t('Hangi bilgilerin saklanıyor?')}</h2>
        <ul>
          <li>
            {t('Adın ve @{domain} uzantılı okul e-posta adresin.', { domain })}
          </li>
          <li>
            {t(
              'Parolan: yalnızca geri döndürülemeyen özeti saklanır; parolanı kimse göremez.',
            )}
          </li>
          <li>{t('Favorilerine eklediğin avantajlar ve dil tercihin.')}</li>
          <li>
            {t(
              'Hangi avantajın detayını hangi gün açtığın (avantaj başına günde en fazla bir kayıt).',
            )}
          </li>
          <li>
            {t(
              'Oturum kayıtların ve hesap işlemlerinin zamanı (kayıt, e-posta doğrulama, giriş, parola yenileme).',
            )}
          </li>
        </ul>
        <p>
          {t(
            'Konum, rehber, fotoğraf veya ödeme bilgisi toplanmaz. Kod ya da QR görüntülemen alışveriş kaydı oluşturmaz.',
          )}
        </p>

        <h2>{t('Neden saklanıyor?')}</h2>
        <ul>
          <li>
            {t('Okulun öğrencisi olduğunu doğrulamak ve hesabını korumak.')}
          </li>
          <li>{t('Avantajları sana göstermek ve favorilerini hatırlamak.')}</li>
          <li>
            {t(
              'Hangi avantajların ilgi gördüğünü toplu sayılarla görmek ve yeni iş ortaklıklarını buna göre planlamak.',
            )}
          </li>
        </ul>

        <h2>{t('Kimler görebilir?')}</h2>
        <p>
          {t(
            'Bilgilerini yalnızca yetkili kabine yöneticileri görebilir. İşletmelerle adın, e-postan veya kişisel kullanımın paylaşılmaz; işletmelere yalnızca toplu sayılar aktarılabilir. Doğrulama ve parola yenileme e-postaları bir e-posta hizmeti üzerinden gönderilir. Bilgilerin reklam amacıyla kullanılmaz ve satılmaz.',
          )}
        </p>

        <h2>{t('Ne kadar süre saklanıyor?')}</h2>
        <p>
          {t(
            'Bilgilerin, hesabın açık olduğu sürece saklanır. Hesabını sildiğinde hesabın, favorilerin, görüntüleme kayıtların ve oturumların kalıcı olarak silinir; işlem günlüğünde yalnızca kimliğinle ilişkilendirilemeyen bir kayıt numarası kalır.',
          )}
        </p>

        <h2>{t('Hakların')}</h2>
        <p>
          {t(
            '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında bilgilerine erişme, düzeltilmesini veya silinmesini isteme hakkın vardır. Hesabını istediğin zaman Profil ve Hesap sayfasındaki “Hesabımı sil” seçeneğiyle silebilirsin. Diğer istek ve soruların için Yardım ve Destek bölümündeki iletişim bilgisini kullanabilirsin.',
          )}
        </p>
        <p className="privacy-note">
          {t(
            '18 yaşından küçüksen, bu metni velinle birlikte okumanı öneririz.',
          )}
        </p>
      </article>
    </main>
  );
}
