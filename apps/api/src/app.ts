import express, { type ErrorRequestHandler } from 'express';
import { healthRouter } from './routes/health.ts';

/** What the app needs from the outside world, passed in so tests can supply fakes. */
export interface AppDeps {
  checkDb: () => Promise<void>;
}

/** Builds the Express app without starting it (index.ts listens; tests use supertest). */
export function createApp(deps: AppDeps) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  const api = express.Router();
  api.use('/health', healthRouter(deps.checkDb));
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
