import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { loadEnv } from '../env.ts';
import { seedMenu } from '../menu/menu.ts';
import { createDb, type Db } from './client.ts';

const MIGRATIONS_FOLDER = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** Applies any migrations in apps/api/drizzle/ that haven't run yet. Safe to run repeatedly. */
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}

/** Migrations, then the starting menu (new dishes, missing dish text). What every environment runs before serving. */
export async function prepareDatabase(db: Db): Promise<{ added: number; filled: number }> {
  await runMigrations(db);
  return seedMenu(db);
}

/** "; added 2 new dishes; filled in text for 37 dishes" or "". */
export const describeSeed = ({ added, filled }: { added: number; filled: number }) =>
  (added ? `; added ${added} new dishes to the menu` : '') + (filled ? `; filled in website text for ${filled} dishes` : '');

// `npm run db:migrate`
if (import.meta.main) {
  const { db, pool } = createDb(loadEnv().DATABASE_URL);
  try {
    console.log(`[db] migrations up to date${describeSeed(await prepareDatabase(db))}`);
  } finally {
    await pool.end();
  }
}
