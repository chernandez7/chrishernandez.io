---
name: maintain-site-docs
description: Review AGENTS.md and README.md alongside a site change and update the guidance that would otherwise be wrong or missing.
---

# Maintain site docs

Before finishing a change, ask: **what would someone do incorrectly tomorrow if they followed yesterday's docs?** Read the relevant parts of both documents against the final change.

| What changed? | Where it belongs |
| --- | --- |
| How to install, run, build, or use the checked-in site | [README.md](../../../README.md) |
| Where the source lives, what must stay in sync, or which check contributors must run | [AGENTS.md](../../../AGENTS.md) |
| The procedure for a repeatable, specialized task | Its `SKILL.md`; link it from the contributor guide rather than duplicating the steps |

If a change affects both audiences, update both documents. For example, a renamed build command affects the README quick start and any contributor instructions that use the old name. Check the command against the package scripts and verify that changed links and anchors resolve.

For a redesign retrospective, start with a concrete miss: which page state, build or release did the old check actually inspect? Put the editorial decision in the [visual guide](../../../VIBE.md), enforce the observable result in a test, and update the existing skill that runs it. Link those from the contributor guide rather than creating a parallel checklist.

A copy edit or a default-collapsed heading ordinarily changes neither document. Don't add a change log to either one, describe a local prototype as shipped, or record session paths or private configuration. If the existing guidance is still accurate, leave it alone.
