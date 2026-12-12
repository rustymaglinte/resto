import { sql } from 'drizzle-orm';
import request from 'supertest';
import { createApp } from '../app.ts';
import { createAuth, type Auth } from '../auth/auth.ts';
import { createDb, pingDb, type Db } from '../db/client.ts';
import { seedMenu } from '../menu/menu.ts';

export const SITE_URL = 'http://localhost:5173';
export const TEST_ENV = {
  NODE_ENV: 'test',
  BETTER_AUTH_URL: SITE_URL,
  BETTER_AUTH_SECRET: 'test-secret-test-secret-test-secret-0123',
} as const;

export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://lutong:lutong@localhost:5433/lutong_bahay_test';

/**
 * An app for fast tests that never reach a database: nothing connects until a query runs,
 * so routes that don't touch the database (health with a fake check, 404s) work offline.
 */
export function offlineApp(
  checkDb: () => Promise<void> = async () => {},
  options: { rateLimit?: boolean; trustProxy?: number; webDist?: string } = {},
) {
  const { db } = createDb('postgres://offline:offline@127.0.0.1:1/none');
  const auth = createAuth({ db, env: TEST_ENV, rateLimit: options.rateLimit ?? false });
  return createApp({ checkDb, auth, db, siteUrl: SITE_URL, rateLimit: false, ...options });
}

/** An app on the real test database. Call `close()` in afterAll. */
export function dbApp({ rateLimit = false } = {}) {
  const { db, pool } = createDb(TEST_DATABASE_URL);
  const auth = createAuth({ db, env: TEST_ENV, rateLimit });
  const app = createApp({ checkDb: () => pingDb(db), auth, db, siteUrl: SITE_URL, rateLimit });
  return { app, db, auth, close: () => pool.end() };
}

/** Empties the auth tables between tests (and anything that references accounts). */
export async function resetAuthTables(db: Db) {
  await db.execute(sql`truncate table "user", "session", "account", "verification" cascade`);
}

/** Empties the order tables and the audit log, and resets the menu to the starting prices. */
export async function resetOrders(db: Db) {
  await db.execute(sql`truncate table "payment", "order_item", "pos_order", "audit_log" restart identity`);
  await db.execute(sql`truncate table "menu_item" cascade`);
  await seedMenu(db);
}

/** Empties the reservation tables between tests. */
export async function resetReservations(db: Db) {
  await db.execute(sql`truncate table "reservation_event", "reservation"`);
}

/** A supertest agent that keeps cookies, signed in as the given account. Fails the test if sign-in fails. */
export async function signedIn(app: ReturnType<typeof createApp>, email: string, password: string) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/sign-in/email').set('Origin', SITE_URL).send({ email, password });
  if (res.status !== 200) throw new Error(`sign-in as ${email} failed: ${res.status} ${res.text}`);
  return agent;
}

export type { Auth };
