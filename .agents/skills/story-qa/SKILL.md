---
name: story-qa
description: Compiles inkjs story scripts, runs exhaustive 432-state anti-soft-lock graph validation, and lints mobile dialogue line limits and prohibited terms.
---

# Story QA Skill

Run the story compilation, graph validation, and editorial linter in order:

1. `node scripts/compile-story.mjs`
2. `node scripts/validate-story-graph.mjs`
3. `node scripts/lint-dialogue.mjs`

Confirm 0 soft-locks, all 432 main-route combinatorial states reachable, all 3 endings and 3 fake-outs reachable, and 0 occurrences of `"veterana"` or unclosed formatting tags.
