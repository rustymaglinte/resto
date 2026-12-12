import { randomInt } from 'node:crypto';
import { and, asc, count, eq, sql, sum } from 'drizzle-orm';
import {
  transitionProblem,
  CODE_ALPHABET,
  CODE_LENGTH,
  restaurantNow,
  validate,
  type Errors,
  type Form,
  type Status,
} from '@lutong-bahay/shared/reservation';
import type { AdminReservation, PublicReservation, ReservationCounts, ReservationHistoryEntry } from '@lutong-bahay/shared/api';
import type { Db } from '../db/client.ts';
import { refuse, type Refusal } from '../result.ts';
import { reservation, reservationEvent, user } from '../db/schema.ts';

export type ReservationRow = typeof reservation.$inferSelect;

/** Random reference code from the unambiguous alphabet (31^8 ≈ 850 billion possibilities). */
export function generateCode(): string {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}

/** Postgres returns time as "19:00:00"; the app uses "19:00". */
const hhmm = (t: string) => t.slice(0, 5);

/** What the guest sees on their status page: no contact details, nothing internal. */
export function publicView(r: ReservationRow): PublicReservation {
  return {
    code: r.code,
    firstName: r.name.split(/\s+/)[0],
    date: r.date,
    time: hhmm(r.time),
    guests: r.guests,
    status: r.status,
  };
}

/** What admins see. */
export function adminView(r: ReservationRow): AdminReservation {
  return {
    id: r.id,
    code: r.code,
    name: r.name,
    email: r.email,
    phone: r.phone,
    date: r.date,
    time: hhmm(r.time),
    guests: r.guests,
    occasion: r.occasion,
    notes: r.notes,
    status: r.status,
    adminNote: r.adminNote,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

/**
 * Checks a booking with the shared rules (the same ones the form uses), then saves it as pending.
 * Returns the field errors instead when the booking isn't valid.
 */
export async function createReservation(db: Db, form: Form): Promise<{ errors: Errors } | { reservation: ReservationRow }> {
  const errors = validate(form);
  if (Object.keys(errors).length) return { errors };

  const values = {
    name: form.name.trim(),
    email: form.email.trim().toLowerCase() || null,
    phone: form.phone.trim(),
    date: form.date,
    time: form.time,
    guests: Number(form.guests),
    occasion: form.occasion || null,
    notes: form.notes.trim() || null,
  };

  // A code collision is astronomically unlikely, but retry rather than fail if it happens.
  for (let attempt = 0; ; attempt++) {
    try {
      return await db.transaction(async (tx) => {
        const [row] = await tx.insert(reservation).values({ ...values, code: generateCode() }).returning();
        await tx.insert(reservationEvent).values({ reservationId: row.id, status: 'pending' });
        return { reservation: row };
      });
    } catch (err) {
      const unique = (err as { cause?: { code?: string } }).cause?.code === '23505';
      if (!unique || attempt >= 4) throw err;
    }
  }
}

export async function findByCode(db: Db, code: string) {
  const [row] = await db.select().from(reservation).where(eq(reservation.code, code));
  return row;
}

export async function findById(db: Db, id: string) {
  const [row] = await db.select().from(reservation).where(eq(reservation.id, id));
  return row;
}

/**
 * Bookings still waiting for a decision, oldest date first. Includes ones whose date has passed without
 * an answer, so they don't silently disappear: the screen shows them apart, to decline or cancel.
 */
export async function listPending(db: Db) {
  return db
    .select()
    .from(reservation)
    .where(eq(reservation.status, 'pending'))
    .orderBy(asc(reservation.date), asc(reservation.time), asc(reservation.createdAt));
}

/** Every booking on one date, by time. */
export async function listForDate(db: Db, date: string) {
  return db
    .select()
    .from(reservation)
    .where(eq(reservation.date, date))
    .orderBy(asc(reservation.time), asc(reservation.createdAt));
}

/** Numbers for the dashboard. */
export async function counts(db: Db): Promise<ReservationCounts> {
  const today = restaurantNow().date;
  const [pending] = await db.select({ n: count() }).from(reservation).where(eq(reservation.status, 'pending'));
  const [todayRow] = await db
    .select({ bookings: count(), guests: sum(reservation.guests) })
    .from(reservation)
    .where(and(eq(reservation.date, today), sql`${reservation.status} in ('pending', 'confirmed')`));
  return {
    pending: pending.n,
    today: { date: today, bookings: todayRow.bookings, guests: Number(todayRow.guests ?? 0) },
  };
}

export type ChangeResult = { ok: true; reservation: ReservationRow } | Refusal;

/**
 * Moves a booking to a new status and records who did it. Only allowed transitions succeed, and
 * only from the status the admin was looking at, so two people acting at once can't both win.
 */
export async function changeStatus(
  db: Db,
  { id, to, actorId, note, expected }: { id: string; to: Status; actorId: string; note?: string; expected?: Status },
): Promise<ChangeResult> {
  return db.transaction(async (tx) => {
    const [current] = await tx.select().from(reservation).where(eq(reservation.id, id)).for('update');
    if (!current) return refuse(404, 'Reservation not found.');
    if (expected && current.status !== expected) {
      return refuse(409, 'Someone else just updated this reservation. The list has been refreshed.');
    }
    const problem = transitionProblem({ ...current, time: hhmm(current.time) }, to);
    if (problem) return refuse(409, problem);
    const [updated] = await tx.update(reservation).set({ status: to }).where(eq(reservation.id, id)).returning();
    await tx.insert(reservationEvent).values({ reservationId: id, status: to, actorId, note: note || null });
    return { ok: true, reservation: updated };
  });
}

export async function setAdminNote(db: Db, id: string, note: string) {
  const [row] = await db
    .update(reservation)
    .set({ adminNote: note.trim() || null })
    .where(eq(reservation.id, id))
    .returning();
  return row;
}

/** A booking's history, oldest first, with the admin's name for each change. */
export async function history(db: Db, id: string): Promise<ReservationHistoryEntry[]> {
  const rows = await db
    .select({
      status: reservationEvent.status,
      note: reservationEvent.note,
      createdAt: reservationEvent.createdAt,
      actorName: user.name,
    })
    .from(reservationEvent)
    .leftJoin(user, eq(user.id, reservationEvent.actorId))
    .where(eq(reservationEvent.reservationId, id))
    .orderBy(asc(reservationEvent.createdAt));
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), actorName: r.actorName ?? null }));
}
