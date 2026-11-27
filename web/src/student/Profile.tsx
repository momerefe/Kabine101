import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { components } from '../api/schema.gen';
import { LanguageSetting } from '../LanguageToggle';
import { Symbol } from '../Symbol';
import { ThemeSetting } from '../ThemeToggle';
import { locale, t } from '../i18n';
import { studentRequest } from './student-api';

type Account = components['schemas']['Account'];
type Summary = components['schemas']['StudentSummary'];

/** Turns an API error body into a translated message. */
function failure(error: unknown, fallback: string) {
  return new Error(
    error && typeof error === 'object' && 'message' in error
      ? t(String(error.message))
      : t(fallback),
  );
}

/** Ends the local signed-in state, then returns to the public landing page. */
async function leave(client: ReturnType<typeof useQueryClient>) {
  client.removeQueries({
    predicate: (query) => query.queryKey[0] !== 'session',
  });
  // A signed-in user is redirected away from the landing page, so the session
  // must clear before navigating.
  await client.invalidateQueries({ queryKey: ['session'] });
  location.hash = 'welcome';
}

export function ProfilePage({
  account,
  csrf,
  logout,
}: {
  account: Account;
  csrf: string;
  logout: ReactNode;
}) {
  return (
    <div className="profile-page">
      <ProfileHeader account={account} csrf={csrf} />
      <section
        className="surface profile-section"
        aria-labelledby="prefs-title"
      >
        <SectionTitle id="prefs-title" icon="grid" title={t('Tercihler')} />
        <div className="profile-prefs">
          <LanguageSetting />
          <ThemeSetting />
        </div>
      </section>
      <SecuritySection account={account} csrf={csrf} logout={logout} />
      <section className="surface profile-section" aria-labelledby="data-title">
        <SectionTitle
          id="data-title"
          icon="document"
          title={t('Kişisel verilerin')}
        />
        <div className="profile-row">
          <div>
            <h3>{t('Aydınlatma metni')}</h3>
            <p>
              {t(
                'Hangi bilgilerinin neden saklandığını aydınlatma metninde okuyabilirsin.',
              )}
            </p>
          </div>
          <a className="btn btn-secondary" href="#privacy">
            {t('Aydınlatma metnini oku')}
          </a>
        </div>
        <ExportRow />
      </section>
      {account.role === 'student' && <DeleteAccount csrf={csrf} />}
    </div>
  );
}

function SectionTitle({
  id,
  icon,
  title,
}: {
  id: string;
  icon: 'grid' | 'document' | 'user' | 'check';
  title: string;
}) {
  return (
    <h2 id={id} className="profile-section-title">
      <span aria-hidden="true">
        <Symbol name={icon} />
      </span>
      {title}
    </h2>
  );
}

function ProfileHeader({ account, csrf }: { account: Account; csrf: string }) {
  const client = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(account.name);
  const [saved, setSaved] = useState(false);
  const summary = useQuery({
    queryKey: ['student-summary', account.id],
    queryFn: ({ signal }) => studentRequest<Summary>('summary', { signal }),
  });
  const rename = useMutation({
    mutationFn: async () => {
      const { error } = await api.POST('/api/auth/profile', {
        credentials: 'same-origin',
        params: { header: { 'X-CSRF-Token': csrf } },
        body: { name: name.trim() },
      });
      if (error) throw failure(error, 'Adın kaydedilemedi. Yeniden dene.');
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['session'] });
      setEditing(false);
      setSaved(true);
    },
  });
  const since = summary.data
    ? new Intl.DateTimeFormat(locale(), {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${summary.data.member_since}T00:00:00Z`))
    : '';
  return (
    <section
      className="surface profile-header"
      aria-label={t('Hesap bilgileri')}
    >
      <div className="avatar profile-avatar" aria-hidden="true">
        {account.name.slice(0, 1)}
      </div>
      <div className="profile-identity">
        {editing ? (
          <form
            className="profile-name-form"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              if (name.trim()) rename.mutate();
            }}
          >
            <label className="field">
              {t('Adın')}
              <input
                value={name}
                required
                maxLength={120}
                autoComplete="name"
                autoFocus
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <p className="profile-hint">
              {t('Bu ad, “Kasada göster” ekranında da görünür.')}
            </p>
            {rename.isError && (
              <p className="form-error" role="alert">
                {rename.error.message}
              </p>
            )}
            <div className="account-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={rename.isPending}
                onClick={() => {
                  setEditing(false);
                  setName(account.name);
                  rename.reset();
                }}
              >
                {t('Vazgeç')}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={rename.isPending}
              >
                {rename.isPending ? t('Kaydediliyor…') : t('Kaydet')}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-name-row">
              <h2>{account.name}</h2>
              <button
                type="button"
                className="text-link profile-edit"
                onClick={() => {
                  setName(account.name);
                  setSaved(false);
                  setEditing(true);
                }}
              >
                {t('Adını düzenle')}
              </button>
            </div>
            <p className="profile-email">
              {account.email || t('E-postasız yönetici hesabı')}
            </p>
            {since && (
              <p className="profile-since">
                {t('{date} tarihinden beri üye', { date: since })}
              </p>
            )}
            {saved && (
              <p className="profile-saved" role="status">
                {t('Adın güncellendi.')}
              </p>
            )}
          </>
        )}
      </div>
      {summary.data && (
        <dl className="profile-stats">
          <a href="#favorites">
            <dt>{t('Favori')}</dt>
            <dd>{summary.data.favorites}</dd>
          </a>
          <div>
            <dt>{t('İncelenen avantaj')}</dt>
            <dd>{summary.data.viewed_benefits}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}

function SecuritySection({
  account,
  csrf,
  logout,
}: {
  account: Account;
  csrf: string;
  logout: ReactNode;
}) {
  const client = useQueryClient();
  const [changing, setChanging] = useState(false);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [invalid, setInvalid] = useState('');
  const [done, setDone] = useState('');
  const [confirmAll, setConfirmAll] = useState(false);
  const minimum = account.username ? 8 : 7;
  const change = useMutation({
    mutationFn: async () => {
      const { data, error } = await api.POST('/api/auth/change-password', {
        credentials: 'same-origin',
        params: { header: { 'X-CSRF-Token': csrf } },
        body: { current_password: current, new_password: next },
      });
      if (error) throw failure(error, 'Parola değiştirilemedi. Yeniden dene.');
      return data;
    },
    onSuccess: (data) => {
      setChanging(false);
      setCurrent('');
      setNext('');
      setRepeat('');
      setDone(t(data.message));
    },
  });
  const everywhere = useMutation({
    mutationFn: async () => {
      const { error } = await api.POST('/api/auth/logout-all', {
        credentials: 'same-origin',
        params: { header: { 'X-CSRF-Token': csrf } },
        body: {},
      });
      if (error) throw failure(error, 'Oturumlar kapatılamadı. Yeniden dene.');
    },
    onSuccess: () => leave(client),
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setInvalid('');
    const length = [...next].length;
    if (length < minimum || length > 128)
      return setInvalid(
        t('Yeni parola {min}–128 karakter olmalı.', { min: minimum }),
      );
    if (next !== repeat) return setInvalid(t('Yeni parolalar eşleşmiyor.'));
    change.mutate();
  }
  return (
    <section
      className="surface profile-section"
      aria-labelledby="security-title"
    >
      <SectionTitle id="security-title" icon="check" title={t('Güvenlik')} />
      <div className="profile-row">
        <div>
          <h3>{t('Parola')}</h3>
          <p>
            {t(
              'Mevcut parolanla yeni bir parola belirle. Diğer cihazlardaki oturumların kapanır.',
            )}
          </p>
          {done && (
            <p className="profile-saved" role="status">
              {done}
            </p>
          )}
        </div>
        {!changing && (
          <button
            className="btn btn-secondary"
            onClick={() => {
              setDone('');
              change.reset();
              setChanging(true);
            }}
          >
            {t('Parolayı değiştir')}
          </button>
        )}
      </div>
      {changing && (
        <form className="profile-password-form" onSubmit={submit}>
          <fieldset disabled={change.isPending}>
            <label className="field">
              {t('Mevcut parola')}
              <input
                type="password"
                autoComplete="current-password"
                required
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </label>
            <label className="field">
              {t('Yeni parola')}
              <input
                type="password"
                autoComplete="new-password"
                required
                value={next}
                onChange={(e) => setNext(e.target.value)}
              />
              <small>
                {t(
                  '{min}–128 karakter. Boşluk ve Türkçe karakter kullanabilirsin.',
                  {
                    min: minimum,
                  },
                )}
              </small>
            </label>
            <label className="field">
              {t('Yeni parola (tekrar)')}
              <input
                type="password"
                autoComplete="new-password"
                required
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
              />
            </label>
            {(invalid || change.isError) && (
              <p className="form-error" role="alert">
                {invalid || change.error?.message}
              </p>
            )}
            <div className="account-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setChanging(false);
                  setInvalid('');
                  change.reset();
                }}
              >
                {t('Vazgeç')}
              </button>
              <button type="submit" className="btn btn-primary">
                {change.isPending ? t('Kaydediliyor…') : t('Parolayı kaydet')}
              </button>
            </div>
          </fieldset>
        </form>
      )}
      {account.email && !changing && (
        <p className="profile-hint profile-forgot">
          {t('Mevcut parolanı hatırlamıyor musun?')}{' '}
          <a className="text-link" href="#forgot-password">
            {t('E-postayla yenile')}
          </a>
        </p>
      )}
      <div className="profile-row">
        <div>
          <h3>{t('Bu cihaz')}</h3>
          <p>{t('Bu cihazdaki oturumunu güvenle kapat.')}</p>
        </div>
        {logout}
      </div>
      <div className="profile-row">
        <div>
          <h3>{t('Tüm cihazlar')}</h3>
          <p>
            {t(
              'Telefonunu kaybettiysen veya başka bir cihazda açık unuttuysan, hepsinden aynı anda çıkış yap.',
            )}
          </p>
          {everywhere.isError && (
            <p className="form-error" role="alert">
              {everywhere.error.message}
            </p>
          )}
        </div>
        {confirmAll ? (
          <div className="account-actions">
            <button
              className="btn btn-secondary"
              disabled={everywhere.isPending}
              onClick={() => setConfirmAll(false)}
            >
              {t('Vazgeç')}
            </button>
            <button
              className="btn btn-primary"
              disabled={everywhere.isPending}
              onClick={() => everywhere.mutate()}
            >
              {everywhere.isPending
                ? t('Çıkış yapılıyor…')
                : t('Evet, hepsinden çık')}
            </button>
          </div>
        ) : (
          <button
            className="btn btn-secondary"
            onClick={() => {
              everywhere.reset();
              setConfirmAll(true);
            }}
          >
            {t('Tüm cihazlardan çıkış yap')}
          </button>
        )}
      </div>
    </section>
  );
}

function ExportRow() {
  const [state, setState] = useState<'' | 'pending' | 'failed'>('');
  async function download() {
    setState('pending');
    try {
      const response = await fetch('/api/student/export', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('export');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = 'kocbenefits-verilerim.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setState('');
    } catch {
      setState('failed');
    }
  }
  return (
    <div className="profile-row">
      <div>
        <h3>{t('Verilerimi indir')}</h3>
        <p>
          {t(
            'Hesap bilgilerin, favorilerin ve görüntüleme kayıtların tek bir dosya olarak iner.',
          )}
        </p>
        {state === 'failed' && (
          <p className="form-error" role="alert">
            {t('Dosya hazırlanamadı. Bağlantını kontrol edip yeniden dene.')}
          </p>
        )}
      </div>
      <button
        className="btn btn-secondary"
        disabled={state === 'pending'}
        onClick={() => void download()}
      >
        {state === 'pending' ? t('Hazırlanıyor…') : t('Verilerimi indir')}
      </button>
    </div>
  );
}

/** Permanent self-service deletion, confirmed with the current password. */
function DeleteAccount({ csrf }: { csrf: string }) {
  const client = useQueryClient();
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await api.POST('/api/auth/delete-account', {
        credentials: 'same-origin',
        params: { header: { 'X-CSRF-Token': csrf } },
        body: { current_password: password },
      });
      if (error)
        throw failure(
          error,
          'Hesap silinemedi. Bağlantını kontrol edip yeniden dene.',
        );
    },
    onSuccess: () => leave(client),
  });
  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    el.showModal();
    return () => el.close();
  }, [open]);
  return (
    <section className="surface profile-section delete-account">
      <div className="profile-row">
        <div>
          <h2>{t('Hesabımı sil')}</h2>
          <p>
            {t(
              'Hesabın, favorilerin ve görüntüleme kayıtların kalıcı olarak silinir. Bu işlem geri alınamaz.',
            )}
          </p>
        </div>
        <button
          className="btn btn-secondary delete-account-open"
          onClick={() => {
            setPassword('');
            remove.reset();
            setOpen(true);
          }}
        >
          {t('Hesabımı sil')}
        </button>
      </div>
      {open && (
        <dialog
          ref={ref}
          className="account-dialog"
          aria-labelledby="delete-account-title"
          onCancel={(e) => {
            e.preventDefault();
            if (!remove.isPending) setOpen(false);
          }}
        >
          <h2 id="delete-account-title">
            {t('Hesabını silmek istediğine emin misin?')}
          </h2>
          <p>
            {t(
              'Hesabın, favorilerin ve görüntüleme kayıtların kalıcı olarak silinir. Bu işlem geri alınamaz.',
            )}{' '}
            {t('Daha sonra aynı okul e-postasıyla yeniden kayıt olabilirsin.')}
          </p>
          {remove.isError && (
            <p className="form-error" role="alert">
              {remove.error.message}
            </p>
          )}
          <form
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              remove.mutate();
            }}
          >
            <fieldset disabled={remove.isPending}>
              <label className="field">
                {t('Onaylamak için parolanı yaz')}
                <input
                  type="password"
                  name="current_password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <div className="account-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setOpen(false)}
                >
                  {t('Vazgeç')}
                </button>
                <button type="submit" className="btn btn-primary">
                  {remove.isPending
                    ? t('Siliniyor…')
                    : t('Hesabımı kalıcı olarak sil')}
                </button>
              </div>
            </fieldset>
          </form>
        </dialog>
      )}
    </section>
  );
}
