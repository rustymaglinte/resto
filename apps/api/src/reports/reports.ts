import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { PAYMENT_METHODS } from '@lutong-bahay/shared/orders';
import type { Db } from '../db/client.ts';
import { orderItem, payment, posOrder, user } from '../db/schema.ts';
import { manilaDate } from '../orders/orders.ts';

// Sums are bigint: Postgres integers stop at ₱21,474,836.47, which a year of sales passes easily.
// (Counts stay int.)

/**
 * Sales are counted on the Manila date the order was paid. An order that was paid and later voided
 * is not a sale; it's reported separately under `voidedAfterPayment`.
 */
const paidBetween = (from: string, to: string) =>
  and(sql`${manilaDate(posOrder.paidAt)} >= ${from}`, sql`${manilaDate(posOrder.paidAt)} <= ${to}`);

export async function salesReport(db: Db, from: string, to: string) {
  const inRange = paidBetween(from, to);

  const [totals] = await db
    .select({ orders: sql<number>`count(*)::int`, totalCentavos: sql<number>`coalesce(sum(${posOrder.totalCentavos}), 0)::bigint`.mapWith(Number) })
    .from(posOrder)
    .where(and(eq(posOrder.status, 'paid'), inRange));

  const [voided] = await db
    .select({ orders: sql<number>`count(*)::int`, totalCentavos: sql<number>`coalesce(sum(${posOrder.totalCentavos}), 0)::bigint`.mapWith(Number) })
    .from(posOrder)
    .where(and(eq(posOrder.status, 'void'), inRange));

  const byDay = await db
    .select({
      date: manilaDate(posOrder.paidAt),
      orders: sql<number>`count(*)::int`,
      totalCentavos: sql<number>`sum(${posOrder.totalCentavos})::bigint`.mapWith(Number),
    })
    .from(posOrder)
    .where(and(eq(posOrder.status, 'paid'), inRange))
    .groupBy(manilaDate(posOrder.paidAt))
    .orderBy(asc(manilaDate(posOrder.paidAt)));

  const methodRows = await db
    .select({
      method: payment.method,
      payments: sql<number>`count(*)::int`,
      amountCentavos: sql<number>`sum(${payment.amountCentavos})::bigint`.mapWith(Number),
    })
    .from(payment)
    .innerJoin(posOrder, eq(posOrder.id, payment.orderId))
    .where(and(eq(posOrder.status, 'paid'), inRange))
    .groupBy(payment.method);
  const byMethod = PAYMENT_METHODS.map((method) => {
    const row = methodRows.find((r) => r.method === method);
    return { method, payments: row?.payments ?? 0, amountCentavos: row?.amountCentavos ?? 0 };
  });

  const byItem = await db
    .select({
      menuItemId: orderItem.menuItemId,
      name: sql<string>`max(${orderItem.name})`,
      quantity: sql<number>`sum(${orderItem.quantity})::bigint`.mapWith(Number),
      totalCentavos: sql<number>`sum(${orderItem.quantity}::bigint * ${orderItem.unitPriceCentavos})::bigint`.mapWith(Number),
    })
    .from(orderItem)
    .innerJoin(posOrder, eq(posOrder.id, orderItem.orderId))
    .where(and(eq(posOrder.status, 'paid'), inRange))
    .groupBy(orderItem.menuItemId)
    .orderBy(sql`sum(${orderItem.quantity}::bigint * ${orderItem.unitPriceCentavos}) desc`);

  return { from, to, totals, voidedAfterPayment: voided, byDay, byMethod, byItem };
}

// ─── CSV export ────────────────────────────────────────────────────────────────────────────

/**
 * One CSV cell. Quotes when needed, and neutralises values a spreadsheet would run as a formula
 * (cells starting with = + - @), since table labels and notes are typed by staff.
 */
export function csvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  let s = String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export const csvRow = (cells: (string | number | null | undefined)[]) => cells.map(csvCell).join(',');
const pesos = (centavos: number | null) => (centavos === null ? '' : (centavos / 100).toFixed(2));
const manilaStamp = (d: Date | null) =>
  d
    ? new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(d)
    : '';

/** Orders paid in the range (including those voided afterwards, marked as such), oldest first. */
async function ordersForExport(db: Db, from: string, to: string) {
  return db
    .select()
    .from(posOrder)
    .where(and(inArray(posOrder.status, ['paid', 'void']), paidBetween(from, to)))
    .orderBy(asc(posOrder.paidAt));
}

/** One row per order, with the amount received per payment method. Amounts in pesos, times in Manila time. */
export async function ordersCsv(db: Db, from: string, to: string): Promise<string> {
  const orders = await ordersForExport(db, from, to);
  const ids = orders.map((o) => o.id);
  const pays = ids.length ? await db.select().from(payment).where(inArray(payment.orderId, ids)) : [];
  const userIds = [...new Set(orders.flatMap((o) => [o.paidBy, o.voidedBy]).filter((x): x is string => !!x))];
  const names = new Map(
    (userIds.length ? await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, userIds)) : []).map(
      (u) => [u.id, u.name],
    ),
  );

  const header = [
    'order_number',
    'status',
    'type',
    'table',
    'opened_at',
    'paid_at',
    'total',
    ...PAYMENT_METHODS.map((m) => `paid_${m}`),
    'payment_references',
    'paid_by',
    'voided_at',
    'voided_by',
    'void_reason',
  ];
  const lines = [csvRow(header)];
  for (const o of orders) {
    const mine = pays.filter((p) => p.orderId === o.id);
    lines.push(
      csvRow([
        o.number,
        o.status,
        o.type,
        o.tableLabel,
        manilaStamp(o.openedAt),
        manilaStamp(o.paidAt),
        pesos(o.totalCentavos),
        ...PAYMENT_METHODS.map((m) => {
          const sum = mine.filter((p) => p.method === m).reduce((n, p) => n + p.amountCentavos, 0);
          return sum ? pesos(sum) : '';
        }),
        mine
          .map((p) => p.reference)
          .filter(Boolean)
          .join('; '),
        o.paidBy ? names.get(o.paidBy) : '',
        manilaStamp(o.voidedAt),
        o.voidedBy ? names.get(o.voidedBy) : '',
        o.voidReason,
      ]),
    );
  }
  return lines.join('\r\n') + '\r\n';
}

/** One row per order line, for the same orders as ordersCsv. */
export async function itemsCsv(db: Db, from: string, to: string): Promise<string> {
  const orders = await ordersForExport(db, from, to);
  const byId = new Map(orders.map((o) => [o.id, o]));
  const items = orders.length
    ? await db.select().from(orderItem).where(inArray(orderItem.orderId, orders.map((o) => o.id))).orderBy(asc(orderItem.createdAt))
    : [];
  items.sort((a, b) => byId.get(a.orderId)!.number - byId.get(b.orderId)!.number);
  const lines = [csvRow(['order_number', 'order_status', 'paid_at', 'dish_id', 'dish', 'quantity', 'unit_price', 'line_total', 'note'])];
  for (const i of items) {
    const o = byId.get(i.orderId)!;
    lines.push(
      csvRow([
        o.number,
        o.status,
        manilaStamp(o.paidAt),
        i.menuItemId,
        i.name,
        i.quantity,
        pesos(i.unitPriceCentavos),
        pesos(i.unitPriceCentavos * i.quantity),
        i.note,
      ]),
    );
  }
  return lines.join('\r\n') + '\r\n';
}
