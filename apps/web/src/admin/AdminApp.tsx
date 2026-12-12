import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AccountPage } from './AccountPage';
import { AdminLayout } from './AdminLayout';
import { DashboardPage } from './DashboardPage';
import { DishEditorPage } from './DishEditorPage';
import { LoginPage } from './LoginPage';
import { MenuPage } from './MenuPage';
import { OrderPage } from './OrderPage';
import { OrdersPage } from './OrdersPage';
import { ReportsPage } from './ReportsPage';
import { ReservationsPage } from './ReservationsPage';
import { StaffPage } from './StaffPage';

/**
 * Everything under /admin. Loaded on demand (see main.tsx), so the public site never downloads it.
 * The admin area is English only.
 */
export function AdminApp() {
  // Keep admin pages out of search engines.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const lang = document.documentElement.lang;
    document.documentElement.lang = 'en';
    return () => {
      meta.remove();
      document.documentElement.lang = lang;
    };
  }, []);

  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="reservations" element={<ReservationsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderPage />} />
        <Route path="menu" element={<MenuPage />} />
        <Route path="menu/:id" element={<AdminLayout.OwnerOnly><DishEditorPage /></AdminLayout.OwnerOnly>} />
        <Route path="reports" element={<AdminLayout.OwnerOnly><ReportsPage /></AdminLayout.OwnerOnly>} />
        <Route path="staff" element={<AdminLayout.OwnerOnly><StaffPage /></AdminLayout.OwnerOnly>} />
        <Route path="account" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
