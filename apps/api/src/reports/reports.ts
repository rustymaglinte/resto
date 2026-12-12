import { inArray, sql, type SQL, type SQLWrapper } from 'drizzle-orm';
import { PAYMENT_METHODS, type PaymentMethod } from '@lutong-bahay/shared/orders';
import type { SalesFigures, SalesReport } from '@lutong-bahay/shared/reports';
import type { Db } from '../db/client.ts';
import { orderItem, payment, posOrder, user } from '../db/schema.ts';

// ─── Money events ──────────────────────────────────────────────────────────────────────────
//
// Reports are built from money events, each on a Manila calendar day:
//   sale    (+)  when an order is paid, on the day it was paid
//   refund  (−)  when a paid order is voided, on the day it was voided
// So a closed day never changes: a refund on Dec 15 of an order paid on Dec 1 leaves Dec 1 as it
// was and shows up on Dec 15. Net = sales − refunds. Voiding an unpaid order involves no money and
// isn't an event. Refunds are assumed to go back the way the order was paid.
//
// Sums are bigint: Postgres integers stop at ₱21,474,836.47, which a year of sales passes easily.

const manilaDay = (column: SQLWrapper) => sql`to_char(${column} at time zone 'Asia/Manila', 'YYYY-MM-DD')`;

/** (order_id, day, sign, at) for every sale and refund in [from, to]. */
const events = (from: string, to: string) => sql`(
  select ${posOrder.id} as order_id, ${manilaDay(posOrder.paidAt)} as day, 1 as sign, ${posOrder.paidAt} as at
    from ${posOrder}
   where ${posOrder.paidAt} is not null
     and ${manilaDay(posOrder.paidAt)} between ${from} and ${to}
  union all
  select ${posOrder.id}, ${manilaDay(posOrder.voidedAt)}, -1, ${posOrder.voidedAt}
    from ${posOrder}
   where ${posOrder.status} = 'void' and ${posOrder.paidAt} is not null
     and ${manilaDay(posOrder.voidedAt)} between ${from} and ${to}
) as ev`;

type Row = Record<string, unknown>;
const rows = async (db: Db, query: SQL) => (await db.execute(query)).rows as Row[];
const n = (v: unknown) => Number(v ?? 0);

const figures = (r: Row): SalesFigures => ({
  salesCentavos: n(r.sales),
  refundCentavos: n(r.refunds),
  netCentavos: n(r.sales) - n(r.refunds),
});

const SUMS = sql`
  coalesce(sum(o.total_centavos) filter (where ev.sign = 1), 0)::bigint as sales,
  coalesce(sum(o.total_centavos) filter (where ev.sign = -1), 0)::bigint as refunds`;

export async function salesReport(db: Db, from: string, to: string): Promise<SalesReport> {
  const ev = events(from, to);

  const [t] = await rows(
    db,
    sql`select count(*) filter (where ev.sign = 1)::int as orders,
               count(*) filter (where ev.sign = -1)::int as refunded_orders, ${SUMS}
          from ${ev} join ${posOrder} o on o.id = ev.order_id`,
  );

  const days = await rows(
    db,
    sql`select ev.day, count(*) filter (where ev.sign = 1)::int as orders, ${SUMS}
          from ${ev} join ${posOrder} o on o.id = ev.order_id
         group by ev.day order by ev.day`,
  );

  const methods = await rows(
    db,
    sql`select p.method, count(*) filter (where ev.sign = 1)::int as payments,
               coalesce(sum(p.amount_centavos) filter (where ev.sign = 1), 0)::bigint as sales,
               coalesce(sum(p.amount_centavos) filter (where ev.sign = -1), 0)::bigint as refunds
          from ${ev} join ${payment} p on p.order_id = ev.order_id
         group by p.method`,
  );

  const items = await rows(
    db,
    sql`select i.menu_item_id, max(i.name) as name,
               sum(i.quantity * ev.sign)::bigint as quantity,
               sum(i.quantity::bigint * i.unit_price_centavos * ev.sign)::bigint as net
          from ${ev} join ${orderItem} i on i.order_id = ev.order_id
         group by i.menu_item_id
        having sum(i.quantity * ev.sign) <> 0 or sum(i.quantity::bigint * i.unit_price_centavos * ev.sign) <> 0
         order by net desc, name`,
  );

  return {
    from,
    to,
    totals: { orders: n(t.orders), refundedOrders: n(t.refunded_orders), ...figures(t) },
    byDay: days.map((d) => ({ date: String(d.day), orders: n(d.orders), ...figures(d) })),
    byMethod: PAYMENT_METHODS.map((method) => {
      const r = methods.find((m) => m.method === method) ?? {};
      return { method, payments: n(r.payments), ...figures(r) };
    }),
    byItem: items.map((i) => ({ menuItemId: String(i.menu_item_id), name: String(i.name), quantity: n(i.quantity), netCentavos: n(i.net) })),
  };
}

// ─── CSV export ────────────────────────────────────────────────────────────────────────────

/**
 * One CSV cell. Quotes when needed, and neutralises values a spreadsheet would run as a formula
 * (cells starting with = + - @), since table labels and notes are typed by staff. Plain numbers like
 * "-1450.00" (refund amounts) can't be formulas and are left as numbers.
 */
export function csvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  let s = String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export const csvRow = (cells: (string | number | null | undefined)[]) => cells.map(csvCell).join(',');
const pesos = (centavos: number) => (centavos / 100).toFixed(2);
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
const csv = (lines: string[]) => lines.join('\r\n') + '\r\n';

/** Sale and refund events in the range with their orders, in time order. */
async function eventOrders(db: Db, from: string, to: string) {
  const evs = await rows(db, sql`select ev.order_id, ev.sign, ev.at from ${events(from, to)} order by ev.at, ev.sign desc`);
  const ids = [...new Set(evs.map((e) => String(e.order_id)))];
  const orders = ids.length ? await db.select().from(posOrder).where(inArray(posOrder.id, ids)) : [];
  const byId = new Map(orders.map((o) => [o.id, o]));
  return {
    ids,
    list: evs.map((e) => ({ order: byId.get(String(e.order_id))!, sign: n(e.sign) as 1 | -1, at: new Date(e.at as string) })),
  };
}

async function namesFor(db: Db, ids: (string | null)[]) {
  const unique = [...new Set(ids.filter((x): x is string => !!x))];
  const found = unique.length ? await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, unique)) : [];
  return new Map(found.map((u) => [u.id, u.name]));
}

/**
 * One row per sale or refund, with the amount per payment method; refund rows are negative.
 * Summing a column gives the net figure in the sales report for the same range.
 */
export async function ordersCsv(db: Db, from: string, to: string): Promise<string> {
  const { ids, list } = await eventOrders(db, from, to);
  const pays = ids.length ? await db.select().from(payment).where(inArray(payment.orderId, ids)) : [];
  const names = await namesFor(db, list.flatMap(({ order }) => [order.paidBy, order.voidedBy]));
  const header = [
    'event',
    'event_at',
    'order_number',
    'order_status',
    'type',
    'table',
    'opened_at',
    'total',
    ...PAYMENT_METHODS.map((m) => `amount_${m}`),
    'payment_references',
    'by',
    'void_reason',
  ];
  const lines = [csvRow(header)];
  for (const { order: o, sign, at } of list) {
    const mine = pays.filter((p) => p.orderId === o.id);
    const perMethod = (m: PaymentMethod) => mine.filter((p) => p.method === m).reduce((sum, p) => sum + p.amountCentavos, 0);
    lines.push(
      csvRow([
        sign === 1 ? 'sale' : 'refund',
        manilaStamp(at),
        o.number,
        o.status,
        o.type,
        o.tableLabel,
        manilaStamp(o.openedAt),
        pesos(sign * o.totalCentavos),
        ...PAYMENT_METHODS.map((m) => (perMethod(m) ? pesos(sign * perMethod(m)) : '')),
        mine
          .map((p) => p.reference)
          .filter(Boolean)
          .join('; '),
        names.get((sign === 1 ? o.paidBy : o.voidedBy) ?? '') ?? '',
        sign === -1 ? o.voidReason : '',
      ]),
    );
  }
  return csv(lines);
}

/** One row per order line for each sale or refund; refund rows have negative quantities and totals. */
export async function itemsCsv(db: Db, from: string, to: string): Promise<string> {
  const { ids, list } = await eventOrders(db, from, to);
  const items = ids.length ? await db.select().from(orderItem).where(inArray(orderItem.orderId, ids)) : [];
  const lines = [csvRow(['event', 'event_at', 'order_number', 'dish_id', 'dish', 'quantity', 'unit_price', 'line_total', 'note'])];
  for (const { order: o, sign, at } of list) {
    for (const i of items.filter((x) => x.orderId === o.id).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
      lines.push(
        csvRow([
          sign === 1 ? 'sale' : 'refund',
          manilaStamp(at),
          o.number,
          i.menuItemId,
          i.name,
          sign * i.quantity,
          pesos(i.unitPriceCentavos),
          pesos(sign * i.unitPriceCentavos * i.quantity),
          i.note,
        ]),
      );
    }
  }
  return csv(lines);
}
