import { createApp } from './app.ts';
import { createAuth } from './auth/auth.ts';
import { createDb, pingDb } from './db/client.ts';
import { seedMenu } from './menu/menu.ts';
import { loadEnv } from './env.ts';

const env = loadEnv();
const { db, pool } = createDb(env.DATABASE_URL);
const auth = createAuth({ db, env });
// New dishes from the starting menu (packages/shared/src/menu.ts) appear without a manual step.
const newDishes = await seedMenu(db).catch((err: Error) => {
  console.error('[db] could not add new dishes (have migrations run?):', err.message);
  return 0;
});
if (newDishes) console.log(`[db] added ${newDishes} new dishes to the menu`);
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
