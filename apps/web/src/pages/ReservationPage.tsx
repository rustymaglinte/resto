import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { formatTime, restaurant, telHref } from '@lutong-bahay/shared/restaurant';
import { formatCode, formatDateLong, hasStarted, normalizeCode, STATUS_LABELS, type Status } from '@lutong-bahay/shared/reservation';
import { api, ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import menu from './Menu.module.css';
import styles from './ReservationPage.module.css';

interface PublicReservation {
  code: string;
  firstName: string;
  date: string;
  time: string;
  guests: number;
  status: Status;
}

const MESSAGES: Record<Status, string> = {
  pending: 'We have your request and will call or text you soon to confirm your table.',
  confirmed: 'Your table is confirmed. We look forward to seeing you!',
  declined: 'Sorry, we could not take this booking. Please call us and we will try to find another time.',
  cancelled: 'This reservation has been cancelled.',
  completed: 'Salamat for dining with us. We hope to see you again soon!',
  no_show: 'We missed you! If you would still like to visit, please make a new reservation.',
};

type State = { kind: 'loading' } | { kind: 'found'; reservation: PublicReservation } | { kind: 'error'; message: string };

/** /reservation/:code: the guest's view of their booking (English only, like the booking form). */
export function ReservationPage() {
  usePageTitle('Your reservation');
  const { code: param = '' } = useParams();
  const code = normalizeCode(param);
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const load = code
      ? api<{ reservation: PublicReservation }>(`/reservations/${code}`).then(
          ({ reservation }): State => ({ kind: 'found', reservation }),
          (err: ApiError): State => ({ kind: 'error', message: err.message }),
        )
      : Promise.resolve<State>({ kind: 'error', message: 'That does not look like a reservation code.' });
    load.then((next) => !cancelled && setState(next));
    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <div className={`container ${menu.page}`} lang="en">
      <meta name="robots" content="noindex" />
      <header className={menu.header}>
        <h1 className={`${menu.title} ${menu.scriptTitle}`}>Your reservation</h1>
      </header>

      {state.kind === 'loading' && <p className={styles.panel}>Looking up your reservation…</p>}

      {state.kind === 'found' && <Details r={state.reservation} />}

      {state.kind === 'error' && (
        <div className={styles.panel}>
          <p role="alert">{state.message}</p>
          <Lookup initial={param} />
        </div>
      )}
    </div>
  );
}

function Details({ r }: { r: PublicReservation }) {
  return (
    <div className={styles.panel}>
      <p className={styles.greeting}>Hello, {r.firstName}!</p>
      <p className={`${styles.status} ${styles[r.status]}`}>{STATUS_LABELS[r.status]}</p>
      <p>
        {r.status === 'pending' && hasStarted(r.date, r.time)
          ? 'We weren’t able to confirm this request before the date. Please call us, or make a new reservation.'
          : MESSAGES[r.status]}
      </p>
      <dl className={styles.details}>
        <dt>Date</dt>
        <dd>{formatDateLong(r.date)}</dd>
        <dt>Time</dt>
        <dd>{formatTime(r.time)} (Philippine time)</dd>
        <dt>Guests</dt>
        <dd>{r.guests}</dd>
        <dt>Reference</dt>
        <dd className={styles.code}>{formatCode(r.code)}</dd>
      </dl>
      <p className={styles.note}>
        To change or cancel, call us on <a href={telHref}>{restaurant.phone}</a> and give your reference.
      </p>
    </div>
  );
}

function Lookup({ initial }: { initial: string }) {
  const navigate = useNavigate();
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = normalizeCode(value);
    if (!code) return setError('Reservation codes have 8 letters and numbers, like K7Q9-X3MP.');
    setError(null);
    navigate(`/reservation/${code}`);
  };
  return (
    <form className={styles.lookup} onSubmit={submit} noValidate>
      <label htmlFor="lookup-code">Check another code</label>
      <div>
        <input
          id="lookup-code"
          value={value}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'lookup-err' : undefined}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="submit">Look up</button>
      </div>
      {error && (
        <span id="lookup-err" className={styles.error} role="alert">
          {error}
        </span>
      )}
    </form>
  );
}
