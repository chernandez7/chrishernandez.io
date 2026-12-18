---
name: verify-site-interactions
description: Verify navigation, disclosures, galleries and other controls on the static export using the keyboard and a narrow viewport.
---

# Verify site interactions

1. **Test what ships.** Run `npm run check:browser`, or `npm run test:e2e` immediately after a successful `npm run check`. The projects in [playwright.config.ts](../../../playwright.config.ts) launch their own server for the exported files. A passing test against a stale export or dev server does not verify a change.
2. **Exercise the changed promise.** Start on a fresh page. For a disclosure, check the exact collapsed label and that its links are absent from keyboard navigation; expand it, follow or verify the intended destination, then collapse it again. For a gallery, open a non-first image, use the arrows, close it with Escape, and check that focus returns to the opener. Use the visible name or role so a second control on the page doesn't make the check ambiguous.
3. **Check the relevant fallback.** Try a narrow viewport and a desktop viewport. For a native HTML control, repeat the interaction without JavaScript. For animation, check reduced motion; for layout changes, look at the rendered result rather than relying solely on DOM assertions.
4. **Distinguish absent from hidden.** For Work, open “Other engineering roles” and check that the role text is present but no images or gallery links are mounted. Verify the separate Own It gallery still opens. When retiring a photo, check for other uses before deleting it from `public/`; a closed disclosure or a removed link does not unpublish the file.
5. **Put the guarantee where it can fail.** Check static markup in the [export suite](../../../tests/export.test.mjs), and keyboard, touch and focus behavior in the [browser suite](../../../tests/site.spec.ts). If a regression was missed, demonstrate that the new check fails on the previous behavior. Report the behavior verified; distinguish a local pass from a verified production change.
