// Runs against a real Postgres: `npm run db:up`, then `npm run test:db`.
import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { dbApp } from '../test/helpers.ts';
import { runMigrations } from './migrate.ts';

const { app, db, close } = dbApp();
afterAll(close);

describe('database', () => {
  it('applies migrations, twice without error', async () => {
    await runMigrations(db);
    await runMigrations(db);
  });

  it('serves a healthy /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.db).toBe('ok');
  });
});
