import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { PASSWORD_MAX, PASSWORD_MIN, type Role } from '@lutong-bahay/shared/roles';
import type { Db } from '../db/client.ts';
import { account, user } from '../db/schema.ts';
import type { Auth } from './auth.ts';

export const nameSchema = z.string().trim().min(2, 'Name must be at least 2 characters.').max(100);
export const emailSchema = z.email('Please enter a valid email address.').trim().toLowerCase();
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters.`)
  .max(PASSWORD_MAX, `Password must be at most ${PASSWORD_MAX} characters.`);

export const newAccountSchema = z.object({ name: nameSchema, email: emailSchema, password: passwordSchema });
export type NewAccount = z.infer<typeof newAccountSchema>;

/** Public shape of an account in API responses. Never includes password data. */
export interface AccountSummary {
  id: string;
  name: string;
  email: string;
  role: Role;
  disabled: boolean;
  createdAt: string;
}

export async function listAccounts(db: Db): Promise<AccountSummary[]> {
  const rows = await db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role, banned: user.banned, createdAt: user.createdAt })
    .from(user)
    .orderBy(user.createdAt);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    role: r.role as Role,
    disabled: r.banned,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function findAccount(db: Db, id: string) {
  const [row] = await db.select({ id: user.id, role: user.role }).from(user).where(eq(user.id, id));
  return row;
}

export async function ownerExists(db: Db): Promise<boolean> {
  const [row] = await db.select({ id: user.id }).from(user).where(eq(user.role, 'owner' satisfies Role)).limit(1);
  return !!row;
}

/**
 * Creates the one owner account. Used by the `owner:create` command, never over HTTP.
 * Throws if an owner already exists (the database would refuse a second one anyway).
 */
export async function createOwner(auth: Auth, db: Db, input: NewAccount) {
  const data = newAccountSchema.parse(input);
  if (await ownerExists(db)) throw new Error('An owner account already exists. There can only be one.');
  // Server-side call (no request headers): Better Auth allows it without a signed-in admin.
  const { user: created } = await auth.api.createUser({ body: { ...data, role: 'owner' satisfies Role } });
  return created;
}

/**
 * Sets a new password for any account and signs it out everywhere. Used by `owner:reset-password`
 * when the owner is locked out (nobody else in the app can reset the owner's password).
 */
export async function resetPasswordByEmail(auth: Auth, db: Db, email: string, password: string) {
  const parsedEmail = emailSchema.parse(email);
  const parsedPassword = passwordSchema.parse(password);
  const [row] = await db.select({ id: user.id }).from(user).where(eq(user.email, parsedEmail));
  if (!row) throw new Error(`No account with email ${parsedEmail}.`);
  const ctx = await auth.$context;
  const hash = await ctx.password.hash(parsedPassword);
  await db.update(account).set({ password: hash }).where(eq(account.userId, row.id));
  await ctx.internalAdapter.deleteUserSessions(row.id);
}
