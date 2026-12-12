import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { formatPeso } from '@lutong-bahay/shared/money';
import { ORDER_STATUS_LABELS, ORDER_TYPE_LABELS, TABLE_LABEL_MAX, type OrderType } from '@lutong-bahay/shared/orders';
import { addDays, formatDateLong, restaurantNow } from '@lutong-bahay/shared/reservation';
import { api, type ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import { cx } from '../ui/cx';
import { timeFmt, type OrderDetail, type OrderSummary } from './types';
import styles from './admin.module.css';

const REFRESH_MS = 30_000;

/** Admin → Orders: open orders (the floor right now) and all orders for a day. */
export function OrdersPage() {
  usePageTitle('Orders');
  const [params, setParams] = useSearchParams();
  const today = restaurantNow().date;
  const date = params.get('date');
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setOrders((await api<{ orders: OrderSummary[] }>(`/admin/orders${date ? `?date=${date}` : ''}`)).orders);
      setError(null);
    } catch (err) {
      setError((err as ApiError).message);
    }
  }, [date]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const paidTotal = orders?.filter((o) => o.status === 'paid').reduce((n, o) => n + o.totalCentavos, 0) ?? 0;

  return (
    <section>
      <h1 className={styles.title}>Orders</h1>
      <NewOrderForm />

      <div className={styles.tabs} role="tablist" aria-label="Order views">
        <button type="button" role="tab" aria-selected={!date} onClick={() => setParams({})}>
          Open{!date && orders ? ` (${orders.length})` : ''}
        </button>
        <button type="button" role="tab" aria-selected={!!date} onClick={() => setParams({ date: date ?? today })}>
          By day
        </button>
      </div>

      {date && (
        <div className={styles.dayPicker}>
          <button type="button" className={styles.secondary} onClick={() => setParams({ date: addDays(date, -1) })} aria-label="Previous day">
            ←
          </button>
          <input type="date" value={date} max={today} onChange={(e) => e.target.value && setParams({ date: e.target.value })} aria-label="Date" />
          <button
            type="button"
            className={styles.secondary}
            onClick={() => setParams({ date: addDays(date, 1) })}
            disabled={date >= today}
            aria-label="Next day"
          >
            →
          </button>
          <strong>{formatDateLong(date)}</strong>
          {orders && <span className={styles.muted}>· paid {formatPeso(paidTotal)}</span>}
        </div>
      )}

      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      {!orders && !error && <p>Loading…</p>}
      {orders?.length === 0 && (
        <div className={styles.card}>
          <p>{date ? 'No orders on this day.' : 'No open orders.'}</p>
        </div>
      )}
      {orders && orders.length > 0 && (
        <ul className={styles.orderGrid}>
          {orders.map((o) => (
            <li key={o.id}>
              <Link to={`/admin/orders/${o.id}`} className={cx(styles.orderTile, styles[`os_${o.status}`])}>
                <span className={styles.orderNo}>#{o.number}</span>
                <span>
                  {o.type === 'dine_in' ? (o.tableLabel ? `Table ${o.tableLabel}` : 'Dine-in') : 'Takeout'}
                  {o.status !== 'open' && ` · ${ORDER_STATUS_LABELS[o.status]}`}
                </span>
                <strong>{formatPeso(o.totalCentavos)}</strong>
                <span className={styles.muted}>
                  {o.itemCount} {o.itemCount === 1 ? 'item' : 'items'} · {timeFmt.format(new Date(o.openedAt))}
                  {o.openedBy && ` · ${o.openedBy}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function NewOrderForm() {
  const navigate = useNavigate();
  const [type, setType] = useState<OrderType>('dine_in');
  const [table, setTable] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { order } = await api<{ order: OrderDetail }>('/admin/orders', {
        method: 'POST',
        body: { type, ...(type === 'dine_in' && table.trim() && { tableLabel: table.trim() }) },
      });
      navigate(`/admin/orders/${order.id}`);
    } catch (err) {
      setError((err as ApiError).message);
      setBusy(false);
    }
  };

  return (
    <form className={cx(styles.card, styles.newOrder)} onSubmit={submit}>
      <fieldset className={styles.segmented}>
        <legend className="visually-hidden">Order type</legend>
        {(['dine_in', 'takeout'] as const).map((t) => (
          <label key={t}>
            <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} />
            {ORDER_TYPE_LABELS[t]}
          </label>
        ))}
      </fieldset>
      {type === 'dine_in' && (
        <div className={styles.inlineField}>
          <label htmlFor="new-table">Table</label>
          <input id="new-table" value={table} maxLength={TABLE_LABEL_MAX} onChange={(e) => setTable(e.target.value)} placeholder="e.g. 5" />
        </div>
      )}
      <button type="submit" className={styles.primary} disabled={busy}>
        New order
      </button>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </form>
  );
}
