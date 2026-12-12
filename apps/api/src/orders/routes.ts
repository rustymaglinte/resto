import { Router, type Response } from 'express';
import { z } from 'zod';
import { MAX_AMOUNT } from '@lutong-bahay/shared/money';
import {
  MAX_QUANTITY,
  ORDER_NOTE_MAX,
  ORDER_TYPES,
  PAYMENT_METHODS,
  TABLE_LABEL_MAX,
  VOID_REASON_MIN,
} from '@lutong-bahay/shared/orders';
import type { Role } from '@lutong-bahay/shared/roles';
import type { Auth } from '../auth/auth.ts';
import { requireAuth, requireRole, sessionOf } from '../auth/middleware.ts';
import type { Db } from '../db/client.ts';
import { parseBody, sendFieldErrors } from '../validation.ts';
import { addItem, getOrder, listOrders, openOrder, payOrder, setItemQuantity, updateDetails, voidOrder, type Refusal } from './orders.ts';

const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a YYYY-MM-DD date.');
const uuid = z.uuid();
const amount = z.number().int().positive().max(MAX_AMOUNT);

const openSchema = z.object({
  type: z.enum(ORDER_TYPES),
  tableLabel: z.string().trim().max(TABLE_LABEL_MAX).optional(),
  note: z.string().trim().max(ORDER_NOTE_MAX).optional(),
});
const detailsSchema = z
  .object({
    type: z.enum(ORDER_TYPES),
    tableLabel: z.string().trim().max(TABLE_LABEL_MAX).nullable(),
    note: z.string().trim().max(ORDER_NOTE_MAX).nullable(),
  })
  .partial();
const addItemSchema = z.object({
  menuItemId: z.string().min(1).max(100),
  quantity: z.number().int().min(1).max(MAX_QUANTITY).default(1),
  note: z.string().trim().max(ORDER_NOTE_MAX).optional(),
});
const quantitySchema = z.object({ quantity: z.number().int().min(0).max(MAX_QUANTITY) });
const paySchema = z.object({
  payments: z
    .array(
      z.object({
        method: z.enum(PAYMENT_METHODS),
        amount,
        tendered: amount.optional(),
        reference: z.string().trim().max(100).optional(),
      }),
    )
    .min(1)
    .max(10),
});
const voidSchema = z.object({
  reason: z.string().trim().min(VOID_REASON_MIN, 'Please give a reason for voiding.').max(300),
});

/**
 * POS orders (owner and staff):
 *   GET    /api/admin/orders?status=open | ?date=YYYY-MM-DD
 *   POST   /api/admin/orders                         { type, tableLabel?, note? }   open an order
 *   GET    /api/admin/orders/:id                     lines, payments, history
 *   PATCH  /api/admin/orders/:id                     { type?, tableLabel?, note? }   open orders only
 *   POST   /api/admin/orders/:id/items               { menuItemId, quantity?, note? }
 *   PATCH  /api/admin/orders/:id/items/:itemId       { quantity }  (0 removes the line)
 *   POST   /api/admin/orders/:id/pay                 { payments: [{ method, amount, tendered?, reference? }] }
 *   POST   /api/admin/orders/:id/void                { reason }  paid orders: owner only
 * Every change returns the full order.
 */
export function adminOrdersRouter(auth: Auth, db: Db): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole('owner', 'staff'));
  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  /** Sends the full order after a change, or the refusal. */
  async function reply(res: Response, result: { ok: true; order: { id: string } } | Refusal, status = 200) {
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(status).json({ order: await getOrder(db, result.order.id) });
  }

  /** 404s ids that aren't UUIDs before they reach the database. */
  router.param('id', (_req, res, next, id) => {
    if (!uuid.safeParse(id).success) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    next();
  });

  router.get('/', async (req, res) => {
    if (req.query.date !== undefined) {
      const date = ISO_DATE.safeParse(req.query.date);
      if (!date.success) return sendFieldErrors(res, { date: date.error.issues[0].message });
      res.json({ orders: await listOrders(db, { date: date.data }) });
    } else {
      res.json({ orders: await listOrders(db, { status: 'open' }) });
    }
  });

  router.post('/', async (req, res) => {
    const body = parseBody(openSchema, req.body, res);
    if (!body) return;
    const order = await openOrder(db, body, sessionOf(res).user.id);
    await reply(res, { ok: true, order }, 201);
  });

  router.get('/:id', async (req, res) => {
    const order = await getOrder(db, req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order });
  });

  router.patch('/:id', async (req, res) => {
    const body = parseBody(detailsSchema, req.body, res);
    if (!body) return;
    await reply(res, await updateDetails(db, req.params.id, body, sessionOf(res).user.id));
  });

  router.post('/:id/items', async (req, res) => {
    const body = parseBody(addItemSchema, req.body, res);
    if (!body) return;
    await reply(res, await addItem(db, req.params.id, body, sessionOf(res).user.id));
  });

  router.patch('/:id/items/:itemId', async (req, res) => {
    const body = parseBody(quantitySchema, req.body, res);
    if (!body) return;
    if (!uuid.safeParse(req.params.itemId).success) {
      res.status(404).json({ error: 'That line is not on this order.' });
      return;
    }
    await reply(res, await setItemQuantity(db, req.params.id, req.params.itemId, body.quantity, sessionOf(res).user.id));
  });

  router.post('/:id/pay', async (req, res) => {
    const body = parseBody(paySchema, req.body, res);
    if (!body) return;
    await reply(res, await payOrder(db, req.params.id, body.payments, sessionOf(res).user.id));
  });

  router.post('/:id/void', async (req, res) => {
    const body = parseBody(voidSchema, req.body, res);
    if (!body) return;
    const { user } = sessionOf(res);
    await reply(res, await voidOrder(db, req.params.id, body.reason, { id: user.id, role: user.role as Role }));
  });

  return router;
}
