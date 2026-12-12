import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { formatTime } from '@lutong-bahay/shared/restaurant';
import {
  addDays,
  formatCode,
  formatDateLong,
  hasStarted,
  isRealDate,
  restaurantNow,
  STATUS_LABELS,
  TRANSITIONS,
  transitionProblem,
  type Status,
} from '@lutong-bahay/shared/reservation';
import { api, type ApiError } from '../lib/api';
import { useReservations, type AdminReservation, type HistoryEntry } from './useReservations';
import { usePageTitle } from '../ui/usePageTitle';
import { cx } from '../ui/cx';
import styles from './admin.module.css';

/** Button text for each status change, and whether to ask "are you sure?" first. */
const ACTIONS: Record<Status, { label: string; confirm?: string }> = {
  pending: { label: 'Pending' },
  confirmed: { label: 'Confirm' },
  declined: { label: 'Decline', confirm: 'Decline this booking?' },
  cancelled: { label: 'Cancel booking', confirm: 'Cancel this booking?' },
  completed: { label: 'Mark completed' },
  no_show: { label: 'No-show', confirm: 'Mark this guest as a no-show?' },
};

const stamp = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' });

export function ReservationsPage() {
  usePageTitle('Reservations');
  const [params, setParams] = useSearchParams();
  const today = restaurantNow().date;
  const rawDate = params.get('date');
  const date = rawDate && isRealDate(rawDate) ? rawDate : null;
  const view = date ? 'day' : 'pending';
  const { data, error, reload } = useReservations(date ? `?date=${date}` : '');

  const showDay = (d: string) => setParams({ date: d });
  // On the Pending tab, bookings whose time has passed without an answer are shown apart.
  const all = data?.reservations ?? [];
  const expired = view === 'pending' ? all.filter((r) => hasStarted(r.date, r.time)) : [];
  const upcoming = view === 'pending' ? all.filter((r) => !hasStarted(r.date, r.time)) : all;

  return (
    <section>
      <h1 className={styles.title}>Reservations</h1>

      <div className={styles.tabs} role="group" aria-label="Reservation views">
        <button type="button" aria-pressed={view === 'pending'} onClick={() => setParams({})}>
          Pending{data && data.counts.pending > 0 ? ` (${data.counts.pending})` : ''}
        </button>
        <button type="button" aria-pressed={view === 'day'} onClick={() => showDay(date ?? today)}>
          By day
        </button>
      </div>

      {view === 'day' && date && (
        <div className={styles.dayPicker}>
          <button type="button" className={styles.secondary} onClick={() => showDay(addDays(date, -1))} aria-label="Previous day">
            ←
          </button>
          <input type="date" value={date} onChange={(e) => e.target.value && showDay(e.target.value)} aria-label="Date" />
          <button type="button" className={styles.secondary} onClick={() => showDay(addDays(date, 1))} aria-label="Next day">
            →
          </button>
          {date !== today && (
            <button type="button" className={styles.linkButton} onClick={() => showDay(today)}>
              Today
            </button>
          )}
          <strong>{formatDateLong(date)}</strong>
        </div>
      )}

      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p>Loading…</p>}

      {data && view === 'day' && <SlotSummary reservations={data.reservations} />}

      {data && data.reservations.length === 0 && (
        <div className={styles.card}>
          <p>{view === 'pending' ? 'Nothing waiting for confirmation. 🎉' : 'No bookings on this day.'}</p>
        </div>
      )}

      {data && view === 'pending' && expired.length > 0 && (
        <>
          <h2 className={styles.sectionHead}>Date passed, never answered ({expired.length})</h2>
          <p className={styles.muted}>Decline or cancel these so they leave this list.</p>
          <ul className={styles.resList}>
            {expired.map((r) => (
              <ReservationCard key={r.id} r={r} showDate onChanged={reload} />
            ))}
          </ul>
          {upcoming.length > 0 && <h2 className={styles.sectionHead}>Upcoming</h2>}
        </>
      )}

      {data && (
        <ul className={styles.resList}>
          {upcoming.map((r) => (
            <ReservationCard key={r.id} r={r} showDate={view === 'pending'} onChanged={reload} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** Guests per time slot for the day (pending + confirmed), so you can see busy times before confirming. */
function SlotSummary({ reservations }: { reservations: AdminReservation[] }) {
  const active = reservations.filter((r) => r.status === 'pending' || r.status === 'confirmed');
  if (!active.length) return null;
  const bySlot = new Map<string, { confirmed: number; pending: number }>();
  for (const r of active) {
    const slot = bySlot.get(r.time) ?? { confirmed: 0, pending: 0 };
    slot[r.status === 'confirmed' ? 'confirmed' : 'pending'] += r.guests;
    bySlot.set(r.time, slot);
  }
  const total = active.reduce((n, r) => n + r.guests, 0);
  return (
    <div className={styles.card}>
      <h2>
        {active.length} {active.length === 1 ? 'booking' : 'bookings'}, {total} guests
      </h2>
      <ul className={styles.slots}>
        {[...bySlot].map(([time, s]) => (
          <li key={time}>
            <strong>{formatTime(time)}</strong>
            <span>
              {s.confirmed} confirmed{s.pending ? `, ${s.pending} pending` : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReservationCard({ r, showDate, onChanged }: { r: AdminReservation; showDate: boolean; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState(r.adminNote ?? '');
  const [noteSaved, setNoteSaved] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[] | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // Keep the note box in sync when a refresh brings a newer note (unless it's being edited).
  const [lastNote, setLastNote] = useState(r.adminNote);
  if (r.adminNote !== lastNote) {
    setLastNote(r.adminNote);
    setNote(r.adminNote ?? '');
  }

  // Only the changes allowed now (e.g. "No-show" appears once the booking time has come).
  const actions = TRANSITIONS[r.status].filter((to) => !transitionProblem(r, to));

  const changeStatus = async (to: Status) => {
    const { confirm } = ACTIONS[to];
    if (confirm && !window.confirm(`${confirm}\n\n${r.name}, ${formatDateLong(r.date)} at ${formatTime(r.time)}`)) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/admin/reservations/${r.id}/status`, { method: 'POST', body: { status: to, expected: r.status } });
      setHistory(null);
      setShowHistory(false);
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  const saveNote = async () => {
    setBusy(true);
    setError(null);
    try {
      await api(`/admin/reservations/${r.id}/note`, { method: 'POST', body: { note } });
      setNoteSaved(true);
      onChanged();
    } catch (err) {
      setError((err as ApiError).message);
    } finally {
      setBusy(false);
    }
  };

  const toggleHistory = async () => {
    const next = !showHistory;
    setShowHistory(next);
    if (next && !history) {
      try {
        setHistory((await api<{ history: HistoryEntry[] }>(`/admin/reservations/${r.id}`)).history);
      } catch (err) {
        setError((err as ApiError).message);
      }
    }
  };

  return (
    <li className={cx(styles.card, styles.resCard)}>
      <div className={styles.resHead}>
        <div>
          <p className={styles.resWhen}>
            {formatTime(r.time)}
            {showDate && <span> · {formatDateLong(r.date)}</span>}
          </p>
          <h2>
            {r.name} <span className={styles.muted}>· {r.guests} {r.guests === 1 ? 'guest' : 'guests'}</span>
          </h2>
        </div>
        <span className={cx(styles.badge, styles[`st_${r.status}`])}>{STATUS_LABELS[r.status]}</span>
      </div>

      <dl className={styles.details}>
        <dt>Phone</dt>
        <dd>
          <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}>{r.phone}</a>
        </dd>
        {r.email && (
          <>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${r.email}`}>{r.email}</a>
            </dd>
          </>
        )}
        {r.occasion && (
          <>
            <dt>Occasion</dt>
            <dd>{r.occasion}</dd>
          </>
        )}
        {r.notes && (
          <>
            <dt>Guest notes</dt>
            <dd className={styles.preWrap}>{r.notes}</dd>
          </>
        )}
        <dt>Reference</dt>
        <dd>
          <Link to={`/reservation/${r.code}`} target="_blank" rel="noopener">
            {formatCode(r.code)}
          </Link>{' '}
          <span className={styles.muted}>· requested {stamp.format(new Date(r.createdAt))}</span>
        </dd>
      </dl>

      {actions.length > 0 && (
        <div className={styles.rowActions}>
          {actions.map((to) => (
            <button
              key={to}
              type="button"
              className={to === 'confirmed' || to === 'completed' ? styles.primary : styles.secondary}
              disabled={busy}
              onClick={() => changeStatus(to)}
            >
              {ACTIONS[to].label}
            </button>
          ))}
        </div>
      )}

      <div className={styles.noteBox}>
        <label htmlFor={`note-${r.id}`}>Internal note (staff only)</label>
        <textarea
          id={`note-${r.id}`}
          value={note}
          maxLength={1000}
          rows={2}
          onChange={(e) => {
            setNote(e.target.value);
            setNoteSaved(false);
          }}
        />
        {note !== (r.adminNote ?? '') && (
          <div>
            <button type="button" className={styles.secondary} disabled={busy} onClick={saveNote}>
              Save note
            </button>
          </div>
        )}
        {noteSaved && note === (r.adminNote ?? '') && <span className={styles.hint}>Saved.</span>}
      </div>

      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}

      <button type="button" className={styles.linkButton} onClick={toggleHistory} aria-expanded={showHistory}>
        {showHistory ? 'Hide history' : 'Show history'}
      </button>
      {showHistory && (
        <ol className={styles.history}>
          {!history && <li>Loading…</li>}
          {history?.map((h, i) => (
            <li key={i}>
              <strong>{i === 0 ? 'Requested' : STATUS_LABELS[h.status]}</strong> by {h.actorName ?? 'the guest'},{' '}
              {stamp.format(new Date(h.createdAt))}
              {h.note && <span className={styles.muted}> · “{h.note}”</span>}
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}
