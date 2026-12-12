import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { formatPeso } from '@lutong-bahay/shared/money';
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '@lutong-bahay/shared/orders';
import { addDays, formatDateLong, restaurantNow } from '@lutong-bahay/shared/reservation';
import { api, type ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import styles from './admin.module.css';

interface SalesReport {
  from: string;
  to: string;
  totals: { orders: number; totalCentavos: number };
  voidedAfterPayment: { orders: number; totalCentavos: number };
  byDay: { date: string; orders: number; totalCentavos: number }[];
  byMethod: { method: PaymentMethod; payments: number; amountCentavos: number }[];
  byItem: { menuItemId: string; name: string; quantity: number; totalCentavos: number }[];
}

/** Admin → Reports (owner only): sales for a date range, plus CSV exports for the accountant. */
export function ReportsPage() {
  usePageTitle('Reports');
  const today = restaurantNow().date;
  const [params, setParams] = useSearchParams();
  const from = params.get('from') ?? today;
  const to = params.get('to') ?? today;
  const [report, setReport] = useState<SalesReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setReport(await api<SalesReport>(`/admin/reports/sales?from=${from}&to=${to}`));
      setError(null);
    } catch (err) {
      const e = err as ApiError;
      setError(Object.values(e.fields)[0] ?? e.message);
      setReport(null);
    }
  }, [from, to]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const setRange = (f: string, t: string) => setParams({ from: f, to: t });
  const monthStart = `${today.slice(0, 8)}01`;
  const query = `from=${from}&to=${to}`;

  return (
    <section>
      <h1 className={styles.title}>Reports</h1>
      <p className={styles.lead}>
        Sales are counted on the day an order was paid (Philippine time). Voided orders are not sales; paid orders voided later are shown
        separately.
      </p>

      <div className={styles.card}>
        <div className={styles.rangeRow}>
          <label>
            From
            <input type="date" value={from} max={today} onChange={(e) => e.target.value && setRange(e.target.value, to < e.target.value ? e.target.value : to)} />
          </label>
          <label>
            To
            <input type="date" value={to} max={today} onChange={(e) => e.target.value && setRange(from > e.target.value ? e.target.value : from, e.target.value)} />
          </label>
          <div className={styles.rowActions}>
            <button type="button" className={styles.secondary} onClick={() => setRange(today, today)}>
              Today
            </button>
            <button type="button" className={styles.secondary} onClick={() => setRange(addDays(today, -1), addDays(today, -1))}>
              Yesterday
            </button>
            <button type="button" className={styles.secondary} onClick={() => setRange(addDays(today, -6), today)}>
              Last 7 days
            </button>
            <button type="button" className={styles.secondary} onClick={() => setRange(monthStart, today)}>
              This month
            </button>
          </div>
        </div>
        <p className={styles.muted}>
          {from === to ? formatDateLong(from) : `${formatDateLong(from)} – ${formatDateLong(to)}`}
        </p>
        <div className={styles.rowActions}>
          <a className={styles.secondary} href={`/api/admin/reports/orders.csv?${query}`} download>
            Download orders (CSV)
          </a>
          <a className={styles.secondary} href={`/api/admin/reports/items.csv?${query}`} download>
            Download order lines (CSV)
          </a>
        </div>
      </div>

      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      {!report && !error && <p>Loading…</p>}

      {report && (
        <>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <strong>{formatPeso(report.totals.totalCentavos)}</strong>
              <span>
                sales from {report.totals.orders} paid {report.totals.orders === 1 ? 'order' : 'orders'}
              </span>
            </div>
            <div className={styles.stat}>
              <strong>{report.totals.orders ? formatPeso(Math.round(report.totals.totalCentavos / report.totals.orders)) : '–'}</strong>
              <span>average per order</span>
            </div>
            <div className={styles.stat}>
              <strong>{formatPeso(report.voidedAfterPayment.totalCentavos)}</strong>
              <span>
                voided after payment ({report.voidedAfterPayment.orders} {report.voidedAfterPayment.orders === 1 ? 'order' : 'orders'})
              </span>
            </div>
          </div>

          <div className={styles.card}>
            <h2>By payment method</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Payments</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {report.byMethod.map((m) => (
                  <tr key={m.method}>
                    <td>{PAYMENT_METHOD_LABELS[m.method]}</td>
                    <td>{m.payments}</td>
                    <td>{formatPeso(m.amountCentavos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {report.byDay.length > 1 && (
            <div className={styles.card}>
              <h2>By day</h2>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Orders</th>
                    <th>Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byDay.map((d) => (
                    <tr key={d.date}>
                      <td>{formatDateLong(d.date)}</td>
                      <td>{d.orders}</td>
                      <td>{formatPeso(d.totalCentavos)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className={styles.card}>
            <h2>By dish</h2>
            {report.byItem.length === 0 ? (
              <p className={styles.muted}>No sales in this period.</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Sold</th>
                    <th>Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byItem.map((i) => (
                    <tr key={i.menuItemId}>
                      <td>{i.name}</td>
                      <td>{i.quantity}</td>
                      <td>{formatPeso(i.totalCentavos)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </section>
  );
}
