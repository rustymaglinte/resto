import { useState } from 'react';
import { formatPeso } from '@lutong-bahay/shared/money';
import { PAYMENT_METHOD_LABELS } from '@lutong-bahay/shared/orders';
import type { OrderDetail } from '@lutong-bahay/shared/api';
import { stampFmt } from '../../lib/format';
import { roleOf, useSession } from '../authClient';
import { PaymentPanel } from './PaymentPanel';
import { VoidForm } from './VoidForm';
import styles from '../admin.module.css';

export function Ticket({
  order,
  busy,
  act,
  paying,
  setPaying,
}: {
  order: OrderDetail;
  busy: boolean;
  act: (path: string, method: 'POST' | 'PATCH', body: unknown) => Promise<boolean>;
  /** The payment panel is open (owned by OrderPage, which locks the menu meanwhile). */
  paying: boolean;
  setPaying: (paying: boolean) => void;
}) {
  const { data: session } = useSession();
  const isOwner = !!session && roleOf(session.user) === 'owner';
  const [voiding, setVoiding] = useState(false);
  const open = order.status === 'open';
  const canVoid = open || (order.status === 'paid' && isOwner);

  return (
    <div className={styles.card} id="bill">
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
                  <span>
                    <span className="visually-hidden">Quantity </span>
                    {line.quantity}
                  </span>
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
