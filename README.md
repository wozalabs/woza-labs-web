# Woza Labs website

Corporate site for Woza Labs, in English and Spanish. Static output, no server.

## Stack

[Astro](https://astro.build), as in `predicterra-web`. The CSS and scripts are the ones from the original HTML site; Astro adds shared components, one copy file per language and hashed assets. No UI framework.

## Scripts

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/
npm run check     # types, including missing Spanish copy
```

Node `>=22.23.4` (see `.nvmrc`).

## Pages

| Page | English | Spanish |
| --- | --- | --- |
| Home (V2, current) | `/` | `/index_es.html` |
| Home (V1, under review) | `/v1.html` | `/v1_es.html` |
| Legal notice | `/legal.html` | `/legal_es.html` |
| Not found | `/404.html`, in both languages | |
| Privacy policy | `/privacy.html` | `/privacy_es.html` |

`sitemap-index.xml` is generated on build with every page except V1 and the 404. `public/robots.txt` points to it.

## Structure

```
src/
  pages/        One small file per URL
  layouts/      Base (head, SEO, footer), HomeV2, HomeV1, Policy
  sections/     Home sections, shared by both designs and languages
  components/   Footer, top bar, question bar, links and arrows
  i18n/         en.ts / es.ts = home copy, *.legal.ts = legal pages
  data/         Page addresses, contact details, product marks, LinkedIn links
  scripts/      main.js (V2), v1.js, faq.js (question bar, with its copy), form.js,
                switch.js (keeps your place when changing language)
  styles/       styles.css (V2 and legal pages), v1.css
public/images/  Illustrations, logos, team photos, compliance badges
```

The contact form's copy is in `src/scripts/form.js`.

## Preview

Every push to `main` publishes to https://wozalabs.github.io/woza-labs-web/ (`.github/workflows/deploy.yml`), hidden from search engines. One-time setup: Settings > Pages > Source = GitHub Actions.

## Before launch

- [ ] Choose V1 or V2 and remove the other (steps in `src/layouts/HomeV1.astro`).
- [ ] Replace the provisional "ISO" seal with the official mark, or remove it (`SiteFooter.astro`).
- [ ] License the Ashcroft font: the files in use are the trial version (`AshcroftTest-*`).
- [ ] Add `public/woza-social-en.jpg` and `public/woza-social-es.jpg` (1200 × 630); the share tags already point to them.
- [ ] Set `ENDPOINT` in `src/scripts/form.js`. While empty, "Send" opens the visitor's email app. Repeat the `MAX` length limits and add a rate limit on the server: the ones in the browser can be skipped.
- [ ] Add the Plausible script: the privacy policy describes it, but the site does not load it.
- [ ] Add a favicon.
