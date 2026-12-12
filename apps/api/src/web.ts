import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type RequestHandler, type Router } from 'express';
import helmet from 'helmet';

/** Where `npm run build` puts the site (apps/web/dist). */
export const DEFAULT_WEB_DIST = fileURLToPath(new URL('../../web/dist', import.meta.url));

/**
 * Security headers for every response (moved here from Cloudflare's _headers file). If you add a
 * third-party service (analytics, a booking widget, another map provider), allow its domain below
 * or the browser will block it.
 */
export function securityHeaders(siteUrl: string): RequestHandler[] {
  // HTTPS-only protections; skipped for http://localhost so a local production build still works.
  const https = new URL(siteUrl).protocol === 'https:';
  return [
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", 'https://fonts.googleapis.com'],
          fontSrc: ['https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          frameSrc: ['https://www.google.com', 'https://maps.google.com'], // the Location map
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          frameAncestors: ["'none'"],
          ...(https && { upgradeInsecureRequests: [] }),
        },
      },
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      strictTransportSecurity: https ? { maxAge: 31_536_000, includeSubDomains: false } : false,
      // The Google Maps embed and Google Fonts don't send CORP headers; these would block them.
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'same-origin' },
    }),
    (_req, res, next) => {
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
      next();
    },
  ];
}

/**
 * Serves the built site: fingerprinted /assets/* cached for a year, everything else revalidated,
 * and index.html for any other path so the React router can handle /menu/seafood, /admin, etc.
 * Returns null when the site hasn't been built (e.g. running the API alone in development).
 */
export function webRouter(dist: string = DEFAULT_WEB_DIST): Router | null {
  const indexHtml = path.join(dist, 'index.html');
  if (!existsSync(indexHtml)) return null;

  const router = express.Router();
  router.use(
    express.static(dist, {
      index: false,
      setHeaders(res, filePath) {
        const immutable = filePath.startsWith(path.join(dist, 'assets') + path.sep);
        res.setHeader('Cache-Control', immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate');
      },
    }),
  );
  router.get('/{*path}', (req, res, next) => {
    // Missing files (a typo'd /assets/x.js, /favicon.png) get a real 404, not the HTML page.
    if (req.path.startsWith('/api/') || path.extname(req.path)) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexHtml);
  });
  return router;
}
