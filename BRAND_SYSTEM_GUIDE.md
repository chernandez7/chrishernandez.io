# Brand system: Christopher Hernandez / The returning field

**Christopher Hernandez** is the site name. *The returning field* is the title of the entrance artwork and the name of this edition. Use the author’s name for attribution and `skate.dev` as the canonical web address. Don’t imply that an employer or a lodge publishes the site.

## Color and type

| Role | Color | Application |
| --- | --- | --- |
| Ground | `#0b0a0b` / `#000000` | Page / instrument well |
| Ivory | `#f2e7d4` | Headings, primary text |
| Brass | `#e4b46a` | Registration marks, links, focus rings |
| Muted ink | `#bfb0ba` | Supporting copy |
| Rule | `#584656` | Hairlines between entries |
| Violet | `#b685ab` | Secondary lines within an illustration |
| Split inks | `#e35464` / `#51b8e3` | A misprinted character or two offset slices of a link label; not a glow around body text |

Use the system serif stacks in [the stylesheet](styles/globals.css): Baskerville or Georgia for display, Georgia for prose. Use system monospace for labels and readings. Keep sizes fluid and the text selectable. The website doesn’t need a remote font service.

## Mark and assets

- **Browser and app mark:** an iris made from three intersecting brass circles on the dark field. It is an original reduction of the home drawing, not a seal or an official Masonic emblem. The [master SVG](public/favicon.svg) is the source for browser, Apple touch and manifest icons. Allow breathing room; no initials, text or fine print in an icon.
- **Social cards:** 1200 × 630 PNG. Use a route’s own plate, its actual title and the author’s name. The [card renderer](lib/share-image.ts) also produces the home card at `/og-image.png`. Never use a private screenshot as a social preview.
- **Screenshots:** use the [capture workflow](README.md#screenshots) against the export; do not mock up a browser or photograph a logged-in session.

## Applying the system

Use a single dominant illustration rather than a collection of badges. Captions describe what the reader is looking at; they do not claim that illustrative readings are real measurements. Photos stay recognizable, with the numbered contact sheet treatment reserved for a related set. Keep the discreet Lodge navigation and personal voice across editorial and social assets. For composition and motion, see [the visual direction](VIBE.md).
