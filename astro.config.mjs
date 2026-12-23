// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

const SITE_MODIFIED = '2026-12-23T00:00:00.000Z';
/** @type {Record<string, string>} */
const BLOG_LASTMOD = {
  '/blog/leanstral-and-the-economics-of-proof/': '2026-03-17T00:00:00.000Z',
  '/blog/when-ai-writes-the-worlds-software/': '2026-03-04T00:00:00.000Z',
};

// https://astro.build/config
export default defineConfig({
  site: 'https://verifiedsoftware.dev',
  vite: {
    plugins: [tailwindcss()]
  },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/subscribe/'),
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        item.lastmod = BLOG_LASTMOD[pathname] ?? SITE_MODIFIED;
        return item;
      },
    }),
  ],
});
