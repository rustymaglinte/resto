import { defineConfig } from 'drizzle-kit';
import { LOCAL_DATABASE_URL } from './src/env.ts';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  // Column names are camelCase in TypeScript and snake_case in Postgres. Must match db/client.ts.
  casing: 'snake_case',
  dbCredentials: { url: process.env.DATABASE_URL ?? LOCAL_DATABASE_URL },
  strict: true,
  verbose: true,
});
