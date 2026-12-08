import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Canonical: https://ewastekochi.com (non-www)
// www → non-www redirect handled in src/middleware.ts (308)
export default defineConfig({
  site: 'https://ewastekochi.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  server: { port: 4321, host: true },
  devToolbar: { enabled: false },
});
