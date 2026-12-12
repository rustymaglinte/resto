import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from './app.ts';

const appWith = (checkDb: () => Promise<void>) => createApp({ checkDb });

describe('GET /api/health', () => {
  it('reports ok when the database answers', async () => {
    const res = await request(appWith(async () => {})).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'ok' });
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('returns 503 without leaking the database error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await request(appWith(() => Promise.reject(new Error('password authentication failed')))).get(
      '/api/health',
    );
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'error', db: 'unreachable' });
    expect(res.text).not.toContain('password');
  });
});

describe('API basics', () => {
  const app = appWith(async () => {});

  it('answers unknown API routes with JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(app).post('/api/nope').set('Content-Type', 'application/json').send('{"oops"');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTypeOf('string');
  });

  it('does not advertise Express', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
