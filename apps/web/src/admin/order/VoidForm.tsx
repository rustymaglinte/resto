import { useState, type FormEvent } from 'react';
import { VOID_REASON_MIN } from '@lutong-bahay/shared/orders';
import styles from '../admin.module.css';

export function VoidForm({ paid, busy, onVoid, onCancel }: { paid: boolean; busy: boolean; onVoid: (reason: string) => void; onCancel: () => void }) {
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
