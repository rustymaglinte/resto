import { and, asc, eq, isNull, ne, sql } from 'drizzle-orm';
import type { AdminDish, AdminMenuItem, PublicDish } from '@lutong-bahay/shared/api';
import type { CategoryId } from '@lutong-bahay/shared/categories';
import { dishSlug, hasAnyText, MENU_SEED, type DishCopyByLang } from '@lutong-bahay/shared/menu';
import { audit } from '../audit.ts';
import type { Db, Tx } from '../db/client.ts';
import { menuItem } from '../db/schema.ts';
import { refuse, type Refusal } from '../result.ts';
import { photoPath } from './photos.ts';

export type MenuItemRow = typeof menuItem.$inferSelect;

// ─── Starting menu ─────────────────────────────────────────────────────────────────────────

/**
 * Applies the starting menu (packages/shared/src/menu/): adds dishes that aren't in the database yet,
 * and gives existing dishes that have no website text yet their starting text and photo. Never changes
 * anything that's already set, so edits made in Admin → Menu are kept. Safe to run on every startup.
 */
export async function seedMenu(db: Db): Promise<{ added: number; filled: number }> {
  const rows = MENU_SEED.map((m, i) => ({
    id: m.id,
    name: m.name,
    category: m.category,
    priceCentavos: m.price * 100,
    sortOrder: i,
    photo: m.photo ?? m.id,
    copy: { en: m.copy.en, fil: m.copy.fil } satisfies DishCopyByLang,
  }));
  const added = await db.insert(menuItem).values(rows).onConflictDoNothing().returning({ id: menuItem.id });
  const addedIds = new Set(added.map((r) => r.id));

  // Content for dishes that existed before dishes had content (e.g. seeded with a price only).
  const filledIds = new Set<string>();
  for (const row of rows) {
    if (addedIds.has(row.id)) continue;
    const [updated] = await db
      .update(menuItem)
      .set({ copy: row.copy, photo: sql`coalesce(${menuItem.photo}, ${row.photo})` })
      .where(and(eq(menuItem.id, row.id), isNull(menuItem.copy)))
      .returning({ id: menuItem.id });
    if (updated) filledIds.add(updated.id);
  }

  // Signature flags, only for dishes this run just added or filled in: on any other dish the
  // signature is the owner's choice (including choosing none), so it's left alone. The check uses the
  // dish's current category, which can't collide with the one-signature-per-category rule.
  for (const m of MENU_SEED.filter((d) => d.signature && (addedIds.has(d.id) || filledIds.has(d.id)))) {
    await db.execute(sql`
      update ${menuItem} set signature = true
       where ${menuItem.id} = ${m.id}
         and not exists (
           select 1 from ${menuItem} other
            where other.category = ${menuItem.category} and other.signature and other.id <> ${menuItem.id})`);
  }
  return { added: added.length, filled: filledIds.size };
}

// ─── Reading ───────────────────────────────────────────────────────────────────────────────

export function listMenu(db: Db) {
  return db.select().from(menuItem).orderBy(asc(menuItem.sortOrder), asc(menuItem.name));
}

export async function findDish(db: Db, id: string) {
  const [row] = await db.select().from(menuItem).where(eq(menuItem.id, id));
  return row;
}


export const menuView = (m: MenuItemRow): AdminMenuItem => ({
  id: m.id,
  name: m.name,
  category: m.category,
  priceCentavos: m.priceCentavos,
  available: m.available,
  active: m.active,
  showOnWebsite: m.showOnWebsite,
  signature: m.signature,
  photoUrl: m.photoId ? photoPath(m.photoId) : null,
  photo: m.photo,
  hasCopy: !!m.copy,
  hasFilipino: hasAnyText(m.copy?.fil),
});

export const dishView = (m: MenuItemRow): AdminDish => ({ ...menuView(m), copy: m.copy });

/** What the website lists: dishes on the menu, shown on the website, with text written. */
export async function publicMenu(db: Db): Promise<PublicDish[]> {
  const rows = await listMenu(db);
  return rows
    .filter((m): m is MenuItemRow & { copy: DishCopyByLang } => m.active && m.showOnWebsite && !!m.copy)
    .map((m) => ({
      id: m.id,
      name: m.name,
      category: m.category as CategoryId,
      signature: m.signature,
      priceCentavos: m.priceCentavos,
      available: m.available,
      photoUrl: m.photoId ? photoPath(m.photoId) : null,
      photo: m.photo,
      copy: m.copy,
    }));
}

// ─── Changing ──────────────────────────────────────────────────────────────────────────────

export interface DishFields {
  name: string;
  category: CategoryId;
  priceCentavos: number;
  showOnWebsite: boolean;
  signature: boolean;
  copy: DishCopyByLang;
}

/**
 * Serialises changes that read-then-write shared state (a category's signature, a new dish's id), so
 * two requests at once (double-click, two tabs) take turns instead of one failing. Released at commit.
 */
async function lock(tx: Tx, key: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);
}

/** Makes `id` the only signature dish of `category` (the old one stops being featured). */
async function claimSignature(tx: Tx, category: string, id: string) {
  await lock(tx, `menu-signature:${category}`);
  await tx
    .update(menuItem)
    .set({ signature: false })
    .where(and(eq(menuItem.category, category), eq(menuItem.signature, true), ne(menuItem.id, id)));
}

/** A free id for a new dish, from its name: "sinigang-na-hipon", then "-2", "-3", … if taken. */
async function freeId(tx: Tx, name: string): Promise<string> {
  const base = dishSlug(name);
  await lock(tx, `menu-id:${base}`);
  const taken = new Set(
    (await tx.select({ id: menuItem.id }).from(menuItem).where(sql`${menuItem.id} = ${base} or ${menuItem.id} like ${base + '-%'}`)).map(
      (r) => r.id,
    ),
  );
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** Adds a dish (owner). It goes last in the menu order and has no photo until one is added. */
export async function createDish(db: Db, fields: DishFields, actorId: string): Promise<MenuItemRow> {
  return db.transaction(async (tx) => {
    const id = await freeId(tx, fields.name);
    const [{ next }] = await tx.select({ next: sql<number>`coalesce(max(${menuItem.sortOrder}), -1)::int + 1` }).from(menuItem);
    if (fields.signature) await claimSignature(tx, fields.category, id);
    const [row] = await tx
      .insert(menuItem)
      .values({ id, ...fields, sortOrder: next, photo: null })
      .returning();
    await audit(tx, { actorId, action: 'menu.create', entityType: 'menu_item', entityId: id, details: { ...fields } });
    return row;
  });
}

export type MenuChanges = Partial<DishFields & { available: boolean; active: boolean }>;

/** Updates a dish and records what changed (before → after) in the audit log. */
export async function updateMenuItem(db: Db, id: string, changes: MenuChanges, actorId: string): Promise<MenuItemRow | Refusal> {
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(menuItem).where(eq(menuItem.id, id)).for('update');
    if (!before) return refuse(404, 'Dish not found.');
    const category = changes.category ?? before.category;
    const signature = changes.signature ?? before.signature;
    if (signature && (changes.signature || changes.category)) await claimSignature(tx, category, id);
    const [after] = await tx.update(menuItem).set(changes).where(eq(menuItem.id, id)).returning();
    const diff: Record<string, { from: unknown; to: unknown }> = {};
    for (const key of Object.keys(changes) as (keyof MenuChanges)[]) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) diff[key] = { from: before[key], to: after[key] };
    }
    if (Object.keys(diff).length) await audit(tx, { actorId, action: 'menu.update', entityType: 'menu_item', entityId: id, details: diff });
    return after;
  });
}
