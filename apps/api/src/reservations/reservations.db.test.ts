// Runs against a real Postgres: `npm run db:up`, then `npm run test:db`.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { addDays, restaurantNow, slotsFor, type Form } from '@lutong-bahay/shared/reservation';
import { eq } from 'drizzle-orm';
import { createOwner } from '../auth/accounts.ts';
import { reservation } from '../db/schema.ts';
import { dbApp, resetAuthTables, resetReservations, signedIn, SITE_URL } from '../test/helpers.ts';

const { app, db, auth, close } = dbApp();
afterAll(close);

const OWNER = { name: 'Maria Santos', email: 'owner@lutongbahay.test', password: 'owner-password-123' };
const STAFF = { name: 'Juan Dela Cruz', email: 'juan@lutongbahay.test', password: 'staff-password-123' };

/** A date a week or more ahead when the restaurant is open, and its first slot. */
function openDate(): { date: string; time: string } {
  for (let d = 7; d < 30; d++) {
    const date = addDays(restaurantNow().date, d);
    const slots = slotsFor(date);
    if (slots.length) return { date, time: slots[0] };
  }
  throw new Error('no open date found');
}
/** A closed day (Monday in the placeholder hours). */
function closedDate(): string {
  for (let d = 1; d < 14; d++) {
    const date = addDays(restaurantNow().date, d);
    if (!slotsFor(date).length) return date;
  }
  throw new Error('no closed date found');
}

const booking = (over: Partial<Form> = {}): Form => ({
  name: 'Lola Remedios Cruz',
  email: '',
  phone: '0917 123 4567',
  ...openDate(),
  guests: '4',
  occasion: 'Birthday',
  notes: 'One high chair, please.',
  ...over,
});

const book = (over: Partial<Form> = {}) =>
  request(app).post('/api/reservations').set('Origin', SITE_URL).send(booking(over));

let owner: Awaited<ReturnType<typeof signedIn>>;
let staff: Awaited<ReturnType<typeof signedIn>>;

beforeAll(async () => {
  await resetAuthTables(db);
  await createOwner(auth, db, OWNER);
  owner = await signedIn(app, OWNER.email, OWNER.password);
  await owner.post('/api/staff').set('Origin', SITE_URL).send(STAFF).expect(201);
  staff = await signedIn(app, STAFF.email, STAFF.password);
});
beforeEach(() => resetReservations(db));

describe('booking a table (public)', () => {
  it('saves a valid booking as pending and returns a reference code', async () => {
    const res = await book();
    expect(res.status).toBe(201);
    expect(res.body.reservation).toMatchObject({ firstName: 'Lola', guests: 4, status: 'pending', ...openDate() });
    expect(res.body.reservation.code).toMatch(/^[A-Z2-9]{8}$/);
    // The public response never echoes contact details.
    expect(res.text).not.toContain('0917');
  });

  it('accepts a booking without email and a numeric guest count', async () => {
    const res = await request(app).post('/api/reservations').set('Origin', SITE_URL).send({ ...booking(), guests: 2 });
    expect(res.status).toBe(201);
  });

  it('applies the same rules as the form, with the same messages', async () => {
    const res = await book({ name: '', phone: '12', date: closedDate() });
    expect(res.status).toBe(400);
    expect(res.body.fields).toMatchObject({
      name: 'Please enter your name.',
      phone: 'Please enter a phone number we can reach you on.',
      date: 'We are closed on that day. Please pick another date.',
    });
    expect((await book({ time: '23:30' })).body.fields.time).toMatch(/no longer available/);
    expect((await book({ guests: '50' })).body.fields.guests).toMatch(/between 1 and 20/);
  });

  it('rejects malformed bodies without crashing', async () => {
    expect((await request(app).post('/api/reservations').set('Origin', SITE_URL).send({ name: 42 })).status).toBe(400);
    expect((await request(app).post('/api/reservations').set('Origin', SITE_URL).send([])).status).toBe(400);
  });

  it('rate-limits bursts of bookings from one address', async () => {
    const limited = dbApp({ rateLimit: true });
    try {
      const statuses = [];
      for (let i = 0; i < 12; i++) {
        statuses.push((await request(limited.app).post('/api/reservations').set('Origin', SITE_URL).send(booking())).status);
      }
      expect(statuses.slice(0, 10).every((s) => s === 201)).toBe(true);
      expect(statuses.at(-1)).toBe(429);
    } finally {
      await limited.close();
    }
  });
});

describe('status page (public)', () => {
  it('finds a booking by its code, typed loosely', async () => {
    const { code } = (await book()).body.reservation;
    const loose = `${code.slice(0, 4).toLowerCase()}-${code.slice(4)}`;
    const res = await request(app).get(`/api/reservations/${loose}`);
    expect(res.status).toBe(200);
    expect(res.body.reservation).toMatchObject({ code, status: 'pending', firstName: 'Lola' });
    expect(res.text).not.toMatch(/0917|phone|notes|adminNote/);
  });

  it('returns 404 for unknown or malformed codes', async () => {
    expect((await request(app).get('/api/reservations/AAAAAAAA')).status).toBe(404);
    expect((await request(app).get('/api/reservations/nope')).status).toBe(404);
  });
});

describe('admin reservations', () => {
  it('requires sign-in', async () => {
    expect((await request(app).get('/api/admin/reservations')).status).toBe(401);
  });

  it('lists pending bookings with full details and dashboard counts', async () => {
    await book();
    await book({ name: 'Second Guest', guests: '2' });
    const res = await staff.get('/api/admin/reservations');
    expect(res.status).toBe(200);
    expect(res.body.reservations).toHaveLength(2);
    expect(res.body.reservations[0]).toMatchObject({ phone: '0917 123 4567', notes: 'One high chair, please.' });
    expect(res.body.counts.pending).toBe(2);
  });

  it('keeps past bookings that were never answered in the pending list', async () => {
    const { code } = (await book()).body.reservation;
    await db.update(reservation).set({ date: addDays(restaurantNow().date, -3) }).where(eq(reservation.code, code));
    const res = await staff.get('/api/admin/reservations');
    expect(res.body.reservations.map((r: { code: string }) => r.code)).toContain(code);
    expect(res.body.counts.pending).toBe(1);
  });

  it('lists every booking on a date', async () => {
    const { date } = openDate();
    await book();
    const res = await owner.get(`/api/admin/reservations?date=${date}`);
    expect(res.body.reservations).toHaveLength(1);
    expect((await owner.get('/api/admin/reservations?date=yesterday')).status).toBe(400);
    expect((await owner.get('/api/admin/reservations?date=2026-02-30')).status).toBe(400); // was a server error
  });

  it('confirms, then completes, recording who did what', async () => {
    const { code } = (await book()).body.reservation;
    const [r] = (await staff.get('/api/admin/reservations')).body.reservations;

    const confirm = await staff
      .post(`/api/admin/reservations/${r.id}/status`)
      .set('Origin', SITE_URL)
      .send({ status: 'confirmed', expected: 'pending', note: 'Called the guest.' });
    expect(confirm.status).toBe(200);
    expect(confirm.body.reservation.status).toBe('confirmed');
    expect((await request(app).get(`/api/reservations/${code}`)).body.reservation.status).toBe('confirmed');

    // Completing is only possible once the booking time has come: not yet…
    const early = await owner.post(`/api/admin/reservations/${r.id}/status`).set('Origin', SITE_URL).send({ status: 'completed' });
    expect(early.status).toBe(409);
    expect(early.body.error).toMatch(/hasn't started yet/);
    // …but after the booking date it is.
    await db.update(reservation).set({ date: addDays(restaurantNow().date, -1) }).where(eq(reservation.id, r.id));
    await owner.post(`/api/admin/reservations/${r.id}/status`).set('Origin', SITE_URL).send({ status: 'completed' }).expect(200);

    const detail = await owner.get(`/api/admin/reservations/${r.id}`);
    expect(detail.body.history.map((h: { status: string; actorName: string | null }) => [h.status, h.actorName])).toEqual([
      ['pending', null],
      ['confirmed', STAFF.name],
      ['completed', OWNER.name],
    ]);
    expect(detail.body.history[1].note).toBe('Called the guest.');
  });

  it('refuses status changes that skip steps or undo a final status', async () => {
    await book();
    const [r] = (await staff.get('/api/admin/reservations')).body.reservations;
    const to = (status: string) => staff.post(`/api/admin/reservations/${r.id}/status`).set('Origin', SITE_URL).send({ status });
    expect((await to('completed')).status).toBe(409); // pending → completed skips confirmation
    expect((await to('declined')).status).toBe(200);
    expect((await to('confirmed')).status).toBe(409); // declined is final
    expect((await to('nonsense')).status).toBe(400);
  });

  it('lets only one of two admins acting at once win', async () => {
    await book();
    const [r] = (await staff.get('/api/admin/reservations')).body.reservations;
    const [a, b] = await Promise.all([
      staff.post(`/api/admin/reservations/${r.id}/status`).set('Origin', SITE_URL).send({ status: 'confirmed', expected: 'pending' }),
      owner.post(`/api/admin/reservations/${r.id}/status`).set('Origin', SITE_URL).send({ status: 'declined', expected: 'pending' }),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    const detail = await owner.get(`/api/admin/reservations/${r.id}`);
    expect(detail.body.history).toHaveLength(2);
  });

  it('saves an internal note that guests never see', async () => {
    const { code } = (await book()).body.reservation;
    const [r] = (await staff.get('/api/admin/reservations')).body.reservations;
    const res = await staff.post(`/api/admin/reservations/${r.id}/note`).set('Origin', SITE_URL).send({ note: 'Regular, likes the window table' });
    expect(res.body.reservation.adminNote).toBe('Regular, likes the window table');
    expect((await request(app).get(`/api/reservations/${code}`)).text).not.toContain('window');
  });

  it('returns 404 for unknown ids', async () => {
    expect((await staff.get('/api/admin/reservations/not-a-uuid')).status).toBe(404);
    expect((await staff.get('/api/admin/reservations/00000000-0000-4000-8000-000000000000')).status).toBe(404);
    const res = await staff.post('/api/admin/reservations/not-a-uuid/status').set('Origin', SITE_URL).send({ status: 'confirmed' });
    expect(res.status).toBe(404);
  });
});
