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

/** Migrations, then reference data (new dishes from the starting menu). What every environment runs before serving. */
export async function prepareDatabase(db: Db): Promise<{ newDishes: number }> {
  await runMigrations(db);
  return { newDishes: await seedMenu(db) };
}

// `npm run db:migrate`
if (import.meta.main) {
  const { db, pool } = createDb(loadEnv().DATABASE_URL);
  try {
    const { newDishes } = await prepareDatabase(db);
    console.log(`[db] migrations up to date${newDishes ? `; added ${newDishes} new dishes to the menu` : ''}`);
  } finally {
    await pool.end();
  }
}
