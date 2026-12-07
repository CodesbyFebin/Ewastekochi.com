import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Static by default: every content page is prerendered to HTML at build time.
// Only /api/*, /admin/* and the registry-driven sitemap/llms endpoints are
// server-rendered (they set `export const prerender = false` themselves).
export default defineConfig({
  site: 'https://www.ewastekochi.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  server: { port: 4321, host: true },
  devToolbar: { enabled: false },
});
