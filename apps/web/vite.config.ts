import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
import { SITE_URL } from './src/data/site.ts';

/** Replaces %SITE_URL% in index.html so social-preview tags get absolute URLs. */
const siteUrl = (): Plugin => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
});

export default defineConfig({
  plugins: [react(), cloudflare(), siteUrl()],
});
