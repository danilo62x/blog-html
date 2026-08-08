# Editorial Blog and CMS / HTML

[Leia em português](./README.pt-BR.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

A publication with both of its sides, built with plain HTML, vanilla JavaScript and Tailwind CSS v4: the site a reader sees and the newsroom that produces it. Readers get a homepage with a featured piece, articles whose body is built from content blocks, category and author archives, a search that shows the matching excerpt, a monthly archive with a tag cloud and threaded comments. Editors get a CMS with a block editor (paragraph, heading, quote, list, image, code) with reordering and a live preview, an SEO tab with a search-result preview, scheduling, comment moderation, a media library, categories and authors. Ten full articles ship as seed data, persisted to `localStorage`, so nothing needs a backend.

Live preview: https://template.dev.br/preview/blog-html/

## Pages included

18 screens, covering the public site and the authenticated area:

- Home: featured piece, latest articles, category cards, most read, tag cloud and newsletter form
- Post: cover, body rendered from content blocks, reading time, author box, tags, related pieces and a threaded comment form
- Category: archive filtered by category, with pagination and the category switcher
- Author: bio, links, reading stats and everything the author published
- Search: results with the matching excerpt highlighted, plus suggested topics
- Archive: every published piece grouped by month, filterable by tag
- About: what the publication is, how it reports, the newsroom and open numbers
- Contact: validated form with a subject picker and the corrections policy
- Login and Register: standalone auth screens
- Dashboard: total reads, posts this month, pending comments, subscribers, reads and subscriber charts, most read, scheduled posts and the moderation queue
- Posts: list with filters by status, category and author, search, and quick publish, feature and delete actions
- Post editor: four tabs (content, publishing, SEO, preview) with the block editor, tags, cover, scheduling and a search-result preview
- Categories: CRUD with colour and post count
- Comments: moderation queue with approve, reject, mark as spam and delete
- Media: library grid with kind filter, search, detail drawer and URL copy
- Authors: CRUD with role, bio, links and per-author reading stats
- Settings: profile, publication details, notifications, theme and language
- Not found: 404 page

## Tech stack

- HTML5 and vanilla JavaScript modules, no framework runtime
- Tailwind CSS v4, compiled with the Tailwind CLI (the output is committed)
- ApexCharts loaded from CDN on the dashboard
- `localStorage` persistence for the whole domain and the session
- Installable PWA: web manifest plus an offline-first service worker
- Client-side i18n reading JSON dictionaries from `assets/i18n/` (en, es, pt-BR)
- Vite 6 as an optional dev server with hot reload

## Requirements

A modern browser is enough to open the pages. Node.js 18 or newer is only needed for the optional tooling (dev server and CSS rebuild).

## Getting started

```bash
npx serve .
# or: python -m http.server
```

Opening the `.html` files straight from disk mostly works, but the language switcher loads its JSON dictionaries with `fetch()` and the service worker needs HTTP, so a local server is the reliable option.

For development with hot reload:

```bash
npm install
npm run dev
```

Demo credentials (client-side only):

- `redacao@blog.com` / `demo123`

Any non-empty email and password logs in; the pair above is the account suggested on the login screen and the one the seed data belongs to.

## Build for production

```bash
npm run build   # rebuilds the minified stylesheet
```

The compiled CSS is committed, so this step is only needed after changing styles or markup. To deploy, copy the folder to any static host.

## Project structure

```
assets/
├── css/               app.css (entrada do Tailwind) e o tailwind.css compilado
├── i18n/              en.json, es.json, pt-BR.json
└── js/                auth.js, data.js, bl.js, layout.js, i18n.js, icons.js, pwa.js
*.html                 as páginas
sw.js, manifest.webmanifest, pwa-*.png
```

## Theming and customization

Tailwind CSS v4 is configured in CSS, not in a JavaScript config file. The stylesheet imports Tailwind, declares the dark variant and defines the design tokens inside `@theme`: the Outfit font family, extra breakpoints and the brand color ramp (`--color-brand-25` through `--color-brand-950`). Semantic surface tokens use the `--tx-` prefix. Dark mode is a class on the root element, toggled at runtime and persisted. Category colours are data, so adding a category is a data change rather than a template change.

## Internationalization

Three locales live in `assets/i18n/`. `assets/js/i18n.js` fetches the JSON dictionary, translates every `[data-i18n]` node and stores the choice in `localStorage`. Because it uses `fetch()`, the pages need to be served over HTTP rather than opened from disk. Dates and read counts are formatted per locale.

## The same system in other stacks

The same system exists in five stacks, all sharing the screens and the visual identity, and all of them are free:

- React 19: https://github.com/danilo62x/blog-react
- Vue 3.5: https://github.com/danilo62x/blog-vue3
- Angular 19: https://github.com/danilo62x/blog-angular
- Laravel 11 + Blade: https://github.com/danilo62x/blog-laravel

The full catalog of free and paid templates is at https://template.dev.br

## Support this project

This template is free and MIT licensed. If it saves you time, you can support the work with a donation at https://template.dev.br/doar?template=blog-html

## License

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
