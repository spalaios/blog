import { defineConfig } from 'astro/config';

// Cloudflare gives each deployment its own address (abc123.project.pages.dev); main also lives at project.pages.dev
// shortcut: assumes no custom domain, replace with the real address if the blog has one
const { CF_PAGES_URL, CF_PAGES_BRANCH } = process.env;
const site = CF_PAGES_BRANCH === 'main' ? CF_PAGES_URL?.replace(/\/\/[^.]+\./, '//') : CF_PAGES_URL;

export default defineConfig({
  site: site || 'http://localhost:4321',
  outDir: './build',
  trailingSlash: 'never',
  build: { format: 'file' },
  image: { layout: 'constrained' },
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light-dark()' } },
});
