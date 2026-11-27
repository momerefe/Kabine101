import { Symbol } from '../Symbol';
import { ThemeToggle } from '../ThemeToggle';
import { LanguageToggle } from '../LanguageToggle';
import { ProfilePage } from './Profile';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { components } from '../api/schema.gen';
import {
  categories,
  copyText,
  methodLabels,
  safeURL,
  statusLabels,
  studentRequest,
  type Benefit,
  type Catalog,
  type Redemption,
} from './student-api';
import '../student.css';
import qrcode from 'qrcode-generator';
import { benefitImageURL } from '../api/benefit-image';
import { locale, t } from '../i18n';

qrcode.stringToBytes = (value) => Array.from(new TextEncoder().encode(value));

const images = Object.fromEntries(
  Object.entries(
    import.meta.glob(
      '../../../assets/{cafe,fashion,tech,fitness,culture,books,placeholder}.svg',
      { eager: true, query: '?url', import: 'default' },
    ),
  ).map(([path, url]) => ['assets/' + path.split('/').at(-1), String(url)]),
);
const sections = [
  ['overview', 'Genel Bakış', 'Genel Bakış', 'grid'],
  ['discover', 'Avantajları Keşfet', 'Keşfet', 'compass'],
  ['favorites', 'Favorilerim', 'Favoriler', 'heart'],
  ['profile', 'Profil ve Hesap', 'Profil', 'user'],
  ['help', 'Yardım ve Destek', 'Yardım', 'help'],
];
// Calendar days are Istanbul dates (YYYY-MM-DD); UTC arithmetic avoids DST drift.
function istanbulToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
  }).format(new Date());
}
function daysBetween(from: string, to: string) {
  return Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86400000,
  );
}
/** "New" for seven days after publication; "ending" in the last seven days. */
function benefitFlags(b: Benefit, today: string) {
  const age = b.published_on ? daysBetween(b.published_on, today) : -1;
  const left =
    b.status === 'active' && b.valid_until
      ? daysBetween(today, b.valid_until)
      : -1;
  return {
    isNew:
      (b.status === 'active' || b.status === 'scheduled') &&
      age >= 0 &&
      age < 7,
    daysLeft: left >= 0 && left <= 7 ? left : null,
  };
}
function Flags({ benefit }: { benefit: Benefit }) {
  const { isNew, daysLeft } = benefitFlags(benefit, istanbulToday());
  if (!isNew && daysLeft === null) return null;
  return (
    <span className="benefit-flags">
      {isNew && <span className="benefit-flag flag-new">{t('Yeni')}</span>}
      {daysLeft !== null && (
        <span className="benefit-flag flag-ending">
          {daysLeft === 0
            ? t('Bugün son gün')
            : daysLeft === 1
              ? t('Yarın bitiyor')
              : t('Son {days} gün', { days: daysLeft })}
        </span>
      )}
    </span>
  );
}
function mapsURL(query: string) {
  return (
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(query)
  );
}
/** Each branch line opens in the phone's maps app or Google Maps. */
function Branches({ business, value }: { business: string; value: string }) {
  const branches = value
    .split(/\n|;/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <ul className="branch-links">
      {branches.map((branch) => (
        <li key={branch}>
          <a
            href={mapsURL(`${business} ${branch}`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{branch}</span>
            <span className="branch-map">
              {t('Haritada aç')} <Symbol name="external" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-3 5-5 3 3-5Z" />
      </>
    ),
    heart: <path d="M12 21 3 12a5.5 5.5 0 0 1 9-7 5.5 5.5 0 0 1 9 7Z" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 6v6l4 3" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.01" />
      </>
    ),
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    search: (
      <>
        <circle cx="10" cy="10" r="6" />
        <path d="m15 15 6 6" />
      </>
    ),
  };
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name] || paths.compass}
    </svg>
  );
}
function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty-state">
      <Icon name="compass" />
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}
function Heading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </div>
  );
}
function Contact({ value }: { value?: string }) {
  if (!value)
    return <p>{t('Henüz bir destek iletişim bilgisi tanımlanmadı.')}</p>;
  const href = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ? `mailto:${value}`
    : /^\+?[\d ()-]{7,}$/.test(value)
      ? `tel:${value.replace(/[ ()-]/g, '')}`
      : safeURL(value);
  return href ? (
    <a className="text-link" href={href} rel="noopener noreferrer">
      {value}
    </a>
  ) : (
    <p>{value}</p>
  );
}

export function StudentPanel({
  session,
  logout,
}: {
  session: components['schemas']['SessionResponse'];
  logout: ReactNode;
}) {
  const [hash, setHash] = useState(location.hash);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const changed = () => {
      setHash(location.hash);
      setMessage('');
    };
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);
  const [raw, search = ''] = hash.replace(/^#\/?/, '').split('?');
  const route =
    raw === 'account'
      ? 'profile'
      : !raw ||
          ['login/student', 'login/admin', 'register', 'history'].includes(raw)
        ? 'overview'
        : raw;
  const params = new URLSearchParams(search);
  const q = (params.get('q') || '').slice(0, 80);
  const category = categories.some(([id]) => id === params.get('category'))
    ? params.get('category')!
    : '';
  const account = session.user!;
  const accountId = account.id;
  const client = useQueryClient();
  const isDetail = route.startsWith('benefit/');
  const id = isDetail ? route.slice(8) : '';
  const catalog = useQuery({
    queryKey: ['student-catalog', accountId, q, category],
    queryFn: ({ signal }) =>
      studentRequest<Catalog>(
        `catalog?${new URLSearchParams({ q, category })}`,
        { signal },
      ),
    enabled: route === 'overview' || route === 'discover',
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });
  const favorites = useQuery({
    queryKey: ['student-favorites', accountId],
    queryFn: ({ signal }) => studentRequest<Catalog>('favorites', { signal }),
    enabled: route === 'favorites',
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });
  const settings = useQuery({
    queryKey: ['student-settings', accountId],
    queryFn: ({ signal }) =>
      studentRequest<components['schemas']['StudentSettings']>('settings', {
        signal,
      }),
  });
  const favorite = useMutation({
    mutationFn: ({ benefit }: { benefit: Benefit }) =>
      studentRequest(`favorites/${encodeURIComponent(benefit.id)}`, {
        method: benefit.is_favorite ? 'DELETE' : 'PUT',
        headers: {
          'X-CSRF-Token': session.csrf_token,
          'Content-Type': 'application/json',
        },
        body: '{}',
      }),
    onSuccess: () => {
      void client.invalidateQueries({
        queryKey: ['student-catalog', accountId],
      });
      void client.invalidateQueries({
        queryKey: ['student-favorites', accountId],
      });
      void client.invalidateQueries({
        queryKey: ['student-benefit', accountId],
      });
    },
    onError: (e) => setMessage(e.message),
  });
  function Favorite({
    benefit,
    detail = false,
  }: {
    benefit: Benefit;
    detail?: boolean;
  }) {
    return (
      <button
        type="button"
        className={detail ? 'detail-save' : 'favorite-toggle'}
        aria-pressed={benefit.is_favorite}
        aria-label={
          benefit.is_favorite ? t('Favorilerden çıkar') : t('Favorilere ekle')
        }
        disabled={favorite.isPending}
        onClick={() => {
          setMessage('');
          favorite.mutate({ benefit });
        }}
      >
        <Icon name="heart" />
        {detail && (benefit.is_favorite ? t('Kaydedildi') : t('Kaydet'))}
      </button>
    );
  }
  function Card({ benefit: b }: { benefit: Benefit }) {
    if (b.status === 'unavailable')
      return (
        <article className="student-unavailable">
          <h3>{t('Artık erişilemeyen avantaj')}</h3>
          <p>{t('Bu avantajın bilgileri artık gösterilemiyor.')}</p>
          <Favorite benefit={b} detail />
        </article>
      );
    return (
      <article className="benefit-card">
        <a
          className="card-image-link"
          href={`#benefit/${b.id}`}
          aria-hidden="true"
          tabIndex={-1}
        >
          <img
            src={
              benefitImageURL(b.image_path) ||
              images[b.image_path] ||
              images['assets/placeholder.svg']
            }
            onError={(e) => {
              e.currentTarget.onerror = null;
              if (
                !e.currentTarget.src.endsWith(images['assets/placeholder.svg'])
              )
                e.currentTarget.src = images['assets/placeholder.svg'];
            }}
            alt=""
            width="720"
            height="420"
            loading="lazy"
          />
          {b.perk && (
            <span className="offer-badge">
              <strong>{b.perk}</strong>
            </span>
          )}
          <span className={`student-status student-${b.status}`}>
            {statusLabels[b.status]
              ? t(statusLabels[b.status])
              : t('Kullanıma kapalı')}
          </span>
        </a>
        <Favorite benefit={b} />
        <div className="card-content">
          <div className="card-meta">
            {t(
              categories.find(([key]) => key === b.category)?.[1] ||
                'Diğer avantajlar',
            )}
            <Flags benefit={b} />
          </div>
          <h3>
            <a href={`#benefit/${b.id}`}>{b.business_name}</a>
          </h3>
          <p>{b.title}</p>
          <div className="card-bottom">
            <span>
              {methodLabels[b.method]
                ? t(methodLabels[b.method])
                : t('Avantaj')}
            </span>
            <Icon name="arrow" />
          </div>
        </div>
      </article>
    );
  }
  const today = istanbulToday();
  const overviewItems =
    route === 'overview'
      ? (catalog.data?.benefits ?? []).filter((b) => b.status !== 'unavailable')
      : [];
  const freshItems = overviewItems
    .filter((b) => benefitFlags(b, today).isNew)
    .slice(0, 6);
  const endingItems = overviewItems
    .filter((b) => benefitFlags(b, today).daysLeft !== null)
    .sort((a, b) => a.valid_until.localeCompare(b.valid_until))
    .slice(0, 6);
  const list = route === 'favorites' ? favorites : catalog;
  function Cards({ featured = false }: { featured?: boolean }) {
    if (list.isPending) return <Empty title={t('Avantajlar yükleniyor…')} />;
    if (list.isError)
      return (
        <Empty title={t('Avantajlara ulaşılamadı')}>
          <span>{list.error.message}</span>
          <button
            className="btn btn-secondary"
            onClick={() => void list.refetch()}
          >
            {t('Yeniden dene')}
          </button>
        </Empty>
      );
    const items = (list.data?.benefits || []).filter(
      (b) => !featured || (b.featured && b.status === 'active'),
    );
    return (
      <>
        {items.length ? (
          <div
            className={`benefit-grid${featured ? ' student-featured-grid' : ''}`}
          >
            {items.map((b) => (
              <Card key={b.id} benefit={b} />
            ))}
          </div>
        ) : (
          <Empty
            title={
              route === 'favorites'
                ? t('Henüz kaydettiğin bir avantaj yok.')
                : featured
                  ? t('Yeni keşifler için takipte kal.')
                  : q || category
                    ? t('Aramana uygun bir avantaj bulunamadı.')
                    : t('Henüz yayımlanmış bir avantaj yok.')
            }
          >
            <a className="text-link" href="#discover">
              {t('Avantajları keşfet')}
            </a>
          </Empty>
        )}
        {list.data?.truncated && (
          <p className="notice">
            {t(
              'Sonuçların bir bölümü gösteriliyor. Arama veya kategori seçerek daraltabilirsin.',
            )}
          </p>
        )}
      </>
    );
  }
  function discover(nextQ: string, nextCategory = category) {
    location.hash =
      'discover?' +
      new URLSearchParams({
        ...(nextQ ? { q: nextQ } : {}),
        ...(nextCategory ? { category: nextCategory } : {}),
      });
  }
  function Search({ header = false }: { header?: boolean }) {
    return (
      <form
        key={hash + (header ? 'header' : 'catalog')}
        className={header ? 'header-search' : 'catalog-search'}
        role="search"
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          discover(String(new FormData(e.currentTarget).get('q') || ''));
        }}
      >
        <Icon name="search" />
        <label
          className="sr-only"
          htmlFor={header ? 'student-header-search' : 'student-catalog-search'}
        >
          {t('Avantajlarda ara')}
        </label>
        <input
          id={header ? 'student-header-search' : 'student-catalog-search'}
          name="q"
          type="search"
          maxLength={80}
          defaultValue={q}
          placeholder={t('Bir avantaj keşfet…')}
        />
        <button type="submit" aria-label={t('Ara')}>
          <Icon name="arrow" />
        </button>
      </form>
    );
  }
  const current = t(
    sections.find(([key]) => key === route)?.[1] ||
      (isDetail ? 'Avantaj detayı' : 'Sayfa bulunamadı'),
  );
  const platform = settings.data?.platform_name || 'KoçBenefits';
  const nav = (mobile = false) =>
    sections.map(([key, label, short, icon]) => (
      <a
        key={key}
        href={`#${key}`}
        className={
          route === key || (isDetail && key === 'discover') ? 'active' : ''
        }
        aria-current={route === key ? 'page' : undefined}
      >
        <Icon name={icon} />
        <span>{t(mobile ? short : label)}</span>
      </a>
    ));
  return (
    <div className="student-panel">
      <a
        className="skip-link"
        href="#student-main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('student-main')?.focus();
        }}
      >
        {t('İçeriğe geç')}
      </a>
      <aside className="sidebar">
        <a className="brand" href="#overview">
          <span className="brand-mark">
            k
            <span>
              <Symbol name="star" />
            </span>
          </span>
          <span>
            {platform}
            <small>{t('ÖĞRENCİYE AYRICALIK')}</small>
          </span>
        </a>
        <div className="sidebar-label">{t('ÖĞRENCİ PANELİ')}</div>
        <nav>{nav()}</nav>
        <div className="sidebar-bottom">
          <div className="school-note">
            {t('Birlikte, daha avantajlı.')}
            <small>{t('Öğrencilerden, öğrencilere.')}</small>
          </div>
          {account.role === 'admin' && (
            <a className="text-link" href="#admin/overview">
              {t('Yönetime dön')}
            </a>
          )}
          {logout}
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <a className="mobile-brand" href="#overview">
            k
            <span>
              <Symbol name="star" />
            </span>
          </a>
          <div className="breadcrumb">
            {t('Öğrenci paneli')} <span>/</span> {current}
          </div>
          <Search header />
          <LanguageToggle />
          <ThemeToggle />
          <a className="account-button" href="#profile">
            <span className="avatar">{account.name.slice(0, 1)}</span>
            <span className="account-name">{account.name.split(' ')[0]}</span>
          </a>
        </header>
        <main id="student-main" tabIndex={-1}>
          {message && (
            <p className="notice" role="alert">
              {message}
            </p>
          )}
          {route === 'overview' ? (
            <>
              <Heading
                title={t('Merhaba, {name}.', {
                  name: account.name.split(' ')[0],
                })}
              >
                {t(
                  'Küçük ayrıcalıklar, güzel keşifler. Bugün ne yapmak istersin?',
                )}
              </Heading>
              {settings.data?.announcement_text && (
                <aside
                  className="student-announcement"
                  aria-label={t('Kabineden duyuru')}
                >
                  <Symbol name="document" />
                  <div>
                    <strong>{t('Kabineden duyuru')}</strong>
                    <p>{settings.data.announcement_text}</p>
                  </div>
                </aside>
              )}
              <section className="hero">
                <div className="hero-copy">
                  <div className="eyebrow">
                    {t('{platform} İLE TANIŞ', {
                      platform: platform.toLocaleUpperCase(locale()),
                    })}
                  </div>
                  <h2>
                    {t('Koçlu olmanın')}
                    <br />
                    {t('bir de')} <em>{t('bu yanı var.')}</em>
                  </h2>
                  <p>
                    {t('Kahve molandan hafta sonu planına,')}
                    <br />
                    {t('sana özel avantajlar burada.')}
                  </p>
                  <a className="btn btn-primary" href="#discover">
                    {t('Avantajları keşfet')}
                    <Icon name="arrow" />
                  </a>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="card-back" />
                  <div className="membership-card">
                    <div className="card-brand">{platform}</div>
                    <small>{t('ÖĞRENCİYE AYRICALIK')}</small>
                    <div className="membership-card-bottom">
                      <strong>
                        {t('Öğrencilerden,')}
                        <br />
                        {t('öğrencilere.')}
                      </strong>
                      <span>
                        <Symbol name="star" />
                      </span>
                    </div>
                  </div>
                  <span className="hero-caption">
                    {t('BİRLİKTE, DAHA AVANTAJLI.')}
                  </span>
                </div>
              </section>
              <section>
                <div className="section-heading">
                  <h2>{t('Ne keşfetmek istersin?')}</h2>
                </div>
                <div className="category-grid">
                  {categories.map(([key, label]) => (
                    <a
                      className="category-tile"
                      href={`#discover?category=${key}`}
                      key={key}
                    >
                      <Icon name="compass" />
                      <span>{t(label)}</span>
                    </a>
                  ))}
                </div>
              </section>
              {freshItems.length > 0 && (
                <section>
                  <div className="section-heading">
                    <h2>{t('Bu hafta eklenenler')}</h2>
                    <a className="text-link" href="#discover">
                      {t('Tümünü gör')}
                      <Icon name="arrow" />
                    </a>
                  </div>
                  <div className="benefit-grid">
                    {freshItems.map((b) => (
                      <Card key={b.id} benefit={b} />
                    ))}
                  </div>
                </section>
              )}
              {endingItems.length > 0 && (
                <section>
                  <div className="section-heading">
                    <h2>{t('Bitmek üzere, kaçırma.')}</h2>
                  </div>
                  <div className="benefit-grid">
                    {endingItems.map((b) => (
                      <Card key={b.id} benefit={b} />
                    ))}
                  </div>
                </section>
              )}
              {settings.data?.show_featured !== false && (
                <section>
                  <div className="section-heading">
                    <h2>{t('Bir göz at, sevebilirsin.')}</h2>
                    <a className="text-link" href="#discover">
                      {t('Tümünü gör')}
                      <Icon name="arrow" />
                    </a>
                  </div>
                  <Cards featured />
                </section>
              )}
              <aside className="how-strip">
                <Icon name="help" />
                <div>
                  <h3>{t('Bir avantajı kullanmak çok kolay.')}</h3>
                  <p>
                    {t(
                      'Keşfet. Koşulları incele. İşletmeye uygun yöntemi seç.',
                    )}
                  </p>
                </div>
                <a className="text-link" href="#help">
                  {t('Nasıl çalışır?')}
                </a>
              </aside>
            </>
          ) : route === 'discover' ? (
            <>
              <Heading title={t('Avantajları Keşfet')}>
                {t('Yeni favorini bul. Sana uygun avantajı kolayca keşfet.')}
              </Heading>
              <section className="catalog-toolbar">
                <Search />
                <button
                  className="btn btn-secondary"
                  disabled={catalog.isFetching}
                  onClick={() => void catalog.refetch()}
                >
                  {catalog.isFetching
                    ? t('Yenileniyor…')
                    : t('Avantajları yenile')}
                </button>
                <div
                  className="filter-row"
                  role="group"
                  aria-label={t('Kategori filtresi')}
                >
                  {[['', 'Tümü'], ...categories].map(([key, label]) => (
                    <button
                      className={`filter-chip ${category === key ? 'active' : ''}`}
                      aria-pressed={category === key}
                      key={key}
                      onClick={() => discover(q, key)}
                    >
                      {t(label)}
                    </button>
                  ))}
                </div>
              </section>
              <Cards />
            </>
          ) : route === 'favorites' ? (
            <>
              <Heading title={t('Favorilerim')}>
                {t(
                  'Beğendiğin avantajlar, yeniden keşfetmen için burada. Favorilerin hesabına bağlı saklanır.',
                )}
              </Heading>
              <Cards />
            </>
          ) : route === 'profile' ? (
            <>
              <Heading title={t('Profil ve Hesap')}>
                {t('Hesabını, tercihlerini ve güvenliğini buradan yönet.')}
              </Heading>
              <ProfilePage
                account={account}
                csrf={session.csrf_token}
                logout={logout}
              />
            </>
          ) : route === 'help' ? (
            <>
              <Heading title={t('Yardım ve Destek')}>
                {t('Aradığın yanıtı bul, avantajları kolayca keşfet.')}
              </Heading>
              <div className="help-layout">
                <section className="faq-list">
                  {[
                    [
                      'Avantajlardan nasıl yararlanabilirim?',
                      'Keşfet bölümünden bir avantaj seç. Koşullarını, geçerlilik tarihlerini ve varsa öğrenci doğrulama gereksinimini incele. Aktif avantajın kullanım düğmesine basarak işletmenin tanımladığı yöntemi aç.',
                    ],
                    [
                      'Kod veya QR görüntülediğimde kullanılmış sayılır mı?',
                      'Hayır. Kodu veya QR kodunu görüntülemek ve bağlantıyı açmak kullanım sayılmaz; istediğin kadar bakabilirsin.',
                    ],
                    [
                      'Favorilerim nerede tutuluyor?',
                      'Favorilerin hesabına bağlı olarak sunucuda saklanır. Bir avantaj kaldırıldığında kayıtlı favorini listeden çıkarabilirsin.',
                    ],
                    [
                      'Süresi dolan avantajlar kullanılabilir mi?',
                      'Hayır. Yakında başlayacak veya süresi dolmuş avantajların durumu gösterilir ve kullanım kapalıdır.',
                    ],
                  ].map(([title, text]) => (
                    <details key={title}>
                      <summary>{t(title)}</summary>
                      <p>{t(text)}</p>
                    </details>
                  ))}
                </section>
                <aside className="surface support-card">
                  <Icon name="help" />
                  <h2>{t('Bir sorunun mu var?')}</h2>
                  {settings.isError ? (
                    <>
                      <p>{t('Destek bilgileri yüklenemedi.')}</p>
                      <button
                        className="btn btn-secondary"
                        onClick={() => void settings.refetch()}
                      >
                        {t('Yeniden dene')}
                      </button>
                    </>
                  ) : settings.isPending ? (
                    <p>{t('Destek bilgileri yükleniyor…')}</p>
                  ) : (
                    <>
                      {settings.data?.support_message && (
                        <p className="student-support-message">
                          {settings.data.support_message}
                        </p>
                      )}
                      <Contact value={settings.data?.support_contact} />
                    </>
                  )}
                </aside>
              </div>
            </>
          ) : isDetail ? (
            <BenefitDetail
              key={`${accountId}/${id}`}
              id={id}
              accountId={accountId}
              csrf={session.csrf_token}
              recordView={account.role === 'student'}
              accountName={account.name}
              platform={platform}
              favorite={(b) => <Favorite benefit={b} detail />}
            />
          ) : (
            <Empty title={t('Sayfa bulunamadı.')}>
              <a href="#overview" className="text-link">
                {t('Genel bakışa dön')}
              </a>
            </Empty>
          )}
        </main>
        <footer className="app-footer">
          <span>
            {platform} <span className="footer-dot">•</span>{' '}
            {t('Öğrencilerden, öğrencilere.')}
          </span>
        </footer>
      </div>
      <nav className="mobile-nav" aria-label={t('Mobil ana menü')}>
        {nav(true)}
      </nav>
    </div>
  );
}

function BenefitDetail({
  id,
  accountId,
  favorite,
  csrf,
  recordView,
  accountName,
  platform,
}: {
  id: string;
  accountId: string;
  csrf: string;
  recordView: boolean;
  accountName: string;
  platform: string;
  favorite: (b: Benefit) => ReactNode;
}) {
  const detail = useQuery({
    queryKey: ['student-benefit', accountId, id],
    queryFn: ({ signal }) =>
      studentRequest<{ benefit: Benefit }>(
        `benefits/${encodeURIComponent(id)}`,
        { signal },
      ),
    refetchInterval: 60000,
    refetchOnWindowFocus: true,
  });
  const [payload, setPayload] = useState<Redemption | null>(null);
  const recordedViews = useRef(new Set<string>());
  const loadedId = !detail.isError ? detail.data?.benefit.id : undefined;
  useEffect(() => {
    if (!recordView || !loadedId) return;
    const key = `${accountId}/${loadedId}`;
    const record = () => {
      if (
        document.visibilityState !== 'visible' ||
        recordedViews.current.has(key)
      )
        return;
      recordedViews.current.add(key);
      void studentRequest(`benefits/${encodeURIComponent(loadedId)}/view`, {
        method: 'POST',
        headers: { 'X-CSRF-Token': csrf, 'Content-Type': 'application/json' },
        body: '{}',
      }).catch(() => {
        /* Analytics never blocks the visible benefit. */
      });
    };
    record();
    document.addEventListener('visibilitychange', record);
    return () => document.removeEventListener('visibilitychange', record);
  }, [accountId, csrf, loadedId, recordView]);
  const [hint, setHint] = useState('');
  const [manualCopy, setManualCopy] = useState('');
  const [checkout, setCheckout] = useState(false);
  const revealGeneration = useRef(0);
  const redemption = useMutation({
    mutationKey: ['student-redemption', accountId, id],
    gcTime: 0,
    mutationFn: async () => {
      const generation = revealGeneration.current;
      const data = await studentRequest<Redemption>(
        `benefits/${encodeURIComponent(id)}/redemption`,
      );
      if (
        generation === revealGeneration.current &&
        document.visibilityState === 'visible' &&
        document.hasFocus()
      )
        setPayload(data);
    },
    onError: () => {
      setPayload(null);
      void detail.refetch();
    },
  });
  const reset = redemption.reset;
  useEffect(() => {
    const hide = () => {
      revealGeneration.current += 1;
      setPayload(null);
      setCheckout(false);
      setManualCopy('');
      setHint('');
      reset();
    };
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', hide);
    return () => {
      revealGeneration.current += 1;
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [reset]);
  useEffect(() => {
    revealGeneration.current += 1;
    setPayload(null);
    setCheckout(false);
    setManualCopy('');
  }, [detail.dataUpdatedAt, detail.errorUpdatedAt]);
  if (detail.isPending) return <Empty title={t('Avantaj yükleniyor…')} />;
  if (detail.isError)
    return (
      <Empty title={t('Avantaja ulaşılamadı')}>
        <span>{detail.error.message}</span>
        <button
          className="btn btn-secondary"
          onClick={() => void detail.refetch()}
        >
          {t('Yeniden dene')}
        </button>
      </Empty>
    );
  const b = detail.data.benefit;
  const validPayload = b.status === 'active' ? payload : null;
  const copy = async (value: string) => {
    const copied = await copyText(value);
    setManualCopy(copied ? '' : value);
    setHint(
      copied
        ? t('Kopyalandı.')
        : t('Otomatik kopyalanamadı. Metni seçerek elle kopyalayabilirsin.'),
    );
  };
  const fields = [
    [t('Geçerli ürünler'), b.products],
    [t('Geçerli şubeler'), b.branches],
    [t('İstisnalar'), b.exceptions],
    [t('Öğrenci doğrulaması'), b.verification_requirement],
  ];
  const quickFacts = [
    [
      t('Minimum harcama'),
      b.minimum_spend ? `${b.minimum_spend} ${b.currency}` : '',
    ],
    [t('Başlangıç'), b.valid_from],
    [t('Son geçerlilik'), b.valid_until],
  ].filter(([, value]) => value);
  return (
    <>
      <a className="text-link student-back" href="#discover">
        <Symbol name="left" /> {t('Avantajlara dön')}
      </a>
      <div className="student-detail">
        <section
          className="surface student-detail-summary"
          aria-labelledby="benefit-title"
        >
          <div className="student-detail-visual">
            <img
              className="student-detail-image"
              src={
                benefitImageURL(b.image_path) ||
                images[b.image_path] ||
                images['assets/placeholder.svg']
              }
              onError={(e) => {
                e.currentTarget.onerror = null;
                if (
                  !e.currentTarget.src.endsWith(
                    images['assets/placeholder.svg'],
                  )
                )
                  e.currentTarget.src = images['assets/placeholder.svg'];
              }}
              alt=""
            />
          </div>
          <div className="student-detail-intro">
            <div className="student-detail-topline">
              <p className="student-detail-business">{b.business_name}</p>
              <span className={`student-status student-${b.status}`}>
                {statusLabels[b.status]
                  ? t(statusLabels[b.status])
                  : t('Kullanıma kapalı')}
              </span>
              <Flags benefit={b} />
            </div>
            <h1 id="benefit-title">{b.title}</h1>
            {b.description && (
              <p className="student-description">{b.description}</p>
            )}
            <div className="student-detail-tools">
              <span className="student-detail-category">
                <Icon name="compass" />
                {t(
                  categories.find(([key]) => key === b.category)?.[1] ||
                    'Diğer avantajlar',
                )}
              </span>
              {favorite(b)}
            </div>
          </div>
          {quickFacts.length > 0 && (
            <dl className="student-detail-facts">
              {quickFacts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
        <aside
          className="surface student-redemption"
          aria-label={t('Avantajı kullan')}
        >
          <div className="student-redemption-heading">
            <span className="student-detail-eyebrow">
              {t('Sana özel avantaj')}
            </span>
            <h2>{b.perk || b.title}</h2>
            <p>
              {t('{method} ile kullanım', {
                method: methodLabels[b.method] ? t(methodLabels[b.method]) : '',
              })}
            </p>
          </div>
          {b.instructions?.length > 0 && (
            <section className="student-quick-instructions">
              <h3>{t('Nasıl kullanılır?')}</h3>
              <ol>
                {b.instructions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </section>
          )}
          {b.status !== 'active' ? (
            <p className="notice">
              {t('Bu avantaj şu anda kullanıma açık değil.')}
            </p>
          ) : !validPayload ? (
            <button
              className="btn btn-primary btn-full"
              disabled={redemption.isPending}
              onClick={() => {
                setHint('');
                redemption.mutate();
              }}
            >
              {redemption.isPending
                ? t('Kontrol ediliyor…')
                : b.method === 'code'
                  ? t('Kodu görüntüle')
                  : b.method === 'qr'
                    ? t('QR kodunu göster')
                    : b.method === 'membership'
                      ? t('Üyelik bilgisini göster')
                      : t('Avantaj bağlantısını getir')}
            </button>
          ) : (
            <div className="student-payload">
              {validPayload.method === 'code' && validPayload.code && (
                <>
                  <label htmlFor="student-code">{t('İndirim kodun')}</label>
                  <input
                    id="student-code"
                    value={validPayload.code}
                    readOnly
                    onFocus={(e) => e.target.select()}
                  />
                  <button
                    className="btn btn-secondary btn-full"
                    onClick={() => void copy(validPayload.code!)}
                  >
                    {t('Kodu kopyala')}
                  </button>
                </>
              )}
              {validPayload.method === 'link' &&
                (safeURL(validPayload.target_url) ? (
                  <a
                    className="btn btn-primary"
                    href={safeURL(validPayload.target_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('Avantaj bağlantısını aç')}
                  </a>
                ) : (
                  <p role="alert">{t('Geçerli bir bağlantı tanımlanmadı.')}</p>
                ))}
              {validPayload.method === 'membership' && (
                <div className="student-membership">
                  {validPayload.membership_label ||
                    t('Üyelik bilgisi tanımlanmadı.')}
                </div>
              )}
              {validPayload.method === 'qr' && (
                <QR content={validPayload.qr_content || ''} />
              )}
              {validPayload.method !== 'link' && (
                <button
                  className="btn btn-primary btn-full checkout-open"
                  onClick={() => setCheckout(true)}
                >
                  {t('Kasada göster')}
                </button>
              )}
            </div>
          )}
          {validPayload && checkout && (
            <CheckoutScreen
              benefit={b}
              payload={validPayload}
              accountName={accountName}
              platform={platform}
              onClose={() => setCheckout(false)}
            />
          )}
          {redemption.isError && (
            <p role="alert" className="notice">
              {redemption.error.message}
            </p>
          )}
          <p className="redeem-note">
            {t(
              'Görüntülemek veya bağlantıyı açmak kullanım onayı değildir. Kullanım kaydı oluşturmaz.',
            )}
          </p>
          <button
            className="btn btn-secondary btn-full"
            onClick={() =>
              void copy(
                `${location.origin}${location.pathname}#benefit/${encodeURIComponent(id)}`,
              )
            }
          >
            {t('Avantajı paylaş · bağlantıyı kopyala')}
          </button>
          {hint && <p role="status">{hint}</p>}
          {manualCopy && (
            <input
              aria-label={t('Elle kopyalanacak metin')}
              className="student-manual-copy"
              readOnly
              value={manualCopy}
              onFocus={(event) => event.target.select()}
            />
          )}
          {b.support_contact && <Contact value={b.support_contact} />}
        </aside>
        <section className="student-detail-content">
          <section className="surface student-conditions">
            <h2>{t('Kullanım koşulları')}</h2>
            <p className="student-conditions-intro">
              {t('Yararlanmadan önce bilmen gerekenler.')}
            </p>
            {b.conditions?.length ? (
              <ul>
                {b.conditions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            ) : (
              <p>{t('Ek kullanım koşulu belirtilmedi.')}</p>
            )}
            <dl>
              {fields
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {value === b.branches &&
                      label === t('Geçerli şubeler') ? (
                        <Branches business={b.business_name} value={value} />
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
            </dl>
            {!b.branches && b.business_name && (
              <a
                className="text-link"
                href={mapsURL(b.business_name)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('İşletmeyi haritada ara')} <Symbol name="external" />
              </a>
            )}
          </section>
          <small className="student-metadata">
            {t('İşletme kimliği: {id}', { id: b.business_id })}
          </small>
        </section>
      </div>
    </>
  );
}
/**
 * Full-screen view to hold up at the till: large code or QR, the student's
 * name and a running clock so staff can see it is live, not a screenshot.
 */
function CheckoutScreen({
  benefit: b,
  payload,
  accountName,
  platform,
  onClose,
}: {
  benefit: Benefit;
  payload: Redemption;
  accountName: string;
  platform: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const el = ref.current;
    el?.showModal();
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    // Keep the phone awake while the cashier looks; unsupported browsers just dim.
    let lock: { release: () => Promise<void> } | undefined;
    const wake = (
      navigator as Navigator & {
        wakeLock?: {
          request: (
            type: 'screen',
          ) => Promise<{ release: () => Promise<void> }>;
        };
      }
    ).wakeLock;
    void wake
      ?.request('screen')
      .then((value) => {
        lock = value;
      })
      .catch(() => {});
    return () => {
      window.clearInterval(timer);
      void lock?.release().catch(() => {});
      el?.close();
      previous?.focus();
    };
  }, []);
  const clock = new Intl.DateTimeFormat(locale(), {
    dateStyle: 'long',
    timeStyle: 'medium',
    timeZone: 'Europe/Istanbul',
  }).format(now);
  return (
    <dialog
      ref={ref}
      className="checkout-screen"
      aria-label={t('Kasada göster')}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <header>
        <strong>{platform}</strong>
        <button className="btn btn-secondary" onClick={onClose}>
          {t('Kapat')}
        </button>
      </header>
      <div className="checkout-body">
        <p className="checkout-business">{b.business_name}</p>
        <h2>{b.perk || b.title}</h2>
        <div className="checkout-payload">
          {payload.method === 'code' && (
            <output className="checkout-code">{payload.code}</output>
          )}
          {payload.method === 'qr' && <QR content={payload.qr_content || ''} />}
          {payload.method === 'membership' && (
            <output className="checkout-membership">
              {payload.membership_label || t('Üyelik bilgisi tanımlanmadı.')}
            </output>
          )}
        </div>
        <dl className="checkout-holder">
          <div>
            <dt>{t('Öğrenci')}</dt>
            <dd>{accountName}</dd>
          </div>
          <div>
            <dt>
              <span className="checkout-live" aria-hidden="true" />
              {t('Canlı ekran')}
            </dt>
            <dd>
              <time>{clock}</time>
            </dd>
          </div>
        </dl>
      </div>
      <p className="checkout-note">
        {t('Bu ekranı kasadaki görevliye göster.')}
      </p>
    </dialog>
  );
}

function QR({ content }: { content: string }) {
  try {
    if (!content) throw new Error('empty');
    const qr = qrcode(0, 'M');
    qr.addData(content, 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    let path = '';
    for (let row = 0; row < count; row++)
      for (let col = 0; col < count; col++)
        if (qr.isDark(row, col)) path += `M${col + 4},${row + 4}h1v1h-1z`;
    return (
      <div className="student-qr">
        <svg
          role="img"
          aria-label={t('İşletmenin tanımladığı kullanım QR kodu')}
          viewBox={`0 0 ${count + 8} ${count + 8}`}
          shapeRendering="crispEdges"
        >
          <rect width={count + 8} height={count + 8} fill="white" />
          <path d={path} fill="black" />
        </svg>
      </div>
    );
  } catch {
    return (
      <p role="alert">
        {t(
          'Tanımlı içerik QR koduna dönüştürülemedi. İşletmenin destek bilgileri üzerinden yardım alabilirsin.',
        )}
      </p>
    );
  }
}
