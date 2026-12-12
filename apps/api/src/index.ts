import { existsSync } from 'node:fs';
import path from 'node:path';
import { createApp } from './app.ts';
import { createAuth } from './auth/auth.ts';
import { createDb, pingDb } from './db/client.ts';
import { prepareDatabase } from './db/migrate.ts';
import { seedMenu } from './menu/menu.ts';
import { DEFAULT_WEB_DIST } from './web.ts';
import { loadEnv } from './env.ts';

const env = loadEnv();
if (env.NODE_ENV === 'production' && !existsSync(path.join(DEFAULT_WEB_DIST, 'index.html'))) {
  // The image always contains the site; if it doesn't, fail the deploy rather than serve only the API.
  throw new Error(`The built site is missing (${DEFAULT_WEB_DIST}). Run \`npm run build\` before starting in production.`);
}
const { db, pool } = createDb(env.DATABASE_URL);
const auth = createAuth({ db, env });
if (env.MIGRATE_ON_START) {
  // Production: bring the schema up to date before serving. A failed migration stops the deploy
  // (Railway keeps the previous version running) instead of serving against the wrong schema.
  const { newDishes } = await prepareDatabase(db);
  console.log(`[db] migrations up to date${newDishes ? `; added ${newDishes} new dishes to the menu` : ''}`);
} else {
  // Development: new dishes from the starting menu (packages/shared/src/menu.ts) appear without a manual step.
  const newDishes = await seedMenu(db).catch((err: Error) => {
    console.error('[db] could not add new dishes (have you run `npm run db:migrate`?):', err.message);
    return 0;
  });
  if (newDishes) console.log(`[db] added ${newDishes} new dishes to the menu`);
}

const app = createApp({
  checkDb: () => pingDb(db),
  auth,
  db,
  siteUrl: env.BETTER_AUTH_URL,
  trustProxy: env.TRUST_PROXY,
  // Production serves the built site from the same server; in development Vite serves it.
  webDist: env.NODE_ENV === 'production' ? DEFAULT_WEB_DIST : undefined,
});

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
  server.close(() => {
    pool
      .end()
      .catch((err: Error) => console.error('[db] error closing the pool:', err.message))
      .finally(() => {
        clearTimeout(force);
        process.exit(0);
      });
  });
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
