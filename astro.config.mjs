import { defineConfig } from 'astro/config';

export default defineConfig({
  // shortcut: CF_PAGES_URL is a per-deployment address, set the real domain here once it is fixed
  site: process.env.CF_PAGES_URL || 'http://localhost:4321',
  outDir: './build',
  trailingSlash: 'never',
  build: { format: 'file' },
  image: { layout: 'constrained' },
  markdown: { shikiConfig: { theme: 'github-light' } },
});
