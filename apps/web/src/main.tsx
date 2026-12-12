import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import './styles/global.css';
import Layout from './Layout';
import { LanguageProvider } from './i18n/LanguageProvider';
import { MenuPricesProvider } from './ui/MenuPricesProvider';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { CategoryPage } from './pages/CategoryPage';
import { CreditsPage } from './pages/CreditsPage';
import { ReservationPage } from './pages/ReservationPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RouteErrorPage } from './pages/RouteErrorPage';
import { hoursProblems } from '@lutong-bahay/shared/restaurant';

if (import.meta.env.DEV) {
  for (const p of hoursProblems()) console.error(`[restaurant.ts] ${p}`);
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/menu', element: <MenuPage /> },
      { path: '/menu/:category', element: <CategoryPage /> },
      { path: '/credits', element: <CreditsPage /> },
      { path: '/reservation/:code', element: <ReservationPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  // Admin area: its own layout (no public navbar/footer), downloaded only when visited.
  {
    path: '/admin/*',
    errorElement: <RouteErrorPage />,
    lazy: async () => ({ Component: (await import('./admin/AdminApp')).AdminApp }),
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <MenuPricesProvider>
        <RouterProvider router={router} />
      </MenuPricesProvider>
    </LanguageProvider>
  </StrictMode>,
);
