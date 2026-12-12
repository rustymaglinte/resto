import { asc, eq } from 'drizzle-orm';
import { MENU_SEED } from '@lutong-bahay/shared/menu';
import { audit } from '../audit.ts';
import type { AdminMenuItem } from '@lutong-bahay/shared/api';
import type { Db } from '../db/client.ts';
import { menuItem } from '../db/schema.ts';

export type MenuItemRow = typeof menuItem.$inferSelect;

/**
 * Adds dishes from the shared starting menu that aren't in the database yet. Never changes existing
 * rows, so prices set in Admin → Menu are kept. Safe to run on every startup.
 */
export async function seedMenu(db: Db): Promise<number> {
  const rows = MENU_SEED.map((m, i) => ({
    id: m.id,
    name: m.name,
    category: m.category,
    priceCentavos: m.price * 100,
    sortOrder: i,
  }));
  const inserted = await db.insert(menuItem).values(rows).onConflictDoNothing().returning({ id: menuItem.id });
  return inserted.length;
}

export function listMenu(db: Db) {
  return db.select().from(menuItem).orderBy(asc(menuItem.sortOrder), asc(menuItem.name));
}

export const menuView = (m: MenuItemRow): AdminMenuItem => ({
  id: m.id,
  name: m.name,
  category: m.category,
  priceCentavos: m.priceCentavos,
  available: m.available,
  active: m.active,
});

export interface MenuChanges {
  priceCentavos?: number;
  available?: boolean;
  active?: boolean;
}

/** Updates a dish and records what changed (before → after) in the audit log. */
export async function updateMenuItem(db: Db, id: string, changes: MenuChanges, actorId: string) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(menuItem).where(eq(menuItem.id, id)).for('update');
    if (!before) return undefined;
    const [after] = await tx.update(menuItem).set(changes).where(eq(menuItem.id, id)).returning();
    const diff: Record<string, { from: unknown; to: unknown }> = {};
    for (const key of Object.keys(changes) as (keyof MenuChanges)[]) {
      if (before[key] !== after[key]) diff[key] = { from: before[key], to: after[key] };
    }
    if (Object.keys(diff).length) await audit(tx, { actorId, action: 'menu.update', entityType: 'menu_item', entityId: id, details: diff });
    return after;
  });
}
