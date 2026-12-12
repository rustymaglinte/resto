import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { formatPeso } from '@lutong-bahay/shared/money';
import { formatDateLong } from '@lutong-bahay/shared/reservation';
import { api } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import { roleOf, useSession } from './authClient';
import { useReservations } from './useReservations';
import type { OrderSummary } from './types';
import styles from './admin.module.css';

export function DashboardPage() {
  usePageTitle('Admin');
  const { data: session } = useSession();
  const isOwner = !!session && roleOf(session.user) === 'owner';
  const { data, error } = useReservations('');
  const counts = data?.counts;
  const [openOrders, setOpenOrders] = useState<number | null>(null);
  const [salesToday, setSalesToday] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<{ orders: OrderSummary[] }>('/admin/orders')
      .then((r) => !cancelled && setOpenOrders(r.orders.length))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const today = counts?.today.date;
  useEffect(() => {
    if (!isOwner || !today) return;
    let cancelled = false;
    api<{ totals: { totalCentavos: number } }>(`/admin/reports/sales?from=${today}&to=${today}`)
      .then((r) => !cancelled && setSalesToday(r.totals.totalCentavos))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOwner, today]);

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
        <Link to="/admin/orders" className={styles.stat}>
          <strong>{openOrders ?? '…'}</strong>
          <span>open {openOrders === 1 ? 'order' : 'orders'}</span>
        </Link>
        {isOwner && (
          <Link to="/admin/reports" className={styles.stat}>
            <strong>{salesToday === null ? '…' : formatPeso(salesToday)}</strong>
            <span>sales today</span>
          </Link>
        )}
      </div>
      {counts && <p className={styles.muted}>Today is {formatDateLong(counts.today.date)}.</p>}
    </section>
  );
}
