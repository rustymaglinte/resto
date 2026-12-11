import { defineConfig } from 'vitest/config';

// Unit tests run without the Cloudflare plugin (pure logic and data checks).
export default defineConfig({
  test: { include: ['src/**/*.test.ts'] },
});
