import { Symbol } from '../Symbol';
import { ThemeToggle } from '../ThemeToggle';
import { LanguageToggle } from '../LanguageToggle';
import { t } from '../i18n';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import cafe from '../../../assets/cafe.svg';
import culture from '../../../assets/culture.svg';
import fashion from '../../../assets/fashion.svg';

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  target?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  });
  target?.focus({ preventScroll: true });
}

export function LandingHeader({ brand }: { brand: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const [detached, setDetached] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const container = slot.current;
    const menu = header.current;
    if (!container || !menu) return;
    const mouse = matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => {
      const hidden =
        mouse.matches && container.getBoundingClientRect().bottom <= 0;
      setDetached(hidden);
      if (!hidden) setRevealed(false);
    };
    const resize = new ResizeObserver(() => {
      container.style.height = `${menu.getBoundingClientRect().height}px`;
      update();
    });
    resize.observe(menu);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    mouse.addEventListener('change', update);
    update();
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      mouse.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!detached) return;
    const container = slot.current;
    // Paint the off-screen fixed position before enabling hover transitions.
    // Otherwise switching from sticky to fixed briefly animates from the top.
    let readyFrame = 0;
    const positionFrame = requestAnimationFrame(() => {
      readyFrame = requestAnimationFrame(() => {
        if (container) container.dataset.recallReady = 'true';
      });
    });
    const hide = () => {
      setRevealed(false);
      // A mouse click can leave a navigation button focused after the pointer leaves.
      if (
        slot.current?.contains(document.activeElement) &&
        document.activeElement instanceof HTMLElement
      ) {
        document.activeElement.blur();
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const height = header.current?.getBoundingClientRect().height ?? 0;
      const inside =
        event.clientY >= 0 &&
        event.clientY <= height &&
        event.clientX >= 0 &&
        event.clientX < window.innerWidth;
      if (inside) setRevealed(true);
      else hide();
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    return () => {
      cancelAnimationFrame(positionFrame);
      cancelAnimationFrame(readyFrame);
      if (container) delete container.dataset.recallReady;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, [detached]);

  return (
    <div
      ref={slot}
      className={`landing-header-slot${detached ? ' is-detached' : ''}${revealed ? ' is-revealed' : ''}`}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setRevealed(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setRevealed(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && detached) {
          setRevealed(false);
          if (document.activeElement instanceof HTMLElement)
            document.activeElement.blur();
        }
      }}
    >
      {detached && (
        <button
          className="landing-menu-edge"
          aria-label={t('Üst menüyü göster')}
          aria-controls="landing-navigation"
          aria-expanded={revealed}
          onFocus={() => setRevealed(true)}
          onClick={() => setRevealed(true)}
        />
      )}
      <header ref={header} className="landing-header" id="landing-navigation">
        {brand}
        <nav aria-label={t('KoçBenefits tanıtım')}>
          <LanguageToggle />
          <ThemeToggle />
          <button onClick={() => scrollToSection('landing-about')}>
            {t('Neler var?')}
          </button>
          <button onClick={() => scrollToSection('landing-how')}>
            {t('Nasıl çalışır?')}
          </button>
          <a className="btn btn-secondary" href="#login/student">
            {t('Giriş yap')}
          </a>
          <a className="btn btn-primary" href="#register">
            {t('Kayıt ol')}{' '}
            <span aria-hidden="true">
              <Symbol name="external" />
            </span>
          </a>
        </nav>
      </header>
    </div>
  );
}

const themes = [
  {
    label: 'Kahve & yemek',
    icon: 'coffee' as const,
    subtitle: 'Günün küçük molaları',
    image: cafe,
    title: 'Bir kahve molasından fazlası.',
    text: 'Restoran ve kafe avantajlarını aynı yerde incele. Geçerli şubeleri ve minimum harcama koşullarını gitmeden önce gör.',
    tag: 'Günlük hayatına küçük bir katkı',
  },
  {
    label: 'Kültür & etkinlik',
    icon: 'ticket' as const,
    subtitle: 'Bir sonraki planın',
    image: culture,
    title: 'Bir sonraki planına ilham.',
    text: 'Etkinlik avantajlarını keşfet; hangi tarihlerde ve hangi koşullarda geçerli olduklarını detay sayfasından öğren.',
    tag: 'Okuldan sonraki planlara',
  },
  {
    label: 'Alışveriş & daha fazlası',
    icon: 'bag' as const,
    subtitle: 'İhtiyacına göre keşfet',
    image: fashion,
    title: 'İhtiyacına uygun olanı bul.',
    text: 'Giyim, teknoloji, spor ve diğer kategorileri incele. İlgini çeken avantajları favorilerine ekleyip daha sonra kolayca ulaş.',
    tag: 'Keşfet, kaydet, yeniden bul',
  },
];

export function LandingSections({
  domain,
  manualApproval,
}: {
  domain: string;
  manualApproval: boolean;
}) {
  const [selected, setSelected] = useState(0);
  const theme = themes[selected];
  return (
    <div className="landing-sections">
      <div className="landing-purpose">
        <span className="landing-star" aria-hidden="true">
          <Symbol name="star" />
        </span>
        <p>
          <strong>
            {t('Okuldan doğan bir fikir. Günlük hayatına uzanan avantajlar.')}
          </strong>
          <br />
          {t(
            'Koç Okulu 10. sınıf kabinesinin, öğrenciler için geliştirdiği iş ortaklıkları tek bir yerde.',
          )}
        </p>
      </div>
      <section id="landing-about" className="landing-section" tabIndex={-1}>
        <div className="landing-section-heading">
          <span className="eyebrow">
            {t('SENİN OKULUN. SENİN AVANTAJLARIN.')}
          </span>
          <h2>{t('Günün nereye götürürse.')}</h2>
          <p>
            {t(
              'İlgi alanına göre keşfet; her avantajın koşullarına tek yerden ulaş.',
            )}
          </p>
        </div>
        <div
          className="landing-categories"
          role="group"
          aria-label={t('Avantaj kategorilerini tanı')}
        >
          {themes.map((item, index) => (
            <button
              key={item.label}
              type="button"
              aria-label={t(item.label)}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <span className="landing-category-icon" aria-hidden="true">
                <Symbol name={item.icon} />
              </span>
              <span className="landing-category-copy">
                <strong>{t(item.label)}</strong>
                <small>{t(item.subtitle)}</small>
              </span>
              <span className="landing-category-state" aria-hidden="true">
                <Symbol name={selected === index ? 'check' : 'down'} />
              </span>
            </button>
          ))}
        </div>
        <div className="landing-showcase" aria-live="polite" aria-atomic="true">
          <img src={theme.image} alt="" />
          <div>
            <span className="landing-caption">{t(theme.tag)}</span>
            <h3>{t(theme.title)}</h3>
            <p>{t(theme.text)}</p>
            <small>
              {t(
                'Bu alan kategorileri tanıtır. Güncel işletme ve avantajları giriş yaptıktan sonra görebilirsin.',
              )}
            </small>
          </div>
        </div>
      </section>
      <section
        id="landing-how"
        className="landing-section landing-how"
        tabIndex={-1}
      >
        <div className="landing-section-heading">
          <span className="eyebrow">{t('BAŞLAMAK KOLAY')}</span>
          <h2>{t('Okul e-postandan ilk keşfine.')}</h2>
        </div>
        <ol className="landing-steps">
          <li>
            <span aria-hidden="true">01</span>
            <h3>{t('Okul adresinle katıl')}</h3>
            <p>
              {manualApproval
                ? t(
                    '@{domain} adresinle kayıt ol. E-posta adresini doğrula ve yönetici onayını bekle.',
                    { domain },
                  )
                : t(
                    '@{domain} adresinle kayıt ol ve e-posta adresini doğrula. Hesabın hemen açılır.',
                    { domain },
                  )}
            </p>
          </li>
          <li>
            <span aria-hidden="true">02</span>
            <h3>{t('Sana uygun olanı keşfet')}</h3>
            <p>
              {t(
                'Kategorileri incele, koşulları oku. Beğendiğin avantajları favorilerine kaydet.',
              )}
            </p>
          </li>
          <li>
            <span aria-hidden="true">03</span>
            <h3>{t('Talimatları izle, yararlan')}</h3>
            <p>
              {t(
                'İşletmenin belirlediği kod, bağlantı, QR veya üyelik kartı yöntemini kullan. Her avantajın yöntemi kendi sayfasında açıklanır.',
              )}
            </p>
          </li>
        </ol>
      </section>
      <section className="landing-section landing-faq">
        <div className="landing-section-heading">
          <span className="eyebrow">{t('AKLINDA KALMASIN')}</span>
          <h2>
            {t('Küçük sorular,')}
            <br />
            {t('net cevaplar.')}
          </h2>
          <p>{t('Katılmadan önce bilmek isteyebileceklerin.')}</p>
        </div>
        <div>
          <details>
            <summary>{t('KoçBenefits’i kimler kullanabilir?')}</summary>
            <p>
              {manualApproval
                ? t(
                    'İzin verilen okul e-posta adresine sahip, e-postasını doğrulamış ve yönetici onayı tamamlanmış öğrenciler kullanabilir.',
                  )
                : t(
                    'İzin verilen okul e-posta adresine sahip ve e-postasını doğrulamış öğrenciler kullanabilir.',
                  )}
            </p>
          </details>
          <details>
            <summary>
              {t('Kayıt olduktan hemen sonra giriş yapabilir miyim?')}
            </summary>
            <p>
              {manualApproval
                ? t(
                    'Önce e-posta doğrulamasını tamamlamalısın. Yönetici onayı da tamamlandığında hesabın etkinleşir.',
                  )
                : t(
                    'Okul e-postana gelen bağlantıyla adresini doğruladığın anda giriş yapabilirsin.',
                  )}
            </p>
          </details>
          <details>
            <summary>
              {t('Her işletmede aynı şekilde mi kullanılıyor?')}
            </summary>
            <p>
              {t(
                'Hayır. Bazı avantajlarda kod, bazılarında bağlantı, QR veya üyelik kartı kullanılır. Geçerlilik tarihleri, şubeler ve istisnalar avantajın detayında yer alır.',
              )}
            </p>
          </details>
          <details>
            <summary>{t('Bu projeyi kim hazırlıyor?')}</summary>
            <p>
              {t(
                'KoçBenefits, Koç Okulu 10. sınıf kabinesinin öğrencilerin iş ortaklıklarından kolayca yararlanması için geliştirdiği bir okul projesidir.',
              )}
            </p>
          </details>
        </div>
      </section>
      <section className="landing-invitation">
        <div>
          <span className="eyebrow">{t('BİRLİKTE, DAHA AVANTAJLI.')}</span>
          <h2>{t('Keşfetmeye okulundan başla.')}</h2>
          <p>{t('Okul e-postanla KoçBenefits’e katıl.')}</p>
        </div>
        <a className="btn btn-primary" href="#register">
          {t('Kayıt ol')}{' '}
          <span aria-hidden="true">
            <Symbol name="external" />
          </span>
        </a>
      </section>
    </div>
  );
}

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <a className="text-link" href="#privacy">
        {t('Kişisel verilerin korunması')}
      </a>
      <strong>KoçBenefits</strong>
      <span>{t('Öğrencilerden, öğrencilere.')}</span>
      <a className="text-link" href="#login/student">
        {t('Giriş yap')} <Symbol name="right" />
      </a>
    </footer>
  );
}
