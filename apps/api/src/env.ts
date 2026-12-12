import { z } from 'zod';

/** The Postgres started by `npm run db:up` (docker-compose.yml). Used only outside production. */
export const LOCAL_DATABASE_URL = 'postgres://lutong:lutong@localhost:5433/lutong_bahay';

const schema = (production: boolean) =>
  z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    // Production must say where its database is (Railway sets DATABASE_URL); locally we fall back
    // to the Docker database so `npm run dev` works without any setup.
    DATABASE_URL: production ? z.url() : z.url().default(LOCAL_DATABASE_URL),
  });

export type Env = z.infer<ReturnType<typeof schema>>;

/** Reads and checks the environment once at startup, so a bad value fails fast with a clear message. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = schema(source.NODE_ENV === 'production').safeParse(source);
  if (!result.success) throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  return result.data;
}
