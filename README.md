# The returning field

![The returning field: a brass Flower of Life in the home-page instrument](docs/screenshots/home.jpg)

[![Static edition checks](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

Christopher Hernandez’s personal site: software engineering, writing, local history and lodge work. Each page is an independent static document. Hover or keyboard-focus the navigation: Work measures its label, Writing overprints it, and Contact sends a pair of echoes. A narrow tracking line occasionally crosses the page. Moving drawings can slip independently; reduced motion keeps the original lettering and still artwork.

## Inside the edition

| Route | What you’ll find |
| --- | --- |
| `/` | The returning field and the latest published piece |
| `/about/`, `/work/` | Biography, engineering history, education and the Own It contact sheet |
| `/writing/`, `/writing/<slug>/` | Searchable articles and talks, permanent article URLs, reading times, topic tags, footnotes and outlines |
| `/lodge/`, `/contact/` | Current projects MILodges.com and GHMasons.com, shareable [Masonic presentations](https://skate.dev/lodge/#masonic-presentations), and contact information |
| `/sitemap.xml`, `/robots.txt`, `/feed.xml` | Public URL inventory, crawl instructions and the article feed linked from “Subscribe via RSS” on Writing |

## Run locally

Use Node 26 and npm. With [fnm](https://github.com/Schniz/fnm):

```sh
fnm install 26
fnm use 26
npm ci
npm run dev
```

Development runs on <http://localhost:3000>. To see what a static host actually serves, run `npm run build` and `npm run preview`, then open <http://127.0.0.1:43971>. There’s no database, CMS account, Pandoc installation or runtime server.

## Screenshots

| Work | Lodge | Home on a phone |
| --- | --- | --- |
| [![Work](docs/screenshots/work.jpg)](docs/screenshots/work.jpg) | [![Lodge](docs/screenshots/lodge.jpg)](docs/screenshots/lodge.jpg) | [![Mobile home](docs/screenshots/home-mobile.jpg)](docs/screenshots/home-mobile.jpg) |

`npm run screenshots` captures the public export with Chromium, system fonts, a fixed viewport and still artwork. Run it after a build, with the Playwright browsers installed. Only these four documentation images go into Git; the export and test traces do not.

## Publishing

1. Write the approved manuscript in [content/writing](content/writing/). Supply a title, description, category, first publication date (`YYYY-MM-DD`), tags, and `status: published`; add `updated` only for an actual revision.
2. Register its stable slug in the [edition manifest](lib/writing/edition.ts). Markdown is the default. For static MDX, register `format: "mdx"`; the supported component is a block `Plate` with literal `kind`, `description` and `label` attributes and a caption. Imports, exports, expressions and arbitrary components are rejected.
3. Use only cleared local media. Keep private notes, WIP and unredacted source files **outside this public repository**. Hiding a link or excluding a file from the sitemap is not a publication boundary.
4. Build and verify the article **and** the index: tags, computed reading time (225 prose words/minute), footnotes, cover, gallery and back links. The homepage, RSS, sitemap, metadata, JSON-LD and PNG share cards come from the same public catalog.

See the [contributor guide](AGENTS.md#writing-for-the-site) for the writing, source verification, illustration and redaction workflows.

## Checks and delivery

```sh
npm run check                         # route types, TypeScript, lint, unit coverage, build, export checks
npx playwright install chromium webkit # once per installed Playwright version
npm run test:e2e                      # local Chromium + mobile WebKit against out/
npm run screenshots                   # separate, deterministic documentation capture
```

The browser and screenshot suites each start a loopback server on an OS-assigned port; you can leave a preview open. Run `test:e2e` immediately after `check`, or use `npm run check:browser` to build and run the browser checks together. The [read-only CI workflow](.github/workflows/ci.yml) runs on pull requests to `master` and pushes to `master`; Playwright is local-only.

To opt into the [pre-push browser check](.githooks/pre-push), run `git config --local core.hooksPath .githooks` in your own checkout. It runs `npm run check:browser`, so it never relies on yesterday’s export.

[Netlify](netlify.toml) publishes `out/` on pushes to `master`; other branches skip Git-triggered builds. After an authorized production push or merge, check CI for that commit and open the changed route on [skate.dev](https://skate.dev/) to verify the change itself. For retired media, request its old URL and confirm HTTP 404. A green build or an HTTP 200 on Home alone does not confirm delivery.

There is no catch-all SPA rewrite: unknown paths must retain HTTP 404. The default canonical origin is `https://skate.dev`. Set `SITE_ORIGIN` at build time only when changing the primary HTTPS origin. Set `NEXT_PUBLIC_CF_BEACON_TOKEN` in the production build environment to opt into Cloudflare Web Analytics; local builds need neither value.

## Source map

- [app/](app/) — layouts, page routes, feed, robots, sitemap, generated share images
- [components/](components/) — field, plates, publication UI, navigation, photo viewer
- [lib/](lib/) — publication manifest and renderer, metadata, art scores
- [public/](public/) — approved media, favicon, lazily loaded artwork
- [styles/](styles/) — typography, print treatments, layouts and motion
- [tests/](tests/) — unit tests, export contract and local browser checks

The [brand system](BRAND_SYSTEM_GUIDE.md) documents the icon and share assets. After changing the [mark](public/favicon.svg), run `npm run icons` to refresh the multi-size favicon, Apple touch and maskable app icons. Each page’s Open Graph and Twitter card is generated by `npm run build`.
