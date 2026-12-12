import { Link } from 'react-router';
import { formatPeso } from '@lutong-bahay/shared/money';
import type { SalesReport } from '@lutong-bahay/shared/reports';
import { formatDateLong, restaurantNow } from '@lutong-bahay/shared/reservation';
import { usePageTitle } from '../ui/usePageTitle';
import { roleOf, useSession } from './authClient';
import { useApi } from './useApi';
import { useReservations } from './useReservations';
import type { OrderSummary } from '@lutong-bahay/shared/api';
import styles from './admin.module.css';

const REFRESH_MS = 60_000;

export function DashboardPage() {
  usePageTitle('Admin');
  const { data: session } = useSession();
  const isOwner = !!session && roleOf(session.user) === 'owner';
  const today = restaurantNow().date;
  const reservations = useReservations('');
  const counts = reservations.data?.counts;
  const open = useApi<{ orders: OrderSummary[] }>('/admin/orders', { refreshMs: REFRESH_MS });
  const sales = useApi<SalesReport>(isOwner ? `/admin/reports/sales?from=${today}&to=${today}` : null, { refreshMs: REFRESH_MS });

  /** The number, "…" while loading, or "–" if it couldn't be loaded. */
  const show = (value: string | number | undefined, failed: boolean) => (value !== undefined ? value : failed ? '–' : '…');
  const errors = [reservations.error, open.error?.message, sales.error?.message].filter(Boolean);

  return (
    <section>
      <h1 className={styles.title}>Magandang araw, {session?.user.name.split(' ')[0]}!</h1>
      {errors.length > 0 && (
        <p className={styles.formError} role="alert">
          Some numbers couldn&apos;t be loaded: {errors[0]}
        </p>
      )}
      <div className={styles.stats}>
        <Link to="/admin/reservations" className={styles.stat}>
          <strong>{show(counts?.pending, !!reservations.error)}</strong>
          <span>{counts?.pending === 1 ? 'reservation' : 'reservations'} waiting for confirmation</span>
        </Link>
        <Link to={`/admin/reservations?date=${today}`} className={styles.stat}>
          <strong>{show(counts?.today.guests, !!reservations.error)}</strong>
          <span>
            guests expected today
            {counts ? ` (${counts.today.bookings} ${counts.today.bookings === 1 ? 'booking' : 'bookings'})` : ''}
          </span>
        </Link>
        <Link to="/admin/orders" className={styles.stat}>
          <strong>{show(open.data?.orders.length, !!open.error)}</strong>
          <span>open {open.data?.orders.length === 1 ? 'order' : 'orders'}</span>
        </Link>
        {isOwner && (
          <Link to="/admin/reports" className={styles.stat}>
            <strong>{show(sales.data ? formatPeso(sales.data.totals.netCentavos) : undefined, !!sales.error)}</strong>
            <span>net sales today</span>
          </Link>
        )}
      </div>
      <p className={styles.muted}>Today is {formatDateLong(today)}.</p>
    </section>
  );
}
