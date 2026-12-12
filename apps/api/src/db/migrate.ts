import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { loadEnv } from '../env.ts';
import { createDb, type Db } from './client.ts';

const MIGRATIONS_FOLDER = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** Applies any migrations in apps/api/drizzle/ that haven't run yet. Safe to run repeatedly. */
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}

// `npm run db:migrate`
if (import.meta.main) {
  const { db, pool } = createDb(loadEnv().DATABASE_URL);
  try {
    await runMigrations(db);
    console.log('[db] migrations up to date');
  } finally {
    await pool.end();
  }
}
