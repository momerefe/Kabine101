import { Symbol } from '../Symbol';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { components } from '../api/schema.gen';
import '../overview.css';
import { auditActionLabels } from './AdminTools';
import { t, locale } from '../i18n';

type OverviewData = components['schemas']['OverviewResponse'];
class OverviewAccessError extends Error {}
const number = (value: number) => value.toLocaleString(locale());
function timestamp(value: string, dateOnly = false) {
  return new Intl.DateTimeFormat(locale(), {
    dateStyle: 'medium',
    ...(!dateOnly ? { timeStyle: 'short' as const } : {}),
    timeZone: 'Europe/Istanbul',
  }).format(new Date(dateOnly ? `${value}T12:00:00+03:00` : value));
}
const actionLabels = auditActionLabels;

export function Overview({ accountId }: { accountId: string }) {
  const client = useQueryClient();
  const [blockedSnapshot, setBlockedSnapshot] = useState<{
    accountId: string;
    updatedAt: number;
  } | null>(null);
  const overview = useQuery<OverviewData>({
    queryKey: ['management-overview', accountId],
    queryFn: async ({ signal }) => {
      const { data, error, response } = await api.GET('/api/admin/overview', {
        signal,
      });
      if (response.status === 401 || response.status === 403)
        throw new OverviewAccessError(
          t('Yönetici erişimin doğrulanamadı. Oturumunu kontrol et.'),
        );
      if (error || !data)
        throw new Error(
          t('Genel bakış alınamadı. Bağlantını kontrol edip yeniden dene.'),
        );
      return data;
    },
    staleTime: 30_000,
    refetchInterval: (query) =>
      query.state.error instanceof OverviewAccessError ||
      (blockedSnapshot?.accountId === accountId &&
        query.state.dataUpdatedAt <= blockedSnapshot.updatedAt)
        ? false
        : 60_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
  const permissionError = overview.error instanceof OverviewAccessError;
  const accessDenied =
    permissionError ||
    (blockedSnapshot?.accountId === accountId &&
      overview.dataUpdatedAt <= blockedSnapshot.updatedAt);
  useEffect(() => {
    if (permissionError) {
      setBlockedSnapshot({ accountId, updatedAt: overview.dataUpdatedAt });
      void client.invalidateQueries({ queryKey: ['session'] });
    }
  }, [permissionError, accountId, overview.dataUpdatedAt, client]);
  const data = accessDenied ? undefined : overview.data;
  return (
    <div className="overview">
      <div className="overview-intro">
        <div>
          <p>
            {t(
              'İş ortaklıkları, avantajlar ve öğrenci başvuruları tek bakışta.',
            )}
          </p>
          {data && (
            <p className="overview-updated">
              {t('Son güncelleme:')}{' '}
              <time dateTime={data.generated_at}>
                {timestamp(data.generated_at)}
              </time>{' '}
              · {t('İstanbul')}
            </p>
          )}
        </div>
        <button
          className="btn btn-secondary"
          disabled={overview.isFetching}
          onClick={() => void overview.refetch()}
        >
          {overview.isFetching ? (
            t('Yenileniyor…')
          ) : (
            <>
              <Symbol name="refresh" /> {t('Verileri yenile')}
            </>
          )}
        </button>
      </div>
      {overview.isError && (
        <div className="overview-warning" role="alert">
          {accessDenied
            ? t(
                'Yönetici erişimin doğrulanamadı. Oturumunu kontrol edip yeniden dene.',
              )
            : data
              ? t('Veriler yenilenemedi. Son alınan bilgiler gösteriliyor.')
              : t(
                  'Genel bakış alınamadı. Bağlantını kontrol edip yeniden dene.',
                )}
          {!data && (
            <button
              className="text-link"
              onClick={() => void overview.refetch()}
            >
              {t('Yeniden dene')} <Symbol name="right" />
            </button>
          )}
        </div>
      )}
      {!data && overview.isPending && (
        <div className="overview-loading surface" role="status">
          <span className="overview-loading-mark" aria-hidden="true">
            <Symbol name="grid" />
          </span>
          <h2>{t('Genel bakış hazırlanıyor')}</h2>
          <p>{t('Güncel kayıtlar yükleniyor…')}</p>
        </div>
      )}
      {data && <OverviewContent data={data} />}
    </div>
  );
}

function OverviewContent({ data: d }: { data: OverviewData }) {
  const metrics = [
    {
      label: t('Toplam işletme'),
      value: d.businesses.total,
      caption: t('{count} aktif iş ortaklığı', {
        count: number(d.businesses.active),
      }),
      href: '#admin/businesses',
      icon: <Symbol name="document" />,
    },
    {
      label: t('Aktif avantaj'),
      value: d.benefits.active,
      caption: t('{count} avantaj kaydı içinde', {
        count: number(d.benefits.total),
      }),
      href: '#admin/benefits?status=active',
      icon: <Symbol name="tag" />,
    },
    {
      label: t('Aktif öğrenci'),
      value: d.students.active,
      caption: t('{count} öğrenci hesabı içinde', {
        count: number(d.students.total),
      }),
      href: '#admin/students',
      icon: <Symbol name="user" />,
    },
    {
      label: t('Onay bekleyen başvuru'),
      value: d.students.pending_review,
      caption: t('{count} başvurunun e-postası doğrulandı', {
        count: number(d.students.review_ready),
      }),
      href: '#admin/students',
      icon: <Symbol name="check" />,
    },
  ];
  const statuses = [
    [t('Aktif'), d.benefits.active, 'active'],
    [t('Yakında başlayacak'), d.benefits.scheduled, 'scheduled'],
    [t('Taslak'), d.benefits.draft, 'draft'],
    [t('Süresi dolmuş'), d.benefits.expired, 'expired'],
    [t('Askıda'), d.benefits.suspended, 'suspended'],
  ] as const;
  return (
    <>
      <div className="overview-metrics">
        {metrics.map((m) => (
          <a className="overview-metric surface" href={m.href} key={m.label}>
            <span className="overview-metric-top">
              {m.label}
              <span className="overview-metric-icon" aria-hidden="true">
                {m.icon}
              </span>
            </span>
            <strong>{number(m.value)}</strong>
            <span className="overview-metric-caption">{m.caption}</span>
            <span className="overview-metric-arrow" aria-hidden="true">
              <Symbol name="external" />
            </span>
          </a>
        ))}
      </div>
      <div className="overview-columns">
        <section className="overview-panel surface">
          <div className="overview-panel-heading">
            <div>
              <p className="overview-eyebrow">{t('SIRADAKİ ADIMLAR')}</p>
              <h2>{t('İlgi bekleyenler')}</h2>
            </div>
            <span className="overview-panel-symbol" aria-hidden="true">
              <Symbol name="external" />
            </span>
          </div>
          <a className="overview-action" href="#admin/students">
            <span className="overview-action-icon" aria-hidden="true">
              <Symbol name="check" />
            </span>
            <span>
              <strong>{t('Öğrenci başvurularını incele')}</strong>
              <small>
                {t('{count} başvurunun e-postası doğrulandı.', {
                  count: number(d.students.review_ready),
                })}
              </small>
            </span>
            <b>{number(d.students.pending_review)}</b>
            <span aria-hidden="true">
              <Symbol name="right" />
            </span>
          </a>
          <a className="overview-action" href="#admin/benefits?status=draft">
            <span className="overview-action-icon" aria-hidden="true">
              <Symbol name="tag" />
            </span>
            <span>
              <strong>{t('Avantaj taslaklarını tamamla')}</strong>
              <small>{t('Koşulları gözden geçir, yayına hazırla.')}</small>
            </span>
            <b>{number(d.benefits.draft)}</b>
            <span aria-hidden="true">
              <Symbol name="right" />
            </span>
          </a>
          <a
            className="overview-action"
            href="#admin/overview"
            onClick={(event) => {
              event.preventDefault();
              document
                .getElementById('overview-expiring')
                ?.scrollIntoView({ behavior: 'instant', block: 'start' });
              document.getElementById('overview-expiring')?.focus();
            }}
          >
            <span className="overview-action-icon" aria-hidden="true">
              <Symbol name="clock" />
            </span>
            <span>
              <strong>{t('Yaklaşan bitişleri kontrol et')}</strong>
              <small>
                {t('Bugün dahil 7 gün içinde bitecek aktif avantajlar.')}
              </small>
            </span>
            <b>{number(d.benefits.ending_soon)}</b>
            <span aria-hidden="true">
              <Symbol name="down" />
            </span>
          </a>
          <p className="overview-footnote">
            {t(
              '{count} öğrenci hesabında e-posta doğrulaması bekleniyor. Bu hesaplar onay bekleyen başvurularla örtüşebilir.',
              { count: number(d.students.pending_email) },
            )}
          </p>
        </section>
        <section className="overview-panel surface">
          <div className="overview-panel-heading">
            <div>
              <p className="overview-eyebrow">{t('AVANTAJLAR')}</p>
              <h2>{t('Durum dağılımı')}</h2>
            </div>
            <a className="text-link" href="#admin/benefits">
              {t('Tümü')} <Symbol name="right" />
            </a>
          </div>
          {d.benefits.total === 0 ? (
            <p className="overview-empty">
              {t('Henüz avantaj kaydı yok. İlk avantajını ekleyerek başla.')}
            </p>
          ) : (
            <div className="overview-bars">
              {statuses.map(([label, value, key]) => (
                <a
                  href={`#admin/benefits?status=${key}`}
                  className={`overview-bar-row overview-status-${key}`}
                  key={key}
                >
                  <span>
                    {label}
                    <b>{number(value)}</b>
                  </span>
                  <span className="overview-bar-track">
                    <span
                      style={{
                        width: `${d.benefits.total ? Math.min(100, (value / d.benefits.total) * 100) : 0}%`,
                      }}
                    />
                  </span>
                </a>
              ))}
            </div>
          )}
          <p className="overview-footnote">
            {t(
              '{count} yayımlanmış avantaj · Aktif, yakında başlayacak ve süresi dolmuş kayıtları kapsar.',
              { count: number(d.benefits.published) },
            )}
          </p>
        </section>
      </div>
      <section className="overview-partnership surface">
        <div>
          <p className="overview-eyebrow">{t('İŞ ORTAKLIKLARI')}</p>
          <h2>{t('Birlikte büyüyen ağ')}</h2>
        </div>
        <dl>
          <div>
            <dt>{t('Aktif')}</dt>
            <dd>{number(d.businesses.active)}</dd>
          </div>
          <div>
            <dt>{t('Görüşme sürecinde')}</dt>
            <dd>{number(d.businesses.in_progress)}</dd>
          </div>
          <div>
            <dt>{t('Sonlandırılmış')}</dt>
            <dd>{number(d.businesses.ended)}</dd>
          </div>
        </dl>
        <a className="text-link" href="#admin/partners">
          {t('İş ortaklıklarına git')} <Symbol name="right" />
        </a>
      </section>
      <div className="overview-columns overview-bottom">
        <section
          className="overview-panel surface"
          id="overview-expiring"
          tabIndex={-1}
        >
          <div className="overview-panel-heading">
            <div>
              <p className="overview-eyebrow">{t('ÖNÜMÜZDEKİ 7 GÜN')}</p>
              <h2>{t('Yakında sona erecekler')}</h2>
            </div>
            <span className="overview-count">
              {number(d.benefits.ending_soon)}
            </span>
          </div>
          {d.expiring_benefits.length ? (
            <ul className="overview-list">
              {d.expiring_benefits.map((b) => (
                <li key={b.id}>
                  <span className="overview-list-icon" aria-hidden="true">
                    <Symbol name="tag" />
                  </span>
                  <div>
                    <strong>{b.title}</strong>
                    <small>{b.business_name}</small>
                  </div>
                  <time dateTime={b.valid_until}>
                    {timestamp(b.valid_until, true)}
                  </time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="overview-empty">
              {t(
                'Önümüzdeki 7 gün içinde sona erecek aktif avantaj bulunmuyor.',
              )}
            </p>
          )}
          {d.benefits.ending_soon > d.expiring_benefits.length && (
            <p className="overview-footnote">
              {t('Bitiş tarihine göre ilk 5 kayıt gösteriliyor.')}
            </p>
          )}
          <a
            className="text-link overview-list-footer"
            href="#admin/benefits?status=active"
          >
            {t('Aktif avantajları yönet')} <Symbol name="right" />
          </a>
        </section>
        <section className="overview-panel surface">
          <div className="overview-panel-heading">
            <div>
              <p className="overview-eyebrow">{t('SON HAREKETLER')}</p>
              <h2>{t('Yönetimden güncellemeler')}</h2>
            </div>
            <span className="overview-panel-symbol" aria-hidden="true">
              <Symbol name="menu" />
            </span>
          </div>
          {d.recent_activity.length ? (
            <ol className="overview-activity">
              {d.recent_activity.map((a) => (
                <li key={a.id}>
                  <span className="overview-activity-dot" aria-hidden="true" />
                  <div>
                    <strong>
                      {actionLabels[a.action]
                        ? t(actionLabels[a.action])
                        : t('Yönetim kaydı güncellendi')}
                    </strong>
                    <p>{a.entity_label || t('Kayıt artık mevcut değil')}</p>
                    <small>
                      {a.actor_name} ·{' '}
                      <time dateTime={a.created_at}>
                        {timestamp(a.created_at)}
                      </time>
                    </small>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="overview-empty">
              {t('Henüz yönetim hareketi yok. Yeni işlemler burada görünecek.')}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
