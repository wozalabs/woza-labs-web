// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Production origin, used for canonical, hreflang and Open Graph URLs.
  site: 'https://www.wozalabs.com',
  // The GitHub Pages workflow sets this to /woza-labs-web for the preview.
  base: process.env.SITE_BASE ?? '/',
  // legal.astro -> /legal.html, the URLs the site already declares as canonical.
  build: { format: 'file', inlineStylesheets: 'never' },
  // Whitespace is significant between some inline elements.
  compressHTML: false,
});
