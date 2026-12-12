import pg from 'pg';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from './schema.ts';

/** A connection pool plus the typed Drizzle client on top of it. Create one per process. */
export function createDb(databaseUrl: string) {
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 10 });
  // An idle connection can drop (e.g. the database restarts). Log it instead of crashing the process;
  // the pool replaces the connection on the next query.
  pool.on('error', (err) => console.error('[db] idle connection error:', err.message));
  const db = drizzle({ client: pool, schema, casing: 'snake_case' });
  return { pool, db };
}

export type Db = ReturnType<typeof createDb>['db'];
/** An open transaction (the `tx` in db.transaction(async (tx) => …)). */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/** Throws if the database can't answer a trivial query. */
export async function pingDb(db: Db): Promise<void> {
  await db.execute(sql`select 1`);
}
