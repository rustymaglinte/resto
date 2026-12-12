import { useState, type FormEvent } from 'react';
import { PASSWORD_MIN } from '@lutong-bahay/shared/roles';
import { usePageTitle } from '../ui/usePageTitle';
import { authClient, roleOf, useSession } from './authClient';
import { Field } from './Field';
import styles from './admin.module.css';

export function AccountPage() {
  usePageTitle('My account');
  const { data } = useSession();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string; form?: string }>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!data) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setDone(false);
    const errs: typeof errors = {};
    if (next.length < PASSWORD_MIN) errs.next = `Use at least ${PASSWORD_MIN} characters.`;
    if (confirm !== next) errs.confirm = 'The passwords do not match.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    const { error } = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: true, // sign out other devices
    });
    setBusy(false);
    if (error) {
      setErrors(
        error.code === 'INVALID_PASSWORD'
          ? { current: 'That is not your current password.' }
          : { form: error.message ?? 'Could not change the password.' },
      );
      return;
    }
    setCurrent('');
    setNext('');
    setConfirm('');
    setDone(true);
  };

  return (
    <section>
      <h1 className={styles.title}>My account</h1>
      <div className={styles.card}>
        <dl className={styles.details}>
          <dt>Name</dt>
          <dd>{data.user.name}</dd>
          <dt>Email</dt>
          <dd>{data.user.email}</dd>
          <dt>Role</dt>
          <dd>{roleOf(data.user) === 'owner' ? 'Owner' : 'Staff'}</dd>
        </dl>
      </div>

      <form className={styles.card} onSubmit={submit} noValidate>
        <h2>Change password</h2>
        <Field
          label="Current password"
          type="password"
          autoComplete="current-password"
          value={current}
          error={errors.current}
          onChange={(e) => setCurrent(e.target.value)}
        />
        <Field
          label="New password"
          type="password"
          autoComplete="new-password"
          value={next}
          error={errors.next}
          hint={`At least ${PASSWORD_MIN} characters.`}
          onChange={(e) => setNext(e.target.value)}
        />
        <Field
          label="Repeat new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          error={errors.confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {errors.form && (
          <p className={styles.formError} role="alert">
            {errors.form}
          </p>
        )}
        {done && (
          <p className={styles.success} role="status">
            Password changed. Your other devices have been signed out.
          </p>
        )}
        <div>
          <button type="submit" className={styles.primary} disabled={busy}>
            {busy ? 'Saving…' : 'Change password'}
          </button>
        </div>
      </form>
    </section>
  );
}
