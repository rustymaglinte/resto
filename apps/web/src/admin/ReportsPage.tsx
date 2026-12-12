import { useSearchParams } from 'react-router';
import { formatPeso } from '@lutong-bahay/shared/money';
import { PAYMENT_METHOD_LABELS } from '@lutong-bahay/shared/orders';
import type { SalesReport } from '@lutong-bahay/shared/reports';
import { addDays, formatDateLong, isRealDate, restaurantNow } from '@lutong-bahay/shared/reservation';
import { usePageTitle } from '../ui/usePageTitle';
import { useApi } from './useApi';
import styles from './admin.module.css';

/** Admin → Reports (owner only): sales, refunds and net for a date range, plus CSV exports for the accountant. */
export function ReportsPage() {
  usePageTitle('Reports');
  const today = restaurantNow().date;
  const [params, setParams] = useSearchParams();
  const param = (key: string) => {
    const v = params.get(key);
    return v && isRealDate(v) ? v : today;
  };
  const from = param('from');
  const to = param('to');
  const query = `from=${from}&to=${to}`;
  const { data: report, error, loading } = useApi<SalesReport>(`/admin/reports/sales?${query}`);
  const errorMessage = error && (Object.values(error.fields)[0] ?? error.message);

  const setRange = (f: string, t: string) => setParams({ from: f, to: t });
  const monthStart = `${today.slice(0, 8)}01`;
  const hasRefunds = !!report && report.totals.refundCentavos > 0;

  return (
    <section>
      <h1 className={styles.title}>Reports</h1>
      <p className={styles.lead}>
        Sales count on the day an order was paid. A refund (a paid order voided later) counts on the day it was voided, so a day&apos;s
        figures never change once it&apos;s over. Net = sales − refunds. Philippine time.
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
        <p className={styles.muted}>{from === to ? formatDateLong(from) : `${formatDateLong(from)} – ${formatDateLong(to)}`}</p>
        <div className={styles.rowActions}>
          <a className={styles.secondary} href={`/api/admin/reports/orders.csv?${query}`} download>
            Download sales &amp; refunds (CSV)
          </a>
          <a className={styles.secondary} href={`/api/admin/reports/items.csv?${query}`} download>
            Download dish lines (CSV)
          </a>
        </div>
      </div>

      {errorMessage && (
        <p className={styles.formError} role="alert">
          {errorMessage}
        </p>
      )}
      {loading && <p>Loading…</p>}

      {report && (
        <>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <strong>{formatPeso(report.totals.netCentavos)}</strong>
              <span>net sales</span>
            </div>
            <div className={styles.stat}>
              <strong>{formatPeso(report.totals.salesCentavos)}</strong>
              <span>
                sales from {report.totals.orders} paid {report.totals.orders === 1 ? 'order' : 'orders'}
                {report.totals.orders > 0 && ` · avg ${formatPeso(Math.round(report.totals.salesCentavos / report.totals.orders))}`}
              </span>
            </div>
            <div className={styles.stat}>
              <strong>{formatPeso(report.totals.refundCentavos)}</strong>
              <span>
                refunds ({report.totals.refundedOrders} {report.totals.refundedOrders === 1 ? 'order' : 'orders'})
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
                  <th>Sales</th>
                  {hasRefunds && <th>Refunds</th>}
                  <th>Net</th>
                </tr>
              </thead>
              <tbody>
                {report.byMethod.map((m) => (
                  <tr key={m.method}>
                    <td>{PAYMENT_METHOD_LABELS[m.method]}</td>
                    <td>{m.payments}</td>
                    <td>{formatPeso(m.salesCentavos)}</td>
                    {hasRefunds && <td>{m.refundCentavos ? `−${formatPeso(m.refundCentavos)}` : '–'}</td>}
                    <td>{formatPeso(m.netCentavos)}</td>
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
                    {hasRefunds && <th>Refunds</th>}
                    <th>Net</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byDay.map((d) => (
                    <tr key={d.date}>
                      <td>{formatDateLong(d.date)}</td>
                      <td>{d.orders}</td>
                      <td>{formatPeso(d.salesCentavos)}</td>
                      {hasRefunds && <td>{d.refundCentavos ? `−${formatPeso(d.refundCentavos)}` : '–'}</td>}
                      <td>{formatPeso(d.netCentavos)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className={styles.card}>
            <h2>By dish {hasRefunds && <span className={styles.muted}>(refunds subtracted)</span>}</h2>
            {report.byItem.length === 0 ? (
              <p className={styles.muted}>No sales in this period.</p>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Sold</th>
                    <th>Net</th>
                  </tr>
                </thead>
                <tbody>
                  {report.byItem.map((i) => (
                    <tr key={i.menuItemId}>
                      <td>{i.name}</td>
                      <td>{i.quantity}</td>
                      <td>{formatPeso(i.netCentavos)}</td>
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
