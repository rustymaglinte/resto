import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PASSWORD_MIN, type Role } from '@lutong-bahay/shared/roles';
import { usePageTitle } from '../ui/usePageTitle';
import { api, ApiError } from '../lib/api';
import { Field } from './Field';
import styles from './admin.module.css';

interface Account {
  id: string;
  name: string;
  email: string;
  role: Role;
  disabled: boolean;
  createdAt: string;
}

const EMPTY = { name: '', email: '', password: '' };
const dateFmt = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' });

/** Owner only: create staff accounts, disable/enable them, reset their passwords. */
export function StaffPage() {
  usePageTitle('Staff');
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setAccounts((await api<{ accounts: Account[] }>('/staff')).accounts);
      setLoadError(null);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, []);
  useEffect(() => {
    // Fetch on mount; setState happens after the await, not synchronously in the effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <section>
      <h1 className={styles.title}>Staff</h1>
      <p className={styles.lead}>
        Staff can sign in to handle reservations and orders. Only you, the owner, can add staff, disable their access or
        reset their passwords. Accounts are never deleted, so past records keep their author.
      </p>
      {notice && (
        <p className={styles.success} role="status">
          {notice}
        </p>
      )}

      <AddStaffForm
        onAdded={(name) => {
          setNotice(`${name} can now sign in at /admin.`);
          load();
        }}
      />

      <div className={styles.card}>
        <h2>Accounts</h2>
        {loadError && (
          <p className={styles.formError} role="alert">
            {loadError}
          </p>
        )}
        {!accounts && !loadError && <p>Loading…</p>}
        {accounts && (
          <ul className={styles.accountList}>
            {accounts.map((a) => (
              <AccountRow
                key={a.id}
                account={a}
                onChanged={(message) => {
                  setNotice(message);
                  load();
                }}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function AddStaffForm({ onAdded }: { onAdded: (name: string) => void }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await api('/staff', { method: 'POST', body: form });
      setForm(EMPTY);
      onAdded(form.name.trim());
    } catch (err) {
      const e = err as ApiError;
      if (e.status === 409) setErrors({ email: e.message });
      else if (Object.keys(e.fields).length) setErrors(e.fields);
      else setErrors({ form: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.card} onSubmit={submit} noValidate>
      <h2>Add a staff member</h2>
      <div className={styles.grid3}>
        <Field label="Name" autoComplete="off" value={form.name} error={errors.name} onChange={set('name')} />
        <Field label="Email" type="email" autoComplete="off" value={form.email} error={errors.email} onChange={set('email')} />
        <Field
          label="Temporary password"
          type="text"
          autoComplete="off"
          value={form.password}
          error={errors.password}
          hint={`At least ${PASSWORD_MIN} characters. Share it privately; they can change it under My account.`}
          onChange={set('password')}
        />
      </div>
      {errors.form && (
        <p className={styles.formError} role="alert">
          {errors.form}
        </p>
      )}
      <div>
        <button type="submit" className={styles.primary} disabled={busy}>
          {busy ? 'Adding…' : 'Add staff member'}
        </button>
      </div>
    </form>
  );
}

function AccountRow({ account: a, onChanged }: { account: Account; onChanged: (message: string) => void }) {
  const [resetting, setResetting] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, message: string) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      setResetting(false);
      setPassword('');
      onChanged(message);
    } catch (err) {
      const e = err as ApiError;
      setError(e.fields?.password ?? e.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = () => {
    if (!a.disabled && !window.confirm(`Disable ${a.name}? They will be signed out immediately.`)) return;
    run(
      () => api(`/staff/${a.id}/${a.disabled ? 'enable' : 'disable'}`, { method: 'POST' }),
      a.disabled ? `${a.name} can sign in again.` : `${a.name} has been disabled and signed out.`,
    );
  };

  const reset = (e: FormEvent) => {
    e.preventDefault();
    run(
      () => api(`/staff/${a.id}/password`, { method: 'POST', body: { password } }),
      `New password set for ${a.name}. They have been signed out.`,
    );
  };

  return (
    <li className={styles.accountRow}>
      <div className={styles.accountInfo}>
        <strong>{a.name}</strong>
        <span>{a.email}</span>
        <span className={styles.muted}>Added {dateFmt.format(new Date(a.createdAt))}</span>
      </div>
      <div className={styles.badges}>
        <span className={styles.badge}>{a.role === 'owner' ? 'Owner' : 'Staff'}</span>
        {a.disabled && <span className={`${styles.badge} ${styles.badgeOff}`}>Disabled</span>}
      </div>
      {a.role === 'staff' && (
        <div className={styles.rowActions}>
          <button type="button" className={styles.secondary} disabled={busy} onClick={() => setResetting((r) => !r)}>
            Reset password
          </button>
          <button type="button" className={styles.secondary} disabled={busy} onClick={toggle}>
            {a.disabled ? 'Enable' : 'Disable'}
          </button>
        </div>
      )}
      {resetting && (
        <form className={styles.resetForm} onSubmit={reset} noValidate>
          <Field
            label={`New password for ${a.name}`}
            type="text"
            autoComplete="off"
            value={password}
            error={error ?? undefined}
            hint={`At least ${PASSWORD_MIN} characters.`}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div>
            <button type="submit" className={styles.primary} disabled={busy}>
              Set password
            </button>
          </div>
        </form>
      )}
      {!resetting && error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
