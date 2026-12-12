import { defineConfig } from 'vitest/config';

// `npm test` runs the fast tests only. Tests named *.db.test.ts need Postgres and run with
// `npm run test:db` (which sets TEST_DB=1): migrations run once first, and files run one at a
// time because they share the test database.
const withDb = process.env.TEST_DB === '1';

export default defineConfig({
  test: {
    name: 'api',
    environment: 'node',
    include: withDb ? ['src/**/*.db.test.ts'] : ['src/**/*.test.ts'],
    exclude: withDb ? [] : ['src/**/*.db.test.ts'],
    globalSetup: withDb ? ['src/test/db-setup.ts'] : [],
    fileParallelism: !withDb,
    restoreMocks: true,
  },
});
