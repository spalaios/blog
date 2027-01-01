import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';

// Matches the 26rem max-width of article images in index.css, so browsers don't download larger files than they show
const articleImageWidth = {
  name: 'article-image-width',
  element: {
    filter: ['img'],
    visit: (node, ctx) => ctx.setProperty(node, 'width', 416),
  },
};

export default defineConfig({
  // Canonical, RSS, sitemap and og:image URLs come from this. public/robots.txt is static: change its domain too
  site: 'https://blog-aao.pages.dev',
  integrations: [sitemap()],
  outDir: './build',
  trailingSlash: 'never',
  build: { format: 'file' },
  image: { layout: 'constrained' },
  markdown: {
    processor: satteri({ hastPlugins: [articleImageWidth] }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light-dark()' },
  },
});
