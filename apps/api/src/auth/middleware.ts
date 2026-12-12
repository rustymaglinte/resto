import type { RequestHandler, Response } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import type { Role } from '@lutong-bahay/shared/roles';
import type { Auth, Session } from './auth.ts';

/** The signed-in session, set by requireAuth. */
export function sessionOf(res: Response): Session {
  const session = res.locals.session as Session | undefined;
  if (!session) throw new Error('sessionOf() used on a route without requireAuth');
  return session;
}

/** 401 unless signed in (disabled accounts have no session). Puts the session on res.locals. */
export function requireAuth(auth: Auth): RequestHandler {
  return async (req, res, next) => {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) {
      res.status(401).json({ error: 'Please sign in.' });
      return;
    }
    res.locals.session = session;
    next();
  };
}

/** 403 unless the signed-in user has one of these roles. Use after requireAuth. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(sessionOf(res).user.role as Role)) {
      res.status(403).json({ error: 'You do not have permission to do that.' });
      return;
    }
    next();
  };
}

/**
 * Blocks cross-site requests that change data. Login cookies are SameSite=Lax, which already stops
 * most of these; this also rejects any state-changing request whose Origin isn't the site.
 */
export function sameOriginWrites(siteUrl: string): RequestHandler {
  const allowed = new URL(siteUrl).origin;
  return (req, res, next) => {
    const safe = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
    const origin = req.headers.origin;
    if (!safe && origin !== undefined && origin !== allowed) {
      res.status(403).json({ error: 'Cross-site request blocked.' });
      return;
    }
    next();
  };
}
