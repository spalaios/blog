import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Canonical, RSS, sitemap and og:image URLs come from this. public/robots.txt is static: change its domain too
  site: 'https://blog-aao.pages.dev',
  integrations: [sitemap()],
  outDir: './build',
  trailingSlash: 'never',
  build: { format: 'file' },
  image: { layout: 'constrained' },
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light-dark()' } },
});
