# Working on the returning field

This is Christopher Hernandez’s personal site, built with Next.js App Router, strict TypeScript and a static export. It is not a lodge publication. Use the [visual guide](VIBE.md): brass on dark ground, precise diagrams, serif prose and monospace annotations. Keep the engineering specific and the fraternal thread understated. Artwork and lettering can slip; link targets and scrolling stay predictable.

## Maintenance

- On every change, use [maintain-site-docs](.github/skills/maintain-site-docs/SKILL.md) to review this guide and the [README](README.md). Change whichever would otherwise mislead the next contributor; neither needs a token edit.
- Use Node 26 (`fnm use 26`, or `fnm exec --using=26 npm …`) and npm. Run `npm run typecheck` after edits. Before a PR, `npm ci` and `npm run check` must work in a clean checkout. `@site/tsc` supplies the stable TypeScript 7 `tsc` binary; Next and ESLint import the TypeScript 6 compatibility API. Do not name the CLI alias `@typescript/native`: the parser reserves that optional peer for the newer native API.
- For a visitor-facing change, use [verify-site-interactions](.github/skills/verify-site-interactions/SKILL.md). Run `npm run check:browser` locally (fresh export, Chromium and mobile WebKit), or `npm run test:e2e` immediately after `npm run check`. CI runs unit and export checks, never Playwright, screenshots or deployments. Follow the [delivery checks](README.md#checks-and-delivery) before calling a change live.
- Use `npm run screenshots` after changing a documented view; inspect the images before committing. No live accounts, private source material or machine-specific assets in these captures.

## Architecture

- [App routes](app/) contain separate HTML documents for Home, About, Work, Writing, Lodge, Contact, and each approved article. The header, footer and skip link are in the [root layout](app/layout.tsx). Use real links; the homepage fragment helper is for old bookmarks only.
- [Site metadata](lib/site.ts) owns the canonical origin and shared page descriptions. The [sitemap](app/sitemap.ts), [feed](app/feed.xml/route.ts), [social images](app/share/%5Bcard%5D/route.ts) and article pages use the same public catalog. A missing article must return 404, never the homepage.
- [Global CSS](styles/globals.css) uses system fonts; no remote font download is needed at build or on first paint. Home is a full-height field. Lodge fits a normal desktop viewport but flows vertically on mobile. Do not achieve this by clipping text.
- [FieldHome](components/FieldHome.tsx) starts with a responsive still. [Plate](components/Plate.tsx) renders a labeled SVG before motion loads. Offscreen plates should be idle. Preserve keyboard pause, reduced motion and a useful no-JavaScript page. Never include a private/WIP illustration in the public art modules.
- Route drawing faults through the [tape transport](lib/art/tape.ts) and the existing motion clock. Drop paints, not simulation steps. Feed it visibility and pause state; a stop or start affects only that drawing. Use [CssTape](components/CssTape.tsx) for CSS-driven drawings.
- Use [SignalWord and SplitLabel](components/SignalType.tsx) for opt-in labels, not article prose. Keep the correct text in normal flow and alternate readings in an `aria-hidden` layer. No global text rewriting, effect switch or simulated main-thread stalls. Keep the [Lodge filament](components/InkTrace.tsx) on its own divider.
- Give each navigation destination its own hover and focus gesture. The page-wide interference in [SignalDrift](components/SignalDrift.tsx) uses the existing ambient timer and one narrow strip. Don’t install a viewport canvas, continuous noise loop, or page-wide filter.
- Photos open as ordinary image links without JavaScript. Wrap related `.photo-open` links in `.role-media` or `[data-photo-gallery]` for the shared [lightbox](components/Lightbox.tsx). Check both arrows, Escape and focus return.
- On [Work](app/work/page.tsx), keep the Own It gallery outside the text-only “Other engineering roles” disclosure. The [export test](tests/export.test.mjs) checks the markup even when the disclosure is closed.

## Writing for the site

Use [edit-site-writing](.github/skills/edit-site-writing/SKILL.md). **Every edit** needs a reading-time rebuild and a review of the final tags on both article and index. No need to change a tag or estimate that's still accurate.

- Put **approved public material only** in [content/writing](content/writing/). A file is published only if it is in the [edition manifest](lib/writing/edition.ts) and its frontmatter says `status: published`. Never commit an unpublished draft, an original private screenshot, or a WIP shelf, even if no route points to it.
- The [writing renderer](lib/writing/) parses YAML and Markdown locally. MDX is deliberately static: a block `Plate` with literal `kind`, `label` and `description`, and a Markdown caption. No evaluated expressions or imported components. Keep the slug permanent; `date` is first publication, optional `updated` is a revision. The four newest pieces (including the lead) precede the archive.
- Claims, sources and calculations: [verify-article-sources](.github/skills/verify-article-sources/SKILL.md). Art and covers: [illustrate-site-writing](.github/skills/illustrate-site-writing/SKILL.md). Private materials: [redact-for-publication](.github/skills/redact-for-publication/SKILL.md) **before** sharing or staging.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
