import { Link } from 'react-router';
import { formatDateLong } from '@lutong-bahay/shared/reservation';
import { usePageTitle } from '../ui/usePageTitle';
import { useSession } from './authClient';
import { useReservations } from './useReservations';
import styles from './admin.module.css';

export function DashboardPage() {
  usePageTitle('Admin');
  const { data: session } = useSession();
  const { data, error } = useReservations('');
  const counts = data?.counts;

  return (
    <section>
      <h1 className={styles.title}>Magandang araw, {session?.user.name.split(' ')[0]}!</h1>
      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      <div className={styles.stats}>
        <Link to="/admin/reservations" className={styles.stat}>
          <strong>{counts ? counts.pending : '…'}</strong>
          <span>{counts?.pending === 1 ? 'reservation' : 'reservations'} waiting for confirmation</span>
        </Link>
        <Link to={counts ? `/admin/reservations?date=${counts.today.date}` : '/admin/reservations'} className={styles.stat}>
          <strong>{counts ? counts.today.guests : '…'}</strong>
          <span>
            guests expected today
            {counts ? ` (${counts.today.bookings} ${counts.today.bookings === 1 ? 'booking' : 'bookings'})` : ''}
          </span>
        </Link>
      </div>
      {counts && <p className={styles.muted}>Today is {formatDateLong(counts.today.date)}.</p>}
    </section>
  );
}
