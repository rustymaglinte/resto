import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { formatPeso, parsePeso, toPesoInput } from '@lutong-bahay/shared/money';
import {
  changeDue,
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  paymentProblems,
  VOID_REASON_MIN,
  type PaymentInput,
  type PaymentMethod,
} from '@lutong-bahay/shared/orders';
import { categories } from '../data/categories';
import { api, type ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import { cx } from '../ui/cx';
import { roleOf, useSession } from './authClient';
import { stampFmt, type AdminMenuItem, type OrderDetail } from './types';
import styles from './admin.module.css';

/** Admin → Orders → #123: the POS screen for one order. */
export function OrderPage() {
  const { id = '' } = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [menu, setMenu] = useState<AdminMenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  usePageTitle(order ? `Order #${order.number}` : 'Order');

  const load = useCallback(async () => {
    try {
      const [o, m] = await Promise.all([
        api<{ order: OrderDetail }>(`/admin/orders/${id}`),
        api<{ items: AdminMenuItem[] }>('/admin/menu'),
      ]);
      setOrder(o.order);
      setMenu(m.items.filter((i) => i.active));
      setError(null);
    } catch (err) {
      setError((err as ApiError).message);
    }
  }, [id]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  /** Runs a change; the API answers with the updated order. */
  const act = async (path: string, method: 'POST' | 'PATCH', body: unknown) => {
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ order: OrderDetail }>(`/admin/orders/${id}${path}`, { method, body });
      setOrder(res.order);
      return true;
    } catch (err) {
      setError((err as ApiError).message);
      // Someone else may have changed the order (e.g. paid it on another device): show the latest.
      if ((err as ApiError).status === 409) load();
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (!order) {
    return (
      <section>
        <Link to="/admin/orders">← Orders</Link>
        {error ? (
          <p className={styles.formError} role="alert">
            {error}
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
        {open && <MenuPicker menu={menu} disabled={busy} onAdd={(menuItemId) => act('/items', 'POST', { menuItemId, quantity: 1 })} />}
        <Ticket order={order} busy={busy} act={act} />
      </div>
    </section>
  );
}

function MenuPicker({ menu, disabled, onAdd }: { menu: AdminMenuItem[]; disabled: boolean; onAdd: (id: string) => void }) {
  const [category, setCategory] = useState<string>(categories[0].id);
  return (
    <div className={styles.card}>
      <div className={styles.chips} role="tablist" aria-label="Menu categories">
        {categories.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={category === c.id} onClick={() => setCategory(c.id)}>
            {c.name.en}
          </button>
        ))}
      </div>
      <div className={styles.dishGrid}>
        {menu
          .filter((m) => m.category === category)
          .map((m) => (
            <button key={m.id} type="button" className={styles.dishButton} disabled={disabled || !m.available} onClick={() => onAdd(m.id)}>
              <span>{m.name}</span>
              <strong>{m.available ? formatPeso(m.priceCentavos) : 'Sold out'}</strong>
            </button>
          ))}
      </div>
    </div>
  );
}

function Ticket({
  order,
  busy,
  act,
}: {
  order: OrderDetail;
  busy: boolean;
  act: (path: string, method: 'POST' | 'PATCH', body: unknown) => Promise<boolean>;
}) {
  const { data: session } = useSession();
  const isOwner = !!session && roleOf(session.user) === 'owner';
  const [paying, setPaying] = useState(false);
  const [voiding, setVoiding] = useState(false);
  const open = order.status === 'open';
  const canVoid = open || (order.status === 'paid' && isOwner);

  return (
    <div className={styles.card}>
      <h2>Bill</h2>
      {order.items.length === 0 ? (
        <p className={styles.muted}>{open ? 'Tap dishes to add them.' : 'No items.'}</p>
      ) : (
        <ul className={styles.lines}>
          {order.items.map((line) => (
            <li key={line.id}>
              <span className={styles.lineName}>
                {line.name}
                <span className={styles.muted}> @ {formatPeso(line.unitPriceCentavos)}</span>
                {line.note && <em className={styles.muted}> · {line.note}</em>}
              </span>
              {open ? (
                <span className={styles.qty}>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`One less ${line.name}`}
                    onClick={() => act(`/items/${line.id}`, 'PATCH', { quantity: line.quantity - 1 })}
                  >
                    −
                  </button>
                  <span aria-label="Quantity">{line.quantity}</span>
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`One more ${line.name}`}
                    onClick={() => act(`/items/${line.id}`, 'PATCH', { quantity: line.quantity + 1 })}
                  >
                    +
                  </button>
                </span>
              ) : (
                <span>× {line.quantity}</span>
              )}
              <strong className={styles.lineTotal}>{formatPeso(line.lineTotalCentavos)}</strong>
            </li>
          ))}
        </ul>
      )}
      <p className={styles.total}>
        <span>Total</span>
        <strong>{formatPeso(order.totalCentavos)}</strong>
      </p>

      {order.status === 'void' && (
        <p className={styles.formError}>
          Voided by {order.voidedBy} on {stampFmt.format(new Date(order.voidedAt!))}: “{order.voidReason}”
        </p>
      )}

      {order.payments.length > 0 && (
        <div>
          <h3 className={styles.subhead}>Payments</h3>
          <ul className={styles.payList}>
            {order.payments.map((p) => (
              <li key={p.id}>
                {PAYMENT_METHOD_LABELS[p.method]} {formatPeso(p.amountCentavos)}
                {p.tenderedCentavos !== null && (
                  <span className={styles.muted}>
                    {' '}
                    (tendered {formatPeso(p.tenderedCentavos)}, change {formatPeso(p.changeCentavos ?? 0)})
                  </span>
                )}
                {p.reference && <span className={styles.muted}> · ref {p.reference}</span>}
                <span className={styles.muted}>
                  {' '}
                  · {p.receivedBy}, {stampFmt.format(new Date(p.createdAt))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {open && !paying && (
        <div className={styles.rowActions}>
          <button type="button" className={styles.primary} disabled={busy || order.totalCentavos === 0} onClick={() => setPaying(true)}>
            Take payment
          </button>
        </div>
      )}
      {open && paying && (
        <PaymentPanel
          total={order.totalCentavos}
          busy={busy}
          onCancel={() => setPaying(false)}
          onPay={async (payments) => {
            if (await act('/pay', 'POST', { payments })) setPaying(false);
          }}
        />
      )}

      {canVoid && !paying && (
        <div>
          {voiding ? (
            <VoidForm
              paid={order.status === 'paid'}
              busy={busy}
              onCancel={() => setVoiding(false)}
              onVoid={async (reason) => {
                if (await act('/void', 'POST', { reason })) setVoiding(false);
              }}
            />
          ) : (
            <button type="button" className={styles.linkButton} onClick={() => setVoiding(true)}>
              {order.status === 'paid' ? 'Void paid order (refund)…' : 'Void order…'}
            </button>
          )}
        </div>
      )}

      <details className={styles.historyBox}>
        <summary>History</summary>
        <ol className={styles.history}>
          {order.history.map((h, i) => (
            <li key={i}>
              {describe(h.action, h.details)} <span className={styles.muted}>· {h.actor ?? 'system'}, {stampFmt.format(new Date(h.createdAt))}</span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

/** Plain-language line for an audit entry. */
function describe(action: string, d: Record<string, unknown>): string {
  switch (action) {
    case 'order.opened':
      return 'Opened';
    case 'order.item_added':
      return `Added ${d.quantity} × ${d.name}`;
    case 'order.item_changed':
      return `${d.name}: ${d.from} → ${d.to}`;
    case 'order.item_removed':
      return `Removed ${d.name} (was ${d.from})`;
    case 'order.details_changed':
      return 'Details changed';
    case 'order.paid':
      return `Paid ${formatPeso(Number(d.totalCentavos))}`;
    case 'order.voided':
      return `Voided: “${d.reason}”`;
    default:
      return action;
  }
}

interface PaymentRow {
  method: PaymentMethod;
  amount: string;
  tendered: string;
  reference: string;
}

/** Collects one or more payments that add up to the total; shows what's left and the change due. */
function PaymentPanel({
  total,
  busy,
  onPay,
  onCancel,
}: {
  total: number;
  busy: boolean;
  onPay: (payments: PaymentInput[]) => void;
  onCancel: () => void;
}) {
  const [rows, setRows] = useState<PaymentRow[]>([{ method: 'cash', amount: toPesoInput(total), tendered: '', reference: '' }]);
  const [error, setError] = useState<string | null>(null);

  const parsed: PaymentInput[] = rows.map((r) => ({
    method: r.method,
    amount: parsePeso(r.amount) ?? NaN,
    ...(r.method === 'cash' && r.tendered.trim() && { tendered: parsePeso(r.tendered) ?? NaN }),
    ...(r.method !== 'cash' && r.reference.trim() && { reference: r.reference.trim() }),
  }));
  const entered = parsed.reduce((n, p) => n + (Number.isFinite(p.amount) ? p.amount : 0), 0);
  const remaining = total - entered;
  const change = changeDue(parsed.filter((p) => Number.isFinite(p.amount) && (p.tendered === undefined || Number.isFinite(p.tendered))));

  const setRow = (i: number, patch: Partial<PaymentRow>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (parsed.some((p) => !Number.isFinite(p.amount) || (p.tendered !== undefined && !Number.isFinite(p.tendered)))) {
      return setError('Enter amounts like 345 or 345.50.');
    }
    const problems = paymentProblems(total, parsed);
    if (problems.length) return setError(problems.join(' '));
    setError(null);
    onPay(parsed);
  };

  return (
    <form className={styles.payPanel} onSubmit={submit} noValidate>
      <h3 className={styles.subhead}>Take payment · {formatPeso(total)}</h3>
      {rows.map((r, i) => (
        <div key={i} className={styles.payRow}>
          <select aria-label="Method" value={r.method} onChange={(e) => setRow(i, { method: e.target.value as PaymentMethod })}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {PAYMENT_METHOD_LABELS[m]}
              </option>
            ))}
          </select>
          <label>
            Amount ₱
            <input inputMode="decimal" value={r.amount} onChange={(e) => setRow(i, { amount: e.target.value })} />
          </label>
          {r.method === 'cash' ? (
            <label>
              Cash given ₱
              <input inputMode="decimal" value={r.tendered} placeholder="optional" onChange={(e) => setRow(i, { tendered: e.target.value })} />
            </label>
          ) : (
            <label>
              Reference
              <input value={r.reference} placeholder="optional" maxLength={100} onChange={(e) => setRow(i, { reference: e.target.value })} />
            </label>
          )}
          {rows.length > 1 && (
            <button type="button" className={styles.linkButton} onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>
              Remove
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className={styles.linkButton}
        onClick={() =>
          setRows((rs) => [...rs, { method: 'gcash', amount: remaining > 0 ? toPesoInput(remaining) : '', tendered: '', reference: '' }])
        }
      >
        + Split payment
      </button>
      <p className={styles.payStatus}>
        {remaining > 0 && <span>Still to pay: {formatPeso(remaining)}</span>}
        {remaining < 0 && <span className={styles.error}>Over by {formatPeso(-remaining)}</span>}
        {remaining === 0 && change > 0 && <strong>Change due: {formatPeso(change)}</strong>}
      </p>
      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      <div className={styles.rowActions}>
        <button type="submit" className={styles.primary} disabled={busy}>
          Confirm payment
        </button>
        <button type="button" className={styles.secondary} onClick={onCancel}>
          Back
        </button>
      </div>
    </form>
  );
}

function VoidForm({ paid, busy, onVoid, onCancel }: { paid: boolean; busy: boolean; onVoid: (reason: string) => void; onCancel: () => void }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < VOID_REASON_MIN) return setError('Please give a reason.');
    onVoid(reason.trim());
  };
  return (
    <form className={styles.payPanel} onSubmit={submit} noValidate>
      <label htmlFor="void-reason" className={styles.subhead}>
        {paid ? 'Void this paid order? It will no longer count as a sale.' : 'Void this order?'}
      </label>
      <input
        id="void-reason"
        className={styles.textInput}
        value={reason}
        maxLength={300}
        placeholder={paid ? 'Reason, e.g. refunded: wrong dish' : 'Reason, e.g. customer left'}
        onChange={(e) => setReason(e.target.value)}
        aria-invalid={error ? true : undefined}
      />
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
      <div className={styles.rowActions}>
        <button type="submit" className={styles.secondary} disabled={busy}>
          Void order
        </button>
        <button type="button" className={styles.linkButton} onClick={onCancel}>
          Keep it
        </button>
      </div>
    </form>
  );
}
