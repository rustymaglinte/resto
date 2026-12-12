import { useEffect, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { restaurant } from '@lutong-bahay/shared/restaurant';
import { UNAUTHORIZED_EVENT } from '../lib/api';
import { authClient, roleOf, useSession } from './authClient';
import styles from './admin.module.css';

/** Shell for signed-in admin pages. Sends visitors without a session to the login page. */
export function AdminLayout() {
  const { data, isPending, refetch } = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  // A request was refused as signed out: re-check the session. If it's really gone (expired, password
  // reset, account disabled), the redirect below sends the user to sign in, then back to this page.
  useEffect(() => {
    const recheck = () => void refetch();
    window.addEventListener(UNAUTHORIZED_EVENT, recheck);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, recheck);
  }, [refetch]);

  if (isPending) return <p className={styles.loading}>Loading…</p>;
  if (!data) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const role = roleOf(data.user);
  const signOut = async () => {
    await authClient.signOut();
    void navigate('/admin/login', { replace: true });
  };

  return (
    <div className={styles.shell}>
      <header className={styles.bar}>
        <Link to="/admin" className={styles.brand}>
          {restaurant.name} <span>Admin</span>
        </Link>
        <nav aria-label="Admin" className={styles.nav}>
          <NavLink to="/admin" end>
            Dashboard
          </NavLink>
          <NavLink to="/admin/reservations">Reservations</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/menu">Menu</NavLink>
          {role === 'owner' && <NavLink to="/admin/reports">Reports</NavLink>}
          {role === 'owner' && <NavLink to="/admin/staff">Staff</NavLink>}
          <NavLink to="/admin/account">My account</NavLink>
        </nav>
        <div className={styles.who}>
          <span>
            {data.user.name} <em>{role === 'owner' ? 'Owner' : 'Staff'}</em>
          </span>
          <button type="button" className={styles.linkButton} onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>
      <main id="main" className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}

/** Renders its children for the owner only; staff who open the URL directly are sent to the dashboard. */
AdminLayout.OwnerOnly = function OwnerOnly({ children }: { children: ReactNode }) {
  const { data } = useSession();
  if (!data || roleOf(data.user) !== 'owner') return <Navigate to="/admin" replace />;
  return children;
};
