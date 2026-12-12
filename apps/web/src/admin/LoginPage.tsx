import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { restaurant } from '@lutong-bahay/shared/restaurant';
import { usePageTitle } from '../ui/usePageTitle';
import { authClient, useSession } from './authClient';
import { Field } from './Field';
import styles from './admin.module.css';

export function LoginPage() {
  usePageTitle('Admin sign in');
  const { data, isPending } = useSession();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/admin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isPending && data) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await authClient.signIn.email({ email, password });
    setBusy(false);
    if (!error) {
      void navigate(from, { replace: true });
      return;
    }
    // Better Auth returns 401 for a wrong email/password, 403 for a disabled account, 429 when rate limited.
    setError(
      error.status === 401
        ? 'Wrong email or password.'
        : error.status === 429
          ? 'Too many attempts. Please wait a minute and try again.'
          : (error.message ?? 'Sign in failed. Please try again.'),
    );
  };

  return (
    <main id="main" className={styles.loginPage}>
      <form className={styles.loginCard} onSubmit={submit}>
        <h1>
          {restaurant.name} <span>Admin</span>
        </h1>
        <Field label="Email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p className={styles.formError} role="alert">
            {error}
          </p>
        )}
        <button type="submit" className={styles.primary} disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className={styles.hint}>Forgot your password? Ask the owner to reset it.</p>
      </form>
    </main>
  );
}
