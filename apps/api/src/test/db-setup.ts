// Vitest global setup for `npm run test:db`: bring the test database's schema up to date once.
import { createDb } from '../db/client.ts';
import { runMigrations } from '../db/migrate.ts';
import { TEST_DATABASE_URL } from './helpers.ts';

export default async function setup() {
  const { db, pool } = createDb(TEST_DATABASE_URL);
  try {
    await runMigrations(db);
  } finally {
    await pool.end();
  }
}
