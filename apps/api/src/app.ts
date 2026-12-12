import express, { type ErrorRequestHandler } from 'express';
import { toNodeHandler } from 'better-auth/node';
import type { Auth } from './auth/auth.ts';
import { sameOriginWrites } from './auth/middleware.ts';
import type { Db } from './db/client.ts';
import { adminMenuRouter, publicMenuRouter } from './menu/routes.ts';
import { adminOrdersRouter } from './orders/routes.ts';
import { reportsRouter } from './reports/routes.ts';
import { adminReservationsRouter, publicReservationsRouter } from './reservations/routes.ts';
import { healthRouter } from './routes/health.ts';
import { staffRouter } from './routes/staff.ts';

/** What the app needs from the outside world, passed in so tests can supply their own. */
export interface AppDeps {
  checkDb: () => Promise<void>;
  auth: Auth;
  db: Db;
  /** The public site URL (BETTER_AUTH_URL); writes from any other origin are rejected. */
  siteUrl: string;
  /** Rate limits on public endpoints. On by default; tests turn them off. */
  rateLimit?: boolean;
}

/** Builds the Express app without starting it (index.ts listens; tests use supertest). */
export function createApp(deps: AppDeps) {
  const app = express();
  app.disable('x-powered-by');

  // Better Auth's built-in admin endpoints stay closed: account management goes through
  // /api/staff, which adds our rules (e.g. the owner account can't be changed).
  app.use('/api/auth/admin', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  // Better Auth reads the raw request body itself, so it's mounted before express.json().
  app.all('/api/auth/{*path}', toNodeHandler(deps.auth));

  app.use(express.json({ limit: '100kb' }));

  const api = express.Router();
  api.use(sameOriginWrites(deps.siteUrl));
  api.use('/health', healthRouter(deps.checkDb));
  api.use('/staff', staffRouter(deps.auth, deps.db));
  api.use('/reservations', publicReservationsRouter(deps.db, { limit: deps.rateLimit ?? true }));
  api.use('/admin/reservations', adminReservationsRouter(deps.auth, deps.db));
  api.use('/menu', publicMenuRouter(deps.db));
  api.use('/admin/menu', adminMenuRouter(deps.auth, deps.db));
  api.use('/admin/orders', adminOrdersRouter(deps.auth, deps.db));
  api.use('/admin/reports', reportsRouter(deps.auth, deps.db));
  api.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use('/api', api);

  app.use(errorHandler);
  return app;
}

/** Turns thrown errors into JSON. Client mistakes (bad JSON, too large) keep their 4xx; anything else is a 500. */
const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const status: number = Number.isInteger(err?.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error('[api] unhandled error:', err);
  // Never echo internal error messages to clients; body-parser marks its safe-to-show messages with `expose`.
  const message = status === 500 ? 'Internal server error' : err.expose ? err.message : 'Bad request';
  res.status(status).json({ error: message });
};
