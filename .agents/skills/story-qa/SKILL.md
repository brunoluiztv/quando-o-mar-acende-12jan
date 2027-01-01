---
name: story-qa
description: Runs story-guard assertions, compiles inkjs scripts, validates all 84 map/gate knots across 7 chapters with 0 soft-locks, and lints mobile dialogue line limits and prohibited terms.
---

# Story QA Skill

Run the story guard, compilation, graph validation, and editorial linter in order:

1. `node scripts/test-story-guard.mjs`
2. `node scripts/compile-story.mjs`
3. `node scripts/validate-story-graph.mjs`
4. `node scripts/lint-dialogue.mjs`
5. `node scripts/export-all-texts.mjs`

Confirm 3/3 guard assertions, all 7 chapters' map & gate knots reachable with 0 soft-locks (1st/2nd/3rd-level branches), every `#speaker:#expr` / `#bgm` / `#cutscene` / `#keepsake` asset tag valid, all mobile dialogue lines `<= 135` visible chars, 0 occurrences of any prohibited terms from `AGENTS.md` #2, and `dialogos-e-textos-completos.txt` freshly regenerated with the full interaction tree (conditions, choices, items, battles, Pokédex, and minigames).
