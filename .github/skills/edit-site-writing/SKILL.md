---
name: edit-site-writing
description: Draft or revise an article for this site in the author's voice, refresh reading time and topic tags, and verify the writing preview.
---

# Edit site writing

**Start from the author's account.** Read the requested change and the surrounding passage. Identify the point in one sentence: what did the author try, notice, get wrong, or change their mind about? Keep working in the active manuscript or prototype; a request to edit a preview is not a request to publish it.

**Voice pass.** Keep telling details and the author's own turns of phrase. Prefer a concrete action to a verdict: “I queued a few jobs before bed” says more than “It transformed my workflow.” Keep a joke if it belongs to the story; don't scatter “haha” around to manufacture a voice. Read the changed passage aloud. If a sentence could appear in any developer's portfolio, ground it in the supplied account or cut it. Don't invent a memory, belief, result, or level of expertise to make the narrative smoother.

**Check only what changed, plus what depends on it.** Distinguish “I tried,” “I think,” and “I'd like to try.” Use [verify-article-sources](../verify-article-sources/SKILL.md) for evidence, [redact-for-publication](../redact-for-publication/SKILL.md) for private inputs, and [illustrate-site-writing](../illustrate-site-writing/SKILL.md) if the art changes or no longer represents the thesis.

**Close every revision, even a cover-only edit:**

1. Reread the title, deck, headings and ending. Review the frontmatter `tags`: keep the few topics a reader would actually come to this piece for. Reuse an existing spelling when it means the same thing. Add newly central topics and remove displaced ones. A passing reference doesn't earn a tag; a typo fix needn't change any. Enter labels without `#`; the site supplies it.
2. Rebuild from source. Reading time is `max(1, ceil(prose words / 225))`, not a frontmatter override. The writing preview excludes footnotes, fenced code, raw blocks and images. Sort by first publication date, not the date of an edit or import. The four newest writings include the featured piece; everything older goes under “From the archive.” Archive is a position, not a category. Keep the original subject category and cite the original publication in a footnote.
3. Run `npm run check`, then `npm run preview`. Open `/writing/` and the permanent `/writing/<slug>/` page. Confirm the revised article **and its index card** display the same minutes and topics. Edit the manuscript, never the generated HTML.
4. Share the local preview and the resulting minutes and topics. Flag any claim that still needs a source or author confirmation; don't describe a link check as a fact-check.
