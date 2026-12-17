---
name: illustrate-site-writing
description: Design or review article covers, static figures, and restrained SVG animations in the site's technical and esoteric visual language.
---

# Illustrate site writing

1. **Start with the thesis, not the last anecdote.** Finish: “This image shows ___ so the reader understands ___.” A cover carries the article's central tension; an inline figure answers a narrower question. If prose already does the job, leave it alone. For a new composition, inspect the still at index-card size before spending time on motion.
2. **Use the existing edition as the reference.** Consult the [site aesthetic guide](../../../VIBE.md) and an adjacent article plate. Prefer precise diagrams, engraving, instrument scales, brass on dark ground, and sparse serif or mono labels. Use an esoteric symbol when its meaning belongs to the piece. Don't turn a metaphor into a cartoon mascot, add a generic robot, or portray a modern composition as a historical seal. For example, a signal stopping short of the center can distinguish retrieval from understanding without drawing a personified AI.
3. **Choose the cheapest medium that explains it.** Keep comparison charts still, with shared scales and stated assumptions. Animate only an actual change: what moves, in which direction, and what stays fixed? Reuse the edition's plate renderer, palette, timing controls, and static first frame instead of introducing an animation library or a second loop. Depict proposals as proposals; don't diagram an unbuilt integration as a live system.
4. **Review the rendered plate.** Give it a meaningful accessible description. Check the article and index thumbnail on a narrow screen, label legibility, no clipping, pause/resume, reduced motion and a useful no-JavaScript still. For art informed by a real system, use [redact-for-publication](../redact-for-publication/SKILL.md) on pixels, SVG text, metadata and captions as well as prose.

Wrap related photos or screenshots in one `data-photo-gallery` container to share the lightbox's previous/next controls. Leave unrelated figures standalone. Open a middle image and check both arrow keys, the on-screen arrows, and focus return to the original thumbnail on close.
