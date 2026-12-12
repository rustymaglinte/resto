import { Router } from 'express';
import { z } from 'zod';
import { normalizeCode, NOTES_MAX, STATUSES } from '@lutong-bahay/shared/reservation';
import type { Auth } from '../auth/auth.ts';
import { requireAuth, requireRole, sessionOf } from '../auth/middleware.ts';
import type { Db } from '../db/client.ts';
import { rateLimit } from '../rate-limit.ts';
import { parseBody, sendFieldErrors } from '../validation.ts';
import {
  adminView,
  changeStatus,
  counts,
  createReservation,
  findByCode,
  findById,
  history,
  listForDate,
  listPending,
  publicView,
  setAdminNote,
} from './reservations.ts';

// Shape only (strings, sensible size caps); the booking rules themselves are in shared validate().
const str = (max: number) => z.string().max(max * 4).default('');
const bookingSchema = z.object({
  name: str(100),
  email: str(254),
  phone: str(30),
  date: str(10),
  time: str(5),
  guests: z.union([z.string(), z.number()]).transform(String).default(''),
  occasion: str(50),
  notes: str(NOTES_MAX),
});

/**
 * Public reservation endpoints (no sign-in):
 *   POST /api/reservations          book a table → 201 { reservation: { code, … } }, status pending
 *   GET  /api/reservations/:code    the guest's status page data
 */
export function publicReservationsRouter(db: Db, { limit = true } = {}): Router {
  const router = Router();
  // Generous for real guests, tight enough to stop a script filling the book.
  const bookingLimit = rateLimit({ windowMs: 10 * 60_000, max: 10, enabled: limit });
  const lookupLimit = rateLimit({ windowMs: 60_000, max: 30, enabled: limit });

  router.post('/', bookingLimit, async (req, res) => {
    const body = parseBody(bookingSchema, req.body, res);
    if (!body) return;
    const result = await createReservation(db, body);
    if ('errors' in result) return sendFieldErrors(res, result.errors);
    res.status(201).json({ reservation: publicView(result.reservation) });
  });

  router.get('/:code', lookupLimit, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const code = normalizeCode(String(req.params.code));
    const row = code && (await findByCode(db, code));
    if (!row) {
      res.status(404).json({ error: 'We could not find a reservation with that code.' });
      return;
    }
    res.json({ reservation: publicView(row) });
  });

  return router;
}

const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a YYYY-MM-DD date.');

/**
 * Admin reservation endpoints (owner and staff):
 *   GET  /api/admin/reservations?view=pending        upcoming bookings waiting for a decision
 *   GET  /api/admin/reservations?date=YYYY-MM-DD     every booking on that date
 *        (both include `counts` for the dashboard)
 *   GET  /api/admin/reservations/:id                 one booking with its history
 *   POST /api/admin/reservations/:id/status          { status, expected?, note? }
 *   POST /api/admin/reservations/:id/note            { note }  internal note
 */
export function adminReservationsRouter(auth: Auth, db: Db): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole('owner', 'staff'));

  router.get('/', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const date = req.query.date;
    let rows;
    if (date !== undefined) {
      const parsed = ISO_DATE.safeParse(date);
      if (!parsed.success) return sendFieldErrors(res, { date: parsed.error.issues[0].message });
      rows = await listForDate(db, parsed.data);
    } else {
      rows = await listPending(db);
    }
    res.json({ reservations: rows.map(adminView), counts: await counts(db) });
  });

  const uuid = z.uuid();
  async function load(id: string) {
    return uuid.safeParse(id).success ? findById(db, id) : undefined;
  }

  router.get('/:id', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const row = await load(String(req.params.id));
    if (!row) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    res.json({ reservation: adminView(row), history: await history(db, row.id) });
  });

  const statusSchema = z.object({
    status: z.enum(STATUSES),
    /** The status the admin saw; if it changed meanwhile, the request is refused (409). */
    expected: z.enum(STATUSES).optional(),
    note: z.string().trim().max(500).optional(),
  });

  router.post('/:id/status', async (req, res) => {
    const body = parseBody(statusSchema, req.body, res);
    if (!body) return;
    const id = String(req.params.id);
    if (!uuid.safeParse(id).success) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    const result = await changeStatus(db, { id, to: body.status, expected: body.expected, note: body.note, actorId: sessionOf(res).user.id });
    if (result.ok) {
      res.json({ reservation: adminView(result.reservation) });
    } else if (result.reason === 'not_found') {
      res.status(404).json({ error: 'Reservation not found.' });
    } else if (result.reason === 'conflict') {
      res.status(409).json({ error: 'Someone else just updated this reservation. The list has been refreshed.', current: result.current });
    } else {
      res.status(409).json({ error: `A ${result.current} reservation can't be marked ${body.status}.`, current: result.current });
    }
  });

  router.post('/:id/note', async (req, res) => {
    const body = parseBody(z.object({ note: z.string().max(1000) }), req.body, res);
    if (!body) return;
    const id = String(req.params.id);
    const row = uuid.safeParse(id).success ? await setAdminNote(db, id, body.note) : undefined;
    if (!row) {
      res.status(404).json({ error: 'Reservation not found.' });
      return;
    }
    res.json({ reservation: adminView(row) });
  });

  return router;
}
