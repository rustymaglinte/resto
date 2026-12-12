import { useState, type FormEvent } from 'react';
import { formatPeso, parsePeso, toPesoInput } from '@lutong-bahay/shared/money';
import { changeDue, PAYMENT_METHOD_LABELS, PAYMENT_METHODS, paymentProblems, type PaymentInput, type PaymentMethod } from '@lutong-bahay/shared/orders';
import styles from '../admin.module.css';

let nextRowId = 0;
const newRow = (row: Omit<PaymentRow, 'id'>): PaymentRow => ({ id: ++nextRowId, ...row });

interface PaymentRow {
  id: number;
  method: PaymentMethod;
  amount: string;
  tendered: string;
  reference: string;
}

/** Collects one or more payments that add up to the total; shows what's left and the change due. */
export function PaymentPanel({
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
  const [rows, setRows] = useState<PaymentRow[]>(() => [newRow({ method: 'cash', amount: toPesoInput(total), tendered: '', reference: '' })]);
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
        <div key={r.id} className={styles.payRow}>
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
          setRows((rs) => [...rs, newRow({ method: 'gcash', amount: remaining > 0 ? toPesoInput(remaining) : '', tendered: '', reference: '' })])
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
