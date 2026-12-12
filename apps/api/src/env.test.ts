import { describe, expect, it } from 'vitest';
import { LOCAL_DATABASE_URL, loadEnv } from './env.ts';

describe('loadEnv', () => {
  it('uses local defaults in development', () => {
    expect(loadEnv({})).toEqual({ NODE_ENV: 'development', PORT: 3000, DATABASE_URL: LOCAL_DATABASE_URL });
  });

  it('requires DATABASE_URL in production', () => {
    expect(() => loadEnv({ NODE_ENV: 'production' })).toThrow(/DATABASE_URL/);
    expect(loadEnv({ NODE_ENV: 'production', DATABASE_URL: 'postgres://u:p@db:5432/x' }).DATABASE_URL).toBe(
      'postgres://u:p@db:5432/x',
    );
  });

  it('reads PORT as a number and rejects nonsense', () => {
    expect(loadEnv({ PORT: '8080' }).PORT).toBe(8080);
    expect(() => loadEnv({ PORT: 'eighty' })).toThrow(/PORT/);
  });
});
