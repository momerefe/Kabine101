import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '../api/client';
import { newRecordId } from '../api/record-id';
import type { components } from '../api/schema.gen';
import { Symbol } from '../Symbol';
import { t, locale } from '../i18n';

type CalendarEvent = components['schemas']['CalendarEvent'];
type Milestone = components['schemas']['CalendarMilestone'];
type EventKind = components['schemas']['CalendarEventKind'];
type EventWrite = components['schemas']['CalendarEventWrite'];
type Business = components['schemas']['Business'];

export const eventKinds: Record<EventKind, string> = {
  meeting: 'Görüşme',
  agreement_start: 'Anlaşma başlangıcı',
  agreement_end: 'Anlaşma bitişi',
  other: 'Diğer',
};
const milestoneKinds: Record<Milestone['kind'], string> = {
  benefit_start: 'Avantaj başlıyor',
  benefit_end: 'Avantaj bitiyor',
  business_contact: 'Son görüşme (işletme kaydı)',
};
// Monday-first weekday abbreviations; translated where rendered.
const weekdays = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
// Built per call so the formatter follows the current language.
function monthName() {
  return new Intl.DateTimeFormat(locale(), {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
function longDay() {
  return new Intl.DateTimeFormat(locale(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// Calendar days are plain YYYY-MM-DD values in Istanbul; UTC arithmetic avoids DST drift.
function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}
function parse(day: string) {
  return new Date(`${day}T00:00:00Z`);
}
function addDays(day: string, n: number) {
  const d = parse(day);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
}
function istanbulToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
  }).format(new Date());
}
function monthGrid(month: string) {
  const first = parse(`${month}-01`);
  const offset = (first.getUTCDay() + 6) % 7;
  const start = addDays(`${month}-01`, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
function shiftMonth(month: string, n: number) {
  const d = parse(`${month}-01`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return iso(d).slice(0, 7);
}
function data<T>(result: { data?: T; error?: unknown; response: Response }): T {
  if (result.error || !result.data) {
    throw new Error(
      result.response.status === 409
        ? t(
            'Etkinlik başka bir işlemle değişti veya silindi. Takvimi yenileyip yeniden dene.',
          )
        : result.error &&
            typeof result.error === 'object' &&
            'message' in result.error
          ? t(String(result.error.message))
          : t(
              'İşlem tamamlanamadı. Oturumunu ve bağlantını kontrol edip yeniden dene.',
            ),
    );
  }
  return result.data;
}

type Entry =
  | { type: 'event'; day: string; event: CalendarEvent }
  | { type: 'milestone'; day: string; milestone: Milestone };

function entryKey(e: Entry) {
  return e.type === 'event'
    ? `e:${e.event.id}`
    : `m:${e.milestone.kind}:${e.milestone.record_id}`;
}
function entryClass(e: Entry) {
  return e.type === 'event'
    ? `kind-${e.event.kind}`
    : `kind-${e.milestone.kind}`;
}
function entryTitle(e: Entry) {
  return e.type === 'event' ? e.event.title : e.milestone.title;
}
function timeRange(e: CalendarEvent) {
  if (!e.start_time) return t('Tüm gün');
  return e.end_time ? `${e.start_time}–${e.end_time}` : e.start_time;
}
function milestoneLink(m: Milestone) {
  return m.kind === 'business_contact'
    ? `#admin/partners?q=${encodeURIComponent(m.title)}`
    : `#admin/benefits?q=${encodeURIComponent(m.title)}`;
}

// Months already visited or prefetched stay fresh briefly, so switching is instant.
function calendarQuery(accountId: string, month: string) {
  const days = monthGrid(month);
  const from = days[0];
  const until = days[days.length - 1];
  return {
    queryKey: ['management-calendar', accountId, from, until],
    staleTime: 60_000,
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      data(
        await api.GET('/api/admin/calendar', {
          signal,
          params: { query: { from, until } },
        }),
      ),
  };
}

export function Calendar({
  accountId,
  csrf,
}: {
  accountId: string;
  csrf: string;
}) {
  const today = istanbulToday();
  const [month, setMonthState] = useState(today.slice(0, 7));
  // The grid slides in from the side of the month being opened.
  const [direction, setDirection] = useState<'next' | 'prev' | ''>('');
  function setMonth(next: string) {
    if (next === month) return;
    setDirection(next > month ? 'next' : 'prev');
    setMonthState(next);
  }
  const [selected, setSelected] = useState(today);
  const [showAuto, setShowAuto] = useState(true);
  const [editing, setEditing] = useState<(EventWrite & { id: string }) | null>(
    null,
  );
  const [notice, setNotice] = useState('');
  const client = useQueryClient();
  const days = useMemo(() => monthGrid(month), [month]);
  // The previous month stays on screen until the new one arrives; no empty flash.
  const calendar = useQuery({
    ...calendarQuery(accountId, month),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  });
  const loading = calendar.isPending || calendar.isPlaceholderData;
  useEffect(() => {
    for (const n of [-1, 1, -2, 2])
      void client.prefetchQuery(calendarQuery(accountId, shiftMonth(month, n)));
  }, [client, accountId, month]);
  const byDay = useMemo(() => {
    const map = new Map<string, Entry[]>();
    const push = (entry: Entry) => {
      const list = map.get(entry.day) ?? [];
      list.push(entry);
      map.set(entry.day, list);
    };
    for (const event of calendar.data?.events ?? [])
      push({ type: 'event', day: event.event_date, event });
    if (showAuto)
      for (const milestone of calendar.data?.milestones ?? [])
        push({ type: 'milestone', day: milestone.milestone_date, milestone });
    return map;
  }, [calendar.data, showAuto]);
  const selectedEntries = byDay.get(selected) ?? [];
  const upcoming = useMemo(
    () =>
      (calendar.data?.events ?? [])
        .filter((e) => e.event_date >= today)
        .slice(0, 6),
    [calendar.data, today],
  );

  function go(n: number) {
    const next = shiftMonth(month, n);
    setMonth(next);
    setSelected(today.startsWith(next) ? today : `${next}-01`);
  }
  function openNew(day: string) {
    setNotice('');
    setEditing({
      id: newRecordId(),
      revision: 0,
      kind: 'meeting',
      title: '',
      event_date: day,
      start_time: '',
      end_time: '',
      business_id: '',
      location: '',
      notes: '',
    });
  }
  function openExisting(e: CalendarEvent) {
    setNotice('');
    setEditing({
      id: e.id,
      revision: e.revision,
      kind: e.kind,
      title: e.title,
      event_date: e.event_date,
      start_time: e.start_time,
      end_time: e.end_time,
      business_id: e.business_id,
      location: e.location,
      notes: e.notes,
    });
  }

  return (
    <section className="admin-calendar">
      <p className="calendar-intro">
        {t(
          'Görüşmeleri, anlaşma başlangıç ve bitiş tarihlerini buraya ekle. Avantajların geçerlilik tarihleri ve işletme kayıtlarındaki son görüşme tarihleri takvimde otomatik görünür. Saatler İstanbul saatidir.',
        )}
      </p>
      {notice && (
        <div className="auth-notice" role="status">
          {notice}
        </div>
      )}
      <div className="calendar-toolbar">
        <div className="calendar-month-nav">
          <button
            className="btn btn-secondary calendar-icon-btn"
            aria-label={t('Önceki ay')}
            onClick={() => go(-1)}
          >
            <Symbol name="left" />
          </button>
          <h2 aria-live="polite">
            <span key={month} className={`calendar-slide ${direction}`}>
              {monthName().format(parse(`${month}-01`))}
            </span>
          </h2>
          <button
            className="btn btn-secondary calendar-icon-btn"
            aria-label={t('Sonraki ay')}
            onClick={() => go(1)}
          >
            <Symbol name="right" />
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setMonth(today.slice(0, 7));
              setSelected(today);
            }}
          >
            {t('Bugün')}
          </button>
        </div>
        <div className="calendar-actions">
          <label className="calendar-toggle">
            <input
              type="checkbox"
              checked={showAuto}
              onChange={(e) => setShowAuto(e.target.checked)}
            />
            {t('Otomatik tarihleri göster')}
          </label>
          <button className="btn btn-primary" onClick={() => openNew(selected)}>
            {t('+ Etkinlik ekle')}
          </button>
        </div>
      </div>
      <ul className="calendar-legend" aria-label={t('Renk açıklamaları')}>
        {Object.entries(eventKinds).map(([kind, label]) => (
          <li key={kind} className={`kind-${kind}`}>
            {t(label)}
          </li>
        ))}
        {showAuto &&
          Object.entries(milestoneKinds).map(([kind, label]) => (
            <li key={kind} className={`kind-${kind} is-auto`}>
              {t(label)}
            </li>
          ))}
      </ul>
      {calendar.isError && (
        <div className="form-error" role="alert">
          <p>{calendar.error.message}</p>
          <button
            className="btn btn-secondary"
            onClick={() => calendar.refetch()}
          >
            {t('Yeniden dene')}
          </button>
        </div>
      )}
      {calendar.data?.truncated && (
        <div className="form-error" role="status">
          {t(
            'Bu dönemde çok fazla kayıt var; yalnızca ilk 1000 kayıt gösteriliyor.',
          )}
        </div>
      )}
      <div className="calendar-layout">
        <div
          className="calendar-grid surface"
          role="grid"
          aria-busy={loading}
          aria-label={t('Aylık takvim')}
        >
          <div className="calendar-weekdays" role="row">
            {weekdays.map((d) => (
              <span key={d} role="columnheader">
                {t(d)}
              </span>
            ))}
          </div>
          <div
            key={month}
            className={`calendar-days calendar-slide ${direction}`}
          >
            {days.map((day) => {
              const entries = byDay.get(day) ?? [];
              const outside = !day.startsWith(month);
              return (
                <button
                  key={day}
                  type="button"
                  role="gridcell"
                  className={[
                    'calendar-day',
                    outside && 'is-outside',
                    day === today && 'is-today',
                    day === selected && 'is-selected',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-selected={day === selected}
                  aria-label={
                    entries.length
                      ? t('{date}, {count} kayıt', {
                          date: longDay().format(parse(day)),
                          count: entries.length,
                        })
                      : t('{date}, kayıt yok', {
                          date: longDay().format(parse(day)),
                        })
                  }
                  onClick={() => setSelected(day)}
                  onDoubleClick={() => openNew(day)}
                >
                  <span className="calendar-day-number">
                    {Number(day.slice(8))}
                  </span>
                  <span className="calendar-day-entries" aria-hidden="true">
                    {entries.slice(0, 3).map((e) => (
                      <span
                        key={entryKey(e)}
                        className={`calendar-pill ${entryClass(e)}`}
                      >
                        {e.type === 'event' && e.event.start_time && (
                          <b>{e.event.start_time}</b>
                        )}
                        {entryTitle(e)}
                      </span>
                    ))}
                    {entries.length > 3 && (
                      <span className="calendar-more">
                        {t('+{count} daha', { count: entries.length - 3 })}
                      </span>
                    )}
                  </span>
                  {entries.length > 0 && (
                    <span className="calendar-dots" aria-hidden="true">
                      {entries.slice(0, 4).map((e) => (
                        <i key={entryKey(e)} className={entryClass(e)} />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <aside className="calendar-side">
          <section className="surface calendar-day-panel" aria-live="polite">
            <div className="calendar-day-heading">
              <h3>{longDay().format(parse(selected))}</h3>
              <button
                className="btn btn-secondary"
                onClick={() => openNew(selected)}
              >
                {t('+ Bu güne ekle')}
              </button>
            </div>
            {loading && selectedEntries.length === 0 ? (
              <p className="calendar-empty">{t('Takvim yükleniyor…')}</p>
            ) : selectedEntries.length === 0 ? (
              <p className="calendar-empty">{t('Bu gün için kayıt yok.')}</p>
            ) : (
              <ul className="calendar-entry-list">
                {selectedEntries.map((e) =>
                  e.type === 'event' ? (
                    <li key={entryKey(e)} className={entryClass(e)}>
                      <button
                        type="button"
                        className="calendar-entry"
                        onClick={() => openExisting(e.event)}
                      >
                        <span className="calendar-entry-kind">
                          {t(eventKinds[e.event.kind])} · {timeRange(e.event)}
                        </span>
                        <strong>{e.event.title}</strong>
                        {e.event.business_name && (
                          <span>
                            {t('İşletme: {name}', {
                              name: e.event.business_name,
                            })}
                          </span>
                        )}
                        {e.event.location && (
                          <span>
                            {t('Yer: {location}', {
                              location: e.event.location,
                            })}
                          </span>
                        )}
                        {e.event.notes && (
                          <span className="calendar-entry-notes">
                            {e.event.notes}
                          </span>
                        )}
                        <span className="calendar-entry-action">
                          {t('Düzenle')}
                        </span>
                      </button>
                    </li>
                  ) : (
                    <li
                      key={entryKey(e)}
                      className={`${entryClass(e)} is-auto`}
                    >
                      <a
                        className="calendar-entry"
                        href={milestoneLink(e.milestone)}
                      >
                        <span className="calendar-entry-kind">
                          {t(milestoneKinds[e.milestone.kind])} ·{' '}
                          {t('otomatik')}
                        </span>
                        <strong>{e.milestone.title}</strong>
                        {e.milestone.kind !== 'business_contact' && (
                          <span>
                            {t('İşletme: {name}', {
                              name: e.milestone.business_name,
                            })}
                          </span>
                        )}
                        <span className="calendar-entry-action">
                          {t('Kaydı aç')} <Symbol name="right" />
                        </span>
                      </a>
                    </li>
                  ),
                )}
              </ul>
            )}
          </section>
          <section className="surface calendar-upcoming">
            <h3>{t('Yaklaşan etkinlikler')}</h3>
            {upcoming.length === 0 ? (
              <p className="calendar-empty">
                {t('Bu ay görünümünde yaklaşan etkinlik yok.')}
              </p>
            ) : (
              <ul>
                {upcoming.map((e) => (
                  <li key={e.id} className={`kind-${e.kind}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(e.event_date);
                        openExisting(e);
                      }}
                    >
                      <span>
                        {longDay().format(parse(e.event_date))} · {timeRange(e)}
                      </span>
                      <strong>{e.title}</strong>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
      {editing && (
        <EventDialog
          key={editing.id}
          initial={editing}
          accountId={accountId}
          csrf={csrf}
          onClose={() => setEditing(null)}
          onDone={(message, day) => {
            setEditing(null);
            setNotice(message);
            if (day) {
              setSelected(day);
              setMonth(day.slice(0, 7));
            }
          }}
        />
      )}
    </section>
  );
}

function EventDialog({
  initial,
  accountId,
  csrf,
  onClose,
  onDone,
}: {
  initial: EventWrite & { id: string };
  accountId: string;
  csrf: string;
  onClose: () => void;
  onDone: (message: string, day?: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const client = useQueryClient();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isNew = initial.revision === 0;
  const businesses = useQuery({
    queryKey: ['management-calendar-businesses', accountId],
    queryFn: async ({ signal }) =>
      data(
        await api.GET('/api/admin/businesses', {
          signal,
          params: { query: {} },
        }),
      ),
  });
  async function refresh() {
    await Promise.all([
      client.invalidateQueries({
        queryKey: ['management-calendar', accountId],
      }),
      client.invalidateQueries({ queryKey: ['management-audit', accountId] }),
    ]);
  }
  const save = useMutation({
    mutationFn: async () => {
      const { id, ...body } = form;
      return data(
        await api.PUT('/api/admin/calendar/events/{id}', {
          params: {
            path: { id },
            header: { Origin: location.origin, 'X-CSRF-Token': csrf },
          },
          body: {
            ...body,
            title: body.title.trim(),
            location: body.location.trim(),
            notes: body.notes.trim(),
          },
        }),
      );
    },
    onSuccess: async (result) => {
      await refresh();
      onDone(
        isNew ? t('Etkinlik takvime eklendi.') : t('Etkinlik güncellendi.'),
        result.event.event_date,
      );
    },
    onError: (e) => setError(e.message),
  });
  const remove = useMutation({
    mutationFn: async () =>
      data(
        await api.POST('/api/admin/calendar/events/{id}/delete', {
          params: {
            path: { id: form.id },
            header: { Origin: location.origin, 'X-CSRF-Token': csrf },
          },
          body: { revision: initial.revision },
        }),
      ),
    onSuccess: async () => {
      await refresh();
      onDone(t('Etkinlik silindi.'));
    },
    onError: (e) => setError(e.message),
  });
  const pending = save.isPending || remove.isPending;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const el = ref.current;
    el?.showModal();
    return () => {
      el?.close();
      previous?.focus();
    };
  }, []);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!form.title.trim()) return setError(t('Başlık boş olamaz.'));
    if (form.end_time && !form.start_time)
      return setError(t('Bitiş saati için önce başlangıç saatini gir.'));
    if (form.end_time && form.end_time < form.start_time)
      return setError(t('Bitiş saati başlangıç saatinden önce olamaz.'));
    save.mutate();
  }
  const set = <K extends keyof EventWrite>(key: K, value: EventWrite[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  return (
    <dialog
      ref={ref}
      className="account-dialog calendar-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) onClose();
      }}
    >
      <h2 id={titleId}>
        {isNew ? t('Etkinlik ekle') : t('Etkinliği düzenle')}
      </h2>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <form onSubmit={submit}>
        <fieldset disabled={pending}>
          <label className="field">
            {t('Tür')}
            <select
              value={form.kind}
              onChange={(e) => set('kind', e.target.value as EventKind)}
            >
              {Object.entries(eventKinds).map(([kind, label]) => (
                <option key={kind} value={kind}>
                  {t(label)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>
              {t('Başlık')}{' '}
              <span className="required-star" aria-hidden="true">
                *
              </span>
            </span>
            <input
              required
              maxLength={160}
              value={form.title}
              placeholder={t('Örn. Kafe X ile sözleşme görüşmesi')}
              onChange={(e) => set('title', e.target.value)}
            />
          </label>
          <div className="calendar-form-row">
            <label className="field">
              {t('Tarih')}
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) => set('event_date', e.target.value)}
              />
            </label>
            <label className="field">
              {t('Başlangıç saati')}
              <input
                type="time"
                value={form.start_time}
                onChange={(e) => set('start_time', e.target.value)}
              />
            </label>
            <label className="field">
              {t('Bitiş saati')}
              <input
                type="time"
                value={form.end_time}
                disabled={!form.start_time}
                onChange={(e) => set('end_time', e.target.value)}
              />
            </label>
          </div>
          <p className="calendar-help">
            {t('Saat boş bırakılırsa tüm gün sayılır.')}
          </p>
          <label className="field">
            {t('İlgili işletme')}
            <select
              value={form.business_id}
              onChange={(e) => set('business_id', e.target.value)}
            >
              <option value="">{t('İşletme seçilmedi')}</option>
              {(businesses.data?.businesses ?? []).map((b: Business) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('Yer')}
            <input
              maxLength={200}
              value={form.location}
              placeholder={t('Örn. Okul toplantı odası veya çevrim içi')}
              onChange={(e) => set('location', e.target.value)}
            />
          </label>
          <label className="field">
            {t('Notlar')}
            <textarea
              maxLength={2000}
              rows={4}
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
            />
          </label>
        </fieldset>
        {confirmDelete ? (
          <div className="calendar-delete-confirm" role="alert">
            <p>{t('Bu etkinlik kalıcı olarak silinecek. Emin misin?')}</p>
            <div className="account-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={pending}
                onClick={() => setConfirmDelete(false)}
              >
                {t('Vazgeç')}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={pending}
                onClick={() => remove.mutate()}
              >
                {remove.isPending ? t('Siliniyor…') : t('Evet, sil')}
              </button>
            </div>
          </div>
        ) : (
          <div className="account-actions calendar-dialog-actions">
            {!isNew && (
              <button
                type="button"
                className="btn btn-secondary calendar-delete"
                disabled={pending}
                onClick={() => setConfirmDelete(true)}
              >
                {t('Sil')}
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              disabled={pending}
              onClick={onClose}
            >
              {t('Vazgeç')}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={pending}
            >
              {save.isPending ? t('Kaydediliyor…') : t('Kaydet')}
            </button>
          </div>
        )}
      </form>
    </dialog>
  );
}
