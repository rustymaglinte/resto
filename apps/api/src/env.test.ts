import { describe, expect, it } from 'vitest';
import { LOCAL_DATABASE_URL, loadEnv } from './env.ts';

const PROD = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgres://u:p@db:5432/x',
  BETTER_AUTH_URL: 'https://lutongbahay.com',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
};

describe('loadEnv', () => {
  it('uses local defaults in development', () => {
    const env = loadEnv({});
    expect(env).toMatchObject({ NODE_ENV: 'development', PORT: 3000, DATABASE_URL: LOCAL_DATABASE_URL });
    expect(env.BETTER_AUTH_URL).toBe('http://localhost:5173');
    expect(env.BETTER_AUTH_SECRET.length).toBeGreaterThanOrEqual(32);
  });

  it('accepts a complete production environment', () => {
    expect(loadEnv(PROD)).toMatchObject(PROD);
  });

  it('requires every production value instead of using the development defaults', () => {
    for (const key of ['DATABASE_URL', 'BETTER_AUTH_URL', 'BETTER_AUTH_SECRET'] as const) {
      const env: Record<string, string> = { ...PROD };
      delete env[key];
      expect(() => loadEnv(env), key).toThrow(new RegExp(key));
    }
  });

  it('rejects a short auth secret in production', () => {
    expect(() => loadEnv({ ...PROD, BETTER_AUTH_SECRET: 'too-short' })).toThrow(/32 characters/);
  });

  it('refuses the development secret for an https site, even without NODE_ENV=production', () => {
    expect(() => loadEnv({ BETTER_AUTH_URL: 'https://lutongbahay.com' })).toThrow(/development default/);
    expect(loadEnv({ BETTER_AUTH_URL: 'https://lutongbahay.com', BETTER_AUTH_SECRET: 'b'.repeat(32) }).BETTER_AUTH_URL).toBe(
      'https://lutongbahay.com',
    );
  });

  it('reads PORT as a number and rejects nonsense', () => {
    expect(loadEnv({ PORT: '8080' }).PORT).toBe(8080);
    expect(() => loadEnv({ PORT: 'eighty' })).toThrow(/PORT/);
  });
});
