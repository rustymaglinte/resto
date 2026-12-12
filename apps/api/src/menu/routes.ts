import { Router } from 'express';
import { z } from 'zod';
import { MAX_AMOUNT } from '@lutong-bahay/shared/money';
import type { Role } from '@lutong-bahay/shared/roles';
import type { Auth } from '../auth/auth.ts';
import { requireAuth, requireRole, sessionOf } from '../auth/middleware.ts';
import type { Db } from '../db/client.ts';
import { parseBody } from '../validation.ts';
import { listMenu, menuView, updateMenuItem } from './menu.ts';

/** GET /api/menu: current prices and availability for the public menu pages. */
export function publicMenuRouter(db: Db): Router {
  const router = Router();
  router.get('/', async (_req, res) => {
    // Short cache: price changes show up within a minute.
    res.set('Cache-Control', 'public, max-age=60');
    const items = (await listMenu(db)).filter((m) => m.active);
    res.json({ items: items.map((m) => ({ id: m.id, priceCentavos: m.priceCentavos, available: m.available })) });
  });
  return router;
}

const changesSchema = z
  .object({
    // At least ₱0.01: a ₱0 order can't be paid. Give something away by voiding its line instead (logged).
    priceCentavos: z.number().int().min(1).max(MAX_AMOUNT),
    available: z.boolean(),
    active: z.boolean(),
  })
  .partial()
  .refine((c) => Object.keys(c).length > 0, 'Nothing to change.');

/**
 * Admin menu:
 *   GET   /api/admin/menu        every dish, including ones taken off the menu
 *   PATCH /api/admin/menu/:id    { priceCentavos?, available?, active? }
 * Staff may only mark dishes sold out / available; prices and the menu itself are the owner's.
 */
export function adminMenuRouter(auth: Auth, db: Db): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole('owner', 'staff'));

  router.get('/', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ items: (await listMenu(db)).map(menuView) });
  });

  router.patch('/:id', async (req, res) => {
    const changes = parseBody(changesSchema, req.body, res);
    if (!changes) return;
    const { user } = sessionOf(res);
    const ownerOnly = changes.priceCentavos !== undefined || changes.active !== undefined;
    if (ownerOnly && user.role !== ('owner' satisfies Role)) {
      res.status(403).json({ error: 'Only the owner can change prices or the menu.' });
      return;
    }
    const item = await updateMenuItem(db, String(req.params.id), changes, user.id);
    if (!item) {
      res.status(404).json({ error: 'Dish not found.' });
      return;
    }
    res.json({ item: menuView(item) });
  });

  return router;
}
