---
name: redact-for-publication
description: Prepare articles, config excerpts, diagrams, and screenshots for public use on this site without exposing private infrastructure or personal records.
---

# Redact for publication

1. Identify what the reader needs to understand. Work from the material the author supplied; don't open a private vault, sign into a service, or fetch a live configuration to fill gaps.
2. Write a minimal example rather than copying and blacking out a real config. Replace machine and account names, addresses, ports tied to a real installation, mount paths, and private URLs with roles or clearly fictional values. Omit tokens, credentials, IDs, and private note content entirely. Use reserved names such as `inference.example` if an example needs a host. Do not publish private contact details, third-party identities, or personal records just because they appeared in source material.
3. Keep the facts that make the example useful: public model names, hardware capacity, access modes, and which component can read or write. Label placeholders as illustrative. Do not turn a read-only mount into a claim that the whole service is read-only.
4. Review the rendered result, not just the prose. Check code, links and query strings, frontmatter, captions, alt text, SVG labels, and image pixels and metadata. Replace sensitive screenshots with a synthetic diagram or an irreversibly sanitized export; a CSS mask is not redaction.
5. Before sharing, inspect the public output locally for addresses, home paths, private endpoints, and secret-shaped values. Review each match in context without echoing the value. Confirm that examples cannot be used to locate the real system and that illustrative workflows are not described as completed integrations.
