// Runs against a real Postgres: `npm run db:up`, then `npm run test:db`.
import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.ts';
import { createDb, pingDb } from './client.ts';
import { runMigrations } from './migrate.ts';

const url = process.env.TEST_DATABASE_URL ?? 'postgres://lutong:lutong@localhost:5433/lutong_bahay_test';
const { db, pool } = createDb(url);
afterAll(() => pool.end());

describe('database', () => {
  it('applies migrations, twice without error', async () => {
    await runMigrations(db);
    await runMigrations(db);
  });

  it('serves a healthy /api/health', async () => {
    const res = await request(createApp({ checkDb: () => pingDb(db) })).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.db).toBe('ok');
  });
});
