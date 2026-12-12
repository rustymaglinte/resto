import { inArray } from 'drizzle-orm';
import type { Db } from './db/client.ts';
import { user } from './db/schema.ts';

/** Display names for a set of account ids (nulls and repeats ignored), for history and exports. */
export async function userNames(db: Db, ids: (string | null)[]): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (!unique.length) return new Map();
  const rows = await db.select({ id: user.id, name: user.name }).from(user).where(inArray(user.id, unique));
  return new Map(rows.map((r) => [r.id, r.name]));
}
