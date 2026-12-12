import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from './app.ts';
import { createAuth } from './auth/auth.ts';
import { createDb } from './db/client.ts';
import { offlineApp, TEST_ENV } from './test/helpers.ts';

// A tiny stand-in for apps/web/dist.
const dist = mkdtempSync(path.join(tmpdir(), 'lb-dist-'));
mkdirSync(path.join(dist, 'assets'));
writeFileSync(path.join(dist, 'index.html'), '<!doctype html><title>Lutong Bahay</title><div id="root"></div>');
writeFileSync(path.join(dist, 'assets', 'index-abc123.js'), `console.log(${JSON.stringify('x'.repeat(5000))});`);
writeFileSync(path.join(dist, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');
afterAll(() => rmSync(dist, { recursive: true, force: true }));

const app = offlineApp(undefined, { webDist: dist });

describe('serving the site', () => {
  it('serves index.html for the home page and every client-side route', async () => {
    for (const url of ['/', '/menu/seafood', '/admin/orders', '/reservation/K7Q9X3MP']) {
      const res = await request(app).get(url);
      expect(res.status, url).toBe(200);
      expect(res.text, url).toContain('<div id="root">');
      expect(res.headers['cache-control'], url).toBe('no-cache');
    }
  });

  it('caches fingerprinted assets for a year and other files briefly', async () => {
    const asset = await request(app).get('/assets/index-abc123.js');
    expect(asset.status).toBe(200);
    expect(asset.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    const icon = await request(app).get('/favicon.svg');
    expect(icon.headers['cache-control']).toBe('public, max-age=0, must-revalidate');
  });

  it('returns real 404s for missing files and unknown API routes, not the HTML page', async () => {
    expect((await request(app).get('/assets/missing.js')).status).toBe(404);
    const api = await request(app).get('/api/nope');
    expect(api.status).toBe(404);
    expect(api.body).toEqual({ error: 'Not found' });
  });

  it('compresses text responses', async () => {
    const res = await request(app).get('/assets/index-abc123.js').set('Accept-Encoding', 'gzip');
    expect(res.headers['content-encoding']).toBe('gzip');
  });

  it('works as API-only when there is no build', async () => {
    const apiOnly = offlineApp(undefined, { webDist: path.join(dist, 'does-not-exist') });
    expect((await request(apiOnly).get('/')).status).toBe(404);
    expect((await request(apiOnly).get('/api/health')).status).toBe(200);
  });
});

describe('security headers', () => {
  it('sends the same protections the Cloudflare config did, on pages and API alike', async () => {
    for (const url of ['/', '/api/health']) {
      const h = (await request(app).get(url)).headers;
      expect(h['content-security-policy'], url).toContain("default-src 'self'");
      expect(h['content-security-policy'], url).toContain("frame-ancestors 'none'");
      expect(h['content-security-policy'], url).toContain('frame-src https://www.google.com https://maps.google.com');
      expect(h['content-security-policy'], url).toContain('style-src');
      expect(h['x-frame-options'], url).toBe('DENY');
      expect(h['x-content-type-options'], url).toBe('nosniff');
      expect(h['referrer-policy'], url).toBe('strict-origin-when-cross-origin');
      expect(h['strict-transport-security'], url).toBeUndefined(); // test site is http://localhost
      expect(h['permissions-policy'], url).toContain('camera=()');
      expect(h['x-powered-by'], url).toBeUndefined();
    }
  });
});

describe('HTTPS-only headers', () => {
  it('are sent when the site is served over HTTPS', async () => {
    const { db } = createDb('postgres://offline:offline@127.0.0.1:1/none');
    const auth = createAuth({ db, env: { ...TEST_ENV, BETTER_AUTH_URL: 'https://lutongbahay.com' }, rateLimit: false });
    const secure = createApp({ checkDb: async () => {}, auth, db, siteUrl: 'https://lutongbahay.com' });
    const h = (await request(secure).get('/api/health')).headers;
    expect(h['strict-transport-security']).toBe('max-age=31536000');
    expect(h['content-security-policy']).toContain('upgrade-insecure-requests');
  });
});

describe('client IP behind a proxy', () => {
  // The code lookup rate limit (30/min per IP) runs before any database access, and a malformed
  // code is answered without the database, so this works offline.
  const lookups = async (target: ReturnType<typeof offlineApp>, ip: string, n: number) => {
    const statuses: number[] = [];
    for (let i = 0; i < n; i++) statuses.push((await request(target).get('/api/reservations/nope').set('X-Forwarded-For', ip)).status);
    return statuses;
  };

  it('rate-limits each visitor separately when the proxy is trusted', async () => {
    const proxied = offlineApp(undefined, { rateLimit: true, trustProxy: 1 });
    expect((await lookups(proxied, '203.0.113.7', 31)).at(-1)).toBe(429);
    expect(await lookups(proxied, '198.51.100.20', 1)).toEqual([404]); // a different visitor isn't blocked
  });

  it('ignores X-Forwarded-For when no proxy is trusted (a client cannot dodge the limit)', async () => {
    const direct = offlineApp(undefined, { rateLimit: true, trustProxy: 0 });
    await lookups(direct, '203.0.113.7', 30);
    expect(await lookups(direct, '198.51.100.20', 1)).toEqual([429]);
  });
});
