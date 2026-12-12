import type { ReactNode } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { restaurant } from '@lutong-bahay/shared/restaurant';
import { authClient, roleOf, useSession } from './authClient';
import styles from './admin.module.css';

/** Shell for signed-in admin pages. Sends visitors without a session to the login page. */
export function AdminLayout() {
  const { data, isPending } = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  if (isPending) return <p className={styles.loading}>Loading…</p>;
  if (!data) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const role = roleOf(data.user);
  const signOut = async () => {
    await authClient.signOut();
    navigate('/admin/login', { replace: true });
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
