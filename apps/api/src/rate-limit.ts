import type { RequestHandler } from 'express';

/**
 * Small in-memory rate limiter for public endpoints (fixed window, per client IP).
 * Enough for one API instance; with several instances each would count separately.
 */
export function rateLimit({ windowMs, max, enabled = true }: { windowMs: number; max: number; enabled?: boolean }): RequestHandler {
  const hits = new Map<string, { count: number; resetAt: number }>();
  let lastSweep = Date.now();

  return (req, res, next) => {
    if (!enabled) return next();
    const now = Date.now();
    // Drop expired entries now and then so the map can't grow without bound.
    if (now - lastSweep > windowMs) {
      for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
      lastSweep = now;
    }
    const key = req.ip ?? 'unknown';
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count++;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
      return;
    }
    next();
  };
}
