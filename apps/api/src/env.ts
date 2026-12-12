import { z } from 'zod';

/** The Postgres started by `npm run db:up` (docker-compose.yml). Used only outside production. */
export const LOCAL_DATABASE_URL = 'postgres://lutong:lutong@localhost:5433/lutong_bahay';
/** In development the site (Vite, :5173) forwards /api to the API, so that's the origin browsers see. */
const LOCAL_SITE_URL = 'http://localhost:5173';
/** Signs session cookies in development and tests only. Production must set its own. */
const DEV_AUTH_SECRET = 'dev-only-secret-not-for-production-0123456789';

const schema = (production: boolean) =>
  z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    // Production must state every value below (Railway sets DATABASE_URL); locally they default
    // so `npm run dev` works without any setup.
    DATABASE_URL: production ? z.url() : z.url().default(LOCAL_DATABASE_URL),
    /** The public URL of the site, e.g. https://lutongbahay.com. Login cookies only work on this origin. */
    BETTER_AUTH_URL: production ? z.url() : z.url().default(LOCAL_SITE_URL),
    /** Random string of 32+ characters, e.g. from `openssl rand -base64 32`. Changing it signs everyone out. */
    BETTER_AUTH_SECRET: production
      ? z.string().min(32, 'must be at least 32 characters')
      : z.string().min(32).default(DEV_AUTH_SECRET),
    /**
     * How many proxies sit in front of the app and append to X-Forwarded-For (Railway: 1). Used to find
     * each visitor's real IP for rate limiting. 0 = use the direct connection (local development).
     */
    TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(production ? 1 : 0),
    /** Apply migrations and new dishes when the server starts (default on in production). */
    MIGRATE_ON_START: z
      .enum(['true', 'false'])
      .default(production ? 'true' : 'false')
      .transform((v) => v === 'true'),
  });

export type Env = z.infer<ReturnType<typeof schema>>;

/** Reads and checks the environment once at startup, so a bad value fails fast with a clear message. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = schema(source.NODE_ENV === 'production').safeParse(source);
  if (!result.success) throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  // A real (HTTPS) site must never run on the public development secret, even if NODE_ENV was forgotten.
  if (result.data.BETTER_AUTH_SECRET === DEV_AUTH_SECRET && result.data.BETTER_AUTH_URL.startsWith('https:')) {
    throw new Error('Invalid environment variables:\nBETTER_AUTH_SECRET is the development default; set a real secret for an https site.');
  }
  return result.data;
}
