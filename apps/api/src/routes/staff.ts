import { Router, type Request, type Response } from 'express';
import { APIError } from 'better-auth/api';
import { fromNodeHeaders } from 'better-auth/node';
import { z } from 'zod';
import type { Role } from '@lutong-bahay/shared/roles';
import type { Auth } from '../auth/auth.ts';
import { findAccount, listAccounts, newAccountSchema, passwordSchema } from '../auth/accounts.ts';
import { requireAuth, requireRole } from '../auth/middleware.ts';
import type { Db } from '../db/client.ts';

/**
 * /api/staff: account management, for the owner only.
 *   GET    /                 list all accounts (owner first)
 *   POST   /                 create a staff account          { name, email, password }
 *   POST   /:id/disable      disable a staff account (signs them out immediately)
 *   POST   /:id/enable       re-enable it
 *   POST   /:id/password     set a new password (signs them out) { password }
 * The owner account itself can't be changed here.
 */
export function staffRouter(auth: Auth, db: Db): Router {
  const router = Router();
  router.use(requireAuth(auth), requireRole('owner'));

  const headers = (req: Request) => fromNodeHeaders(req.headers);

  router.get('/', async (_req, res) => {
    res.json({ accounts: await listAccounts(db) });
  });

  router.post('/', async (req, res) => {
    const body = parse(newAccountSchema, req.body, res);
    if (!body) return;
    // Role comes from the plugin's defaultRole ('staff'); the owner can't create another owner.
    const { user } = await auth.api.createUser({ headers: headers(req), body });
    res.status(201).json({ account: { id: user.id, name: user.name, email: user.email } });
  });

  /** Loads the target and checks it's a staff account; 404 otherwise (including the owner). */
  async function staffTarget(req: Request, res: Response) {
    const target = await findAccount(db, String(req.params.id));
    if (!target || target.role !== ('staff' satisfies Role)) {
      res.status(404).json({ error: 'Staff account not found.' });
      return null;
    }
    return target;
  }

  router.post('/:id/disable', async (req, res) => {
    const target = await staffTarget(req, res);
    if (!target) return;
    await auth.api.banUser({ headers: headers(req), body: { userId: target.id, banReason: 'Disabled by the owner' } });
    res.status(204).end();
  });

  router.post('/:id/enable', async (req, res) => {
    const target = await staffTarget(req, res);
    if (!target) return;
    await auth.api.unbanUser({ headers: headers(req), body: { userId: target.id } });
    res.status(204).end();
  });

  router.post('/:id/password', async (req, res) => {
    const target = await staffTarget(req, res);
    if (!target) return;
    const body = parse(z.object({ password: passwordSchema }), req.body, res);
    if (!body) return;
    await auth.api.setUserPassword({ headers: headers(req), body: { userId: target.id, newPassword: body.password } });
    await auth.api.revokeUserSessions({ headers: headers(req), body: { userId: target.id } });
    res.status(204).end();
  });

  // Better Auth errors (e.g. email already used) → a clear status and message instead of a 500.
  router.use((err: unknown, _req: Request, res: Response, next: (err?: unknown) => void) => {
    if (!(err instanceof APIError)) return next(err);
    const exists = err.body?.code === 'USER_ALREADY_EXISTS' || err.body?.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL';
    if (exists) {
      res.status(409).json({ error: 'An account with that email already exists.' });
      return;
    }
    const status = err.statusCode >= 400 && err.statusCode < 500 ? err.statusCode : 500;
    res.status(status).json({ error: status === 500 ? 'Internal server error' : (err.body?.message ?? 'Request failed') });
  });

  return router;
}

/** Validates a request body; on failure sends 400 with the first message per field and returns null. */
function parse<T>(schema: z.ZodType<T>, body: unknown, res: Response): T | null {
  const result = schema.safeParse(body ?? {});
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    fields[key] ??= issue.message;
  }
  res.status(400).json({ error: 'Please check the highlighted fields.', fields });
  return null;
}
