import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { formatPeso } from '@lutong-bahay/shared/money';
import { ORDER_STATUS_LABELS, ORDER_TYPE_LABELS } from '@lutong-bahay/shared/orders';
import type { AdminMenuItem, OrderDetail } from '@lutong-bahay/shared/api';
import { api, type ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import { cx } from '../ui/cx';
import { useApi } from './useApi';
import { MenuPicker } from './order/MenuPicker';
import { Ticket } from './order/Ticket';
import styles from './admin.module.css';

/** Admin → Orders → #123: the POS screen for one order. */
export function OrderPage() {
  const { id = '' } = useParams();
  // Refreshed every 30 s so a change made on another device (e.g. paid at the counter) shows up.
  const orderRes = useApi<{ order: OrderDetail }>(`/admin/orders/${id}`, { refreshMs: 30_000 });
  const menuRes = useApi<{ items: AdminMenuItem[] }>('/admin/menu');
  const order = orderRes.data?.order ?? null;
  const menu = (menuRes.data?.items ?? []).filter((i) => i.active);
  // Errors from the last action, kept separate so a refresh doesn't wipe them.
  const [error, setError] = useState<string | null>(null);
  const loadError = orderRes.error?.message ?? menuRes.error?.message ?? null;
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  usePageTitle(order ? `Order #${order.number}` : 'Order');

  /** Runs a change; the API answers with the updated order. */
  const act = async (path: string, method: 'POST' | 'PATCH', body: unknown) => {
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ order: OrderDetail }>(`/admin/orders/${id}${path}`, { method, body });
      orderRes.mutate(res);
      return true;
    } catch (err) {
      setError((err as ApiError).message);
      // Someone else may have changed the order (e.g. paid it on another device): show the latest.
      if ((err as ApiError).status === 409) void orderRes.reload();
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (!order) {
    return (
      <section>
        <Link to="/admin/orders">← Orders</Link>
        {loadError ? (
          <p className={styles.formError} role="alert">
            {loadError}
          </p>
        ) : (
          <p>Loading…</p>
        )}
      </section>
    );
  }

  const open = order.status === 'open';
  return (
    <section>
      <Link to="/admin/orders" className={styles.back}>
        ← Orders
      </Link>
      <div className={styles.orderHead}>
        <h1 className={styles.title}>
          Order #{order.number}{' '}
          <span className={styles.muted}>
            · {ORDER_TYPE_LABELS[order.type]}
            {order.tableLabel && `, table ${order.tableLabel}`}
          </span>
        </h1>
        <span className={cx(styles.badge, styles[`os_${order.status}`])}>{ORDER_STATUS_LABELS[order.status]}</span>
      </div>
      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}

      <div className={open ? styles.pos : undefined}>
        {/* Locked while taking payment, so the bill can't change under the payment being entered. */}
        {open && (
          <MenuPicker menu={menu} disabled={busy || paying} onAdd={(menuItemId) => act('/items', 'POST', { menuItemId, quantity: 1 })} />
        )}
        {/* Phones: the bill sits below the menu, so keep the total in view and one tap away. */}
        {open && (
          <a href="#bill" className={styles.billBar}>
            <span>
              Bill · {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
            </span>
            <strong>{formatPeso(order.totalCentavos)}</strong>
          </a>
        )}
        <Ticket order={order} busy={busy} act={act} paying={paying} setPaying={setPaying} />
      </div>
    </section>
  );
}
