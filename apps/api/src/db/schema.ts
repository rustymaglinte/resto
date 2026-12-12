// Database tables, defined with Drizzle. After changing this file, run `npm run db:generate`
// to write a migration into apps/api/drizzle/, then `npm run db:migrate` to apply it.
// Column names are camelCase here and snake_case in Postgres (see `casing` in db/client.ts).
//
// Money columns are integer centavos (₱1.00 = 100), named *Centavos.
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import type { DishCopyByLang } from '@lutong-bahay/shared/menu';
import { MAX_AMOUNT } from '@lutong-bahay/shared/money';
import { MAX_QUANTITY, ORDER_STATUSES, ORDER_TYPES, PAYMENT_METHODS } from '@lutong-bahay/shared/orders';
import { STATUSES } from '@lutong-bahay/shared/reservation';

/** Raw bytes (Postgres bytea); node-postgres reads and writes them as Buffers. */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });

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

// ─── Menu ──────────────────────────────────────────────────────────────────────────────────

/**
 * Every dish: price, availability and the content shown on the website (both languages).
 * The starting menu (packages/shared/src/menu/) fills in missing dishes and missing content on startup;
 * after that, Admin → Menu manages them and nothing overwrites those edits.
 */
export const menuItem = pgTable(
  'menu_item',
  {
    id: text().primaryKey(),
    name: text().notNull(),
    category: text().notNull(),
    priceCentavos: integer().notNull(),
    /** false = sold out today (staff can toggle). Still on the menu, but can't be ordered. */
    available: boolean().notNull().default(true),
    /** false = taken off the menu (owner only). Kept so past orders still point at it. */
    active: boolean().notNull().default(true),
    sortOrder: integer().notNull().default(0),
    /** false = POS only (e.g. add-ons, staff meals): orderable, but not listed on the website. */
    showOnWebsite: boolean().notNull().default(true),
    /** The dish featured on the home page for its category; at most one per category (index below). */
    signature: boolean().notNull().default(false),
    /** Photo key: a file in apps/web/src/assets/images/dishes/ (without .webp), shipped with the site. */
    photo: text(),
    /** A photo uploaded in Admin → Menu (dish_photo); takes precedence over `photo`. Neither = "photo coming soon". */
    photoId: uuid().references((): AnyPgColumn => dishPhoto.id, { onDelete: 'set null' }),
    /** Website text, English required, Filipino optional (empty fields fall back to English). null = not written yet. */
    copy: jsonb().$type<DishCopyByLang>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('menu_item_price_range', sql`${t.priceCentavos} between 0 and ${sql.raw(String(MAX_AMOUNT))}`),
    uniqueIndex('menu_item_one_signature_per_category').on(t.category).where(sql`${t.signature}`),
  ],
);

/**
 * Dish photos uploaded in Admin → Menu, stored in the database itself: re-encoded by the server to a
 * ~50–150 KB WebP at the dish card's shape, so the table stays small. Served at /api/photos/<id>.webp;
 * a new upload gets a new id (and URL), so browsers can cache each one forever.
 */
export const dishPhoto = pgTable(
  'dish_photo',
  {
    id: uuid().primaryKey().defaultRandom(),
    menuItemId: text()
      .notNull()
      .references(() => menuItem.id),
    data: bytea().notNull(),
    contentType: text().notNull(),
    width: integer().notNull(),
    height: integer().notNull(),
    byteSize: integer().notNull(),
    uploadedBy: text()
      .notNull()
      .references(() => user.id),
    createdAt: createdAt(),
  },
  (t) => [index('dish_photo_menu_item_idx').on(t.menuItemId)],
);

// ─── Orders (POS) ──────────────────────────────────────────────────────────────────────────

export const orderType = pgEnum('order_type', ORDER_TYPES);
export const orderStatus = pgEnum('order_status', ORDER_STATUSES);
export const paymentMethod = pgEnum('payment_method', PAYMENT_METHODS);

/**
 * A bill. open → paid, or voided (with a reason). Paid and void orders are never edited or deleted,
 * so the record of every sale stays intact for accounting.
 */
export const posOrder = pgTable(
  'pos_order',
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Short running number shown to staff and on reports: #1, #2, … */
    number: integer().notNull().unique().generatedAlwaysAsIdentity(),
    type: orderType().notNull(),
    tableLabel: text(),
    note: text(),
    status: orderStatus().notNull().default('open'),
    /** Sum of the lines, kept up to date in the same transaction as every line change. */
    totalCentavos: integer().notNull().default(0),
    openedBy: text()
      .notNull()
      .references(() => user.id),
    openedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    paidBy: text().references(() => user.id),
    paidAt: timestamp({ withTimezone: true }),
    voidedBy: text().references(() => user.id),
    voidedAt: timestamp({ withTimezone: true }),
    voidReason: text(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('pos_order_status_idx').on(t.status, t.openedAt),
    index('pos_order_paid_at_idx').on(t.paidAt),
    check('pos_order_total_range', sql`${t.totalCentavos} >= 0`),
  ],
);

/** One line of an order. Name and price are copied from the menu when added, so later menu changes don't rewrite history. */
export const orderItem = pgTable(
  'order_item',
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid()
      .notNull()
      .references(() => posOrder.id),
    menuItemId: text()
      .notNull()
      .references(() => menuItem.id),
    name: text().notNull(),
    unitPriceCentavos: integer().notNull(),
    quantity: integer().notNull(),
    note: text(),
    addedBy: text()
      .notNull()
      .references(() => user.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('order_item_order_idx').on(t.orderId),
    check('order_item_quantity_range', sql`${t.quantity} between 1 and ${sql.raw(String(MAX_QUANTITY))}`),
    check('order_item_price_range', sql`${t.unitPriceCentavos} >= 0`),
  ],
);

/** Money received for an order. A bill can be split across several payments; together they equal the total. */
export const payment = pgTable(
  'payment',
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid()
      .notNull()
      .references(() => posOrder.id),
    method: paymentMethod().notNull(),
    amountCentavos: integer().notNull(),
    /** Cash only: what the customer handed over. Change given = tendered − amount. */
    tenderedCentavos: integer(),
    reference: text(),
    receivedBy: text()
      .notNull()
      .references(() => user.id),
    createdAt: createdAt(),
  },
  (t) => [
    index('payment_order_idx').on(t.orderId),
    check('payment_amount_positive', sql`${t.amountCentavos} > 0`),
    check('payment_tendered_covers', sql`${t.tenderedCentavos} is null or ${t.tenderedCentavos} >= ${t.amountCentavos}`),
  ],
);

// ─── Audit log ─────────────────────────────────────────────────────────────────────────────

/**
 * Append-only record of money-related actions: price changes, order lines added/changed/removed,
 * payments, voids. Who, what, when, and the before/after values.
 */
export const auditLog = pgTable(
  'audit_log',
  {
    id: uuid().primaryKey().defaultRandom(),
    actorId: text().references(() => user.id),
    /** e.g. 'menu.update', 'order.item_added', 'order.paid', 'order.voided' */
    action: text().notNull(),
    entityType: text().notNull(),
    entityId: text().notNull(),
    details: jsonb().$type<Record<string, unknown>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [index('audit_log_entity_idx').on(t.entityType, t.entityId, t.createdAt), index('audit_log_created_idx').on(t.createdAt)],
);
