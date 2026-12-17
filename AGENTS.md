# Working on the returning field

This is Christopher Hernandez’s personal site, built with Next.js App Router, strict TypeScript and a static export. It is not a lodge publication. Use the [visual guide](VIBE.md): brass on dark ground, precise diagrams, serif prose and monospace annotations. Keep the engineering specific and the fraternal thread understated. Motion belongs to the artwork; navigation and scrolling stay predictable.

## Maintenance

- On every change, use [maintain-site-docs](.github/skills/maintain-site-docs/SKILL.md) to review this guide and the [README](README.md). Change whichever would otherwise mislead the next contributor; neither needs a token edit.
- Use Node 26 (`fnm use 26`, or `fnm exec --using=26 npm …`) and npm. Run `npm run typecheck` after edits. Before a PR, `npm ci` and `npm run check` must work in a clean checkout. `@site/tsc` supplies the stable TypeScript 7 `tsc` binary; Next and ESLint import the TypeScript 6 compatibility API. Do not name the CLI alias `@typescript/native`: the parser reserves that optional peer for the newer native API.
- For a visitor-facing change, use [verify-site-interactions](.github/skills/verify-site-interactions/SKILL.md). Run `npm run test:e2e` **locally against a fresh build** on Chromium and mobile WebKit. CI runs unit and export checks, never Playwright, screenshots or deployments.
- Use `npm run screenshots` after changing a documented view; inspect the images before committing. No live accounts, private source material or machine-specific assets in these captures.

## Architecture

- [App routes](app/) contain separate HTML documents for Home, About, Work, Writing, Lodge, Contact, and each approved article. The header, footer and skip link are in the [root layout](app/layout.tsx). Use real links; the homepage fragment helper is for old bookmarks only.
- [Site metadata](lib/site.ts) owns the canonical origin and shared page descriptions. The [sitemap](app/sitemap.ts), [feed](app/feed.xml/route.ts), [social images](app/share/%5Bcard%5D/route.ts) and article pages use the same public catalog. A missing article must return 404, never the homepage.
- [Global CSS](styles/globals.css) uses system fonts; no remote font download is needed at build or on first paint. Home is a full-height field. Lodge fits a normal desktop viewport but flows vertically on mobile. Do not achieve this by clipping text.
- [FieldHome](components/FieldHome.tsx) starts with a responsive still. [Plate](components/Plate.tsx) renders a labeled SVG before motion loads. Offscreen plates should be idle. Preserve keyboard pause, reduced motion and a useful no-JavaScript page. Never include a private/WIP illustration in the public art modules.
- Photos open as ordinary image links without JavaScript. Wrap related `.photo-open` links in `.role-media` or `[data-photo-gallery]` for the shared [lightbox](components/Lightbox.tsx). Check both arrows, Escape and focus return.

## Writing for the site

Use [edit-site-writing](.github/skills/edit-site-writing/SKILL.md). **Every edit** needs a reading-time rebuild and a review of the final tags on both article and index. No need to change a tag or estimate that's still accurate.

- Put **approved public material only** in [content/writing](content/writing/). A file is published only if it is in the [edition manifest](lib/writing/edition.ts) and its frontmatter says `status: published`. Never commit an unpublished draft, an original private screenshot, or a WIP shelf, even if no route points to it.
- The [writing renderer](lib/writing/) parses YAML and Markdown locally. MDX is deliberately static: a block `Plate` with literal `kind`, `label` and `description`, and a Markdown caption. No evaluated expressions or imported components. Keep the slug permanent; `date` is first publication, optional `updated` is a revision. The four newest pieces (including the lead) precede the archive.
- Claims, sources and calculations: [verify-article-sources](.github/skills/verify-article-sources/SKILL.md). Art and covers: [illustrate-site-writing](.github/skills/illustrate-site-writing/SKILL.md). Private materials: [redact-for-publication](.github/skills/redact-for-publication/SKILL.md) **before** sharing or staging.
