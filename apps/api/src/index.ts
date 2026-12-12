import { createApp } from './app.ts';
import { createAuth } from './auth/auth.ts';
import { createDb, pingDb } from './db/client.ts';
import { loadEnv } from './env.ts';

const env = loadEnv();
const { db, pool } = createDb(env.DATABASE_URL);
const auth = createAuth({ db, env });
const app = createApp({ checkDb: () => pingDb(db), auth, db, siteUrl: env.BETTER_AUTH_URL });

const server = app.listen(env.PORT, () => {
  console.log(`[api] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// Railway (and Docker) stop the app with SIGTERM: finish in-flight requests, then close the database pool.
let stopping = false;
function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`[api] ${signal} received, shutting down`);
  const force = setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await pool.end();
    clearTimeout(force);
    process.exit(0);
  });
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
