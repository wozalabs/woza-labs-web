// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Production origin, used for canonical, hreflang and Open Graph URLs.
  site: 'https://www.wozalabs.com',
  // The GitHub Pages workflow sets this to /woza-labs-web for the preview.
  base: process.env.SITE_BASE ?? '/',
  // legal.astro -> /legal.html, the URLs the site already declares as canonical.
  build: { format: 'file', inlineStylesheets: 'never' },
  // V1 is a design alternative under review, not a page of its own.
  integrations: [
    sitemap({
      filter: (page) => !/\/v1(_es)?$/.test(page),
      // Same addresses as the canonical tags.
      serialize: (item) => ({ ...item, url: item.url.endsWith('/') ? item.url : `${item.url}.html` }),
    }),
  ],
  // Whitespace is significant between some inline elements.
  compressHTML: false,
});
