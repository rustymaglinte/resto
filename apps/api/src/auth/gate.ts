import type { RequestHandler } from 'express';

/**
 * The only Better Auth endpoints the site uses. Everything else Better Auth offers (its admin API,
 * update-user, list-sessions, sign-up, password reset links, …) stays unreachable: account changes go
 * through /api/staff with our own rules, and anything a future Better Auth version adds is closed by default.
 */
const ALLOWED = new Set([
  'POST /api/auth/sign-in/email',
  'POST /api/auth/sign-out',
  'GET /api/auth/get-session',
  'POST /api/auth/change-password',
]);

/** Auth requests are tiny (an email and a password); anything larger is refused before it's read. */
export const AUTH_BODY_LIMIT = 16 * 1024;

/**
 * Runs in front of Better Auth, which reads the request body itself (so express.json()'s limit
 * doesn't apply) and normalises paths like /api/auth/./admin/… (so prefix blocks can be bypassed).
 * Here the path must match the allow-list exactly, as sent, and the body must have a known small size.
 */
export function authGate(): RequestHandler {
  return (req, res, next) => {
    // originalUrl, not path: the raw path as the client sent it, without any normalising.
    const rawPath = req.originalUrl.split('?')[0];
    const key = `${req.method === 'HEAD' ? 'GET' : req.method} ${rawPath}`;
    if (!ALLOWED.has(key)) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    if (req.method === 'POST') {
      const length = req.headers['content-length'];
      // A body without a declared length (chunked) could be any size; browsers always send one.
      if (length === undefined) {
        res.status(411).json({ error: 'Content-Length required.' });
        return;
      }
      if (!/^\d+$/.test(length) || Number(length) > AUTH_BODY_LIMIT) {
        res.status(413).json({ error: 'Request too large.' });
        return;
      }
    }
    next();
  };
}
