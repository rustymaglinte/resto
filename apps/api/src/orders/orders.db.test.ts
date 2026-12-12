// Runs against a real Postgres: `npm run db:up`, then `npm run test:db`.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { and, eq, sql } from 'drizzle-orm';
import { addDays, restaurantNow } from '@lutong-bahay/shared/reservation';
import { createOwner } from '../auth/accounts.ts';
import { auditLog, posOrder } from '../db/schema.ts';
import { seedMenu } from '../menu/menu.ts';
import { dbApp, resetAuthTables, resetOrders, signedIn, SITE_URL } from '../test/helpers.ts';

const { app, db, auth, close } = dbApp();
afterAll(close);

const OWNER = { name: 'Maria Santos', email: 'owner@lutongbahay.test', password: 'owner-password-123' };
const STAFF = { name: 'Juan Dela Cruz', email: 'juan@lutongbahay.test', password: 'staff-password-123' };
type Agent = Awaited<ReturnType<typeof signedIn>>;
let owner: Agent;
let staff: Agent;

beforeAll(async () => {
  await resetAuthTables(db);
  await createOwner(auth, db, OWNER);
  owner = await signedIn(app, OWNER.email, OWNER.password);
  await owner.post('/api/staff').set('Origin', SITE_URL).send(STAFF).expect(201);
  staff = await signedIn(app, STAFF.email, STAFF.password);
});
beforeEach(() => resetOrders(db));

const post = (agent: Agent, path: string, body: object = {}) => agent.post(path).set('Origin', SITE_URL).send(body);
const patch = (agent: Agent, path: string, body: object) => agent.patch(path).set('Origin', SITE_URL).send(body);

async function newOrder(agent: Agent = staff, body: object = { type: 'dine_in', tableLabel: '5' }) {
  const res = await post(agent, '/api/admin/orders', body);
  expect(res.status).toBe(201);
  return res.body.order;
}
const addItem = (id: string, menuItemId: string, quantity = 1, agent: Agent = staff, note?: string) =>
  post(agent, `/api/admin/orders/${id}/items`, { menuItemId, quantity, ...(note && { note }) });

describe('menu prices', () => {
  it('starts from the placeholder prices and shows them publicly', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(37);
    expect(res.body.items.find((i: { id: string }) => i.id === 'adobo')).toEqual({ id: 'adobo', priceCentavos: 34500, available: true });
  });

  it('lets only the owner change prices, and logs every change', async () => {
    expect((await patch(staff, '/api/admin/menu/adobo', { priceCentavos: 1 })).status).toBe(403);
    const res = await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 36500 });
    expect(res.body.item.priceCentavos).toBe(36500);
    const [entry] = await db.select().from(auditLog).where(and(eq(auditLog.action, 'menu.update'), eq(auditLog.entityId, 'adobo')));
    expect(entry.details).toEqual({ priceCentavos: { from: 34500, to: 36500 } });
  });

  it('keeps edited prices when the starting menu is applied again', async () => {
    await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 39900 });
    expect(await seedMenu(db)).toBe(0);
    expect((await request(app).get('/api/menu')).body.items.find((i: { id: string }) => i.id === 'adobo').priceCentavos).toBe(39900);
  });

  it('lets staff mark dishes sold out, and hides dishes taken off the menu', async () => {
    expect((await patch(staff, '/api/admin/menu/halo-halo', { available: false })).status).toBe(200);
    expect((await patch(staff, '/api/admin/menu/turon', { active: false })).status).toBe(403);
    await patch(owner, '/api/admin/menu/turon', { active: false }).expect(200);
    const items = (await request(app).get('/api/menu')).body.items;
    expect(items.find((i: { id: string }) => i.id === 'halo-halo').available).toBe(false);
    expect(items.find((i: { id: string }) => i.id === 'turon')).toBeUndefined();
  });

  it('validates price changes', async () => {
    expect((await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 0 })).status).toBe(400); // a ₱0 order couldn't be paid
    expect((await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 345.5 })).status).toBe(400);
    expect((await patch(owner, '/api/admin/menu/adobo', { priceCentavos: -1 })).status).toBe(400);
    expect((await patch(owner, '/api/admin/menu/adobo', {})).status).toBe(400);
    expect((await patch(owner, '/api/admin/menu/nope', { available: true })).status).toBe(404);
  });
});

describe('orders', () => {
  it('requires sign-in', async () => {
    expect((await request(app).get('/api/admin/orders')).status).toBe(401);
  });

  it('opens an order, adds dishes at menu price, merges repeats and keeps the total', async () => {
    const order = await newOrder();
    expect(order).toMatchObject({ number: 1, status: 'open', totalCentavos: 0, openedBy: STAFF.name });
    await addItem(order.id, 'adobo', 2).expect(200);
    await addItem(order.id, 'sinangag', 3).expect(200);
    const res = await addItem(order.id, 'adobo', 1);
    expect(res.body.order.items).toHaveLength(2);
    expect(res.body.order.items[0]).toMatchObject({ name: 'Classic Adobo', quantity: 3, unitPriceCentavos: 34500, lineTotalCentavos: 103500 });
    expect(res.body.order.totalCentavos).toBe(3 * 34500 + 3 * 9500);
  });

  it('keeps the price a dish had when it was ordered', async () => {
    const order = await newOrder();
    await addItem(order.id, 'adobo');
    await patch(owner, '/api/admin/menu/adobo', { priceCentavos: 40000 }).expect(200);
    const res = await addItem(order.id, 'adobo');
    expect(res.body.order.items.map((i: { unitPriceCentavos: number }) => i.unitPriceCentavos)).toEqual([34500, 40000]);
    expect(res.body.order.totalCentavos).toBe(74500);
  });

  it('refuses sold-out and unknown dishes', async () => {
    const order = await newOrder();
    await patch(staff, '/api/admin/menu/halo-halo', { available: false });
    expect((await addItem(order.id, 'halo-halo')).status).toBe(409);
    expect((await addItem(order.id, 'pizza')).status).toBe(404);
    expect((await addItem(order.id, 'adobo', 0)).status).toBe(400);
  });

  it('changes and removes lines, logging both', async () => {
    const order = await newOrder();
    const lines = (await addItem(order.id, 'adobo', 2)).body.order.items;
    let res = await patch(staff, `/api/admin/orders/${order.id}/items/${lines[0].id}`, { quantity: 5 });
    expect(res.body.order.totalCentavos).toBe(5 * 34500);
    res = await patch(staff, `/api/admin/orders/${order.id}/items/${lines[0].id}`, { quantity: 0 });
    expect(res.body.order.items).toEqual([]);
    expect(res.body.order.totalCentavos).toBe(0);
    expect(res.body.order.history.map((h: { action: string }) => h.action)).toEqual([
      'order.opened',
      'order.item_added',
      'order.item_changed',
      'order.item_removed',
    ]);
  });

  it('takes payment that matches the total exactly, with change for cash', async () => {
    const order = await newOrder();
    await addItem(order.id, 'adobo', 2); // ₱690
    const short = await post(staff, `/api/admin/orders/${order.id}/pay`, { payments: [{ method: 'cash', amount: 60000 }] });
    expect(short.status).toBe(400);
    expect(short.body.error).toMatch(/less than the total/);

    const res = await post(staff, `/api/admin/orders/${order.id}/pay`, {
      payments: [
        { method: 'cash', amount: 40000, tendered: 50000 },
        { method: 'gcash', amount: 29000, reference: 'GC-7781' },
      ],
    });
    expect(res.status).toBe(200);
    expect(res.body.order).toMatchObject({ status: 'paid', paidBy: STAFF.name });
    expect(res.body.order.payments.map((p: { method: string; changeCentavos: number | null }) => [p.method, p.changeCentavos])).toEqual([
      ['cash', 10000],
      ['gcash', null],
    ]);
  });

  it('refuses to pay an empty order, and locks paid orders', async () => {
    const order = await newOrder();
    expect((await post(staff, `/api/admin/orders/${order.id}/pay`, { payments: [{ method: 'cash', amount: 100 }] })).status).toBe(400);
    const lines = (await addItem(order.id, 'turon')).body.order.items;
    await post(staff, `/api/admin/orders/${order.id}/pay`, { payments: [{ method: 'card', amount: 12500 }] }).expect(200);
    expect((await addItem(order.id, 'turon')).status).toBe(409);
    expect((await patch(staff, `/api/admin/orders/${order.id}/items/${lines[0].id}`, { quantity: 0 })).status).toBe(409);
    expect((await patch(staff, `/api/admin/orders/${order.id}`, { tableLabel: '9' })).status).toBe(409);
    expect((await post(staff, `/api/admin/orders/${order.id}/pay`, { payments: [{ method: 'card', amount: 12500 }] })).status).toBe(409);
  });

  it('takes a payment only once when two people press Pay together', async () => {
    const order = await newOrder();
    await addItem(order.id, 'turon');
    const pay = (agent: Agent) => post(agent, `/api/admin/orders/${order.id}/pay`, { payments: [{ method: 'cash', amount: 12500 }] });
    const results = await Promise.all([pay(staff), pay(owner)]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await staff.get(`/api/admin/orders/${order.id}`)).body.order.payments).toHaveLength(1);
  });

  it('voids: staff can void open orders, only the owner can void paid ones, always with a reason', async () => {
    const open = await newOrder();
    expect((await post(staff, `/api/admin/orders/${open.id}/void`, { reason: '' })).status).toBe(400);
    const voided = await post(staff, `/api/admin/orders/${open.id}/void`, { reason: 'Customer left' });
    expect(voided.body.order).toMatchObject({ status: 'void', voidReason: 'Customer left', voidedBy: STAFF.name });

    const paid = await newOrder();
    await addItem(paid.id, 'turon');
    await post(staff, `/api/admin/orders/${paid.id}/pay`, { payments: [{ method: 'cash', amount: 12500 }] }).expect(200);
    expect((await post(staff, `/api/admin/orders/${paid.id}/void`, { reason: 'Wrong order' })).status).toBe(403);
    expect((await post(owner, `/api/admin/orders/${paid.id}/void`, { reason: 'Refunded: wrong order' })).status).toBe(200);
    expect((await post(owner, `/api/admin/orders/${paid.id}/void`, { reason: 'again' })).status).toBe(409);
  });

  it('lists open orders, and all orders for a day', async () => {
    const a = await newOrder();
    const b = await newOrder(staff, { type: 'takeout' });
    await addItem(b.id, 'turon');
    await post(staff, `/api/admin/orders/${b.id}/pay`, { payments: [{ method: 'cash', amount: 12500 }] });
    const open = (await staff.get('/api/admin/orders')).body.orders;
    expect(open.map((o: { id: string }) => o.id)).toEqual([a.id]);
    const today = (await staff.get(`/api/admin/orders?date=${restaurantNow().date}`)).body.orders;
    expect(today).toHaveLength(2);
    expect(today.find((o: { id: string }) => o.id === b.id)).toMatchObject({ status: 'paid', itemCount: 1, totalCentavos: 12500 });
  });

  it('refuses lines and orders larger than the system handles, without a server error', async () => {
    await patch(owner, '/api/admin/menu/seafood-special', { priceCentavos: 50_000_000 }).expect(200); // ₱500,000
    const order = await newOrder();
    const line = (await addItem(order.id, 'seafood-special', 2)).body.order.items[0]; // ₱1,000,000: the line limit
    const tooBigLine = await addItem(order.id, 'seafood-special', 1);
    expect(tooBigLine.status).toBe(400);
    expect(tooBigLine.body.error).toMatch(/One line can be at most ₱1,000,000/);
    expect((await patch(staff, `/api/admin/orders/${order.id}/items/${line.id}`, { quantity: 3 })).status).toBe(400);

    await patch(owner, '/api/admin/menu/beef-bulalo', { priceCentavos: 100_000_000 }).expect(200);
    for (let i = 0; i < 9; i++) await addItem(order.id, 'beef-bulalo', 1, staff, `seat ${i}`).expect(200); // ₱10,000,000 in total
    const tooBigOrder = await addItem(order.id, 'turon');
    expect(tooBigOrder.status).toBe(400);
    expect(tooBigOrder.body.error).toMatch(/One order can be at most ₱10,000,000/);
  });

  it('rejects an empty change and impossible dates with 400, not a server error', async () => {
    const order = await newOrder();
    expect((await patch(staff, `/api/admin/orders/${order.id}`, {})).status).toBe(400);
    expect((await staff.get('/api/admin/orders?date=2026-02-30')).status).toBe(400);
  });

  it('404s unknown orders', async () => {
    expect((await staff.get('/api/admin/orders/not-a-uuid')).status).toBe(404);
    expect((await staff.get('/api/admin/orders/00000000-0000-4000-8000-000000000000')).status).toBe(404);
    expect((await addItem('00000000-0000-4000-8000-000000000000', 'adobo')).status).toBe(404);
  });
});

describe('reports (owner only)', () => {
  const today = () => restaurantNow().date;

  async function paidOrder(items: [string, number][], payments: object[], agent: Agent = staff) {
    const order = await newOrder(agent);
    for (const [id, q] of items) await addItem(order.id, id, q, agent);
    await post(agent, `/api/admin/orders/${order.id}/pay`, { payments }).expect(200);
    return order;
  }

  it('is closed to staff', async () => {
    expect((await staff.get(`/api/admin/reports/sales?from=${today()}&to=${today()}`)).status).toBe(403);
    expect((await staff.get(`/api/admin/reports/orders.csv?from=${today()}&to=${today()}`)).status).toBe(403);
  });

  /** Moves an order's open/paid times back by `days`, as if it had been sold that many days ago. */
  const backdate = (orderId: string, days: number) =>
    db
      .update(posOrder)
      .set({ openedAt: sql`opened_at - make_interval(days => ${days})`, paidAt: sql`paid_at - make_interval(days => ${days})` })
      .where(eq(posOrder.id, orderId));
  const sales = (from: string, to = from) => owner.get(`/api/admin/reports/sales?from=${from}&to=${to}`);
  const csvLines = (text: string) => text.replace(/^\uFEFF/, '').trim().split('\r\n');

  it('totals sales, refunds and net by day, payment method and dish; open orders are not counted', async () => {
    await paidOrder([['adobo', 2]], [{ method: 'cash', amount: 69000, tendered: 100000 }]);
    await paidOrder(
      [
        ['adobo', 1],
        ['halo-halo', 2],
      ],
      [
        { method: 'gcash', amount: 50000 },
        { method: 'card', amount: 27500 },
      ],
    );
    const refunded = await paidOrder([['seafood-special', 1]], [{ method: 'card', amount: 145000 }]);
    await post(owner, `/api/admin/orders/${refunded.id}/void`, { reason: 'Refunded' }).expect(200);
    const open = await newOrder();
    await addItem(open.id, 'beef-bulalo');

    const res = await sales(today());
    expect(res.status).toBe(200);
    // Sold and refunded on the same day: it's a sale and a refund on that day, netting to zero.
    expect(res.body.totals).toEqual({
      orders: 3,
      refundedOrders: 1,
      salesCentavos: 69000 + 77500 + 145000,
      refundCentavos: 145000,
      netCentavos: 69000 + 77500,
    });
    expect(res.body.byDay).toEqual([{ date: today(), orders: 3, salesCentavos: 291500, refundCentavos: 145000, netCentavos: 146500 }]);
    const method = (m: string) => res.body.byMethod.find((r: { method: string }) => r.method === m);
    expect(method('cash')).toEqual({ method: 'cash', payments: 1, salesCentavos: 69000, refundCentavos: 0, netCentavos: 69000 }); // amount, not tendered
    expect(method('card')).toMatchObject({ salesCentavos: 172500, refundCentavos: 145000, netCentavos: 27500 });
    expect(method('maya').netCentavos).toBe(0);
    expect(res.body.byItem[0]).toEqual({ menuItemId: 'adobo', name: 'Classic Adobo', quantity: 3, netCentavos: 103500 });
    expect(res.body.byItem.find((i: { menuItemId: string }) => i.menuItemId === 'seafood-special')).toBeUndefined(); // nets to zero
  });

  it('puts a refund on the day of the void, leaving the day of the sale unchanged', async () => {
    const earlier = addDays(today(), -14);
    const order = await paidOrder([['seafood-special', 1]], [{ method: 'card', amount: 145000 }]);
    await backdate(order.id, 14);
    const before = (await sales(earlier)).body.totals;
    await post(owner, `/api/admin/orders/${order.id}/void`, { reason: 'Refunded: wrong dish' }).expect(200);

    expect((await sales(earlier)).body.totals).toEqual(before); // the closed day didn't change
    expect(before).toMatchObject({ orders: 1, salesCentavos: 145000, refundCentavos: 0, netCentavos: 145000 });
    expect((await sales(today())).body.totals).toEqual({ orders: 0, refundedOrders: 1, salesCentavos: 0, refundCentavos: 145000, netCentavos: -145000 });
    const both = (await sales(earlier, today())).body;
    expect(both.totals.netCentavos).toBe(0);
    expect(both.byDay.map((d: { date: string; netCentavos: number }) => [d.date, d.netCentavos])).toEqual([
      [earlier, 145000],
      [today(), -145000],
    ]);

    const csv = csvLines((await owner.get(`/api/admin/reports/orders.csv?from=${today()}&to=${today()}`)).text);
    expect(csv).toHaveLength(2);
    expect(csv[1]).toMatch(/^refund,.*,1,void,dine_in,5,.*,-1450\.00,,-1450\.00,,,,,Maria Santos,Refunded: wrong dish$/);
  });

  it('exports CSVs whose columns add up to the report, safe to open in a spreadsheet', async () => {
    await paidOrder([['adobo', 1]], [{ method: 'cash', amount: 34500 }]);
    const order = await newOrder(staff, { type: 'dine_in', tableLabel: '=HYPERLINK("x")' });
    await addItem(order.id, 'turon', 1, staff, 'no sugar, please');
    await post(staff, `/api/admin/orders/${order.id}/pay`, { payments: [{ method: 'maya', amount: 12500, reference: 'MY-1' }] });
    const refunded = await paidOrder([['halo-halo', 2]], [{ method: 'gcash', amount: 43000 }]);
    await post(owner, `/api/admin/orders/${refunded.id}/void`, { reason: 'Refunded' }).expect(200);

    const res = await owner.get(`/api/admin/reports/orders.csv?from=${today()}&to=${today()}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="lutong-bahay-orders-/);
    const lines = csvLines(res.text);
    expect(lines[0]).toBe(
      'event,event_at,order_number,order_status,type,table,opened_at,total,amount_cash,amount_card,amount_gcash,amount_maya,amount_bank_transfer,payment_references,by,void_reason',
    );
    expect(lines).toHaveLength(5); // 3 sales + 1 refund
    expect(lines[1]).toMatch(/^sale,.*,1,paid,dine_in,5,.*,345\.00,345\.00,,,,,,Juan Dela Cruz,$/);
    expect(lines[2]).toContain(`"'=HYPERLINK(""x"")"`); // neutralised formula
    expect(lines[2]).toContain('MY-1');
    expect(lines[4]).toMatch(/^refund,.*,-430\.00,,,-430\.00,/);

    // Column sums equal the report's net figures.
    const report = (await sales(today())).body;
    const header = lines[0].split(',');
    const sum = (col: string) => lines.slice(1).reduce((n, l) => n + Number(l.split(',')[header.indexOf(col)] || 0), 0);
    expect(Math.round(sum('total') * 100)).toBe(report.totals.netCentavos);
    for (const m of ['cash', 'gcash', 'maya']) {
      expect(Math.round(sum(`amount_${m}`) * 100), m).toBe(report.byMethod.find((r: { method: string }) => r.method === m).netCentavos);
    }

    const items = csvLines((await owner.get(`/api/admin/reports/items.csv?from=${today()}&to=${today()}`)).text);
    expect(items[0]).toBe('event,event_at,order_number,dish_id,dish,quantity,unit_price,line_total,note');
    expect(items).toHaveLength(5);
    expect(items[2]).toMatch(/^sale,.*,2,turon,Turon,1,125\.00,125\.00,"no sugar, please"$/);
    expect(items[4]).toMatch(/^refund,.*,halo-halo,Halo-Halo,-2,215\.00,-430\.00,$/);
  });

  it('adds up totals beyond ₱21.47M (the 32-bit limit) exactly', async () => {
    await patch(owner, '/api/admin/menu/seafood-special', { priceCentavos: 100_000_000 }).expect(200); // ₱1,000,000
    for (let i = 0; i < 22; i++) {
      await paidOrder([['seafood-special', 1]], [{ method: 'card', amount: 100_000_000 }]);
    }
    const res = await sales(today());
    expect(res.status).toBe(200);
    expect(res.body.totals).toMatchObject({ orders: 22, salesCentavos: 2_200_000_000, netCentavos: 2_200_000_000 });
    expect(res.body.byMethod.find((m: { method: string }) => m.method === 'card').netCentavos).toBe(2_200_000_000);
    expect(res.body.byItem[0]).toMatchObject({ quantity: 22, netCentavos: 2_200_000_000 });
    expect(res.body.byDay[0].netCentavos).toBe(2_200_000_000);
  });

  it('validates the date range', async () => {
    const impossible = await owner.get('/api/admin/reports/sales?from=2026-02-30&to=2026-03-01');
    expect(impossible.status).toBe(400);
    expect(impossible.body.fields.from).toMatch(/real date/);
    expect((await owner.get('/api/admin/reports/sales?from=2026-12-10&to=2026-12-01')).status).toBe(400);
    expect((await owner.get('/api/admin/reports/sales?from=2024-01-01&to=2026-12-01')).status).toBe(400);
    expect((await owner.get('/api/admin/reports/sales')).status).toBe(400);
  });
});
