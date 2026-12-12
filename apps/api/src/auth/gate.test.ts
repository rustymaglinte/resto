import { request as httpRequest } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { offlineApp, SITE_URL } from '../test/helpers.ts';
import { AUTH_BODY_LIMIT } from './gate.ts';

const app = offlineApp();

// Sends a request with the path exactly as written (supertest and fetch would normalise /./ away).
let base: { host: string; port: number };
let server: ReturnType<typeof app.listen>;
beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = { host: '127.0.0.1', port: (server.address() as AddressInfo).port };
});
afterAll(() => server.close());

function raw(method: string, path: string, headers: Record<string, string> = {}, body?: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ ...base, method, path, headers }, (res) => {
      res.resume();
      resolve(res.statusCode ?? 0);
    });
    req.on('error', reject);
    if (body !== undefined) req.write(body);
    req.end();
  });
}

describe('auth gate', () => {
  it('keeps every Better Auth endpoint the site does not use closed', async () => {
    for (const [method, path] of [
      ['GET', '/api/auth/admin/list-users'],
      ['POST', '/api/auth/admin/set-user-password'],
      ['POST', '/api/auth/update-user'],
      ['GET', '/api/auth/list-sessions'],
      ['POST', '/api/auth/sign-up/email'],
      ['POST', '/api/auth/request-password-reset'],
      ['GET', '/api/auth/ok'],
    ]) {
      expect(await raw(method, path, { 'Content-Length': '2' }, '{}'), `${method} ${path}`).toBe(404);
    }
  });

  it('cannot be bypassed with dot segments, encoding or capitals', async () => {
    for (const path of [
      '/api/auth/./admin/list-users',
      '/api/auth/x/../admin/list-users',
      '/api/auth/%2e/admin/list-users',
      '/api/auth//admin/list-users',
      '/API/AUTH/admin/list-users',
      '/api/auth/./get-session',
      '/api/auth/Get-Session',
    ]) {
      expect(await raw('GET', path), path).toBe(404);
    }
  });

  it('lets the endpoints the site uses through', async () => {
    // No database here, so a signed-out session check is the one that answers fully.
    const res = await request(app).get('/api/auth/get-session?disableCookieCache=true');
    expect(res.status).toBe(200);
    expect(res.body).toBeNull();
  });

  it('refuses oversized or unsized bodies before Better Auth reads them', async () => {
    const big = JSON.stringify({ email: 'a@b.co', password: 'x'.repeat(AUTH_BODY_LIMIT) });
    const tooBig = await request(app).post('/api/auth/sign-in/email').set('Origin', SITE_URL).set('Content-Type', 'application/json').send(big);
    expect(tooBig.status).toBe(413);
    // Chunked upload: no Content-Length header at all.
    expect(await raw('POST', '/api/auth/sign-in/email', { 'Transfer-Encoding': 'chunked', 'Content-Type': 'application/json' }, '{}')).toBe(411);
  });
});
