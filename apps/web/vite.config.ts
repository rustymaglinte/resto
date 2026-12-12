import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import { SITE_URL } from './src/data/site.ts';

/** Replaces %SITE_URL% in index.html so social-preview tags get absolute URLs. */
const siteUrl = (): Plugin => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
});

/** In development the API runs separately (`npm run dev` starts both); forward /api to it so the site and API share one origin. */
const apiProxy = { '/api': { target: 'http://localhost:3000' } };

export default defineConfig({
  plugins: [react(), cloudflare(), siteUrl()],
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
});
