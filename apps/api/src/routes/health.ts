import { Router } from 'express';

/**
 * GET /api/health: 200 when the API and its database are working, 503 when the database is not.
 * Railway's health check and uptime monitors call this.
 */
export function healthRouter(checkDb: () => Promise<void>): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
      await checkDb();
      res.json({ status: 'ok', db: 'ok' });
    } catch (err) {
      console.error('[health] database check failed:', err instanceof Error ? err.message : err);
      res.status(503).json({ status: 'error', db: 'unreachable' });
    }
  });
  return router;
}
