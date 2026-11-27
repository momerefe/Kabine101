import { Symbol } from '../Symbol';
import { ThemeToggle } from '../ThemeToggle';
import { LanguageSetting, LanguageToggle } from '../LanguageToggle';
import { getLanguage, syncAccountLanguage, t, tc } from '../i18n';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { Management } from './Management';
import { StudentPanel } from '../student/StudentPanel';
import { LandingFooter, LandingHeader, LandingSections } from './Landing';
import { PrivacyPage } from './Privacy';
import '../landing.css';
import type { components } from '../api/schema.gen';

type Session = components['schemas']['SessionResponse'];
type Account = components['schemas']['Account'];
type Mode =
  | 'welcome'
  | 'login/student'
  | 'login/admin'
  | 'register'
  | 'forgot-password'
  | 'resend-verification'
  | 'verify-email'
  | 'reset-password'
  | 'privacy'
  | 'account'
  | 'admin'
  | 'overview'
  | 'discover'
  | 'favorites'
  | 'history'
  | 'profile'
  | 'help'
  | 'benefit'
  | 'system';
type Route = { mode: Mode; token: string; next: string };
type AuthAction =
  | { kind: 'register'; name: string; email: string; password: string }
  | { kind: 'login'; email: string; password: string }
  | { kind: 'admin-login'; username: string; password: string }
  | { kind: 'logout' }
  | { kind: 'verify-email'; token: string }
  | { kind: 'forgot-password' | 'resend-verification'; email: string }
  | { kind: 'reset-password'; token: string; password: string };
type ReviewAction =
  | { account: Account; kind: 'review'; value: 'approved' | 'rejected' }
  | { account: Account; kind: 'role'; value: 'student' | 'admin' }
  | { account: Account; kind: 'status'; value: 'active' | 'disabled' };

const titles: Record<Mode, string> = {
  welcome: 'KoçBenefits ile tanış',
  'login/student': 'Yeniden merhaba.',
  'login/admin': 'Yönetim alanına hoş geldin.',
  register: 'Aramıza hoş geldin.',
  'forgot-password': 'Parolanı yenileyelim.',
  'resend-verification': 'E-postanı doğrula.',
  'verify-email': 'Son bir doğrulama.',
  'reset-password': 'Yeni parolanı belirle.',
  privacy: 'Kişisel verilerin korunması',
  account: 'Hesabın',
  admin: 'Hesap yönetimi',
  system: 'Sistem durumu',
  overview: 'Genel Bakış',
  discover: 'Avantajları Keşfet',
  favorites: 'Favorilerim',
  history: 'Kullanım Geçmişi',
  profile: 'Profil ve Hesap',
  help: 'Yardım ve Destek',
  benefit: 'Avantaj detayı',
};

const studentModes: Mode[] = [
  'overview',
  'discover',
  'favorites',
  'history',
  'profile',
  'help',
  'benefit',
];
const studentQueryKeys = [
  'student-catalog',
  'student-favorites',
  'student-benefit',
  'student-redemption',
  'student-settings',
];

function safeNext(value: string | null): string {
  return value &&
    /^(\/account|\/(overview|discover|favorites|history|profile|help)|\/benefit\/[0-9a-f-]{36}|\/admin(?:\/(overview|partners|businesses|benefits|students|published|archived|usage|analytics|users|audit|settings))?)$/i.test(
      value,
    )
    ? value
    : '';
}

function readRoute(): Route {
  const [raw, query = ''] = location.hash.slice(1).split('?');
  const name = raw.replace(/^\//, '');
  const mode: Mode = name.startsWith('benefit/')
    ? 'benefit'
    : name.startsWith('admin/')
      ? 'admin'
      : Object.hasOwn(titles, name)
        ? (name as Mode)
        : 'welcome';
  const params = new URLSearchParams(query);
  return {
    mode,
    token:
      mode === 'verify-email' || mode === 'reset-password'
        ? params.get('token') || ''
        : '',
    next: safeNext(params.get('next')),
  };
}

function navigate(
  mode: Mode | `admin/${string}` | `benefit/${string}`,
  next = '',
  replace = false,
) {
  const hash = `#${mode}${safeNext(next) ? `?next=${encodeURIComponent(next)}` : ''}`;
  if (replace || readRoute().token) {
    history.replaceState(
      null,
      '',
      `${location.pathname}${location.search}${hash}`,
    );
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else location.hash = hash;
}

function fail(error: unknown): never {
  const message =
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
      ? t(error.message)
      : t('İşlem tamamlanamadı. Bağlantını kontrol edip yeniden dene.');
  throw new Error(message);
}

async function getSession(): Promise<Session> {
  const { data, error } = await api.GET('/api/auth/session', {
    credentials: 'same-origin',
  });
  if (error || !data) fail(error);
  return data;
}

async function authRequest(action: AuthAction, csrf: string) {
  const options = {
    credentials: 'same-origin' as const,
    params: { header: { 'X-CSRF-Token': csrf } },
  };
  let result;
  switch (action.kind) {
    case 'register':
      result = await api.POST('/api/auth/register', {
        ...options,
        body: {
          name: action.name,
          email: action.email,
          password: action.password,
          language: getLanguage(),
        },
      });
      break;
    case 'login':
      result = await api.POST('/api/auth/login', {
        ...options,
        body: { email: action.email, password: action.password },
      });
      break;
    case 'admin-login':
      result = await api.POST('/api/auth/admin-login', {
        ...options,
        body: { username: action.username, password: action.password },
      });
      break;
    case 'logout':
      result = await api.POST('/api/auth/logout', { ...options, body: {} });
      break;
    case 'verify-email':
      result = await api.POST('/api/auth/verify-email', {
        ...options,
        body: { token: action.token },
      });
      break;
    case 'forgot-password':
      result = await api.POST('/api/auth/forgot-password', {
        ...options,
        body: { email: action.email },
      });
      break;
    case 'resend-verification':
      result = await api.POST('/api/auth/resend-verification', {
        ...options,
        body: { email: action.email },
      });
      break;
    case 'reset-password':
      result = await api.POST('/api/auth/reset-password', {
        ...options,
        body: { token: action.token, password: action.password },
      });
      break;
  }
  if (result.error || !result.data) fail(result.error);
  return result.data;
}

function Brand() {
  return (
    <a
      className="brand"
      href="#welcome"
      aria-label={t('KoçBenefits ana sayfa')}
    >
      <span className="brand-mark">
        k
        <span>
          <Symbol name="star" />
        </span>
      </span>
      <span>
        Koç<span className="brand-light">Benefits</span>
        <small>{t('ÖĞRENCİYE AYRICALIK')}</small>
      </span>
    </a>
  );
}

function Story({ landing = false }: { landing?: boolean }) {
  return (
    <section className="auth-story" aria-label={t('KoçBenefits hakkında')}>
      <Brand />
      <div className="auth-story-copy">
        <div className="eyebrow">{t('ÖĞRENCİLERDEN, ÖĞRENCİLERE.')}</div>
        <h1>
          {t('Koçlu olmanın')} <br />
          {t('bir de')} <em>{t('bu yanı var.')}</em>
        </h1>
        <p>
          {landing
            ? t(
                'Koç Okulu öğrencilerine özel işletme indirimleri ve ayrıcalıklar. Kabinenin kurduğu iş ortaklıklarını keşfet, koşulları incele ve sana uygun avantajı kullan.',
              )
            : t(
                'Sevdiğin yerler, yeni keşifler ve sana özel avantajlar. Hepsi tek bir yerde.',
              )}
        </p>
        {landing && (
          <button
            className="text-link landing-scroll"
            onClick={() =>
              document.getElementById('landing-about')?.scrollIntoView({
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'instant'
                  : 'smooth',
              })
            }
          >
            {t('KoçBenefits’i tanı')}{' '}
            <span aria-hidden="true">
              <Symbol name="down" />
            </span>
          </button>
        )}
      </div>
      <div className="auth-visual" aria-hidden="true">
        <div className="card-back" />
        <div className="membership-card">
          <div className="card-brand">
            Koç<span>Benefits</span>
          </div>
          <small>{t('ÖĞRENCİYE AYRICALIK')}</small>
          <div className="membership-card-bottom">
            <strong>{t('Öğrencilerden, öğrencilere.')}</strong>
            <span>
              <Symbol name="star" />
            </span>
          </div>
        </div>
        <div className="auth-floating-note">
          <Symbol name="star" />{' '}
          {t('Küçük ayrıcalıklar. Güzel bir okul hayatı.')}
        </div>
      </div>
      {landing && (
        <div className="landing-highlights" aria-label={t('KoçBenefits ile')}>
          <div>
            <span aria-hidden="true">
              <Symbol name="star" />
            </span>
            <p>
              <strong>{t('Okuluna özel')}</strong>
              <small>{t('Koç öğrencileri için iş ortaklıkları')}</small>
            </p>
          </div>
          <div>
            <span aria-hidden="true">
              <Symbol name="external" />
            </span>
            <p>
              <strong>{t('Hepsi bir arada')}</strong>
              <small>{t('Avantajlar ve kullanım koşulları tek yerde')}</small>
            </p>
          </div>
          <div>
            <span aria-hidden="true">
              <Symbol name="heart" />
            </span>
            <p>
              <strong>{t('Beğendiğini kaydet')}</strong>
              <small>{t('Favorilerine dilediğinde yeniden ulaş')}</small>
            </p>
          </div>
        </div>
      )}
      <p className="auth-story-footer">
        {t('Koç Okulu 10. sınıf kabinesi tarafından tasarlanan okul projesi.')}
      </p>
    </section>
  );
}

function Notice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, [children]);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={error ? 'form-error' : 'auth-notice'}
      role={error ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}

function LocalEmail({ enabled }: { enabled: boolean }) {
  return enabled ? (
    <div className="local-email">
      <span className="demo-tag">{t('YEREL E-POSTA TESTİ')}</span>
      <p>
        {t(
          'Bu ortamda e-posta gönderimi yerel posta kutusu üzerinden test edilir; gerçek adreslere gönderilmez.',
        )}{' '}
        {['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname) ? (
          <a href="http://127.0.0.1:8025" target="_blank" rel="noreferrer">
            {t('Yerel posta kutusunu aç')} <Symbol name="external" />
          </a>
        ) : (
          t(
            'Test e-postalarını sunucunun çalıştığı bilgisayarda http://127.0.0.1:8025 adresinden açabilirsin.',
          )
        )}
      </p>
    </div>
  ) : null;
}

function Field({
  name,
  label,
  type = 'text',
  hint,
  autoComplete,
  required = true,
  minLength,
  maxLength,
}: {
  name: string;
  label: string;
  type?: string;
  hint?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        autoCapitalize={type === 'email' ? 'none' : undefined}
        spellCheck={type === 'email' ? false : undefined}
        aria-describedby={hint ? `${name}-hint` : undefined}
      />
      {hint && <small id={`${name}-hint`}>{hint}</small>}
    </div>
  );
}

function schoolEmailLocalPart(value: string, domain: string): string {
  const text = value.trim();
  const parts = text.split('@');
  return parts.length === 2 && parts[1].toLowerCase() === domain.toLowerCase()
    ? parts[0]
    : text;
}

function SchoolEmailField({ domain }: { domain: string }) {
  return (
    <div className="field">
      <label htmlFor="email">{t('Okul e-posta adresi')}</label>
      <div className="school-email-field">
        <input
          id="email"
          name="email"
          type="text"
          required
          maxLength={254}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby="email-domain email-hint"
          onInput={(event) => {
            const input = event.currentTarget;
            input.value = schoolEmailLocalPart(input.value, domain);
          }}
        />
        <span id="email-domain">@{domain}</span>
      </div>
      <small id="email-hint">
        {t('Sadece @ işaretinden önceki kısmı yaz.')}
      </small>
    </div>
  );
}

function AuthForm({
  route,
  session,
  refresh,
  flash,
  onFlash,
}: {
  route: Route;
  session: Session;
  refresh: () => Promise<Session>;
  flash: string;
  onFlash: (message: string) => void;
}) {
  const [validation, setValidation] = useState('');
  const [notice, setNotice] = useState('');
  const mutation = useMutation({
    mutationFn: async (action: AuthAction) => {
      try {
        return await authRequest(action, session.csrf_token);
      } finally {
        // Mutation metadata must not retain credentials after the request.
        if ('password' in action) action.password = '';
        if ('token' in action) action.token = '';
      }
    },
    onSuccess: async (data, action) => {
      setValidation('');
      setNotice('message' in data ? t(data.message) : t('Giriş yapıldı.'));
      if (action.kind === 'verify-email' || action.kind === 'reset-password') {
        onFlash(
          'message' in data
            ? t(data.message)
            : t('İşlem tamamlandı. Giriş yapabilirsin.'),
        );
        // Remove used tokens even if the following session refresh fails.
        navigate('login/student', '', true);
      }
      const updated = await refresh();
      if (action.kind === 'login' || action.kind === 'admin-login') {
        const target = safeNext(route.next);
        navigate(
          target
            ? (target.slice(1) as
                Mode | `admin/${string}` | `benefit/${string}`)
            : updated.user?.role === 'admin'
              ? 'admin'
              : 'overview',
          '',
          true,
        );
      }
    },
  });
  const mode = route.mode;
  const admin = mode === 'login/admin';
  const isLogin = mode === 'login/student' || admin;
  const register = mode === 'register';
  const reset = mode === 'reset-password';
  const verify = mode === 'verify-email';
  const password = isLogin || register || reset;
  const needsEmail = !reset && !verify;
  const schoolEmail = register || mode === 'login/student';
  const label = register
    ? t('Hesap oluştur')
    : isLogin
      ? t('Giriş yap')
      : reset
        ? t('Parolayı yenile')
        : verify
          ? t('E-postamı doğrula')
          : mode === 'forgot-password'
            ? t('Yenileme bağlantısı gönder')
            : t('Doğrulama bağlantısı gönder');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidation('');
    setNotice('');
    onFlash('');
    mutation.reset();
    const form = event.currentTarget;
    const values = new FormData(form);
    const emailValue = String(values.get('email') || '').trim();
    const localPart = schoolEmailLocalPart(emailValue, session.school_domain);
    if (schoolEmail && (!localPart || /[\s@]/.test(localPart))) {
      setValidation(
        t('Okul e-postanın yalnızca @ işaretinden önceki kısmını yaz.'),
      );
      return;
    }
    const email = schoolEmail
      ? `${localPart}@${session.school_domain}`
      : emailValue;
    const username = String(values.get('username') || '').trim();
    const passwordValue = String(values.get('password') || '');
    if (
      register &&
      email.split('@')[1]?.toLowerCase() !== session.school_domain.toLowerCase()
    ) {
      setValidation(
        t('Kayıt için @{domain} okul e-posta adresini kullan.', {
          domain: session.school_domain,
        }),
      );
      return;
    }
    if (
      (register || reset) &&
      ([...passwordValue].length < 7 || [...passwordValue].length > 128)
    ) {
      setValidation(t('Parolan 7–128 karakter uzunluğunda olmalı.'));
      return;
    }
    let action: AuthAction;
    if (register)
      action = {
        kind: 'register',
        name: String(values.get('name') || '').trim(),
        email,
        password: passwordValue,
      };
    else if (isLogin)
      action =
        admin && !username.includes('@')
          ? { kind: 'admin-login', username, password: passwordValue }
          : {
              kind: 'login',
              email: admin ? username : email,
              password: passwordValue,
            };
    else if (reset)
      action = {
        kind: 'reset-password',
        token: route.token,
        password: passwordValue,
      };
    else if (verify) action = { kind: 'verify-email', token: route.token };
    else
      action = {
        kind:
          mode === 'forgot-password'
            ? 'forgot-password'
            : 'resend-verification',
        email,
      };
    mutation.mutate(action);
    const input = form.elements.namedItem('password');
    if (input instanceof HTMLInputElement) input.value = '';
  }

  return (
    <>
      <div className="audience-switch" aria-label={t('Giriş alanı')}>
        <button
          onClick={() => navigate('login/student', route.next)}
          aria-pressed={!admin}
          className={!admin ? 'active' : ''}
        >
          {t('Öğrenci')}
        </button>
        <button
          onClick={() => navigate('login/admin', route.next)}
          aria-pressed={admin}
          className={admin ? 'active' : ''}
        >
          {t('Yönetici')}
        </button>
      </div>
      <h2>{t(titles[mode])}</h2>
      <p className="auth-description">
        {register
          ? session.manual_approval
            ? t(
                '@{domain} adresinle kayıt ol. E-posta doğrulaması ve yönetici onayından sonra giriş yapabilirsin.',
                { domain: session.school_domain },
              )
            : t(
                '@{domain} adresinle kayıt ol. E-postanı doğruladığın anda giriş yapabilirsin.',
                { domain: session.school_domain },
              )
          : admin
            ? t('Yetkili yönetici hesabın ve parolanla giriş yap.')
            : isLogin
              ? t('Okul e-postan ve parolanla hesabına giriş yap.')
              : reset
                ? t('Hesabın için uzun ve benzersiz bir parola seç.')
                : verify
                  ? session.manual_approval
                    ? t(
                        'E-posta adresini doğrulamak için aşağıdaki düğmeye bas. Ardından yönetici onayı gerekir.',
                      )
                    : t(
                        'E-posta adresini doğrulamak için aşağıdaki düğmeye bas. Ardından hemen giriş yapabilirsin.',
                      )
                  : t(
                      'Okul e-posta adresini yaz. Uygun bir hesap varsa bağlantı göndereceğiz.',
                    )}
        {route.next &&
          ' ' + t('Girişten sonra açmak istediğin sayfaya döneceksin.')}
      </p>
      {!admin && (isLogin || register) && (
        <div className="auth-tabs" aria-label={t('Giriş veya kayıt seçimi')}>
          <button
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            aria-pressed={isLogin}
            onClick={() => navigate('login/student', route.next)}
          >
            {t('Giriş yap')}
          </button>
          <button
            className={`auth-tab ${register ? 'active' : ''}`}
            aria-pressed={register}
            onClick={() => navigate('register', route.next)}
          >
            {t('Kayıt ol')}
          </button>
        </div>
      )}
      {flash && <Notice>{flash}</Notice>}
      {validation && <Notice error>{validation}</Notice>}
      {mutation.isError && <Notice error>{mutation.error.message}</Notice>}
      {notice && <Notice>{notice}</Notice>}
      {(verify || reset) && !route.token ? (
        <Notice error>
          {t(
            'Bağlantıda doğrulama anahtarı bulunamadı. Yeni bir bağlantı iste.',
          )}
        </Notice>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          <fieldset
            disabled={
              mutation.isPending || (register && !session.registration_open)
            }
          >
            {register && (
              <Field
                name="name"
                label={t('Ad soyad')}
                autoComplete="name"
                minLength={1}
                maxLength={120}
              />
            )}
            {schoolEmail ? (
              <SchoolEmailField domain={session.school_domain} />
            ) : (
              needsEmail && (
                <Field
                  name={admin ? 'username' : 'email'}
                  label={
                    admin
                      ? t('Kullanıcı adı veya okul e-postası')
                      : t('Okul e-posta adresi')
                  }
                  type={admin ? 'text' : 'email'}
                  autoComplete="username"
                  maxLength={254}
                  hint={
                    admin
                      ? undefined
                      : t('Okul alan adı: @{domain}', {
                          domain: session.school_domain,
                        })
                  }
                />
              )
            )}
            {password && (
              <Field
                name="password"
                label={reset ? t('Yeni parola') : t('Parola')}
                type="password"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                hint={
                  isLogin
                    ? undefined
                    : t(
                        '7–128 karakter. Boşluk ve Türkçe karakter kullanabilirsin.',
                      )
                }
              />
            )}
            {register && (
              <label className="confirmation-check privacy-consent">
                <input type="checkbox" name="privacy" required />
                <span>
                  <a href="#privacy" target="_blank" rel="noopener">
                    {t('KVKK aydınlatma metnini')}
                  </a>{' '}
                  {t('okudum.')}
                </span>
              </label>
            )}
            {register && !session.registration_open && (
              <Notice>{t('Kayıtlar şu anda kapalı.')}</Notice>
            )}
            <button className="btn btn-primary btn-full" type="submit">
              {mutation.isPending ? t('İşlem sürüyor…') : label}
              <span aria-hidden="true">
                <Symbol name="right" />
              </span>
            </button>
          </fieldset>
        </form>
      )}
      <div className="auth-help">
        {isLogin && (
          <a className="text-link" href="#forgot-password">
            {admin
              ? t('Okul hesabımın parolasını unuttum')
              : t('Parolamı unuttum')}
          </a>
        )}
        <a
          className="text-link"
          href={reset ? '#forgot-password' : '#resend-verification'}
        >
          {reset
            ? t('Yeni parola bağlantısı iste')
            : admin
              ? t('Okul hesabı için doğrulama e-postası gönder')
              : t('Doğrulama e-postasını yeniden gönder')}
        </a>
        {!isLogin && (
          <a className="text-link" href="#login/student">
            {t('Girişe dön')}
          </a>
        )}
      </div>
      <p className="auth-security">
        {admin
          ? t(
              'Parola yenileme ve e-posta doğrulaması yalnızca okul e-postalı hesaplar içindir. Yönetici hesabı bu ekrandan oluşturulamaz.',
            )
          : session.manual_approval
            ? t(
                'Hesabın e-posta doğrulaması ve yönetici onayı tamamlandığında etkinleşir. Yönetici hesabı bu ekrandan oluşturulamaz.',
              )
            : t(
                'Hesabın, okul e-postanı doğruladığında etkinleşir. Yönetici hesabı bu ekrandan oluşturulamaz.',
              )}
      </p>
      <LocalEmail enabled={session.local_email} />
    </>
  );
}

const statusLabels: Record<Account['status'], string> = {
  pending: 'Onay bekliyor',
  active: 'Etkin',
  rejected: 'Reddedildi',
  disabled: 'Devre dışı',
};
const eligibilityLabels: Record<Account['eligibility_status'], string> = {
  pending: 'Bekliyor',
  approved: 'Onaylandı',
  rejected: 'Reddedildi',
};

function AccountPage({
  session,
  refresh,
  adminPage,
  flash,
}: {
  session: Session;
  refresh: () => Promise<Session>;
  adminPage: boolean;
  flash: string;
}) {
  const user = session.user!;
  const client = useQueryClient();
  const logout = useMutation({
    mutationFn: () => authRequest({ kind: 'logout' }, session.csrf_token),
    onSuccess: async () => {
      client.removeQueries({ queryKey: ['accounts'] });
      client.removeQueries({ queryKey: ['management-businesses'] });
      client.removeQueries({ queryKey: ['management-benefits'] });
      client.removeQueries({ queryKey: ['management-overview'] });
      client.removeQueries({ queryKey: ['management-audit'] });
      client.removeQueries({ queryKey: ['management-settings'] });
      client.removeQueries({ queryKey: ['management-analytics'] });
      client.removeQueries({
        predicate: (query) =>
          studentQueryKeys.includes(String(query.queryKey[0])),
      });
      await refresh();
      navigate('welcome', '', true);
    },
  });
  if (
    studentModes.includes(readRoute().mode) ||
    (user.role === 'student' && !adminPage)
  )
    return (
      <StudentPanel
        key={user.id}
        session={session}
        logout={
          <>
            <button
              className="btn btn-secondary"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              {logout.isPending ? t('Çıkılıyor…') : t('Çıkış yap')}
            </button>
            {logout.isError && (
              <Notice error>
                {t('Çıkış yapılamadı. Bağlantını kontrol edip yeniden dene.')}
              </Notice>
            )}
          </>
        }
      />
    );
  if (adminPage && user.role === 'admin')
    return (
      <Management
        session={session}
        accounts={(section) => (
          <AdminAccounts
            key={section}
            session={session}
            refresh={refresh}
            verificationOnly={section === 'students'}
          />
        )}
        logout={
          <>
            <button
              className="btn btn-secondary"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              {logout.isPending ? t('Çıkılıyor…') : t('Çıkış yap')}
            </button>
            {logout.isError && (
              <Notice error>
                {t('Çıkış yapılamadı. Bağlantını kontrol edip yeniden dene.')}
              </Notice>
            )}
          </>
        }
      />
    );
  return (
    <main className="foundation account-shell" id="account-content">
      <header className="foundation-header">
        <Brand />
        <div className="account-header-actions">
          {user.role === 'admin' && (
            <a className="text-link" href={adminPage ? '#account' : '#admin'}>
              {adminPage ? t('Hesabım') : t('Hesap yönetimi')}
            </a>
          )}
          <button
            className="btn btn-secondary"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
          >
            {logout.isPending ? t('Çıkılıyor…') : t('Çıkış yap')}
          </button>
        </div>
      </header>
      {logout.isError && <Notice error>{logout.error.message}</Notice>}
      {flash && <Notice>{flash}</Notice>}
      {adminPage && user.role === 'admin' ? (
        <AdminAccounts session={session} refresh={refresh} />
      ) : (
        <section className="foundation-card">
          <p className="eyebrow">{t('HESABIN')}</p>
          <h1>{t('Merhaba, {name}.', { name: user.name })}</h1>
          <p>{t('KoçBenefits hesabına giriş yaptın.')}</p>
          <dl className="account-details">
            <div>
              <dt>
                {user.username ? t('Kullanıcı adı') : t('Okul e-postası')}
              </dt>
              <dd>{user.username || user.email}</dd>
            </div>
            <div>
              <dt>{t('Hesap durumu')}</dt>
              <dd>
                {user.username
                  ? t('Yönetici hesabı')
                  : t(statusLabels[user.status])}
              </dd>
            </div>
            {!user.username && (
              <>
                <div>
                  <dt>{t('E-posta doğrulaması')}</dt>
                  <dd>
                    {user.email_verified ? t('Doğrulandı') : t('Bekliyor')}
                  </dd>
                </div>
                {session.manual_approval && (
                  <div>
                    <dt>{t('Yönetici onayı')}</dt>
                    <dd>{t(eligibilityLabels[user.eligibility_status])}</dd>
                  </div>
                )}
              </>
            )}
            <div>
              <dt>{t('Rol')}</dt>
              <dd>{user.role === 'admin' ? t('Yönetici') : t('Öğrenci')}</dd>
            </div>
          </dl>
          <LanguageSetting />
          <div className="auth-notice">
            <strong>{t("Hesabınla KoçBenefits'e bağlısın.")}</strong>
            <p>
              {t(
                'Yayımlanmış avantajlara öğrenci panelinden ulaşabilir, koşullarını inceleyebilir ve favorilerine ekleyebilirsin.',
              )}
            </p>
            <a className="text-link" href="#overview">
              {t('Öğrenci paneline git')} <Symbol name="right" />
            </a>
          </div>
          {adminPage && user.role !== 'admin' && (
            <Notice error>
              {t('Hesap yönetimi için yönetici yetkisi gerekir.')}
            </Notice>
          )}
        </section>
      )}
      <LocalEmail enabled={session.local_email} />
      <footer>{t('Öğrencilerden, öğrencilere.')}</footer>
    </main>
  );
}

function AdminAccounts({
  session,
  refresh,
  verificationOnly = false,
}: {
  session: Session;
  refresh: () => Promise<Session>;
  verificationOnly?: boolean;
}) {
  const client = useQueryClient();
  const [action, setAction] = useState<ReviewAction | null>(null);
  const [notice, setNotice] = useState('');
  const [q, setQ] = useState('');
  const [role, setRole] = useState(verificationOnly ? 'student' : '');
  const [status, setStatus] = useState('');
  const [eligibility, setEligibility] = useState(
    verificationOnly ? 'pending' : '',
  );
  const accounts = useQuery({
    queryKey: ['accounts', session.user?.id, q, role, status, eligibility],
    queryFn: async () => {
      const { data, error } = await api.GET('/api/admin/accounts', {
        credentials: 'same-origin',
        params: {
          query: {
            q,
            role: role || undefined,
            status: status || undefined,
            eligibility_status: eligibility || undefined,
          },
        },
      });
      if (error || !data) fail(error);
      return data;
    },
  });
  return (
    <section className="foundation-card">
      <p className="eyebrow">{t('YÖNETİM')}</p>
      <h2>
        {verificationOnly ? t('Öğrenci başvuruları') : t('Hesap yönetimi')}
      </h2>
      <p>
        {t(
          'Öğrenci başvurularını incele ve hesap rollerini yönet. E-posta doğrulanmadan verilen onay hesabı etkinleştirmez.',
        )}
      </p>
      <div className="auth-notice">
        {t('İşletme ve avantaj yönetimine soldaki menüden ulaşabilirsin.')}
      </div>
      {notice && <Notice>{notice}</Notice>}
      <div className="admin-toolbar">
        <label className="field">
          {t('Hesaplarda ara')}
          <input
            type="search"
            maxLength={100}
            value={q}
            placeholder={t('Ad, e-posta veya kullanıcı adı')}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <label className="field">
          {t('Hesap rolü')}
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">{t('Tüm roller')}</option>
            <option value="student">{t('Öğrenci')}</option>
            <option value="admin">{t('Yönetici')}</option>
          </select>
        </label>
        <label className="field">
          {t('Hesap durumu')}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t('Tüm durumlar')}</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {t(label)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {t('Başvuru onayı')}
          <select
            value={eligibility}
            onChange={(e) => setEligibility(e.target.value)}
          >
            <option value="">{t('Tüm başvurular')}</option>
            {Object.entries(eligibilityLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {t(label)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {accounts.isPending ? (
        <p role="status">{t('Hesaplar yükleniyor…')}</p>
      ) : accounts.isError ? (
        <>
          <Notice error>
            {t(
              'Hesaplar alınamadı. Oturumun veya bağlantın sona ermiş olabilir.',
            )}
          </Notice>
          <button
            className="btn btn-secondary"
            onClick={() => void accounts.refetch()}
          >
            {t('Yeniden dene')}
          </button>
        </>
      ) : (
        <>
          <p className="account-count">
            {t('{accounts} hesap · {pending} başvuru bekliyor', {
              accounts: accounts.data.accounts.length,
              pending: accounts.data.accounts.filter(
                (account) =>
                  !account.username && account.eligibility_status === 'pending',
              ).length,
            })}
          </p>
          {accounts.data.truncated && (
            <Notice>
              {t(
                'İlk 1000 eşleşme gösteriliyor. Arama ve filtrelerle sonuçları daralt.',
              )}
            </Notice>
          )}
          <div className="admin-account-list">
            {accounts.data.accounts.map((account) => (
              <article className="admin-account" key={account.id}>
                <div className="admin-account-heading">
                  <h2>{account.name}</h2>
                  <span className={`account-status status-${account.status}`}>
                    {t(statusLabels[account.status])}
                  </span>
                </div>
                <p className="account-email">
                  {account.username || account.email}
                </p>
                <dl className="account-meta">
                  {account.username ? (
                    <div>
                      <dt>{t('Hesap türü')}</dt>
                      <dd>{t('Özel yönetici')}</dd>
                    </div>
                  ) : (
                    <>
                      <div>
                        <dt>{t('E-posta')}</dt>
                        <dd>
                          {account.email_verified
                            ? t('Doğrulandı')
                            : t('Doğrulanmadı')}
                        </dd>
                      </div>
                      <div>
                        <dt>{t('Onay')}</dt>
                        <dd>
                          {t(eligibilityLabels[account.eligibility_status])}
                        </dd>
                      </div>
                      <div>
                        <dt>{t('Rol')}</dt>
                        <dd>
                          {account.role === 'admin'
                            ? t('Yönetici')
                            : t('Öğrenci')}
                        </dd>
                      </div>
                    </>
                  )}
                </dl>
                <div className="account-actions">
                  {account.eligibility_status === 'approved' &&
                    (account.username || account.email_verified) &&
                    ['active', 'disabled'].includes(account.status) && (
                      <button
                        className="btn btn-secondary"
                        onClick={() =>
                          setAction({
                            account,
                            kind: 'status',
                            value:
                              account.status === 'active'
                                ? 'disabled'
                                : 'active',
                          })
                        }
                      >
                        {account.status === 'active'
                          ? t('Devre dışı bırak')
                          : t('Hesabı etkinleştir')}
                      </button>
                    )}
                  {!account.username &&
                    account.eligibility_status === 'pending' && (
                      <>
                        <button
                          className="btn btn-primary"
                          onClick={() =>
                            setAction({
                              account,
                              kind: 'review',
                              value: 'approved',
                            })
                          }
                          disabled={!account.email_verified}
                        >
                          {account.email_verified
                            ? tc('başvuru', 'Onayla')
                            : t('E-posta doğrulaması bekleniyor')}
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={() =>
                            setAction({
                              account,
                              kind: 'review',
                              value: 'rejected',
                            })
                          }
                        >
                          {t('Reddet')}
                        </button>
                      </>
                    )}
                  {!account.username &&
                    account.status === 'active' &&
                    account.email_verified &&
                    account.eligibility_status === 'approved' && (
                      <button
                        className="btn btn-secondary"
                        onClick={() =>
                          setAction({
                            account,
                            kind: 'role',
                            value:
                              account.role === 'admin' ? 'student' : 'admin',
                          })
                        }
                      >
                        {account.role === 'admin'
                          ? t('Öğrenci rolü ver')
                          : t('Yönetici rolü ver')}
                      </button>
                    )}
                </div>
              </article>
            ))}
          </div>
          {accounts.data.accounts.length === 0 && (
            <p>{t('Eşleşen hesap bulunamadı.')}</p>
          )}
        </>
      )}
      {action && (
        <AdminConfirmation
          key={`${action.account.id}-${action.kind}-${action.value}`}
          action={action}
          session={session}
          onClose={() => setAction(null)}
          onComplete={async (message) => {
            setNotice(t(message));
            setAction(null);
            await client.invalidateQueries({ queryKey: ['accounts'] });
            await client.invalidateQueries({
              queryKey: ['management-overview', session.user?.id],
            });
            await client.invalidateQueries({
              queryKey: ['management-audit', session.user?.id],
            });
            await refresh();
          }}
        />
      )}
    </section>
  );
}

function AdminConfirmation({
  action,
  session,
  onClose,
  onComplete,
}: {
  action: ReviewAction;
  session: Session;
  onClose: () => void;
  onComplete: (message: string) => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    previousFocus.current = document.activeElement as HTMLElement;
    const element = dialog.current;
    element?.showModal();
    return () => {
      element?.close();
      previousFocus.current?.focus();
    };
  }, []);
  const description =
    action.kind === 'review'
      ? action.value === 'approved'
        ? t('Başvuruyu onayla')
        : t('Başvuruyu reddet')
      : action.kind === 'status'
        ? action.value === 'active'
          ? t('Hesabı etkinleştir')
          : t('Devre dışı bırak')
        : action.value === 'admin'
          ? t('Yönetici rolü ver')
          : t('Öğrenci rolü ver');
  const mutation = useMutation({
    mutationFn: async (current_password: string) => {
      const options = {
        credentials: 'same-origin' as const,
        params: {
          header: { 'X-CSRF-Token': session.csrf_token },
          path: { id: action.account.id },
        },
      };
      const result =
        action.kind === 'review'
          ? await api.POST('/api/admin/accounts/{id}/review', {
              ...options,
              body: { decision: action.value, current_password },
            })
          : action.kind === 'status'
            ? await api.POST('/api/admin/accounts/{id}/status', {
                ...options,
                body: { status: action.value, current_password },
              })
            : await api.POST('/api/admin/accounts/{id}/role', {
                ...options,
                body: { role: action.value, current_password },
              });
      if (result.error || !result.data) fail(result.error);
      return result.data.message;
    },
    onSuccess: onComplete,
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    mutation.mutate(String(values.get('current_password') || ''));
    const input = form.elements.namedItem('current_password');
    if (input instanceof HTMLInputElement) input.value = '';
  }
  return (
    <dialog
      ref={dialog}
      className="account-dialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      onCancel={(event) => {
        if (mutation.isPending) event.preventDefault();
        else onClose();
      }}
    >
      <h2 id="confirm-title">{description}</h2>
      <p id="confirm-description">
        <strong>{action.account.name}</strong>
        <br />
        {action.account.username || action.account.email}
      </p>
      <p>
        {action.kind === 'status'
          ? action.value === 'disabled'
            ? t(
                'Bu hesap devre dışı bırakılacak ve mevcut oturumları kapatılacak.',
              )
            : t('Bu hesabın giriş erişimi yeniden etkinleştirilecek.')
          : action.kind === 'role'
            ? action.value === 'admin'
              ? t(
                  'Bu hesap diğer kullanıcıların başvurularını ve rollerini yönetebilecek.',
                )
              : t('Bu hesabın yönetim alanına erişimi kaldırılacak.')
            : action.value === 'approved'
              ? t(
                  'E-posta doğrulaması da tamamlandığında bu hesap giriş yapabilecek.',
                )
              : t('Bu başvuru reddedilecek ve öğrenci giriş yapamayacak.')}
      </p>
      {mutation.isError && <Notice error>{mutation.error.message}</Notice>}
      <form onSubmit={submit}>
        <fieldset disabled={mutation.isPending}>
          <Field
            name="current_password"
            label={t('Mevcut yönetici parolan')}
            type="password"
            autoComplete="current-password"
          />
          <label className="confirmation-check">
            <input type="checkbox" required />
            {t('Bu hesap için belirtilen işlemi onaylıyorum.')}
          </label>
          <div className="account-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={onClose}
            >
              {t('Vazgeç')}
            </button>
            <button className="btn btn-primary" type="submit">
              {mutation.isPending ? t('İşleniyor…') : description}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}

function SystemStatus() {
  const readiness = useQuery({
    queryKey: ['readiness'],
    queryFn: async () => {
      const { data, error } = await api.GET('/api/ready');
      if (error || data?.status !== 'ok') fail(error);
      return data;
    },
  });
  return (
    <main className="foundation">
      <header className="foundation-header">
        <Brand />
      </header>
      <section className="foundation-card">
        <h1>{t('Sistem durumu')}</h1>
        <p role="status">
          {readiness.isPending
            ? t('Bağlantı kontrol ediliyor…')
            : readiness.isSuccess
              ? t('API ve PostgreSQL şeması hazır')
              : t('Bağlantı kurulamadı.')}
        </p>
        <div className="account-actions">
          <button
            className="btn btn-secondary"
            disabled={readiness.isFetching}
            onClick={() => void readiness.refetch()}
          >
            {t('Bağlantıyı yeniden kontrol et')}
          </button>
          <a className="text-link" href="#login/student">
            {t('Girişe dön')}
          </a>
        </div>
      </section>
    </main>
  );
}

export function AuthApp() {
  const [route, setRoute] = useState(readRoute);
  const [flash, setFlash] = useState('');
  const client = useQueryClient();
  const session = useQuery({
    queryKey: ['session'],
    queryFn: getSession,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
  useEffect(() => {
    if (session.data)
      syncAccountLanguage(session.data.user, session.data.csrf_token);
  }, [session.data]);
  useEffect(() => {
    const user = session.data?.user;
    if (!user) return;
    if (
      ['welcome', 'login/student', 'login/admin', 'register'].includes(
        route.mode,
      )
    ) {
      const target = safeNext(route.next);
      navigate(
        target
          ? (target.slice(1) as Mode | `admin/${string}` | `benefit/${string}`)
          : user.role === 'admin'
            ? 'admin'
            : 'overview',
        '',
        true,
      );
    } else if (route.mode === 'account' && user.role === 'student') {
      navigate('profile', '', true);
    }
  }, [session.data?.user, route.mode, route.next]);
  useEffect(() => {
    client.removeQueries({
      predicate: (query) =>
        [
          'accounts',
          'management-businesses',
          'management-benefits',
          'management-overview',
          'management-audit',
          'management-settings',
          'management-analytics',
        ].includes(String(query.queryKey[0])) &&
        (session.data?.user?.role !== 'admin' ||
          query.queryKey[1] !== session.data?.user?.id),
    });
    client.removeQueries({
      predicate: (query) =>
        studentQueryKeys.includes(String(query.queryKey[0])) &&
        (!session.data?.user || query.queryKey[1] !== session.data.user.id),
    });
  }, [client, session.data?.user?.id, session.data?.user?.role]);
  useEffect(() => {
    const update = () => setRoute(readRoute());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    document.title = `${t(titles[route.mode])} · KoçBenefits`;
    document.documentElement.lang = getLanguage();
    if (
      [
        'welcome',
        'login/student',
        'login/admin',
        'register',
        'forgot-password',
        'resend-verification',
        'verify-email',
        'reset-password',
      ].includes(route.mode)
    ) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [route.mode]);
  async function refresh() {
    const result = await session.refetch();
    if (!result.data || result.error)
      throw new Error(
        t('Oturum yenilenemedi. Sayfayı yeniden yükleyip giriş yap.'),
      );
    return result.data;
  }
  if (route.mode === 'system') return <SystemStatus />;
  if (session.isPending || session.isError)
    return (
      <main className="foundation">
        <header className="foundation-header">
          <Brand />
        </header>
        <section className="foundation-card">
          <h1>
            {session.isPending
              ? t('Merhaba, bağlantı kuruluyor…')
              : t('Şu anda bağlantı kurulamıyor.')}
          </h1>
          <p role="status">
            {session.isPending
              ? t('Güvenli oturumun kontrol ediliyor.')
              : t('Hesap hizmetine ulaşılamadı. Biraz sonra yeniden dene.')}
          </p>
          {session.isError && (
            <button
              className="btn btn-primary"
              disabled={session.isFetching}
              onClick={() => void session.refetch()}
            >
              {session.isFetching ? t('Bağlanıyor…') : t('Yeniden dene')}
            </button>
          )}
        </section>
      </main>
    );
  if (route.mode === 'privacy')
    return (
      <PrivacyPage
        domain={session.data.school_domain}
        signedIn={!!session.data.user}
      />
    );
  const tokenPage =
    route.mode === 'verify-email' || route.mode === 'reset-password';
  const emailRequestPage =
    route.mode === 'forgot-password' || route.mode === 'resend-verification';
  if (session.data.user && !tokenPage && !emailRequestPage)
    return (
      <AccountPage
        session={session.data}
        refresh={refresh}
        flash={flash}
        adminPage={
          route.mode === 'admin' ||
          (route.mode === 'login/admin' && session.data.user.role === 'admin')
        }
      />
    );
  const protectedTarget =
    route.mode === 'admin'
      ? safeNext(
          '/' + location.hash.slice(1).split('?')[0].replace(/^\//, ''),
        ) || '/admin'
      : route.mode === 'account' || studentModes.includes(route.mode)
        ? safeNext(
            '/' + location.hash.slice(1).split('?')[0].replace(/^\//, ''),
          ) || '/overview'
        : route.next;
  const authRoute: Route = {
    ...route,
    mode:
      route.mode === 'admin'
        ? 'login/admin'
        : route.mode === 'account' || studentModes.includes(route.mode)
          ? 'login/student'
          : route.mode,
    next: protectedTarget,
  };
  if (authRoute.mode === 'welcome') {
    return (
      <main className="auth-shell auth-landing">
        <div className="landing-opening">
          <LandingHeader brand={<Brand />} />
          <Story landing />
        </div>
        <LandingSections
          domain={session.data.school_domain}
          manualApproval={session.data.manual_approval}
        />
        <LandingFooter />
      </main>
    );
  }
  return (
    <main className="auth-shell auth-standalone">
      <button
        className="skip-link"
        onClick={() => document.getElementById('auth-content')?.focus()}
      >
        {t('Giriş formuna geç')}
      </button>
      <section className="auth-form-area" aria-label={t('Giriş ve kayıt')}>
        <div className="auth-content" id="auth-content" tabIndex={-1}>
          <div className="auth-top-actions">
            <a className="text-link auth-home-link" href="#welcome">
              <span aria-hidden="true">
                <Symbol name="left" />
              </span>{' '}
              {t('Ana sayfaya dön')}
            </a>
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <AuthForm
            key={`${authRoute.mode}:${authRoute.token}`}
            route={authRoute}
            session={session.data}
            refresh={refresh}
            flash={flash}
            onFlash={setFlash}
          />
        </div>
      </section>
    </main>
  );
}
