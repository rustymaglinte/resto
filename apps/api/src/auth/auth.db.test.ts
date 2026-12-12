// Runs against a real Postgres: `npm run db:up`, then `npm run test:db`.
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { user } from '../db/schema.ts';
import { dbApp, resetAuthTables, signedIn, SITE_URL } from '../test/helpers.ts';
import { createOwner, resetPasswordByEmail } from './accounts.ts';

const { app, db, auth, close } = dbApp();
afterAll(close);

const OWNER = { name: 'Maria Santos', email: 'owner@lutongbahay.test', password: 'owner-password-123' };
const STAFF = { name: 'Juan Dela Cruz', email: 'juan@lutongbahay.test', password: 'staff-password-123' };

beforeEach(async () => {
  await resetAuthTables(db);
  await createOwner(auth, db, OWNER);
});

const signInStatus = async (email: string, password: string) =>
  (await request(app).post('/api/auth/sign-in/email').set('Origin', SITE_URL).send({ email, password })).status;

/** Owner creates the staff account; returns its id. */
async function createStaff() {
  const owner = await signedIn(app, OWNER.email, OWNER.password);
  const res = await owner.post('/api/staff').set('Origin', SITE_URL).send(STAFF);
  expect(res.status).toBe(201);
  return { owner, staffId: res.body.account.id as string };
}

describe('owner account', () => {
  it('can sign in and sees itself as owner', async () => {
    const owner = await signedIn(app, OWNER.email, OWNER.password);
    const res = await owner.get('/api/auth/get-session');
    expect(res.body.user).toMatchObject({ email: OWNER.email, role: 'owner' });
  });

  it('is the only one: a second owner is refused, by the app and by the database', async () => {
    await expect(createOwner(auth, db, { ...STAFF })).rejects.toThrow(/already exists/);
    const { staffId } = await createStaff();
    await expect(db.update(user).set({ role: 'owner' }).where(eq(user.id, staffId))).rejects.toThrow();
  });

  it('can be recovered from the command line when the password is forgotten', async () => {
    const owner = await signedIn(app, OWNER.email, OWNER.password);
    await resetPasswordByEmail(auth, db, OWNER.email, 'brand-new-password-456');
    expect((await owner.get('/api/auth/get-session')).body).toBeNull(); // signed out everywhere
    expect(await signInStatus(OWNER.email, OWNER.password)).toBe(401);
    expect(await signInStatus(OWNER.email, 'brand-new-password-456')).toBe(200);
  });
});

describe('no public sign-up', () => {
  it('rejects sign-up', async () => {
    const res = await request(app)
      .post('/api/auth/sign-up/email')
      .set('Origin', SITE_URL)
      .send({ name: 'Mallory', email: 'mallory@example.com', password: 'mallory-password-1' });
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect((await db.select().from(user).where(eq(user.email, 'mallory@example.com'))).length).toBe(0);
  });

  it("keeps Better Auth's built-in admin endpoints closed", async () => {
    const owner = await signedIn(app, OWNER.email, OWNER.password);
    expect((await owner.get('/api/auth/admin/list-users')).status).toBe(404);
    expect(
      (await owner.post('/api/auth/admin/create-user').set('Origin', SITE_URL).send({ ...STAFF, role: 'owner' })).status,
    ).toBe(404);
  });
});

describe('/api/staff (owner only)', () => {
  it('requires sign-in', async () => {
    expect((await request(app).get('/api/staff')).status).toBe(401);
  });

  it('lets the owner create staff, who then sign in with the staff role', async () => {
    await createStaff();
    const staff = await signedIn(app, STAFF.email, STAFF.password);
    expect((await staff.get('/api/auth/get-session')).body.user.role).toBe('staff');
  });

  it('lists accounts without any password data', async () => {
    const { owner } = await createStaff();
    const res = await owner.get('/api/staff');
    expect(res.status).toBe(200);
    expect(res.body.accounts.map((a: { email: string; role: string }) => [a.email, a.role])).toEqual([
      [OWNER.email, 'owner'],
      [STAFF.email, 'staff'],
    ]);
    expect(res.text).not.toMatch(/password|hash/i);
  });

  it('forbids staff from managing accounts', async () => {
    await createStaff();
    const staff = await signedIn(app, STAFF.email, STAFF.password);
    expect((await staff.get('/api/staff')).status).toBe(403);
    const res = await staff.post('/api/staff').set('Origin', SITE_URL).send({ ...STAFF, email: 'x@lutongbahay.test' });
    expect(res.status).toBe(403);
  });

  it('validates input and rejects duplicate emails', async () => {
    const { owner } = await createStaff();
    const bad = await owner.post('/api/staff').set('Origin', SITE_URL).send({ name: 'A', email: 'nope', password: 'short' });
    expect(bad.status).toBe(400);
    expect(Object.keys(bad.body.fields).sort()).toEqual(['email', 'name', 'password']);
    const dup = await owner.post('/api/staff').set('Origin', SITE_URL).send({ ...STAFF, email: STAFF.email.toUpperCase() });
    expect(dup.status).toBe(409);
  });

  it('disabling signs staff out at once and blocks sign-in; enabling restores it', async () => {
    const { owner, staffId } = await createStaff();
    const staff = await signedIn(app, STAFF.email, STAFF.password);

    expect((await owner.post(`/api/staff/${staffId}/disable`).set('Origin', SITE_URL)).status).toBe(204);
    expect((await staff.get('/api/auth/get-session')).body).toBeNull();
    expect(await signInStatus(STAFF.email, STAFF.password)).toBe(403);

    expect((await owner.post(`/api/staff/${staffId}/enable`).set('Origin', SITE_URL)).status).toBe(204);
    expect(await signInStatus(STAFF.email, STAFF.password)).toBe(200);
  });

  it('resetting a password signs staff out and replaces the old password', async () => {
    const { owner, staffId } = await createStaff();
    const staff = await signedIn(app, STAFF.email, STAFF.password);
    const res = await owner.post(`/api/staff/${staffId}/password`).set('Origin', SITE_URL).send({ password: 'reset-password-789' });
    expect(res.status).toBe(204);
    expect((await staff.get('/api/auth/get-session')).body).toBeNull();
    expect(await signInStatus(STAFF.email, STAFF.password)).toBe(401);
    expect(await signInStatus(STAFF.email, 'reset-password-789')).toBe(200);
  });

  it('never touches the owner account', async () => {
    const owner = await signedIn(app, OWNER.email, OWNER.password);
    const ownerId = (await owner.get('/api/auth/get-session')).body.user.id;
    expect((await owner.post(`/api/staff/${ownerId}/disable`).set('Origin', SITE_URL)).status).toBe(404);
    expect(
      (await owner.post(`/api/staff/${ownerId}/password`).set('Origin', SITE_URL).send({ password: 'whatever-password-1' })).status,
    ).toBe(404);
    expect((await owner.post('/api/staff/no-such-id/disable').set('Origin', SITE_URL)).status).toBe(404);
  });

  it('blocks writes from other sites', async () => {
    const owner = await signedIn(app, OWNER.email, OWNER.password);
    const res = await owner.post('/api/staff').set('Origin', 'https://evil.example').send(STAFF);
    expect(res.status).toBe(403);
  });
});

describe('own account', () => {
  it('cannot be renamed by its user, so the names in order and reservation history stay true', async () => {
    await createStaff();
    const staff = await signedIn(app, STAFF.email, STAFF.password);
    const res = await staff.post('/api/auth/update-user').set('Origin', SITE_URL).send({ name: OWNER.name });
    expect(res.status).toBe(404);
    expect((await staff.get('/api/auth/get-session')).body.user.name).toBe(STAFF.name);
  });

  it('can still sign out', async () => {
    const owner = await signedIn(app, OWNER.email, OWNER.password);
    expect((await owner.post('/api/auth/sign-out').set('Origin', SITE_URL).send({})).status).toBe(200);
    expect((await owner.get('/api/auth/get-session')).body).toBeNull();
  });

  it('staff can change their own password', async () => {
    await createStaff();
    const staff = await signedIn(app, STAFF.email, STAFF.password);
    const res = await staff
      .post('/api/auth/change-password')
      .set('Origin', SITE_URL)
      .send({ currentPassword: STAFF.password, newPassword: 'my-own-new-password', revokeOtherSessions: true });
    expect(res.status).toBe(200);
    expect(await signInStatus(STAFF.email, 'my-own-new-password')).toBe(200);
  });
});

describe('login rate limiting', () => {
  it('blocks repeated failed sign-ins', async () => {
    const limited = dbApp({ rateLimit: true });
    try {
      const attempt = () =>
        request(limited.app)
          .post('/api/auth/sign-in/email')
          .set('Origin', SITE_URL)
          .send({ email: OWNER.email, password: 'wrong-password-000' });
      const statuses = [];
      for (let i = 0; i < 7; i++) statuses.push((await attempt()).status);
      expect(statuses).toContain(429);
    } finally {
      await limited.close();
    }
  });
});
