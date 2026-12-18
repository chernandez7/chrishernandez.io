---
name: verify-site-interactions
description: Verify navigation, disclosures, galleries and other controls on the static export using the keyboard and a narrow viewport.
---

# Verify site interactions

1. **Test what ships.** Build with `npm run build`, then run `npm run test:e2e`. The projects in [playwright.config.ts](../../../playwright.config.ts) launch a new server for the exported files. A passing test against a stale export or dev server does not verify a change.
2. **Exercise the changed promise.** Start on a fresh page. For a disclosure, check the exact collapsed label and that its links are absent from keyboard navigation; expand it, follow or verify the intended destination, then collapse it again. For a gallery, open a non-first image, use the arrows, close it with Escape, and check that focus returns to the opener. Use the visible name or role so a second control on the page doesn't make the check ambiguous.
3. **Check the relevant fallback.** Try a narrow viewport and a desktop viewport. For a native HTML control, repeat the interaction without JavaScript. For animation, check reduced motion; for layout changes, look at the rendered result rather than relying solely on DOM assertions.
4. **Keep the check proportional.** Prefer a focused case in [the existing suite](../../../tests/site.spec.ts). Run the required typecheck. Report the behavior verified; don't imply a release or a site-wide audit.
