// Database tables, defined with Drizzle. After changing this file, run `npm run db:generate`
// to write a migration into apps/api/drizzle/, then `npm run db:migrate` to apply it.
// Column names are camelCase here and snake_case in Postgres (see `casing` in db/client.ts).
//
// Tables arrive with the features that need them: auth (phase 2), reservations (phase 3),
// menu prices and orders (phase 4).
import { sql } from 'drizzle-orm';
import { boolean, check, date, index, pgEnum, pgTable, smallint, text, time, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { STATUSES } from '@lutong-bahay/shared/reservation';

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ─── Auth (Better Auth core tables + admin plugin columns) ──────────────────────────────────
// Shapes must match what Better Auth expects; see https://better-auth.com/docs/concepts/database

/** Admin accounts: the owner and staff. Never deleted, only disabled (`banned`), so records keep their author. */
export const user = pgTable(
  'user',
  {
    id: text().primaryKey(),
    name: text().notNull(),
    email: text().notNull().unique(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    // admin plugin
    /** 'owner' | 'staff' (see @lutong-bahay/shared/roles). */
    role: text().notNull().default('staff'),
    /** true = account disabled by the owner; can't sign in. */
    banned: boolean().notNull().default(false),
    banReason: text(),
    banExpires: timestamp({ withTimezone: true }),
  },
  (t) => [
    // Exactly one owner, enforced by the database itself.
    uniqueIndex('user_single_owner').on(t.role).where(sql`${t.role} = 'owner'`),
  ],
);

export const session = pgTable(
  'session',
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull().unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    // admin plugin
    impersonatedBy: text(),
  },
  (t) => [index('session_user_id_idx').on(t.userId)],
);

/** Login methods per user; for email + password, holds the password hash. */
export const account = pgTable(
  'account',
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('account_user_id_idx').on(t.userId)],
);

export const verification = pgTable(
  'verification',
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('verification_identifier_idx').on(t.identifier)],
);

// ─── Reservations ──────────────────────────────────────────────────────────────────────────

export const reservationStatus = pgEnum('reservation_status', STATUSES);

/** Table bookings made by guests on the site. Never deleted; the status records what happened. */
export const reservation = pgTable(
  'reservation',
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Public reference the guest uses to check their booking, e.g. K7Q9X3MP (shown as K7Q9-X3MP). */
    code: text().notNull().unique(),
    name: text().notNull(),
    email: text(),
    phone: text().notNull(),
    /** Restaurant-local (Manila) date and time of the booking. */
    date: date({ mode: 'string' }).notNull(),
    time: time().notNull(),
    guests: smallint().notNull(),
    occasion: text(),
    notes: text(),
    status: reservationStatus().notNull().default('pending'),
    /** Internal note for the team; never shown to the guest. */
    adminNote: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('reservation_date_time_idx').on(t.date, t.time),
    index('reservation_status_date_idx').on(t.status, t.date),
    check('reservation_guests_range', sql`${t.guests} between 1 and 100`),
  ],
);

/** History of each reservation: created (by the guest), then every status change and who made it. */
export const reservationEvent = pgTable(
  'reservation_event',
  {
    id: uuid().primaryKey().defaultRandom(),
    reservationId: uuid()
      .notNull()
      .references(() => reservation.id),
    status: reservationStatus().notNull(),
    /** Admin who made the change; null when the guest created the booking. */
    actorId: text().references(() => user.id),
    note: text(),
    createdAt: createdAt(),
  },
  (t) => [index('reservation_event_reservation_idx').on(t.reservationId, t.createdAt)],
);
