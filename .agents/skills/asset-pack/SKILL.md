---
name: asset-pack
description: Curates chapter-directed Nano Banana manifest sheets and user-updated art masters, builds HD 540x960 cutscenes, 256x256 pixel-art portraits, 600x400 keepsakes/Polaroids, and 2x HD 4-dir sprites via resampleNearestCenter (zero lanczos3, dither 0, #181425 bg), exports lossless WebP, and audits offline bundle budget.
---

# Asset Pack Skill

1. Consult the chapter Art Director agents (`.agents/agents/art-cap1-praia.md` .. `art-cap7-pier.md`) and `docs/concept-art/` before generating or editing sheets registered in `assets-raw/nano-banana-manifest.json` (`assets-raw/generated/*.png`). For `pixellab` MCP generation (4-dir sprites, `64×64` portraits, `16×16` top-down Wang tilesets, and map props/layouts), follow `.agents/skills/pixellab-mcp/SKILL.md`.
2. When importing user-supplied updated images (`scripts/import-updated-images.mjs`), never overwrite user masters with legacy `git show` repair scripts, normalize non-standard portrait backgrounds to solid `#181425`, verify whether 4×4 character sheets include a dedicated Row 3 `walk_left` cycle before extracting idles, and keep `photo_1..photo_7` Polaroids visually synced with the 7 chapter scenes.
3. Run `node scripts/build-assets.mjs --strict` using `resampleNearestCenter` (never default `sharp().resize()` `lanczos3`), exterior BFS flood-fill, `#181425` outline cleanup, and `dither: 0` pixel-grid quantization to produce 7 cutscenes (`540×960`), 48+ portraits (`256×256`), 14 keepsakes/photos (`600×400`), card ornaments, bosses (`256×256`), `title_desk_sheet.webp` (`512×512`), 2× HD `characters_atlas.webp`, and indexed tilesets.
4. Verify dimensions, binary sprite alpha (`0`/`255`), and tileset palette limits across all `.webp` assets with `node scripts/optimize-media.mjs --check`, run `node scripts/test-v5-acceptance.mjs` + `node scripts/test-v5-challenger.mjs`, and check `node scripts/check-budget.mjs`.
