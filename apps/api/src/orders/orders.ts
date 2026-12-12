import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { formatPeso } from '@lutong-bahay/shared/money';
import {
  MAX_LINE_TOTAL,
  MAX_ORDER_TOTAL,
  MAX_QUANTITY,
  paymentProblems,
  type OrderType,
  type PaymentInput,
} from '@lutong-bahay/shared/orders';
import type { Role } from '@lutong-bahay/shared/roles';
import { audit } from '../audit.ts';
import type { Db } from '../db/client.ts';
import { auditLog, menuItem, orderItem, payment, posOrder, user } from '../db/schema.ts';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
export type OrderRow = typeof posOrder.$inferSelect;

/** Why a change was refused, as an HTTP status and a message staff can act on. */
export type Refusal = { ok: false; status: 400 | 403 | 404 | 409; error: string };
type Result<T> = { ok: true } & T;
const refuse = (status: Refusal['status'], error: string): Refusal => ({ ok: false, status, error });

/** Manila calendar date of a timestamp column, for "orders on this day" and the reports. */
export const manilaDate = (column: typeof posOrder.openedAt | typeof posOrder.paidAt) =>
  sql<string>`to_char(${column} at time zone 'Asia/Manila', 'YYYY-MM-DD')`;

export async function openOrder(
  db: Db,
  input: { type: OrderType; tableLabel?: string; note?: string },
  actorId: string,
): Promise<OrderRow> {
  return db.transaction(async (tx) => {
    const [order] = await tx
      .insert(posOrder)
      .values({ type: input.type, tableLabel: input.tableLabel || null, note: input.note || null, openedBy: actorId })
      .returning();
    await audit(tx, {
      actorId,
      action: 'order.opened',
      entityType: 'order',
      entityId: order.id,
      details: { number: order.number, type: order.type, tableLabel: order.tableLabel },
    });
    return order;
  });
}

/** Locks the order for the rest of the transaction and checks it can still be edited. */
async function lockOpen(tx: Tx, orderId: string): Promise<OrderRow | Refusal> {
  const [order] = await tx.select().from(posOrder).where(eq(posOrder.id, orderId)).for('update');
  if (!order) return refuse(404, 'Order not found.');
  if (order.status !== 'open') return refuse(409, `Order #${order.number} is ${order.status} and can no longer be changed.`);
  return order;
}

/** Refuses a change that would make a line or the order larger than the system handles. */
function sizeProblem(order: OrderRow, line: { before: number; after: number }): Refusal | null {
  if (line.after > MAX_LINE_TOTAL) return refuse(400, `One line can be at most ${formatPeso(MAX_LINE_TOTAL)}. Split it into separate orders.`);
  if (order.totalCentavos - line.before + line.after > MAX_ORDER_TOTAL)
    return refuse(400, `One order can be at most ${formatPeso(MAX_ORDER_TOTAL)}. Start a second order for the rest.`);
  return null;
}

async function recalcTotal(tx: Tx, orderId: string): Promise<OrderRow> {
  const [order] = await tx
    .update(posOrder)
    .set({
      totalCentavos: sql`coalesce((select sum(${orderItem.quantity} * ${orderItem.unitPriceCentavos}) from ${orderItem} where ${orderItem.orderId} = ${orderId}), 0)`,
    })
    .where(eq(posOrder.id, orderId))
    .returning();
  return order;
}

/**
 * Adds a dish at its current menu price. The same dish with the same note is merged into one line.
 */
export async function addItem(
  db: Db,
  orderId: string,
  input: { menuItemId: string; quantity: number; note?: string },
  actorId: string,
): Promise<Result<{ order: OrderRow }> | Refusal> {
  return db.transaction(async (tx) => {
    const order = await lockOpen(tx, orderId);
    if ('ok' in order) return order;
    const [dish] = await tx.select().from(menuItem).where(eq(menuItem.id, input.menuItemId));
    if (!dish || !dish.active) return refuse(404, 'That dish is not on the menu.');
    if (!dish.available) return refuse(409, `${dish.name} is marked sold out.`);

    const note = input.note?.trim() || null;
    const [same] = await tx
      .select()
      .from(orderItem)
      .where(
        and(
          eq(orderItem.orderId, orderId),
          eq(orderItem.menuItemId, dish.id),
          eq(orderItem.unitPriceCentavos, dish.priceCentavos),
          note === null ? sql`${orderItem.note} is null` : eq(orderItem.note, note),
        ),
      );
    if (same && same.quantity + input.quantity > MAX_QUANTITY) return refuse(400, `At most ${MAX_QUANTITY} of one dish per line.`);
    const before = same ? same.quantity * same.unitPriceCentavos : 0;
    const tooBig = sizeProblem(order, { before, after: ((same?.quantity ?? 0) + input.quantity) * dish.priceCentavos });
    if (tooBig) return tooBig;

    if (same) {
      await tx.update(orderItem).set({ quantity: same.quantity + input.quantity }).where(eq(orderItem.id, same.id));
    } else {
      await tx.insert(orderItem).values({
        orderId,
        menuItemId: dish.id,
        name: dish.name,
        unitPriceCentavos: dish.priceCentavos,
        quantity: input.quantity,
        note,
        addedBy: actorId,
      });
    }
    await audit(tx, {
      actorId,
      action: 'order.item_added',
      entityType: 'order',
      entityId: orderId,
      details: { menuItemId: dish.id, name: dish.name, quantity: input.quantity, unitPriceCentavos: dish.priceCentavos, note },
    });
    return { ok: true, order: await recalcTotal(tx, orderId) };
  });
}

/** Changes a line's quantity; 0 removes the line. Recorded in the audit log either way. */
export async function setItemQuantity(
  db: Db,
  orderId: string,
  itemId: string,
  quantity: number,
  actorId: string,
): Promise<Result<{ order: OrderRow }> | Refusal> {
  return db.transaction(async (tx) => {
    const order = await lockOpen(tx, orderId);
    if ('ok' in order) return order;
    const [line] = await tx
      .select()
      .from(orderItem)
      .where(and(eq(orderItem.id, itemId), eq(orderItem.orderId, orderId)));
    if (!line) return refuse(404, 'That line is not on this order.');
    const tooBig = sizeProblem(order, { before: line.quantity * line.unitPriceCentavos, after: quantity * line.unitPriceCentavos });
    if (tooBig) return tooBig;
    if (quantity === 0) await tx.delete(orderItem).where(eq(orderItem.id, itemId));
    else await tx.update(orderItem).set({ quantity }).where(eq(orderItem.id, itemId));
    await audit(tx, {
      actorId,
      action: quantity === 0 ? 'order.item_removed' : 'order.item_changed',
      entityType: 'order',
      entityId: orderId,
      details: { menuItemId: line.menuItemId, name: line.name, from: line.quantity, to: quantity, unitPriceCentavos: line.unitPriceCentavos },
    });
    return { ok: true, order: await recalcTotal(tx, orderId) };
  });
}

export async function updateDetails(
  db: Db,
  orderId: string,
  changes: { type?: OrderType; tableLabel?: string | null; note?: string | null },
  actorId: string,
): Promise<Result<{ order: OrderRow }> | Refusal> {
  return db.transaction(async (tx) => {
    const order = await lockOpen(tx, orderId);
    if ('ok' in order) return order;
    const values = {
      ...(changes.type !== undefined && { type: changes.type }),
      ...(changes.tableLabel !== undefined && { tableLabel: changes.tableLabel?.trim() || null }),
      ...(changes.note !== undefined && { note: changes.note?.trim() || null }),
    };
    const [updated] = await tx.update(posOrder).set(values).where(eq(posOrder.id, orderId)).returning();
    await audit(tx, { actorId, action: 'order.details_changed', entityType: 'order', entityId: orderId, details: values });
    return { ok: true, order: updated };
  });
}

/**
 * Closes the order with one or more payments that add up to the total exactly. Re-checks the total
 * from the lines inside the transaction, so nothing added at the last second goes unpaid.
 */
export async function payOrder(
  db: Db,
  orderId: string,
  payments: PaymentInput[],
  actorId: string,
): Promise<Result<{ order: OrderRow }> | Refusal> {
  return db.transaction(async (tx) => {
    const locked = await lockOpen(tx, orderId);
    if ('ok' in locked) return locked;
    const order = await recalcTotal(tx, orderId);
    const problems = paymentProblems(order.totalCentavos, payments);
    if (problems.length) return refuse(400, problems.join(' '));

    await tx.insert(payment).values(
      payments.map((p) => ({
        orderId,
        method: p.method,
        amountCentavos: p.amount,
        tenderedCentavos: p.tendered ?? null,
        reference: p.reference?.trim() || null,
        receivedBy: actorId,
      })),
    );
    const [paid] = await tx
      .update(posOrder)
      .set({ status: 'paid', paidBy: actorId, paidAt: sql`now()` })
      .where(eq(posOrder.id, orderId))
      .returning();
    await audit(tx, {
      actorId,
      action: 'order.paid',
      entityType: 'order',
      entityId: orderId,
      details: { totalCentavos: paid.totalCentavos, payments },
    });
    return { ok: true, order: paid };
  });
}

/** Voids an order with a reason. Staff can void open orders; only the owner can void a paid one. */
export async function voidOrder(
  db: Db,
  orderId: string,
  reason: string,
  actor: { id: string; role: Role },
): Promise<Result<{ order: OrderRow }> | Refusal> {
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(posOrder).where(eq(posOrder.id, orderId)).for('update');
    if (!order) return refuse(404, 'Order not found.');
    if (order.status === 'void') return refuse(409, `Order #${order.number} is already void.`);
    if (order.status === 'paid' && actor.role !== 'owner') return refuse(403, 'Only the owner can void a paid order.');
    const [voided] = await tx
      .update(posOrder)
      .set({ status: 'void', voidedBy: actor.id, voidedAt: sql`now()`, voidReason: reason.trim() })
      .where(eq(posOrder.id, orderId))
      .returning();
    await audit(tx, {
      actorId: actor.id,
      action: 'order.voided',
      entityType: 'order',
      entityId: orderId,
      details: { reason: reason.trim(), previousStatus: order.status, totalCentavos: order.totalCentavos },
    });
    return { ok: true, order: voided };
  });
}

// ─── Reading ───────────────────────────────────────────────────────────────────────────────

async function namesFor(db: Db, ids: (string | null)[]) {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (!unique.length) return new Map<string, string>();
  const rows = await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, unique));
  return new Map(rows.map((r) => [r.id, r.name]));
}

export function orderSummary(o: OrderRow, names: Map<string, string>, itemCount: number) {
  return {
    id: o.id,
    number: o.number,
    type: o.type,
    tableLabel: o.tableLabel,
    note: o.note,
    status: o.status,
    totalCentavos: o.totalCentavos,
    itemCount,
    openedAt: o.openedAt.toISOString(),
    openedBy: names.get(o.openedBy) ?? null,
    paidAt: o.paidAt?.toISOString() ?? null,
    paidBy: o.paidBy ? (names.get(o.paidBy) ?? null) : null,
    voidedAt: o.voidedAt?.toISOString() ?? null,
    voidedBy: o.voidedBy ? (names.get(o.voidedBy) ?? null) : null,
    voidReason: o.voidReason,
  };
}

/** Open orders (oldest first), or every order opened on a Manila date (newest first). */
export async function listOrders(db: Db, filter: { status: 'open' } | { date: string }) {
  const orders =
    'status' in filter
      ? await db.select().from(posOrder).where(eq(posOrder.status, 'open')).orderBy(asc(posOrder.openedAt))
      : await db
          .select()
          .from(posOrder)
          .where(sql`${manilaDate(posOrder.openedAt)} = ${filter.date}`)
          .orderBy(desc(posOrder.openedAt));
  const ids = orders.map((o) => o.id);
  const counts = ids.length
    ? await db
        .select({ orderId: orderItem.orderId, n: sql<number>`sum(${orderItem.quantity})::int` })
        .from(orderItem)
        .where(inArray(orderItem.orderId, ids))
        .groupBy(orderItem.orderId)
    : [];
  const countMap = new Map(counts.map((c) => [c.orderId, c.n]));
  const names = await namesFor(db, orders.flatMap((o) => [o.openedBy, o.paidBy, o.voidedBy]));
  return orders.map((o) => orderSummary(o, names, countMap.get(o.id) ?? 0));
}

/** One order with its lines, payments and audit trail. */
export async function getOrder(db: Db, id: string) {
  const [order] = await db.select().from(posOrder).where(eq(posOrder.id, id));
  if (!order) return undefined;
  const items = await db.select().from(orderItem).where(eq(orderItem.orderId, id)).orderBy(asc(orderItem.createdAt));
  const payments = await db.select().from(payment).where(eq(payment.orderId, id)).orderBy(asc(payment.createdAt));
  const log = await db
    .select()
    .from(auditLog)
    .where(and(eq(auditLog.entityType, 'order'), eq(auditLog.entityId, id)))
    .orderBy(asc(auditLog.createdAt));
  const names = await namesFor(db, [
    order.openedBy,
    order.paidBy,
    order.voidedBy,
    ...items.map((i) => i.addedBy),
    ...payments.map((p) => p.receivedBy),
    ...log.map((l) => l.actorId),
  ]);
  return {
    ...orderSummary(order, names, items.reduce((n, i) => n + i.quantity, 0)),
    items: items.map((i) => ({
      id: i.id,
      menuItemId: i.menuItemId,
      name: i.name,
      unitPriceCentavos: i.unitPriceCentavos,
      quantity: i.quantity,
      lineTotalCentavos: i.unitPriceCentavos * i.quantity,
      note: i.note,
    })),
    payments: payments.map((p) => ({
      id: p.id,
      method: p.method,
      amountCentavos: p.amountCentavos,
      tenderedCentavos: p.tenderedCentavos,
      changeCentavos: p.tenderedCentavos === null ? null : p.tenderedCentavos - p.amountCentavos,
      reference: p.reference,
      receivedBy: names.get(p.receivedBy) ?? null,
      createdAt: p.createdAt.toISOString(),
    })),
    history: log.map((l) => ({
      action: l.action,
      details: l.details,
      actor: l.actorId ? (names.get(l.actorId) ?? null) : null,
      createdAt: l.createdAt.toISOString(),
    })),
  };
}
