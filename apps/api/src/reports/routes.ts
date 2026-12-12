import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import type { Auth } from '../auth/auth.ts';
import { requireAuth, requireRole } from '../auth/middleware.ts';
import type { Db } from '../db/client.ts';
import { sendFieldErrors } from '../validation.ts';
import { itemsCsv, ordersCsv, salesReport } from './reports.ts';

const MAX_DAYS = 366;
const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a YYYY-MM-DD date.');
const rangeSchema = z
  .object({ from: ISO_DATE, to: ISO_DATE })
  .refine((r) => r.from <= r.to, { message: '"From" must be on or before "to".', path: ['to'] })
  .refine((r) => (Date.parse(r.to) - Date.parse(r.from)) / 86_400_000 < MAX_DAYS, {
    message: `Pick a range of at most ${MAX_DAYS} days.`,
    path: ['to'],
  });

function range(req: Request, res: Response) {
  const parsed = rangeSchema.safeParse(req.query);
  if (parsed.success) return parsed.data;
  const fields: Record<string, string> = {};
  for (const issue of parsed.error.issues) fields[String(issue.path[0] ?? 'from')] ??= issue.message;
  sendFieldErrors(res, fields);
  return null;
}

/**
 * Owner-only reports. Dates are Manila calendar days, inclusive.
 *   GET /api/admin/reports/sales?from=&to=        totals, by day, by payment method, by dish
 *   GET /api/admin/reports/orders.csv?from=&to=   one row per order (for the accountant)
 *   GET /api/admin/reports/items.csv?from=&to=    one row per order line
 */
export function reportsRouter(auth: Auth, db: Db): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole('owner'));
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.get('/sales', async (req, res) => {
    const r = range(req, res);
    if (!r) return;
    res.json(await salesReport(db, r.from, r.to));
  });

  for (const [name, build] of [
    ['orders', ordersCsv],
    ['items', itemsCsv],
  ] as const) {
    router.get(`/${name}.csv`, async (req, res) => {
      const r = range(req, res);
      if (!r) return;
      const csv = await build(db, r.from, r.to);
      res.set('Content-Type', 'text/csv; charset=utf-8');
      res.set('Content-Disposition', `attachment; filename="lutong-bahay-${name}-${r.from}-to-${r.to}.csv"`);
      // BOM so Excel opens accented names (and ₱) correctly.
      res.send('\uFEFF' + csv);
    });
  }

  return router;
}
